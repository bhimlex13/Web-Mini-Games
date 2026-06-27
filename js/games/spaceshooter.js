const W = 480, H = 700;
const SHIP_W = 40, SHIP_H = 40;

import { setupCanvas } from '../setupCanvas.js';

export function createSpaceShooterGame() {
  let container, eventBus, sound, canvas, ctx;
  let ship, bullets, enemies, powerups, score, lives, isRunning, wave;
  let rafId, lastTime, keys, shootTimer, enemyTimer;
  let touchX, touchY, isTouching;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd; isRunning = false; keys = {};
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'shooter-score'; sd.textContent = '❤️❤️❤️ Score: 0';
    wrap.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper';
    canvas = document.createElement('canvas'); cw.appendChild(canvas);
    wrap.appendChild(cw);
    const hint = document.createElement('p'); hint.textContent = 'Arrow keys to move, Space to shoot. Tap/drag on mobile.';
    wrap.appendChild(hint);
    container.appendChild(wrap); ctx = setupCanvas(canvas, W, H);
  }

  function start() {
    isRunning = true; score = 0; lives = 3; wave = 1;
    ship = { x: W / 2 - SHIP_W / 2, y: H - 80, w: SHIP_W, h: SHIP_H };
    bullets = []; enemies = []; powerups = [];
    let rapidFire = false;

    window.addEventListener('keydown', e => { keys[e.key] = true; if (e.key === ' ') e.preventDefault(); });
    window.addEventListener('keyup', e => { keys[e.key] = false; });
    canvas.addEventListener('touchstart', e => { e.preventDefault(); isTouching = true; const t = e.touches[0]; touchX = t.clientX; touchY = t.clientY; }, { passive: false });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); const t = e.touches[0]; touchX = t.clientX; touchY = t.clientY; }, { passive: false });
    canvas.addEventListener('touchend', e => { isTouching = false; }, { passive: false });

    updateDisplay();
    shootTimer = setInterval(() => { if (isRunning) fire(); }, 250);
    spawnWave();
    enemyTimer = setInterval(spawnWave, 5000);
    lastTime = performance.now(); loop(lastTime);
  }

  function fire() {
    if (!isRunning) return;
    bullets.push({ x: ship.x + ship.w / 2 - 2, y: ship.y - 8, w: 4, h: 14, vy: -500 });
    sound.shootLaser();
  }

  function spawnWave() {
    if (!isRunning) return;
    const count = 3 + wave;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (!isRunning) return;
        const type = Math.random() < 0.2 && wave > 2 ? 'tank' : Math.random() < 0.3 ? 'fast' : 'basic';
        const e = { x: 20 + Math.random() * (W - 60), y: -40, w: 32, h: 32, type, hp: type === 'tank' ? 3 : 1, speed: type === 'fast' ? 120 : 50 + Math.random() * 30 };
        enemies.push(e);
      }, i * 300);
    }
    wave++;
  }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05); lastTime = time;
    update(dt); draw(); rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (isTouching) {
      const r = canvas.getBoundingClientRect(); const sx = W / r.width, sy = H / r.height;
      const tx = (touchX - r.left) * sx, ty = (touchY - r.top) * sy;
      ship.x = Math.max(0, Math.min(W - ship.w, ship.x + (tx - ship.x - ship.w / 2) * 0.15));
      ship.y = Math.max(H * 0.4, Math.min(H - ship.h, ship.y + (ty - ship.y - ship.h / 2) * 0.15));
    }
    if (keys['ArrowLeft']) ship.x = Math.max(0, ship.x - 300 * dt);
    if (keys['ArrowRight']) ship.x = Math.min(W - ship.w, ship.x + 300 * dt);
    if (keys['ArrowUp']) ship.y = Math.max(H * 0.3, ship.y - 300 * dt);
    if (keys['ArrowDown']) ship.y = Math.min(H - ship.h, ship.y + 300 * dt);
    if (keys[' ']) fire();

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y += bullets[i].vy * dt;
      if (bullets[i].y + bullets[i].h < 0) { bullets.splice(i, 1); continue; }
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j], b = bullets[i];
        if (b && b.x < e.x + e.w && b.x + b.w > e.x && b.y < e.y + e.h && b.y + b.h > e.y) {
          e.hp--; bullets.splice(i, 1);
          if (e.hp <= 0) {
            score += e.type === 'tank' ? 50 : e.type === 'fast' ? 25 : 10;
            sound.explosion();
            enemies.splice(j, 1);
            updateDisplay();
            eventBus.emit('score:update', { gameId: 'spaceshooter', score });
            if (Math.random() < 0.08) { powerups.push({ x: e.x, y: e.y, w: 20, h: 20, vy: 100 }); }
          }
          break;
        }
      }
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
      powerups[i].y += powerups[i].vy * dt;
      if (powerups[i].y > H) { powerups.splice(i, 1); continue; }
      const p = powerups[i];
      if (p.x < ship.x + ship.w && p.x + p.w > ship.x && p.y < ship.y + ship.h && p.y + p.h > ship.y) {
        powerups.splice(i, 1); sound.powerUp();
      }
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i]; e.y += e.speed * dt;
      if (e.y > H + 40) { enemies.splice(i, 1); continue; }
      if (e.x < ship.x + ship.w && e.x + e.w > ship.x && e.y < ship.y + ship.h && e.y + e.h > ship.y) {
        enemies.splice(i, 1); hit();
      }
    }
  }

  function hit() {
    lives--; sound.playerHit(); updateDisplay();
    if (lives <= 0) {
      isRunning = false; clearInterval(shootTimer); clearInterval(enemyTimer);
      sound.shooterDie(); eventBus.emit('game:over', { gameId: 'spaceshooter', score, result: 'lose' });
    }
  }

  function draw() {
    ctx.fillStyle = '#0a0a18'; ctx.fillRect(0,0,W,H);
    for (let i = 0; i < 40; i += 20) { ctx.fillStyle = `rgba(255,255,255,${0.02+0.02*Math.sin(Date.now()*0.001+i)})`; ctx.fillRect(0,i,W,1); }

    ctx.fillStyle = '#3498db'; ctx.beginPath(); ctx.moveTo(ship.x+ship.w/2,ship.y); ctx.lineTo(ship.x+4,ship.y+ship.h); ctx.lineTo(ship.x+ship.w-4,ship.y+ship.h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(ship.x+ship.w/2-3,ship.y-8,6,12);

    for (const b of bullets) { ctx.fillStyle = '#f1c40f'; ctx.shadowColor = '#f1c40f'; ctx.shadowBlur = 6; ctx.fillRect(b.x,b.y,b.w,b.h); ctx.shadowBlur = 0; }
    for (const e of enemies) {
      ctx.fillStyle = e.type === 'tank' ? '#e74c3c' : e.type === 'fast' ? '#f39c12' : '#9b59b6';
      ctx.fillRect(e.x,e.y,e.w,e.h);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(e.x+2,e.y+2,e.w*0.3,e.h-4);
    }
    for (const p of powerups) { ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(p.x+p.w/2,p.y+p.h/2,10,0,Math.PI*2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font='16px sans-serif'; ctx.textAlign='center'; ctx.fillText('⚡',p.x+p.w/2,p.y+p.h/2+6); }
  }

  function updateDisplay() { const el = document.getElementById('shooter-score'); if (el) el.textContent = `${'❤️'.repeat(Math.max(0,lives))} Score: ${score}`; }
  function pause() { isRunning = false; clearInterval(shootTimer); clearInterval(enemyTimer); if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() {
    pause();
    window.removeEventListener('keydown', null); window.removeEventListener('keyup', null);
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
