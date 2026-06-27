import { EventBus } from './eventBus.js';
import { Router } from './router.js';
import { StorageManager } from './storage.js';
import { NavBar } from './navBar.js';
import { SoundManager } from './sound.js';
import { createSnakeGame } from './games/snake.js';
import { createMemoryGame } from './games/memory.js';
import { createPongGame } from './games/pong.js';
import { createTicTacToeGame } from './games/tictactoe.js';
import { createRunnerGame } from './games/runner.js';
import { createBreakoutGame } from './games/breakout.js';
import { createFlappyBirdGame } from './games/flappybird.js';
import { createSpaceShooterGame } from './games/spaceshooter.js';
import { createWhackAMoleGame } from './games/whackamole.js';
import { createTowerStackGame } from './games/towerstack.js';
import { createGame2048Game } from './games/game2048.js';
import { createMinesweeperGame } from './games/minesweeper.js';
import { createSudokuGame } from './games/sudoku.js';
import { createSimonSaysGame } from './games/simonsays.js';
import { createConnectFourGame } from './games/connectfour.js';
import { createTypingRacerGame } from './games/typingracer.js';
import { createReactionTapGame } from './games/reactiontap.js';
import { createMatch3Game } from './games/match3.js';
import { createAimTrainerGame } from './games/aimtrainer.js';
import { createEndlessQuizGame } from './games/endlessquiz.js';
import { createRefresherGame } from './games/refresher.js';
import { createIcyTowerGame } from './games/icytower.js';

const CATEGORIES = {
  arcade: 'Arcade',
  puzzle: 'Puzzle',
  strategy: 'Strategy',
  memory: 'Memory & Reflex',
};

const GAME_REGISTRY = [
  { id: 'snake', title: 'Snake', description: 'Eat food, grow longer, avoid walls.', color: '#2ecc71', icon: '🐍', category: 'arcade', create: createSnakeGame },
  { id: 'memory', title: 'Memory Match', description: 'Flip cards and match pairs.', color: '#e74c3c', icon: '🧠', category: 'memory', create: createMemoryGame },
  { id: 'pong', title: 'Pong', description: 'Paddle vs AI, first to 7 wins!', color: '#3498db', icon: '🏓', category: 'arcade', create: createPongGame },
  { id: 'tictactoe', title: 'Tic-Tac-Toe', description: 'Beat the unbeatable minimax AI.', color: '#f39c12', icon: '❌', category: 'strategy', create: createTicTacToeGame },
  { id: 'runner', title: 'Endless Runner', description: 'Jump obstacles as speed increases.', color: '#9b59b6', icon: '🏃', category: 'arcade', create: createRunnerGame },
  { id: 'breakout', title: 'Breakout', description: 'Bust all bricks with paddle and ball.', color: '#e67e22', icon: '🧱', category: 'arcade', create: createBreakoutGame },
  { id: 'flappybird', title: 'Flappy Bird', description: 'Tap to fly through pipes.', color: '#2ecc71', icon: '🐤', category: 'arcade', create: createFlappyBirdGame },
  { id: 'spaceshooter', title: 'Space Shooter', description: 'Blast enemy ships and survive.', color: '#3498db', icon: '🚀', category: 'arcade', create: createSpaceShooterGame },
  { id: 'whackamole', title: 'Whack-a-Mole', description: 'Whack moles before time runs out!', color: '#8B4513', icon: '🔨', category: 'memory', create: createWhackAMoleGame },
  { id: 'towerstack', title: 'Tower Stack', description: 'Stack blocks precisely to build high.', color: '#1abc9c', icon: '🏗️', category: 'arcade', create: createTowerStackGame },
  { id: 'game2048', title: '2048', description: 'Merge tiles to reach 2048!', color: '#edc22e', icon: '🔢', category: 'puzzle', create: createGame2048Game },
  { id: 'minesweeper', title: 'Minesweeper', description: 'Reveal safe cells, flag mines.', color: '#7f8c8d', icon: '💣', category: 'puzzle', create: createMinesweeperGame },
  { id: 'sudoku', title: 'Sudoku', description: 'Fill the 9×9 grid with numbers.', color: '#9b59b6', icon: '🧩', category: 'puzzle', create: createSudokuGame },
  { id: 'simonsays', title: 'Simon Says', description: 'Repeat the color sequence from memory.', color: '#2c3e50', icon: '🎵', category: 'memory', create: createSimonSaysGame },
  { id: 'connectfour', title: 'Connect Four', description: 'Drop tokens, get 4 in a row vs AI.', color: '#2980b9', icon: '🟡', category: 'strategy', create: createConnectFourGame },
  { id: 'typingracer', title: 'Typing Racer', description: 'Type falling words before they reach bottom.', color: '#e74c3c', icon: '⌨️', category: 'memory', create: createTypingRacerGame },
  { id: 'reactiontap', title: 'Reaction Tap', description: 'Tap as fast as you can when green!', color: '#f1c40f', icon: '⚡', category: 'memory', create: createReactionTapGame },
  { id: 'match3', title: 'Match-3 Gems', description: 'Swap gems to match 3 or more!', color: '#e91e63', icon: '💎', category: 'puzzle', create: createMatch3Game },
  { id: 'aimtrainer', title: 'Aim Trainer', description: 'Click shrinking targets to score.', color: '#ff5722', icon: '🎯', category: 'arcade', create: createAimTrainerGame },
  { id: 'endlessquiz', title: 'Endless Quiz', description: 'Answer trivia questions against the clock.', color: '#607d8b', icon: '❓', category: 'strategy', create: createEndlessQuizGame },
  { id: 'refresher', title: 'Refresher Phase 1', description: 'Type falling numbers — 5 levels, practice mode.', color: '#8b5cf6', icon: '📟', category: 'memory', create: createRefresherGame },
  { id: 'icytower', title: 'Icy Tower', description: 'Jump up an endless ice tower with combos!', color: '#5ab8d4', icon: '🏔️', category: 'arcade', create: createIcyTowerGame },
];

class GameHub {
  constructor() {
    this.eventBus = new EventBus();
    this.router = new Router();
    this.storage = new StorageManager();
    this.navBar = new NavBar();
    this.sound = new SoundManager();
    this.viewport = document.getElementById('game-viewport');
    this.currentGame = null;
    this.currentGameId = null;
    this.overlayEl = document.getElementById('game-over-overlay');
    this.overlayTitle = document.getElementById('game-over-title');
    this.overlayResult = document.getElementById('game-over-result');
    this.overlayScore = document.getElementById('game-over-score');
    this.overlayHighScore = document.getElementById('game-over-high-score');
    this.playAgainBtn = document.getElementById('game-over-play-again');
    this.menuBtn = document.getElementById('game-over-menu');
    this.muteBtn = document.getElementById('nav-mute-btn');

    this._initStarfield();
    this._initRouter();
    this._initEventListeners();
    this._initOverlayButtons();
    this._initAudioOnInteraction();
    this._registerServiceWorker();
  }

  _registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(registration => {
          console.log('SW registered: ', registration);
        }).catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
      });
    }
  }

  _initStarfield() {
    const canvas = document.createElement('canvas');
    canvas.id = 'bg-canvas';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let stars = [];
    let rafId;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const count = window.innerWidth < 480 ? 40 : 90;
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.5 + Math.random() * 1.8,
        speed: 0.1 + Math.random() * 0.4,
        opacity: 0.2 + Math.random() * 0.6,
        pulseSpeed: 0.005 + Math.random() * 0.015,
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const s of stars) {
        const twinkle = s.opacity * (0.5 + 0.5 * Math.sin(Date.now() * s.pulseSpeed));
        ctx.fillStyle = `rgba(255,255,255,${twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        s.y -= s.speed;
        if (s.y < -5) {
          s.y = canvas.height + 5;
          s.x = Math.random() * canvas.width;
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    draw();

    this._starfieldCleanup = () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }

  _initRouter() {
    this.router.register('#menu', () => this.showMenu());
    for (const game of GAME_REGISTRY) {
      this.router.register(`#${game.id}`, () => this.loadGame(game.id));
    }
    this.router.start();
  }

  _initEventListeners() {
    this.navBar.onBackClick(() => this.router.navigateTo('#menu'));

    this.eventBus.on('score:update', (data) => {
      this.navBar.setScore(data.score);
    });

    this.eventBus.on('game:over', (data) => {
      this._showGameOver(data);
    });

    if (this.muteBtn) {
      this.muteBtn.addEventListener('click', () => {
        const muted = this.sound.toggle();
        this.muteBtn.textContent = muted ? '🔇' : '🔊';
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this._hideOverlay();
        this.router.navigateTo('#menu');
      }
    });
  }

  _initOverlayButtons() {
    this.playAgainBtn.addEventListener('click', () => {
      this._hideOverlay();
      if (this.currentGameId) {
        this.loadGame(this.currentGameId);
      }
    });

    this.menuBtn.addEventListener('click', () => {
      this._hideOverlay();
      this.router.navigateTo('#menu');
    });
  }

  _initAudioOnInteraction() {
    const init = () => {
      this.sound.initCtx();
    };
    document.addEventListener('click', init, { once: true });
    document.addEventListener('touchstart', init, { once: true });
    document.addEventListener('keydown', init, { once: true });
  }

  showMenu() {
    this._unloadCurrentGame();
    this.sound.stopMusic();
    this.navBar.reset();
    if (this.muteBtn) this.muteBtn.classList.add('hidden');

    const highScores = this.storage.getHighScores();

    let html = '<div class="game-hub">';
    html += '<h1>🎮 Mini Game Portal</h1>';
    html += '<p class="subtitle">21 mini-games — play, score, and compete!</p>';

    html += '<div class="hub-controls">';
    html += '<input type="text" id="hub-search" class="hub-search" placeholder="Search games...">';
    html += '<div class="hub-filters">';
    const cats = [['all', 'All']];
    for (const [k, v] of Object.entries(CATEGORIES)) cats.push([k, v]);
    for (const [val, label] of cats) {
      html += `<button class="filter-btn${val === 'all' ? ' active' : ''}" data-filter="${val}">${label}</button>`;
    }
    html += '</div></div>';

    const catKeys = Object.keys(CATEGORIES);
    for (const catKey of catKeys) {
      const catGames = GAME_REGISTRY.filter(g => g.category === catKey);
      html += `<div class="game-category" data-category="${catKey}">`;
      html += `<h2 class="category-title">${CATEGORIES[catKey]}</h2>`;
      html += '<div class="game-grid">';
      for (const game of catGames) {
        const hs = highScores[game.id] || 0;
        const hasScore = hs > 0;
        html += `
          <div class="game-card" data-game="${game.id}" data-category="${catKey}" tabindex="0" role="button" aria-label="Play ${game.title}">
            <div class="game-card-thumb" style="background:${game.color}; display:flex; align-items:center; justify-content:center; font-size:4rem;">
              ${game.icon}
            </div>
            <div class="game-card-body">
              <h3>${game.title}</h3>
              <p>${game.description}</p>
              <span class="game-card-badge${hasScore ? '' : ' no-highlight'}">
                ${hasScore ? `🏆 High Score: ${hs}` : 'No score yet'}
              </span>
            </div>
          </div>
        `;
      }
      html += '</div></div>';
    }

    html += '</div>';
    this.viewport.innerHTML = html;

    for (const card of this.viewport.querySelectorAll('.game-card')) {
      card.addEventListener('click', () => {
        const gameId = card.dataset.game;
        this.sound.buttonClick();
        this.router.navigateTo(`#${gameId}`);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const gameId = card.dataset.game;
          this.sound.buttonClick();
          this.router.navigateTo(`#${gameId}`);
        }
      });

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    }

    const searchInput = document.getElementById('hub-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.toLowerCase();
        for (const card of this.viewport.querySelectorAll('.game-card')) {
          const title = card.querySelector('h3').textContent.toLowerCase();
          const desc = card.querySelector('p').textContent.toLowerCase();
          card.style.display = (!q || title.includes(q) || desc.includes(q)) ? '' : 'none';
        }
      });
    }

    for (const btn of this.viewport.querySelectorAll('.filter-btn')) {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        for (const section of this.viewport.querySelectorAll('.game-category')) {
          section.style.display = (filter === 'all' || section.dataset.category === filter) ? '' : 'none';
        }
      });
    }
  }

  loadGame(gameId) {
    this._unloadCurrentGame();
    this._hideOverlay();
    this.sound.resumeCtx();

    const entry = GAME_REGISTRY.find(g => g.id === gameId);
    if (!entry) {
      this.router.navigateTo('#menu');
      return;
    }

    this.currentGameId = gameId;
    this.viewport.classList.add('fading');
    this.viewport.innerHTML = '';

    this.navBar.setTitle(entry.title);
    this.navBar.showScore(true);
    this.navBar.setScore(0);
    this.navBar.showBackButton(true);
    if (this.muteBtn) {
      this.muteBtn.classList.remove('hidden');
      this.muteBtn.textContent = this.sound.muted ? '🔇' : '🔊';
    }

    const game = entry.create();
    this.currentGame = game;
    game.init(this.viewport, this.eventBus, this.sound);
    game.start();

    this.sound.startMusic(gameId);

    requestAnimationFrame(() => {
      this.viewport.classList.remove('fading');
    });
  }

  _unloadCurrentGame() {
    if (this.currentGame) {
      this.currentGame.destroy();
      this.currentGame = null;
    }
    this.currentGameId = null;
    this.sound.stopMusic();
  }

  _showGameOver(data) {
    const highScores = this.storage.getHighScores();
    const isNewBest = this.storage.saveScore(data.gameId, data.score);
    const highScore = Math.max(highScores[data.gameId] || 0, data.score);

    let resultText = '';
    if (data.result === 'win') resultText = '🎉 You won!';
    else if (data.result === 'lose') resultText = '💀 Game Over';
    else if (data.result === 'draw') resultText = '🤝 It\'s a draw!';

    this.overlayTitle.textContent = resultText;
    this.overlayResult.textContent = data.gameId ? GAME_REGISTRY.find(g => g.id === data.gameId)?.title || '' : '';
    this.overlayScore.textContent = `Score: ${data.score}`;
    this.overlayHighScore.textContent = isNewBest ? '🏆 New High Score!' : `Best: ${highScore}`;
    this.overlayHighScore.style.color = isNewBest ? '#f1c40f' : '#a0a0b8';
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.style.animation = 'none';
    this.overlayEl.offsetHeight;
    this.overlayEl.style.animation = 'overlayIn 0.3s ease';
    document.getElementById('game-over-card').style.animation = 'none';
    document.getElementById('game-over-card').offsetHeight;
    document.getElementById('game-over-card').style.animation = 'cardIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
  }

  _hideOverlay() {
    this.overlayEl.classList.add('hidden');
  }
}

const hub = new GameHub();
