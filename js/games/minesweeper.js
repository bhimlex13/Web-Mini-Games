const EASY = { rows: 9, cols: 9, mines: 10 };
const MEDIUM = { rows: 16, cols: 16, mines: 40 };

export function createMinesweeperGame() {
  let container, eventBus, sound;
  let board, revealed, flagged, gameOver, isRunning, mineCount, rows, cols;
  let gridEl, scoreEl, flagMode, startTime;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'mine-score'; scoreEl.textContent = '⛏️ 0/10';
    wrap.appendChild(scoreEl);
    const diff = document.createElement('div'); diff.style.cssText = 'display:flex;gap:8px;margin-bottom:8px';
    const b1 = document.createElement('button'); b1.textContent = 'Easy 9×9';
    b1.addEventListener('click', () => startGame(EASY));
    const b2 = document.createElement('button'); b2.textContent = 'Medium 16×16';
    b2.addEventListener('click', () => startGame(MEDIUM));
    b1.style.cssText = b2.style.cssText = 'padding:6px 12px; border-radius:6px; background:var(--bg-card); color:var(--text-primary); cursor:pointer';
    diff.appendChild(b1); diff.appendChild(b2);
    wrap.appendChild(diff);
    gridEl = document.createElement('div'); gridEl.className = 'minesweeper-grid'; wrap.appendChild(gridEl);
    container.appendChild(wrap);
  }

  function start() { startGame(EASY); }

  function startGame(cfg) {
    isRunning = true; gameOver = false; flagMode = false; rows = cfg.rows; cols = cfg.cols; mineCount = cfg.mines;
    board = Array(rows * cols).fill(0); revealed = Array(rows * cols).fill(false); flagged = Array(rows * cols).fill(false);
    startTime = Date.now();

    let placed = 0;
    while (placed < mineCount) { const i = Math.floor(Math.random() * rows * cols); if (board[i] !== -1) { board[i] = -1; placed++; } }
    for (let i = 0; i < rows * cols; i++) { if (board[i] === -1) continue; let c = 0; for (const n of getNeighbors(i)) { if (board[n] === -1) c++; } board[i] = c; }

    gridEl.style.gridTemplateColumns = `repeat(${cols}, clamp(24px, 6vw, 36px))`;
    gridEl.innerHTML = '';
    for (let i = 0; i < rows * cols; i++) {
      const d = document.createElement('div'); d.className = 'minesweeper-cell'; d.dataset.i = i;
      d.addEventListener('click', () => reveal(i));
      d.addEventListener('contextmenu', e => { e.preventDefault(); toggleFlag(i); });
      d.addEventListener('touchstart', e => { const t = e.timeStamp; d._ts = t; }, { passive: true });
      d.addEventListener('touchend', e => { if (e.timeStamp - (d._ts||0) > 400) { e.preventDefault(); toggleFlag(i); } });
      gridEl.appendChild(d);
    }
    updateDisplay();
  }

  function getNeighbors(i) {
    const ns = []; const r = Math.floor(i / cols), c = i % cols;
    for (let dr = -1; dr <= 1; dr++) { for (let dc = -1; dc <= 1; dc++) { if (dr === 0 && dc === 0) continue; const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) ns.push(nr * cols + nc); } }
    return ns;
  }

  function reveal(i) {
    if (!isRunning || gameOver || flagged[i] || revealed[i]) return;
    revealed[i] = true; sound.sweepReveal();
    const cell = gridEl.querySelector(`.minesweeper-cell[data-i="${i}"]`);
    if (!cell) return; cell.classList.add('revealed');
    if (board[i] === -1) { cell.classList.add('mine-hit'); cell.textContent = '💣'; gameOver = true; sound.sweepBoom(); eventBus.emit('game:over', { gameId: 'minesweeper', score: 0, result: 'lose' }); return; }
    if (board[i] > 0) { const cs = ['','#3498db','#2ecc71','#e74c3c','#9b59b6','#f39c12','#1abc9c','#e91e63','#7f8c8d']; cell.textContent = board[i]; cell.style.color = cs[board[i]]; }
    if (board[i] === 0) { for (const n of getNeighbors(i)) reveal(n); }
    updateDisplay();
    if (revealed.filter((v,i) => v && board[i] !== -1).length === rows * cols - mineCount) { gameOver = true; sound.sweepWin(); eventBus.emit('game:over', { gameId: 'minesweeper', score: Math.max(1, Math.round(10000 / ((Date.now() - startTime) / 1000))), result: 'win' }); }
  }

  function toggleFlag(i) { if (!isRunning || gameOver || revealed[i]) return; flagged[i] = !flagged[i]; const cell = gridEl.querySelector(`.minesweeper-cell[data-i="${i}"]`); if (cell) { cell.classList.toggle('flagged'); cell.textContent = flagged[i] ? '🚩' : ''; sound.sweepFlag(); } updateDisplay(); }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `⛏️ ${flagged.filter(f=>f).length}/${mineCount} | Time: ${Math.floor((Date.now() - (startTime||Date.now()))/1000)}s`; }
  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() { if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return 0; }
  return { init, start, pause, resume, destroy, getScore };
}
