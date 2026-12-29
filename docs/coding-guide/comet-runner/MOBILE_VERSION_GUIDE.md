# Comet Runner Mobile: Making Your Footer Playable With Thumbs

*Because telling an iPhone user to "press Esc" is a form of psychological warfare.*

---

## 0. Has this been done before?

Yes. Making desktop canvas games work on phones is a rite of passage, and most people reach for a touch library before realizing they only need 40 lines of vanilla JS.

| Name | Link | What it does | Gap you could fill |
|---|---|---|---|
| responsiveTouchGameFramework | [xem/responsiveTouchGameFramework](https://github.com/xem/responsiveTouchGameFramework) (26 stars, last push Dec 2017) | Minimal fixed-ratio responsive canvas + unified touch/mouse boilerplate | Standalone full-screen canvas; doesn't adapt text labels or live inside an existing portfolio banner |
| Hammer.js | [hammerjs/hammer.js](https://github.com/hammerjs/hammer.js) (~24.3k stars, MIT) | Full multi-touch gesture recognizer (double-tap, swipe, pinch, rotate) | ~7KB library for one double-tap check you can write in 6 lines |
| nipplejs | [yoannmoinet/nipplejs](https://github.com/yoannmoinet/nipplejs) (~2k stars, MIT) | Virtual analog thumbstick for touch games | Overkill for tap-to-glide + two speed buttons |
| Make a Mobile Game with JS | [Franks laboratory (YouTube, ~22 min)](https://www.youtube.com/watch?v=D74Z_0I0CUk) | Walkthrough of touch controls and responsive canvas scaling | Builds a swipe-driven game from scratch instead of adapting an existing one |

**Verdict: build it yourself.** You already have `pointerdown`, `ResizeObserver`, and `COMET_CONFIG` in [js/comet-constants.js](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/js/comet-constants.js). Adding a gesture library here would be like towing a trailer to carry one screwdriver.

---

## 1. Summary

When someone visits your portfolio on a phone, every `"click"` string becomes `"tap"` (no more awkward `"click or press  to play"` with a missing `P` key), and the footer hint + canvas HUD shrink to fit a 375px screen while laptop/desktop sizes stay untouched. During a run, a tiny **`×`** button appears in the top-left corner (all devices) so anyone can exit without `Esc`, and two minimalist icon buttons sit in the bottom-left HUD to toggle **speedboost** (`»`) and **regular speed** (`«`). Double-tapping the same spot on the sky also triggers speedboost, while rock speed scales gently on narrow screens so mobile players actually have time to react.

---

## 2. Limitations

**Feasibility: ~95%** (estimate, not a measured number)

- **Tech (95%)**: Standard CSS media queries, `window.matchMedia`, Pointer Events, and Canvas 2D. Zero new dependencies.
- **Time (95%)**: ~1–2 evenings to type, test in Firefox/Chrome device mode, and sanity-check on a real phone. Estimate; varies with thumb dexterity.
- **Cost (100%)**: \$0. Inline SVGs for icons, no external assets.
- **Legal (100%)**: 100% your own code.

| Limitation | Workaround |
|---|---|
| Phone screens are ~375px wide vs ~1440px on desktop — rocks cross the screen ~4× faster | Scale horizontal run speed by `clamp(W / 900, 0.55, 1)` so desktop (`>= 900px`) is untouched and phones stay fair |
| Rapid tapping on iOS Safari triggers double-tap-to-zoom | Set `touch-action: manipulation` on `.comet-sky` and its buttons (and keep `touch-action: none` while playing) |
| Long-pressing on iOS opens the Copy / Look Up callout menu | Add `-webkit-user-select: none; user-select: none; -webkit-touch-callout: none;` on `.comet-sky` |
| Dodging high then low within 300ms would falsely fire double-tap boost | Only count two taps as a double-tap if they also land within `42px` of each other |
| Long HUD tip text clips off narrow screens and overlaps the `restart` pill | Shorter mobile tip text, smaller font, `ctx.fillText(..., W - 24)` maxWidth clamp, and place it above the bottom buttons |
| Multi-touch / palm brush causes erratic `aimY` jumps | Ignore non-primary pointers with `if (!e.isPrimary) return;` |
| Switching apps mid-run on a phone leaves the comet mid-air | Listen to `visibilitychange` and freeze cleanly until the user comes back (your `dt` cap already helps, resetting `last` makes it seamless) |
| Hybrid laptops (touchscreen + mouse) report `hover: hover` | Check `(hover: none), (pointer: coarse)` so phones/tablets get `"tap"` while laptops with touchscreens keep desktop copy |

---

## 3. Concepts worth knowing

Watch for awareness, not memorization.

- **Pointer Events (`pointerdown`, `e.isPrimary`)**: One unified event model for mouse, touch, and pen. [Learn Pointer Events In 15 Minutes](https://www.youtube.com/watch?v=MhUCYR9Tb9c) (Web Dev Simplified, ~15 min)
- **CSS `hover: none` and `pointer: coarse`**: Detecting touch-first devices properly instead of guessing from screen width alone. [Dealing with hover on mobile](https://www.youtube.com/watch?v=uuluAyw9AI0) (Kevin Powell, ~7 min)
- **`window.matchMedia()` in JS**: Listening to CSS media queries from JavaScript so copy swaps live when toggling DevTools device mode. [Detecting Screen Size and OS Dark Mode with matchMedia()](https://www.youtube.com/watch?v=HdRmyXL1dJA) (dcode, ~5 min)
- **CSS `touch-action`**: Stopping double-tap zoom and accidental page pan without breaking accessibility zoom on the rest of the page. [JS Interactivity with CSS pointer-events and touch-action](https://www.youtube.com/watch?v=rhqeN10bK10) (Steve Griffith, ~17 min)
- **Mobile HTML5 Canvas games**: Scaling layout, fonts, and touch controls cleanly across phones. [Make a Mobile Game with JavaScript](https://www.youtube.com/watch?v=D74Z_0I0CUk) (Franks laboratory, ~22 min)

---

## 4. Tech stack

- **Vanilla HTML / CSS / JS**: Already powers the whole portfolio; works over `file://` and GitHub Pages.
- **`js/comet-constants.js` (`COMET_CONFIG`)**: Single source of truth for desktop + mobile labels, fonts, DOM IDs, and tuning numbers.
- **Inline minimalist SVGs**: Crisp at any DPI (`2x`/`3x` iPhone Retina) with zero extra HTTP requests. (Alternative: Lucide icons already loaded on the page, though inline SVG avoids calling `lucide.createIcons()` again.)
- **Firefox / Chrome Responsive Design Mode + local `python3 -m http.server`**: Fast desktop emulation plus real-phone Wi-Fi testing.

---

## 5. Project structure

No new code files — you extend the two files you already have.

```text
Portfolio/
├── index.html                                       ← CSS, HUD buttons, JS logic
├── js/
│   └── comet-constants.js                           ← desktop + mobile strings, fonts, tuning
└── docs/
    └── coding-guide/
        └── comet-runner/
            ├── GUIDE.md
            └── MOBILE_VERSION_GUIDE.md              ← you are here
```

Where every HUD element lives during gameplay so nothing ever collides (even at 360px wide):

```mermaid
flowchart TB
    subgraph SKY["#cometSky (150px tall on mobile, 180px on desktop)"]
        direction TB
        subgraph TOP["Top Row"]
            TL["Top-Left: [ × ] exit button (all devices)"]
            TR["Top-Right Canvas HUD: score + best + boost »"]
        end
        MID["Middle: Comet (left 16%) + Asteroids + Game Over overlay"]
        TIP["Above Bottom Bar: Short fading tip (clamped to W - 24)"]
        subgraph BOT["Bottom Row"]
            BL["Bottom-Left: [ « ] regular speed | [ » ] speedboost"]
            BR["Bottom-Right: [ ✦ restart ] pill"]
        end
    end
```

---

## 6. The Steps

> **Repo convention reminder:** Follow your existing style — `/* ... */` comments only (never `//`), and add a Change Log entry at the top of `index.html` and `js/comet-constants.js` for each change you commit.

### Level 1: Setup & Mobile Constants

**Step 1: Add an `id` to the hint paragraph in `index.html`**
In [index.html](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html#L1885), find `<p class="comet-hint">...` and add `id="cometHint"`:

```html
<p id="cometHint" class="comet-hint">you made it to the end &#10022; click the sky to guide the comet</p>
```

Why: JavaScript needs a handle to swap `"click the sky"` to `"tap the sky"` on phones.

**Step 2: Add new DOM IDs and CSS classes in `js/comet-constants.js`**
Open [js/comet-constants.js](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/js/comet-constants.js). Inside `DOM_IDS`, add four IDs:

```js
    HINT: 'cometHint',
    EXIT_BTN: 'cometExit',
    SPEED_REGULAR_BTN: 'cometSpeedRegular',
    SPEED_BOOST_BTN: 'cometSpeedBoost'
```

And inside `CSS_CLASSES`, add:

```js
    ACTIVE: 'is-active'
```

Why: Keeps all element lookups and active-button state names centralized, zero hardcoded strings in `index.html`.

**Step 3: Add mobile copy in `LABELS` inside `js/comet-constants.js`**
Inside `LABELS`, add the touch/mobile variants right below your existing desktop labels:

```js
    HINT_DESKTOP: 'you made it to the end ✦ click the sky to guide the comet',
    HINT_MOBILE: 'you made it to the end ✦ tap the sky to guide the comet',
    PLAY_PILL_MOBILE: 'tap to play a minigame',
    RESTART_PILL_MOBILE: 'restart',
    DISTANCE_UNIT_MOBILE: 'ly',
    HUD_TIP_MOBILE: 'tap to steer · 2× tap or » boost · « regular',
    RETRY_HINT_MOBILE: 'tap to retry · × to exit',
```

Why: On a 375px phone, `"tap to play a minigame"` fixes the dangling `"click or press  to play"` bug, `"ly"` keeps `best 3101 ly` from eating half the screen, and the mobile tip tells players how to boost (`2× tap` or `»`) and return to regular speed (`«`).

**Step 4: Add compact mobile canvas fonts in `FONTS` inside `js/comet-constants.js`**
Keep your existing desktop `HUD_SCORE`, `HUD_OVERLAY_TITLE`, and `HUD_OVERLAY_SUB` untouched, and add these four mobile entries right below them:

```js
    HUD_SCORE_MOBILE: "11px 'JetBrains Mono', monospace",
    HUD_TIP_MOBILE: "10px 'JetBrains Mono', monospace",
    HUD_OVERLAY_TITLE_MOBILE: "12px 'JetBrains Mono', monospace",
    HUD_OVERLAY_SUB_MOBILE: "10px 'JetBrains Mono', monospace"
```

Why: Desktop stays at your exact `17px / 16px / 14px` sizes; phones drop to crisp, proportional sizes.

**Step 5: Add mobile tuning numbers in `RUN` inside `js/comet-constants.js`**
At the bottom of `RUN`, add:

```js
    COMPACT_WIDTH_PX: 640,
    DOUBLE_TAP_MAX_DIST: 42,
    SPEED_REF_WIDTH: 900,
    MOBILE_SPEED_MIN_SCALE: 0.55
```

Why: `640` matches your CSS breakpoint. `42` prevents dodging up-and-down from accidentally firing double-tap boost. `900` and `0.55` give mobile players fair reaction time without changing desktop speed at all.

> **Checkpoint:** Run `node --check js/comet-constants.js` in the terminal. Zero errors. Reload the page — desktop looks identical to before.

---

### Level 2: Minimalist HUD Controls (`×`, Regular Speed `«`, Speedboost `»`)

**Step 6: Add the top-left `×` exit button to `index.html`**
Inside `<div id="cometSky" ...>`, right after `<button id="cometPlay" ...>...</button>`, add:

```html
    <!-- Top-left exit button (visible while playing on all devices) -->
    <button id="cometExit" class="comet-ctrl comet-exit" type="button" aria-label="Exit minigame" title="Exit (Esc)">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" />
      </svg>
    </button>
```

Why: Gives mobile users a way out without an `Esc` key, and desktop mouse-only users get a clean exit too.

**Step 7: Add the minimalist speed controls (`«` regular / `»` boost) to `index.html`**
Right below `#cometExit` (still inside `#cometSky`), add:

```html
    <!-- Bottom-left speed toggle controls (visible while playing) -->
    <div class="comet-speed-group" role="group" aria-label="Comet speed controls">
      <button id="cometSpeedRegular" class="comet-ctrl is-active" type="button" aria-label="Regular speed" title="Regular speed (← / A)">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7.5 2.5L4 6L7.5 9.5" />
        </svg>
      </button>
      <button id="cometSpeedBoost" class="comet-ctrl comet-ctrl-boost" type="button" aria-label="Speedboost" title="Speedboost (→→ / D / 2× tap)">
        <svg width="13" height="12" viewBox="0 0 13 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.5 2.5L6 6L2.5 9.5M7 2.5L10.5 6L7 9.5" />
        </svg>
      </button>
    </div>
```

Why: A single chevron (`‹`) for regular cruise and a double chevron (`»`) for speedboost read instantly with zero words and match your `boost »` HUD label.

**Step 8: Style the new HUD buttons in `index.html`**
Inside `<style>`, right after `.comet-sky.is-playing .comet-play { ... }`, add:

```css
    .comet-ctrl {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      color: rgba(253, 230, 138, 0.78);
      background: rgba(5, 7, 14, 0.55);
      border: 1px solid rgba(212, 175, 55, 0.35);
      border-radius: 999px;
      cursor: pointer;
      touch-action: manipulation;
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease, background 180ms ease, border-color 180ms ease, color 180ms ease;
    }

    .comet-exit {
      position: absolute;
      top: 10px;
      left: 12px;
      z-index: 2;
    }

    .comet-speed-group {
      position: absolute;
      left: 12px;
      bottom: 12px;
      z-index: 2;
      display: inline-flex;
      gap: 6px;
    }

    .comet-sky.is-playing .comet-ctrl {
      opacity: 0.85;
      pointer-events: auto;
    }

    .comet-ctrl.is-active {
      background: rgba(212, 175, 55, 0.18);
      border-color: rgba(253, 230, 138, 0.85);
      color: #FDE68A;
    }

    .comet-ctrl-boost.is-active {
      background: rgba(95, 155, 255, 0.22);
      border-color: rgba(169, 203, 255, 0.9);
      color: #a9cbff;
      box-shadow: 0 0 10px rgba(95, 155, 255, 0.35);
    }
```

Why: Hidden while idle, visible while playing. Active regular speed glows soft gold; active speedboost glows comet blue so you know your speed state at a glance. `32px × 32px` is easy to hit with a thumb without crowding a 150px sky.

> **Checkpoint:** Start the game (`P` or pill). You see `×` in the top-left and `‹` / `»` in the bottom-left (they don't do anything yet). Exit with `Esc` and all three disappear cleanly.

---

### Level 3: Mobile CSS Hardening & Smaller Mobile Fonts

**Step 9: Stop iOS double-tap zoom and text selection on `.comet-sky`**
In `<style>`, add these four properties inside your existing `.comet-sky` rule (around line 319):

```css
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
```

Also add `touch-action: manipulation;` inside `.comet-play`.

Why: Stops Safari from zooming when someone double-taps to boost or taps rapidly, and prevents the iOS long-press text-selection popup.

**Step 10: Protect hover styles from "sticky hover" on touch screens**
Wrap your existing `.comet-play:hover` rule so hover styling only triggers on devices with a real hover pointer (leave `:focus-visible` outside so keyboard tabbing still works):

```css
    @media (hover: hover) and (pointer: fine) {
      .comet-play:hover,
      .comet-ctrl:hover {
        background: rgba(212, 175, 55, 0.14);
        border-color: rgba(212, 175, 55, 0.7);
      }
    }

    .comet-play:focus-visible,
    .comet-ctrl:focus-visible {
      border-color: rgba(212, 175, 55, 0.8);
      outline: none;
    }
```

Why: On phones, `:hover` stays stuck after a tap until you tap somewhere else.

**Step 11: Make mobile CSS fonts and spacing smaller (desktop untouched)**
Move your existing `@media (max-width: 640px)` block **below** `.comet-ctrl-boost.is-active` (so mobile rules come *after* all base comet styles and win the cascade), and add the mobile overrides inside it:

```css
    @media (max-width: 640px) {
      .comet-sky {
        height: 150px;
      }

      .comet-hint {
        left: 12px;
        right: 12px;
        bottom: 44px;
        font-size: 10.5px;
        line-height: 1.35;
        text-align: right;
      }

      .comet-play {
        right: 12px;
        bottom: 10px;
        padding: 4px 10px;
        font-size: 10.5px;
        gap: 6px;
      }

      .comet-sky.is-playing .comet-play {
        font-size: 10.5px;
      }

      .comet-speed-group {
        bottom: 10px;
      }

      .comet-ctrl {
        width: 30px;
        height: 30px;
      }
    }
```

Why: Desktop stays untouched (`> 640px`). On phones, the hint stays neatly right-aligned with breathing room above the pill and never crowds the left edge.

> **Checkpoint:** Open Firefox Responsive Design Mode (`Cmd + Option + M`) at 375px width and check both idle and playing states. The hint and pill are smaller and cleanly stacked; widen back to desktop and nothing changed on PC.

---

### Level 4: Dynamic "Tap" vs "Click" Copy

From here on, all edits go inside `initCometSky()` in [index.html](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html).

**Step 12: Grab the new DOM elements and detect touch devices**
Right below `const playLabel = document.getElementById(DOM_IDS.PLAY_LABEL);`, add:

```js
      const hintEl = document.getElementById(DOM_IDS.HINT);
      const exitBtn = document.getElementById(DOM_IDS.EXIT_BTN);
      const speedRegularBtn = document.getElementById(DOM_IDS.SPEED_REGULAR_BTN);
      const speedBoostBtn = document.getElementById(DOM_IDS.SPEED_BOOST_BTN);

      const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');
      let isTouchDevice = touchQuery.matches;
```

Why: `matchMedia` asks the browser whether the primary input is touch, instead of guessing from `navigator.userAgent` (which lies).

**Step 13: Create one `syncCopy()` helper**
Right below `setPillLabel(html)`, add:

```js
      function syncCopy() {
        if (hintEl) {
          hintEl.textContent = isTouchDevice ? LABELS.HINT_MOBILE : LABELS.HINT_DESKTOP;
        }
        if (game.mode === MODES.IDLE) {
          setPillLabel(isTouchDevice ? LABELS.PLAY_PILL_MOBILE : LABELS.PLAY_PILL);
        } else {
          setPillLabel(isTouchDevice ? LABELS.RESTART_PILL_MOBILE : LABELS.RESTART_PILL);
        }
      }
```

Why: One place decides desktop vs mobile wording so the hint and pill can never drift out of sync.

**Step 14: Call `syncCopy()` on boot, mode changes, and media query flips**
1. In `startGame()`, replace `setPillLabel(LABELS.RESTART_PILL);` with `syncCopy();`.
2. In `exitGame()`, replace `setPillLabel(LABELS.PLAY_PILL);` with `syncCopy();`.
3. Near the bottom of `initCometSky()` (right before `resize();`), add:

```js
      touchQuery.addEventListener('change', (e) => {
        isTouchDevice = e.matches;
        syncCopy();
      });
      syncCopy();
```

Why: Even if you toggle Touch Simulation on/off in Firefox DevTools without reloading, the copy switches live between `"click"` and `"tap"`.

> **Checkpoint:** In Firefox Responsive Design Mode, toggle the Touch Simulation icon on and off. The hint switches between `click the sky` and `tap the sky`, and the pill switches between `click or press P to play a minigame` and `tap to play a minigame` (no more `"click or press  to play"`!).

---

### Level 5: Wire Up `×` Exit, Speed Buttons, and Mobile Double-Tap Boost

**Step 15: Add a `setBoost(enabled)` helper to keep buttons and keyboard in sync**
Right below `syncCopy()`, add:

```js
      function setBoost(enabled) {
        game.boost = Boolean(enabled);
        if (speedRegularBtn) speedRegularBtn.classList.toggle(CSS_CLASSES.ACTIVE, !game.boost);
        if (speedBoostBtn) speedBoostBtn.classList.toggle(CSS_CLASSES.ACTIVE, game.boost);
      }
```

Why: Whether boost changes via keyboard (`→→` / `←`), double-tap, or the HUD buttons, the `‹` and `»` active highlights always stay accurate.

**Step 16: Use `setBoost(false)` in `startGame()` and `exitGame()`, and `setBoost(...)` in `keydown`**
- In `startGame()` and `exitGame()`, replace `game.boost = false;` with `setBoost(false);`.
- In `keydown`, replace `game.boost = true;` with `setBoost(true);` and `game.boost = false;` with `setBoost(false);`.

**Step 17: Wire up the `×`, `‹`, and `»` button listeners**
Right below the `if (playBtn) { ... }` block, add:

```js
      if (exitBtn) {
        exitBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        exitBtn.addEventListener('click', exitGame);
      }

      if (speedRegularBtn) {
        speedRegularBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        speedRegularBtn.addEventListener('click', () => {
          if (game.mode === MODES.PLAYING) setBoost(false);
        });
      }

      if (speedBoostBtn) {
        speedBoostBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        speedBoostBtn.addEventListener('click', () => {
          if (game.mode === MODES.PLAYING) setBoost(true);
        });
      }
```

Why: `stopPropagation()` on `pointerdown` is critical — without it, tapping `»` or `×` also sends a tap to `#cometSky` and yanks the comet toward the button.

**Step 18: Track last tap time and coordinates for double-tap boost**
In the `game` state object, add three fields right below `lastRight: 0,`:

```js
        lastTapTime: 0,
        lastTapX: 0,
        lastTapY: 0,
```

And reset `game.lastTapTime = 0;` inside `startGame()` and `exitGame()`.

**Step 19: Add multi-touch guard and double-tap boost to `sky`'s `pointerdown`**
Inside `sky.addEventListener('pointerdown', (e) => {`, at the very top, add:

```js
        if (!e.isPrimary) return;
```

Then inside the `if (game.mode === MODES.PLAYING)` branch, replace the two lines with:

```js
        if (game.mode === MODES.PLAYING) {
          const tapX = e.clientX - rect.left;
          const tapY = e.clientY - rect.top;
          game.aimY = clamp(tapY, minY, maxY);

          if (e.pointerType === 'touch') {
            const dtTap = e.timeStamp - game.lastTapTime;
            const distTap = Math.hypot(tapX - game.lastTapX, tapY - game.lastTapY);
            if (dtTap < RUN.DOUBLE_TAP_MS && distTap < RUN.DOUBLE_TAP_MAX_DIST) {
              setBoost(true);
              game.lastTapTime = 0;
            } else {
              game.lastTapTime = e.timeStamp;
              game.lastTapX = tapX;
              game.lastTapY = tapY;
            }
          }
          return;
        }
```

Why:
- `e.pointerType === 'touch'` keeps desktop mouse clicks from accidentally triggering boost.
- `distTap < RUN.DOUBLE_TAP_MAX_DIST` lets you tap high then tap low quickly to dodge rocks without misfiring boost.
- Resetting `lastTapTime = 0` after a double-tap stops a triple-tap from re-triggering.
- Tapping `‹` returns you to regular speed cleanly.

> **Checkpoint:** In Touch Simulation mode, start a run. Double-tap the same spot → boost turns on (`»` highlights blue, speed lines appear). Tap `‹` → boost turns off (`‹` highlights gold). Tap `×` in the top-left → exits back to idle.

---

### Level 6: Responsive Canvas HUD & Fair Mobile Speed

**Step 20: Scale horizontal scroll speed on narrow screens**
In `updateGame(dt)`, right above `const v = game.speed * game.boostMul;`, add:

```js
        const widthScale = clamp(W / RUN.SPEED_REF_WIDTH, RUN.MOBILE_SPEED_MIN_SCALE, 1);
        const v = game.speed * game.boostMul * widthScale;
```

And replace the old `const v = game.speed * game.boostMul;` line with those two lines.

Why: On desktop (`W >= 900`), `widthScale` is `1` (zero change). On a 375px phone, `widthScale` is `0.55`, giving players enough reaction time to actually dodge rocks across a shorter runway.

**Step 21: Pause cleanly if the mobile browser goes to background**
Near the bottom of `initCometSky()`, add:

```js
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) last = performance.now();
      });
```

Why: When a phone user switches to WhatsApp and comes back, `last` resets cleanly instead of feeding a stale frame delta.

**Step 22: Make `drawHud()` responsive so mobile never clips or overlaps**
Replace `drawHud()` in [index.html](file:///Users/emmanuelcorpusavila/Documents/Dev/Portfolio/index.html) with this compact-aware version:

```js
      function drawHud() {
        const isCompact = W < RUN.COMPACT_WIDTH_PX;
        const padX = isCompact ? 10 : 16;
        const topY = isCompact ? 10 : 12;
        const lineGap = isCompact ? 14 : 20;
        const unit = isCompact ? LABELS.DISTANCE_UNIT_MOBILE : LABELS.DISTANCE_UNIT;

        ctx.save();
        ctx.font = isCompact ? FONTS.HUD_SCORE_MOBILE : FONTS.HUD_SCORE;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillStyle = COLORS.hudScore;
        ctx.fillText(`${Math.floor(game.distance)} ${unit}`, W - padX, topY);
        ctx.fillStyle = COLORS.hudBest;
        ctx.fillText(`${LABELS.BEST_PREFIX} ${game.best} ${unit}`, W - padX, topY + lineGap);

        if (game.boost && game.mode === MODES.PLAYING) {
          ctx.fillStyle = COLORS.hudBoost;
          ctx.fillText(LABELS.BOOST_BADGE, W - padX, topY + lineGap * 2);
        }

        /* HUD tip stays above bottom buttons on mobile and clamps to screen width */
        if (game.mode === MODES.PLAYING && game.time < RUN.TIP_SECONDS) {
          const a = Math.min(1, RUN.TIP_SECONDS - game.time) * RUN.TIP_MAX_ALPHA;
          const tipText = isTouchDevice ? LABELS.HUD_TIP_MOBILE : LABELS.HUD_TIP;
          const tipY = isCompact ? H - 46 : H - 12;

          ctx.font = isCompact ? FONTS.HUD_TIP_MOBILE : FONTS.HUD_OVERLAY_SUB;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillStyle = `rgba(${COLORS.hudTipRgb}, ${a})`;
          ctx.fillText(tipText, W / 2, tipY, W - 24);
        }

        /* Game over overlay */
        if (game.mode === MODES.OVER) {
          const retryText = isTouchDevice ? LABELS.RETRY_HINT_MOBILE : LABELS.RETRY_HINT;

          ctx.fillStyle = COLORS.hudOverlayBg;
          ctx.fillRect(0, 0, W, H);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = isCompact ? FONTS.HUD_OVERLAY_TITLE_MOBILE : FONTS.HUD_OVERLAY_TITLE;
          ctx.fillStyle = COLORS.hudOverlayTitle;
          ctx.fillText(game.newBest ? LABELS.NEW_BEST : LABELS.GAME_OVER, W / 2, H / 2 - 12, W - 24);
          ctx.font = isCompact ? FONTS.HUD_OVERLAY_SUB_MOBILE : FONTS.HUD_OVERLAY_SUB;
          ctx.fillStyle = COLORS.hudOverlaySub;
          ctx.fillText(retryText, W / 2, H / 2 + 10, W - 24);
        }

        ctx.restore();
      }
```

Why:
- Desktop (`W >= 640`) renders identically to your current HUD.
- Mobile (`W < 640`) uses smaller fonts (`11px` / `10px`), shorter `ly` unit, lifts the tip to `H - 46` (completely above the `‹`/`»` and `restart` buttons!), and clamps every centered string to `W - 24` so nothing ever clips off the edges.

> **Checkpoint:** Test at 375px width with Touch Simulation on. Score/best sit cleanly at top-right, `×` at top-left, `‹` and `»` at bottom-left, `restart` at bottom-right, and the fading tip floats cleanly above the bottom buttons with zero overlap or clipping.

---

### Level 7: Test on Real Phone & Ship

**Step 23: Run the mobile test checklist**
Start a quick local server on your Mac (`python3 -m http.server 8000 --bind 0.0.0.0`), open `http://<YOUR_MAC_IP>:8000` on your phone, and verify:
- [ ] Idle sky says `tap the sky to guide the comet` and pill says `tap to play a minigame` (no `P`, no `click`).
- [ ] Desktop browser still shows `click`, `<kbd>P</kbd>`, and full-sized `17px` HUD fonts.
- [ ] Tapping `tap to play a minigame` starts the run and changes the pill to `restart`.
- [ ] Tapping high then low quickly to dodge rocks does **not** accidentally trigger boost.
- [ ] Double-tapping the same spot turns boost on (`»` lights up blue, tail stretches, speed lines appear).
- [ ] Tapping `‹` returns to regular speed (`‹` lights up gold, speed lines fade).
- [ ] Tapping `»` also triggers boost without steering the comet to the bottom-left.
- [ ] Double-tapping rapidly never zooms the page in iOS Safari / Chrome Mobile.
- [ ] Dragging/tapping inside `#cometSky` while playing does not scroll the page.
- [ ] Tapping `×` in the top-left exits back to the wandering comet.
- [ ] Game-over screen says `tap to retry · × to exit`, and tapping after 0.6s restarts with eyes open.

**Step 24: Update your Change Logs & commit**
Add the new change entries at the top of `index.html` and `js/comet-constants.js` (using `/* ... */` only), wrap your blocks with `/*Change #N start*/` / `/*Change #N ends*/`, then commit:

```bash
git add index.html js/comet-constants.js docs/coding-guide/comet-runner/MOBILE_VERSION_GUIDE.md
git commit -m "feat: Mobile-responsive HUD, tap copy, speed controls, and exit button"
```

> **Checkpoint:** Play three rounds on your real phone without zooming the page, getting trapped in the footer, or squinting at clipped text.

---

## 7. Wrap-up

**What you built:** A mobile-ready Comet Runner that adapts copy dynamically (`tap` vs `click`), scales HUD fonts and obstacle speeds for small screens without changing desktop, adds minimalist `×` / `‹` / `»` HUD controls, supports proximity-safe double-tap boost, and blocks iOS zoom/selection quirks.

**Next ideas:**
- **Landscape safe-area padding**: Use `max(12px, env(safe-area-inset-left))` and `env(safe-area-inset-right)` so buttons clear the iPhone notch in landscape mode.
- **Haptic feedback**: Call `navigator.vibrate?.(35)` on Android when the comet bonks an asteroid (iOS Safari ignores it harmlessly).
- **Expand height on mobile while playing**: Grow `.comet-sky.is-playing` from `150px` to `210px` on small screens for extra dodging room.

*Now recruiters can lose to asteroids on the train, too.*
