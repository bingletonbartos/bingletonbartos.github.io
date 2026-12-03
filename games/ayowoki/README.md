# AYOWOKI — static version

Runs with no build, no Node, and no server.

## Run it
- **Double-click `index.html`**, or
- upload this whole folder to any static host (GitHub Pages, Netlify, S3, a plain web server). No rewrite rules needed.

Keep `index.html`, `app.js`, `styles.css` and `lowcrawl.js` together. Pages are routed by URL hash: `index.html` (landing) and `index.html#/play` (game).

## Creature update
- The crawler now uses a more deliberate four-point gait, with alternating hand and foot plants, body weight shifts, toe lift, and head movement.
- On the first grab, the 3D creature lunges into the camera and clings to the player. Rapidly press **E** nine times to break free.
- A second grab is fatal. The old full-screen illustrated jumpscare has been removed; the live 3D model stays in front of the player instead.
- The supplied `hee hee.mp4` recording is included and used for his close-up vocal sound.

## What needs the internet
- **three.js** is loaded from jsDelivr (then unpkg) when the page opens. To run fully offline, save
  https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.cjs as `vendor/three.cjs`.
- **Fonts** (Anton, Inter, JetBrains Mono) come from Google Fonts; system fonts are used if offline.

## Optional artwork and audio
The landing-page images are not included, so the landing page uses its dark gradient fallback. The supplied creature recording is included at `audio/heehee.mp3` and is also present in `source/public/audio/` for source builds.

## Requirements
A browser from 2023 or later with WebGL enabled (Chrome/Edge 111+, Firefox 113+, Safari 16.4+).

## Rebuilding after editing the source
`source/` is the original Vite project with small portability patches. To regenerate `app.js` and `styles.css`:

    cd source/tools && npm install && npm run build

The original `npm run dev` / `npm run build` (Vite) workflow still works too.
