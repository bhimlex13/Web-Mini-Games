const TOTAL_TIME = 30;

export function createWhackAMoleGame() {
  let container, eventBus, sound;
  let score, timeLeft, isRunning, moleTimer, countdown;
  let gridEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'whack-score'; scoreEl.textContent = 'Score: 0 | Time: 30s';
    wrap.appendChild(scoreEl);
    gridEl = document.createElement('div'); gridEl.className = 'whack-grid';
    for (let i = 0; i < 9; i++) { const d = document.createElement('div'); d.className = 'whack-hole'; d.dataset.index = i; gridEl.appendChild(d); }
    wrap.appendChild(gridEl);
    const hint = document.createElement('p'); hint.textContent = 'Tap moles to whack them!';
    wrap.appendChild(hint);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; score = 0; timeLeft = TOTAL_TIME;
    updateDisplay();
    gridEl.addEventListener('click', onClick);
    showMole();
    moleTimer = setInterval(showMole, 800 + Math.random() * 400);
    countdown = setInterval(() => { timeLeft--; updateDisplay(); if (timeLeft <= 0) end(); }, 1000);
  }

  function showMole() {
    if (!isRunning) return;
    const holes = gridEl.querySelectorAll('.whack-hole');
    const empty = [...holes].filter(h => !h.classList.contains('has-mole'));
    if (empty.length < 3) return;
    const chosen = empty[Math.floor(Math.random() * empty.length)];
    const isGolden = Math.random() < 0.08;
    chosen.dataset.golden = isGolden ? '1' : '0';
    chosen.classList.add('has-mole');
    chosen.textContent = isGolden ? '⭐' : '🐹';
    const dur = Math.max(400, 1500 - (TOTAL_TIME - timeLeft) * 30);
    setTimeout(() => { if (chosen) { chosen.classList.remove('has-mole'); chosen.textContent = ''; } }, dur);
  }

  function onClick(e) {
    if (!isRunning) return;
    const hole = e.target.closest('.whack-hole');
    if (!hole) { sound.whackMiss(); score = Math.max(0, score - 5); updateDisplay(); return; }
    if (hole.classList.contains('has-mole')) {
      if (hole.dataset.golden === '1') { score += 50; sound.whackGolden(); }
      else { score += 10; sound.whackHit(); }
      hole.classList.remove('has-mole'); hole.textContent = '';
      updateDisplay(); eventBus.emit('score:update', { gameId: 'whackamole', score });
    } else { sound.whackMiss(); score = Math.max(0, score - 5); updateDisplay(); }
  }

  function end() {
    isRunning = false; clearInterval(moleTimer); clearInterval(countdown);
    sound.whackEnd(); eventBus.emit('game:over', { gameId: 'whackamole', score, result: 'win' });
  }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `Score: ${score} | Time: ${timeLeft}s`; }
  function pause() { isRunning = false; clearInterval(moleTimer); clearInterval(countdown); }
  function resume() {}
  function destroy() {
    pause();
    if (gridEl) { gridEl.removeEventListener('click', onClick); }
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
