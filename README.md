# 🎮 Web Mini-Games Portal

A responsive, 3D-enhanced browser-based mini-game hub with **20 playable games** and a full procedural audio system — all built with **zero dependencies** using vanilla HTML5 Canvas, CSS3 3D transforms, and JavaScript ES Modules.

---

## 🕹️ Games

| # | Game | Category | Type | Controls | Highlights |
|---|------|----------|------|----------|------------|
| 1 | **Snake** 🐍 | Arcade | Canvas | Arrow keys / WASD | 3D pill segments, eat particles, head with eyes |
| 2 | **Pong** 🏓 | Arcade | Canvas | Mouse | 3D paddles, ball trail, spark particles, score pop |
| 3 | **Endless Runner** 🏃 | Arcade | Canvas | Space / Click / Tap | Parallax backgrounds, dust particles, speed lines |
| 4 | **Breakout** 🧱 | Arcade | Canvas | Mouse | Bricks, paddle, ball, progressive difficulty |
| 5 | **Flappy Bird** 🐤 | Arcade | Canvas | Space / Click / Tap | Gravity, pipe obstacles, score counter |
| 6 | **Space Shooter** 🚀 | Arcade | Canvas | Arrow keys / WASD + Space | Waves of enemies, power-ups, lasers |
| 7 | **Tower Stack** 🏗️ | Arcade | Canvas | Click / Tap | Stack blocks precisely, perfect bonus |
| 8 | **Aim Trainer** 🎯 | Arcade | Canvas | Mouse | Shrinking targets, accuracy tracking |
| 9 | **2048** 🔢 | Puzzle | DOM | Arrow keys / Swipe | Tile merging, score tracking |
| 10 | **Minesweeper** 💣 | Puzzle | DOM | Click | Flag mode, recursive reveal, difficulty levels |
| 11 | **Sudoku** 🧩 | Puzzle | DOM | Click + Numpad | Full grid generation, auto-solver validation |
| 12 | **Match-3 Gems** 💎 | Puzzle | DOM | Click | Gem swapping, chain combos, cascading matches |
| 13 | **Memory Match** 🧠 | Memory & Reflex | DOM | Click | Proper 3D card flip, confetti win, quality scoring |
| 14 | **Whack-a-Mole** 🔨 | Memory & Reflex | DOM | Click | 3×3 grid, golden mole bonus, 30s timer |
| 15 | **Simon Says** 🎵 | Memory & Reflex | DOM | Click | Color sequence memory, progressive rounds |
| 16 | **Typing Racer** ⌨️ | Memory & Reflex | Canvas | Keyboard | Falling words, speed increases over time |
| 17 | **Reaction Tap** ⚡ | Memory & Reflex | DOM | Click | Random delay, green-light reaction test |
| 18 | **Tic-Tac-Toe** ❌⭕ | Strategy | DOM | Click | 3D board tilt, pop-in animations, minimax AI |
| 19 | **Connect Four** 🟡 | Strategy | DOM | Click | 7×6 grid, drop physics, AI opponent |
| 20 | **Endless Quiz** ❓ | Strategy | DOM | Click | Trivia questions, timed answers, score streak |

---

## ✨ Features

- **3D Visuals** — CSS perspective transforms, canvas gradients, drop shadows, particle effects, parallax layers
- **Procedural Audio** — Web Audio API sound effects and background music loops (no audio files, no network requests)
- **SPA Routing** — Hash-based navigation (`#menu`, `#snake`, `#memory`, `#pong`, `#tictactoe`, `#runner`, etc.) with browser back/forward support
- **Persistent High Scores** — localStorage-backed per-game best scores with new-high-score badges
- **Categorized Hub** — Games organized into Arcade, Puzzle, Memory & Reflex, and Strategy categories
- **Search & Filter** — Real-time game search bar and category filter buttons on the hub
- **Game Over Overlay** — Animated 3D card with Play Again / Back to Menu
- **Starfield Background** — Animated drifting star particles on the hub screen
- **Responsive Design** — Works on viewports from 320px to 1920px
- **Keyboard Shortcuts** — `Escape` returns to menu, `Space` jumps in Runner
- **Mute Toggle** — Per-session audio control in the nav bar

---

## 🚀 Quick Start

Open `index.html` in any modern browser. No build tools, no server required. No external CDN — everything runs offline.

```bash
# For best experience, serve with any static server:
python3 -m http.server 8000
# Or
npx serve .
# Or
open index.html
```

> **Note:** Audio requires a user interaction (click/tap) before playing due to browser autoplay policies. Click any game card to activate.

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────┐
│                   index.html                    │
│  ┌──────────────────────────────────────────┐  │
│  │                GameHub                     │  │
│  │  ┌────────┐ ┌──────────┐ ┌─────────────┐ │  │
│  │  │ Router  │ │ EventBus │ │SoundManager │  │  │
│  │  │(hash)   │ │ (pub/sub)│ │(Web Audio)  │  │  │
│  │  └────────┘ └──────────┘ └─────────────┘ │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │        StorageManager (localStorage)  │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │          Game Registry                │ │  │
│  │  │  snake │ memory │ pong │ ttt │ runner │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────┐  │
│  │        <main id="game-viewport">          │  │
│  │    Hub menu or active game renders here   │  │
│  └──────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────┐  │
│  │  <nav> Title │ Score │ 🔇/🔊 │ ← Back     │  │
│  └──────────────────────────────────────────┘  │
└────────────────────────────────────────────────┘
```

### Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Hash routing** (`#gameId`) | Works on any static host (GitHub Pages, Netlify). Native browser back/forward. |
| **EventBus pattern** | Game modules never import `GameHub`. Adding a 6th game is trivial. |
| **Uniform `GameInterface`** | Every game exports `{ init, start, pause, resume, destroy, getScore }`. Hub treats all games polymorphically. |
| **Procedural audio** | Zero audio files to load. Web Audio API oscillators generate all sounds at runtime. |
| **Canvas + DOM hybrid** | Action games (Snake, Pong, Runner) use Canvas for smooth animation. Turn-based games (Memory, Tic-Tac-Toe) use DOM for accessibility and CSS 3D transforms. |
| **Zero dependencies** | No npm, no CDN, no frameworks. Three CSS files + twenty six JS modules = the entire portal. |

---

## 📁 File Structure

```
Web-Mini-Games/
├── index.html                  # Single HTML entry point
├── README.md                   # This file
├── implementation.md           # Original implementation plan
├── implementation_plan.md      # 3D enhancement & sound plan
├── task.md                     # Task tracker (all phases complete)
│
├── css/
│   ├── reset.css               # CSS reset
│   ├── style.css               # Hub layout, 3D cards, nav, animations, starfield
│   └── games.css               # Game grids, memory cards, tictactoe, overlay, confetti
│
├── js/
│   ├── app.js                  # GameHub — bootstrap, registry, lifecycle, starfield
│   ├── eventBus.js             # Publish/subscribe event system
│   ├── router.js               # Hash-based SPA router
│   ├── storage.js              # localStorage high-score manager
│   ├── navBar.js               # Navigation bar controller
│   ├── sound.js                # Procedural Web Audio API (effects + music)
│   │
│   └── games/
│       ├── snake.js            # Canvas, 20×20 grid, 3D pill segments, particles
│       ├── memory.js           # DOM, 4×4 grid, proper 3D flip, confetti
│       ├── pong.js             # Canvas, mouse-controlled, 3D paddles, spark trail
│       ├── tictactoe.js        # DOM, 3×3 grid, minimax AI, pop-in animations
│       ├── runner.js           # Canvas, parallax, particles, speed lines
│       ├── breakout.js         # Canvas, bricks, paddle, ball, progressive difficulty
│       ├── flappybird.js       # Canvas, gravity physics, pipe obstacles
│       ├── spaceshooter.js     # Canvas, enemy waves, lasers, power-ups
│       ├── whackamole.js       # DOM, 3×3 mole grid, golden mole bonus
│       ├── towerstack.js       # Canvas, stack alignment, perfect bonus
│       ├── game2048.js         # DOM, 4×4 tile merging, keyboard/swipe
│       ├── minesweeper.js      # DOM, grid-based, flag mode, easy/medium
│       ├── sudoku.js           # DOM, 9×9 grid, auto-generated puzzles
│       ├── simonsays.js        # DOM, 4-color sequence memory game
│       ├── connectfour.js      # DOM, 7×6 grid, AI opponent
│       ├── typingracer.js      # Canvas, falling words, keyboard input
│       ├── reactiontap.js      # DOM, green-light reaction timer
│       ├── match3.js           # DOM, 8×8 gem swap, chain combos
│       ├── aimtrainer.js       # Canvas, shrinking targets, accuracy stats
│       └── endlessquiz.js      # DOM, trivia questions, timed rounds
│
└── assets/
    └── thumbnails/             # Placeholder for game thumbnail images (optional)
```

---

## 🔊 Sound System

All audio is generated procedurally using the Web Audio API. No audio files are loaded — everything is synthesized at runtime with oscillators, gain envelopes, and noise buffers.

| Game | Sound Effects | Background Music |
|------|--------------|-----------------|
| Snake | Eat blip, death descend, move tick | Bass-driven loop in A minor |
| Memory | Card flip, match chime, mismatch thud, win arpeggio | Gentle ascending pattern |
| Pong | Paddle hit, wall bounce, score, win/lose | Driving rhythmic pattern |
| Tic-Tac-Toe | Cell place, win/lose/draw chords | Calm meditative loop |
| Runner | Jump sweep, land thud, score chime, crash noise | Energetic running beat |
| Breakout | Brick hit, paddle hit, wall bounce, lose/win | Ascending arpeggio loop |
| Flappy Bird | Wing flap, score chime, death noise | Melodic chirping pattern |
| Space Shooter | Laser, explosion, power-up, player hit, death | Minor-key driving beat |
| Whack-a-Mole | Hit, miss, golden mole, game end | Playful melody loop |
| Tower Stack | Place block, perfect placement, slice, fall | Calm ascending pattern |
| 2048 | Slide, merge (pitch by level), spawn | Minimal ambient tones |
| Minesweeper | Reveal, flag, explosion, win | Low mysterious pattern |
| Sudoku | Place number, error buzz, win arpeggio | Soft contemplation tones |
| Simon Says | 4 tone notes, error, round advance | Silent (game-driven sounds) |
| Connect Four | Drop token, win arpeggio, draw chord | Steady strategic pattern |
| Typing Racer | Key press, word complete, miss, game over | Rapid rhythmic loop |
| Reaction Tap | Go signal, tap, early press, results | Pulsing anticipation beat |
| Match-3 | Select, swap, match, chain (pitch up), win | Bright gemstone arpeggio |
| Aim Trainer | Hit, miss, round end | Tense action loop |
| Endless Quiz | Correct, wrong, timer warning, end fanfare | Quiz show style pattern |

Click the 🔊/🔇 button in the nav bar to toggle audio.

---

## 🧪 Tech Stack

- **HTML5** — Semantic markup, `<canvas>`, ES module scripts
- **CSS3** — Grid, Flexbox, 3D transforms (`perspective`, `rotateX/Y`, `transform-style`), keyframe animations, gradients, backdrop-filter
- **JavaScript (ES Modules)** — Classes, dynamic imports, `requestAnimationFrame`, `Canvas 2D API`, `Web Audio API`, `localStorage`
- **Zero external dependencies**

---

## 📄 License

MIT
