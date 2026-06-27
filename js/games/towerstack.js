import { setupCanvas } from '../setupCanvas.js';

export function createTowerStackGame() {
  let container, eventBus, sound, canvas, ctx;
  let stack, block, score, isRunning;
  let rafId, lastTime;
  let tapHandler;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'tower-score'; sd.textContent = 'Score: 0';
    wrap.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper tower-stack';
    canvas = document.createElement('canvas'); cw.appendChild(canvas);
    wrap.appendChild(cw);
    container.appendChild(wrap); ctx = setupCanvas(canvas, 360, 500);
  }

  function start() {
    isRunning = true; score = 0;
    stack = []; const iw = 200; const ix = 80;
    for (let i = 0; i < 3; i++) { stack.push({ x: ix, y: 460 - i * 24, w: iw, h: 22 }); }
    updateDisplay();
    tapHandler = e => { e.preventDefault(); drop(); };
    canvas.addEventListener('click', tapHandler);
    canvas.addEventListener('touchstart', tapHandler, { passive: false });
    spawnBlock();
    lastTime = performance.now(); loop(lastTime);
  }

  function spawnBlock() {
    const top = stack[stack.length - 1];
    block = { x: 0, y: top.y - 24, w: top.w, h: 22, dir: 1, speed: 80 + Math.random() * 40 };
  }

  function drop() {
    if (!isRunning || !block) return;
    const top = stack[stack.length - 1];
    const overlapL = Math.max(top.x, block.x);
    const overlapR = Math.min(top.x + top.w, block.x + block.w);
    if (overlapL >= overlapR) { miss(); return; }
    const newW = overlapR - overlapL;
    if (block.x < top.x) block.x = top.x;
    if (block.x + block.w > top.x + top.w) block.w = newW;
    block.dir = 0;
    stack.push({ x: block.x, y: block.y, w: block.w, h: block.h });
    const isPerfect = Math.abs(block.x - top.x) < 2;
    if (isPerfect) { score += 5; sound.stackPerfect(); }
    else { score++; sound.stackPlace(); }
    updateDisplay(); eventBus.emit('score:update', { gameId: 'towerstack', score });
    spawnBlock();
  }

  function miss() { isRunning = false; sound.stackFall(); eventBus.emit('game:over', { gameId: 'towerstack', score, result: 'lose' }); }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05); lastTime = time;
    if (block && block.dir) {
      block.x += block.speed * block.dir * dt;
      if (block.x < 0 || block.x + block.w > 360) block.dir *= -1;
    }
    draw(); rafId = requestAnimationFrame(loop);
  }

  function draw() {
    ctx.fillStyle = '#0a0a18'; ctx.fillRect(0,0,360,500);
    for (let i = 0; i < stack.length; i++) {
      const s = stack[i]; const t = i / Math.max(stack.length-1,1);
      const r = Math.round(20 + t*40), g = Math.round(160 - t*60), b = Math.round(100 - t*40);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(s.x+2, s.y+3, s.w-4, 4);
    }
    if (block && block.dir) {
      ctx.fillStyle = '#e74c3c'; ctx.shadowColor = '#e74c3c'; ctx.shadowBlur = 6;
      ctx.fillRect(block.x, block.y, block.w, block.h);
      ctx.shadowBlur = 0;
    }
  }

  function updateDisplay() { const el = document.getElementById('tower-score'); if (el) el.textContent = `Score: ${score}`; }
  function pause() { isRunning = false; if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() {
    pause();
    if (tapHandler) { canvas.removeEventListener('click', tapHandler); canvas.removeEventListener('touchstart', tapHandler); tapHandler = null; }
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
