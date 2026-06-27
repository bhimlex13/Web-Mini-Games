const WORDS = ['the','cat','dog','run','big','red','sun','hat','cup','pen','book','tree','fish','bird','star','moon','rain','door','bell','ball','fast','cold','warm','soft','hard','long','short','blue','gold','dark','happy','sweet','dream','light','magic','ocean','queen','river','stone','tiger','apple','happy','dance','flame','grace','heart','ivory','joker','knife','lemon','music','noble','opera','piano','quartz','raven','sugar','tulip','ultra','vivid','wheat','xenon','yacht','zebra'];

import { setupCanvas } from '../setupCanvas.js';

export function createTypingRacerGame() {
  let container, eventBus, sound, canvas, ctx;
  let words, score, lives, speed, isRunning, isGameOver;
  let rafId, lastTime, spawnTimer;
  let currentWord, wordInput, wrapper;

  function init(el, bus, snd) {
    container = el; eventBus = bus; sound = snd;
    wrapper = document.createElement('div'); wrapper.className = 'game-container';
    const sd = document.createElement('div'); sd.className = 'game-score-display'; sd.id = 'type-score'; sd.textContent = '❤️❤️❤️ Score: 0';
    wrapper.appendChild(sd);
    const cw = document.createElement('div'); cw.className = 'game-canvas-wrapper';
    canvas = document.createElement('canvas'); cw.appendChild(canvas);
    wrapper.appendChild(cw);
    ctx = setupCanvas(canvas, 500, 300);
    wordInput = document.createElement('input'); wordInput.className = 'type-input'; wordInput.type = 'text'; wordInput.placeholder = 'Type word here...';
    wordInput.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); checkWord(); } });
    wrapper.appendChild(wordInput);
    container.appendChild(wrapper);
  }

  function start() {
    isRunning = true; isGameOver = false; score = 0; lives = 3; speed = 60; words = [];
    updateDisplay(); wordInput.value = ''; wordInput.focus();
    spawnTimer = setInterval(spawnWord, 2500);
    lastTime = performance.now(); loop(lastTime);
    wordInput.addEventListener('keydown', onKey);
  }

  function spawnWord() {
    if (!isRunning || isGameOver) return;
    const w = WORDS[Math.floor(Math.random() * WORDS.length)];
    words.push({ word: w, x: 20 + Math.random() * 300, y: 20, speed: speed + Math.random() * 20 });
  }

  function checkWord() {
    if (!isRunning || isGameOver) return;
    const input = wordInput.value.trim().toLowerCase();
    if (!input) return;
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].word === input) { words.splice(i, 1); score += input.length * 10; sound.typeWord(); updateDisplay(); eventBus.emit('score:update', { gameId: 'typingracer', score }); wordInput.value = ''; return; }
    }
    sound.typeMiss(); wordInput.value = '';
  }

  function onKey(e) { sound.typeKey(); }

  function loop(time) {
    if (!isRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05); lastTime = time;
    update(dt); draw(); rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (isGameOver) return;
    for (let i = words.length - 1; i >= 0; i--) {
      words[i].y += words[i].speed * dt;
      if (words[i].y > 270) { words.splice(i, 1); lives--; updateDisplay(); if (lives <= 0) { isGameOver = true; clearInterval(spawnTimer); sound.typeGameOver(); eventBus.emit('game:over', { gameId: 'typingracer', score, result: 'lose' }); return; } }
    }
    if (words.length % 10 === 0 && words.length > 0) speed += 5;
  }

  function draw() {
    ctx.fillStyle = '#0a0a18'; ctx.fillRect(0,0,500,300);
    for (const w of words) {
      ctx.fillStyle = '#f1c40f'; ctx.font = 'bold 20px monospace'; ctx.fillText(w.word, w.x, w.y);
    }
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 278); ctx.lineTo(500, 278); ctx.stroke();
  }

  function updateDisplay() { const el = document.getElementById('type-score'); if (el) el.textContent = `${'❤️'.repeat(Math.max(0,lives))} Score: ${score}`; }
  function pause() { isRunning = false; clearInterval(spawnTimer); if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function resume() { if (!isRunning) { isRunning = true; lastTime = performance.now(); loop(lastTime); } }
  function destroy() {
    pause(); wordInput.removeEventListener('keydown', onKey);
    if (container) container.innerHTML = ''; container = null; eventBus = null; sound = null;
  }
  function getScore() { return score; }
  return { init, start, pause, resume, destroy, getScore };
}
