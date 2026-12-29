# Dynamic Comet Colors: Flying Through Color Zones in the Night Sky

*Because a blue comet dodging asteroids in one color is cute, but a comet shifting from violet to gold at warp speed is a portfolio flex.*

---

## 0. Has this been done before?

Yes. Dynamic palette shifts and WCAG contrast adjustments are common in game HUDs and generative art — usually pulled in via a color library that's ten times bigger than the math you actually need.

| Name | Link | What it does | Gap you could fill |
|---|---|---|---|
| chroma.js | [gka/chroma.js](https://github.com/gka/chroma.js) (~10.6k stars) | Color scales, luminance checks, and perceptual interpolation (`lab`/`oklch`) | ~14KB dependency when you only need ~35 lines of HSL + WCAG luminance math |
| Qix-/color | [Qix-/color](https://github.com/Qix-/color) (~4.9k stars, MIT) | Immutable color conversion and WCAG contrast calculation | Node/bundler-first package; breaks zero-build `file://` workflow |
| W3C WCAG Relative Luminance | [W3C Contrast Definition](https://www.w3.org/TR/WCAG21/#dfn-relative-luminance) | Official formula for measuring perceived brightness and contrast ratio | Spec only; you still need to lift dark hues without washing them out to gray |

**Verdict: build it yourself.** You already have `THEME_CONFIG.SCROLL_PALETTES` in [js/theme-page-constants.js](../../../js/theme-page-constants.js), a `dt`-driven animation loop, and radial/linear canvas gradients in `drawComet()`, `drawTail()`, and `drawSpeedLines()`. Forty lines of pure HSL + luminance math keeps your site zero-dependency and works offline over `file://`.

---

## 1. Summary

Every **200 light years** during a Comet Runner run, the comet smoothly shifts into the next color from `THEME_CONFIG.SCROLL_PALETTES` (shuffled fresh each run): **purple**, **blue**, **yellow**, and **red**. Its glowing halo, 3D spherical body, 3-layered ribbon tail, and boost speed lines all transition seamlessly in HSL space (no muddy gray midpoints!), while the HUD `boost »` badge and `»` button stay in their classic blue. Because raw purple (`#65367a`) and blue (`#39528b`) would vanish against the `#07090f` sky, a contrast lifter automatically boosts lightness in HSL while keeping vivid saturation — guaranteeing **> 5.6:1 contrast** against the dark sky and **> 5.3:1** behind the comet's `#10131c` eyes. Exiting back to idle (`Esc` or `×`) smoothly fades the comet back to your signature blue.

### Color Concept Mockups (Boost Mode)

Each concept below uses the exact contrast-lifted RGB values derived from `THEME_CONFIG.SCROLL_PALETTES`:

#### 1. Purple (`#65367a` → `#bd61e5` · Sky contrast `5.69:1` · Eye contrast `5.31:1`)
![Purple comet concept mockup in boost mode](./assets/comet-purple.svg)

#### 2. Blue (`#39528b` → `#5d86e5` · Sky contrast `5.69:1` · Eye contrast `5.31:1`)
![Blue comet concept mockup in boost mode](./assets/comet-blue.svg)

#### 3. Yellow (`#eda400` → `#eda400` · Sky contrast `9.39:1` · Eye contrast `8.76:1`)
![Yellow comet concept mockup in boost mode](./assets/comet-yellow.svg)

#### 4. Red (`#e00b21` → `#f6495a` · Sky contrast `5.71:1` · Eye contrast `5.32:1`)
![Red comet concept mockup in boost mode](./assets/comet-red.svg)

---

## 2. Limitations

**Feasibility: ~95%** (estimate, not a measured number)

- **Tech (95%)**: Plain Canvas 2D + small RGB/HSL/luminance helpers. Zero new libraries.
- **Time (95%)**: ~1–2 hours to type, verify contrast ratios, and test transitions across a few runs. Estimate; add 15 minutes if you keep boosting just to see yellow → purple.
- **Cost (100%)**: \$0.
- **Legal (100%)**: 100% your own code and palettes.

| Limitation | Workaround |
|---|---|
| Raw `SCROLL_PALETTES` purple (`#65367a`, `2.24:1`) and blue (`#39528b`, `2.61:1`) are too dark against the `#07090f` sky and `#10131c` eyes | Lift lightness in **HSL** until WCAG relative luminance hits `>= 0.25` (`>= 5.6:1` vs sky, `>= 5.3:1` vs eyes) without desaturating to gray |
| Linear RGB blending between complementary hues (e.g., purple → yellow or blue → red) dips into a dull, muddy gray middle | Interpolate in **shortest-arc HSL** (`lerpHsl`), keeping saturation and luminance bright on every intermediate frame |
| Mixing dark colors toward white in RGB washes them into dusty pastels | Raising `L` in HSL with a minimum saturation floor (`0.72`) preserves bright, candy-like comet hues |
| If `js/theme-page-constants.js` isn't loaded, `THEME_CONFIG` would be undefined | Fall back safely to `[DEFAULT_PALETTE]` when `typeof THEME_CONFIG === 'undefined'` |
| Users with `prefers-reduced-motion: reduce` might dislike constant color morphing | Snap palette transitions cleanly or keep easing gentle when `reduceMotion` is true |
| On game over, the comet shouldn't keep shifting colors while frozen | Only advance the target color zone while `game.mode === MODES.PLAYING` |

---

## 3. Concepts worth knowing

Watch for awareness, not memorization.

- **RGB vs HSL color spaces**: Why HSL lets you brighten dark hues without turning them gray, and why hue interpolation beats raw RGB. [Are You Making This Mistake With CSS Colors?](https://www.youtube.com/watch?v=EJtmfkKulNA) (Web Dev Simplified, ~7 min)
- **WCAG relative luminance & contrast ratio**: How perceived brightness works (`0.2126 R + 0.7152 G + 0.0722 B` in linear sRGB) so the comet and its eyes stay crisp. [How Color Contrast Actually Works | WCAG Explained from Zero](https://www.youtube.com/watch?v=2wDngtKN0mQ) (Saurabh Saini, ~9 min)
- **Canvas radial gradients**: How `createRadialGradient` paints the comet's 3D sphere and glowing halo. [HTML5 Canvas Radial Circular Gradient tutorial](https://www.youtube.com/watch?v=24XD7f4fTDM) (ifactner English, ~10 min)
- **Canvas linear gradients**: How `createLinearGradient` fades the 3-layered comet tail smoothly into the night sky. [JavaScript & Canvas : Linear Gradients](https://www.youtube.com/watch?v=VSA459YJdeg) (Idaho Coders, ~11 min)
- **Lerp & exponential smoothing**: How colors ease gently from one milestone to the next at any refresh rate. [An In-Depth look at Lerp, Smoothstep, and Shaping Functions](https://www.youtube.com/watch?v=YJB1QnEmlTs) (SimonDev, ~9 min)

---

## 4. Tech stack

- **Vanilla JS (`js/comet-constants.js`, `js/theme-page-constants.js`, `index.html`)**: Reuses your existing shared constants and canvas loop with zero new dependencies.
- **Canvas 2D API**: Dynamic `rgba(...)` stops fed into the existing `drawComet()`, `drawTail()`, and `drawSpeedLines()` functions.
- **Pure HSL + WCAG luminance math (~35 lines)**: Replaces external color libraries like `chroma.js` while working offline over `file://`.

---

## 5. Project structure

No new JS files needed — `initCometSky()` reads `THEME_CONFIG.SCROLL_PALETTES` directly from `js/theme-page-constants.js`.

```text
Portfolio/
├── index.html                                           ← color helpers + dynamic comet/tail/speed-line rendering
├── js/
│   ├── comet-constants.js                               ← color zone distance, easing, contrast thresholds, idle RGBs
│   └── theme-page-constants.js                          ← single source of truth for SCROLL_PALETTES
└── docs/
    └── coding-guide/
        └── comet-runner/
            ├── DYNAMIC_COLORS_COMET.md                  ← you are here
            └── assets/
                ├── comet-purple.svg
                ├── comet-blue.svg
                ├── comet-yellow.svg
                └── comet-red.svg
```

How a color flows from `SCROLL_PALETTES` onto the canvas every frame:

```mermaid
flowchart LR
    A["THEME_CONFIG.SCROLL_PALETTES (4 page palettes)"] --> B["deriveCometPalette(): lift L in HSL until relLum >= 0.25"]
    B --> C["startGame(): Fisher-Yates shuffle into game.colorOrder"]
    C --> D{"game.mode"}
    D -- "playing" --> E["zone = floor(distance / 200) % 4 -> targetHsl"]
    D -- "idle" --> F["DEFAULT_COMET_HSL (signature blue) -> targetHsl"]
    D -- "over" --> G["Freeze current color"]
    E --> H["Ease curHsl -> targetHsl via shortest-arc HSL lerp"]
    F --> H
    H --> I["Compute head / light / dark / outerMid RGBs"]
    I --> J["drawComet() + drawTail() + drawSpeedLines()"]
```

---

## 6. The Steps

> **Repo convention reminder:** Use `/* ... */` comments only (never `//`), update the Change Log at the top of `js/comet-constants.js` and `index.html`, and wrap changes with `/*Change #N start*/` / `/*Change #N ends*/`.

### Level 1: Add Dynamic Color Constants

**Step 1: Add color-zone and contrast tuning to `COMET_CONFIG.RUN`**
Open [js/comet-constants.js](../../../js/comet-constants.js). Inside `RUN`, add these constants at the bottom:

```js
    COLOR_ZONE_DISTANCE: 200,
    COLOR_EASING: 2.2,
    COLOR_MIN_LUM: 0.25,
    COLOR_MIN_SAT: 0.72,
    COLOR_LIGHT_SHIFT: 0.18,
    COLOR_DARK_SHIFT: 0.16
```

Why: Every 200 light years triggers the next color zone. `COLOR_MIN_LUM: 0.25` guarantees `>= 5.6:1` contrast against `#07090f` and `>= 5.3:1` against the `#10131c` eyes.

**Step 2: Add the signature idle blue RGB to `COMET_CONFIG.COLORS`**
In [js/comet-constants.js](../../../js/comet-constants.js), inside `COLORS`, add:

```js
    idleHeadRgb: Object.freeze([95, 155, 255]),
```

Why: Your original `#5f9bff` comet head in RGB form, so the idle mode uses the exact same HSL pipeline to fade smoothly back to blue when you exit a run.

> **Checkpoint:** Run `node --check js/comet-constants.js`. Zero errors.

---

### Level 2: Color Math & Contrast Lifter

From here on, all edits go inside `initCometSky()` in [index.html](../../../index.html).

**Step 3: Add `relLum(rgb)` for WCAG relative luminance**
Right below `const clamp = ...;`, add:

```js
      /* WCAG sRGB relative luminance (0 = black, 1 = white) */
      function relLum(rgb) {
        const linear = rgb.map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      }
```

Why: Human eyes see green much brighter than blue. Raw RGB averages lie; WCAG luminance tells you whether a color actually pops on a dark sky.

**Step 4: Add `rgbToHsl(rgb)` and `hslToRgb(hsl)`**
Right below `relLum(rgb)`, add:

```js
      function rgbToHsl(rgb) {
        const r = rgb[0] / 255;
        const g = rgb[1] / 255;
        const b = rgb[2] / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        const l = (max + min) / 2;
        let h = 0;
        let s = 0;
        if (d) {
          s = d / (1 - Math.abs(2 * l - 1));
          if (max === r) h = ((g - b) / d) % 6;
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h = (h * 60 + 360) % 360;
        }
        return [h, s, l];
      }

      function hslToRgb(hsl) {
        const [h, s, l] = hsl;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60) [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];
        return [
          Math.round((r + m) * 255),
          Math.round((g + m) * 255),
          Math.round((b + m) * 255)
        ];
      }
```

Why: Converting to HSL lets us raise brightness for contrast and interpolate hues cleanly around the color wheel.

**Step 5: Add `liftToSkyContrast(rgb)`**
Right below `hslToRgb(hsl)`, add:

```js
      /* Lifts dark palette hues in HSL until they clear COLOR_MIN_LUM on the dark sky */
      function liftToSkyContrast(rgb) {
        const [h, s, l] = rgbToHsl(rgb);
        const sat = Math.max(s, RUN.COLOR_MIN_SAT);
        if (relLum(hslToRgb([h, sat, l])) >= RUN.COLOR_MIN_LUM) {
          return [h, sat, l];
        }
        let lo = l;
        let hi = 0.85;
        for (let i = 0; i < 16; i++) {
          const mid = (lo + hi) / 2;
          if (relLum(hslToRgb([h, sat, mid])) < RUN.COLOR_MIN_LUM) lo = mid;
          else hi = mid;
        }
        return [h, sat, hi];
      }
```

Why: A 16-step binary search finds the exact minimum lightness `L` that clears `0.25` luminance — purple (`#65367a`) lifts to vivid `#bd61e5`, blue (`#39528b`) lifts to `#5d86e5`, red (`#e00b21`) lifts to `#f6495a`, and yellow (`#eda400`) passes untouched!

**Step 6: Add `hslToCometTones(hsl)` and `easeHsl(cur, target, alpha)`**
Right below `liftToSkyContrast(rgb)`, add:

```js
      /* Derives bright highlight, mid body, dark rim, and tail mid-tone from one HSL color */
      function hslToCometTones(hsl) {
        const [h, s, l] = hsl;
        const head = hslToRgb([h, s, l]);
        const light = hslToRgb([h, Math.min(1, s * 0.95), Math.min(0.9, l + RUN.COLOR_LIGHT_SHIFT)]);
        const dark = hslToRgb([h, Math.min(1, s * 1.05), Math.max(0.22, l - RUN.COLOR_DARK_SHIFT)]);
        const outerMid = hslToRgb([h, s * 0.42, Math.max(0.25, l * 0.55)]);
        return { head, light, dark, outerMid };
      }

      /* Smooth shortest-arc HSL interpolation (avoids muddy gray RGB midpoints) */
      function easeHsl(cur, target, alpha) {
        let dh = ((target[0] - cur[0] + 540) % 360) - 180;
        cur[0] = (cur[0] + dh * alpha + 360) % 360;
        cur[1] += (target[1] - cur[1]) * alpha;
        cur[2] += (target[2] - cur[2]) * alpha;
      }

      const rgbStr = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      const rgbaStr = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
```

Why: Wrapping the hue delta `dh` into `[-180, 180]` means red (`354°`) blends to yellow (`42°`) through warm orange (`+48°`), never backward through green and blue!

> **Checkpoint:** Save `index.html` and reload. Zero console errors (nothing calls the helpers yet).

---

### Level 3: Build & Shuffle the Comet Color Cycle

**Step 7: Pre-compute the idle blue + lifted `SCROLL_PALETTES` list**
Right below `rgbaStr`, add:

```js
      const DEFAULT_COMET_HSL = rgbToHsl(COLORS.idleHeadRgb);

      function buildCometZones() {
        if (typeof THEME_CONFIG === 'undefined' || !THEME_CONFIG.SCROLL_PALETTES) {
          return [DEFAULT_COMET_HSL];
        }
        return THEME_CONFIG.SCROLL_PALETTES.map((p) => liftToSkyContrast(p.bg));
      }

      function shuffleHslList(list) {
        const copy = list.map((hsl) => [...hsl]);
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      const COMET_ZONES = buildCometZones();
      const curHsl = [...DEFAULT_COMET_HSL];
      let targetHsl = DEFAULT_COMET_HSL;
      let curTones = hslToCometTones(curHsl);
```

Why: Luminance binary search runs **once** on page load (not 60 times a second!). Every frame only does cheap HSL easing and 4 RGB conversions.

**Step 8: Store the shuffled order per run in `game`**
Inside the `const game = { ... };` object, add:

```js
        colorOrder: [],
```

Inside `startGame()`, add:

```js
        game.colorOrder = shuffleHslList(COMET_ZONES);
        targetHsl = game.colorOrder[0];
```

Inside `exitGame()`, add:

```js
        targetHsl = DEFAULT_COMET_HSL;
```

Why: Each run shuffles the 4 colors freshly and starts easing into zone 0; exiting back to idle sets `targetHsl` back to your signature blue so it fades back smoothly instead of snapping.

**Step 9: Update the active color every frame**
Add a small helper right below `exitGame()`:

```js
      function updateCometColor(dt) {
        if (game.mode === MODES.PLAYING && game.colorOrder.length) {
          const zoneIdx = Math.floor(game.distance / RUN.COLOR_ZONE_DISTANCE) % game.colorOrder.length;
          targetHsl = game.colorOrder[zoneIdx];
        } else if (game.mode === MODES.IDLE) {
          targetHsl = DEFAULT_COMET_HSL;
        }
        const alpha = reduceMotion ? 1 : 1 - Math.exp(-dt * RUN.COLOR_EASING);
        easeHsl(curHsl, targetHsl, alpha);
        curTones = hslToCometTones(curHsl);
      }
```

Then call `updateCometColor(dt);` inside `frame(now)` right after the `if (game.mode === MODES.IDLE) { update(dt, t); } else { updateGame(dt); }` block (skip calling it when `game.mode === MODES.OVER` if you want the color frozen on bonk: `if (game.mode !== MODES.OVER) updateCometColor(dt);`).

Why: Calling it once in `frame()` handles both playing transitions and the smooth fade back to blue in idle mode.

> **Checkpoint:** Start a run and watch DevTools (`console.log` temporarily if desired) — `curTones` updates smoothly as `game.distance` crosses 200, 400, 600, 800 light years. Visually nothing shifts until Level 4 wires the drawing functions.

---

### Level 4: Paint the Comet, Tail, and Boost Speed Lines Dynamically

**Step 10: Recolor `drawComet()` with `curTones`**
In `drawComet()`, replace the hardcoded halo glow and body gradient stops:

```js
        /* Soft glow */
        const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.8);
        glow.addColorStop(0, rgbaStr(curTones.head, 0.38));
        glow.addColorStop(1, rgbaStr(curTones.head, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
        ctx.fill();

        /* Body */
        const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        body.addColorStop(0, rgbStr(curTones.light));
        body.addColorStop(0.55, rgbStr(curTones.head));
        body.addColorStop(1, rgbStr(curTones.dark));
```

Why: Keeps the glossy white specular highlight, cute `#10131c` eyes, pink cheeks, and dark outline intact while smoothly morphing the sphere and halo.

**Step 11: Recolor all 3 ribbons in `drawTail(t)`**
In `drawTail(t)`, replace the three `drawRibbon(...)` color stop arrays with `curTones`:

```js
        /* Outer swoosh */
        drawRibbon(r * 6.4 * k, 0.95, 0.0, [
          [0, rgbaStr(curTones.dark, 0.58)],
          [0.45, rgbaStr(curTones.outerMid, 0.42)],
          [1, 'rgba(42, 46, 56, 0)']
        ], t, 0);
        /* Mid swoosh (offset to one side) */
        drawRibbon(r * 5.2 * k, 0.62, 0.55, [
          [0, rgbaStr(curTones.head, 0.78)],
          [0.6, rgbaStr(curTones.outerMid, 0.35)],
          [1, 'rgba(42, 46, 56, 0)']
        ], t, 1.7);
        /* Light inner swoosh (offset to the other side) */
        drawRibbon(r * 4.0 * k, 0.36, -0.5, [
          [0, rgbaStr(curTones.light, 0.75)],
          [1, rgbaStr(curTones.head, 0)]
        ], t, 3.4);
```

Why: All three tapered ribbons stay rich and luminous on the dark sky and automatically stretch longer during boost (`k`).

**Step 12: Recolor boost speed lines in `drawSpeedLines()`**
In `drawSpeedLines()`, replace the `ctx.strokeStyle` line with:

```js
        ctx.strokeStyle = rgbaStr(curTones.light, 0.30 * k);
```

And leave `drawHud()`'s `boost »` badge and `.comet-ctrl-boost.is-active` untouched so the HUD stays consistent in blue.

Why: Uses `curTones.light` (the brightest tone of the active zone) so the boost streaks are clearly visible against `#07090f` for every color — lavender, ice-blue, warm gold, and coral-red.

**Step 13: Optional — match idle/playing shed sparkles in `drawSparks()`**
In `drawSparks()`, change the non-gold sparkle color from hardcoded blue to `rgbaStr(curTones.light, a)`:

```js
        const color = s.gold ? `rgba(253, 230, 138, ${a})` : rgbaStr(curTones.light, a);
```

Why: Keeps the tiny trailing sparkles coherent while fading back to blue after you exit a run.

> **Checkpoint:** Start a run and double-tap `→` (or `»` on mobile) to boost past 200, 400, 600, and 800 light years.
>
> - The comet body, halo glow, 3-layer tail, and boost speed lines smoothly cross-fade through purple, blue, yellow, and red in a fresh shuffled order.
> - No muddy gray midpoints appear during transitions.
> - The comet's eyes and smile remain crisp on every color, and every tail glows clearly against the dark sky.
> - The `boost »` HUD label and active `»` button stay blue.
> - Press `Esc` (or `×`) → the comet smoothly fades back to your original signature blue while wandering.

---

### Level 5: Verify & Ship

**Step 14: Run the test checklist**
- [ ] Run `node --check js/comet-constants.js` and `node --check js/theme-page-constants.js` — zero syntax errors.
- [ ] Idle mode opens on your signature blue comet (`#5f9bff`).
- [ ] Starting a run transitions smoothly into the first shuffled `SCROLL_PALETTES` color.
- [ ] Crossing every 200 light years smoothly shifts to the next color (boost reaches new colors faster).
- [ ] Crashing freezes the current color cleanly; restarting shuffles a new color order.
- [ ] Exiting (`Esc` or `×`) fades smoothly back to signature blue.
- [ ] Test at 375px mobile width — speed lines, comet, and tail stay crisp with zero overlap.
- [ ] Zero `//` comments in any new/edited blocks, and Change Log updated at the top of `index.html` and `js/comet-constants.js`.

**Step 15: Commit**

```bash
git add index.html js/comet-constants.js docs/coding-guide/comet-runner/DYNAMIC_COLORS_COMET.md docs/coding-guide/comet-runner/assets/
git commit -m "feat: Dynamic contrast-safe comet, tail, and boost colors from SCROLL_PALETTES"
```

> **Checkpoint:** Play a run past 800 light years and watch your comet cruise through all four portfolio colors without ever blending into the dark sky.

---

## 7. Wrap-up

**What you built:** A zero-dependency HSL + WCAG contrast color system that connects Comet Runner directly to `THEME_CONFIG.SCROLL_PALETTES`. Every 200 light years, the comet's body, glow, 3-layer ribbon tail, and boost speed lines glide smoothly into the next shuffled portfolio color — bright enough to pop on `#07090f`, gentle enough to keep its cute face legible, and fading gracefully back to classic blue whenever you exit.

**Next ideas:**
- **Zone-change burst**: Emit a quick ring of colored sparkles from the comet whenever `zoneIdx` increments at each 200 ly milestone.
- **Sync with current page scroll color**: On entering idle mode, subtly tint the wandering comet's outer glow to match whichever shuffled color landed on the `profile` section right above the footer.
- **OKLCH upgrade**: Swap `rgbToHsl`/`hslToRgb` for OKLCH if you ever want even smoother perceptual brightness transitions across hues.

*Your comet now has four outfits and better WCAG contrast than half the web.*
