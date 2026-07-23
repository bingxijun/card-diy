<div align="center">
  <img src="./docs/brand-logo.png" width="128" alt="Card DIY logo" />
  <h1>Card DIY</h1>
  <p><strong>A local-first 3D digital business card maker for creators, students, teams, and vibe coders.</strong></p>
  <p>
    Design both sides. Move every element. Add your own images. Tilt, reflect, flip, and export.
  </p>
  <p>
    <a href="https://bingxijun.github.io/card-diy/"><strong>Open the live editor</strong></a>
    ·
    <a href="#how-to-use">How to use</a>
    ·
    <a href="./docs/XIAOHONGSHU_DEPLOYMENT.md">Xiaohongshu deployment</a>
  </p>
  <p>
    <img alt="CI status" src="https://github.com/bingxijun/card-diy/actions/workflows/ci.yml/badge.svg" />
    <img alt="GitHub Pages status" src="https://github.com/bingxijun/card-diy/actions/workflows/pages.yml/badge.svg" />
  </p>
</div>

![Card DIY desktop editor](./docs/screenshots/editor-desktop.png)

## What is Card DIY?

Card DIY is a browser-based **digital business card maker** and **interactive card designer**. It was originally created for the Xiaohongshu Mini Tool / Vibe Coding container, but it also runs as a normal static React application on GitHub Pages or any offline-capable web host.

It is intentionally local-first:

- no account;
- no server;
- no analytics;
- no runtime network requests;
- no upload of your photos, logos, profile text, or card design.

Your editing state stays in the current browser. Image processing, live preview, collision checks, and high-resolution card rendering all happen on the device.

## Why this project is different

Most business card generators offer a fixed template and a download button. Card DIY treats the card as a small creative canvas:

| Capability | What it gives you |
| --- | --- |
| Independent front and back | Separate backgrounds, avatars, logos, visibility, position, and scale |
| Free but safe layout | Move elements across the card while boundary and overlap guards protect readability |
| Portrait and landscape cards | Switch format without rebuilding the project |
| 3D interaction | Pointer-driven tilt, dynamic reflection, and threshold-based swipe flipping |
| Local image replacement | Use your own stage background, card surfaces, portrait, logo, and visual artwork |
| High-resolution rendering | Canvas 2D produces dedicated front and back output |
| Bilingual interface | Browser-aware default with complete Chinese and English UI |
| Mobile WebView support | Dedicated safe zones for native back, profile, share, and close controls |

## Concept workflow

![Card DIY concept flow: personalize, arrange, interact, and export](./docs/concept-flow.svg)

The product loop is deliberately short:

1. **Personalize** — replace text, colors, photos, logo, and card backgrounds.
2. **Arrange** — choose portrait or landscape, then position and scale each element.
3. **Interact** — tilt the card, explore the reflection, and swipe to flip.
4. **Export** — render both sides and save each clean result with the system screenshot flow.

## Use cases

- personal digital business cards;
- student introductions and campus club cards;
- creator profile cards and portfolio covers;
- employee identity cards and team introductions;
- event passes, community badges, and speaker cards;
- trading-card-style creative profiles;
- social media card visuals and shareable personal branding;
- quick Vibe Coding prototypes for Xiaohongshu Mini Tools.

## Interface preview

| Mobile editor | Full-screen interactive showcase |
| --- | --- |
| ![Card DIY mobile editor](./docs/screenshots/editor-mobile.png) | ![Interactive 3D card showcase](./docs/screenshots/showcase-mobile.png) |

## How to use

### 1. Choose a format

Open **Layout Studio**, then select:

- **Portrait** for profile cards, passes, and trading-card-style layouts;
- **Landscape** for business cards, team cards, and compact presentations.

Choose a layout preset as a starting point. Presets only arrange the elements; they do not lock the design.

### 2. Edit the front or back

Use the **Front / Back** switch below the live preview. Each side remembers its own:

- background image;
- avatar image and visibility;
- logo image and visibility;
- element coordinates;
- element scale.

This separation makes it possible to create a clean identity side and a more visual portfolio side.

### 3. Position and resize elements

Select **Name**, **Role**, **Avatar**, **Visual**, **Bio**, or **Logo**.

Use the horizontal, vertical, and size controls. Card DIY keeps the selected element inside the safe area and prevents accidental overlap with protected content.

The name automatically fits onto one complete line. Optional text fields disappear when left blank.

### 4. Apply color and images

Choose one of the built-in color themes or replace the surface of either card side with an image.

You can also replace:

- the full-screen stage background;
- the main visual;
- the front avatar;
- the back avatar;
- the front logo;
- the back logo.

Images are resized locally before being stored in the browser.

### 5. Explore the interactive card

Drag the card slightly to change its 3D angle and reflection. A short movement only tilts the card. A deliberate horizontal swipe crosses the flip threshold and changes sides.

### 6. Generate and save both sides

Select **Generate Both Sides**. The Save Center renders a separate high-resolution image for the front and back.

In a standard browser, use the clean screenshot mode or your browser's normal image workflow. In the Xiaohongshu Mini Tool container, direct file downloads and direct album writing are unavailable, so the compliant flow is:

1. open **Screenshot Mode**;
2. choose the front or back;
3. hide the controls;
4. use the phone's system screenshot;
5. repeat for the other side.

## Run locally

Requirements:

- Node.js 22.12 or newer;
- npm.

```bash
git clone https://github.com/bingxijun/card-diy.git
cd card-diy
npm install
npm run dev
```

Open the local URL printed by Vite.

## Quality checks

```bash
npm run check
```

This runs ESLint and a production build.

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Deploy to GitHub Pages

This repository includes a GitHub Pages workflow.

1. Open **Settings → Pages**.
2. Select **GitHub Actions** as the source.
3. Open **Actions → Deploy to GitHub Pages**.
4. Run the workflow, or push a change to `main`.

The Vite configuration uses relative asset paths, so the same build works under the `/card-diy/` project path.

## Deploy as a Xiaohongshu Mini Tool

The GitHub repository contains maintainable source code. Xiaohongshu Builder Hub requires a validated offline H5 ZIP whose root directly contains `index.html`.

Read the complete guide:

**[Deploying Card DIY to Xiaohongshu Builder Hub](./docs/XIAOHONGSHU_DEPLOYMENT.md)**

The Mini Tool build must remain fully local and must not contain external CDNs, remote fonts, network requests, workers, file download behavior, or unsupported device APIs.

## Architecture

```text
src/
├── components/
│   ├── BadgePreview.jsx        live card and front/back controls
│   ├── CardFace.jsx           shared front/back card renderer
│   ├── EditorPanel.jsx        layout, content, color, and image tools
│   ├── FullscreenShowcase.jsx immersive tilt and swipe interaction
│   └── ResultModal.jsx        dual-side render and screenshot flow
├── utils/
│   ├── layout.js              percentage layout, bounds, and collisions
│   ├── renderCard.js          Canvas 2D high-resolution rendering
│   └── saveAdapter.js         environment-safe save behavior
├── data.js                    defaults, themes, and layouts
├── i18n.js                    Chinese and English interface copy
├── App.jsx
└── styles.css
```

### Rendering model

- React owns the editor state and live card composition.
- Percentage-based layout data keeps portrait and landscape designs responsive.
- The live preview uses two always-mounted face layers. This avoids Android WebView failures associated with hidden 180-degree backface compositing.
- Canvas 2D reproduces the front and back as independent high-resolution images.
- `localStorage` preserves the design on the current device.

## Mobile and WebView compatibility

Version 1.7.6 includes a dedicated Xiaohongshu WebView compatibility layer:

- the back side does not depend on hidden CSS backface rendering;
- native top controls receive a fixed fallback clearance plus safe-area insets;
- the Save Center and full-screen showcase use 44×44 px controls;
- portrait cards shrink against the available viewport height on short phones;
- layouts were tested at 390×844, 360×667, and 320×568.

## Privacy

Card DIY does not send user content anywhere.

- selected images are decoded and resized with browser APIs;
- generated card images are produced with Canvas 2D;
- editing state is stored locally;
- there is no backend, tracking SDK, advertising SDK, or analytics endpoint.

Clearing site data removes the locally stored project.

## Vibe Coding, with verification

Card DIY embraces the speed and accessibility of Vibe Coding while treating verification as part of the product:

- source is organized into reusable components;
- lint and production builds run in CI;
- mobile and desktop behavior are tested separately;
- WebView constraints are documented;
- generated output is compared with the live editor;
- each release records user-visible compatibility changes.

The goal is not an AI demo. It is a small, understandable creator tool that can be maintained after the first prompt.

## Discovery terms

Card DIY is relevant to:

`digital business card` · `business card maker` · `card generator` · `card designer` · `interactive card` · `3D card` · `creator tool` · `local-first` · `offline-first` · `privacy-first` · `React Canvas` · `Vibe Coding` · `Xiaohongshu Mini Tool`

These terms describe real capabilities of the project; no unrelated keyword stuffing is used.

## Contributing

Bug reports, mobile compatibility notes, design ideas, and focused pull requests are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) before submitting a change.

## Project assets

- [Logo in SVG format](./docs/brand-logo.svg)
- [Logo in PNG format](./docs/brand-logo.png)
- [Concept flow diagram](./docs/concept-flow.svg)

The Card DIY logo and visual identity are original project assets.

## License

No open-source license has been granted yet. The source is publicly viewable for evaluation, learning, and collaboration, but public availability does not automatically grant permission to redistribute, sublicense, or commercially reuse the project.

## Disclaimer

Card DIY is an independent project and is not affiliated with, endorsed by, or sponsored by Xiaohongshu. Product names and trademarks belong to their respective owners.
