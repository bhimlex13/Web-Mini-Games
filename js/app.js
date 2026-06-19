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

const GAME_REGISTRY = [
  {
    id: 'snake',
    title: 'Snake',
    description: 'Eat food, grow longer, and avoid walls — the classic arcade challenge.',
    color: '#2ecc71',
    icon: '🐍',
    create: createSnakeGame,
  },
  {
    id: 'memory',
    title: 'Memory Match',
    description: 'Flip cards and find all the matching pairs in as few moves as possible.',
    color: '#e74c3c',
    icon: '🧠',
    create: createMemoryGame,
  },
  {
    id: 'pong',
    title: 'Pong',
    description: 'A retro paddle-vs-AI battle. First to 7 points wins!',
    color: '#3498db',
    icon: '🏓',
    create: createPongGame,
  },
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe',
    description: 'Can you beat an unbeatable minimax AI on a 3×3 grid?',
    color: '#f39c12',
    icon: '❌',
    create: createTicTacToeGame,
  },
  {
    id: 'runner',
    title: 'Endless Runner',
    description: 'Jump over obstacles and run as far as you can. Speed increases over time!',
    color: '#9b59b6',
    icon: '🏃',
    create: createRunnerGame,
  },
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
    html += '<p class="subtitle">Choose a game to play. High scores are saved locally.</p>';
    html += '<div class="game-grid">';

    for (const game of GAME_REGISTRY) {
      const hs = highScores[game.id] || 0;
      const hasScore = hs > 0;
      html += `
        <div class="game-card" data-game="${game.id}">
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
    this.viewport.innerHTML = html;

    for (const card of this.viewport.querySelectorAll('.game-card')) {
      card.addEventListener('click', () => {
        const gameId = card.dataset.game;
        this.sound.buttonClick();
        this.router.navigateTo(`#${gameId}`);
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
