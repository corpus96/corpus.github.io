# Dynamic Scroll Colors: Shuffling Your Portfolio Palette on Every Load


## 0. Has this been done before?

Yes. Shuffling a small array and interpolating scroll colors are solved problems — the trick is avoiding the classic `.sort(() => Math.random() - 0.5)` trap and not importing 50KB of libraries to shuffle four colors.

| Name | Link | What it does | Gap you could fill |
|---|---|---|---|
| array-shuffle | [sindresorhus/array-shuffle](https://github.com/sindresorhus/array-shuffle) (111 stars, MIT) | Pure Fisher-Yates shuffle that returns a new array without mutating the input | ESM npm package; needs a bundler or module loader, which breaks `file://` testing |
| Lodash (`_.shuffle`) | [lodash/lodash](https://github.com/lodash/lodash) (~61.5k stars, MIT) | General utility library with Fisher-Yates shuffle | Massive overkill to shuffle 4 palettes |
| GSAP ScrollTrigger | [greensock/GSAP](https://github.com/greensock/GSAP) (~33.3k stars) | Smooth scroll-linked background & element animations | Your `initPointCube()` already does custom RGB `lerp` + `smoothstep` + luminance-aware dot sprites |
| Mike Bostock: Fisher–Yates Shuffle | [bost.ocks.org/mike/shuffle/](https://bost.ocks.org/mike/shuffle/) | Visual proof of why naive JS shuffles are biased and why Fisher-Yates is uniform | Explanation only; you still wire it into your sections |

**Verdict: build it yourself.** Your scroll-interpolation engine in `initPointCube()` already handles any color order — even bright-to-dark and dark-to-bright transitions via `paintGlowSprite()`'s luminance check. You only need a 10-line Fisher-Yates shuffle and a clean constants file.

---

## 1. Summary

Every time the page loads, the **Main** section stays locked to your signature **Black + Gold** (`[0, 0, 0]`), while your four existing section palettes — **purple**, **blue**, **yellow**, and **red** (with their exact `bg`, `dot`, `base`, and `bloom` values unchanged) — are shuffled with Fisher-Yates and assigned to `stack`, `projects`, `trajectory`, and `profile`. The palettes and section IDs live in a frozen `js/theme-page-constants.js` file matching your `js/comet-constants.js` setup, and the existing 3D point-cloud scroll transitions blend smoothly between whichever order came up.

---

## 2. Limitations

**Feasibility: ~98%** (estimate, not a measured number)

- **Tech (100%)**: Pure vanilla JS (`Object.freeze`, array spread, Fisher-Yates loop). Zero libraries, works on `file://` and GitHub Pages.
- **Time (95%)**: ~30–45 minutes including testing and verifying uniform distribution. Estimate; add 10 minutes if you refresh 20 times just to admire the colors.
- **Cost (100%)**: \$0.
- **Legal (100%)**: 100% your own code and palettes.

| Limitation | Workaround |
|---|---|
| `Array.prototype.sort(() => Math.random() - 0.5)` looks shorter but produces biased distributions | Use a real Fisher-Yates backward swap loop (7 lines, $O(n)$, perfectly uniform) |
| Shuffling a frozen `Object.freeze` array in place throws a `TypeError` (or silently fails) | Copy first with `[...list]` inside `shuffleCopy()` so the constant array stays untouched |
| Pure randomness with 4 palettes (`4! = 24` orders) means you have a 1-in-24 chance (~4.2%) of getting the same order twice in a row | Expected behavior for pure Fisher-Yates; refresh again (or see Wrap-up for a `sessionStorage` no-repeat tweak) |
| If `js/theme-page-constants.js` fails to load, `initPointCube()` would throw a `ReferenceError` | Guard with `if (typeof THEME_CONFIG === 'undefined') return;` |
| Mid-transition colors between two new neighbors (e.g., yellow → blue or purple → red) look slightly different than the original sequence | Your existing `paintGlowSprite()` dynamically recalculates `brightFactor` from `bgLum` and `dotLum`, so dots stay readable against every intermediate blend |
| Adding a 5th scrollable section later without adding a 5th palette would produce `undefined` | Guard or slice to `Math.min(SECTION_IDS.length, SCROLL_PALETTES.length)` |

---

## 3. Concepts worth knowing

Watch for awareness, not memorization.

- **Fisher-Yates shuffle**: Why backward swapping gives every permutation an exact $1/n!$ chance. [How to shuffle an array (Fisher-Yates algorithm)](https://www.youtube.com/watch?v=4zx5bM2OcvA) (Inside code, ~6 min)
- **Immutability in JavaScript**: Why we freeze shared configs and copy arrays before mutating them. [Understanding Immutability in JavaScript](https://www.youtube.com/watch?v=DBZESPS-5mQ) (Deborah Kurata, ~10 min)
- **Array `.map()`**: Combining two parallel arrays (`SECTION_IDS` + `shuffled`) into `{ id, ...palette }` objects cleanly. [How to use map() filter() reduce()](https://www.youtube.com/watch?v=PojpwEbOQJg) (Coding2GO, ~12 min)
- **Lerp & Smoothstep**: How `initPointCube()` already blends smoothly between whichever two palettes sit adjacent to each other. [An In-Depth look at Lerp, Smoothstep, and Shaping Functions](https://www.youtube.com/watch?v=YJB1QnEmlTs) (SimonDev, ~9 min)

---

## 4. Tech stack

- **Vanilla JS (`js/theme-page-constants.js` + `index.html`)**: Matches your existing `js/comet-constants.js` architecture with zero build step.
- **Classic `<script src="...">` tag**: Works when double-clicking `index.html` over `file://` AND when deployed to GitHub Pages. (Alternative: `<script type="module">`, which fails on `file://` due to browser CORS rules.)
- **`Object.freeze()`**: Makes `THEME_CONFIG` immutable so nothing can accidentally overwrite your base color values at runtime.

---

## 5. Project structure

One new constants file under `js/`, matching `js/comet-constants.js`.

```text
Portfolio/
├── index.html                                           ← loads theme-page-constants.js + shuffles in initPointCube()
├── js/
│   ├── comet-constants.js                               ← existing comet minigame config
│   └── theme-page-constants.js                               ← NEW: frozen main theme, section IDs, and 4 palettes
└── docs/
    └── coding-guide/
        └── Colors-Visuals/
            └── DYNAMIC_COLORS_GUIDE.md                  ← you are here
```

How palettes get assigned on every page load:

```mermaid
flowchart LR
    A["THEME_CONFIG.SCROLL_PALETTES (frozen, 4 palettes)"] --> B["shuffleCopy(): copy [...list] + Fisher-Yates"]
    C["THEME_CONFIG.SECTION_IDS (stack, projects, trajectory, profile)"] --> D["SECTION_IDS.map((id, i) => { id, ...shuffled[i] })"]
    B --> D
    E["THEME_CONFIG.MAIN_THEME (locked: Black + Gold)"] --> F["THEMES = [MAIN_THEME, ...dynamicSections]"]
    D --> F
    F --> G["Existing updateTargetTheme() + paintGlowSprite()"]
```

---

## 6. The Steps

> **Repo convention reminder:** Use `/* ... */` comments only (never `//`), keep a Change Log at the top of every file you edit/create, and wrap changes with `/*Change #N start*/` / `/*Change #N ends*/`.

### Level 1: Setup & Create `js/theme-page-constants.js`

**Step 1: Confirm your branch and landmarks**
Verify you're on `feature/random-colors-in-page`:

```bash
git branch --show-current
```

Locate the two spots in [index.html](file:Portfolio/index.html) you'll touch later:
- Script include right beside `<script src="js/comet-constants.js"></script>` in [index.html](../../../index.html).
- `const THEMES = [...]` inside `initPointCube()` in [index.html](../../../index.html).

**Step 2: Create `js/theme-page-constants.js` with its Change Log header**
Create the file `js/theme-page-constants.js` and start it with your standard Change Log at the top of the file:

```js
/*
=====================================================================
Change Log - Theme Constants
=====================================================================
change no: #1
description: Extract scroll-reactive section color palettes and IDs into an immutable constants file
=====================================================================
*/
```

Why: Matches `js/comet-constants.js` so every `.js` file in `js/` follows the same structure.

**Step 3: Add `MAIN_THEME` and `SECTION_IDS` to `js/theme-page-constants.js`**
Below the header, open `THEME_CONFIG` with the locked Main palette and the ordered list of scrollable section IDs:

```js
/*Change #1 start*/
const THEME_CONFIG = Object.freeze({
  MAIN_THEME: Object.freeze({
    id: 'main', 
    name: 'black-gold',
    bg: Object.freeze([0, 0, 0]),
    dot: Object.freeze([240, 196, 80]),
    base: Object.freeze([200, 220, 255]),
    bloom: 0.90
  }),

  SECTION_IDS: Object.freeze([
    'stack',
    'projects',
    'trajectory',
    'profile'
  ]),
```

Why: Separating `MAIN_THEME` from `SECTION_IDS` makes the "Main stays Black + Gold" rule explicit in data, not hidden in an array index trick.

**Step 4: Add the 4 frozen `SCROLL_PALETTES` in `js/theme-page-constants.js`**
Right after `SECTION_IDS`, add your exact four existing palettes (unchanged RGB and bloom values) and close `THEME_CONFIG`:

```js
  SCROLL_PALETTES: Object.freeze([
    Object.freeze({
      name: 'purple',
      bg: Object.freeze([101, 54, 122]),
      dot: Object.freeze([66, 38, 87]),
      base: Object.freeze([66, 38, 87]),
      bloom: 0.00
    }),
    Object.freeze({
      name: 'blue',
      bg: Object.freeze([57, 82, 139]),
      dot: Object.freeze([227, 209, 159]),
      base: Object.freeze([227, 209, 159]),
      bloom: 0.30
    }),
    Object.freeze({
      name: 'yellow',
      bg: Object.freeze([237, 164, 0]),
      dot: Object.freeze([236, 210, 185]),
      base: Object.freeze([236, 210, 185]),
      bloom: 0.16
    }),
    Object.freeze({
      name: 'red',
      bg: Object.freeze([224, 11, 33]),
      dot: Object.freeze([44, 26, 26]),
      base: Object.freeze([44, 26, 26]),
      bloom: 0.00
    })
  ])
});
/*Change #1 ends*/
```

Why: Each palette keeps its `bg`, `dot`, `base`, and `bloom` bundled together so your hand-tuned contrast never breaks, and adding a `name` makes DevTools debugging effortless.

> **Checkpoint:** Run `node --check js/theme-page-constants.js` in the terminal. Zero errors.

---

### Level 2: Load `js/theme-page-constants.js` & Write the Pure Shuffle

**Step 5: Add a Change Log entry at the top of `index.html`**
At the top of [index.html](../../../index.html), add your next change number (e.g., `#8`) to the Change Log:

```html
=====================================================================
change no: #8
description: Randomize scroll section palette order on each page load via js/theme-page-constants.js
=====================================================================
```

**Step 6: Load `js/theme-page-constants.js` in `index.html`**
Right beside `<script src="js/comet-constants.js"></script>`, add:

```html
  <!-- Change #8 start: Shared scroll theme constants -->
  <script src="js/theme-page-constants.js"></script>
  <!-- Change #8 ends -->
```

Why: Classic `<script>` loads `THEME_CONFIG` globally before the inline `<script>` runs, and works identically on `file://` and GitHub Pages.

**Step 7: Guard `initPointCube()` against a missing config**
Inside `initPointCube()` in [index.html](../../../index.html), right at the top of the function, add:

```js
      /*Change #8 start*/
      if (typeof THEME_CONFIG === 'undefined') return;
      /*Change #8 ends*/
```

Why: Fails gracefully instead of crashing the page if the script tag is ever moved or missing.

**Step 8: Write `shuffleCopy(list)` (Fisher-Yates)**
Right above where `const THEMES = [...]` currently lives, add:

```js
      /*Change #8 start*/
      /* Pure Fisher-Yates shuffle: returns a new shuffled array without mutating input */
      function shuffleCopy(list) {
        const copy = [...list];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }
      /*Change #8 ends*/
```

Why: `[...list]` avoids mutating the frozen `SCROLL_PALETTES` array. Iterating backward from `length - 1` down to `1` and picking `j` in `[0, i]` guarantees every one of the 24 orderings has the exact same $1/24$ probability.

> **Checkpoint:** Save `index.html`. Nothing changes visually yet because `THEMES` still uses the old hardcoded array — reload to make sure there are zero console errors.

---

### Level 3: Build `THEMES` Dynamically

**Step 9: Write `buildShuffledThemes()`**
Right below `shuffleCopy(list)`, add:

```js
      /*Change #8 start*/
      /* Keeps Main locked to Black + Gold and assigns shuffled palettes to the remaining sections */
      function buildShuffledThemes() {
        const { MAIN_THEME, SECTION_IDS, SCROLL_PALETTES } = THEME_CONFIG;
        const shuffled = shuffleCopy(SCROLL_PALETTES);
        const count = Math.min(SECTION_IDS.length, shuffled.length);
        const dynamicSections = SECTION_IDS.slice(0, count).map((id, idx) => ({
          id,
          ...shuffled[idx]
        }));
        return [MAIN_THEME, ...dynamicSections];
      }
      /*Change #8 ends*/
```

Why: `SECTION_IDS` stays in top-to-bottom DOM order (`stack` → `projects` → `trajectory` → `profile`), while `shuffled[idx]` attaches a random palette to each section. `MAIN_THEME` stays pinned at index `0`.

**Step 10: Replace the hardcoded `THEMES` array**
Replace the existing `const THEMES = [ ... ];` block in [index.html](../../../index.html) with:

```js
      /*Change #8 start*/
      const THEMES = buildShuffledThemes();
      /*Change #8 ends*/
```

Why: Everything downstream (`curBg`, `targetBg`, `updateTargetTheme()`, `paintGlowSprite()`) already reads `THEMES` by `{ id, bg, dot, base, bloom }`, so zero changes are needed anywhere else in `initPointCube()`.

> **Checkpoint:** Open `index.html` in your browser.
>
> - Main is still **Black + Gold** (zero flash on load).
> - Scroll down through `stack`, `projects`, `trajectory`, and `profile` — notice the color order.
> - Refresh (`Cmd + R`) 3–4 times and scroll down again — the four sections take on a fresh random order every load, with smooth transitions between every pair of colors.

---

### Level 4: Verify & Ship

**Step 11: Verify syntax and uniformity**
Run `node --check` on your new file:

```bash
node --check js/theme-page-constants.js
```

Optional geeky check — run this one-liner in your terminal to verify your Fisher-Yates math across 24,000 shuffles (each of the 4 palettes should land in slot 0 roughly 6,000 times, ~25%):

```bash
node -e "
const names = ['purple','blue','yellow','red'];
const counts = Object.fromEntries(names.map(n => [n, 0]));
for (let k = 0; k < 24000; k++) {
  const c = [...names];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  counts[c[0]]++;
}
console.log(counts);
"
```

Why: Proves there is zero bias (unlike `.sort(() => Math.random() - 0.5)`).

**Step 12: Run through the manual checklist**
- [ ] Main always opens on Black + Gold with no color flash.
- [ ] Refreshing the page assigns a new random order to `stack`, `projects`, `trajectory`, and `profile`.
- [ ] All 4 original colors appear once per load (no duplicates, no missing color).
- [ ] Point-cloud dots stay readable against every color (bright stars on dark backgrounds, dark velvet orbs on bright yellow/red).
- [ ] Zero console errors in DevTools (`Cmd + Option + J`).
- [ ] Zero `//` comments in `js/theme-page-constants.js` or inside your Change `#8` blocks.

**Step 13: Commit on your feature branch**

```bash
git add index.html js/theme-page-constants.js docs/coding-guide/Colors-Visuals/DYNAMIC_COLORS_GUIDE.md
git commit -m "feat: Randomize scroll section palette order on page load"
```

> **Checkpoint:** `git status` is clean, and every reload on your portfolio gives the four sections a freshly shuffled coat of paint while keeping Main Black + Gold.

---

## 7. Wrap-up

**What you built:** An immutable `js/theme-page-constants.js` config paired with a pure Fisher-Yates shuffle that locks Main to Black + Gold and randomizes your four scroll-reactive palettes across the rest of the page on every load — without touching a single RGB value or rewriting the 3D point-cloud transition engine.

**Next ideas:**
- **No-repeat on refresh**: Store the last order's names (`shuffled.map(p => p.name).join(',')`) in `sessionStorage` and re-shuffle once if it matches the previous load.
- **Secret "shuffle now" button or key**: Press `C` (when not typing or playing Comet Runner) to re-run `THEMES` live and watch the current section smoothly ease into its new color.
- **Palette-aware accent tint**: Sync a CSS custom property (`--section-accent`) with the active shuffled palette so borders or badges subtly echo the current section color.

*Same four colors, 24 ways to pretend you redesigned your portfolio this weekend.*
