const BOARD_SIZE = 9;
const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

export function createTicTacToeGame() {
  let container, eventBus, sound;
  let board, isRunning, gameOver;
  let score, aiChar, humanChar;
  let gridEl;
  let clickHandler;

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    score = 0;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'game-score-display';
    scoreDisplay.id = 'tictactoe-score-display';
    scoreDisplay.textContent = 'Wins: 0';
    scoreDisplay.style.background = 'linear-gradient(135deg, #1a1a3a, #0f0f25)';
    scoreDisplay.style.padding = '8px 20px';
    scoreDisplay.style.borderRadius = '20px';
    scoreDisplay.style.boxShadow = 'inset 0 1px 2px rgba(255,255,255,0.05), 0 2px 8px rgba(0,0,0,0.3)';
    wrapper.appendChild(scoreDisplay);

    gridEl = document.createElement('div');
    gridEl.className = 'tictactoe-grid';
    wrapper.appendChild(gridEl);

    const hint = document.createElement('p');
    hint.textContent = 'You are X. Click a cell to place your move.';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
  }

  function start() {
    isRunning = true;
    gameOver = false;
    board = Array(BOARD_SIZE).fill(null);
    humanChar = 'X';
    aiChar = 'O';
    buildGrid();

    clickHandler = (e) => {
      const cell = e.target.closest('.tictactoe-cell');
      if (!cell || !isRunning || gameOver) return;
      const idx = parseInt(cell.dataset.index, 10);
      handleHumanMove(idx);
    };
    gridEl.addEventListener('click', clickHandler);
    
    gridEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const cell = e.target.closest('.tictactoe-cell');
        if (cell && isRunning && !gameOver) {
          handleHumanMove(parseInt(cell.dataset.index, 10));
        }
      }
    });
  }

  function buildGrid() {
    gridEl.innerHTML = '';
    for (let i = 0; i < BOARD_SIZE; i++) {
      const div = document.createElement('div');
      div.className = 'tictactoe-cell';
      div.dataset.index = i;
      div.setAttribute('tabindex', '0');
      div.setAttribute('role', 'button');
      div.setAttribute('aria-label', `Cell ${i + 1}, empty`);
      gridEl.appendChild(div);
    }
  }

  function updateCell(idx, value) {
    const cell = gridEl.querySelector(`.tictactoe-cell[data-index="${idx}"]`);
    if (!cell) return;
    cell.textContent = value || '';
    if (value) {
      cell.classList.add('taken');
      cell.setAttribute('aria-label', `Cell ${idx + 1}, taken by ${value}`);
      cell.style.color = value === 'X' ? '#e94560' : '#f39c12';
      cell.style.textShadow = value === 'X'
        ? '0 0 10px rgba(233,69,96,0.5), 0 2px 4px rgba(0,0,0,0.5)'
        : '0 0 10px rgba(243,156,18,0.5), 0 2px 4px rgba(0,0,0,0.5)';
      cell.style.transform = 'scale(0)';
      requestAnimationFrame(() => {
        cell.style.transform = 'scale(1)';
      });
    } else {
      cell.classList.remove('taken');
      cell.setAttribute('aria-label', `Cell ${idx + 1}, empty`);
      cell.style.color = '';
      cell.style.textShadow = '';
    }
  }

  function handleHumanMove(idx) {
    if (board[idx] || gameOver) return;
    board[idx] = humanChar;
    updateCell(idx, humanChar);
    sound.tttPlace();

    const result = checkWinner();
    if (result) return handleGameEnd(result);

    setTimeout(() => {
      aiMove();
      const r = checkWinner();
      if (r) handleGameEnd(r);
    }, 300);
  }

  function aiMove() {
    const best = minimax(board, aiChar);
    if (best.index !== undefined && !board[best.index]) {
      board[best.index] = aiChar;
      updateCell(best.index, aiChar);
      sound.tttPlace();
    }
  }

  function minimax(newBoard, player) {
    const avail = newBoard.map((v, i) => v === null ? i : null).filter(v => v !== null);

    const winner = getWinner(newBoard);
    if (winner === aiChar) return { score: 10 };
    if (winner === humanChar) return { score: -10 };
    if (avail.length === 0) return { score: 0 };

    const moves = [];
    for (const idx of avail) {
      const move = { index: idx };
      newBoard[idx] = player;
      const result = minimax(newBoard, player === aiChar ? humanChar : aiChar);
      move.score = result.score;
      newBoard[idx] = null;
      moves.push(move);
    }

    let bestMove;
    if (player === aiChar) {
      let bestScore = -Infinity;
      for (const m of moves) {
        if (m.score > bestScore) { bestScore = m.score; bestMove = m; }
      }
    } else {
      let bestScore = Infinity;
      for (const m of moves) {
        if (m.score < bestScore) { bestScore = m.score; bestMove = m; }
      }
    }
    return bestMove;
  }

  function getWinner(b) {
    for (const [a, b_, c] of LINES) {
      if (b[a] && b[a] === b[b_] && b[a] === b[c]) return b[a];
    }
    return null;
  }

  function checkWinner() {
    const winner = getWinner(board);
    const isDraw = !winner && board.every(c => c !== null);
    if (winner || isDraw) {
      return { winner, isDraw };
    }
    return null;
  }

  function handleGameEnd(result) {
    gameOver = true;
    let resultStr;
    if (result.winner === humanChar) {
      score++;
      const el = document.getElementById('tictactoe-score-display');
      if (el) {
        el.textContent = `Wins: ${score}`;
        el.style.transform = 'scale(1.2)';
        el.style.transition = 'transform 0.15s ease';
        setTimeout(() => { el.style.transform = 'scale(1)'; }, 150);
      }
      resultStr = 'win';
      sound.tttWin();
    } else if (result.winner === aiChar) {
      resultStr = 'lose';
      sound.tttLose();
    } else {
      resultStr = 'draw';
      sound.tttDraw();
    }
    highlightWin();
    eventBus.emit('score:update', { gameId: 'tictactoe', score });
    setTimeout(() => {
      eventBus.emit('game:over', { gameId: 'tictactoe', score, result: resultStr });
    }, 600);
  }

  function highlightWin() {
    for (const [a, b, c] of LINES) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        for (const idx of [a, b, c]) {
          const cell = gridEl.querySelector(`.tictactoe-cell[data-index="${idx}"]`);
          if (cell) {
            cell.classList.add('win-cell');
            cell.style.color = '#fff';
            cell.style.textShadow = '0 0 15px rgba(255,255,255,0.8)';
          }
        }
      }
    }
  }

  function pause() {}
  function resume() {}

  function destroy() {
    isRunning = false;
    gameOver = true;
    if (gridEl && clickHandler) {
      gridEl.removeEventListener('click', clickHandler);
      clickHandler = null;
    }
    if (container) {
      container.innerHTML = '';
    }
    container = null;
    eventBus = null;
    sound = null;
  }

  function getScore() {
    return score;
  }

  return { init, start, pause, resume, destroy, getScore };
}
