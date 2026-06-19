# Web Mini-Games Portal — Task Tracker (20 Games)

---

## Pre-Existing (Games 1–5) ✅

- [x] **Phase 0 — Setup**: index.html, CSS reset/style/games, directory structure
- [x] **Phase 1 — Core**: eventBus, storage, router, navBar, sound.js
- [x] **Phase 2 — Hub**: game registry, menu grid, high-score badges, routing
- [x] **Phase 3 — Games 1–5**: Snake, Memory Match, Pong, Tic-Tac-Toe, Endless Runner
- [x] **Phase 4 — Integration**: loadGame/unloadGame, event wiring, game-over overlay
- [x] **Phase 5 — 3D Polish**: gradients, shadows, particles, parallax, starfield, card tilt, confetti
- [x] **Phase 6 — Sound**: procedural Web Audio effects + background music per game, mute toggle

---

## Phase 1 — Arcade Classics (Games 6–9) ⬜

### Game 6: Breakout 🧱
- [ ] `js/games/breakout.js` — canvas 600×400, paddle mouse/touch, 80 bricks, 3 tiers
- [ ] CSS: `.breakout-grid` styles if needed
- [ ] Bricks: 8 rows × 10 cols, colors green/yellow/red
- [ ] Ball physics: launch on click, bounce off paddle (angle based on hit position)
- [ ] Lives: 3, ball reset on miss
- [ ] Score: 10/20/30 per tier, emit `score:update` + `game:over`
- [ ] Responsive: virtual arrow buttons on mobile, touch-drag paddle
- [ ] Sound: `breakoutHit()`, `breakoutPaddle()`, `breakoutWall()`, `breakoutLose()`, `breakoutWin()`
- [ ] Music: `breakout` loop pattern
- [ ] GameInterface: init/start/pause/resume/destroy/getScore
- [ ] Registry entry in app.js

### Game 7: Flappy Bird 🐤
- [ ] `js/games/flappybird.js` — canvas 400×600 portrait, gravity, pipe obstacles
- [ ] Bird: gravity (980px/s²), flap velocity (-350px/s)
- [ ] Pipes: 70px wide, gap 150px, spawn every 2s, scroll at 150px/s
- [ ] Score: +1 per pipe cleared, emit `score:update` + `game:over`
- [ ] Responsive: full tap zone on mobile, Space/click on desktop
- [ ] Sound: `flapWing()`, `flapScore()`, `flapDie()`
- [ ] Music: `flappybird` loop
- [ ] GameInterface

### Game 8: Space Shooter 🚀
- [ ] `js/games/spaceshooter.js` — canvas 480×700 portrait, ship movement, enemies
- [ ] Player ship: moves X/Y, shoots bullets upward
- [ ] Enemies: 3 types (basic, fast, tank), spawn in waves
- [ ] Power-ups: rapid fire, shield (drop from enemies)
- [ ] Lives: 3, invincibility frames after hit
- [ ] Score: 10/25/50 per enemy type, emit events
- [ ] Responsive: virtual joystick on mobile, keyboard on desktop
- [ ] Sound: `shootLaser()`, `explosion()`, `powerUp()`, `playerHit()`, `shooterDie()`
- [ ] Music: `spaceshooter` synthwave loop
- [ ] GameInterface

### Game 9: Whack-a-Mole 🔨
- [ ] `js/games/whackamole.js` — DOM 3×3 grid, 30s timer
- [ ] Grid: 9 holes with mole sprites (emoji: 🐹)
- [ ] Moles appear 0.8–1.5s, decreasing over time
- [ ] Golden mole: rare, +50 points
- [ ] Penalty: −5 for clicking empty hole
- [ ] Score display: in-game + nav bar
- [ ] Responsive: `clamp(60px, 15vw, 120px)` cells
- [ ] Sound: `whackHit()`, `whackMiss()`, `whackGolden()`, `whackEnd()`
- [ ] Music: `whackamole` carnival loop
- [ ] GameInterface

---

## Phase 2 — Puzzle & Logic (Games 10–14) ⬜

### Game 10: Tower Stack 🏗️
- [ ] `js/games/towerstack.js` — canvas 360×500, swinging block
- [ ] Block swings side to side (sin wave on x-position)
- [ ] Tap to drop block onto stack
- [ ] Overhang: sliced off, stack narrows
- [ ] Perfect alignment: bonus points + stack resets to full width
- [ ] Game over: block misses stack entirely
- [ ] Score: +1 per block, +5 perfect, emit events
- [ ] Responsive: full canvas tap zone
- [ ] Sound: `stackPlace()`, `stackPerfect()`, `stackSlice()`, `stackFall()`
- [ ] Music: `towerstack` tense rhythmic loop
- [ ] GameInterface

### Game 11: 2048 🔢
- [ ] `js/games/game2048.js` — DOM 4×4 grid, swipe + arrow keys
- [ ] Grid logic: slide, merge equal tiles, spawn new 2 or 4
- [ ] Tile colors: 2=#eee → 2048=#edc22e (color map object)
- [ ] Win condition: reach 2048 tile, can continue
- [ ] Game over: no valid moves in any direction
- [ ] Score: sum of merged values, emit events
- [ ] Responsive: `clamp(60px, 18vw, 100px)` cells, swipe + keyboard
- [ ] CSS: tile transitions (transform + opacity on merge)
- [ ] Sound: `slideShift()`, `tileMerge(n)` (ascending per power), `tileSpawn()`
- [ ] Music: `game2048` calm ambient loop
- [ ] GameInterface

### Game 12: Minesweeper 💣
- [ ] `js/games/minesweeper.js` — DOM grid, left-click reveal, right-click flag
- [ ] 9×9 grid, 10 mines (beginner). Difficulty: 9×9/10, 16×16/40
- [ ] Cell reveal: flood-fill if adjacent count = 0
- [ ] Mine hit: game over, reveal all mines
- [ ] Flag: toggle flag on right-click or long-press (mobile)
- [ ] Score: based on completion time (faster = higher)
- [ ] Responsive: `clamp(28px, 7vw, 40px)` cells, long-press flag
- [ ] Sound: `sweepReveal()`, `sweepFlag()`, `sweepBoom()`, `sweepWin()`
- [ ] Music: `minesweeper` suspense loop
- [ ] GameInterface

### Game 13: Sudoku 🧩
- [ ] `js/games/sudoku.js` — DOM 9×9 grid + number pad
- [ ] Puzzle generator: backtracking solver to create solved grid, remove cells
- [ ] Difficulties: Easy (35 given), Medium (28), Hard (22)
- [ ] Cell selection + number input (click pad or keyboard 1–9)
- [ ] Conflict detection: highlight invalid entries in red
- [ ] Score: time-based + difficulty multiplier
- [ ] Responsive: `clamp(30px, 8vw, 50px)` cells, number pad below
- [ ] Sound: `sudokuPlace()`, `sudokuError()`, `sudokuWin()`
- [ ] Music: `sudoku` focus loop
- [ ] GameInterface

### Game 14: Simon Says 🎵
- [ ] `js/games/simonsays.js` — DOM 2×2 colored panels
- [ ] 4 panels: red (C=262Hz), blue (E=330Hz), green (G=392Hz), yellow (C2=523Hz)
- [ ] Sequence: start 1 step, +1 per round
- [ ] Computer playback: highlight + play tone per step (500ms gap)
- [ ] Player input: click panels in correct order
- [ ] Game over: wrong panel or wrong order
- [ ] Score: rounds completed (emit as score × 10)
- [ ] Responsive: `clamp(100px, 45vw, 200px)` panels
- [ ] Sound: `simonTone(n)`, `simonError()`, `simonRound()`
- [ ] Music: none (audio is game mechanic)
- [ ] GameInterface

---

## Phase 3 — Strategy & Skill (Games 15–17) ⬜

### Game 15: Connect Four 🔴🟡
- [ ] `js/games/connectfour.js` — DOM 7×6 grid, player vs AI
- [ ] 7 columns, 6 rows. Click column to drop token.
- [ ] Win detection: 4 in a row (horizontal, vertical, diagonal)
- [ ] AI: minimax with alpha-beta pruning, depth 6
- [ ] Drop animation: CSS translateY from top
- [ ] Score: +100 win, +50 draw, emit events
- [ ] Responsive: `clamp(35px, 12vw, 60px)` cells, column arrows
- [ ] Sound: `connectDrop()`, `connectWin()`, `connectDraw()`
- [ ] Music: `connectfour` strategic loop
- [ ] GameInterface

### Game 16: Typing Racer ⌨️
- [ ] `js/games/typingracer.js` — canvas + DOM input
- [ ] Words fall from top at increasing speed
- [ ] Player types word + Enter/Space to clear it
- [ ] Word reaches bottom → lose a life (3 lives)
- [ ] Word bank: 200+ common words array
- [ ] Score: word.length × 10, speed increases every 10 words
- [ ] Responsive: on-screen keyboard overlay on mobile, physical keyboard on desktop
- [ ] Sound: `typeKey()`, `typeWord()`, `typeMiss()`, `typeGameOver()`
- [ ] Music: `typingracer` fast beat loop
- [ ] GameInterface

### Game 17: Reaction Tap ⚡
- [ ] `js/games/reactiontap.js` — DOM, full-screen tap zone
- [ ] Red "Wait..." screen → random delay (1–5s) → Green "TAP!"
- [ ] Measure time from green to tap in ms
- [ ] 5 rounds total. Early tap = +500ms penalty.
- [ ] Score formula: `Math.round(10000 / avgTime)`
- [ ] Best round highlighted at end
- [ ] Responsive: full-viewport tap zone, large text
- [ ] Sound: `reactionGo()`, `reactionTap()`, `reactionEarly()`, `reactionResult()`
- [ ] Music: `reactiontap` countdown loop
- [ ] GameInterface

---

## Phase 4 — Advanced (Games 18–20) ⬜

### Game 18: Match-3 Gems 💎
- [ ] `js/games/match3.js` — DOM 8×8 grid, swap adjacent gems
- [ ] 6 gem types (emojis: 🔴🟠🟡🟢🔵🟣 or colored circles)
- [ ] Click gem 1 → click adjacent gem 2 → swap
- [ ] Check for 3+ matches in rows/columns
- [ ] Clear matches, gems fall down, new gems spawn
- [ ] Chain reactions: ×2, ×3, ×4 multiplier
- [ ] No valid moves → reshuffle
- [ ] Score: +10 per gem, chain multiplier, emit events
- [ ] Responsive: `clamp(32px, 10vw, 55px)` cells
- [ ] Sound: `matchSelect()`, `matchSwap()`, `matchClear()`, `matchChain()`, `matchWin()`
- [ ] Music: `match3` happy melodic loop
- [ ] GameInterface

### Game 19: Aim Trainer 🎯
- [ ] `js/games/aimtrainer.js` — canvas, shrinking circular targets
- [ ] Targets appear randomly, shrink over 1.5s, disappear
- [ ] Score: 10–50 based on size at click (smaller = more)
- [ ] 30-second timed round. Accuracy % shown.
- [ ] Progressive: targets spawn faster, shrink faster
- [ ] Responsive: canvas fills viewport, targets `clamp(30px, 8vw, 70px)`
- [ ] Sound: `aimHit()` (variable pitch), `aimMiss()`, `aimEnd()`
- [ ] Music: `aimtrainer` upbeat loop
- [ ] GameInterface

### Game 20: Endless Quiz ❓
- [ ] `js/games/endlessquiz.js` — DOM, question + 4 answer buttons
- [ ] 100+ question bank (JS object array with category, question, answers, correct index)
- [ ] 10-second timer per question (decreases)
- [ ] Time bonus for fast answers: +remaining time × 10
- [ ] Correct: +100 + time bonus. Wrong: −25.
- [ ] 15 questions per round
- [ ] Responsive: stacked buttons on mobile, 2×2 on desktop
- [ ] Sound: `quizCorrect()`, `quizWrong()`, `quizTimer()`, `quizEnd()`
- [ ] Music: `endlessquiz` game-show loop
- [ ] GameInterface

---

## Phase 5 — Hub & Polish ⬜

- [ ] **Category grouping**: Add `category` field to game registry, group on hub with section headers
- [ ] **Filter tabs**: All | Arcade | Puzzle | Strategy | Memory & Reflex — CSS toggle buttons
- [ ] **Search bar**: `<input>` that filters game cards by title/description
- [ ] **Hub grid**: 4 columns desktop → 2 tablet → 1 mobile
- [ ] **Sound system**: Add 15 game-specific sound methods + 15 music loops
- [ ] **Storage defaults**: Extend `DEFAULTS` in storage.js to all 20 game IDs
- [ ] **Nav bar**: Show category label alongside game title
- [ ] **Responsive QA**: Test all 20 games at 320px / 768px / 1440px widths
- [ ] **Performance**: Verify all RAFs, intervals, and event listeners cleaned up in `destroy()`
- [ ] **Game over overlay**: Works for all new games
- [ ] **High scores**: Persist and display for all 20 games
- [ ] **Mute toggle**: Works across all games

---

## Validation

- [ ] All game JS files pass `node --check`
- [ ] No console errors during gameplay
- [ ] `destroy()` properly cleans up all game resources
- [ ] Rapid game switching doesn't leak memory
- [ ] Browser back/forward works with all game hashes
- [ ] All 20 games playable on mobile (touch) and desktop (mouse/keyboard)

---

## Progress Summary

| Phase | Games | Status |
|-------|-------|--------|
| Pre-existing | 1–5 | ✅ Complete |
| Phase 1 — Arcade | 6–9 | ⬜ Not Started |
| Phase 2 — Puzzle | 10–14 | ⬜ Not Started |
| Phase 3 — Strategy/Skill | 15–17 | ⬜ Not Started |
| Phase 4 — Advanced | 18–20 | ⬜ Not Started |
| Phase 5 — Hub & Polish | N/A | ⬜ Not Started |
