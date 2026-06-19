# 🎮 Web Mini-Games Portal

A responsive, 3D-enhanced browser-based mini-game hub with 5 playable games and a full procedural audio system — all built with **zero dependencies** using vanilla HTML5 Canvas, CSS3 3D transforms, and JavaScript ES Modules.

---

## 🕹️ Games

| # | Game | Type | Controls | Highlights |
|---|------|------|----------|------------|
| 1 | **Snake** 🐍 | Canvas | Arrow keys / WASD | 3D pill segments, eat particles, head with eyes |
| 2 | **Memory Match** 🧠 | DOM | Click | Proper 3D card flip, confetti win, quality scoring |
| 3 | **Pong** 🏓 | Canvas | Mouse | 3D paddles, ball trail, spark particles, score pop |
| 4 | **Tic-Tac-Toe** ❌⭕ | DOM | Click | 3D board tilt, pop-in animations, minimax AI |
| 5 | **Endless Runner** 🏃 | Canvas | Space / Click / Tap | Parallax backgrounds, dust particles, speed lines |

---

## ✨ Features

- **3D Visuals** — CSS perspective transforms, canvas gradients, drop shadows, particle effects, parallax layers
- **Procedural Audio** — Web Audio API sound effects and background music loops (no audio files, no network requests)
- **SPA Routing** — Hash-based navigation (`#menu`, `#snake`, `#memory`, `#pong`, `#tictactoe`, `#runner`) with browser back/forward support
- **Persistent High Scores** — localStorage-backed per-game best scores with new-high-score badges
- **Game Over Overlay** — Animated 3D card with Play Again / Back to Menu
- **Starfield Background** — Animated drifting star particles on the hub screen
- **Responsive Design** — Works on viewports from 320px to 1920px
- **Keyboard Shortcuts** — `Escape` returns to menu, `Space` jumps in Runner
- **Mute Toggle** — Per-session audio control in the nav bar

---

## 🚀 Quick Start

Open `index.html` in any modern browser. No build tools, no server required.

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
| **Zero dependencies** | No npm, no CDN, no frameworks. Three CSS files + eleven JS modules = the entire portal. |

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
│       └── runner.js           # Canvas, parallax, particles, speed lines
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
