const LEVEL_CONFIG = {
  1: { digits: [4, 4], speed: 40, spawnInterval: 3800, label: '4 digits', color: '#4a6741' },
  2: { digits: [5, 6], speed: 55, spawnInterval: 3100, label: '5-6 digits', color: '#2c5f8a' },
  3: { digits: [7, 8], speed: 75, spawnInterval: 2500, label: '7-8 digits', color: '#7a4a1e' },
  4: { digits: [9, 10], speed: 100, spawnInterval: 2000, label: '9-10 digits', color: '#6b1a2a' },
  5: { digits: [11, 11], speed: 130, spawnInterval: 1700, label: '11 digits', color: '#3a1a6b' },
};

const LEVEL_UP_CORRECT = [0, 5, 13, 23, 35];

function formatDisplay(numStr) {
  return numStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.00';
}

function formatInputVal(rawDigits) {
  if (!rawDigits) return '';
  return rawDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function generateNumber(level) {
  const cfg = LEVEL_CONFIG[Math.min(level, 5)];
  const [minD, maxD] = cfg.digits;
  const numDigits = minD + Math.floor(Math.random() * (maxD - minD + 1));
  const min = Math.pow(10, numDigits - 1);
  const max = Math.pow(10, numDigits) - 1;
  return String(Math.floor(Math.random() * (max - min + 1) + min));
}

import { setupCanvas } from '../setupCanvas.js';

export function createRefresherGame() {
  let container, eventBus, sound, wrapper, canvas, ctx;
  let statusEl, inputEl, setupEl, startBtn, modeBtns, levelBtns, speedSlider, speedVal;
  let numbers, score, lives, isRunning, isGameOver, correctCount, level;
  let rafId, spawnTimer, currentSpeed, spawnInterval;
  let currentMode, practiceLevel, practiceSpeed;
  let flashNumbers;
  let timerSec, timerInterval;

  const CANVAS_W = 720;
  const CANVAS_H = 420;
  const DANGER_Y = CANVAS_H - 52;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    wrapper = document.createElement('div'); wrapper.className = 'game-container refresher-wrapper';

    const theme = document.createElement('div'); theme.className = 'refresher-theme';

    setupEl = document.createElement('div'); setupEl.className = 'refresher-setup';
    setupEl.innerHTML = `
      <div class="refresher-setup-card">
        <div class="refresher-cheque-header">
          <span class="refresher-bank-name">■ NATIONAL BANK</span>
          <span class="refresher-cheque-no">No. 0042</span>
        </div>
        <h2>Refresher Phase 1</h2>
        <p>Type the full amount before it crosses the line</p>
        <div class="refresher-mode-grid">
          <button class="refresher-mode-btn active" data-mode="normal">
            <span class="refresher-mode-icon">🎯</span>
            <span class="refresher-mode-name">Normal</span>
            <small>5 levels · 3 lives</small>
          </button>
          <button class="refresher-mode-btn" data-mode="practice">
            <span class="refresher-mode-icon">🎛️</span>
            <span class="refresher-mode-name">Practice</span>
            <small>Custom level &amp; speed</small>
          </button>
          <button class="refresher-mode-btn" data-mode="endless">
            <span class="refresher-mode-icon">♾️</span>
            <span class="refresher-mode-name">Endless</span>
            <small>Escalating · 3 lives</small>
          </button>
          <button class="refresher-mode-btn" data-mode="speedrun">
            <span class="refresher-mode-icon">⏱️</span>
            <span class="refresher-mode-name">Speed Run</span>
            <small>90 sec · no lives</small>
          </button>
        </div>
        <div class="refresher-practice-ctrls hidden">
          <div class="refresher-row">
            <span>Level:</span>
            <div class="refresher-level-row">
              <button class="refresher-level-btn" data-level="1">1<small>4d</small></button>
              <button class="refresher-level-btn" data-level="2">2<small>5-6d</small></button>
              <button class="refresher-level-btn active" data-level="3">3<small>7-8d</small></button>
              <button class="refresher-level-btn" data-level="4">4<small>9-10d</small></button>
              <button class="refresher-level-btn" data-level="5">5<small>11d</small></button>
            </div>
          </div>
          <div class="refresher-row">
            <span>Speed: <strong class="refresher-speed-val">80</strong></span>
            <input type="range" class="refresher-speed-slider" min="30" max="200" value="80">
          </div>
        </div>
        <button class="refresher-start-btn">▶ Start</button>
      </div>
    `;
    theme.appendChild(setupEl);

    statusEl = document.createElement('div'); statusEl.className = 'refresher-status hidden';
    statusEl.innerHTML = `
      <span class="refresher-lives">❤️❤️❤️</span>
      <span class="refresher-level-badge">Lv 1</span>
      <span class="refresher-score">Score: 0</span>
      <span class="refresher-range"></span>
      <span class="refresher-timer hidden"></span>
    `;
    theme.appendChild(statusEl);

    const cw = document.createElement('div');
    cw.className = 'refresher-canvas-wrap hidden';
    canvas = document.createElement('canvas');
    // width removed for setupCanvas // height removed for setupCanvas
    cw.appendChild(canvas);
    theme.appendChild(cw);
    ctx = setupCanvas(canvas, CANVAS_W, CANVAS_H);

    const inputWrap = document.createElement('div');
    inputWrap.className = 'refresher-input-wrap hidden';

    const amtLabel = document.createElement('span');
    amtLabel.className = 'refresher-amt-label';
    amtLabel.textContent = '$';
    inputWrap.appendChild(amtLabel);

    inputEl = document.createElement('input');
    inputEl.className = 'refresher-input';
    inputEl.type = 'text'; inputEl.inputMode = 'numeric'; inputEl.pattern = '[0-9]*';
    inputEl.autocomplete = 'off'; inputEl.spellcheck = false;
    inputEl.placeholder = '0.00';
    inputEl.addEventListener('keydown', onInputKey);
    inputEl.addEventListener('input', onInputChange);
    inputWrap.appendChild(inputEl);

    theme.appendChild(inputWrap);
    wrapper.appendChild(theme);
    container.appendChild(wrapper);
  }

  function onInputChange() {
    const raw = inputEl.value.replace(/[^0-9]/g, '');
    const formatted = formatInputVal(raw);
    if (inputEl.value !== formatted) {
      inputEl.value = formatted;
      const pos = formatted.length;
      inputEl.setSelectionRange(pos, pos);
    }
  }

  function onInputKey(e) {
    if (e.key === 'Enter') { e.preventDefault(); checkNumber(); return; }
    if (e.key === '.' || e.key === 'Decimal') {
      e.preventDefault();
      const raw = inputEl.value.replace(/[^0-9]/g, '') + '00';
      const formatted = formatInputVal(raw);
      inputEl.value = formatted;
      inputEl.setSelectionRange(formatted.length, formatted.length);
      if (sound && sound.refresherKey) sound.refresherKey();
      else if (sound && sound.typeKey) sound.typeKey();
      return;
    }
    if (sound && sound.refresherKey) sound.refresherKey();
    else if (sound && sound.typeKey) sound.typeKey();
  }

  function start() {
    currentMode = 'normal'; practiceLevel = 3; practiceSpeed = 80;
    modeBtns = setupEl.querySelectorAll('.refresher-mode-btn');
    levelBtns = setupEl.querySelectorAll('.refresher-level-btn');
    speedSlider = setupEl.querySelector('.refresher-speed-slider');
    speedVal = setupEl.querySelector('.refresher-speed-val');
    startBtn = setupEl.querySelector('.refresher-start-btn');
    const practiceCtrls = setupEl.querySelector('.refresher-practice-ctrls');

    modeBtns.forEach(b => {
      b.addEventListener('click', () => {
        modeBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        currentMode = b.dataset.mode;
        practiceCtrls.classList.toggle('hidden', currentMode !== 'practice');
      });
    });

    levelBtns.forEach(b => {
      b.addEventListener('click', () => {
        levelBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        practiceLevel = parseInt(b.dataset.level);
      });
    });

    speedSlider.addEventListener('input', () => {
      practiceSpeed = parseInt(speedSlider.value);
      speedVal.textContent = practiceSpeed;
    });

    startBtn.addEventListener('click', () => {
      setupEl.classList.add('hidden');
      statusEl.classList.remove('hidden');
      canvas.parentElement.classList.remove('hidden');
      inputEl.parentElement.classList.remove('hidden');
      inputEl.value = '';
      inputEl.focus();

      numbers = []; flashNumbers = [];
      score = 0; correctCount = 0; isGameOver = false;

      if (currentMode === 'practice') {
        level = practiceLevel;
        currentSpeed = practiceSpeed;
        spawnInterval = 2200;
        lives = 3;
      } else if (currentMode === 'endless') {
        level = 1;
        currentSpeed = LEVEL_CONFIG[1].speed;
        spawnInterval = LEVEL_CONFIG[1].spawnInterval;
        lives = 3;
      } else if (currentMode === 'speedrun') {
        level = 1;
        currentSpeed = LEVEL_CONFIG[1].speed;
        spawnInterval = LEVEL_CONFIG[1].spawnInterval;
        lives = Infinity;
        timerSec = 90;
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
          if (!isRunning || isGameOver) return;
          timerSec--;
          updateStatus();
          if (timerSec <= 0) {
            isGameOver = true;
            clearInterval(spawnTimer);
            clearInterval(timerInterval);
            if (sound && sound.refresherGameOver) sound.refresherGameOver();
            else if (sound && sound.typeGameOver) sound.typeGameOver();
            eventBus.emit('game:over', { gameId: 'refresher', score, result: 'lose' });
          }
        }, 1000);
      } else {
        level = 1;
        currentSpeed = LEVEL_CONFIG[1].speed;
        spawnInterval = LEVEL_CONFIG[1].spawnInterval;
        lives = 3;
      }

      isRunning = true;
      updateStatus();
      rafId = requestAnimationFrame(loop);
      spawnTimer = setInterval(spawnNumber, spawnInterval);
    });
  }

  function spawnNumber() {
    if (!isRunning || isGameOver) return;
    const raw = generateNumber(level);
    const text = raw + '00';
    const display = formatDisplay(raw);
    const fontSize = 22 + level * 2;
    ctx.font = `bold ${fontSize}px monospace`;
    const tw = ctx.measureText(display).width;
    const halfW = tw / 2 + 12;
    const minX = halfW;
    const maxX = CANVAS_W - halfW;
    let x = minX >= maxX ? CANVAS_W / 2 : minX + Math.random() * (maxX - minX);

    let y = -30 - Math.random() * 120;
    let attempts = 0;
    while (attempts < 20) {
      let tooClose = false;
      for (const n of numbers) {
        if (Math.abs(n.y - y) < 60 && Math.abs(n.x - x) < tw + 30) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) break;
      x = minX >= maxX ? CANVAS_W / 2 : minX + Math.random() * (maxX - minX);
      y = -30 - Math.random() * 120;
      attempts++;
    }

    numbers.push({
      intVal: raw,
      text: text,
      display: display,
      x: x,
      y: y,
      speed: currentSpeed + (Math.random() - 0.5) * 20,
      fontSize,
      color: LEVEL_CONFIG[Math.min(level, 5)].color,
    });
  }

  function checkNumber() {
    if (!isRunning || isGameOver) return;
    const raw = inputEl.value.replace(/[^0-9]/g, '');
    if (!raw) return;
    for (let i = numbers.length - 1; i >= 0; i--) {
      if (numbers[i].intVal === raw) {
        flashNumbers.push({ ...numbers[i], life: 0.35 });
        numbers.splice(i, 1);
        const digits = raw.length;
        score += digits * level + Math.floor(currentSpeed / 8);
        correctCount++;
        if (sound && sound.refresherCorrect) sound.refresherCorrect();
        else if (sound && sound.typeWord) sound.typeWord();
        eventBus.emit('score:update', { gameId: 'refresher', score });
        updateStatus();
        inputEl.value = '';

        if (currentMode === 'normal' || currentMode === 'endless') checkLevelUp();
        return;
      }
    }
    if (sound && sound.refresherMiss) sound.refresherMiss();
    else if (sound && sound.typeMiss) sound.typeMiss();
    inputEl.value = '';
  }

  function checkLevelUp() {
    const threshold = currentMode === 'endless'
      ? LEVEL_UP_CORRECT[Math.min(level, 5)] + (level > 5 ? (level - 5) * 12 : 0)
      : LEVEL_UP_CORRECT[level];

    if (level < 5 && correctCount >= threshold) {
      level++;
    } else if (currentMode === 'endless' && level >= 5 && correctCount >= threshold) {
      level++;
    } else {
      return;
    }

    const cfg = LEVEL_CONFIG[Math.min(level, 5)];
    currentSpeed = currentMode === 'endless' && level > 5
      ? cfg.speed + (level - 5) * 25
      : cfg.speed;
    spawnInterval = Math.max(800, cfg.spawnInterval - (currentMode === 'endless' && level > 5 ? (level - 5) * 150 : 0));
    clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnNumber, spawnInterval);
    if (sound && sound.refresherLevelUp) sound.refresherLevelUp();
    updateStatus();
  }

  function loop(ts) {
    if (!isRunning) return;
    update(ts);
    draw(ts);
    rafId = requestAnimationFrame(loop);
  }

  function update(ts) {
    if (isGameOver) return;
    for (let i = numbers.length - 1; i >= 0; i--) {
      numbers[i].y += numbers[i].speed / 60;
      if (numbers[i].y > DANGER_Y + 20) {
        numbers.splice(i, 1);
        if (isFinite(lives)) {
          lives--;
          updateStatus();
          if (sound && sound.refresherHurt) sound.refresherHurt();
          if (lives <= 0) {
            isGameOver = true;
            clearInterval(spawnTimer);
            clearInterval(timerInterval);
            if (sound && sound.refresherGameOver) sound.refresherGameOver();
            else if (sound && sound.typeGameOver) sound.typeGameOver();
            eventBus.emit('game:over', { gameId: 'refresher', score, result: 'lose' });
            return;
          }
        }
      }
    }

    for (let i = flashNumbers.length - 1; i >= 0; i--) {
      flashNumbers[i].life -= 1 / 60;
      if (flashNumbers[i].life <= 0) flashNumbers.splice(i, 1);
    }
  }

  function drawChequeBorder() {
    const m = 16;
    ctx.strokeStyle = '#b8956a';
    ctx.lineWidth = 2;
    ctx.strokeRect(m, m, CANVAS_W - m * 2, CANVAS_H - m * 2);

    ctx.strokeStyle = '#d4b896';
    ctx.lineWidth = 1;
    ctx.strokeRect(m + 5, m + 5, CANVAS_W - (m + 5) * 2, CANVAS_H - (m + 5) * 2);

    const cs = 10;
    const corners = [
      [m + 2, m + 2], [CANVAS_W - m - 2 - cs, m + 2],
      [m + 2, CANVAS_H - m - 2 - cs], [CANVAS_W - m - 2 - cs, CANVAS_H - m - 2 - cs]
    ];
    ctx.fillStyle = '#b8956a';
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, cs, cs);
      ctx.fillStyle = '#f5f0e0';
      ctx.fillRect(cx + 2, cy + 2, cs - 4, cs - 4);
      ctx.fillStyle = '#b8956a';
    }

    ctx.fillStyle = '#b8956a55';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('PAY TO THE ORDER OF', CANVAS_W - m - 10, m + 24);
    ctx.textAlign = 'start';
  }

  function draw(ts) {
    const pad = 20;
    ctx.fillStyle = '#fdfaf4';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    for (let y = pad; y < CANVAS_H - pad; y += 3) {
      ctx.fillStyle = `rgba(180,160,130,${0.03 + Math.sin(y * 0.1 + ts * 0.0001) * 0.01})`;
      ctx.fillRect(pad, y, CANVAS_W - pad * 2, 2);
    }

    drawChequeBorder();

    ctx.fillStyle = 'rgba(180,130,130,0.08)';
    ctx.fillRect(pad, DANGER_Y, CANVAS_W - pad * 2, CANVAS_H - DANGER_Y - pad);

    ctx.strokeStyle = '#c4a080'; ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]); ctx.lineDashOffset = -ts / 50;
    ctx.beginPath(); ctx.moveTo(pad, DANGER_Y); ctx.lineTo(CANVAS_W - pad, DANGER_Y); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#c4a08088'; ctx.font = 'italic 11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('—— void after ——', CANVAS_W - pad - 8, DANGER_Y - 6);
    ctx.textAlign = 'start';

    for (const n of numbers) {
      ctx.fillStyle = n.color;
      ctx.font = `bold ${n.fontSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.1)'; ctx.shadowBlur = 3;
      ctx.fillText(n.display, n.x, n.y);
      ctx.shadowBlur = 0;
      ctx.textAlign = 'start';
    }

    for (const fn of flashNumbers) {
      const alpha = fn.life / 0.35;
      const scale = 1 + (1 - alpha) * 0.4;
      ctx.save();
      ctx.translate(fn.x, fn.y);
      ctx.scale(scale, scale);
      ctx.fillStyle = `rgba(46,139,46,${alpha})`;
      ctx.font = `bold ${fn.fontSize + 4}px monospace`;
      ctx.textAlign = 'center';
      ctx.shadowColor = '#2e8b2e99'; ctx.shadowBlur = 16;
      ctx.fillText(fn.display, 0, 0);
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }

  function updateStatus() {
    const cfg = LEVEL_CONFIG[Math.min(level, 5)];
    const livesText = isFinite(lives) ? '❤️'.repeat(Math.max(0, lives)) : '';
    const timerHtml = timerSec !== undefined && currentMode === 'speedrun'
      ? `<span class="refresher-timer visible" style="color:${timerSec <= 10 ? '#8b0000' : '#8b6914'}">⏱ ${timerSec}s</span>`
      : '<span class="refresher-timer hidden"></span>';
    const levelText = currentMode === 'endless' && level > 5 ? `Lv ${level}+` : `Lv ${Math.min(level, 5)}`;
    statusEl.innerHTML = `
      <span class="refresher-lives">${livesText}</span>
      <span class="refresher-level-badge" style="background:${cfg.color}18;color:${cfg.color};border-color:${cfg.color}44">${levelText}</span>
      <span class="refresher-score">Score: ${score}</span>
      <span class="refresher-range" style="color:${cfg.color}cc">${cfg.label}</span>
      ${timerHtml}
    `;
  }

  function pause() {
    isRunning = false;
    clearInterval(spawnTimer);
    clearInterval(timerInterval);
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function resume() {
    if (isRunning) return;
    isRunning = true;
    if (currentMode === 'speedrun') {
      timerInterval = setInterval(() => {
        if (!isRunning || isGameOver) return;
        timerSec--;
        updateStatus();
        if (timerSec <= 0) {
          isGameOver = true;
          clearInterval(spawnTimer);
          clearInterval(timerInterval);
          if (sound && sound.refresherGameOver) sound.refresherGameOver();
          else if (sound && sound.typeGameOver) sound.typeGameOver();
          eventBus.emit('game:over', { gameId: 'refresher', score, result: 'lose' });
        }
      }, 1000);
    }
    spawnTimer = setInterval(spawnNumber, spawnInterval);
    rafId = requestAnimationFrame(loop);
  }

  function destroy() {
    pause();
    inputEl.removeEventListener('keydown', onInputKey);
    inputEl.removeEventListener('input', onInputChange);
    if (container) container.innerHTML = '';
    container = null; eventBus = null; sound = null; wrapper = null;
  }

  function getScore() { return score; }

  return { init, start, pause, resume, destroy, getScore };
}
