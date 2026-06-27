const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const PARTICLE_LIFE = 300;

import { setupCanvas } from '../setupCanvas.js';

export function createSnakeGame() {
  let container, eventBus, sound, canvas, ctx;
  let snake, food, direction, nextDirection, score, isRunning;
  let intervalId, animFrameId;
  let keyHandler;
  let particles = [];

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    score = 0;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'game-score-display';
    scoreDisplay.id = 'snake-score-display';
    scoreDisplay.textContent = 'Score: 0';
    wrapper.appendChild(scoreDisplay);

    const canvasWrapper = document.createElement('div');
    canvasWrapper.className = 'game-canvas-wrapper';
    canvasWrapper.style.border = '2px solid rgba(46,204,113,0.3)';

    canvas = document.createElement('canvas');
    canvasWrapper.appendChild(canvas);
    wrapper.appendChild(canvasWrapper);

    const hint = document.createElement('p');
    hint.textContent = 'Arrow keys or WASD to move';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
    ctx = setupCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);

    keyHandler = (e) => {
      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 's', 'S', 'a', 'A', 'd', 'D'].includes(key)) {
        e.preventDefault();
      }
      if (key === 'ArrowUp' || key === 'w' || key === 'W') setDirection('up');
      if (key === 'ArrowDown' || key === 's' || key === 'S') setDirection('down');
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') setDirection('left');
      if (key === 'ArrowRight' || key === 'd' || key === 'D') setDirection('right');
    };
    window.addEventListener('keydown', keyHandler);
  }

  function setDirection(dir) {
    const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (dir !== opposites[direction]) {
      nextDirection = dir;
    }
  }

  function start() {
    resetState();
    isRunning = true;
    intervalId = setInterval(tick, 150);
    animLoop();
  }

  function resetState() {
    const mid = Math.floor(GRID_SIZE / 2);
    snake = [{ x: mid, y: mid }];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    particles = [];
    updateScoreDisplay();
    spawnFood();
  }

  function spawnFood() {
    const occupied = new Set(snake.map(c => `${c.x},${c.y}`));
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (occupied.has(`${pos.x},${pos.y}`));
    food = pos;
  }

  function tick() {
    direction = nextDirection;
    sound.snakeTick();

    const head = { ...snake[0] };
    switch (direction) {
      case 'up': head.y -= 1; break;
      case 'down': head.y += 1; break;
      case 'left': head.x -= 1; break;
      case 'right': head.x += 1; break;
    }

    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      gameOver();
      return;
    }

    if (snake.some(c => c.x === head.x && c.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      updateScoreDisplay();
      eventBus.emit('score:update', { gameId: 'snake', score });
      sound.eat();
      spawnEatParticles(head.x, head.y);
      spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function spawnEatParticles(cx, cy) {
    const px = cx * CELL_SIZE + CELL_SIZE / 2;
    const py = cy * CELL_SIZE + CELL_SIZE / 2;
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
      const speed = 2 + Math.random() * 3;
      particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: PARTICLE_LIFE,
        maxLife: PARTICLE_LIFE,
        color: Math.random() > 0.5 ? '#e74c3c' : '#f39c12',
      });
    }
  }

  function drawGrid() {
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.strokeStyle = 'rgba(46,204,113,0.06)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= CANVAS_SIZE; x += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_SIZE; y += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_SIZE, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(46,204,113,0.03)';
    for (let x = 0; x < CANVAS_SIZE; x += CELL_SIZE) {
      for (let y = 0; y < CANVAS_SIZE; y += CELL_SIZE) {
        ctx.fillRect(x + 9, y + 9, 2, 2);
      }
    }
  }

  function drawSegment(cx, cy, color1, color2, isHead) {
    const x = cx * CELL_SIZE;
    const y = cy * CELL_SIZE;
    const pad = 1;
    const r = 4;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 2;

    const grad = ctx.createRadialGradient(
      x + CELL_SIZE * 0.35, y + CELL_SIZE * 0.3, r * 0.2,
      x + CELL_SIZE / 2, y + CELL_SIZE / 2, CELL_SIZE * 0.55
    );
    grad.addColorStop(0, color1);
    grad.addColorStop(0.7, color2);
    grad.addColorStop(1, '#0a4a1a');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, r);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(
      x + CELL_SIZE * 0.35, y + CELL_SIZE * 0.3,
      CELL_SIZE * 0.2, CELL_SIZE * 0.12,
      0, 0, Math.PI * 2
    );
    ctx.fill();

    if (isHead) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      const eyeOffX = direction === 'right' ? 12 : direction === 'left' ? 4 : 8;
      const eyeOffY = direction === 'up' ? 4 : direction === 'down' ? 12 : 5;
      ctx.beginPath();
      ctx.arc(x + eyeOffX, y + eyeOffY, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + (direction === 'right' ? 12 : direction === 'left' ? 4 : 13), y + (direction === 'up' ? 12 : direction === 'down' ? 5 : 13), 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(x + eyeOffX, y + eyeOffY, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + (direction === 'right' ? 12 : direction === 'left' ? 4 : 13), y + (direction === 'up' ? 12 : direction === 'down' ? 5 : 13), 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFood() {
    const cx = food.x * CELL_SIZE + CELL_SIZE / 2;
    const cy = food.y * CELL_SIZE + CELL_SIZE / 2;
    const pulse = Math.sin(Date.now() * 0.006) * 1.5;
    const baseR = CELL_SIZE / 2 - 2;
    const r = baseR + pulse;

    ctx.save();
    ctx.shadowColor = '#e74c3c';
    ctx.shadowBlur = 8 + pulse * 3;

    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#ff6b6b');
    grad.addColorStop(0.5, '#e74c3c');
    grad.addColorStop(1, '#8b0000');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, cy - r * 0.35, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawParticles() {
    for (const p of particles) {
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5 * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function draw() {
    drawGrid();

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 16;
    }
    particles = particles.filter(p => p.life > 0);

    drawParticles();

    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const isHead = i === 0;
      const t = i / Math.max(snake.length - 1, 1);
      const r1 = Math.round(30 + t * 16);
      const g1 = Math.round(180 + t * 40);
      const b1 = Math.round(80 + t * 40);
      const r2 = Math.round(18 + t * 10);
      const g2 = Math.round(120 + t * 30);
      const b2 = Math.round(50 + t * 30);
      drawSegment(seg.x, seg.y, `rgb(${r1},${g1},${b1})`, `rgb(${r2},${g2},${b2})`, isHead);
    }

    drawFood();
  }

  function animLoop() {
    if (!isRunning) return;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 16;
    }
    particles = particles.filter(p => p.life > 0);
    if (particles.length > 0) {
      draw();
    }
    animFrameId = requestAnimationFrame(animLoop);
  }

  function updateScoreDisplay() {
    const el = document.getElementById('snake-score-display');
    if (el) el.textContent = `Score: ${score}`;
  }

  function gameOver() {
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    sound.snakeDie();
    eventBus.emit('game:over', { gameId: 'snake', score, result: 'lose' });
  }

  function pause() {
    if (isRunning && intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function resume() {
    if (!isRunning) return;
    if (!intervalId) {
      intervalId = setInterval(tick, 150);
    }
    if (!animFrameId) {
      animLoop();
    }
  }

  function destroy() {
    pause();
    isRunning = false;
    if (keyHandler) {
      window.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    if (container) {
      container.innerHTML = '';
    }
    container = null;
    eventBus = null;
    sound = null;
  }

  function getScore() {
    return score;
  }

  return { init, start, pause, resume, destroy, getScore };
}
