const W = 600, H = 400;
const PADDLE_W = 12, PADDLE_H = 70;
const BALL_SIZE = 8;
const WIN_SCORE = 7;
const TRAIL_LENGTH = 8;
const SPARK_LIFE = 250;

import { setupCanvas } from '../setupCanvas.js';

export function createPongGame() {
  let container, eventBus, sound, canvas, ctx;
  let player, ai, ball;
  let playerScore, aiScore, isRunning;
  let rafId;
  let mouseHandler;
  let lastTime;
  let ballTrail = [];
  let sparks = [];

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'game-score-display';
    scoreDisplay.id = 'pong-score-display';
    scoreDisplay.textContent = 'You 0 — 0 AI';
    wrapper.appendChild(scoreDisplay);

    const canvasWrapper = document.createElement('div');
    canvasWrapper.className = 'game-canvas-wrapper';

    canvas = document.createElement('canvas');
    // width removed for setupCanvas
    // height removed for setupCanvas
    canvasWrapper.appendChild(canvas);
    wrapper.appendChild(canvasWrapper);

    const hint = document.createElement('p');
    hint.textContent = 'Move your mouse up and down to control the left paddle';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
    ctx = setupCanvas(canvas, W, H);
  }

  function start() {
    resetState();
    isRunning = true;

    mouseHandler = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleY = H / rect.height;
      const mouseY = (e.clientY - rect.top) * scaleY;
      player.y = Math.max(0, Math.min(H - PADDLE_H, mouseY - PADDLE_H / 2));
    };
    window.addEventListener('mousemove', mouseHandler);

    lastTime = performance.now();
    loop(lastTime);
  }

  function resetState() {
    playerScore = 0;
    aiScore = 0;
    updateScoreDisplay();
    player = { x: 20, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H };
    ai = { x: W - 20 - PADDLE_W, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H };
    ballTrail = [];
    sparks = [];
    resetBall();
  }

  function resetBall() {
    ball = {
      x: W / 2,
      y: H / 2,
      r: BALL_SIZE,
      vx: (Math.random() > 0.5 ? 1 : -1) * 280,
      vy: (Math.random() * 2 - 1) * 180,
    };
    ballTrail = [];
  }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    ballTrail.push({ x: ball.x, y: ball.y });
    if (ballTrail.length > TRAIL_LENGTH) ballTrail.shift();

    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].x += sparks[i].vx * dt;
      sparks[i].y += sparks[i].vy * dt;
      sparks[i].life -= dt * 1000;
      if (sparks[i].life <= 0) sparks.splice(i, 1);
    }

    if (ball.y - ball.r <= 0 || ball.y + ball.r >= H) {
      ball.vy *= -1;
      sound.wallBounce();
    }

    if (
      ball.x - ball.r <= player.x + player.w &&
      ball.x + ball.r >= player.x &&
      ball.y >= player.y &&
      ball.y <= player.y + player.h
    ) {
      ball.vx = Math.abs(ball.vx) * 1.05;
      ball.x = player.x + player.w + ball.r;
      sound.paddleHit();
      spawnSparks(player.x + player.w, ball.y, ball.vx > 0 ? 1 : -1);
    }

    if (
      ball.x + ball.r >= ai.x &&
      ball.x - ball.r <= ai.x + ai.w &&
      ball.y >= ai.y &&
      ball.y <= ai.y + ai.h
    ) {
      ball.vx = -Math.abs(ball.vx) * 1.05;
      ball.x = ai.x - ball.r;
      sound.paddleHit();
      spawnSparks(ai.x, ball.y, ball.vx > 0 ? 1 : -1);
    }

    const aiTarget = ball.y - ai.h / 2;
    const aiSpeed = 180;
    if (ai.y + ai.h / 2 < ball.y - 10) {
      ai.y = Math.min(H - ai.h, ai.y + aiSpeed * dt);
    } else if (ai.y + ai.h / 2 > ball.y + 10) {
      ai.y = Math.max(0, ai.y - aiSpeed * dt);
    }

    if (ball.x < -ball.r) {
      aiScore++;
      updateScoreDisplay();
      if (aiScore >= WIN_SCORE) {
        sound.pongLose();
        eventBus.emit('game:over', { gameId: 'pong', score: playerScore, result: 'lose' });
        isRunning = false;
        return;
      }
      sound.pongScore();
      resetBall();
      scorePop();
    }

    if (ball.x > W + ball.r) {
      playerScore++;
      updateScoreDisplay();
      eventBus.emit('score:update', { gameId: 'pong', score: playerScore });
      if (playerScore >= WIN_SCORE) {
        sound.pongWin();
        eventBus.emit('game:over', { gameId: 'pong', score: playerScore, result: 'win' });
        isRunning = false;
        return;
      }
      sound.pongScore();
      resetBall();
      scorePop();
    }
  }

  function spawnSparks(x, y, dir) {
    const count = window.innerWidth < 480 ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI + dir * (Math.PI / 2) + (Math.random() - 0.5) * Math.PI;
      const speed = 100 + Math.random() * 200;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: SPARK_LIFE,
        maxLife: SPARK_LIFE,
      });
    }
  }

  function scorePop() {
    const el = document.getElementById('pong-score-display');
    if (!el) return;
    el.style.transform = 'scale(1.4)';
    el.style.transition = 'transform 0.15s ease';
    setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 150);
  }

  function drawPaddle(p, color1, color2) {
    const grad = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
    grad.addColorStop(0, color2);
    grad.addColorStop(0.3, color1);
    grad.addColorStop(0.7, color1);
    grad.addColorStop(1, color2);

    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.3)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, PADDLE_W / 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(p.x + 2, p.y + 4, p.w / 3, p.h - 8);
  }

  function draw() {
    ctx.fillStyle = '#0a0a18';
    ctx.fillRect(0, 0, W, H);

    for (let y = 0; y < H; y += 30) {
      const alpha = 0.02 + 0.02 * Math.sin(y * 0.1);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(0, y, W, 1);
    }

    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.15)';
    ctx.shadowBlur = 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const netGrad = ctx.createLinearGradient(W / 2 - 30, 0, W / 2 + 30, 0);
    netGrad.addColorStop(0, 'rgba(255,255,255,0)');
    netGrad.addColorStop(0.5, 'rgba(255,255,255,0.04)');
    netGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = netGrad;
    ctx.fillRect(W / 2 - 30, 0, 60, H);

    drawPaddle(player, '#e8e8e8', '#888');
    drawPaddle(ai, '#e8e8e8', '#888');

    for (let i = 0; i < ballTrail.length; i++) {
      const t = ballTrail[i];
      const alpha = (i + 1) / ballTrail.length * 0.3;
      const rad = ball.r * ((i + 1) / ballTrail.length);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    const ballGrad = ctx.createRadialGradient(
      ball.x - ball.r * 0.3, ball.y - ball.r * 0.3, ball.r * 0.1,
      ball.x, ball.y, ball.r
    );
    ballGrad.addColorStop(0, '#fff');
    ballGrad.addColorStop(0.5, '#e0e0e0');
    ballGrad.addColorStop(1, '#888');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const s of sparks) {
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f1c40f';
      ctx.shadowColor = '#f1c40f';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5 * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function updateScoreDisplay() {
    const el = document.getElementById('pong-score-display');
    if (el) el.textContent = `You ${playerScore} — ${aiScore} AI`;
  }

  function pause() {
    isRunning = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function resume() {
    if (rafId) return;
    isRunning = true;
    lastTime = performance.now();
    loop(lastTime);
  }

  function destroy() {
    pause();
    isRunning = false;
    if (mouseHandler) {
      window.removeEventListener('mousemove', mouseHandler);
      mouseHandler = null;
    }
    if (container) {
      container.innerHTML = '';
    }
    container = null;
    eventBus = null;
    sound = null;
  }

  function getScore() {
    return playerScore;
  }

  return { init, start, pause, resume, destroy, getScore };
}
