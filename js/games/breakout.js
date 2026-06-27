const W = 600, H = 400;
const PAD_W = 80, PAD_H = 12;
const BALL_R = 6;
const ROWS = 8, COLS = 10;
const BRICK_W = 52, BRICK_H = 16, BRICK_GAP = 4;
const BRICK_TOP = 36;

import { setupCanvas } from '../setupCanvas.js';

export function createBreakoutGame() {
  let container, eventBus, sound, canvas, ctx;
  let paddle, ball, bricks, score, lives, isRunning;
  let rafId, lastTime;
  let mouseHandler, touchHandler;
  let brickCount;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    score = 0; lives = 3; isRunning = false;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'breakout-score'; sd.textContent = '❤️❤️❤️ Score: 0';
    wrap.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper';
    canvas = document.createElement('canvas'); cw.appendChild(canvas); wrap.appendChild(cw);
    const hint = document.createElement('p'); hint.textContent = 'Move mouse/touch to control paddle';
    wrap.appendChild(hint);
    container.appendChild(wrap); ctx = setupCanvas(canvas, W, H);
  }

  function start() {
    isRunning = true; lives = 3; score = 0; brickCount = 0;
    paddle = { x: W / 2 - PAD_W / 2, y: H - 24, w: PAD_W, h: PAD_H };
    resetBall();
    initBricks();
    updateDisplay();
    mouseHandler = e => { const r = canvas.getBoundingClientRect(); paddle.x = Math.max(0, Math.min(W - PAD_W, (e.clientX - r.left) * (W / r.width) - PAD_W / 2)); };
    touchHandler = e => { e.preventDefault(); const r = canvas.getBoundingClientRect(); const t = e.touches[0]; paddle.x = Math.max(0, Math.min(W - PAD_W, (t.clientX - r.left) * (W / r.width) - PAD_W / 2)); };
    window.addEventListener('mousemove', mouseHandler);
    canvas.addEventListener('touchmove', touchHandler, { passive: false });
    lastTime = performance.now();
    loop(lastTime);
  }

  function resetBall() { ball = { x: W / 2, y: paddle.y - BALL_R, r: BALL_R, vx: (Math.random() > 0.5 ? 1 : -1) * 200, vy: -300 }; }

  function initBricks() {
    bricks = []; const colors = ['#e74c3c','#e67e22','#f1c40f','#2ecc71','#3498db','#9b59b6','#1abc9c','#e91e63'];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        bricks.push({ x: c * (BRICK_W + BRICK_GAP) + 8, y: BRICK_TOP + r * (BRICK_H + BRICK_GAP), w: BRICK_W, h: BRICK_H, hit: false, color: colors[r % colors.length] });
        brickCount++;
      }
    }
  }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.033); lastTime = time;
    update(dt); draw(); rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = -ball.vx; sound.breakoutWall(); }
    if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -ball.vx; sound.breakoutWall(); }
    if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = -ball.vy; sound.breakoutWall(); }
    if (ball.y + ball.r > H + 20) { loseLife(); return; }

    if (ball.y + ball.r >= paddle.y && ball.y + ball.r <= paddle.y + paddle.h + 6 && ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
      const hit = (ball.x - paddle.x) / paddle.w - 0.5; ball.vy = -Math.abs(ball.vy); ball.vx = hit * 400; ball.y = paddle.y - ball.r;
      sound.breakoutPaddle();
    }

    for (const b of bricks) {
      if (b.hit) continue;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.hit = true; brickCount--; score += 10; sound.breakoutHit();
        const overlapX = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        updateDisplay();
        eventBus.emit('score:update', { gameId: 'breakout', score });
        if (brickCount === 0) {
          win();
          return;
        }
        break;
      }
    }
  }

  function loseLife() {
    lives--; updateDisplay(); sound.breakoutLose();
    if (lives <= 0) {
      isRunning = false; eventBus.emit('game:over', { gameId: 'breakout', score, result: 'lose' });
    } else { resetBall(); }
  }

  function win() {
    isRunning = false; sound.breakoutWin(); eventBus.emit('game:over', { gameId: 'breakout', score, result: 'win' });
  }

  function draw() {
    ctx.fillStyle = '#0a0a18'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.shadowColor = 'rgba(255,255,255,0.3)'; ctx.shadowBlur = 8;
    const pg = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.w, 0);
    pg.addColorStop(0,'#888'); pg.addColorStop(0.3,'#e8e8e8'); pg.addColorStop(0.7,'#e8e8e8'); pg.addColorStop(1,'#888');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 4); ctx.fill();
    ctx.restore();

    for (const b of bricks) {
      if (b.hit) continue;
      const bg = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
      bg.addColorStop(0, b.color); bg.addColorStop(0.5, '#fff'); bg.addColorStop(1, b.color);
      ctx.fillStyle = bg; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(b.x + 2, b.y + 2, b.w * 0.3, b.h - 4);
    }

    ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 8;
    const bg2 = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, ball.r);
    bg2.addColorStop(0,'#fff'); bg2.addColorStop(0.5,'#e0e0e0'); bg2.addColorStop(1,'#888');
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function updateDisplay() {
    const el = document.getElementById('breakout-score');
    if (el) el.textContent = `${'❤️'.repeat(Math.max(0,lives))} Score: ${score}`;
  }

  function pause() { isRunning = false; if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() {
    pause();
    if (mouseHandler) { window.removeEventListener('mousemove', mouseHandler); mouseHandler = null; }
    if (touchHandler) { canvas.removeEventListener('touchmove', touchHandler); touchHandler = null; }
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
