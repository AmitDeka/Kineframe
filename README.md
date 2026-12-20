# Kineframe

> A massive, pure-CSS `@keyframes` animation library engineered for universal cross-browser compatibility, GPU-composited performance, and zero JavaScript overhead.

## Highlights
- **176 Pure-CSS `@keyframes` Animations** across 8 curated categories (**119 Free Core**: attention seekers, fades, slides, zooms, rotations; **57 Pro FX**: clip-path reveals, elastic & back, UI states) — more animations coming in future updates.
- **Broad Browserslist Coverage:** Autoprefixed for `> 0.5%`, `last 4 versions`, `Firefox ESR`, `Safari >= 12`, `iOS >= 12`, `Android >= 7`, `Samsung >= 10`, `not dead` — with `@supports` fallbacks for `clip-path`, `filter`, and 3D transforms.
- **No Bleeding-Edge Breakage:** Built with classic `transform: translate3d()/scale()/rotate()`, explicit `@keyframes` stops instead of `linear()`, no required `@property`, `offset-path`, or `animation-timeline`.
- **Accessible by Default:** Built-in `@media (prefers-reduced-motion: reduce)` handling.
- **Standalone or Modular:** Use the full bundle (`dist/kineframe.min.css`), the slim evergreen bundle (`dist/kineframe.modern.min.css`), or individual category files (`dist/categories/*.min.css`).
- **Tunable via CSS Custom Properties:** Customize duration, delay, easing, iterations, distance, scale, angle, and blur directly in CSS or HTML without `!important`.

## Quick Start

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
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/kineframe@1.5.0/dist/kineframe.min.css" />
<!-- or -->
<link rel="stylesheet" href="https://unpkg.com/kineframe@1.5.0/dist/kineframe.min.css" />
```

### HTML Drop-In
```html
<link rel="stylesheet" href="./dist/kineframe.min.css" />

<div class="kf-fade-in-up">Smooth entrance</div>
<button class="kf-pulse kf-slow kf-infinite">Get Started</button>
```

### Individual Category Import (Optional)
You don’t need to link category files in HTML — just link `dist/kineframe.min.css`. Individual files are only for pages wanting a single category:
```css
@import "kineframe/categories/fades";
@import "kineframe/categories/slides/min";
```

### Customize with CSS Custom Properties
```html
<div
  class="kf-slide-in-right"
  style="--kf-duration: 0.9s; --kf-delay: 0.2s; --kf-distance: 64px;"
>
  Custom motion
</div>
```

## Utility Modifiers
- **Speed:** `kf-instant`, `kf-faster`, `kf-fast`, `kf-normal`, `kf-slow`, `kf-slower`, `kf-ultra-slow`
- **Delay:** `kf-delay-1` (0.1s) through `kf-delay-10` (1.0s), plus `kf-delay-15`, `kf-delay-20`, `kf-delay-30`
- **Easing:** `kf-ease-linear`, `kf-ease-in`, `kf-ease-out`, `kf-ease-in-out`, `kf-ease-spring`, `kf-ease-bounce`, `kf-ease-snappy`, `kf-ease-smooth`
- **Repeat & Control:** `kf-once`, `kf-repeat-2`, `kf-repeat-3`, `kf-infinite`, `kf-alternate`, `kf-alternate-reverse`, `kf-reverse`, `kf-forwards`, `kf-backwards`, `kf-both`, `kf-paused`, `kf-running`
- **Intensity & Hints:** `kf-dist-sm`, `kf-dist-lg`, `kf-dist-xl`, `kf-gpu`, `kf-3d`, `kf-origin-center`, `kf-origin-top`, `kf-origin-bottom`, `kf-origin-left`, `kf-origin-right`

## Compatibility Tiers (in `manifest.json`)
- **Tier A (`universal`):** Pure `transform` + `opacity` (compositor-accelerated, works everywhere).
- **Tier B (`prefixed-fallback`):** Uses `clip-path`, `filter`, 3D `perspective`, or SVG strokes with `-webkit-` prefixes and safe `@supports` fallbacks.

## Documentation
For full installation options, bundle sizes, CSS custom properties, every utility/modifier class, vanilla CSS/npm/CDN delivery, source maps, accessibility, and troubleshooting, open the styled in-site docs at [amitdeka.github.io/Kineframe/demo/docs.html](https://amitdeka.github.io/Kineframe/demo/docs.html) or read [DOCUMENTATION.md](https://github.com/AmitDeka/Kineframe/blob/main/DOCUMENTATION.md).

## Interactive Playground
Try the live playground at [amitdeka.github.io/Kineframe/demo/](https://amitdeka.github.io/Kineframe/demo/) (or open `demo/index.html` locally) to browse, search, filter, tune speed/easing/delay, inspect browser tier badges, toggle reduced-motion, and copy ready-to-use CSS/HTML snippets.

## Free vs. Pro
- **Free Core (`$0`, MIT):** `119` animations across `5` categories in `dist/kineframe.min.css` (`4.88 KB` gzip).
- **Kineframe Pro (`$15` one-time):** Adds `57` Pro FX (`clip-reveals`, `elastic-back`, `ui-states`) — [get it on Gumroad](https://codeblocstudio.gumroad.com/l/kineframe-pro).
  - `dist/kineframe-all.min.css` — Free + Pro + base helpers *(1 file, easiest)*
  - `dist/kineframe-pro.addon.min.css` — Pro only, stack under Free `kineframe.min.css`
  - `dist/kineframe-pro.min.css` — Pro + base helpers *(no Free)*

## Development
```bash
npm install
npm run build   # Builds dist/ bundles, per-category files, and manifest.json
npm run check   # Validates keyframes, compatibility rules, and bundle sizes
```
