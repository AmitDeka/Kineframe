# Changelog

All notable changes to Kineframe are documented in this file.

## [1.5.0] - 2026-12-19

### Added
- **Kineframe Pro launch:** 57 Pro FX animations across 3 categories (`clip-reveals`, `elastic-back`, `ui-states`) distributed via private `kineframe-pro` package on Gumroad (`$15` one-time).
- Metadata-only `scripts/pro-catalog.json` and 57 pre-rendered animated WebP previews (`demo/previews/pro/`) with locked DevTools-safe stage UI in the playground.
- Pricing section, Free vs. Pro comparison table, Pro bundle guide (`kineframe-all.min.css`, `kineframe-pro.addon.min.css`, `kineframe-pro.min.css`), and automated Pro-leakage check in `scripts/check.mjs`.
- Compiled Free Core bundles (`dist/kineframe*.css` — 119 animations, `4.83 KB` gzip), `manifest.json`, `demo/manifest-data.js`, interactive playground (`demo/index.html`), and docs (`demo/docs.html`, `DOCUMENTATION.md`).

### Notes
- More animation categories and effects will be added in future updates.

## [1.4.0] - 2026-12-18

### Added
- Combined Free Core stylesheet (`src/index.css`), Swiss Grid design system (`demo/grid/`), and project `README.md`.

## [1.3.0] - 2026-12-17

### Added
- `zooms` category (24 scale, pop, punch, expand, and collapse keyframes).
- `rotations` category (21 rotation, roll, swirl, vortex, and pinwheel keyframes).

## [1.2.0] - 2026-12-16

### Added
- `slides` category (20 directional entrance and exit slide keyframes).

## [1.1.0] - 2026-12-15

### Added
- `fades` category (24 directional and opacity fade keyframes).

## [1.0.0] - 2026-12-14

### Added
- Core design tokens (`_variables.css`), accessibility & GPU helpers (`_base.css`), and utility modifiers (`_modifiers.css`).
- Initial `attention` category (30 attention-seeker keyframes).
- Repository configuration (`.gitignore`, `.browserslistrc`, `LICENSE`, `package.json`).
