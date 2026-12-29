# Comet Runner: Turning Your Footer Into an Arcade

*Guide on how this feature was built*

---

## 0. Has this been done before?

Yes. Side-scrolling dodge games are basically the "Hello World" of browser games.

| Name | Link | What it does | Gap you could fill |
|---|---|---|---|
| Chrome T-Rex Runner (extracted) | [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) (~2.2k stars, last push Jul 2024, BSD-3) | The offline dino game, pulled out of Chromium | Jump-only, pixel art, takes over its own canvas. Yours lives inside an existing animated scene |
| FlappyBird-JavaScript | [CodeExplainedRepo/FlappyBird-JavaScript](https://github.com/CodeExplainedRepo/FlappyBird-JavaScript) (~130 stars) | Flappy Bird clone in canvas | Gravity/tap control. Yours is "click where you want to go", which is gentler |
| spaceTravel | [nirajan128/spaceTravel](https://github.com/nirajan128/spaceTravel) (3 stars) | Spaceship dodges asteroids | Basically the same theme, but a standalone page and not an easter egg |
| Kenny Yip: Chrome Dino in JS | [YouTube, ~36 min](https://www.youtube.com/watch?v=lgck-txzp9o) | Video walkthrough of a dino clone | A good reference for the runner loop, but it starts from scratch |

**Verdict: build it.** You already have 80% of a game engine sitting in `initCometSky()`: a canvas, a delta-time loop, a steerable comet, stars, and a resize handler. Forking a dino clone would mean throwing all of that away.

---

## 1. Summary

When the visitor reaches the footer sky, a small gold pill fades in that says **✦ click to play `P`**. Clicking it (or pressing `P`) freezes the comet on the left side. The sky starts scrolling, and charcoal asteroids drift in from the right. Clicking above or below the comet makes it glide to that height (arrow keys and `W`/`S` work too). It gets faster over time, and you can double-tap `→` (or `D`) to boost, then tap `←` (or `A`) to cruise again. While you play, the pill turns into **restart game**. The score is distance in "light-years", and your personal best lives in `localStorage`. If you hit a rock, you get **"bonk."**, the comet closes its eyes, and you can click to retry or press `Esc` to go back to the calm wandering comet.

---

## 2. Limitations

**Feasibility: ~90%** (my estimate, not a measured number)

- **Tech (95%)**: Plain Canvas 2D, which you already use. No new libraries.
- **Time (90%)**: Roughly 2–3 evenings if you type everything and test on a phone. That's an estimate, so adjust for coffee.
- **Cost (100%)**: $0. No assets, APIs or hosting changes.
- **Legal (100%)**: All of the code is yours. If you copy anything from `t-rex-runner`, it's BSD-3-Clause, so keep its copyright notice.

| Limitation | Workaround |
|---|---|
| The sky is only 180px tall (150px on mobile), which is cramped for dodging | Asteroid radius scales with `H`. Optionally grow the sky while playing (see Wrap-up) |
| Arrow keys and Space scroll the page | `e.preventDefault()` on those keys **only while playing** |
| Touch devices have no `P` key | The pill button is the main entry point, and the `kbd` hint is hidden on touch screens |
| Dragging a finger on the sky scrolls the page mid-game | `touch-action: none` only while `.is-playing` |
| `localStorage` can throw (Safari private mode, blocked storage) | Wrap reads and writes in `try/catch` and fall back to 0 |
| The canvas font may not be loaded yet | The page already loads JetBrains Mono. Canvas falls back to `monospace`, which still looks fine |
| A 120Hz screen would make the game twice as fast | Your loop already uses `dt` (delta time). Keep multiplying every speed by `dt` |
| A `P` shortcut could hijack typing | Only listen when the sky is visible, and ignore inputs, textareas and modifier keys |

---

## 3. Concepts worth knowing

Watch these to understand the ideas, not to memorize them.

- **Game loop + delta time**: Update, then draw, every frame, scaled by the elapsed time. [Most Developers Skip This: JavaScript Delta Time Explained](https://www.youtube.com/watch?v=RQQIjD-JNMc) (ScratchStart, ~16 min)
- **Finite state machine**: The game is always in exactly one mode (`idle`, `playing` or `over`). [An introduction to finite state machines and the state pattern for game development](https://www.youtube.com/watch?v=-ZP2Xm-mY4E) (The Shaggy Dev, ~11 min)
- **Circle collision**: Two circles touch when the distance between their centers is less than the sum of their radii. [Collision Detection Between Circles in JavaScript](https://www.youtube.com/watch?v=rtBCVe3j_24) (Franks laboratory, ~5 min)
- **Keyboard events**: `keydown`, `e.key` and `preventDefault`. [Learn JavaScript KEY EVENTS in 10+ minutes!](https://www.youtube.com/watch?v=q32skvBgxo4) (Bro Code, ~11 min)
- **Event propagation**: Why clicking the button would also redirect the comet unless you stop it. [Stopping Propagation with Event.stopPropagation()](https://www.youtube.com/watch?v=UWCvbwo9IRk) (dcode, ~5 min)
- **localStorage**: A tiny key/value store that survives reloads. [Local Storage Explained In 10 min](https://www.youtube.com/watch?v=fYTTUBa-lPc) (Redhouane Aouadi, ~11 min)
- **Smoothing / lerp**: `x += (goal - x) * (1 - exp(-dt * k))`, which is the trick your comet already uses. [An In-Depth look at Lerp, Smoothstep, and Shaping Functions](https://www.youtube.com/watch?v=YJB1QnEmlTs) (SimonDev, ~9 min)
- **Parallax scrolling**: Far things move slower than near things. [Parallax Effect in Canvas](https://www.youtube.com/watch?v=QHQaPAGKrVs) (How to Canvas, ~19 min)

---

## 4. Tech stack

- **HTML / CSS / vanilla JS**: This is what the portfolio already is. No build step needed.
- **Canvas 2D API**: It's already drawing the comet, so the game draws into the same canvas. (Alternative: a game engine like Phaser or Kaboom. That would be massive overkill for one footer.)
- **localStorage**: Stores the best score. (Alternative: a real leaderboard with Supabase or Firebase, which is a fun next step but needs a backend and spam protection.)
- **Your browser, opened straight from the file**: No server needed. (Optional: Python's `http.server` or the VS Code Live Server extension.)
- **Git + GitHub**: Your repo already has `origin` on GitHub, so ship it the same way you ship everything else.

---

## 5. Project structure

Nothing new to create except this guide. Everything happens in one file.

```text
Portfolio/
├── index.html          ← all edits go here (CSS, HTML, JS)
├── assets/
└── guides/
    └── comet-guide/
      └── comet-runner/
        └── GUIDE.md    
```

The game is a state machine bolted onto the existing comet:

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> playing: click pill / press P
    playing --> over: comet hits asteroid
    over --> playing: click / P / Space / Enter
    playing --> idle: Esc
    over --> idle: Esc
```


---

## 6. The Steps

### Level 1: Setup

**Step 1: Make a branch**
Run this in the `Portfolio` folder:

```bash
git checkout -b feature/comet-runner
```

Why: If the asteroids win, `git checkout main` makes it all go away.

**Step 2: Open the page in your browser**

Double-click `index.html`, or drag it into a browser window, then scroll to the very bottom. Refresh after each change.

Why: The site is one static file, so `file://` works fine. No server needed. (Optional: `python3 -m http.server 8000` and http://localhost:8000 if you want to mimic GitHub Pages.)

**Step 3: Find your three landmarks in `index.html`**
You'll edit three places, so bookmark them:
- **CSS**: The `.comet-sky` / `.comet-hint` rules (around [line 266](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html#L266-L307)).
- **HTML**: The `<div id="cometSky">` (around [line 1529](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html#L1529-L1532)).
- **JS**: `(function initCometSky() {` (around [line 2338](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html#L2338)).

Line numbers will drift as you type. Search for the names instead.

> **Checkpoint:** The page loads in your browser, and clicking the sky still sends the comet where you clicked.

---

### Level 2: The "click to play" pill

**Step 4: Add the button to the HTML**
In `index.html`, add this right after the `<p class="comet-hint">…</p>` line, inside `#cometSky`:

```html
<button id="cometPlay" class="comet-play" type="button">
  <span aria-hidden="true">&#10022;</span> click to play <kbd>P</kbd>
</button>
```

Why: A real `<button>` gives you keyboard focus, Enter/Space and screen-reader support for free.

**Step 5: Base style (hidden by default)**
In the `<style>` block, right after the `.comet-sky.is-visible .comet-hint` rule, add:

```css
.comet-play {
  position: absolute;
  right: 20px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: rgba(253, 230, 138, 0.85);
  background: rgba(212, 175, 55, 0.06);
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 999px;
  cursor: pointer;
  opacity: 0;
  transform: translateY(4px);
  pointer-events: none;
  transition: opacity 1s ease 1.2s, transform 1s ease 1.2s,
              background 200ms ease, border-color 200ms ease;
}
```

Why: It sits in the bottom-right corner, uses the same gold, and starts invisible. The 1.2s delay lets the hint text appear first, then the pill shows up like a polite encore.

**Step 5b: Lift the hint above the pill**
Find the **existing** `.comet-hint` rule (the one that already styles "you made it to the end…") and change its `bottom` value:

```css
.comet-hint {
  /* …everything else stays… */
  bottom: 48px;   /* was 12px: the pill now owns the bottom edge */
}
```

Why: Reading order is hint first, button second. Rule of thumb: `bottom` = pill height + ~16px. If you made the fonts bigger, nudge the number up until they stop touching.

**Step 6: Fade it in when the sky is on screen**

```css
.comet-sky.is-visible .comet-play {
  opacity: 1;
  transform: none;
  pointer-events: auto;
  animation: cometPlayGlow 2.8s ease-in-out 2.2s infinite;
}
```

Why: Your `IntersectionObserver` already toggles `.is-visible`, so you get this for free.

**Step 7: The "noticeable, not obnoxious" glow**

```css
@keyframes cometPlayGlow {
  0%, 100% { box-shadow: 0 0 0 rgba(212, 175, 55, 0); }
  50%      { box-shadow: 0 0 14px rgba(212, 175, 55, 0.28); }
}
```

Why: A slow 2.8s breath at 28% opacity catches the eye without looking like a casino. Brighter than that starts to scream.

**Step 8: Hover, focus and the `kbd` chip**

```css
.comet-play:hover,
.comet-play:focus-visible {
  background: rgba(212, 175, 55, 0.14);
  border-color: rgba(212, 175, 55, 0.7);
  outline: none;
}
.comet-play kbd {
  font-family: inherit;
  font-size: 10px;
  padding: 1px 5px;
  border: 1px solid rgba(212, 175, 55, 0.4);
  border-radius: 4px;
  color: rgba(212, 175, 55, 0.8);
}
```

**Step 9: Respect touch screens and reduced motion**

```css
@media (hover: none) {
  .comet-play kbd { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .comet-play { animation: none !important; }
}
```

Why: Telling a phone user to "press P" is a cruel joke.

**Step 10: Hide the hint (but keep the pill) while playing**
Put this at the **very end** of the comet CSS, after the `.is-visible .comet-play` rule from Step 6:

```css
.comet-sky.is-playing { touch-action: none; }

.comet-sky.is-playing .comet-hint {
  opacity: 0;
  pointer-events: none;
  transition-delay: 0s;
}

.comet-sky.is-playing .comet-play {
  animation: none;        /* stop the glow, the player is busy */
  opacity: 0.75;          /* calmer than the idle pill, still clickable */
  transition-delay: 0s;
}
```

Why: The game draws its own HUD, so the hint goes away. The pill stays as a quiet "restart game" button (its label changes in Step 14b). `touch-action: none` stops the page from scrolling while a finger is steering.

Order matters: `.comet-sky.is-visible .comet-play` and `.comet-sky.is-playing .comet-play` have the same specificity, so the **later one wins**. If your `is-playing` rules sit above the `is-visible` ones, the pill ignores them and keeps glowing at full strength during play.

> **Checkpoint:** Scroll to the bottom. The hint appears, then about a second later the pill fades in **below it** and starts breathing softly. Clicking it does nothing yet, and the comet also flies to it. Step 15 fixes that.

---

### Level 3: Game state

From here on, all code goes **inside** `initCometSky()`.

**Step 11: Grab the button and define tuning constants**
Just below `const TURN_RATE = 1.5;`, add:

```js
const playBtn = document.getElementById('cometPlay');
const BEST_KEY = 'cometRunnerBest';
const RUN = {
  startSpeed: 180,   // px/s the world scrolls at the start
  maxSpeed: 520,     // px/s cap
  accel: 8,          // px/s gained every second
  cometX: 0.16       // comet's fixed spot, as a fraction of the width
};
```

Why: All the "feel" numbers live in one place. Tweak them here, not in 14 places.

**Step 12: Safe localStorage helpers**

```js
function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* storage blocked */ }
}
```

Why: Some browsers throw when storage is disabled. A crashed footer is worse than a forgotten high score.

**Step 13: The game state object**
Just below the `const ring = …` line, add:

```js
const game = {
  mode: 'idle',      // 'idle' | 'playing' | 'over'
  speed: 0,
  distance: 0,
  time: 0,
  overT: 0,
  aimY: 0,
  spawnIn: 0,
  rocks: [],
  best: loadBest(),
  newBest: false
};
```

Why: This is your state machine. `mode` decides which update runs each frame.

**Step 14: Start, end and exit**
Just below `pickWanderTarget()`, add:

```js
function startGame() {
  game.mode = 'playing';
  game.speed = RUN.startSpeed;
  game.distance = 0;
  game.time = 0;
  game.rocks = [];
  game.spawnIn = 1.2;
  game.aimY = H / 2;
  comet.x = W * RUN.cometX;
  comet.y = H / 2;
  comet.angle = 0;
  resetTrail();
  sparks.length = 0;
  ring.active = false;
  sky.classList.add('is-playing');
}
```

Why: Every run starts from the exact same state, so retries are fair.

```js
function endGame() {
  game.mode = 'over';
  game.overT = 0;
  const score = Math.floor(game.distance);
  game.newBest = score > game.best;
  if (game.newBest) {
    game.best = score;
    saveBest(score);
  }
}

function exitGame() {
  game.mode = 'idle';
  game.rocks = [];
  sky.classList.remove('is-playing');
  pickWanderTarget();
}
```

Why: `exitGame` hands control back to the original wandering code, so the easter egg goes back to being an easter egg.

**Step 14b: Make the pill say "restart game" during a run**
First the HTML. In `index.html`, wrap the pill's text in a span with an id, so JS can swap it without touching the star:

```html
<button id="cometPlay" class="comet-play" type="button">
  <span aria-hidden="true">&#10022;</span>
  <span id="cometPlayLabel">click or press <kbd>P</kbd> to play a minigame</span>
</button>
```

Then the JS. Right below `const playBtn = …` (Step 11), add:

```js
const playLabel = document.getElementById('cometPlayLabel');
const LABEL_PLAY = 'click or press <kbd>P</kbd> to play a minigame';
const LABEL_RESTART = 'restart game <kbd>P</kbd>';

function setPillLabel(html) {
  playLabel.innerHTML = html;   // static strings only, never user input
}
```

Now call it from Step 14's functions. Add one line at the end of `startGame()` and `exitGame()`:

```js
// startGame():
setPillLabel(LABEL_RESTART);

// exitGame():
setPillLabel(LABEL_PLAY);
resetTrail();   // also drop the in-game trail, it's the wrong shape for wandering
```

Why: `startGame()` already resets everything, so clicking the pill mid-run *is* a restart, and the label just says so. `Esc` hands the pill back to its original wording. `P` mid-run will restart as well, see Step 18b.

**Step 15: Wire up the button**
Below those functions:

```js
playBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
playBtn.addEventListener('click', startGame);
```

Why: The button sits *inside* the sky. Without `stopPropagation`, the sky's own `pointerdown` also fires and the comet dives toward the button like a moth.

> **Checkpoint:** Click the pill.
>
> - The pill and the hint vanish.
> - The comet jumps to the left (at about 16% of the width), then wanders off again because nothing runs the game loop yet.
> - In DevTools, `document.querySelector('#cometSky').className` contains `is-playing`.

---

### Level 4: Controls

**Step 16: Teach the sky click about game modes**
At the **top** of the existing `sky.addEventListener('pointerdown', (e) => {` handler, right after `const rect = …`, add:

```js
if (game.mode === 'playing') {
  game.aimY = clamp(e.clientY - rect.top, comet.r + 4, H - comet.r - 4);
  return;
}
if (game.mode === 'over') {
  if (game.overT > 0.6) startGame();
  return;
}
```

Why: While playing, a click means "go to this height". The 0.6s grace period on game over stops a panicked click from instantly restarting a run you didn't see end.

**Step 17: Add the keyboard handler**
Below the pointerdown handler, add:

```js
window.addEventListener('keydown', (e) => {
  if (!visible || e.metaKey || e.ctrlKey || e.altKey) return;
  const el = document.activeElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;

  const key = e.key.toLowerCase();
  // (game keys go here: next two steps)
});
```

Why: These guards keep `P` from firing while someone types in your contact form, or presses Cmd+P to print your résumé.

**Step 18: Start, retry and exit keys**
Replace the `// (game keys go here…)` comment with:

```js
if (game.mode === 'idle' && key === 'p') { startGame(); return; }
if (game.mode === 'over' && (key === 'p' || key === ' ' || key === 'enter')) {
  e.preventDefault();
  startGame();
  return;
}
if (game.mode !== 'idle' && key === 'escape') { exitGame(); return; }
```

**Step 18b: `P` restarts mid-run**
The pill says "restart game `P`", so the key should do it. Add this line **below** the `idle` line from Step 18:

```js
if (game.mode === 'playing' && key === 'p') { startGame(); return; }
```

Why: A label that promises a shortcut the keyboard doesn't honor is a small lie. Small lies in UI are how bug reports are born.

**Step 19: Up and down keys**
Right below that:

```js
if (game.mode === 'playing') {
  const step = H * 0.28;
  if (key === 'arrowup' || key === 'w') {
    e.preventDefault();
    game.aimY = clamp(game.aimY - step, comet.r + 4, H - comet.r - 4);
  }
  if (key === 'arrowdown' || key === 's') {
    e.preventDefault();
    game.aimY = clamp(game.aimY + step, comet.r + 4, H - comet.r - 4);
  }
}
```

Why: `preventDefault` stops the page from scrolling away mid-dodge. Each press moves about a quarter of the sky, which is easy to remember.

> **Checkpoint:** Press `P` while the footer is on screen. The hints hide. Press `Esc` and they come back. The arrow keys don't scroll the page while "playing" (the comet still ignores you, which is next).

---

### Level 5: Make it run

**Step 20: Create `updateGame`**
Below the existing `update(dt, t)` function, add the skeleton:

```js
function updateGame(dt, t) {
  game.time += dt;
  if (game.mode === 'over') {
    game.overT += dt;
    comet.blinkT = 0.2;   // eyes stay shut: dizzy comet
    return;
  }
  // (steps 21–24 go here, in order)
}
```

Why: In `over` mode, the world freezes but the timer keeps ticking for the retry grace period.

**Step 21: Speed and distance**

```js
game.speed = Math.min(RUN.maxSpeed, game.speed + RUN.accel * dt);
game.distance += (game.speed * dt) / 10;
```

Why: Speed ramps up slowly toward the cap. Dividing by 10 turns pixels into "light-years" at a human-readable rate (about 18/s at the start). Astrophysicists, look away.

**Step 22: Glide toward the aim**

```js
comet.x = W * RUN.cometX;
const dy = game.aimY - comet.y;
comet.y += dy * (1 - Math.exp(-dt * 7));
comet.angle = clamp(dy * 0.01, -0.5, 0.5);
```

Why: This is the same exponential smoothing your cruise speed uses, so the comet eases instead of teleporting. Setting `angle` makes its face look where it's going, and your `drawComet()` already uses it. Re-setting `x` every frame handles window resizes.

**Step 22b: Let the comet blink again (eyes stuck shut after a bonk)**
The bug: after a crash, `updateGame` sets `comet.blinkT = 0.2` every frame (Step 20). Only the *idle* `update()` ever counts `blinkT` back down, so after a retry the comet keeps its eyes closed forever.

Fix 1, reset blink state at the end of `startGame()`:

```js
comet.blinkT = 0;
comet.nextBlink = rand(2.5, 6);
```

Fix 2, in `updateGame`, right below the Step 22 lines, give the playing mode its own blink timer:

```js
comet.nextBlink -= dt;
if (comet.nextBlink <= 0) {
  comet.blinkT = 0.14;
  comet.nextBlink = rand(2.5, 6);
}
comet.blinkT = Math.max(0, comet.blinkT - dt);
```

Why: Each mode must tick every timer it uses. The `over` branch returns before reaching this code, so the dizzy eyes still stay shut on the game-over screen.

**Step 23: Stream the tail behind it**

```js
for (const p of comet.trail) p.x -= game.speed * dt;
comet.trail.unshift({ x: comet.x, y: comet.y });
if (comet.trail.length > 72) comet.trail.pop();
```

Why: The comet doesn't move horizontally anymore, so its history would pile up in one spot. Sliding old trail points left fakes forward motion, and `drawTail()` happily renders it.

**Step 24: Scroll the stars (parallax)**

```js
for (const s of stars) {
  s.x -= game.speed * dt * (s.gold ? 0.35 : 0.18);
  if (s.x < -10) {
    s.x = W + 10;
    s.y = rand(6, H - 6);
  }
}
```

Why: The big gold stars feel "closer" because they move faster. Recycling stars that leave on the left means you never allocate new ones.

**Step 25: Switch updates in `frame()`**
In `frame(now)`, replace the line `update(dt, t);` with:

```js
if (game.mode === 'idle') update(dt, t);
else updateGame(dt, t);
```

Why: This is the state machine actually doing its job.

> **Checkpoint:** Press `P` (or click the pill). It feels like flying, just without anything to crash into.
>
> - The hint and pill vanish.
> - The comet parks on the left (at about 16% of the width).
> - The tail streams backward behind it.
> - The stars scroll left, with the bigger gold ones moving faster.
> - Clicking above or below makes the comet glide to that height.

---

### Level 6: Asteroids

**Step 26: The rock factory**
Below `exitGame()`, add:

```js
function spawnRock() {
  const r = rand(H * 0.06, H * 0.13);
  game.rocks.push({
    x: W + r,
    y: rand(r, H - r),
    r,
    rot: rand(0, Math.PI * 2),
    spin: rand(-1.5, 1.5),
    drift: rand(-12, 12),
    craters: Array.from({ length: 3 }, () => ({
      a: rand(0, Math.PI * 2), d: rand(0.2, 0.55), s: rand(0.15, 0.28)
    }))
  });
}
```

Why: Sizes scale with sky height, so mobile stays fair. Craters are generated once per rock so they don't flicker every frame.

**Step 27: Spawn on a timer that tightens**
In `updateGame`, after the star loop:

```js
game.spawnIn -= dt;
if (game.spawnIn <= 0) {
  spawnRock();
  const gap = clamp(1.4 - (game.speed - RUN.startSpeed) / 400, 0.55, 1.4);
  game.spawnIn = rand(gap * 0.7, gap * 1.3);
}
```

Why: Rocks come about every 1.4s at first, shrinking to about 0.55s as you speed up. The randomness keeps it from feeling like a metronome.

**Step 28: Move, recycle and collide**
Right after that:

```js
for (let i = game.rocks.length - 1; i >= 0; i--) {
  const k = game.rocks[i];
  k.x -= game.speed * dt;
  k.y = clamp(k.y + k.drift * dt, k.r, H - k.r);
  k.rot += k.spin * dt;

  if (k.x < -k.r * 2) { game.rocks.splice(i, 1); continue; }

  const hit = Math.hypot(k.x - comet.x, k.y - comet.y) < k.r * 0.85 + comet.r * 0.8;
  if (hit) { endGame(); return; }
}
```

Why: Looping backward makes `splice` safe. The `0.85` and `0.8` shrink the hitboxes a little, because players forgive misses but never "that didn't touch me!"

**Step 29: Draw the rocks**
Below `drawSparks()`, add:

```js
function drawRocks() {
  for (const k of game.rocks) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.rot);
    const g = ctx.createRadialGradient(-k.r * 0.3, -k.r * 0.3, k.r * 0.1, 0, 0, k.r);
    g.addColorStop(0, '#5a5f6b');
    g.addColorStop(1, '#2a2d35');
    ctx.beginPath();
    ctx.arc(0, 0, k.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = COLORS.outline;
    ctx.stroke();
    // (craters next step)
    ctx.restore();
  }
}
```

Why: Charcoal with the same outline as the comet, so the rocks match the existing art style.

**Step 30: Craters**
Replace `// (craters next step)` with:

```js
ctx.fillStyle = 'rgba(14, 18, 34, 0.45)';
for (const c of k.craters) {
  ctx.beginPath();
  ctx.arc(Math.cos(c.a) * k.r * c.d, Math.sin(c.a) * k.r * c.d, k.r * c.s, 0, Math.PI * 2);
  ctx.fill();
}
```

Why: Because they rotate with the rock, the spin is actually visible.

**Step 31: Add rocks to the draw order**
In `frame()`, change the drawing block to:

```js
drawStars(t);
if (game.mode === 'idle') drawRing(t);
drawRocks();
drawSparks();
drawTail(t);
drawComet();
```

Why: Rocks go behind the comet, and the click ring only makes sense in idle mode.

> **Checkpoint:** Press `P`. Rocks roll in from the right, spin and drift. When you hit one, everything freezes and the comet shuts its eyes. You can't see your score yet, which is a feature for about ten more minutes.

---

### Level 7: HUD and game over

**Step 32: Score in the corner**
Below `drawRocks()`, add:

```js
function drawHud() {
  ctx.save();
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
  ctx.fillText(`${Math.floor(game.distance)} ly`, W - 16, 12);
  ctx.fillStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.fillText(`best ${game.best} ly`, W - 16, 28);
  // (tip + game over next)
  ctx.restore();
}
```

Why: Same font, same gold, same corner as the original hint. It looks like it was always there.

**Step 33: A short tip at the start of each run**
Replace `// (tip + game over next)` with:

```js
const TIP_SECONDS = 8;   // how long the tip stays on screen
if (game.mode === 'playing' && game.time < TIP_SECONDS) {
  const a = Math.min(1, TIP_SECONDS - game.time) * 0.55;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = `rgba(212, 175, 55, ${a})`;
  ctx.fillText('click above or below the comet · esc to exit', W / 2, H - 12);
}
// (game over overlay next)
```

Why: It explains the controls once, stays for 8 seconds so people can actually find `esc to exit`, then fades out during the last second. Want it longer? Raise `TIP_SECONDS`. Nobody reads a manual for a footer.

**Step 34: The game over overlay**
Replace `// (game over overlay next)` with:

```js
if (game.mode === 'over') {
  ctx.fillStyle = 'rgba(5, 5, 5, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "13px 'JetBrains Mono', monospace";
  ctx.fillStyle = 'rgba(253, 230, 138, 0.95)';
  ctx.fillText(game.newBest ? 'new best! ✦' : 'bonk.', W / 2, H / 2 - 12);
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.fillStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.fillText('click to retry · esc to exit', W / 2, H / 2 + 10);
}
```

Why: "bonk." is the entire emotional range a comet needs.

**Step 35: Draw the HUD last**
In `frame()`, right after `drawComet();`, add:

```js
if (game.mode !== 'idle') drawHud();
```

> **Checkpoint:** Play a full round. The score ticks up and the tip fades out. When you crash, the screen dims and shows "bonk." (or "new best! ✦"). Clicking after a beat retries, and `Esc` brings the calm comet and the gold pill back. Reload the page, and your best score is still there.

---

### Level 7b: Boost mode (bonus)

Double-tap `→` (or `D`) to fly faster, tap `←` (or `A`) to go back to normal speed. It touches state, keys, update and drawing, so it lives in its own level. It's labeled "7b" so none of the step numbers above move.

**Step 35b: Add the boost state**
In the `RUN` object (Step 11), add two numbers:

```js
boostMax: 1.8,      // speed multiplier while boosted
doubleTapMs: 300    // max gap between two taps
```

In the `game` object (Step 13), add four fields:

```js
boost: false,   // is boost switched on?
boostMul: 1,    // smoothed multiplier actually applied: 1 → boostMax
lastRight: 0,   // timestamp of the last → / D press
scroll: 0       // total pixels scrolled, drives the speed lines
```

Why: `boost` is the player's intention, `boostMul` is what the world does about it. Keeping them apart lets us ease in and out instead of snapping.

**Step 35c: Reset it on every run**
Add these lines to both `startGame()` and `exitGame()`:

```js
game.boost = false;
game.boostMul = 1;
game.lastRight = 0;
game.scroll = 0;
```

Why: A new run should never inherit the last run's turbo.

**Step 35d: Detect the double tap**
Inside the `if (game.mode === 'playing') {` block from Step 19, below the up/down keys, add:

```js
if (key === 'arrowright' || key === 'd') {
  e.preventDefault();
  if (!e.repeat) {   // ignore the key auto-repeat from holding it down
    if (e.timeStamp - game.lastRight < RUN.doubleTapMs) game.boost = true;
    game.lastRight = e.timeStamp;
  }
}
if (key === 'arrowleft' || key === 'a') {
  e.preventDefault();
  game.boost = false;
}
```

Why: Two presses less than 300ms apart count as a double tap. Without the `e.repeat` check, simply holding the key would turn boost on.

**Step 35e: Make the world use the boosted speed**
In `updateGame`, keep the `game.speed = Math.min(…)` line from Step 21, and replace the `distance` line right below it, so the block becomes:

```js
// (your existing game.speed = Math.min(...) line stays here)
game.boostMul += ((game.boost ? RUN.boostMax : 1) - game.boostMul) * (1 - Math.exp(-dt * 4));
const v = game.speed * game.boostMul;   // the speed used this frame
game.scroll += v * dt;
game.distance += (v * dt) / 10;
```

Then swap `game.speed` for `v` in three more places:

```js
// Step 23 (tail):   p.x -= v * dt;
// Step 24 (stars):  s.x -= v * dt * (s.gold ? 0.35 : 0.18);
// Step 28 (rocks):  k.x -= v * dt;
```

And in Step 27 (spawn timer) make rocks keep coming at the same *distance* apart:

```js
game.spawnIn -= dt * game.boostMul;
```

Why: Boost multiplies everything that scrolls, so stars, tail and rocks all rush by together, and distance grows faster (more risk, more reward). Keep `boostMax` around 2 or lower: much higher and a rock can jump past the comet between two frames.

**Step 35f: Show it**
Three small visual cues so boost *feels* like boost.

1) Stretch the tail. In `drawTail()`, add the first line and multiply the first number of each `drawRibbon` call by `k`:

```js
const k = 1 + (game.boostMul - 1) * 0.9;   // 1 normally, ~1.7 when boosted
drawRibbon(r * 6.4 * k, 0.95, 0.0, [ /* …same colors… */ ], t, 0);
drawRibbon(r * 5.2 * k, 0.62, 0.55, [ /* … */ ], t, 1.7);
drawRibbon(r * 4.0 * k, 0.36, -0.5, [ /* … */ ], t, 3.4);
```

2) Speed lines. Below `drawRocks()`, add:

```js
function drawSpeedLines() {
  const k = (game.boostMul - 1) / (RUN.boostMax - 1);   // 0 → 1
  if (game.mode === 'idle' || k < 0.05) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = `rgba(169, 203, 255, ${0.28 * k})`;
  for (let i = 0; i < 14; i++) {
    const y = 8 + ((i * 53.7) % (H - 16));
    const len = (28 + (i % 4) * 16) * (0.6 + k);
    const x = W - ((game.scroll * (1.2 + (i % 3) * 0.3) + i * 97) % (W + 160)) + 80;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}
```

Call it in `frame()` right after `drawStars(t);`:

```js
drawSpeedLines();
```

3) A tiny HUD label. In `drawHud()`, right below the `best … ly` line, add:

```js
if (game.boost && game.mode === 'playing') {
  ctx.fillStyle = 'rgba(169, 203, 255, 0.9)';
  ctx.fillText('boost »', W - 16, 44);
}
```

Why: The lines are deterministic (no random arrays to manage), they fade in with `boostMul`, and they scroll with `game.scroll`, so they speed up exactly when the world does.

**Step 35g: Update the tip text**
In Step 33, change the tip string to mention the new keys:

```js
ctx.fillText('click above or below · →→ boost · ← slow down · esc to exit', W / 2, H - 12);
```

> **Checkpoint:** Start a run and tap `→` twice quickly.
>
> - Stars, rocks and tail speed up smoothly, not in a snap.
> - The tail stretches and faint blue speed lines streak by.
> - `boost »` appears under your best score, and the score climbs faster.
> - Tap `←` (or `A`): everything eases back to normal and the lines fade.
> - `Esc` or a retry starts with boost off.

---

### Level 8: Test and ship

**Step 36: Run through the test checklist**
In the browser, check each of these:
- [ ] Desktop: start with the pill, start with `P`, steer with clicks, arrows, `W` and `S`.
- [ ] Typing `p` in the contact/mail form does **not** start the game.
- [ ] The pill sits **below** the "you made it to the end" hint, and says "restart game" while you play. `Esc` brings back the original wording.
- [ ] Crash, retry: the comet's eyes open again and it blinks now and then.
- [ ] Press `Esc`, then watch the wandering comet for a minute or two: the tail never disappears.
- [ ] Double-tap `→`/`D` to boost, `←`/`A` to slow down. Holding `→` down does **not** boost.
- [ ] `Cmd+P` still opens the print dialog.
- [ ] Scroll the footer off screen mid-game: it pauses, because `frame()` only updates while `visible` and `dt` is capped. Scroll back and you can keep going.
- [ ] Resize the window mid-game: the comet stays at 16% of the width.
- [ ] DevTools device mode (iPhone): tap the pill and tap to steer. The page doesn't scroll while you play, and the `P` chip is hidden.
- [ ] DevTools → Rendering → "prefers-reduced-motion: reduce": the pill stops pulsing.
- [ ] DevTools → Application → Local Storage: `cometRunnerBest` exists. Delete it, reload, and the best score shows 0.

**Step 37: Tune the feel**
Play five rounds and adjust `RUN` in one place. If it's too easy, raise `accel`. If it's too punishing, lower `maxSpeed` or make rocks smaller (`H * 0.11` instead of `0.13`). Why: Game feel comes from tuning, not from code.

**Step 38: Commit**

```bash
git add index.html docs/coding-guide/comet-runner/GUIDE.md
git commit -m "feat: Comet Runner minigame in footer sky"
```

**Step 39: Ship it**

```bash
git checkout main
git merge feature/comet-runner
git push origin main
```

Why: Your site deploys from this repo, so pushing is the deploy. Hard-refresh the live site to dodge the cached version.

> **Checkpoint:** On the live site, scroll to the bottom, click the pill and get bonked by an asteroid in production. Congratulations.

---

## 7. Wrap-up

**What you built:** A hidden, state-machine-driven side-scroller living inside your existing comet canvas. It has a polite gold "click to play" pill, keyboard and touch controls, ramping difficulty, circle collisions and a persistent personal best, all without adding a single dependency.

**Next ideas:**
- **Grow the sky while playing**: Add `.comet-sky.is-playing { height: 240px; transition: height .4s; }`. Your `ResizeObserver` handles the rest.
- **Satellites**: Long rectangular obstacles that need rectangle-vs-circle collision.
- **Stardust pickups**: Collect gold sparkles for bonus light-years (hello, Idea #1).
- **Sound**: A tiny Web Audio "bonk" on collision, muted by default.
- **Share button**: "I flew 1,204 ly through Emmanuel's footer" copied to the clipboard.
- **Global leaderboard**: Supabase plus a name prompt (add rate limiting, because the internet).

*Recruiters came for your résumé. They stayed because they couldn't beat 1,204 light-years.*
