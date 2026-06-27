const CANVAS_W = 600;
const CANVAS_H = 800;
const GRAVITY = 1500;
const JUMP_VEL = -640;
const MOVE_SPEED = 180;
const PLATFORM_H = 24;
const PLATFORM_MIN_W = 85;
const PLATFORM_MAX_W = 180;
const MIN_GAP = 50;
const MAX_GAP = 135;
const CAMERA_LERP = 0.09;
const FLOOR_Y = 660;
const DEATH_ZONE_OFFSET = 100;
const PLAYER_W = 30;
const PLAYER_H = 44;
const ROTATION_BASE = 8;
const ROTATION_PER_COMBO = 2.5;

import { setupCanvas } from '../setupCanvas.js';

export function createIcyTowerGame() {
  let container, eventBus, sound, canvas, ctx;
  let player, platforms, cameraY, score, combo, maxCombo, highScore;
  let isRunning, isGameOver, state;
  let rafId, lastTime;
  let keyDown, jumpPressed;
  let snowParticles = [];
  let sparkParticles = [];
  let trailParticles = [];
  let comboTexts = [];
  let screenShake = 0;
  let screenGlow = 0;
  let bgMountains = [];
  let bgStars = [];
  let floorTransition = 0;

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container icytower-container';

    const hud = document.createElement('div');
    hud.className = 'icytower-hud';
    hud.id = 'icytower-hud';
    hud.innerHTML = `
      <div class="icytower-floor-wrap">
        <span class="icytower-floor-label">FLOOR</span>
        <span class="icytower-floor-value" id="icytower-score">0</span>
        <span class="icytower-hs-label">BEST</span>
        <span class="icytower-hs-value" id="icytower-hs">0</span>
      </div>
      <div class="icytower-combo-area">
        <span class="icytower-combo-text" id="icytower-combo-text" style="opacity:0"></span>
        <span class="icytower-combo-mult" id="icytower-combo-mult" style="opacity:0"></span>
      </div>
    `;
    wrapper.appendChild(hud);

    const canvasWrapper = document.createElement('div');
    canvasWrapper.className = 'game-canvas-wrapper icytower-canvas-wrap';

    canvas = document.createElement('canvas');
    // width removed for setupCanvas
    // height removed for setupCanvas
    canvasWrapper.appendChild(canvas);
    wrapper.appendChild(canvasWrapper);

    const hint = document.createElement('p');
    hint.textContent = 'Press Space or tap to jump — climb the icy tower!';
    hint.className = 'icytower-hint';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
    ctx = setupCanvas(canvas, CANVAS_W, CANVAS_H);
  }

  function generateBackground() {
    bgMountains = [];
    for (let x = -100; x < CANVAS_W + 200; x += 50 + Math.random() * 90) {
      bgMountains.push({
        x, h: 50 + Math.random() * 140, w: 70 + Math.random() * 180
      });
    }
    bgStars = [];
    for (let i = 0; i < 60; i++) {
      bgStars.push({
        x: Math.random() * CANVAS_W,
        y: Math.random() * CANVAS_H,
        r: 0.3 + Math.random() * 1.3,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  function generatePlatforms(fromY, count) {
    let y = fromY;
    const result = [];
    for (let i = 0; i < count; i++) {
      const typeRand = Math.random();
      let w, style;
      if (typeRand < 0.15) {
        w = PLATFORM_MIN_W * 0.7;
        style = 'narrow';
      } else if (typeRand < 0.25) {
        w = PLATFORM_MAX_W * 1.2;
        style = 'wide';
      } else if (typeRand < 0.35) {
        w = PLATFORM_MIN_W + Math.random() * (PLATFORM_MAX_W - PLATFORM_MIN_W);
        style = 'sparkle';
      } else {
        w = PLATFORM_MIN_W + Math.random() * (PLATFORM_MAX_W - PLATFORM_MIN_W);
        style = 'normal';
      }
      const margin = 25;
      const x = margin + Math.random() * (CANVAS_W - margin * 2 - w) + w / 2;
      const gap = MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP);
      y += gap;
      result.push({ x, y, w, style });
    }
    return result;
  }

  function start() {
    isRunning = true;
    isGameOver = false;
    state = 'playing';
    score = 0;
    combo = 0;
    maxCombo = 0;
    const stored = JSON.parse(localStorage.getItem('miniGames_highScores') || '{}');
    highScore = stored.icytower || 0;
    cameraY = 0;
    screenShake = 0;
    screenGlow = 0;
    floorTransition = 0;
    snowParticles = [];
    sparkParticles = [];
    trailParticles = [];
    comboTexts = [];
    keyDown = {};
    jumpPressed = false;

    generateBackground();

    platforms = [
      { x: CANVAS_W / 2, y: FLOOR_Y, w: 220, style: 'wide' },
      ...generatePlatforms(FLOOR_Y - 30, 10),
    ];

    player = {
      x: CANVAS_W / 2,
      y: FLOOR_Y - PLATFORM_H / 2 - PLAYER_H / 2,
      vx: MOVE_SPEED,
      vy: 0,
      onGround: true,
      facingRight: true,
      currentPlatform: platforms[0],
      lastPlatformY: platforms[0].y,
      squash: 0,
      rotation: 0,
      rotationSpeed: 0,
      comboAtJump: 0,
    };

    cameraY = player.y - CANVAS_H * 0.45;

    for (let i = 0; i < 70; i++) {
      snowParticles.push({
        x: Math.random() * CANVAS_W,
        y: Math.random() * CANVAS_H,
        r: 0.8 + Math.random() * 2.5,
        vy: 15 + Math.random() * 45,
        vx: -15 + Math.random() * 30,
        opacity: 0.2 + Math.random() * 0.7,
        wobble: Math.random() * Math.PI * 2
      });
    }

    updateHUD();

    const hintEl = container.querySelector('.icytower-hint');
    if (hintEl) hintEl.style.display = '';

    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);

    if (!container._icyTowerHandlers) {
      const kh = (e) => {
        keyDown[e.code] = true;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          jumpPressed = true;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
        }
      };
      const ku = (e) => { keyDown[e.code] = false; };
      const th = (e) => {
        e.preventDefault();
        jumpPressed = true;
      };
      const mh = (e) => {
        e.preventDefault();
        jumpPressed = true;
      };
      window.addEventListener('keydown', kh);
      window.addEventListener('keyup', ku);
      canvas.addEventListener('touchstart', th, { passive: false });
      canvas.addEventListener('mousedown', mh);
      container._icyTowerHandlers = { kh, ku, th, mh };
    }
  }

  function updateHUD() {
    const scoreEl = document.getElementById('icytower-score');
    const hsEl = document.getElementById('icytower-hs');
    const comboTextEl = document.getElementById('icytower-combo-text');
    const comboMultEl = document.getElementById('icytower-combo-mult');
    if (scoreEl) scoreEl.textContent = score;
    if (hsEl) hsEl.textContent = highScore;
    if (comboTextEl && comboMultEl) {
      if (combo > 1) {
        comboTextEl.style.opacity = '1';
        comboTextEl.textContent = getComboLabel(combo);
        comboTextEl.style.color = getComboColor(combo);
        comboMultEl.style.opacity = '1';
        comboMultEl.textContent = `x${combo}`;
        comboMultEl.style.color = getComboColor(combo);
      } else {
        comboTextEl.style.opacity = '0';
        comboMultEl.style.opacity = '0';
      }
    }
  }

  function getComboLabel(c) {
    if (c >= 30) return 'GODLIKE!';
    if (c >= 20) return 'INCREDIBLE!';
    if (c >= 15) return 'AMAZING!';
    if (c >= 10) return 'AWESOME!';
    if (c >= 7) return 'GREAT!';
    if (c >= 4) return 'NICE!';
    return 'COMBO';
  }

  function getComboColor(c) {
    if (c >= 30) return '#ff00ff';
    if (c >= 20) return '#ff4444';
    if (c >= 15) return '#ff8800';
    if (c >= 10) return '#ffd93d';
    if (c >= 7) return '#ffdd57';
    if (c >= 4) return '#a0ffa0';
    return '#a0e7ff';
  }

  function getComboTrailColor(c) {
    if (c >= 20) return '#ff44ff';
    if (c >= 15) return '#ff4444';
    if (c >= 10) return '#ff8800';
    if (c >= 5) return '#ffd93d';
    if (c >= 3) return '#a0ffa0';
    return '#80d8ff';
  }

  function addSparkParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 250;
      sparkParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        life: 0.25 + Math.random() * 0.55,
        maxLife: 0.25 + Math.random() * 0.55,
        r: 1.5 + Math.random() * 3.5,
        color: color || '#e0f7ff'
      });
    }
  }

  function addComboText(x, y, c) {
    comboTexts.push({
      x, y,
      text: getComboLabel(c),
      life: 0.8,
      maxLife: 0.8,
      combo: c
    });
  }

  function loop(now) {
    if (!isRunning) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    render();
    jumpPressed = false;
    rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (state !== 'playing') return;

    screenShake *= 0.82;
    screenGlow *= 0.9;
    floorTransition = Math.max(0, floorTransition - dt * 2);

    const p = player;

    p.vy += GRAVITY * dt;

    const speedBonus = Math.min(score * 2.5, 200);
    const hSpeed = MOVE_SPEED + speedBonus;
    let moveDir = p.facingRight ? 1 : -1;

    if (keyDown['ArrowLeft'] || keyDown['KeyA']) {
      moveDir = -1;
      p.facingRight = false;
    } else if (keyDown['ArrowRight'] || keyDown['KeyD']) {
      moveDir = 1;
      p.facingRight = true;
    }

    p.x += moveDir * hSpeed * dt;

    if (p.x < PLAYER_W / 2) {
      p.x = PLAYER_W / 2;
      p.facingRight = true;
    }
    if (p.x > CANVAS_W - PLAYER_W / 2) {
      p.x = CANVAS_W - PLAYER_W / 2;
      p.facingRight = false;
    }

    p.y += p.vy * dt;

    if (!p.onGround) {
      const rotSpeed = ROTATION_BASE + p.comboAtJump * ROTATION_PER_COMBO;
      p.rotation += rotSpeed * dt;
    }

    if (jumpPressed && p.onGround) {
      p.vy = JUMP_VEL;
      p.onGround = false;
      p.currentPlatform = null;
      p.comboAtJump = combo;
      p.squash = -0.4;
      if (sound.icyJump) sound.icyJump();
    }

    const playerLeft = p.x - PLAYER_W / 2;
    const playerRight = p.x + PLAYER_W / 2;
    const playerBottom = p.y + PLAYER_H / 2;
    const playerTop = p.y - PLAYER_H / 2;

    p.onGround = false;

    for (const plat of platforms) {
      const platLeft = plat.x - plat.w / 2;
      const platRight = plat.x + plat.w / 2;
      const platTop = plat.y;
      const platBottom = plat.y + PLATFORM_H;

      if (playerRight > platLeft && playerLeft < platRight) {
        const prevBottom = playerBottom - p.vy * dt;
        if (p.vy >= 0 && prevBottom <= platTop + 4 && playerBottom >= platTop && playerBottom <= platBottom) {
          p.y = platTop - PLAYER_H / 2;
          p.vy = 0;
          p.onGround = true;
          p.rotation = Math.round(p.rotation / (Math.PI * 2)) * Math.PI * 2;
          p.rotationSpeed = 0;
          p.squash = 0.8;

          if (p.currentPlatform !== plat) {
            if (plat.y < p.lastPlatformY) {
              p.lastPlatformY = plat.y;
              combo++;
              if (combo > maxCombo) maxCombo = combo;
              score++;
              if (score > highScore) {
                highScore = score;
              }
              floorTransition = 1;
              eventBus.emit('score:update', { gameId: 'icytower', score });
              updateHUD();

              const cx = p.x;
              const cy = p.y + PLAYER_H / 2;
              const trailColor = getComboTrailColor(combo);
              addSparkParticles(cx, cy, 10 + combo * 3, trailColor);
              addSparkParticles(cx, cy, 5 + combo, '#ffffff');

              if (combo >= 5 && combo % 5 === 0) {
                addComboText(cx, p.y - PLAYER_H, combo);
                screenShake = Math.min(combo * 0.6, 10);
              }

              if (combo >= 3) {
                screenGlow = Math.min(combo * 0.04, 1);
              }

              if (sound.icyLand) sound.icyLand();
              if (combo > 1 && sound.icyCombo) sound.icyCombo(combo);
              if (combo > 1) {
                const ctEl = document.getElementById('icytower-combo-text');
                const cmEl = document.getElementById('icytower-combo-mult');
                [ctEl, cmEl].forEach(el => {
                  if (el) {
                    el.classList.remove('icytower-combo-pop');
                    void el.offsetWidth;
                    el.classList.add('icytower-combo-pop');
                  }
                });
              }
              if (combo === 10 || combo === 25 || combo === 50 || combo === 100) {
                if (sound.icyMilestone) sound.icyMilestone(combo);
              }
            } else {
              p.lastPlatformY = plat.y;
              combo = 0;
              updateHUD();
            }
            p.currentPlatform = plat;
          } else {
            combo = 0;
            updateHUD();
          }
        }
      }
    }

    p.squash *= Math.pow(0.88, dt * 60);


    if (combo >= 3 && p.onGround) {
      const now = performance.now() * 0.001;
      const interval = Math.max(0.02, 0.06 - combo * 0.002);
      if (!p._lastTrailTime || now - p._lastTrailTime > interval) {
        p._lastTrailTime = now;
        trailParticles.push({
          x: p.x + (Math.random() - 0.5) * 14,
          y: p.y + PLAYER_H / 2,
          vx: (Math.random() - 0.5) * 30,
          vy: -30 - Math.random() * 80,
          life: 0.25 + Math.random() * 0.35,
          maxLife: 0.5,
          r: 2 + Math.random() * 3,
          color: getComboTrailColor(combo)
        });
      }
    }

    if (combo === 0) {
      p._lastTrailTime = null;
    }

    const targetCamY = p.y - CANVAS_H * 0.45;
    cameraY += (targetCamY - cameraY) * CAMERA_LERP;

    const screenPlayerBottom = p.y + PLAYER_H / 2 - cameraY;
    if (screenPlayerBottom > CANVAS_H + 80) {
      triggerGameOver();
      return;
    }

    const highestPlatform = platforms.reduce((max, pl) => Math.max(max, pl.y), FLOOR_Y);
    const generateThreshold = cameraY + CANVAS_H * 1.4;
    if (highestPlatform < generateThreshold) {
      const newPlats = generatePlatforms(highestPlatform + 10, 8);
      platforms.push(...newPlats);
    }

    platforms = platforms.filter(pl => pl.y + PLATFORM_H > cameraY - 300);

    for (let i = snowParticles.length - 1; i >= 0; i--) {
      const s = snowParticles[i];
      s.y += s.vy * dt;
      s.x += s.vx * dt + Math.sin(performance.now() * 0.001 + s.wobble) * 0.4;
      if (s.y > CANVAS_H + 15) { s.y = -15; s.x = Math.random() * CANVAS_W; }
      if (s.x < -15) s.x = CANVAS_W + 15;
      if (s.x > CANVAS_W + 15) s.x = -15;
    }

    for (let i = sparkParticles.length - 1; i >= 0; i--) {
      const s = sparkParticles[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 200 * dt;
      s.life -= dt;
      if (s.life <= 0) sparkParticles.splice(i, 1);
    }

    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const s = trailParticles[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) trailParticles.splice(i, 1);
    }

    for (let i = comboTexts.length - 1; i >= 0; i--) {
      const ct = comboTexts[i];
      ct.y -= 60 * dt;
      ct.life -= dt;
      if (ct.life <= 0) comboTexts.splice(i, 1);
    }
  }

  function triggerGameOver() {
    state = 'over';
    isGameOver = true;
    screenShake = 18;
    if (sound.icyDie) sound.icyDie();
    setTimeout(() => {
      if (!isRunning) return;
      const hintEl = container.querySelector('.icytower-hint');
      if (hintEl) hintEl.style.display = 'none';
      eventBus.emit('game:over', { gameId: 'icytower', score, result: 'lose' });
    }, 900);
  }

  function worldToScreen(wx, wy) {
    return { x: wx, y: wy - cameraY };
  }

  function render() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const sx = (Math.random() - 0.5) * screenShake;
    const sy = (Math.random() - 0.5) * screenShake;
    ctx.save();
    ctx.translate(sx, sy);

    drawBackground();
    drawPlatforms();
    drawPlayer();
    drawTrailParticles();
    drawSparkParticles();
    drawComboTexts();
    drawSnow();
    drawScreenEdge();
    drawScreenGlow();

    ctx.restore();
  }

  function drawBackground() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    skyGrad.addColorStop(0, '#070b1a');
    skyGrad.addColorStop(0.3, '#0f1d3d');
    skyGrad.addColorStop(0.6, '#152d52');
    skyGrad.addColorStop(1, '#132842');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const now = performance.now() * 0.001;
    for (const star of bgStars) {
      const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(now * 0.7 + star.twinkle));
      ctx.fillStyle = `rgba(190,220,255,${twinkle * 0.6})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const parallaxFar = (cameraY * 0.03) % (CANVAS_H + 300);
    const parallaxMid = (cameraY * 0.07) % (CANVAS_H + 300);

    ctx.fillStyle = '#0a1a35';
    for (let i = -1; i < 3; i++) {
      for (const m of bgMountains) {
        const baseY = CANVAS_H + 80;
        const mx = m.x;
        const my = baseY - m.h - i * (CANVAS_H + 300) + parallaxFar;
        const mw = m.w;
        ctx.beginPath();
        ctx.moveTo(mx - mw / 2, baseY - i * (CANVAS_H + 300) + parallaxFar);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + mw / 2, baseY - i * (CANVAS_H + 300) + parallaxFar);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = '#0c2040';
    for (let i = -1; i < 3; i++) {
      for (const m of bgMountains) {
        const baseY = CANVAS_H + 80;
        const mx = m.x + 40;
        const my = baseY - m.h * 0.55 - i * (CANVAS_H + 300) + parallaxMid;
        const mw = m.w * 0.75;
        ctx.beginPath();
        ctx.moveTo(mx - mw / 2, baseY - i * (CANVAS_H + 300) + parallaxMid);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + mw / 2, baseY - i * (CANVAS_H + 300) + parallaxMid);
        ctx.closePath();
        ctx.fill();
      }
    }

    const auroraGrad = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
    auroraGrad.addColorStop(0, 'rgba(15,180,160,0)');
    auroraGrad.addColorStop(0.25, 'rgba(15,180,160,0.03)');
    auroraGrad.addColorStop(0.5, 'rgba(50,200,180,0.05)');
    auroraGrad.addColorStop(0.75, 'rgba(15,170,150,0.03)');
    auroraGrad.addColorStop(1, 'rgba(15,180,160,0)');
    ctx.fillStyle = auroraGrad;
    ctx.fillRect(0, 30 + Math.sin(now * 0.25) * 25, CANVAS_W, 90);
  }

  function drawPlatforms() {
    const visibleBottom = cameraY + CANVAS_H + 60;
    const visibleTop = cameraY - 120;

    for (const plat of platforms) {
      if (plat.y + PLATFORM_H < visibleTop || plat.y > visibleBottom) continue;

      const s = worldToScreen(plat.x, plat.y);
      const hw = plat.w / 2;
      const depth = PLATFORM_H * 1.15;

      const tl = { x: s.x - hw, y: s.y };
      const tr = { x: s.x + hw, y: s.y };
      const bl = { x: s.x - hw, y: s.y + PLATFORM_H };
      const br = { x: s.x + hw, y: s.y + PLATFORM_H };
      const fbl = { x: s.x - hw, y: s.y + PLATFORM_H + depth };
      const fbr = { x: s.x + hw, y: s.y + PLATFORM_H + depth };

      const frontTop = getPlatformColor(plat.style, 'frontTop');
      const frontMid = getPlatformColor(plat.style, 'frontMid');
      const frontBot = getPlatformColor(plat.style, 'frontBot');
      const topLight = getPlatformColor(plat.style, 'topLight');
      const topMid = getPlatformColor(plat.style, 'topMid');
      const topDark = getPlatformColor(plat.style, 'topDark');

      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(fbr.x, fbr.y);
      ctx.lineTo(fbl.x, fbl.y);
      ctx.closePath();
      const frontGrad = ctx.createLinearGradient(s.x, s.y + PLATFORM_H, s.x, s.y + PLATFORM_H + depth);
      frontGrad.addColorStop(0, frontTop);
      frontGrad.addColorStop(0.5, frontMid);
      frontGrad.addColorStop(1, frontBot);
      ctx.fillStyle = frontGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tl.x, tl.y);
      ctx.lineTo(tr.x, tr.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(bl.x, bl.y);
      ctx.closePath();
      const topGrad = ctx.createLinearGradient(s.x - hw, s.y, s.x + hw, s.y + PLATFORM_H);
      topGrad.addColorStop(0, topLight);
      topGrad.addColorStop(0.5, topMid);
      topGrad.addColorStop(1, topDark);
      ctx.fillStyle = topGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      const lineCount = Math.max(2, Math.floor(plat.w / 22));
      for (let i = 0; i < lineCount; i++) {
        const lx = s.x - hw + 8 + i * (plat.w - 16) / Math.max(lineCount - 1, 1);
        const ly = s.y + 3 + Math.sin(i * 1.9 + plat.x * 0.01) * 3;
        ctx.fillRect(lx, ly, 2 + Math.random() * 2.5, 1);
      }

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(s.x - hw + 3, s.y + PLATFORM_H - 2, plat.w - 6, 2);

      if (plat.style === 'sparkle') {
        const sparkleTime = performance.now() * 0.001 + plat.x;
        for (let j = 0; j < 3; j++) {
          const sx2 = s.x - hw + 10 + j * (plat.w - 20) / 2;
          const sy2 = s.y + 6 + Math.sin(sparkleTime * 3 + j) * 4;
          const alpha = 0.2 + 0.5 * Math.abs(Math.sin(sparkleTime * 4 + j));
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx.beginPath();
          ctx.arc(sx2, sy2, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function getPlatformColor(style, part) {
    switch (style) {
      case 'narrow':
        switch (part) {
          case 'frontTop': return '#ff7744';
          case 'frontMid': return '#e05533';
          case 'frontBot': return '#b03322';
          case 'topLight': return '#ffe0cc';
          case 'topMid': return '#ffbb88';
          case 'topDark': return '#ee9955';
          default: return '#fff';
        }
      case 'wide':
        switch (part) {
          case 'frontTop': return '#40cc88';
          case 'frontMid': return '#28aa66';
          case 'frontBot': return '#1a8844';
          case 'topLight': return '#d0ffe8';
          case 'topMid': return '#a0f0c8';
          case 'topDark': return '#70dda8';
          default: return '#fff';
        }
      case 'sparkle':
        switch (part) {
          case 'frontTop': return '#bb77ee';
          case 'frontMid': return '#9955cc';
          case 'frontBot': return '#7733aa';
          case 'topLight': return '#f0e0ff';
          case 'topMid': return '#ddbbff';
          case 'topDark': return '#cc99ff';
          default: return '#fff';
        }
      default:
        switch (part) {
          case 'frontTop': return '#66d0ee';
          case 'frontMid': return '#44aad4';
          case 'frontBot': return '#2288b0';
          case 'topLight': return '#e0f8ff';
          case 'topMid': return '#b8eeff';
          case 'topDark': return '#88ddf8';
          default: return '#fff';
        }
    }
  }

  function drawPlayer() {
    const p = player;
    const s = worldToScreen(p.x, p.y);

    if (s.y < -120 || s.y > CANVAS_H + 250) return;

    ctx.save();
    ctx.translate(s.x, s.y);

    const dir = p.facingRight ? 1 : -1;
    const sq = p.squash;
    const rot = p.onGround ? 0 : p.rotation;

    ctx.save();

    const scaleX = 1 + sq * 0.18;
    const scaleY = 1 - sq * 0.18;
    ctx.scale(scaleX, scaleY);

    if (rot !== 0) {
      ctx.rotate(rot * dir);
    }

    const bw = PLAYER_W * 0.5;
    const bh = PLAYER_H * 0.55;
    const bodyTop = -PLAYER_H * 0.28;
    const bodyBot = PLAYER_H * 0.25;

    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(0, PLAYER_H / 2 + 1, bw * 0.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    const torsoMid = (bodyTop + bodyBot) * 0.45;
    const tw = bw * 0.85;

    const jacketGrad = ctx.createLinearGradient(0, bodyTop, 0, torsoMid);
    jacketGrad.addColorStop(0, '#7755bb');
    jacketGrad.addColorStop(0.5, '#6644aa');
    jacketGrad.addColorStop(1, '#553399');
    ctx.fillStyle = jacketGrad;
    const r = bw * 0.5;
    ctx.beginPath();
    ctx.moveTo(-tw, torsoMid);
    ctx.quadraticCurveTo(-tw - r * 0.3, bodyTop + bh * 0.1, -tw * 0.7, bodyTop - 2);
    ctx.lineTo(tw * 0.7, bodyTop - 2);
    ctx.quadraticCurveTo(tw + r * 0.3, bodyTop + bh * 0.1, tw, torsoMid);
    ctx.lineTo(-tw, torsoMid);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(-tw * 0.3, bodyTop + 4, tw * 0.6, 2);

    const pantGrad = ctx.createLinearGradient(0, torsoMid, 0, bodyBot);
    pantGrad.addColorStop(0, '#3a5a88');
    pantGrad.addColorStop(1, '#1a3366');
    ctx.fillStyle = pantGrad;
    ctx.fillRect(-tw * 0.75, torsoMid, tw * 1.5, bodyBot - torsoMid);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(-tw * 0.75, torsoMid, tw * 1.5, bodyBot - torsoMid);

    const legPhase = p.onGround ? Math.sin(performance.now() * 0.01) * 2 : 0;
    ctx.fillStyle = '#221133';
    ctx.fillRect(-tw * 0.55, bodyBot - 7 + legPhase, tw * 0.45, 8);
    ctx.fillRect(tw * 0.1, bodyBot - 7 - legPhase, tw * 0.45, 8);
    ctx.fillStyle = '#111122';
    ctx.fillRect(-tw * 0.5, bodyBot + 1 + legPhase, tw * 0.35, 3);
    ctx.fillRect(tw * 0.15, bodyBot + 1 - legPhase, tw * 0.35, 3);

    ctx.fillStyle = '#ffe0c0';
    ctx.beginPath();
    ctx.arc(0, bodyTop + bh * 0.18, bw * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    const hairColor = '#2a2a2a';
    ctx.fillStyle = hairColor;
    for (let i = -1; i <= 1; i++) {
      const spikeX = i * bw * 0.35;
      const spikeBaseY = bodyTop + bh * 0.05;
      const spikeTipY = bodyTop - bw * 0.55 + Math.abs(i) * bw * 0.15;
      const spikeW = bw * 0.18 - Math.abs(i) * bw * 0.04;
      ctx.beginPath();
      ctx.moveTo(spikeX - spikeW, spikeBaseY);
      ctx.lineTo(spikeX, spikeTipY);
      ctx.lineTo(spikeX + spikeW, spikeBaseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#444';
    for (let i = -1; i <= 1; i++) {
      const spikeX = i * bw * 0.35;
      const spikeBaseY = bodyTop + bh * 0.05;
      const spikeTipY = bodyTop - bw * 0.55 + Math.abs(i) * bw * 0.15;
      ctx.beginPath();
      ctx.moveTo(spikeX - bw * 0.04, spikeBaseY);
      ctx.lineTo(spikeX, spikeTipY);
      ctx.lineTo(spikeX + bw * 0.02, spikeBaseY);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-bw * 0.15, bodyTop + bh * 0.12, bw * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bw * 0.15, bodyTop + bh * 0.12, bw * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-bw * 0.16, bodyTop + bh * 0.10, bw * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bw * 0.14, bodyTop + bh * 0.10, bw * 0.04, 0, Math.PI * 2);
    ctx.fill();

    const armSwing = p.onGround ? Math.sin(performance.now() * 0.008) * 3 : 2;
    ctx.strokeStyle = '#553399';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-tw * 0.8, bodyTop + bh * 0.2);
    ctx.lineTo(-tw * 1.2, bodyTop + bh * 0.5 + armSwing);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tw * 0.8, bodyTop + bh * 0.2);
    ctx.lineTo(tw * 1.2, bodyTop + bh * 0.5 - armSwing);
    ctx.stroke();
    ctx.lineCap = 'butt';

    ctx.restore();
    ctx.restore();
  }

  function drawTrailParticles() {
    for (const s of trailParticles) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const sy = s.y - cameraY;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.x, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawSparkParticles() {
    for (const s of sparkParticles) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const sy = s.y - cameraY;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.x, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawComboTexts() {
    for (const ct of comboTexts) {
      const alpha = Math.max(0, ct.life / ct.maxLife);
      const sy = ct.y - cameraY;
      const scale = 1 + (1 - alpha) * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ct.x, sy);
      ctx.scale(scale, scale);
      ctx.font = `bold ${Math.floor(18 + ct.combo * 0.5)}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = getComboColor(ct.combo);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeText(ct.text, 0, 0);
      ctx.fillText(ct.text, 0, 0);
      ctx.restore();
    }
  }

  function drawSnow() {
    for (const s of snowParticles) {
      ctx.fillStyle = `rgba(210,235,255,${s.opacity})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawScreenEdge() {
    ctx.fillStyle = '#070b1a';
    ctx.fillRect(0, -250, CANVAS_W, 250);
    ctx.fillStyle = 'rgba(7,11,26,0.7)';
    ctx.fillRect(0, CANVAS_H, CANVAS_W, 250);
  }

  function drawScreenGlow() {
    if (screenGlow > 0.01) {
      const glowGrad = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H * 0.4, CANVAS_H * 0.3, CANVAS_W / 2, CANVAS_H * 0.4, CANVAS_H * 1.2);
      const c = getComboTrailColor(combo);
      const r = parseInt(c.slice(1, 3), 16);
      const g = parseInt(c.slice(3, 5), 16);
      const b = parseInt(c.slice(5, 7), 16);
      glowGrad.addColorStop(0, 'rgba(0,0,0,0)');
      glowGrad.addColorStop(1, `rgba(${r},${g},${b},${screenGlow * 0.25})`);
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  function pause() {
    isRunning = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resume() {
    if (!isRunning && !isGameOver) {
      isRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function destroy() {
    pause();
    isRunning = false;
    if (container && container._icyTowerHandlers) {
      const h = container._icyTowerHandlers;
      window.removeEventListener('keydown', h.kh);
      window.removeEventListener('keyup', h.ku);
      if (canvas) {
        canvas.removeEventListener('touchstart', h.th);
        canvas.removeEventListener('mousedown', h.mh);
      }
      delete container._icyTowerHandlers;
    }
    if (container) container.innerHTML = '';
    container = null;
    eventBus = null;
    sound = null;
    canvas = null;
    ctx = null;
  }

  function getScore() {
    return score;
  }

  return { init, start, pause, resume, destroy, getScore };
}
