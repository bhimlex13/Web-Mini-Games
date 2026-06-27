const COLS = 7, ROWS = 6;
const WIN_LEN = 4;

export function createConnectFourGame() {
  let container, eventBus, sound;
  let board, player, isRunning, gameOver, score;
  let gridEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'cfour-score'; scoreEl.textContent = 'Your turn';
    wrap.appendChild(scoreEl);
    const hover = document.createElement('div'); hover.className = 'connect-hover';
    for (let c = 0; c < COLS; c++) {
      const d = document.createElement('div'); d.textContent = '▼'; d.dataset.col = c;
      d.addEventListener('click', () => drop(c));
      hover.appendChild(d);
    }
    wrap.appendChild(hover);
    gridEl = document.createElement('div'); gridEl.className = 'connect-grid';
    for (let i = 0; i < ROWS * COLS; i++) { const d = document.createElement('div'); d.className = 'connect-cell'; d.dataset.i = i; gridEl.appendChild(d); }
    wrap.appendChild(gridEl);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; gameOver = false; player = 1; score = 0;
    board = Array(ROWS * COLS).fill(0);
    render();
    if (scoreEl) scoreEl.textContent = '🔴 Your turn';
  }

  function drop(col) {
    if (!isRunning || gameOver || player !== 1) return;
    const row = findRow(col);
    if (row < 0) return;
    board[row * COLS + col] = 1; sound.connectDrop();
    const cell = gridEl.querySelector(`.connect-cell[data-i="${row * COLS + col}"]`);
    if (cell) { cell.classList.add('player'); cell.style.transform = 'translateY(-20px)'; requestAnimationFrame(() => cell.style.transform = 'translateY(0)'); }
    if (checkWin(1)) { gameOver = true; score += 100; sound.connectWin(); eventBus.emit('game:over', { gameId: 'connectfour', score, result: 'win' }); return; }
    if (board.every(v => v !== 0)) { gameOver = true; score += 50; sound.connectDraw(); eventBus.emit('game:over', { gameId: 'connectfour', score, result: 'draw' }); return; }
    player = 2; if (scoreEl) scoreEl.textContent = '🟡 AI thinking...';
    setTimeout(aiMove, 400);
  }

  function findRow(col) { for (let r = ROWS - 1; r >= 0; r--) { if (board[r * COLS + col] === 0) return r; } return -1; }

  function aiMove() {
    if (!isRunning || gameOver) return;
    let bestCol = 0, bestScore = -Infinity;
    for (let c = 0; c < COLS; c++) { const r = findRow(c); if (r < 0) continue; board[r * COLS + c] = 2; const s = minimax(board, 0, false, -Infinity, Infinity); board[r * COLS + c] = 0; if (s > bestScore) { bestScore = s; bestCol = c; } }
    const row = findRow(bestCol); board[row * COLS + bestCol] = 2; sound.connectDrop();
    const cell = gridEl.querySelector(`.connect-cell[data-i="${row * COLS + bestCol}"]`);
    if (cell) { cell.classList.add('ai'); cell.style.transform = 'translateY(-20px)'; requestAnimationFrame(() => cell.style.transform = 'translateY(0)'); }
    if (checkWin(2)) { gameOver = true; sound.connectWin(); eventBus.emit('game:over', { gameId: 'connectfour', score, result: 'lose' }); return; }
    if (board.every(v => v !== 0)) { gameOver = true; score += 50; sound.connectDraw(); eventBus.emit('game:over', { gameId: 'connectfour', score, result: 'draw' }); return; }
    player = 1; if (scoreEl) scoreEl.textContent = '🔴 Your turn';
  }

  function checkWin(p) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (board[r * COLS + c] !== p) continue;
      for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
        let ok = true;
        for (let k = 1; k < WIN_LEN; k++) { const nr = r + dr * k, nc = c + dc * k; if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr * COLS + nc] !== p) { ok = false; break; } }
        if (ok) return true;
      }
    }
    return false;
  }

  function minimax(b, depth, isMax, alpha, beta) {
    if (checkWin(2)) return 100 - depth; if (checkWin(1)) return -100 + depth; if (depth >= 5 || b.every(v => v !== 0)) return 0;
    if (isMax) {
      let best = -Infinity;
      for (let c = 0; c < COLS; c++) { const r = findRow(c); if (r < 0) continue; b[r * COLS + c] = 2; best = Math.max(best, minimax(b, depth + 1, false, alpha, beta)); b[r * COLS + c] = 0; alpha = Math.max(alpha, best); if (beta <= alpha) break; }
      return best;
    } else {
      let best = Infinity;
      for (let c = 0; c < COLS; c++) { const r = findRow(c); if (r < 0) continue; b[r * COLS + c] = 1; best = Math.min(best, minimax(b, depth + 1, true, alpha, beta)); b[r * COLS + c] = 0; beta = Math.min(beta, best); if (beta <= alpha) break; }
      return best;
    }
  }

  function render() {
    for (let i = 0; i < ROWS * COLS; i++) {
      const cell = gridEl.querySelector(`.connect-cell[data-i="${i}"]`); if (!cell) continue;
      cell.classList.remove('player', 'ai');
      if (board[i] === 1) cell.classList.add('player');
      else if (board[i] === 2) cell.classList.add('ai');
    }
  }

  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() { if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
