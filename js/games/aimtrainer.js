const ROUND_TIME = 30;

import { setupCanvas } from '../setupCanvas.js';

export function createAimTrainerGame() {
  let container, eventBus, sound, canvas, ctx;
  let targets, score, hits, timeLeft, isRunning;
  let rafId, lastTime, countdown;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'aim-score'; sd.textContent = 'Score: 0 | Time: 30s';
    wrap.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper';
    canvas = document.createElement('canvas'); cw.appendChild(canvas);
    wrap.appendChild(cw);
    container.appendChild(wrap); ctx = setupCanvas(canvas, 500, 400);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('touchstart', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(); onClickClient(e.touches[0].clientX - r.left, e.touches[0].clientY - r.top); }, { passive: false });
  }

  function start() {
    isRunning = true; score = 0; hits = 0; timeLeft = ROUND_TIME; targets = [];
    updateDisplay();
    countdown = setInterval(() => { timeLeft--; updateDisplay(); if (timeLeft <= 0) end(); }, 1000);
    lastTime = performance.now(); loop(lastTime);
  }

  function spawnTarget() {
    if (!isRunning) return;
    const r = 20 + Math.random() * 30;
    targets.push({ x: r + Math.random() * (500 - r * 2), y: r + Math.random() * (400 - r * 2), r, maxR: r, life: 1.5 });
  }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05); lastTime = time;
    for (let i = targets.length - 1; i >= 0; i--) {
      targets[i].life -= dt;
      if (targets[i].life <= 0) { targets.splice(i, 1); continue; }
      const scale = Math.max(0.3, targets[i].life / 1.5);
      targets[i].r = targets[i].maxR * scale;
    }
    if (Math.random() < 0.05 + (ROUND_TIME - timeLeft) * 0.002) spawnTarget();
    draw(); rafId = requestAnimationFrame(loop);
  }

  function onClick(e) {
    const r = canvas.getBoundingClientRect(); onClickClient(e.clientX - r.left, e.clientY - r.top);
  }

  function onClickClient(x, y) {
    if (!isRunning) return;
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i]; const dx = x - t.x, dy = y - t.y;
      if (dx * dx + dy * dy < t.r * t.r) {
        const pts = Math.round(50 * (1 - (t.life / 1.5) * 0.7)); score += pts; hits++; sound.aimHit(); targets.splice(i, 1); updateDisplay(); eventBus.emit('score:update', { gameId: 'aimtrainer', score }); return;
      }
    }
  }

  function end() {
    isRunning = false; clearInterval(countdown);
    sound.aimEnd();
    eventBus.emit('game:over', { gameId: 'aimtrainer', score, result: 'win' });
  }

  function draw() {
    ctx.fillStyle = '#0a0a18'; ctx.fillRect(0,0,500,400);
    for (const t of targets) {
      ctx.save(); ctx.shadowColor = '#e74c3c'; ctx.shadowBlur = 8 + (1 - t.life / 1.5) * 10;
      const g = ctx.createRadialGradient(t.x-3,t.y-3,1,t.x,t.y,t.r);
      g.addColorStop(0,'#fff'); g.addColorStop(0.3,'#e74c3c'); g.addColorStop(1,'#8b0000');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x,t.y,t.r,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(t.x-2,t.y-2,t.r*0.3,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }

  function updateDisplay() { const el = document.getElementById('aim-score'); if (el) el.textContent = `Score: ${score} | Hits: ${hits} | Time: ${timeLeft}s`; }
  function pause() { isRunning = false; clearInterval(countdown); if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() { clearInterval(countdown); if (rafId) { cancelAnimationFrame(rafId); } if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
