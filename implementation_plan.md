# Web Mini-Games Portal — Expansion to 20 Games

## Overview
Expand the portal from 5 to **20 games** across four phases, each adding 3–5 games. Every game follows the existing `GameInterface` contract (`init`, `start`, `pause`, `resume`, `destroy`, `getScore`), integrates with the EventBus + SoundManager, and is fully responsive (mobile-friendly touch controls, adaptive layouts).

---

## Architecture Decisions for Responsive Games

| Aspect | Policy |
|--------|--------|
| **Canvas scaling** | All canvases use a fixed internal coordinate system (e.g. 600×400) and scale to fit via CSS `max-width: 100%; height: auto` on the wrapper. Mouse/touch coordinates converted via `canvas.getBoundingClientRect()` ratio. |
| **Touch controls** | Every game supports tap/click as primary action. Canvas games add on-screen virtual buttons when `window.innerWidth < 768px` or `'ontouchstart' in window`. |
| **DOM games** | Grids use CSS `minmax()` and `clamp()` for sizing. Font sizes use `clamp(1rem, 4vw, 3rem)`. Touch targets ≥ 44×44 CSS pixels. |
| **Orientation** | Games work in both portrait and landscape. On phones, canvas games show a "rotate device" prompt if aspect ratio is too narrow. |
| **Score display** | In-game score uses the existing `game-score-display` class. Nav bar score mirror remains. |
| **Sound** | Every game gets 3–5 procedural sound effects + a unique background music loop via the existing `SoundManager`. |

---

## Game Registry Entry Schema (extended)

```js
{
  id: 'breakout',
  title: 'Breakout',
  description: '...',
  color: '#e67e22',
  icon: '🧱',
  category: 'arcade',       // arcade | puzzle | strategy | memory | reflex
  create: createBreakoutGame,
}
```

Categories used for grouping on the hub: **Arcade** (Snake, Pong, Runner, Breakout, Flappy Bird, Space Shooter, Tower Stack, Aim Trainer), **Puzzle** (Memory, TicTacToe, 2048, Minesweeper, Sudoku, Match-3), **Strategy** (Connect Four), **Memory & Reflex** (Simon Says, Whack-a-Mole, Reaction Tap, Typing Racer, Endless Quiz).

---

## Phase 1 — Arcade Classics (Games 6–9)

### Game 6: Breakout 🧱
**Type:** Canvas | **Controls:** Mouse/Touch (x-axis paddle) | **Category:** Arcade

**Mechanics:**
- 8 rows × 10 columns of bricks at top (80 bricks total)
- Player paddle at bottom follows mouse/touch X
- Ball bounces off bricks (destroying them), walls, and paddle
- Bricks have 3 tiers of color/hardness: green (1 hit), yellow (1 hit), red (1 hit)
- Score: 10/20/30 points per brick tier
- Lives: 3. Ball reset on loss.

**Responsive:**
- Canvas 600×400 base, CSS scales to viewport width
- On mobile: touch-drag moves paddle. Virtual left/right arrow buttons at bottom corners as fallback.

**Sound:** `breakoutHit()` (brick), `breakoutPaddle()` (paddle hit), `breakoutWall()` (wall bounce), `breakoutLose()` (life lost), `breakoutWin()` (clear)

**Music:** Uplifting 8-bit loop in C major

**AI / Difficulty:** Bricks regenerate after clearing all 8 rows; ball speed increases by 5% each regeneration.

---

### Game 7: Flappy Bird 🐤
**Type:** Canvas | **Controls:** Tap/Space/Click (flap) | **Category:** Arcade

**Mechanics:**
- Bird with gravity, tap to flap upward
- Pipes scroll from right at constant speed
- Gap between top and bottom pipes at random Y positions
- Score: +1 per pipe set passed
- Game over on pipe/wall collision

**Responsive:**
- Canvas 400×600 base (portrait orientation). Scales to fit.
- On mobile: full-viewport tap zone. On desktop: Space or click.

**Sound:** `flapWing()` (light sweep), `flapScore()` (chime), `flapDie()` (crash)

**Music:** Cheerful bouncy loop

---

### Game 8: Space Shooter 🚀
**Type:** Canvas | **Controls:** Arrow/WASD (move) + Space/Click (shoot) | **Category:** Arcade

**Mechanics:**
- Player ship at bottom, moves X/Y within bounds
- Enemies spawn at top in waves (3 difficulty tiers)
- Player auto-fires or fires on tap (mobile) / spacebar (desktop)
- Enemies move down and shoot back at higher levels
- Score: +10 per enemy destroyed
- Lives: 3. Power-up drops (rapid fire, shield) every 500 points

**Responsive:**
- Canvas 480×700 base (portrait). On mobile: virtual joystick (drag to move ship), auto-fire.
- On desktop: keyboard movement + space to shoot.

**Sound:** `shootLaser()`, `explosion()`, `powerUp()`, `playerHit()`, `gameOver()`

**Music:** Driving synthwave loop

---

### Game 9: Whack-a-Mole 🔨
**Type:** DOM | **Controls:** Click/Tap (whack) | **Category:** Reflex

**Mechanics:**
- 3×3 grid of holes (9 holes). Moles pop up randomly.
- Game duration: 30 seconds. Score: +10 per mole whacked, −5 for missing (clicking empty hole).
- Moles stay visible for 0.8s–1.5s (decreases over time).
- Golden mole appears rarely (+50 points).

**Responsive:**
- DOM grid sized with `clamp(60px, 15vw, 120px)` per cell. Touch targets large.
- Works equally on mobile and desktop with tap/click.

**Sound:** `whackHit()`, `whackMiss()`, `goldenMole()` (special chime), `whackEnd()` (buzzer)

**Music:** Playful carnival loop

---

## Phase 2 — Puzzle & Logic (Games 10–14)

### Game 10: Tower Stack 🏗️
**Type:** Canvas | **Controls:** Tap/Click (drop block) | **Category:** Arcade

**Mechanics:**
- Block swings left-to-right above a stack
- Player taps to drop the block
- Overhang portion gets sliced off; remaining block stacks
- Stack grows narrower with bad drops
- Score: +1 per block placed. Bonus for perfect alignment.
- Game over when a block misses entirely.

**Responsive:**
- Canvas 360×500 base. Full touch zone. Works identically mobile/desktop.

**Sound:** `stackPlace()` (thud), `stackPerfect()` (chime), `stackSlice()` (swoosh), `stackFall()` (crash)

**Music:** Tense-building rhythmic loop

---

### Game 11: 2048 🔢
**Type:** DOM | **Controls:** Arrow keys / Swipe | **Category:** Puzzle

**Mechanics:**
- 4×4 grid. Tiles slide in chosen direction, merging equal values.
- New tile (2 or 4) spawns each move.
- Score: sum of all merged tile values (e.g., merging two 8s adds 16).
- Win: reach tile 2048. Game over: no valid moves.
- After reaching 2048, player can continue for higher score.

**Responsive:**
- Grid cells sized via CSS Grid with `clamp(60px, 18vw, 100px)`.
- Swipe detection via touch events + arrow keys on desktop.
- Tile colors: 2=#eee, 4=#ede0c8, 8=#f2b179, 16=#f59563, ... 2048=#edc22e.

**Sound:** `slideShift()` (soft slide), `tileMerge()` (ascending chime for each power of 2), `tileSpawn()` (pop)

**Music:** Calm ambient loop

---

### Game 12: Minesweeper 💣
**Type:** DOM | **Controls:** Left-click (reveal), Right-click/Long-press (flag) | **Category:** Puzzle

**Mechanics:**
- 9×9 grid, 10 mines (beginner). Medium (16×16, 40 mines) selectable via difficulty button.
- Click cell: reveal number (adjacent mine count). If mine → game over.
- Flag cells to mark suspected mines.
- Reveal all safe cells = win.
- Score: based on time to complete (faster = higher).

**Responsive:**
- Grid cells `clamp(28px, 7vw, 40px)`. Long-press for flag on mobile.
- Difficulty toggle button in-game header.

**Sound:** `sweepReveal()` (soft click), `sweepFlag()` (toggle sound), `sweepExplode()` (boom), `sweepWin()` (fanfare)

**Music:** Suspenseful low loop

---

### Game 13: Sudoku 🧩
**Type:** DOM | **Controls:** Click cell + number pad | **Category:** Puzzle

**Mechanics:**
- Standard 9×9 Sudoku grid with 3×3 subgrids
- Puzzle generator: start with solved grid (backtracking), then remove cells to reach difficulty level
- Three difficulties: Easy (35 given), Medium (28 given), Hard (22 given)
- Player clicks a cell, then taps a number button (1–9) or uses keyboard
- Invalid entries flash red; game highlights conflicts
- Score: based on time to complete + difficulty multiplier

**Responsive:**
- Grid cells `clamp(30px, 8vw, 50px)`. Number pad below grid on mobile.
- Selected cell highlighted. Subgrid borders bold.

**Sound:** `sudokuPlace()` (click), `sudokuError()` (buzz), `sudokuHint()` (reveal), `sudokuWin()` (ascending chord)

**Music:** Focus-enhancing calm loop

---

### Game 14: Simon Says 🎵
**Type:** DOM | **Controls:** Click/Tap colored panels | **Category:** Memory

**Mechanics:**
- 4 colored panels (red, blue, green, yellow) in a 2×2 layout
- Game plays a sequence (starts with 1 step, adds 1 per round)
- Player must repeat the sequence by clicking panels in order
- Each panel has a unique tone (C, E, G, C2)
- Wrong click or wrong order → game over
- Score: number of rounds completed

**Responsive:**
- Panels sized to fill viewport with `clamp(100px, 45vw, 200px)`.
- 2×2 grid on all devices. Touch-friendly large targets.

**Sound:** `simonTone(n)` (panel-specific frequencies: 262, 330, 392, 523 Hz), `simonError()` (descending buzz), `simonRound()` (success chime)

**Music:** None (game itself is audio-based)

---

## Phase 3 — Strategy & Skill (Games 15–17)

### Game 15: Connect Four 🔴🟡
**Type:** DOM | **Controls:** Click column / Tap column | **Category:** Strategy

**Mechanics:**
- Standard 7×6 grid (7 columns, 6 rows)
- Player (red) vs AI (yellow), alternating turns
- Click a column to drop a token to the lowest empty slot
- Win: 4 in a row horizontally, vertically, or diagonally
- Score: +100 per win, +50 per draw

**AI:** Minimax with alpha-beta pruning, depth 6. First move randomized for variety.

**Responsive:**
- Board fills viewport width (max 500px). Columns are 1/7 width each.
- Token drop animation: CSS translateY from top to slot position.
- Arrows above columns indicate click target on mobile.

**Sound:** `connectDrop()` (thud), `connectWin()` (ascending 4-note), `connectDraw()` (neutral chord)

**Music:** Thoughtful strategic loop

---

### Game 16: Typing Racer ⌨️
**Type:** Canvas + DOM input | **Controls:** Physical keyboard (desktop) / On-screen keyboard (mobile) | **Category:** Reflex

**Mechanics:**
- Words fall from top of screen at increasing speed
- Player types the word and presses Enter/Space to destroy it
- Word reaches bottom → lose a life (3 lives)
- Score: +length of word × 10 per word typed correctly
- Speed increases every 10 words cleared
- Word list: common English words (200+ word dictionary)

**Responsive:**
- On mobile: show a compact on-screen keyboard overlay. Words are shorter (3–5 letters).
- On desktop: full physical keyboard support.
- Canvas adapts to viewport width.

**Sound:** `typeKey()` (click), `typeWord()` (swoosh clear), `typeMiss()` (buzz), `typeGameOver()`

**Music:** Fast-paced typing beat

---

### Game 17: Reaction Tap ⚡
**Type:** DOM | **Controls:** Tap/Click | **Category:** Reflex

**Mechanics:**
- Screen shows "Wait..." in red. After random delay (1–5s), turns green with "TAP!"
- Player must tap as fast as possible
- Measures reaction time in milliseconds
- 5 rounds. Average time = score (lower is better → inverted for high score)
- Early tap (during red) = penalty round (+500ms)
- Best round highlighted

**Score formula:** `score = Math.round(10000 / avgReactionTime)` — faster reaction = higher score (300ms → 33, 200ms → 50, 150ms → 67)

**Responsive:**
- Full-screen tap zone. Works perfectly on all devices.
- Large text: `clamp(1.5rem, 6vw, 3rem)`.

**Sound:** `reactionGo()` (ding), `reactionTap()` (click), `reactionEarly()` (buzz), `reactionResult()` (summary chime)

**Music:** Ticking countdown loop

---

## Phase 4 — Advanced (Games 18–20)

### Game 18: Match-3 Gems 💎
**Type:** DOM (CSS Grid) | **Controls:** Click two adjacent gems to swap | **Category:** Puzzle

**Mechanics:**
- 8×8 grid of colored gems (6 gem types: 🔴🟠🟡🟢🔵🟣)
- Click gem 1, then click adjacent gem 2 to swap
- If swap creates 3+ in a row/column → gems vanish, score +10 per gem
- Gems fall down to fill gaps; new gems spawn at top
- Chain reactions score bonus multipliers (×2, ×3, etc.)
- Score target: reach 1000 points to win (or play endless)
- No valid moves → board reshuffles

**Responsive:**
- Grid cells `clamp(32px, 10vw, 55px)`. Touch-friendly.
- Swap animation: CSS transition on transform.

**Sound:** `matchSelect()` (click), `matchSwap()` (swoosh), `matchClear()` (pop x N), `matchChain()` (ascending chain), `matchWin()` (fanfare)

**Music:** Happy melodic loop

---

### Game 19: Aim Trainer 🎯
**Type:** Canvas | **Controls:** Click/Tap targets | **Category:** Reflex

**Mechanics:**
- Targets (circles) appear randomly on screen, shrinking over 1.5s before disappearing
- Player clicks/taps targets to score points
- Score: +10–50 based on target size at click (smaller = more points)
- 30-second timed round. Missed targets subtract nothing.
- Accuracy percentage shown at end.
- Progressive difficulty: targets spawn faster and shrink faster.

**Responsive:**
- Canvas fills viewport. Targets sized `clamp(30px, 8vw, 70px)`.
- Works identically with mouse or touch.

**Sound:** `aimHit()` (pop at varying pitch based on score), `aimMiss()` (soft thud), `aimEnd()` (summary)

**Music:** Upbeat training loop

---

### Game 20: Endless Quiz ❓
**Type:** DOM | **Controls:** Click answer buttons | **Category:** Reflex / Trivia

**Mechanics:**
- Question displayed at top, 4 answer buttons below
- 10-second timer per question (decreases at higher difficulty)
- Correct answer: +100 (+ time bonus). Wrong: −25
- 15 questions per round
- Question bank: 100+ general knowledge questions (stored as JSON array)
- Categories: Science, Geography, History, Entertainment, Sports
- Final score = total points. High score tracked.

**Responsive:**
- Answer buttons stack vertically on mobile, 2×2 grid on desktop.
- Font sizes responsive. Buttons ≥ 44px tall.

**Sound:** `quizCorrect()` (ding), `quizWrong()` (buzz), `quizTimer()` (tick in last 3s), `quizEnd()` (results fanfare)

**Music:** Game-show style loop

---

## Responsive Design Implementation Per Game

| Game | Mobile Control Strategy | Canvas/Grid Sizing |
|------|------------------------|---------------------|
| Breakout | Touch-drag paddle + virtual arrow buttons | 600×400 base, CSS `max-width: 100%` |
| Flappy Bird | Full-viewport tap zone | 400×600 portrait canvas, CSS scaled |
| Space Shooter | Virtual joystick (drag) + auto-fire | 480×700 portrait canvas |
| Whack-a-Mole | 3×3 tap grid, large cells | `clamp(60px, 15vw, 120px)` cells |
| Tower Stack | Full tap zone | 360×500 canvas |
| 2048 | Swipe OR arrow keys | `clamp(60px, 18vw, 100px)` cells |
| Minesweeper | Long-press = flag | `clamp(28px, 7vw, 40px)` cells |
| Sudoku | Tap cell + number pad below | `clamp(30px, 8vw, 50px)` cells |
| Simon Says | 2×2 large tap panels | `clamp(100px, 45vw, 200px)` panels |
| Connect Four | Tap column (arrows above) | `clamp(35px, 12vw, 60px)` cells |
| Typing Racer | On-screen keyboard overlay | Canvas, `max-width: 100%` |
| Reaction Tap | Full-screen tap zone | N/A (text-based) |
| Match-3 Gems | Tap gem 1 → tap gem 2 | `clamp(32px, 10vw, 55px)` cells |
| Aim Trainer | Tap targets | Canvas fills viewport |
| Endless Quiz | Stacked tap buttons | `clamp(44px, 10vh, 60px)` buttons |

---

## Shared Infrastructure Updates

### Hub Menu Redesign (`showMenu()`)
- Group games by category with section headers
- Filter tabs: All | Arcade | Puzzle | Strategy | Memory & Reflex
- Search bar to find games by name
- 3D card grid with 4 columns on desktop, 1–2 on mobile

### Nav Bar Updates (`NavBar`)
- Add category label next to game title during gameplay
- Mute button already exists

### Sound Manager Updates (`SoundManager`)
- Add 15 new game-specific sound effect methods
- Add 15 new background music loops (procedural patterns)
- Add category-level volume presets (arcade games louder, puzzle games softer)

### Event Bus
- New event: `hub:filter` — emitted when category filter changes
- New event: `hub:search` — emitted when search query changes

### Storage Manager
- Already handles arbitrary game IDs via `saveScore(gameId, score)` — no changes needed
- Defaults extended to include all 20 game IDs

---

## Implementation Order

### Phase 1 — Arcade Classics (Week 1)
- [ ] Game 6: Breakout — mouse/touch paddle, bricks, lives, 3 tiers
- [ ] Game 7: Flappy Bird — gravity, pipes, tap-to-flap
- [ ] Game 8: Space Shooter — ship movement, enemy waves, power-ups
- [ ] Game 9: Whack-a-Mole — 3×3 grid, 30s timer, golden mole

### Phase 2 — Puzzle & Logic (Week 2)
- [ ] Game 10: Tower Stack — swinging block, precision drops
- [ ] Game 11: 2048 — swipe/arrow merge, tile colors, score
- [ ] Game 12: Minesweeper — reveal, flag, difficulty levels
- [ ] Game 13: Sudoku — generator, number pad, 3 difficulties
- [ ] Game 14: Simon Says — 4-color sequence, audio tones

### Phase 3 — Strategy & Skill (Week 3)
- [ ] Game 15: Connect Four — minimax AI, drop animation
- [ ] Game 16: Typing Racer — falling words, keyboard input
- [ ] Game 17: Reaction Tap — delay-based reflex test, 5 rounds

### Phase 4 — Advanced (Week 4)
- [ ] Game 18: Match-3 Gems — swap, clear, chain reactions, gravity
- [ ] Game 19: Aim Trainer — shrinking targets, 30s timed
- [ ] Game 20: Endless Quiz — question bank, timer, 4 choices

### Phase 5 — Hub & Polish (Week 4–5)
- [ ] Category-based hub with filter tabs and search
- [ ] Responsive QA pass on all 20 games
- [ ] Sound mix balancing across games
- [ ] Performance audit (RAF cleanup, memory leaks)
- [ ] Final `node --check` validation on all JS files

---

## File Structure (after expansion)

```
Web-Mini-Games/
├── index.html
├── README.md
├── implementation_plan.md
├── task.md
├── css/
│   ├── reset.css
│   ├── style.css
│   └── games.css
├── js/
│   ├── app.js              # GameHub (updated hub with categories + search)
│   ├── eventBus.js
│   ├── router.js
│   ├── storage.js           # Extended defaults for 20 games
│   ├── navBar.js
│   ├── sound.js             # Extended with 15 new game sounds + music
│   └── games/
│       ├── snake.js         # 1
│       ├── memory.js        # 2
│       ├── pong.js          # 3
│       ├── tictactoe.js     # 4
│       ├── runner.js        # 5
│       ├── breakout.js      # 6  ← NEW
│       ├── flappybird.js    # 7  ← NEW
│       ├── spaceshooter.js  # 8  ← NEW
│       ├── whackamole.js    # 9  ← NEW
│       ├── towerstack.js    # 10 ← NEW
│       ├── game2048.js      # 11 ← NEW
│       ├── minesweeper.js   # 12 ← NEW
│       ├── sudoku.js        # 13 ← NEW
│       ├── simonsays.js     # 14 ← NEW
│       ├── connectfour.js   # 15 ← NEW
│       ├── typingracer.js   # 16 ← NEW
│       ├── reactiontap.js   # 17 ← NEW
│       ├── match3.js        # 18 ← NEW
│       ├── aimtrainer.js    # 19 ← NEW
│       └── endlessquiz.js   # 20 ← NEW
└── assets/
    └── thumbnails/
```
