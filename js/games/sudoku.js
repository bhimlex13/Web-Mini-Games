const S = 9;
function makeGrid() { return Array(S).fill(null).map(() => Array(S).fill(0)); }

function solve(g) {
  for (let r = 0; r < S; r++) { for (let c = 0; c < S; c++) {
    if (g[r][c] === 0) {
      for (let n = 1; n <= 9; n++) { if (isValid(g, r, c, n)) { g[r][c] = n; if (solve(g)) return true; g[r][c] = 0; } }
      return false;
    }
  } } return true;
}

function isValid(g, r, c, n) {
  for (let i = 0; i < S; i++) { if (g[r][i] === n || g[i][c] === n) return false; }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++) { for (let j = bc; j < bc + 3; j++) { if (g[i][j] === n) return false; } }
  return true;
}

function generate(difficulty) {
  const g = makeGrid(); solve(g);
  const flat = g.flat();
  const remove = difficulty === 'hard' ? 58 : difficulty === 'medium' ? 47 : 36;
  const indices = [...Array(81).keys()];
  for (let i = indices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [indices[i], indices[j]] = [indices[j], indices[i]]; }
  for (let i = 0; i < remove; i++) flat[indices[i]] = 0;
  return { grid: flat, solution: g.flat() };
}

export function createSudokuGame() {
  let container, eventBus, sound;
  let grid, solution, given, isRunning, selected, startTime;
  let gridEl, scoreEl, numpadEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    const diff = document.createElement('div'); diff.style.cssText = 'display:flex;gap:8px;margin-bottom:8px';
    for (const d of ['easy','medium','hard']) {
      const b = document.createElement('button'); b.textContent = d[0].toUpperCase() + d.slice(1);
      b.style.cssText = 'padding:6px 12px; border-radius:6px; background:var(--bg-card); color:var(--text-primary); cursor:pointer';
      b.addEventListener('click', () => startGame(d));
      diff.appendChild(b);
    }
    wrap.appendChild(diff);
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'sudoku-score'; scoreEl.textContent = 'Easy';
    wrap.appendChild(scoreEl);
    gridEl = document.createElement('div'); gridEl.className = 'sudoku-grid';
    for (let i = 0; i < 81; i++) { const d = document.createElement('div'); d.className = 'sudoku-cell'; d.dataset.i = i; d.addEventListener('click', () => select(i)); gridEl.appendChild(d); }
    wrap.appendChild(gridEl);
    numpadEl = document.createElement('div'); numpadEl.className = 'sudoku-numpad';
    for (let n = 1; n <= 9; n++) { const b = document.createElement('button'); b.textContent = n; b.addEventListener('click', () => place(n)); numpadEl.appendChild(b); }
    const erase = document.createElement('button'); erase.textContent = '✕'; erase.addEventListener('click', () => place(0)); numpadEl.appendChild(erase);
    wrap.appendChild(numpadEl);
    container.appendChild(wrap);
  }

  function start() { startGame('easy'); }

  function startGame(diff) {
    isRunning = true; selected = -1; startTime = Date.now();
    const p = generate(diff); grid = [...p.grid]; solution = [...p.solution];
    given = grid.map(v => v !== 0);
    if (scoreEl) scoreEl.textContent = diff[0].toUpperCase() + diff.slice(1);
    render();
    window.addEventListener('keydown', onKey);
  }

  function select(i) {
    if (!isRunning) return;
    const prev = gridEl.querySelector('.selected'); if (prev) prev.classList.remove('selected');
    selected = i;
    const cell = gridEl.querySelector(`.sudoku-cell[data-i="${i}"]`); if (cell) cell.classList.add('selected');
  }

  function place(n) {
    if (!isRunning || selected < 0 || given[selected]) return;
    const cell = gridEl.querySelector(`.sudoku-cell[data-i="${selected}"]`);
    if (!cell) return;
    const valid = solution[selected] === n;
    if (n === 0) { grid[selected] = 0; cell.textContent = ''; cell.classList.remove('error'); return; }
    grid[selected] = n; cell.textContent = n;
    if (valid) { cell.classList.remove('error'); sound.sudokuPlace(); } else { cell.classList.add('error'); sound.sudokuError(); }
    if (grid.every((v,i) => v === solution[i])) { sound.sudokuWin(); eventBus.emit('game:over', { gameId: 'sudoku', score: Math.max(1, Math.round(5000 / ((Date.now() - startTime) / 1000))), result: 'win' }); }
  }

  function onKey(e) { if (e.key >= '1' && e.key <= '9') place(parseInt(e.key)); if (e.key === 'Backspace' || e.key === 'Delete') place(0); }

  function render() {
    for (let i = 0; i < 81; i++) {
      const cell = gridEl.querySelector(`.sudoku-cell[data-i="${i}"]`); if (!cell) continue;
      cell.textContent = grid[i] || ''; cell.classList.toggle('given', given[i]);
    }
  }

  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() { window.removeEventListener('keydown', onKey); if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return 0; }
  return { init, start, pause, resume, destroy, getScore };
}
