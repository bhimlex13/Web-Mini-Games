const COLORS = ['#e74c3c','#3498db','#2ecc71','#f1c40f'];
const FREQS = [262, 330, 392, 523];

export function createSimonSaysGame() {
  let container, eventBus, sound;
  let sequence, playerIdx, round, isRunning, isPlaying, score;
  let gridEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'simon-score'; scoreEl.textContent = 'Round: 0';
    wrap.appendChild(scoreEl);
    gridEl = document.createElement('div'); gridEl.className = 'simon-grid';
    COLORS.forEach((c, i) => {
      const p = document.createElement('div'); p.className = 'simon-panel'; p.dataset.i = i;
      p.style.background = `radial-gradient(circle at 35% 35%, ${c}, ${c}aa)`;
      p.addEventListener('click', () => handleClick(i));
      gridEl.appendChild(p);
    });
    wrap.appendChild(gridEl);
    const hint = document.createElement('p'); hint.textContent = 'Watch the sequence, then repeat it!';
    wrap.appendChild(hint);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; isPlaying = false; round = 0; playerIdx = 0; score = 0;
    sequence = [Math.floor(Math.random() * 4)];
    updateDisplay();
    setTimeout(playSequence, 500);
  }

  function playSequence() {
    if (!isRunning) return; isPlaying = true; playerIdx = 0;
    let i = 0;
    const play = () => {
      if (i >= sequence.length) { isPlaying = false; return; }
      const p = gridEl.querySelector(`.simon-panel[data-i="${sequence[i]}"]`);
      if (p) { p.classList.add('active'); sound.simonTone(sequence[i]); setTimeout(() => p.classList.remove('active'), 300); }
      i++; setTimeout(play, 500);
    };
    play();
  }

  function handleClick(idx) {
    if (!isRunning || isPlaying) return;
    sound.simonTone(idx);
    const p = gridEl.querySelector(`.simon-panel[data-i="${idx}"]`);
    if (p) { p.classList.add('active'); setTimeout(() => p.classList.remove('active'), 200); }
    if (sequence[playerIdx] !== idx) {
      sound.simonError(); eventBus.emit('game:over', { gameId: 'simonsays', score, result: 'lose' });
      return;
    }
    playerIdx++;
    if (playerIdx >= sequence.length) {
      round++; score = round * 10; sound.simonRound(); updateDisplay();
      eventBus.emit('score:update', { gameId: 'simonsays', score });
      sequence.push(Math.floor(Math.random() * 4));
      setTimeout(playSequence, 600);
    }
  }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `Round: ${round}`; }
  function pause() { isRunning = false; }
  function resume() { isRunning = true; }
  function destroy() { if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
