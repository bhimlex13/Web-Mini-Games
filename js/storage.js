const STORAGE_KEY = 'miniGames_highScores';

const DEFAULTS = {
  snake: 0,
  memory: 0,
  pong: 0,
  tictactoe: 0,
  runner: 0,
};

export class StorageManager {
  getHighScores() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULTS, ...parsed };
      }
    } catch {}
    return { ...DEFAULTS };
  }

  saveScore(gameId, score) {
    const scores = this.getHighScores();
    if (score > scores[gameId]) {
      scores[gameId] = score;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
      } catch {}
      return true;
    }
    return false;
  }

  resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }
}
