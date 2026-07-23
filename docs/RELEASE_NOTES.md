# Release notes

## 1.7.6

### Fixed

- Replaced hidden 180-degree backface compositing with WebView-safe, always-mounted card face layers.
- Restored back-side content in the Xiaohongshu Android WebView.
- Added an in-flow top bar to the double-sided Save Center.
- Added a 104 px mobile host-control clearance to the Save Center and full-screen showcase.
- Increased full-screen close controls to 44×44 px.
- Limited portrait card height on short phones so the header, card, and footer remain separate.

### Verified

- ESLint passes.
- Production build passes.
- Browser console: zero errors and warnings.
- Back side verified in the editor and interactive showcase.
- Responsive checks: 390×844, 360×667, and 320×568.
- Xiaohongshu release ZIP uses safe `/` entry paths and a root-level `index.html`.

## 1.7.5

- Added a dedicated mobile clearance below Xiaohongshu native status and navigation controls.

## 1.7.0–1.7.4

- Split front and back avatar, logo, background, position, scale, and visibility state.
- Added the original Card DIY brand mark and white-background logo exports.
- Added interactive full-screen presentation.

## 1.4.0–1.6.0

- Added optional fields, per-element scaling, bilingual UI, visual visibility, single-line name fitting, and independent front/back layout state.

## 1.0.0–1.3.1

- Introduced the interactive double-sided editor, layout presets, image replacement, stage background, card surface images, local rendering, and screenshot-based save flow.

