export class NavBar {
  constructor() {
    this._titleEl = document.getElementById('nav-game-title');
    this._scoreEl = document.getElementById('nav-score');
    this._scoreValueEl = document.getElementById('nav-score-value');
    this._backBtn = document.getElementById('nav-back-btn');
  }

  setTitle(text) {
    this._titleEl.textContent = text;
  }

  setScore(score) {
    this._scoreValueEl.textContent = score;
  }

  showScore(show) {
    this._scoreEl.classList.toggle('hidden', !show);
  }

  showBackButton(show) {
    this._backBtn.classList.toggle('hidden', !show);
  }

  onBackClick(handler) {
    this._backBtn.addEventListener('click', handler);
  }

  reset() {
    this.setTitle('');
    this.showScore(false);
    this.showBackButton(false);
    this._scoreValueEl.textContent = '0';
  }
}
