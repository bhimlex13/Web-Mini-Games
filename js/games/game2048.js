const SIZE = 4;
const TILE_COLORS = {
  2:'#eee',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',
  128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'
};

export function createGame2048Game() {
  let container, eventBus, sound;
  let grid, score, isRunning, gameOver;
  let gridEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'g2048-score'; scoreEl.textContent = 'Score: 0';
    wrap.appendChild(scoreEl);
    gridEl = document.createElement('div'); gridEl.className = 'grid-2048';
    for (let i = 0; i < SIZE * SIZE; i++) { const d = document.createElement('div'); d.className = 'tile-2048'; d.dataset.i = i; gridEl.appendChild(d); }
    wrap.appendChild(gridEl);
    const hint = document.createElement('p'); hint.textContent = 'Arrow keys or swipe to merge tiles';
    wrap.appendChild(hint);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; gameOver = false; score = 0; grid = Array(SIZE * SIZE).fill(0);
    addTile(); addTile(); render();
    window.addEventListener('keydown', onKey);
    let sx = 0, sy = 0;
    gridEl.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    gridEl.addEventListener('touchend', e => {
      const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    });
  }

  function onKey(e) {
    if (!isRunning) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); move(e.key.slice(5).toLowerCase()); }
  }

  function addTile() {
    const empty = grid.map((v,i) => v === 0 ? i : -1).filter(v => v >= 0);
    if (empty.length === 0) return;
    const idx = empty[Math.floor(Math.random() * empty.length)];
    grid[idx] = Math.random() < 0.9 ? 2 : 4;
  }

  function move(dir) {
    const old = [...grid];
    const lines = [];
    for (let i = 0; i < SIZE; i++) {
      const l = [];
      for (let j = 0; j < SIZE; j++) {
        const idx = dir === 'up' ? j * SIZE + i : dir === 'down' ? (SIZE - 1 - j) * SIZE + i : dir === 'left' ? i * SIZE + j : i * SIZE + (SIZE - 1 - j);
        if (grid[idx]) l.push(grid[idx]);
      }
      const merged = [];
      for (let j = 0; j < l.length; j++) { if (j + 1 < l.length && l[j] === l[j+1]) { merged.push(l[j]*2); score += l[j]*2; j++; } else merged.push(l[j]); }
      while (merged.length < SIZE) { if (dir === 'down' || dir === 'right') merged.unshift(0); else merged.push(0); }
      for (let j = 0; j < SIZE; j++) {
        const idx = dir === 'up' ? j * SIZE + i : dir === 'down' ? (SIZE - 1 - j) * SIZE + i : dir === 'left' ? i * SIZE + j : i * SIZE + (SIZE - 1 - j);
        grid[idx] = merged[j];
      }
    }
    if (JSON.stringify(grid) === JSON.stringify(old)) return;
    addTile(); render(); updateDisplay(); eventBus.emit('score:update', { gameId: 'game2048', score });
    if (grid.some(v => v >= 2048) && !gameOver) { gameOver = true; sound.tileMerge(8); }
    if (!grid.some(v => v === 0)) { const win = checkMoves(); if (!win) { gameOver = true; eventBus.emit('game:over', { gameId: 'game2048', score, result: 'win' }); } }
  }

  function checkMoves() {
    for (let i = 0; i < SIZE * SIZE; i++) {
      if (i % SIZE < SIZE - 1 && grid[i] === grid[i+1]) return true;
      if (i < SIZE * (SIZE - 1) && grid[i] === grid[i + SIZE]) return true;
    }
    return false;
  }

  function render() {
    for (let i = 0; i < grid.length; i++) {
      const cell = gridEl.querySelector(`.tile-2048[data-i="${i}"]`);
      if (!cell) continue;
      const v = grid[i];
      cell.textContent = v || '';
      cell.style.background = TILE_COLORS[v] || (v > 2048 ? '#3c3a32' : 'rgba(255,255,255,0.05)');
      cell.style.color = v <= 4 ? '#776e65' : '#fff';
      cell.style.fontSize = v >= 1000 ? 'clamp(0.8rem, 3vw, 1.4rem)' : v >= 100 ? 'clamp(1rem, 4vw, 1.8rem)' : 'clamp(1.2rem, 5vw, 2.2rem)';
    }
  }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `Score: ${score}`; }
  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() {
    window.removeEventListener('keydown', onKey);
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
