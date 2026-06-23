let audioCtx = null;
let ctxReady = false;

async function ensureCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  ctxReady = audioCtx.state === 'running';
  return audioCtx;
}

function getCtx() {
  if (!audioCtx || !ctxReady) return null;
  return audioCtx;
}

export class SoundManager {
  constructor() {
    this.muted = false;
    this._musicGain = null;
    this._musicNodes = [];
    this._musicPlaying = false;
    this._musicType = null;
  }

  async initCtx() {
    try {
      await ensureCtx();
      this.muted = false;
    } catch (e) {
      ctxReady = false;
    }
  }

  _playTone(freq, duration, type = 'square', volume = 0.12, detune = 0) {
    if (this.muted) return;
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (e) { /* audio not available */ }
  }

  _playSweep(startFreq, endFreq, duration, type = 'square', volume = 0.12) {
    if (this.muted) return;
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration + 0.05);
    } catch (e) { /* audio not available */ }
  }

  _playNoise(duration, volume = 0.06) {
    if (this.muted) return;
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1000;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(ctx.currentTime);
      source.stop(ctx.currentTime + duration);
    } catch (e) { /* audio not available */ }
  }

  _playChord(freqs, duration, type = 'square', volume = 0.08) {
    for (const f of freqs) {
      this._playTone(f, duration, type, volume);
    }
  }

  // ── Snake ──
  eat() {
    this._playSweep(600, 900, 0.1, 'square', 0.1);
  }

  snakeDie() {
    this._playSweep(300, 80, 0.4, 'sawtooth', 0.12);
    setTimeout(() => this._playTone(60, 0.3, 'triangle', 0.08), 200);
  }

  snakeTick() {
    this._playTone(200, 0.03, 'square', 0.03);
  }

  // ── Memory ──
  cardFlip() {
    this._playTone(500, 0.06, 'sine', 0.06);
  }

  cardMatch() {
    this._playTone(523, 0.1, 'sine', 0.08);
    setTimeout(() => this._playTone(659, 0.1, 'sine', 0.08), 80);
    setTimeout(() => this._playTone(784, 0.15, 'sine', 0.08), 160);
  }

  cardMismatch() {
    this._playTone(200, 0.12, 'triangle', 0.07);
    setTimeout(() => this._playTone(160, 0.12, 'triangle', 0.07), 100);
  }

  memoryWin() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.2, 'sine', 0.09), i * 120);
    });
    setTimeout(() => this._playChord([523, 659, 784, 1047], 0.5, 'sine', 0.06), 500);
  }

  // ── Pong ──
  paddleHit() {
    this._playTone(440, 0.06, 'square', 0.08);
  }

  wallBounce() {
    this._playTone(330, 0.05, 'triangle', 0.06);
  }

  pongScore() {
    this._playSweep(200, 500, 0.2, 'square', 0.1);
  }

  pongWin() {
    this._playSweep(400, 800, 0.3, 'sine', 0.1);
    setTimeout(() => this._playSweep(600, 1200, 0.3, 'sine', 0.1), 200);
  }

  pongLose() {
    this._playSweep(400, 100, 0.5, 'sawtooth', 0.1);
  }

  // ── Tic-Tac-Toe ──
  tttPlace() {
    this._playTone(350, 0.06, 'sine', 0.07);
  }

  tttWin() {
    this._playChord([523, 659, 784], 0.4, 'sine', 0.08);
  }

  tttLose() {
    this._playChord([200, 160, 130], 0.4, 'triangle', 0.07);
  }

  tttDraw() {
    this._playChord([300, 300], 0.3, 'sine', 0.05);
  }

  // ── Runner ──
  jump() {
    this._playSweep(250, 500, 0.12, 'square', 0.06);
  }

  land() {
    this._playNoise(0.08, 0.05);
    this._playTone(100, 0.06, 'triangle', 0.06);
  }

  runnerScore() {
    this._playTone(660, 0.08, 'sine', 0.06);
    setTimeout(() => this._playTone(880, 0.08, 'sine', 0.06), 60);
  }

  runnerDie() {
    this._playNoise(0.25, 0.1);
    this._playSweep(300, 60, 0.3, 'sawtooth', 0.1);
  }

  // ── Breakout ──
  breakoutHit() { this._playTone(880, 0.08, 'square', 0.07); }
  breakoutPaddle() { this._playTone(440, 0.06, 'sine', 0.06); }
  breakoutWall() { this._playTone(330, 0.04, 'triangle', 0.05); }
  breakoutLose() { this._playSweep(400, 100, 0.3, 'sawtooth', 0.1); }
  breakoutWin() { this._playSweep(400, 1200, 0.5, 'sine', 0.1); }

  // ── Flappy Bird ──
  flapWing() { this._playSweep(300, 600, 0.08, 'sine', 0.06); }
  flapScore() { this._playTone(880, 0.1, 'sine', 0.07); setTimeout(() => this._playTone(1100, 0.1, 'sine', 0.06), 80); }
  flapDie() { this._playNoise(0.2, 0.1); this._playSweep(400, 60, 0.3, 'sawtooth', 0.1); }

  // ── Space Shooter ──
  shootLaser() { this._playSweep(800, 400, 0.06, 'square', 0.05); }
  explosion() { this._playNoise(0.12, 0.1); this._playTone(120, 0.1, 'sawtooth', 0.08); }
  powerUp() { this._playSweep(400, 1200, 0.2, 'sine', 0.07); }
  playerHit() { this._playSweep(600, 100, 0.2, 'square', 0.08); }
  shooterDie() { this._playNoise(0.3, 0.12); setTimeout(() => this._playSweep(300, 40, 0.4, 'sawtooth', 0.1), 100); }

  // ── Whack-a-Mole ──
  whackHit() { this._playTone(330, 0.06, 'square', 0.07); }
  whackMiss() { this._playTone(200, 0.08, 'triangle', 0.05); }
  whackGolden() { this._playSweep(500, 1200, 0.2, 'sine', 0.09); }
  whackEnd() { this._playSweep(400, 80, 0.4, 'sawtooth', 0.08); }

  // ── Tower Stack ──
  stackPlace() { this._playTone(250, 0.06, 'triangle', 0.06); }
  stackPerfect() { this._playSweep(400, 800, 0.15, 'sine', 0.08); }
  stackSlice() { this._playNoise(0.06, 0.04); this._playSweep(600, 200, 0.08, 'square', 0.05); }
  stackFall() { this._playSweep(300, 40, 0.5, 'sawtooth', 0.1); }

  // ── 2048 ──
  slideShift() { this._playTone(200, 0.04, 'sine', 0.04); }
  tileMerge(level) { this._playTone(330 + level * 40, 0.1, 'sine', 0.07); }
  tileSpawn() { this._playTone(500, 0.04, 'sine', 0.04); }

  // ── Minesweeper ──
  sweepReveal() { this._playTone(400, 0.04, 'sine', 0.04); }
  sweepFlag() { this._playTone(600, 0.05, 'triangle', 0.05); }
  sweepBoom() { this._playNoise(0.2, 0.12); this._playTone(60, 0.3, 'sawtooth', 0.1); }
  sweepWin() { this._playSweep(400, 1000, 0.4, 'sine', 0.1); }

  // ── Sudoku ──
  sudokuPlace() { this._playTone(440, 0.05, 'sine', 0.05); }
  sudokuError() { this._playTone(200, 0.12, 'square', 0.06); }
  sudokuWin() { const ns = [523, 659, 784, 1047]; ns.forEach((f,i) => setTimeout(() => this._playTone(f,0.2,'sine',0.08), i*150)); }

  // ── Simon Says ──
  simonTone(n) { const f = [262, 330, 392, 523][n]; this._playTone(f, 0.3, 'sine', 0.1); }
  simonError() { this._playSweep(400, 80, 0.3, 'sawtooth', 0.08); }
  simonRound() { this._playTone(660, 0.15, 'sine', 0.08); setTimeout(() => this._playTone(880, 0.15, 'sine', 0.08), 100); }

  // ── Connect Four ──
  connectDrop() { this._playTone(220, 0.08, 'triangle', 0.07); }
  connectWin() { [262, 330, 392, 523].forEach((f,i) => setTimeout(() => this._playTone(f,0.15,'sine',0.08), i*120)); }
  connectDraw() { this._playChord([262, 311, 330], 0.3, 'sine', 0.06); }

  // ── Typing Racer ──
  typeKey() { this._playTone(500, 0.03, 'sine', 0.03); }
  typeWord() { this._playSweep(400, 800, 0.12, 'sine', 0.07); }
  typeMiss() { this._playTone(180, 0.15, 'square', 0.06); }
  typeGameOver() { this._playSweep(300, 40, 0.5, 'sawtooth', 0.1); }

  // ── Reaction Tap ──
  reactionGo() { this._playTone(880, 0.08, 'sine', 0.08); }
  reactionTap() { this._playTone(600, 0.04, 'triangle', 0.05); }
  reactionEarly() { this._playSweep(400, 100, 0.2, 'square', 0.07); }
  reactionResult() { [523, 659, 784].forEach((f,i) => setTimeout(() => this._playTone(f,0.15,'sine',0.07), i*100)); }

  // ── Match-3 ──
  matchSelect() { this._playTone(350, 0.04, 'sine', 0.04); }
  matchSwap() { this._playSweep(400, 600, 0.08, 'sine', 0.06); }
  matchClear() { this._playTone(660, 0.08, 'sine', 0.06); }
  matchChain(lvl) { this._playSweep(500, 1000 + lvl * 200, 0.2, 'sine', 0.08); }
  matchWin() { [523, 659, 784, 1047].forEach((f,i) => setTimeout(() => this._playTone(f,0.2,'sine',0.08), i*150)); }

  // ── Aim Trainer ──
  aimHit() { this._playSweep(500, 1000, 0.06, 'sine', 0.06); }
  aimMiss() { this._playTone(200, 0.06, 'triangle', 0.04); }
  aimEnd() { [440, 554, 659].forEach((f,i) => setTimeout(() => this._playTone(f,0.2,'sine',0.07), i*120)); }

  // ── Refresher ──
  refresherKey() { this._playTone(600, 0.03, 'sine', 0.03); }
  refresherCorrect() { this._playSweep(500, 1000, 0.12, 'sine', 0.07); }
  refresherMiss() { this._playTone(180, 0.15, 'sine', 0.05); }
  refresherHurt() { this._playSweep(400, 100, 0.2, 'sawtooth', 0.08); }
  refresherLevelUp() { this._playSweep(300, 900, 0.25, 'sine', 0.09); setTimeout(() => this._playSweep(500, 1200, 0.25, 'sine', 0.08), 120); }
  refresherGameOver() { this._playSweep(400, 50, 0.5, 'sawtooth', 0.1); }

  // ── Quiz ──
  quizCorrect() { this._playTone(660, 0.08, 'sine', 0.08); setTimeout(() => this._playTone(880, 0.12, 'sine', 0.08), 80); }
  quizWrong() { this._playTone(200, 0.15, 'square', 0.06); }
  quizTimer() { this._playTone(440, 0.05, 'square', 0.05); }
  quizEnd() { [523, 659, 784, 1047, 1047].forEach((f,i) => setTimeout(() => this._playTone(f,0.25,'sine',0.09), i*120)); }

  // ── Icy Tower ──
  icyJump() {
    this._playSweep(400, 800, 0.1, 'sine', 0.07);
    this._playSweep(300, 600, 0.08, 'triangle', 0.04);
  }

  icyLand() {
    this._playNoise(0.04, 0.04);
    this._playTone(180, 0.05, 'triangle', 0.06);
  }

  icyCombo(n) {
    const base = 400 + n * 20;
    this._playTone(base, 0.08, 'sine', 0.05);
    if (n >= 5) {
      setTimeout(() => this._playTone(base * 1.25, 0.08, 'sine', 0.04), 50);
    }
    if (n >= 10) {
      setTimeout(() => this._playTone(base * 1.5, 0.1, 'sine', 0.04), 90);
    }
  }

  icyMilestone(n) {
    this._playSweep(600, 1200, 0.25, 'sine', 0.08);
    setTimeout(() => this._playSweep(800, 1600, 0.3, 'sine', 0.08), 150);
  }

  icyDie() {
    this._playSweep(500, 100, 0.5, 'sawtooth', 0.1);
    this._playNoise(0.2, 0.08);
    setTimeout(() => this._playTone(60, 0.3, 'triangle', 0.08), 300);
  }

  // ── UI ──
  buttonClick() {
    this._playTone(600, 0.04, 'sine', 0.05);
  }

  // ── Music ──
  startMusic(type) {
    if (this.muted || this._musicPlaying) return;
    try {
      const ctx = getCtx();
      if (!ctx) return;
      this._musicGain = ctx.createGain();
      this._musicGain.gain.value = 0.08;
      this._musicGain.connect(ctx.destination);
      this._musicPlaying = true;
      this._musicType = type;
      this._musicLoop(type);
    } catch (e) { /* audio not available */ }
  }

  _musicLoop(type) {
    if (!this._musicPlaying || !this._musicGain) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bpm = 100;
    const beatLen = 60 / bpm;

    let notes;
    switch (type) {
      case 'snake':
        notes = [
          [220, 0, beatLen], [220, beatLen * 3, beatLen],
          [247, beatLen, beatLen], [247, beatLen * 3, beatLen],
          [262, beatLen * 2, beatLen], [262, beatLen * 3, beatLen],
        ];
        break;
      case 'memory':
        notes = [
          [262, 0, beatLen * 2], [330, beatLen * 2, beatLen],
          [294, beatLen * 3, beatLen], [330, beatLen * 4, beatLen * 2],
          [262, beatLen * 6, beatLen * 2],
        ];
        break;
      case 'pong':
        notes = [
          [330, 0, beatLen], [392, beatLen, beatLen],
          [440, beatLen * 2, beatLen], [392, beatLen * 3, beatLen],
        ];
        break;
      case 'tictactoe':
        notes = [
          [294, 0, beatLen * 2], [330, beatLen * 2, beatLen],
          [294, beatLen * 3, beatLen], [262, beatLen * 4, beatLen * 2],
        ];
        break;
      case 'runner':
        notes = [
          [196, 0, beatLen], [220, beatLen, beatLen],
          [262, beatLen * 2, beatLen], [220, beatLen * 3, beatLen],
          [196, beatLen * 4, beatLen], [262, beatLen * 5, beatLen],
        ];
        break;
      case 'breakout':
        notes = [
          [523, 0, beatLen], [659, beatLen * 1, beatLen],
          [784, beatLen * 2, beatLen], [659, beatLen * 3, beatLen],
          [523, beatLen * 4, beatLen], [784, beatLen * 5, beatLen],
          [659, beatLen * 6, beatLen], [523, beatLen * 7, beatLen],
        ];
        break;
      case 'flappybird':
        notes = [
          [392, 0, beatLen * 1.5], [440, beatLen * 1.5, beatLen * 0.5],
          [392, beatLen * 2, beatLen], [349, beatLen * 3, beatLen],
          [330, beatLen * 4, beatLen * 1.5], [294, beatLen * 5.5, beatLen * 0.5],
          [330, beatLen * 6, beatLen], [392, beatLen * 7, beatLen],
        ];
        break;
      case 'spaceshooter':
        notes = [
          [220, 0, beatLen * 0.5], [277, beatLen * 0.5, beatLen * 0.5],
          [330, beatLen * 1, beatLen * 2], [277, beatLen * 3, beatLen * 0.5],
          [330, beatLen * 3.5, beatLen * 0.5], [370, beatLen * 4, beatLen * 2],
          [220, beatLen * 6, beatLen * 0.5], [277, beatLen * 6.5, beatLen * 0.5],
          [330, beatLen * 7, beatLen],
        ];
        break;
      case 'whackamole':
        notes = [
          [392, 0, beatLen * 0.5], [440, beatLen * 0.5, beatLen * 0.5],
          [523, beatLen * 1, beatLen], [440, beatLen * 2, beatLen * 0.5],
          [392, beatLen * 2.5, beatLen * 0.5], [349, beatLen * 3, beatLen],
          [392, beatLen * 4, beatLen * 0.5], [440, beatLen * 4.5, beatLen * 0.5],
          [523, beatLen * 5, beatLen], [587, beatLen * 6, beatLen * 0.5],
          [523, beatLen * 6.5, beatLen * 0.5], [440, beatLen * 7, beatLen],
        ];
        break;
      case 'towerstack':
        notes = [
          [196, 0, beatLen], [220, beatLen * 1, beatLen],
          [262, beatLen * 2, beatLen], [220, beatLen * 3, beatLen],
          [262, beatLen * 4, beatLen], [294, beatLen * 5, beatLen],
          [330, beatLen * 6, beatLen], [294, beatLen * 7, beatLen],
        ];
        break;
      case 'game2048':
        notes = [
          [262, 0, beatLen * 2], [330, beatLen * 2, beatLen],
          [294, beatLen * 3, beatLen], [262, beatLen * 4, beatLen * 2],
          [330, beatLen * 6, beatLen], [349, beatLen * 7, beatLen],
        ];
        break;
      case 'minesweeper':
        notes = [
          [196, 0, beatLen * 2], [165, beatLen * 2, beatLen],
          [146, beatLen * 3, beatLen], [165, beatLen * 4, beatLen * 2],
          [196, beatLen * 6, beatLen], [165, beatLen * 7, beatLen],
        ];
        break;
      case 'sudoku':
        notes = [
          [262, 0, beatLen * 3], [294, beatLen * 3, beatLen],
          [330, beatLen * 4, beatLen * 2], [294, beatLen * 6, beatLen],
          [262, beatLen * 7, beatLen],
        ];
        break;
      case 'simonsays':
        notes = [];
        break;
      case 'connectfour':
        notes = [
          [262, 0, beatLen * 1.5], [294, beatLen * 1.5, beatLen * 0.5],
          [330, beatLen * 2, beatLen], [294, beatLen * 3, beatLen],
          [262, beatLen * 4, beatLen * 1.5], [330, beatLen * 5.5, beatLen * 0.5],
          [294, beatLen * 6, beatLen], [262, beatLen * 7, beatLen],
        ];
        break;
      case 'typingracer':
        notes = [
          [262, 0, beatLen * 0.5], [262, beatLen * 0.5, beatLen * 0.5],
          [330, beatLen * 1, beatLen * 0.5], [330, beatLen * 1.5, beatLen * 0.5],
          [392, beatLen * 2, beatLen * 0.5], [392, beatLen * 2.5, beatLen * 0.5],
          [523, beatLen * 3, beatLen], [392, beatLen * 4, beatLen * 0.5],
          [392, beatLen * 4.5, beatLen * 0.5], [330, beatLen * 5, beatLen * 0.5],
          [330, beatLen * 5.5, beatLen * 0.5], [262, beatLen * 6, beatLen * 0.5],
          [262, beatLen * 6.5, beatLen * 0.5], [330, beatLen * 7, beatLen],
        ];
        break;
      case 'reactiontap':
        notes = [
          [330, 0, beatLen * 0.5], [330, beatLen * 0.5, beatLen * 0.5],
          [262, beatLen * 1, beatLen * 0.5], [262, beatLen * 1.5, beatLen * 0.5],
          [220, beatLen * 2, beatLen], [262, beatLen * 3, beatLen],
          [330, beatLen * 4, beatLen * 0.5], [330, beatLen * 4.5, beatLen * 0.5],
          [392, beatLen * 5, beatLen * 0.5], [392, beatLen * 5.5, beatLen * 0.5],
          [330, beatLen * 6, beatLen], [262, beatLen * 7, beatLen],
        ];
        break;
      case 'match3':
        notes = [
          [523, 0, beatLen * 0.5], [659, beatLen * 0.5, beatLen * 0.5],
          [784, beatLen * 1, beatLen], [659, beatLen * 2, beatLen * 0.5],
          [523, beatLen * 2.5, beatLen * 0.5], [659, beatLen * 3, beatLen],
          [784, beatLen * 4, beatLen * 0.5], [1047, beatLen * 4.5, beatLen * 0.5],
          [784, beatLen * 5, beatLen], [659, beatLen * 6, beatLen * 0.5],
          [523, beatLen * 6.5, beatLen * 0.5], [659, beatLen * 7, beatLen],
        ];
        break;
      case 'aimtrainer':
        notes = [
          [440, 0, beatLen * 0.5], [554, beatLen * 0.5, beatLen * 0.5],
          [659, beatLen * 1, beatLen], [554, beatLen * 2, beatLen],
          [440, beatLen * 3, beatLen], [554, beatLen * 4, beatLen * 0.5],
          [659, beatLen * 4.5, beatLen * 0.5], [880, beatLen * 5, beatLen],
          [659, beatLen * 6, beatLen], [554, beatLen * 7, beatLen],
        ];
        break;
      case 'refresher':
        notes = [
          [262, 0, beatLen * 0.5], [330, beatLen * 0.5, beatLen * 0.5],
          [392, beatLen * 1, beatLen], [262, beatLen * 2, beatLen * 0.5],
          [330, beatLen * 2.5, beatLen * 0.5], [392, beatLen * 3, beatLen],
          [440, beatLen * 4, beatLen * 0.5], [392, beatLen * 4.5, beatLen * 0.5],
          [330, beatLen * 5, beatLen], [262, beatLen * 6, beatLen * 0.5],
          [392, beatLen * 6.5, beatLen * 0.5], [330, beatLen * 7, beatLen],
        ];
        break;
      case 'endlessquiz':
        notes = [
          [440, 0, beatLen], [554, beatLen, beatLen],
          [659, beatLen * 2, beatLen], [554, beatLen * 3, beatLen],
          [440, beatLen * 4, beatLen], [554, beatLen * 5, beatLen],
          [659, beatLen * 6, beatLen * 0.5], [784, beatLen * 6.5, beatLen * 0.5],
          [659, beatLen * 7, beatLen],
        ];
        break;
      case 'icytower':
        notes = [
          [262, 0, beatLen * 0.5], [311, beatLen * 0.5, beatLen * 0.5],
          [349, beatLen * 1, beatLen], [311, beatLen * 2, beatLen * 0.5],
          [262, beatLen * 2.5, beatLen * 0.5], [311, beatLen * 3, beatLen],
          [349, beatLen * 4, beatLen * 0.5], [392, beatLen * 4.5, beatLen * 0.5],
          [349, beatLen * 5, beatLen], [311, beatLen * 6, beatLen * 0.5],
          [262, beatLen * 6.5, beatLen * 0.5], [349, beatLen * 7, beatLen],
        ];
        break;
      default:
        notes = [[262, 0, beatLen], [294, beatLen, beatLen], [330, beatLen * 2, beatLen * 2]];
    }

    const totalLen = beatLen * 8 + 0.2;
    const totalBeats = 8;

    for (const [freq, offset, dur] of notes) {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      noteGain.gain.setValueAtTime(0, now + offset);
      noteGain.gain.linearRampToValueAtTime(0.5, now + offset + 0.02);
      noteGain.gain.setValueAtTime(0.5, now + offset + dur * 0.8);
      noteGain.gain.linearRampToValueAtTime(0, now + offset + dur);
      osc.connect(noteGain);
      noteGain.connect(this._musicGain);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.05);
      this._musicNodes.push(osc);
    }

    this._musicTimeout = setTimeout(() => {
      this._cleanupMusicNodes();
      if (this._musicPlaying && this._musicType === type) {
        this._musicLoop(type);
      }
    }, totalLen * 1000);
  }

  _cleanupMusicNodes() {
    for (const n of this._musicNodes) {
      try { n.stop(); } catch (e) { /* already stopped */ }
    }
    this._musicNodes = [];
  }

  stopMusic() {
    this._musicPlaying = false;
    this._musicType = null;
    if (this._musicTimeout) {
      clearTimeout(this._musicTimeout);
      this._musicTimeout = null;
    }
    this._cleanupMusicNodes();
    if (this._musicGain) {
      try { this._musicGain.disconnect(); } catch (e) { /* */ }
      this._musicGain = null;
    }
  }

  toggle() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    }
    return this.muted;
  }

  resumeCtx() {
    try {
      ensureCtx();
    } catch (e) { /* */ }
  }
}
