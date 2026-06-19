# Web Mini-Games Portal — 3D Enhancement Implementation Plan

## Objective
Transform all 5 games and the hub from flat 2D visuals into an immersive 3D experience with proper depth, textures, gradients, shadows, particles, and animations — using pure CSS3 3D transforms and Canvas API gradients/shadows. Zero dependencies.

---

## Phase 1 — Fix Critical Bugs in Memory Game

### 1.1 Memory Card Flip — Broken 3D Animation
**Problem:** Cards use `rotateY(180deg)` with no `perspective`, `transform-style: preserve-3d`, or `backface-visibility: hidden`. Text appears reversed mid-flip and cards don't have a hidden back face.

**Step-by-step fix:**
1. Add `perspective: 1000px` to `.memory-grid` in `css/games.css`
2. Rewrite `.memory-card` to use `transform-style: preserve-3d`, remove `transition: transform` (move to inner), add `position: relative`
3. Add `.memory-card-inner` child element with `transition: transform 0.5s`, `transform-style: preserve-3d`, `width/height: 100%`
4. Add `.memory-card-front` and `.memory-card-back` children to `.memory-card-inner`, both with `backface-visibility: hidden`, `position: absolute`, `inset: 0`, `border-radius: inherit`
5. `.memory-card-back` — dark card pattern with CSS gradient cross-hatch texture, visible by default
6. `.memory-card-front` — shows the emoji, `transform: rotateY(180deg)`, hidden by default
7. `.memory-card.flipped .memory-card-inner` → `transform: rotateY(180deg)` triggers the flip
8. Update `buildGrid()` in `memory.js` to create the card structure: `div.memory-card > div.memory-card-inner > (div.memory-card-back + div.memory-card-front)`
9. Update `flipCard()` to set `textContent` on the front face only, and toggle the `flipped` class on the outer `.memory-card`

### 1.2 Memory Scoring — Inverted High Score
**Problem:** Score = number of moves. Fewer moves = better play. But `saveScore` compares with `>` so a worse player (more moves) gets the high score.

**Step-by-step fix:**
1. Change the score formula: `qualityScore = Math.max(0, Math.round(100 - ((moves - TOTAL_PAIRS) / TOTAL_PAIRS) * 100))` → 100 for perfect (8 moves), decays to 0 at 16+ moves
2. Keep displaying `Moves: X` to the player for transparency
3. Emit the quality score via `eventBus.emit('score:update', ...)` and `game:over`
4. Update `getScore()` to return the quality score

---

## Phase 2 — Canvas Game 3D Enhancements

### 2.1 Snake — 3D Pill Segments + Grid + Particles

**Step-by-step:**
1. **Gradient snake segments:** Replace solid `#2ecc71` fills with radial gradients (lighter center, darker edge) for a 3D pill effect. Each segment gets a subtle highlight.
2. **Segment shadow:** Draw a semi-transparent dark circle offset below each segment for a drop shadow on the grid.
3. **Grid background:** Replace flat `#111` with a subtle grid pattern — dark background with slightly lighter grid lines, adding a faint glow line at intersections.
4. **3D Food:** Replace solid red circle with a radial gradient (bright red center to darker edge) + a white highlight dot for specular shine. Add a subtle pulse animation by varying the food's radius slightly each frame based on `Date.now()`.
5. **Eat particles:** On food collision, spawn 8-12 small particles at food position that spread outward and fade (stored in a `particles[]` array, updated/drawn each tick for ~300ms).
6. **Head highlight:** The snake's head segment gets an additional white crescent highlight to distinguish it.
7. **Wall border:** Add a 2px glowing border around the entire grid (inset box-shadow via canvas drawing).

### 2.2 Pong — 3D Court + Gradients + Glow Trails

**Step-by-step:**
1. **3D Paddles:** Draw paddles with a linear gradient (horizontal for the player, going from dark to lighter to dark) creating a cylindrical/bevel effect. Add a subtle inner highlight line.
2. **3D Ball:** Draw the ball with a radial gradient (white center → gray edge). Add a motion trail — store last 6 ball positions and draw progressively more transparent circles behind the ball.
3. **Glow on paddle hit:** When ball collides with a paddle, spawn 5-10 small particle sparks emanating from the impact point, lasting ~200ms.
4. **Court lines:** Replace the dashed center line with a glowing dashed line using `ctx.shadowBlur` on the stroke. Add horizontal court line gradations (subtle light strips at top and bottom).
5. **Score pop:** When a point is scored, briefly flash the score display with a scale animation (CSS class toggle).
6. **Net/divider 3D effect:** Draw a subtle gradient shadow along the center line to create depth illusion.

### 2.3 Endless Runner — Parallax + Shading + Particles

**Step-by-step:**
1. **Parallax background:** Draw 3 layers — far mountains (slowest, darkest silhouette), mid hills (medium speed, medium darkness), near ground details. Each layer scrolls at `speed * layerFactor` where far=0.2, mid=0.5, near=1.0.
2. **Player 3D shading:** Replace flat green rectangle with a linear gradient (top lighter, bottom darker). Add a face detail — two small white squares for "eyes". Change eye position when jumping.
3. **Player shadow:** Draw a semi-transparent dark ellipse on the ground directly below the player that scales smaller as the player jumps higher.
4. **Obstacle gradients:** Draw obstacles with linear gradient (left edge lighter, right edge darker) + a top-edge highlight for 3D box effect.
5. **Dust particles on landing:** When player lands (vy goes from negative to 0, y hits ground), spawn 4-6 small dust puffs at player's feet that rise and fade.
6. **Speed lines:** When speed exceeds `BASE_SPEED * 1.3`, draw random horizontal lines in the upper portion of the canvas that streak from right to left (stored and aged like particles).
7. **Ground texture:** Instead of a solid brown strip, draw a repeating pattern of small darker dots/lines on the ground to simulate dirt/gravel texture.
8. **Sky gradient:** Background transitions from dark blue at the top to lighter blue/teal at the horizon, drawn as a vertical gradient.

---

## Phase 3 — DOM Game 3D Enhancements

### 3.1 Tic-Tac-Toe — 3D Board + Animated Moves

**Step-by-step:**
1. **3D Board:** Add `perspective: 600px` to `.tictactoe-grid` parent. Apply a subtle `rotateX(5deg)` to the grid for a slight 3D tilt, as if looking down at a table.
2. **Board shadow:** Add a large `box-shadow` below the grid to create the illusion of floating above the background.
3. **Cell depth:** Each `.tictactoe-cell` gets an inset shadow for a recessed tile effect. On hover, the cell "lifts" with `transform: translateY(-2px)` and a brighter shadow.
4. **X/O placement animation:** When a cell is claimed, add a CSS `@keyframes` pop-in animation (`scale(0) → scale(1.2) → scale(1)` with 0.3s duration). Apply the `taken` class after a short delay so the animation plays.
5. **Winning line glow:** `.win-cell` cells get a pulsing glow animation (`@keyframes winPulse` — box-shadow oscillates between green and bright green).
6. **Draw result:** Add a subtle gray overlay on all cells for a draw.
7. **Score tracker styling:** Style the score display as a 3D plaque with gradient background and shadow.

### 3.2 Memory Match — Card Enhancements (extends Phase 1 fix)

**Step-by-step:**
1. **Card back texture:** `.memory-card-back` gets a CSS-generated pattern using repeating linear gradients (diamond/diagonal cross pattern) in two shades of the theme color, simulating a textured card back.
2. **Card front depth:** `.memory-card-front` gets a subtle radial gradient background and an inset shadow for a recessed display area where the emoji sits.
3. **Match celebration:** When cards match, apply a brief `@keyframes matchPop` animation (`scale(1) → scale(1.15) → scale(1)` with a green glow).
4. **Win confetti:** On game win, spawn 30-40 DOM-based confetti particles (absolute-positioned colored squares) that animate falling/rotating across the viewport. Clean up after 3 seconds.
5. **Hover lift:** Non-flipped, non-matched cards lift slightly on hover with `translateY(-3px)` and an enhanced shadow.

---

## Phase 4 — Hub 3D Enhancement

### 4.1 Hub Menu — 3D Cards + Animated Background

**Step-by-step:**
1. **Particle/starfield background:** Add a `<canvas id="bg-canvas">` behind the viewport (positioned fixed, z-index behind content). Draw 80-100 slowly drifting stars/particles with varying opacity and speed. Update via `requestAnimationFrame`.
2. **3D Card tilt:** `.game-card` gets `perspective: 800px`. On `mousemove`, calculate rotation based on mouse position relative to card center: `rotateX(±5deg)` and `rotateY(±5deg)`. Use `transition: transform 0.1s` for smooth following, reset on mouseleave.
3. **Card shine:** Add a `.game-card::after` pseudo-element with a diagonal linear gradient (transparent → white 30% → transparent) that moves across the card on hover, simulating a gloss reflection.
4. **Icon 3D effect:** The emoji icon in the thumbnail gets `text-shadow` with multiple layered offsets for a 3D extrusion effect. On card hover, the icon scales up slightly.
5. **Title animation:** The hub title "Mini Game Portal" gets a subtle CSS `@keyframes` floating animation (gentle `translateY(-3px)` oscillation).
6. **High-score badge glow:** When a game has a high score > 0, the badge gets a subtle pulsing gold glow animation.

---

## Phase 5 — Global Polish

### 5.1 Shared Effects
1. **Nav bar depth:** Add `box-shadow` layers to the nav for a floating 3D effect.
2. **Game-over overlay:** Add `perspective` and slight `rotateX` to the overlay card for 3D pop. Add entrance animation (`@keyframes overlayIn` — scale+fade).
3. **Button 3D press:** All buttons get a `translateY(1px)` and reduced shadow on `:active` for a 3D press effect.
4. **Page transition:** Add a brief fade transition when navigating between hub and games (opacity 0→1 on viewport content).

### 5.2 Responsive Adjustments
1. Ensure all 3D transforms degrade gracefully on mobile (reduce perspective values, disable parallax on small screens).
2. Confetti particles limited to 15 on mobile.
3. Canvas particle counts halved on viewport < 480px.

---

## Implementation Order
1. Phase 1: Fix Memory Game bugs (critical)
2. Phase 2: Snake 3D (canvas gradient baseline)
3. Phase 2: Pong 3D
4. Phase 2: Runner 3D (most complex canvas work)
5. Phase 3: TicTacToe 3D
6. Phase 3: Memory 3D enhancements (after flip fix)
7. Phase 4: Hub 3D
8. Phase 5: Global polish
9. Validation: `node --check` on all JS files

---

## Files Changed
| File | Changes |
|------|---------|
| `css/games.css` | Perspective, 3D transforms, new animations, memory card rework, tictactoe 3D |
| `css/style.css` | Hub card tilt, reflections, badge glow, title animation |
| `js/games/memory.js` | New card structure, flip logic, scoring formula, confetti |
| `js/games/snake.js` | Gradient drawing, particles, grid effect, food glow |
| `js/games/pong.js` | Paddle/ball gradients, trail, particles, court 3D |
| `js/games/runner.js` | Parallax layers, player shading, particles, speed lines, sky gradient |
| `js/games/tictactoe.js` | Placement animation delay, score plaque styling |
| `js/app.js` | Background canvas, card tilt listeners, transition effects |
