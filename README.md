# Kineframe

> Pure-CSS `@keyframes` animation library with zero JavaScript. 119 free MIT animations in 4.88 KB gzip, plus 57 optional Pro FX.

## What's inside
- **176 pure-CSS `@keyframes` animations** across 8 categories (**119 Free Core**: attention seekers, fades, slides, zooms, rotations; **57 Pro FX**: clip-path reveals, elastic & back, UI states), with more animations coming soon.
- **Broad browser support:** Autoprefixed for `> 0.5%`, `last 4 versions`, `Firefox ESR`, `Safari >= 12`, `iOS >= 12`, `Android >= 7`, `Samsung >= 10`, and `not dead`, with `@supports` fallbacks for `clip-path`, `filter`, and 3D transforms.
- **No modern-only syntax:** Uses plain `transform: translate3d()/scale()/rotate()` and explicit `@keyframes` stops. Avoids `linear()`, required `@property`, `offset-path`, and `animation-timeline`.
- **Reduced motion included:** Built-in `@media (prefers-reduced-motion: reduce)` handling in the core stylesheet.
- **One file or single categories:** Load the full bundle (`dist/kineframe.min.css`), the unprefixed modern bundle (`dist/kineframe.modern.min.css`), or a single category file (`dist/categories/*.min.css`). External `.map` source maps ship alongside minified Free Core files.
- **CSS variables instead of `!important`:** Tune duration, delay, easing, iterations, distance, scale, angle, and blur directly in CSS or inline HTML.

## Quick start

### npm
```bash
npm install kineframe
```
```js
import 'kineframe';                    // Prefixed + minified (default)
import 'kineframe/modern/min';         // Unprefixed + minified
import 'kineframe/categories/fades/min'; // Single standalone category
```

### CDN (jsDelivr / unpkg)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/kineframe@1.5.1/dist/kineframe.min.css" />
<!-- or -->
<link rel="stylesheet" href="https://unpkg.com/kineframe@1.5.1/dist/kineframe.min.css" />
```

### HTML drop-in
```html
<link rel="stylesheet" href="./dist/kineframe.min.css" />

<div class="kf-fade-in-up">Fades in cleanly</div>
<button class="kf-pulse kf-slow kf-infinite">Get started</button>
```

### Single category import (optional)
You don't need to link category files in HTML. Just load `dist/kineframe.min.css`. Grab a file from `dist/categories/` only if a page needs one category:
```css
@import "kineframe/categories/fades";
@import "kineframe/categories/slides/min";
```

### Customize with CSS variables
```html
<div
  class="kf-slide-in-right"
  style="--kf-duration: 0.9s; --kf-delay: 0.2s; --kf-distance: 64px;"
>
  Custom timing
</div>
```

## Utility modifiers
- **Speed:** `kf-instant`, `kf-faster`, `kf-fast`, `kf-normal`, `kf-slow`, `kf-slower`, `kf-ultra-slow`
- **Delay:** `kf-delay-1` (0.1s) through `kf-delay-10` (1.0s), plus `kf-delay-15`, `kf-delay-20`, `kf-delay-30`
- **Easing:** `kf-ease-linear`, `kf-ease-in`, `kf-ease-out`, `kf-ease-in-out`, `kf-ease-spring`, `kf-ease-bounce`, `kf-ease-snappy`, `kf-ease-smooth`
- **Repeat & control:** `kf-once`, `kf-repeat-2`, `kf-repeat-3`, `kf-infinite`, `kf-alternate`, `kf-alternate-reverse`, `kf-reverse`, `kf-forwards`, `kf-backwards`, `kf-both`, `kf-paused`, `kf-running`
- **Intensity & hints:** `kf-dist-sm`, `kf-dist-lg`, `kf-dist-xl`, `kf-gpu`, `kf-3d`, `kf-origin-center`, `kf-origin-top`, `kf-origin-bottom`, `kf-origin-left`, `kf-origin-right`

## Compatibility tiers (in `manifest.json`)
- **Tier A (`universal`):** Pure `transform` and `opacity` (compositor-friendly, works across browsers).
- **Tier B (`prefixed-fallback`):** Uses `clip-path`, `filter`, 3D `perspective`, or SVG strokes with `-webkit-` prefixes and `@supports` fallbacks.

## Docs & live playground
- **Playground:** [kineframe.netlify.app](https://kineframe.netlify.app/) (browse, search, filter by tier, test timing/easing, and copy HTML/CSS snippets). You can also open `demo/index.html` locally.
- **Docs:** [kineframe.netlify.app/docs/](https://kineframe.netlify.app/docs/) (install options, bundle sizes, variables, modifiers, browser support, and troubleshooting) or [DOCUMENTATION.md](https://github.com/AmitDeka/Kineframe/blob/main/DOCUMENTATION.md).
- **Cheat sheet:** [kineframe.netlify.app/cheatsheet/](https://kineframe.netlify.app/cheatsheet/) (all 176 classes on one printable page).

## Free vs. Pro
- **Free Core (`$0`, MIT):** `119` animations across `5` categories in `dist/kineframe.min.css` (`4.88 KB` gzip).
- **Kineframe Pro (`$15` one-time):** Adds `57` Pro FX (`clip-reveals`, `elastic-back`, `ui-states`) in a private zip. [Get Kineframe Pro on Gumroad](https://codeblocstudio.gumroad.com/l/kineframe-pro).
  - `dist/kineframe-all.min.css`: Free + Pro + base helpers *(1 file, easiest for new projects)*
  - `dist/kineframe-pro.addon.min.css`: Pro FX only *(add right after Free `kineframe.min.css`)*
  - `dist/kineframe-pro.min.css`: Pro FX + base helpers *(no Free Core classes)*

## Development
```bash
npm install
npm run build   # Builds dist/ bundles, source maps, category files, and manifest.json
npm run check   # Checks keyframes, browser-support rules, bundle sizes, and leaks
```
