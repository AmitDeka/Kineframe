# Kineframe Documentation (v1.5.1)

Complete guide to installing, configuring, customizing, and shipping **Kineframe** — a pure-CSS `@keyframes` animation library with **176 animations across 8 categories** (`119` Free Core + `57` Pro FX), zero JavaScript dependency, broad cross-browser compatibility, and more animations coming in future updates.

---

## Table of Contents

1. [Overview & Metrics](#1-overview--metrics)
2. [Installation](#2-installation)
3. [Choosing the Right Bundle](#3-choosing-the-right-bundle)
4. [Basic Usage](#4-basic-usage)
5. [CSS Custom Properties (Tokens)](#5-css-custom-properties-tokens)
6. [Complete Utility & Modifier Reference](#6-complete-utility--modifier-reference)
7. [Category Reference (176 Animations)](#7-category-reference-176-animations)
8. [Triggering & Replaying Animations](#8-triggering--replaying-animations)
9. [Vanilla CSS, npm & CDN Delivery](#9-vanilla-css-npm--cdn-delivery)
10. [Browser Compatibility & Fallback Strategy](#10-browser-compatibility--fallback-strategy)
11. [Accessibility (`prefers-reduced-motion`)](#11-accessibility-prefers-reduced-motion)
12. [Performance Best Practices](#12-performance-best-practices)
13. [Building, Customizing & Verifying](#13-building-customizing--verifying)
14. [Troubleshooting & FAQ](#14-troubleshooting--faq)

---

## 1. Overview & Metrics

- **Total animations (v1.5.1):** `176` `.kf-*` classes (`178` `@keyframes`, including 2 self-contained `@supports` fallbacks)
- **Categories:** `8` modular stylesheets (`5` Free Core + `3` Pro FX)
- **Compatibility Tiers:**
  - **Tier A (`universal`):** `153` animations using pure `transform` and `opacity`
  - **Tier B (`prefixed-fallback`):** `23` animations using `clip-path`, `filter`, 3D `perspective`, SVG strokes, shadows, or background paint — shipped with `-webkit-` prefixes and safe fallbacks
- **Open-Core Split:** `119` Free Core animations (`5` categories) / `57` Pro FX animations (`3` categories) — more animations coming in future updates
- **Runtime JS:** `0 KB` (100% pure CSS)
- **Class Prefix:** `kf-`

---

## 2. Installation

### Option A — Direct HTML `<link>` (Zero Build)
Copy `dist/kineframe.min.css` into your project and include it in `<head>`:

```html
<link rel="stylesheet" href="./dist/kineframe.min.css" />
```

### Option B — CDN (after publishing to npm/GitHub)
```html
<!-- jsDelivr -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/kineframe@1.5.1/dist/kineframe.min.css" />

<!-- unpkg -->
<link rel="stylesheet" href="https://unpkg.com/kineframe@1.5.1/dist/kineframe.min.css" />
```

### Option C — npm / pnpm / yarn
```bash
npm install kineframe
```

Then import inside your JS/TS entry file or CSS:

```js
// Broad cross-browser prefixed bundle (default)
import 'kineframe';

// Unprefixed evergreen-only bundle
import 'kineframe/modern/min';

// Single standalone category
import 'kineframe/categories/fades/min';
```

```css
/* Inside CSS */
@import "kineframe/min";
@import "kineframe/categories/slides/min";
```

### Option D — Self-Hosted Individual Categories
Copy only the files you need from `dist/categories/`:

```html
<link rel="stylesheet" href="./dist/categories/fades.min.css" />
<link rel="stylesheet" href="./dist/categories/slides.min.css" />
```

> **Note:** Every category bundle is self-contained (including its own `@supports` fallbacks), so animation classes work standalone without loading the full library. To also use modifier classes like `.kf-fast` or `.kf-delay-2`, include the full bundle or import `src/_modifiers.css`.

---

## 3. Choosing the Right Bundle

| File | Prefixed? | Minified? | Size (Raw) | Size (Gzip) | Best For |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `dist/kineframe.min.css` | Yes | Yes | 50.15 KB | **4.88 KB** | Free Core (119 animations) — production worldwide (includes `.map`) |
| `dist/kineframe.css` | Yes | No | 60.65 KB | 5.83 KB | Debugging cross-browser prefixed output |
| `dist/kineframe.modern.min.css` | No | Yes | 50.12 KB | **4.87 KB** | Evergreen-only web apps (includes `.map`) |
| `dist/kineframe.modern.css` | No | No | 60.60 KB | 5.82 KB | Debugging clean unprefixed CSS |
| `dist/categories/*.min.css` | Yes | Yes | ~1–12 KB | ~0.5–2 KB | Ultra-lean pages needing only 1–2 categories |

### Kineframe Pro Bundles (Inside the `kineframe-pro-v1.5.0.zip` Package)

| Pro ZIP File | What’s Inside | Size (Raw / Gzip) | When to Use It |
| :--- | :--- | :---: | :--- |
| `dist/kineframe-all.min.css` | **Free + Pro + base helpers** (all 176) | 74.75 KB / **6.96 KB** | New project — drop in **1 file** and everything works (easiest) |
| `dist/kineframe-pro.addon.min.css` | **Only the 57 Pro FX** (no base helpers) | 24.64 KB / **2.43 KB** | Already using Free `kineframe.min.css`? Stack this underneath — same result as `all.min` without duplicating base code |
| `dist/kineframe-pro.min.css` | **Pro + base helpers** (only Pro, no Free) | 28.09 KB / **3.34 KB** | Only want the 57 Pro animations without the Free basics |

---

## 4. Basic Usage

Every animation class works **standalone** — you do **not** need a base class, though adding `.kf` is supported if you prefer explicit grouping:

```html
<!-- Standalone (shortest) -->
<h1 class="kf-fade-in-up">Welcome to Kineframe</h1>

<!-- With optional base class + modifiers -->
<button class="kf kf-pulse kf-slow kf-infinite">Get Started</button>

<!-- Fine-tuned via inline CSS custom properties -->
<div
  class="kf-slide-in-right"
  style="--kf-duration: 0.9s; --kf-delay: 0.25s; --kf-distance: 64px;"
>
  Custom entrance
</div>
```

### Category Usage Notes
- **Clip-Path Reveals (Pro FX):** Include self-contained `@supports` fallbacks to `opacity` + `scale3d` on older browsers without `clip-path: inset(0)` support.
- **Elastic & Back (Pro FX):** Spring and overshoot stops are baked directly into `@keyframes`, so no modern `linear()` easing is needed.
- **UI States (Pro FX):** Designed to drop straight onto toasts, modals, drawers, badges, buttons, and tooltips.
- **Core Transforms:** Classic `translate3d()`, `scale3d()`, and `rotate()` run on the compositor thread without layout thrashing.

---

## 5. CSS Custom Properties (Tokens)

### Per-Animation Override Tokens
These tokens are intentionally **not** set globally on `:root`, so each animation keeps its own curated default timing unless you override it via a modifier class or inline style:

| Custom Property | Example Value | Controls |
| :--- | :--- | :--- |
| `--kf-duration` | `0.8s`, `1200ms` | Animation length |
| `--kf-delay` | `0.2s`, `300ms` | Start delay |
| `--kf-easing` | `cubic-bezier(0.16, 1, 0.3, 1)` | Timing curve (use `cubic-bezier` or keywords) |
| `--kf-iterations` | `1`, `3`, `infinite` | Repeat count |
| `--kf-direction` | `normal`, `reverse`, `alternate` | Playback direction |
| `--kf-fill-mode` | `both`, `forwards`, `backwards`, `none` | Before/after state |
| `--kf-play-state` | `running`, `paused` | Play or pause state |

### Global Design Tokens (`src/_variables.css`)
Defined on `:root` and safe to override globally or per container:

| Custom Property | Default | Controls |
| :--- | :--- | :--- |
| `--kf-distance` | `32px` | Standard fade/slide travel distance |
| `--kf-distance-sm` | `16px` | Small travel distance token |
| `--kf-distance-lg` | `64px` | Large travel distance token |
| `--kf-distance-big` | `120px` | Distance for `*-big` fade variants |
| `--kf-scale-sm` | `0.92` | Subtle scale token |
| `--kf-scale` | `0.78` | Standard scale token |
| `--kf-scale-lg` | `1.15` | Enlarged scale token |
| `--kf-angle` | `180deg` | Default rotation angle token |
| `--kf-blur` | `12px` | Blur radius for `kf-blur-in` / `kf-blur-out` / `kf-blur-in-up` / `kf-blur-in-down` |
| `--kf-perspective` | `900px` | Perspective depth for `.kf-3d` helper |
| `--kf-accent` | `#1f47c8` | Accent color for border/outline animations |
| `--kf-glow-color` | `rgba(31, 71, 200, 0.5)` | Glow color for `kf-glow-pulse`, `kf-neon-flicker`, `kf-halo-expand`, `kf-neon-sign` |

#### Easing Curve Tokens
| Token | Value |
| :--- | :--- |
| `--kf-ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--kf-ease-out-cubic` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `--kf-ease-in-out-cubic` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `--kf-ease-spring-curve` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `--kf-ease-snappy-curve` | `cubic-bezier(0.2, 0.9, 0.3, 1.15)` |
| `--kf-ease-bounce-curve` | `cubic-bezier(0.28, 1.4, 0.42, 0.95)` |

#### Example: Rebrand Glow & Accent Colors Globally
```css
:root {
  --kf-accent: #10b981;
  --kf-glow-color: rgba(16, 185, 129, 0.55);
  --kf-blur: 10px;
}
```

---

## 6. Complete Utility & Modifier Reference

Modifier classes are loaded **after** all animation categories in the compiled bundle, so they override animation defaults cleanly without `!important`.

### Speed / Duration
| Class | `--kf-duration` |
| :--- | :--- |
| `.kf-instant` | `0.15s` |
| `.kf-faster` | `0.3s` |
| `.kf-fast` | `0.45s` |
| `.kf-normal` | `0.7s` |
| `.kf-slow` | `1.2s` |
| `.kf-slower` | `2s` |
| `.kf-ultra-slow` | `3.5s` |

### Delay / Stagger
| Class | `--kf-delay` |
| :--- | :--- |
| `.kf-delay-0` | `0s` |
| `.kf-delay-1` | `0.1s` |
| `.kf-delay-2` | `0.2s` |
| `.kf-delay-3` | `0.3s` |
| `.kf-delay-4` | `0.4s` |
| `.kf-delay-5` | `0.5s` |
| `.kf-delay-6` | `0.6s` |
| `.kf-delay-7` | `0.7s` |
| `.kf-delay-8` | `0.8s` |
| `.kf-delay-9` | `0.9s` |
| `.kf-delay-10` | `1s` |
| `.kf-delay-15` | `1.5s` |
| `.kf-delay-20` | `2s` |
| `.kf-delay-30` | `3s` |

### Easing Curves
| Class | `--kf-easing` |
| :--- | :--- |
| `.kf-ease-linear` | `linear` |
| `.kf-ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` |
| `.kf-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `.kf-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `.kf-ease-smooth` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `.kf-ease-snappy` | `cubic-bezier(0.2, 0.9, 0.3, 1.15)` |
| `.kf-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `.kf-ease-bounce` | `cubic-bezier(0.28, 1.4, 0.42, 0.95)` |

### Iteration Count
| Class | `--kf-iterations` |
| :--- | :--- |
| `.kf-once` | `1` |
| `.kf-repeat-2` | `2` |
| `.kf-repeat-3` | `3` |
| `.kf-repeat-5` | `5` |
| `.kf-infinite` | `infinite` |

### Direction
| Class | `--kf-direction` |
| :--- | :--- |
| `.kf-dir-normal` | `normal` |
| `.kf-reverse` | `reverse` |
| `.kf-alternate` | `alternate` |
| `.kf-alternate-reverse` | `alternate-reverse` |

### Fill Mode
| Class | `--kf-fill-mode` |
| :--- | :--- |
| `.kf-fill-none` | `none` |
| `.kf-forwards` | `forwards` |
| `.kf-backwards` | `backwards` |
| `.kf-both` | `both` |

### Play State & Hover Controls
| Class | Behavior |
| :--- | :--- |
| `.kf-paused` | Sets `--kf-play-state: paused` |
| `.kf-running` | Sets `--kf-play-state: running` |
| `.kf-hover-pause` | Pauses animation on `:hover` |
| `.kf-hover-play` | Starts paused and plays while hovered |

### Distance Modifiers
| Class | `--kf-distance` | `--kf-distance-big` |
| :--- | :--- | :--- |
| `.kf-dist-sm` | `16px` | `64px` |
| `.kf-dist-md` | `32px` | `120px` |
| `.kf-dist-lg` | `64px` | `180px` |
| `.kf-dist-xl` | `96px` | `260px` |

### Base, Transform-Origin & Performance Helpers (`src/_base.css`)
| Class | Purpose |
| :--- | :--- |
| `.kf` | Optional grouping class setting `animation-fill-mode` & `animation-play-state` tokens |
| `.kf-gpu` | Opt-in compositor hint (`backface-visibility: hidden; transform: translateZ(0); will-change: transform, opacity`) |
| `.kf-3d` | Sets `perspective: var(--kf-perspective, 900px)` and `transform-style: preserve-3d` on parent containers |
| `.kf-keep-motion` | Opt-out escape hatch under `prefers-reduced-motion: reduce` (use sparingly, e.g., critical progress spinners) |
| `.kf-origin-center` | `transform-origin: center center` |
| `.kf-origin-top` | `transform-origin: top center` |
| `.kf-origin-bottom` | `transform-origin: bottom center` |
| `.kf-origin-left` | `transform-origin: center left` |
| `.kf-origin-right` | `transform-origin: center right` |
| `.kf-origin-top-left` | `transform-origin: top left` |
| `.kf-origin-top-right` | `transform-origin: top right` |
| `.kf-origin-bottom-left` | `transform-origin: bottom left` |
| `.kf-origin-bottom-right` | `transform-origin: bottom right` |

---

## 7. Category Reference (176 Animations)

Browse, search, live-tweak, and copy any animation in [demo/index.html](demo/index.html) or consume the machine-readable catalog in [manifest.json](manifest.json). More categories are added in future updates.

> **Do I need to link category files?** No — just link `dist/kineframe.min.css` (Free) or `dist/kineframe-all.min.css` (Pro) in HTML. Individual `dist/categories/*.min.css` files are optional for pages needing only 1 category.

| Category ID | Display Name | Count | Open-Core Tag | Standalone File |
| :--- | :--- | :---: | :---: | :--- |
| `attention` | Attention Seekers | 30 | Free | `dist/categories/attention.min.css` |
| `fades` | Fades | 24 | Free | `dist/categories/fades.min.css` |
| `zooms` | Zooms & Scales | 24 | Free | `dist/categories/zooms.min.css` |
| `clip-reveals` | Clip-Path Reveals | 22 | Pro | Pro ZIP (`clip-reveals.min.css`) |
| `rotations` | Rotations & Rolls | 21 | Free | `dist/categories/rotations.min.css` |
| `slides` | Slides | 20 | Free | `dist/categories/slides.min.css` |
| `elastic-back` | Elastic & Back | 18 | Pro | Pro ZIP (`elastic-back.min.css`) |
| `ui-states` | UI & Component States | 17 | Pro | Pro ZIP (`ui-states.min.css`) |

---

## 8. Triggering & Replaying Animations

### Replay on Click / Event (Vanilla JS)
```js
function replay(el, className) {
  el.classList.remove(className);
  void el.offsetWidth; // Force reflow so browser restarts @keyframes
  el.classList.add(className);
}

const box = document.querySelector('#box');
replay(box, 'kf-shake-x');
```

### Scroll-Into-View Reveal (`IntersectionObserver`)
Because Kineframe intentionally avoids non-universal `animation-timeline`, pair it with a tiny `IntersectionObserver` for broad scroll-reveal support:

```js
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add(entry.target.dataset.kf);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('[data-kf]').forEach((el) => observer.observe(el));
```

```html
<section data-kf="kf-fade-in-up">Animates smoothly when scrolled into view.</section>
```

### Staggered Lists
```html
<ul>
  <li class="kf-fade-in-up kf-delay-1">Item 1</li>
  <li class="kf-fade-in-up kf-delay-2">Item 2</li>
  <li class="kf-fade-in-up kf-delay-3">Item 3</li>
</ul>
```

---

## 9. Vanilla CSS, npm & CDN Delivery

This release focuses on pure CSS delivery with zero build-tool lock-in. Dedicated framework and platform guides will be added in a future update.

### Vanilla HTML & CSS
Link `dist/kineframe.min.css` in `<head>` and apply any `.kf-*` class directly — no preprocessor, SCSS, or JS runtime required:

```html
<link rel="stylesheet" href="./dist/kineframe.min.css" />
<div class="kf-fade-in-up kf-fast">Ready</div>
```

### npm Package (`npmjs.com`)
Once published to npm, install with `npm install kineframe` and import the bundle you need via `package.json` subpath exports:

```js
import 'kineframe';                    // Prefixed + minified (default)
import 'kineframe/css';                // Prefixed + unminified
import 'kineframe/modern/min';         // Unprefixed + minified
import 'kineframe/categories/fades/min'; // Single standalone category
```

### CDNs (`jsDelivr`, `unpkg`, `cdnjs`)
- **jsDelivr & unpkg** mirror npm releases automatically once published (pin `@1.5.1` for immutable caching):
  - `https://cdn.jsdelivr.net/npm/kineframe@1.5.1/dist/kineframe.min.css`
  - `https://unpkg.com/kineframe@1.5.1/dist/kineframe.min.css`
- **cdnjs** uses manual submission with adoption thresholds and will follow after the npm release.

### Source Maps (`.map`)
All Free Core minified CSS files ship external source maps (`dist/kineframe.min.css.map`, `dist/kineframe.modern.min.css.map`, and `dist/categories/*.min.css.map`) pointing back to `src/`. Browsers only download `.map` files when DevTools is open, adding `0 KB` to regular page loads.

---

## 10. Browser Compatibility & Fallback Strategy

Configured via `.browserslistrc`:
```text
> 0.5%
last 4 versions
Firefox ESR
Safari >= 12
iOS >= 12
Android >= 7
Samsung >= 10
not dead
```

### How Compatibility Is Enforced
- **Verified Autoprefixer output** in Free Core `dist/kineframe.css` and `dist/kineframe.min.css`:
  - `-webkit-backface-visibility` (1 declaration)
- **Self-contained `@supports` fallbacks (Pro FX):**
  - `clip-reveals.css`: falls back to `opacity` + `scale3d` when `clip-path: inset(0)` isn't supported.
- **Disallowed non-universal syntax (verified by `npm run check`):**
  - No CSS `linear()` easing (spring/bounce/elastic stops are encoded directly in `@keyframes`)
  - No required Houdini `@property`
  - No scroll-driven `animation-timeline`
  - No `offset-path` motion paths
  - No standalone `translate`, `rotate`, or `scale` properties (classic `transform: translate3d(...) scale(...) rotate(...)` is used everywhere)

---

## 11. Accessibility (`prefers-reduced-motion`)

Kineframe automatically protects users who enable **Reduce Motion** in their OS/browser settings:

```css
@media (prefers-reduced-motion: reduce) {
  .kf,
  [class^="kf-"],
  [class*=" kf-"] {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
    transition-duration: 0.001ms !important;
  }

  .kf-keep-motion {
    animation-duration: var(--kf-duration, 1.2s) !important;
    animation-iteration-count: var(--kf-iterations, infinite) !important;
  }
}
```

Use `.kf-keep-motion` **only** when subtle ongoing motion conveys essential state (for example, an active loading indicator).

---

## 12. Performance Best Practices

- Prefer **Tier A** (`transform` + `opacity`) animations for large lists, scroll reveals, and mobile-first layouts.
- Apply `.kf-gpu` selectively on hero/complex elements — **do not** add `will-change` to hundreds of DOM nodes at once (hurts mobile Safari memory usage).
- For `box-shadow`, `filter`, or `clip-path` animations (Tier B), keep animated containers reasonably sized for smooth 60fps performance on budget Android devices.
- Import individual files from `dist/categories/*.min.css` whenever a page only needs a handful of animations.

---

## 13. Building, Customizing & Verifying

### Scripts (`package.json`)
```bash
npm install        # Install PostCSS, Autoprefixer, cssnano, and doiuse
npm run build      # Compile compat, modern, category bundles, manifest.json & demo/manifest-data.js
npm run check      # Validate keyframes, duplicates, banned syntax, prefixes, sizes & doiuse report
npm run verify     # Run build + check together
```

### Adding a New Animation
1. Add `@keyframes kf-my-effect` and `.kf-my-effect` to the matching file in `src/categories/*.css` using `var(--kf-*, <default>)` inside `animation:`.
2. Stick to classic `transform: translate3d() scale() rotate()` (and add a local `@supports` fallback if using `clip-path` or `filter`).
3. Run `npm run verify` — the new animation is automatically bundled, prefixed, minified, verified, added to `manifest.json`, and shown in `demo/index.html`.

### Changing the Class Prefix
The default prefix is `kf-` to avoid collisions. For white-label builds, update the prefix in `src/` and adjust the selector match in `scripts/build.mjs` and `scripts/check.mjs`, then rebuild with `npm run verify`.

---

## 14. Troubleshooting & FAQ

**Q: Why didn't `.kf-fast` or `.kf-delay-2` override my animation?**
Check that you loaded the **full** bundle (`dist/kineframe.min.css` or `dist/kineframe.modern.min.css`), not just an isolated category file (category files exclude `_modifiers.css` to stay tiny). Also ensure inline styles aren't overriding `--kf-duration`.

**Q: Why does an animation play once instead of looping?**
Entrances and exits default to `1` iteration. Add `.kf-infinite` (or `style="--kf-iterations: infinite"`).

**Q: Why does my element appear stuck invisible on an old browser or inside a test runner?**
Confirm `animation-fill-mode` is `both` or `forwards`, and check whether `prefers-reduced-motion` is enabled in the browser or OS (Kineframe collapses duration to `0.001ms` so elements settle cleanly at their end state).

**Q: Why does `demo/index.html` work without a local server?**
`npm run build` automatically writes `demo/manifest-data.js` alongside `manifest.json`, avoiding browser CORS restrictions on `file://` URLs.

**Q: Do I need JavaScript for Kineframe to run?**
No. Kineframe is 100% pure CSS `@keyframes`. JavaScript is only needed if you want to replay an animation on click or trigger it on scroll.
