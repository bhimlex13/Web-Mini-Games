const EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🍑', '🥝'];
const TOTAL_PAIRS = EMOJIS.length;

export function createMemoryGame() {
  let container, eventBus, sound;
  let cards, flippedIndices, matchedPairs, moves, isLocked, isRunning;
  let gridEl;
  let clickHandler;

  function init(containerEl, bus, snd) {
    container = containerEl;
    eventBus = bus;
    sound = snd;
    moves = 0;
    matchedPairs = 0;
    isRunning = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'game-container';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'game-score-display';
    scoreDisplay.id = 'memory-score-display';
    scoreDisplay.textContent = 'Moves: 0 | Score: 100';
    wrapper.appendChild(scoreDisplay);

    gridEl = document.createElement('div');
    gridEl.className = 'memory-grid';
    wrapper.appendChild(gridEl);

    const hint = document.createElement('p');
    hint.textContent = 'Click cards to find matching pairs — fewer moves = higher score';
    wrapper.appendChild(hint);

    container.appendChild(wrapper);
  }

  function start() {
    isRunning = true;
    flippedIndices = [];
    matchedPairs = 0;
    moves = 0;
    isLocked = false;
    updateScoreDisplay();
    buildGrid();

    clickHandler = (e) => {
      const card = e.target.closest('.memory-card');
      if (!card || !isRunning) return;
      const idx = parseInt(card.dataset.index, 10);
      handleCardClick(idx);
    };
    gridEl.addEventListener('click', clickHandler);
    
    gridEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const card = e.target.closest('.memory-card');
        if (card && isRunning) {
          handleCardClick(parseInt(card.dataset.index, 10));
        }
      }
    });
  }

  function buildGrid() {
    let items = [...EMOJIS, ...EMOJIS];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    cards = items;

    gridEl.innerHTML = '';
    for (let i = 0; i < cards.length; i++) {
      const card = document.createElement('div');
      card.className = 'memory-card';
      card.dataset.index = i;
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Card ${i + 1}`);

      const inner = document.createElement('div');
      inner.className = 'memory-card-inner';

      const front = document.createElement('div');
      front.className = 'memory-card-front';
      front.textContent = cards[i];

      const back = document.createElement('div');
      back.className = 'memory-card-back';

      inner.appendChild(back);
      inner.appendChild(front);
      card.appendChild(inner);
      gridEl.appendChild(card);
    }
  }

  function handleCardClick(idx) {
    if (isLocked) return;
    if (flippedIndices.includes(idx)) return;
    if (flippedIndices.length === 2) return;

    flipCard(idx, true);
    sound.cardFlip();
    flippedIndices.push(idx);

    if (flippedIndices.length === 2) {
      moves++;
      updateScoreDisplay();
      checkMatch();
    }
  }

  function flipCard(idx, show) {
    const card = gridEl.querySelector(`.memory-card[data-index="${idx}"]`);
    if (!card) return;
    if (show) {
      card.classList.add('flipped');
      card.setAttribute('aria-label', `Card ${idx + 1}, shows ${cards[idx]}`);
    } else {
      card.classList.remove('flipped');
      card.setAttribute('aria-label', `Card ${idx + 1}`);
    }
  }

  function computeScore() {
    return Math.max(0, Math.round(100 - ((moves - TOTAL_PAIRS) / TOTAL_PAIRS) * 100));
  }

  function checkMatch() {
    const [i1, i2] = flippedIndices;
    if (cards[i1] === cards[i2]) {
      matchedPairs++;
      const cardsEls = gridEl.querySelectorAll('.memory-card');
      cardsEls[i1].classList.add('matched');
      cardsEls[i2].classList.add('matched');
      flippedIndices = [];
      const score = computeScore();
      sound.cardMatch();
      eventBus.emit('score:update', { gameId: 'memory', score });

      if (matchedPairs === TOTAL_PAIRS) {
        isRunning = false;
        sound.memoryWin();
        spawnConfetti();
        setTimeout(() => {
          eventBus.emit('game:over', { gameId: 'memory', score, result: 'win' });
        }, 500);
      }
    } else {
      isLocked = true;
      sound.cardMismatch();
      setTimeout(() => {
        flipCard(i1, false);
        flipCard(i2, false);
        flippedIndices = [];
        isLocked = false;
      }, 800);
    }
  }

  function spawnConfetti() {
    const colors = ['#e94560', '#f39c12', '#2ecc71', '#3498db', '#9b59b6', '#f1c40f', '#e74c3c', '#1abc9c'];
    const viewport = document.getElementById('game-viewport');
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    const count = window.innerWidth < 480 ? 20 : 40;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = rect.left + Math.random() * rect.width + 'px';
      piece.style.top = rect.top + 'px';
      piece.style.width = (6 + Math.random() * 10) + 'px';
      piece.style.height = (6 + Math.random() * 10) + 'px';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (2 + Math.random() * 3) + 's';
      piece.style.animationDelay = Math.random() * 0.6 + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      document.body.appendChild(piece);

      setTimeout(() => {
        if (piece.parentNode) piece.parentNode.removeChild(piece);
      }, 3000 + Math.random() * 600);
    }
  }

  function updateScoreDisplay() {
    const el = document.getElementById('memory-score-display');
    if (el) el.textContent = `Moves: ${moves} | Score: ${computeScore()}`;
  }

  function pause() {}
  function resume() {}

  function destroy() {
    isRunning = false;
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
    return computeScore();
  }

  return { init, start, pause, resume, destroy, getScore };
}
