const CANVAS_W = 800;
const CANVAS_H = 300;
const GROUND_Y = 260;
const PLAYER_W = 30;
const PLAYER_H = 40;
const PLAYER_X = 80;
const GRAVITY = 1400;
const JUMP_VEL = -520;
const BASE_SPEED = 250;
const DUST_LIFE = 400;

import { setupCanvas } from '../setupCanvas.js';

export function createRunnerGame() {
  let container, eventBus, sound, canvas, ctx;
  let player, obstacles, score, speed, isRunning, isGameOver;
  let rafId, lastTime;
  let jumpHandler;
  let distanceCounter;
  let groundOffset;
  let dustParticles = [];
  let speedLines = [];
  let bgOffsets = { far: 0, mid: 0 };
  let mountains = [];
  let hills = [];

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'game-score-display';
    scoreDisplay.id = 'runner-score-display';
    scoreDisplay.textContent = 'Score: 0';
    wrapper.appendChild(scoreDisplay);

    const canvasWrapper = document.createElement('div');
    canvasWrapper.className = 'game-canvas-wrapper';

    canvas = document.createElement('canvas');
    // width removed for setupCanvas
    // height removed for setupCanvas
    canvasWrapper.appendChild(canvas);
    wrapper.appendChild(canvasWrapper);

    const hint = document.createElement('p');
    hint.textContent = 'Press Space or click to jump over obstacles';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
    ctx = setupCanvas(canvas, CANVAS_W, CANVAS_H);
  }

  function generateTerrain() {
    mountains = [];
    for (let x = 0; x < CANVAS_W + 200; x += 80 + Math.random() * 60) {
      mountains.push({ x, h: 40 + Math.random() * 50 });
    }
    hills = [];
    for (let x = 0; x < CANVAS_W + 200; x += 50 + Math.random() * 40) {
      hills.push({ x, h: 20 + Math.random() * 30 });
    }
  }

  function start() {
    isRunning = true;
    isGameOver = false;
    score = 0;
    speed = BASE_SPEED;
    distanceCounter = 0;
    groundOffset = 0;
    bgOffsets = { far: 0, mid: 0 };
    dustParticles = [];
    speedLines = [];
    generateTerrain();

    player = {
      x: PLAYER_X,
      y: GROUND_Y - PLAYER_H,
      w: PLAYER_W,
      h: PLAYER_H,
      vy: 0,
      isJumping: false,
      wasInAir: false,
    };

    obstacles = [];
    updateScoreDisplay();

    jumpHandler = (e) => {
      if (e.type === 'keydown') {
        if (e.key === ' ' || e.key === 'Space') {
          e.preventDefault();
          jump();
        }
      } else if (e.type === 'click' || e.type === 'touchstart') {
        jump();
      }
    };

    window.addEventListener('keydown', jumpHandler);
    canvas.addEventListener('click', jumpHandler);
    canvas.addEventListener('touchstart', jumpHandler, { passive: true });

    lastTime = performance.now();
    loop(lastTime);
  }

  function jump() {
    if (!isRunning || isGameOver) return;
    if (player.y >= GROUND_Y - PLAYER_H - 2) {
      player.vy = JUMP_VEL;
      player.isJumping = true;
      sound.jump();
    }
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
    if (isGameOver) return;

    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;

    const wasInAir = player.wasInAir;
    if (player.y >= GROUND_Y - PLAYER_H) {
      if (wasInAir && player.vy > 200) {
        spawnDust(player.x + PLAYER_W / 2, GROUND_Y, 6);
        sound.land();
      }
      player.y = GROUND_Y - PLAYER_H;
      player.vy = 0;
      player.isJumping = false;
      player.wasInAir = false;
    } else {
      player.wasInAir = true;
    }

    distanceCounter += speed * dt;
    if (distanceCounter >= 200) {
      score++;
      distanceCounter = 0;
      speed += 1.5;
      updateScoreDisplay();
      eventBus.emit('score:update', { gameId: 'runner', score });
      sound.runnerScore();
    }

    groundOffset = (groundOffset + speed * dt) % 40;

    bgOffsets.far = (bgOffsets.far + speed * 0.2 * dt) % CANVAS_W;
    bgOffsets.mid = (bgOffsets.mid + speed * 0.5 * dt) % CANVAS_W;

    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const dp = dustParticles[i];
      dp.x += dp.vx * dt;
      dp.y += dp.vy * dt;
      dp.life -= dt * 1000;
      if (dp.life <= 0) dustParticles.splice(i, 1);
    }

    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].x -= speed * 1.2 * dt;
      speedLines[i].life -= dt * 1000;
      if (speedLines[i].life <= 0 || speedLines[i].x + speedLines[i].w < 0) {
        speedLines.splice(i, 1);
      }
    }

    if (speed > BASE_SPEED * 1.3 && Math.random() < 0.3) {
      speedLines.push({
        x: CANVAS_W,
        y: 20 + Math.random() * (GROUND_Y - 60),
        w: 30 + Math.random() * 60,
        h: 1 + Math.random() * 2,
        life: 500 + Math.random() * 500,
        maxLife: 1000,
      });
    }

    if (Math.random() < 0.008 + speed * 0.000005) {
      const h = 30 + Math.random() * 40;
      obstacles.push({
        x: CANVAS_W,
        y: GROUND_Y - h,
        w: 20 + Math.random() * 18,
        h: h,
        spikes: Math.random() > 0.5,
      });
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].x -= speed * dt;
      if (obstacles[i].x + obstacles[i].w < 0) {
        obstacles.splice(i, 1);
      }
    }

    const px = player.x + 4, py = player.y + 4, pw = player.w - 8, ph = player.h - 4;
    for (const obs of obstacles) {
      if (
        px < obs.x + obs.w &&
        px + pw > obs.x &&
        py < obs.y + obs.h &&
        py + ph > obs.y
      ) {
        isGameOver = true;
        sound.runnerDie();
        eventBus.emit('game:over', { gameId: 'runner', score, result: 'lose' });
        break;
      }
    }
  }

  function spawnDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      dustParticles.push({
        x: x + (Math.random() - 0.5) * 20,
        y,
        vx: (Math.random() - 0.5) * 60,
        vy: -(30 + Math.random() * 50),
        life: DUST_LIFE,
        maxLife: DUST_LIFE,
        size: 1.5 + Math.random() * 3,
      });
    }
  }

  function drawSky() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, '#0a0a2e');
    skyGrad.addColorStop(0.5, '#1a1a4e');
    skyGrad.addColorStop(1, '#2a3a6e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

    for (let i = 0; i < 15; i++) {
      const sx = (i * 137 + 43) % CANVAS_W;
      const sy = (i * 73 + 21) % (GROUND_Y - 40);
      const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(Date.now() * 0.001 + i));
      ctx.fillStyle = `rgba(255,255,255,${twinkle * 0.6})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMountains(offset, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (const m of mountains) {
      const mx = m.x - offset;
      if (mx < -100 || mx > CANVAS_W + 100) continue;
      ctx.lineTo(mx, GROUND_Y - m.h);
      ctx.lineTo(mx + 70, GROUND_Y);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHills(offset, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (const h of hills) {
      const hx = h.x - offset;
      if (hx < -100 || hx > CANVAS_W + 100) continue;
      ctx.ellipse(hx, GROUND_Y, 45, h.h, 0, Math.PI, 0, true);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawGround() {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

    const topGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 6);
    topGrad.addColorStop(0, 'rgba(255,255,255,0.2)');
    topGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 6);

    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let x = -groundOffset; x < CANVAS_W; x += 8) {
      ctx.fillRect(x + 2, GROUND_Y + 4, 2, 2);
      ctx.fillRect(x + 5, GROUND_Y + 14, 1, 2);
    }

    ctx.strokeStyle = '#3d5a70';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -groundOffset; x < CANVAS_W; x += 40) {
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 20, CANVAS_H);
    }
    ctx.stroke();
  }

  function drawPlayer() {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;

    const bodyGrad = ctx.createLinearGradient(player.x, 0, player.x + player.w, 0);
    if (player.isJumping) {
      bodyGrad.addColorStop(0, '#f39c12');
      bodyGrad.addColorStop(0.5, '#e67e22');
      bodyGrad.addColorStop(1, '#c0600a');
    } else {
      bodyGrad.addColorStop(0, '#3ecc71');
      bodyGrad.addColorStop(0.5, '#27ae60');
      bodyGrad.addColorStop(1, '#1a7040');
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.w, player.h, 5);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(player.x + 3, player.y + 2, player.w - 6, 6);

    ctx.fillStyle = '#fff';
    const eyeY = player.isJumping ? player.y + 10 : player.y + 8;
    ctx.fillRect(player.x + 7, eyeY, 7, 7);
    ctx.fillRect(player.x + 17, eyeY, 7, 7);

    ctx.fillStyle = '#111';
    const pupilY = player.isJumping ? player.y + 12 : player.y + 10;
    ctx.fillRect(player.x + 10, pupilY, 3, 3);
    ctx.fillRect(player.x + 20, pupilY, 3, 3);
  }

  function drawPlayerShadow() {
    const inAir = player.y < GROUND_Y - PLAYER_H;
    const heightAbove = Math.max(0, GROUND_Y - PLAYER_H - player.y);
    const scale = 1 - Math.min(heightAbove / 150, 0.7);
    const alpha = 0.3 * scale;

    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.beginPath();
    const sx = player.x + PLAYER_W / 2;
    const sy = GROUND_Y + 2;
    ctx.ellipse(sx, sy, PLAYER_W * 0.4 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawObstacles() {
    for (const obs of obstacles) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 3;

      const bodyGrad = ctx.createLinearGradient(obs.x, 0, obs.x + obs.w, 0);
      bodyGrad.addColorStop(0, '#e74c3c');
      bodyGrad.addColorStop(0.3, '#c0392b');
      bodyGrad.addColorStop(0.7, '#a93226');
      bodyGrad.addColorStop(1, '#7b241c');
      ctx.fillStyle = bodyGrad;

      if (obs.spikes) {
        const cx = obs.x + obs.w / 2;
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.h);
        ctx.lineTo(cx, obs.y);
        ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 4);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      if (obs.spikes) {
        ctx.beginPath();
        ctx.moveTo(obs.x + 4, obs.y + obs.h - 4);
        ctx.lineTo(obs.x + obs.w / 2, obs.y + 8);
        ctx.lineTo(obs.x + obs.w - 4, obs.y + obs.h - 4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(obs.x + 3, obs.y + 2, obs.w * 0.4, obs.h - 10);
      }
    }
  }

  function draw() {
    drawSky();
    drawMountains(bgOffsets.far, '#151530');
    drawHills(bgOffsets.mid, '#1e1e40');

    for (const sl of speedLines) {
      const alpha = sl.life / sl.maxLife;
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.4})`;
      ctx.fillRect(sl.x, sl.y, sl.w, sl.h);
    }

    drawGround();

    drawPlayerShadow();
    drawObstacles();
    drawPlayer();

    for (const dp of dustParticles) {
      const alpha = dp.life / dp.maxLife;
      ctx.fillStyle = `rgba(180,160,140,${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(dp.x, dp.y, dp.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function updateScoreDisplay() {
    const el = document.getElementById('runner-score-display');
    if (el) el.textContent = `Score: ${score}`;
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
    if (jumpHandler) {
      window.removeEventListener('keydown', jumpHandler);
      if (canvas) {
        canvas.removeEventListener('click', jumpHandler);
        canvas.removeEventListener('touchstart', jumpHandler);
      }
      jumpHandler = null;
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
