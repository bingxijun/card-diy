# Contributing to Card DIY

Thank you for helping improve Card DIY.

## Before you start

Card DIY runs both as a standard static web app and inside a restricted offline mobile WebView. A change that works in desktop Chrome can still fail in the Xiaohongshu Mini Tool container.

Please keep these constraints in mind:

- no runtime network requests or external CDNs;
- no remote fonts, tracking SDKs, or analytics;
- no browser download flow in the Mini Tool build;
- no Worker, WebRTC, sensor, location, clipboard, or unsupported device APIs;
- pointer and touch interactions must work without hover;
- front, back, portrait, landscape, live preview, and Canvas output must stay consistent.

## Development workflow

```bash
npm install
npm run dev
```

Before opening a pull request:

```bash
npm run check
```

## Pull request checklist

- Explain the user-visible change and the problem it solves.
- Include desktop and mobile screenshots for visual changes.
- Test both card sides and both orientations.
- Verify that Canvas output matches the live preview.
- Describe any effect on Xiaohongshu WebView compatibility.
- Preserve existing localStorage data or provide a backward-compatible migration.
- Keep the scope focused; unrelated refactors should use a separate pull request.

## Reporting a bug

Please include:

- browser or Xiaohongshu app version;
- device model and operating system;
- viewport size when known;
- whether the problem affects the front, back, or both;
- exact reproduction steps;
- screenshot or screen recording;
- console output when available.

## Design contributions

New templates and components should remain:

- legible on small phones;
- editable without covering protected content;
- compatible with user-supplied images;
- suitable for both Chinese and English text;
- visually distinct without depending on copyrighted card artwork.

