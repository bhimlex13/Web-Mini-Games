const GEMS = ['🔴','🟠','🟡','🟢','🔵','🟣'];
const ROWS = 8, COLS = 8;

export function createMatch3Game() {
  let container, eventBus, sound;
  let board, score, isRunning, selected;
  let gridEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'match3-score'; scoreEl.textContent = 'Score: 0';
    wrap.appendChild(scoreEl);
    gridEl = document.createElement('div'); gridEl.className = 'match3-grid';
    gridEl.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
    for (let i = 0; i < ROWS * COLS; i++) { const d = document.createElement('div'); d.className = 'match3-cell'; d.dataset.i = i; d.addEventListener('click', () => click(i)); gridEl.appendChild(d); }
    wrap.appendChild(gridEl);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; score = 0; selected = -1;
    board = [];
    for (let i = 0; i < ROWS * COLS; i++) board.push(GEMS[Math.floor(Math.random() * GEMS.length)]);
    while (findMatches().length > 0) { for (let i = 0; i < board.length; i++) board[i] = GEMS[Math.floor(Math.random() * GEMS.length)]; }
    render(); updateDisplay();
  }

  function click(i) {
    if (!isRunning) return;
    if (selected === -1) { selected = i; sound.matchSelect(); render(); return; }
    const sr = Math.floor(selected / COLS), sc = selected % COLS, cr = Math.floor(i / COLS), cc = i % COLS;
    if (Math.abs(sr - cr) + Math.abs(sc - cc) !== 1) { selected = -1; render(); return; }
    [board[selected], board[i]] = [board[i], board[selected]]; sound.matchSwap();
    const matches = findMatches();
    if (matches.length === 0) { [board[selected], board[i]] = [board[i], board[selected]]; selected = -1; render(); return; }
    selected = -1; processMatches(matches);
  }

  function findMatches() {
    const matched = new Set();
    for (let r = 0; r < ROWS; r++) { for (let c = 0; c < COLS - 2; c++) { if (board[r * COLS + c] && board[r * COLS + c] === board[r * COLS + c + 1] && board[r * COLS + c] === board[r * COLS + c + 2]) { matched.add(r * COLS + c).add(r * COLS + c + 1).add(r * COLS + c + 2); } } }
    for (let r = 0; r < ROWS - 2; r++) { for (let c = 0; c < COLS; c++) { if (board[r * COLS + c] && board[r * COLS + c] === board[(r + 1) * COLS + c] && board[r * COLS + c] === board[(r + 2) * COLS + c]) { matched.add(r * COLS + c).add((r + 1) * COLS + c).add((r + 2) * COLS + c); } } }
    return [...matched];
  }

  function processMatches(matches) {
    score += matches.length * 10; sound.matchClear(); render();
    for (const i of matches) board[i] = null;
    let chain = 0;
    const gravity = () => {
      for (let c = 0; c < COLS; c++) {
        let write = ROWS - 1;
        for (let r = ROWS - 1; r >= 0; r--) { if (board[r * COLS + c] !== null) { board[write * COLS + c] = board[r * COLS + c]; if (write !== r) board[r * COLS + c] = null; write--; } }
        for (let r = write; r >= 0; r--) board[r * COLS + c] = GEMS[Math.floor(Math.random() * GEMS.length)];
      }
      const more = findMatches();
      if (more.length > 0) { chain++; if (chain > 1) sound.matchChain(chain); score += more.length * 10 * (chain + 1); processMatches(more); }
      else { render(); updateDisplay(); eventBus.emit('score:update', { gameId: 'match3', score }); }
    };
    setTimeout(gravity, 250);
  }

  function render() {
    for (let i = 0; i < board.length; i++) {
      const cell = gridEl.querySelector(`.match3-cell[data-i="${i}"]`); if (!cell) continue;
      cell.textContent = board[i] || ''; cell.classList.toggle('selected', i === selected);
    }
  }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `Score: ${score}`; }
  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() { if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
