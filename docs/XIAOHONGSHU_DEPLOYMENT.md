# Deploying Card DIY to Xiaohongshu Builder Hub

This document describes the source-to-ZIP workflow for the Xiaohongshu Mini Tool container.

## Runtime model

A Mini Tool is an offline H5 application loaded by a controlled WebView. The container provides the native shell, navigation, status bar, and platform controls. The ZIP provides the HTML, CSS, JavaScript, and local assets.

The production package must be fully self-contained.

## Requirements

- `index.html` must be at the root of the ZIP.
- All asset references must be relative.
- JavaScript must be loaded from packaged files.
- External scripts, stylesheets, fonts, images, audio, and video are not allowed.
- Do not include `node_modules`, source maps, build configuration, source files, or development logs.
- ZIP entry names must use `/`, including when the package is built on Windows.
- Recommended total size is below 2 MB.
- Recommended individual image size is below 500 KB.

## Unsupported behavior

Do not use:

- `fetch`, `XMLHttpRequest`, WebSocket, EventSource, or WebRTC;
- geolocation, sensors, Bluetooth, USB, HID, serial, or NFC;
- clipboard read/write;
- Web Workers, Shared Workers, or Service Workers;
- dynamic code execution with `eval`, `new Function`, or WebAssembly;
- `window.open`, external navigation, iframes, or objects;
- file download attributes or Blob download links;
- direct full-screen APIs;
- direct writing to the system photo library.

Card DIY uses pointer events, local image selection, Canvas 2D, CSS immersive views, and localStorage, which are compatible with the intended runtime.

## Build

```bash
npm ci
npm run check
```

The production files are written to `dist/`.

## Package

Compress the **contents** of `dist/`, not the `dist` directory itself.

Correct:

```text
card-diy.zip
├── index.html
├── brand-logo-1x1.svg
└── assets/
    ├── index-*.js
    └── style-*.css
```

Incorrect:

```text
card-diy.zip
└── dist/
    └── index.html
```

On Windows, inspect the resulting archive and verify that an asset entry is written as `assets/file.js`, never `assets\file.js`.

## Builder Hub fields

Suggested metadata:

- **Name:** Card DIY
- **Short description:** Design an interactive double-sided digital card
- **Version:** match `package.json`
- **Permissions:** Photos and videos only, for user-initiated image selection

Camera and microphone permissions are not required.

## Save behavior

The container does not expose direct photo-library writing and does not allow a web download flow.

Card DIY therefore uses a compliant screenshot workflow:

1. render both sides with Canvas 2D;
2. enter Screenshot Mode;
3. choose one side;
4. hide the controls;
5. save with the phone's system screenshot;
6. repeat for the other side.

## Required device checks

Before publishing, test inside Xiaohongshu on a physical phone:

1. the app header sits below the native back, profile, share, and more controls;
2. Save Center brand and close controls are not covered;
3. full-screen showcase brand and close controls are not covered;
4. both card sides display all enabled elements;
5. a short drag tilts without flipping;
6. a deliberate horizontal swipe flips the card;
7. portrait and landscape cards do not overlap the footer;
8. front and back images, logos, avatars, positions, and visibility remain independent;
9. generated images match the live card;
10. Chinese and English interfaces have no horizontal overflow.

## Version 1.7.6 compatibility note

Some Android WebViews fail to paint content on a nested element shown through a hidden 180-degree CSS backface. Card DIY 1.7.6 avoids that rendering path: both faces remain mounted and the active face is brought to a normal, visible angle with explicit opacity and stacking.

Mobile overlays also receive a 104 px fallback clearance in addition to safe-area insets. This protects the Save Center and interactive showcase even when the host reports a zero safe-area value.

