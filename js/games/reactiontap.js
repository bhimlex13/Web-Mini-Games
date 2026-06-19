export function createReactionTapGame() {
  let container, eventBus, sound;
  let state, times, round, totalRounds, isRunning;
  let zoneEl, scoreEl, timerId;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'react-score'; scoreEl.textContent = 'Round 0/5 - Wait for green';
    wrap.appendChild(scoreEl);
    zoneEl = document.createElement('div'); zoneEl.className = 'reaction-zone';
    zoneEl.style.background = '#e74c3c';
    zoneEl.textContent = 'Tap when green!';
    zoneEl.addEventListener('click', handleTap);
    zoneEl.addEventListener('touchstart', e => { e.preventDefault(); handleTap(); }, { passive: false });
    wrap.appendChild(zoneEl);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; round = 0; times = []; totalRounds = 5;
    if (scoreEl) scoreEl.textContent = 'Round 0/5 — Wait for green';
    setTimeout(nextRound, 1000);
  }

  function nextRound() {
    if (!isRunning || round >= totalRounds) { finish(); return; }
    round++;
    state = 'waiting';
    zoneEl.style.background = '#e74c3c';
    zoneEl.textContent = 'Wait...';
    if (scoreEl) scoreEl.textContent = `Round ${round}/${totalRounds} — Wait for green`;
    const delay = 1000 + Math.random() * 4000;
    timerId = setTimeout(() => {
      if (!isRunning) return;
      state = 'ready';
      zoneEl.style.background = '#2ecc71';
      zoneEl.textContent = '🔥 TAP! 🔥';
      sound.reactionGo();
      zoneEl._startTime = performance.now();
    }, delay);
  }

  function handleTap() {
    if (!isRunning) return;
    if (state === 'ready') {
      const time = performance.now() - (zoneEl._startTime || performance.now());
      times.push(time);
      sound.reactionTap();
      zoneEl.style.background = '#3498db';
      zoneEl.textContent = `${Math.round(time)} ms`;
      state = 'done';
      setTimeout(nextRound, 800);
    } else if (state === 'waiting') {
      clearTimeout(timerId);
      sound.reactionEarly();
      zoneEl.style.background = '#f39c12';
      zoneEl.textContent = 'Too early! +500ms penalty';
      times.push(times.length > 0 ? Math.max(...times) + 500 : 1500);
      state = 'done';
      setTimeout(nextRound, 1000);
    }
  }

  function finish() {
    if (!isRunning) return;
    isRunning = false;
    const avg = times.reduce((a,b) => a + b, 0) / times.length;
    const score = Math.round(10000 / Math.max(avg, 50));
    sound.reactionResult();
    zoneEl.style.background = '#1a1a2e';
    zoneEl.textContent = `Avg: ${Math.round(avg)} ms! Score: ${score}`;
    eventBus.emit('score:update', { gameId: 'reactiontap', score });
    setTimeout(() => eventBus.emit('game:over', { gameId: 'reactiontap', score, result: 'win' }), 1000);
  }

  function pause() { isRunning = false; clearTimeout(timerId); }
  function resume() { isRunning = true; }
  function destroy() { clearTimeout(timerId); if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return 0; }
  return { init, start, pause, resume, destroy, getScore };
}
