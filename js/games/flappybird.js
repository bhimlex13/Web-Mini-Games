const CANVAS_W = 400, CANVAS_H = 600;
const GRAVITY = 980, FLAP_VEL = -350, PIPE_W = 60, PIPE_GAP = 160, PIPE_SPEED = 150, PIPE_SPAWN = 2000;

import { setupCanvas } from '../setupCanvas.js';

export function createFlappyBirdGame() {
  let container, eventBus, sound, canvas, ctx;
  let bird, pipes, score, isRunning, isGameOver;
  let rafId, lastTime, pipeTimer;
  let tapHandler;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd; isRunning = false;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'flappy-score'; sd.textContent = 'Score: 0';
    wrap.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper';
    canvas = document.createElement('canvas'); cw.appendChild(canvas);
    wrap.appendChild(cw);
    container.appendChild(wrap); ctx = setupCanvas(canvas, CANVAS_W, CANVAS_H);
  }

  function start() {
    isRunning = true; isGameOver = false; score = 0; pipes = [];
    bird = { x: 80, y: CANVAS_H / 2, w: 30, h: 24, vy: 0, rot: 0 };
    updateDisplay();
    tapHandler = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Space') return; e.preventDefault(); flap(); };
    window.addEventListener('keydown', tapHandler);
    canvas.addEventListener('click', tapHandler);
    canvas.addEventListener('touchstart', tapHandler, { passive: false });
    lastTime = performance.now();
    spawnPipe();
    pipeTimer = setInterval(spawnPipe, PIPE_SPAWN);
    loop(lastTime);
  }

  function flap() { if (!isRunning || isGameOver) return; bird.vy = FLAP_VEL; sound.flapWing(); }

  function spawnPipe() {
    const gapY = 80 + Math.random() * (CANVAS_H - PIPE_GAP - 160);
    pipes.push({ x: CANVAS_W, gapY, scored: false });
  }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.033); 
    if (isNaN(dt) || isNaN(bird.y)) { console.error("NAN DETECTED!", time, lastTime, bird); }
    lastTime = time;
    update(dt); draw(); rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (isGameOver) return;
    bird.vy += GRAVITY * dt; bird.y += bird.vy * dt;
    bird.rot = Math.min(Math.max(bird.vy * 0.08, -0.5), Math.PI / 2);
    if (bird.y + bird.h > CANVAS_H - 20 || bird.y < 0) { console.error("DIE: OUT OF BOUNDS", bird.y); die(); return; }

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i]; p.x -= PIPE_SPEED * dt;
      if (p.x + PIPE_W < 0) { pipes.splice(i, 1); continue; }
      if (!p.scored && p.x + PIPE_W < bird.x) { p.scored = true; score++; updateDisplay(); sound.flapScore(); eventBus.emit('score:update', { gameId: 'flappybird', score }); }
      if (bird.x + 4 < p.x + PIPE_W && bird.x + bird.w - 4 > p.x) {
        if (bird.y + 4 < p.gapY || bird.y + bird.h - 4 > p.gapY + PIPE_GAP) { console.error("DIE: PIPE HIT"); die(); return; }
      }
    }
  }

  function die() { isGameOver = true; clearInterval(pipeTimer); sound.flapDie(); eventBus.emit('game:over', { gameId: 'flappybird', score, result: 'lose' }); }

  function draw() {
    const sg = ctx.createLinearGradient(0,0,0,CANVAS_H); sg.addColorStop(0,'#4dc9f6'); sg.addColorStop(1,'#87CEEB');
    ctx.fillStyle = sg; ctx.fillRect(0,0,CANVAS_W,CANVAS_H);
    ctx.fillStyle = '#f4a460'; ctx.fillRect(0,CANVAS_H-20,CANVAS_W,20);
    ctx.fillStyle = '#228B22'; ctx.fillRect(0,CANVAS_H-25,CANVAS_W,8);

    for (const p of pipes) {
      ctx.fillStyle = '#2ecc71'; ctx.fillRect(p.x,0,PIPE_W,p.gapY);
      ctx.fillRect(p.x,p.gapY+PIPE_GAP,PIPE_W,CANVAS_H-p.gapY-PIPE_GAP);
      ctx.fillStyle = '#27ae60'; ctx.fillRect(p.x-4,p.gapY-20,PIPE_W+8,20);
      ctx.fillRect(p.x-4,p.gapY+PIPE_GAP,PIPE_W+8,20);
    }

    ctx.save(); ctx.translate(bird.x+bird.w/2,bird.y+bird.h/2); ctx.rotate(bird.rot);
    ctx.fillStyle = '#f39c12';
    ctx.beginPath(); ctx.ellipse(0,0,bird.w/2,bird.h/2,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4,-5,4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-4,-5,2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(12,-3); ctx.lineTo(12,3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function updateDisplay() { const el = document.getElementById('flappy-score'); if (el) el.textContent = `Score: ${score}`; }
  function pause() { isRunning = false; clearInterval(pipeTimer); if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() {
    pause(); clearInterval(pipeTimer);
    if (tapHandler) { window.removeEventListener('keydown', tapHandler); canvas.removeEventListener('click', tapHandler); canvas.removeEventListener('touchstart', tapHandler); tapHandler = null; }
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
