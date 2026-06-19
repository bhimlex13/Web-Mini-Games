const QUESTIONS = [
  { q:'What is the largest planet?', a:['Mars','Jupiter','Saturn','Venus'], c:1 },
  { q:'What gas do plants absorb?', a:['Oxygen','Nitrogen','CO₂','Helium'], c:2 },
  { q:'What is 2+2?', a:['3','4','5','6'], c:1 },
  { q:'What is Earth\'s satellite?', a:['Sun','Moon','Mars','Venus'], c:1 },
  { q:'Who wrote Romeo and Juliet?', a:['Dickens','Shakespeare','Austen','Homer'], c:1 },
  { q:'What color is the sky on a clear day?', a:['Red','Green','Blue','Yellow'], c:2 },
  { q:'How many legs does a dog have?', a:['2','4','6','8'], c:1 },
  { q:'What is H₂O?', a:['Salt','Water','Sugar','Ice'], c:1 },
  { q:'What is the fastest land animal?', a:['Lion','Horse','Cheetah','Eagle'], c:2 },
  { q:'What continent is Brazil in?', a:['Asia','Africa','Europe','South America'], c:3 },
  { q:'What is the square root of 81?', a:['7','8','9','10'], c:2 },
  { q:'Which ocean is the largest?', a:['Atlantic','Indian','Pacific','Arctic'], c:2 },
  { q:'What metal is liquid at room temp?', a:['Iron','Mercury','Gold','Silver'], c:1 },
  { q:'How many days in a year?', a:['360','365','370','400'], c:1 },
  { q:'What language does Brazil speak?', a:['Spanish','Portuguese','French','English'], c:1 },
  { q:'What is the smallest prime number?', a:['0','1','2','3'], c:2 },
  { q:'Which mammal can fly?', a:['Eagle','Bat','Squirrel','Penguin'], c:1 },
  { q:'What year did WW2 end?', a:['1943','1944','1945','1946'], c:2 },
  { q:'What instrument has 88 keys?', a:['Guitar','Violin','Piano','Flute'], c:2 },
  { q:'What is the boiling point of water in °C?', a:['90','100','110','120'], c:1 },
  { q:'Which planet is known as Red Planet?', a:['Venus','Mars','Jupiter','Saturn'], c:1 },
  { q:'What is the largest mammal?', a:['Elephant','Blue Whale','Giraffe','Rhino'], c:1 },
  { q:'What element does O represent?', a:['Gold','Oxygen','Osmium','Oganesson'], c:1 },
  { q:'How many sides does a hexagon have?', a:['5','6','7','8'], c:1 },
  { q:'What is the capital of France?', a:['London','Berlin','Paris','Madrid'], c:2 },
];

export function createEndlessQuizGame() {
  let container, eventBus, sound;
  let questions, qIdx, score, timeLeft, isRunning, correct;
  let qEl, answersEl, timerEl, scoreEl;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    const wrap = document.createElement('div'); wrap.className = 'game-container';
    scoreEl = document.createElement('div'); scoreEl.className = 'game-score-display'; scoreEl.id = 'quiz-score'; scoreEl.textContent = 'Score: 0 | Q: 0/15';
    wrap.appendChild(scoreEl);
    timerEl = document.createElement('div'); timerEl.className = 'quiz-timer'; timerEl.textContent = '10';
    wrap.appendChild(timerEl);
    qEl = document.createElement('div'); qEl.className = 'quiz-question';
    wrap.appendChild(qEl);
    answersEl = document.createElement('div'); answersEl.className = 'quiz-answers';
    for (let i = 0; i < 4; i++) { const b = document.createElement('button'); b.dataset.i = i; b.addEventListener('click', () => answer(i)); answersEl.appendChild(b); }
    wrap.appendChild(answersEl);
    container.appendChild(wrap);
  }

  function start() {
    isRunning = true; score = 0; qIdx = 0; correct = 0;
    questions = [...QUESTIONS].sort(() => Math.random() - 0.5);
    nextQuestion();
  }

  function nextQuestion() {
    if (!isRunning || qIdx >= 15) { finish(); return; }
    const qi = questions[qIdx];
    qEl.textContent = `Q${qIdx + 1}/${15}: ${qi.q}`;
    const btns = answersEl.querySelectorAll('button');
    btns.forEach((b, i) => { b.textContent = qi.a[i]; b.style.background = 'var(--bg-card)'; b.style.color = 'var(--text-primary)'; });
    timeLeft = 10;
    if (timerEl) { timerEl.textContent = timeLeft; timerEl.classList.remove('warning'); }
    clearInterval(timerEl?._timer);
    timerEl._timer = setInterval(() => {
      timeLeft--; if (timerEl) { timerEl.textContent = timeLeft; if (timeLeft <= 3) { timerEl.classList.add('warning'); sound.quizTimer(); } }
      if (timeLeft <= 0) { clearInterval(timerEl?._timer); answer(-1); }
    }, 1000);
  }

  function answer(i) {
    if (!isRunning) return;
    clearInterval(timerEl?._timer);
    const qi = questions[qIdx]; qIdx++;
    const btns = answersEl.querySelectorAll('button');
    if (i === qi.c) {
      correct++; score += 100 + timeLeft * 10;
      sound.quizCorrect();
      btns[qi.c].style.background = '#2ecc71';
    } else {
      score = Math.max(0, score - 25);
      sound.quizWrong();
      if (i >= 0) btns[i].style.background = '#e74c3c';
      btns[qi.c].style.background = '#2ecc71';
    }
    updateDisplay();
    eventBus.emit('score:update', { gameId: 'endlessquiz', score });
    setTimeout(nextQuestion, 800);
  }

  function finish() {
    isRunning = false;
    sound.quizEnd();
    eventBus.emit('game:over', { gameId: 'endlessquiz', score, result: 'win' });
  }

  function updateDisplay() { if (scoreEl) scoreEl.textContent = `Score: ${score} | Q: ${qIdx}/${15}`; }
  function pause() { isRunning = false; clearInterval(timerEl?._timer); }
  function resume() { isRunning = true; }
  function destroy() { clearInterval(timerEl?._timer); if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null; }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
