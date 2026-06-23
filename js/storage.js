const STORAGE_KEY = 'miniGames_highScores';

const DEFAULTS = {
  snake: 0, memory: 0, pong: 0, tictactoe: 0, runner: 0,
  breakout: 0, flappybird: 0, spaceshooter: 0, whackamole: 0,
  towerstack: 0, game2048: 0, minesweeper: 0, sudoku: 0, simonsays: 0,
  connectfour: 0, typingracer: 0, reactiontap: 0,
  match3: 0, aimtrainer: 0, endlessquiz: 0, refresher: 0, icytower: 0,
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
