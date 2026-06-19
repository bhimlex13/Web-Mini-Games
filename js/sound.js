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
