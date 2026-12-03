# AYOWOKI — static version

Runs with no build, no Node, and no server.

## Run it
- **Double-click `index.html`**, or
- upload this whole folder to any static host (GitHub Pages, Netlify, S3, a plain web server). No rewrite rules needed.

Keep `index.html`, `app.js`, `styles.css` and `lowcrawl.js` together. Pages are routed by URL hash: `index.html` (landing) and `index.html#/play` (game).

## Creature update
- The original stand-up enemy has been replaced by the low, four-limb crawler from the supplied preview. Its head, jaw, eyes and dreadlocks animate while it moves.
- Its chase movement is 2× the previous chase speed; patrol and investigation speeds are unchanged.
- If he spots you hiding, the camera follows as he pulls you out before the jumpscare.

## What needs the internet
- **three.js** is loaded from jsDelivr (then unpkg) when the page opens. To run fully offline, save
  https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.cjs as `vendor/three.cjs`.
- **Fonts** (Anton, Inter, JetBrains Mono) come from Google Fonts; system fonts are used if offline.

## Optional artwork and audio
The landing-page images and his recorded laugh were never in the project (they were hosted on Base44).
Without them the page shows a dark gradient and the game uses a synthesized laugh. To add them, put
`poster.png` and `corridor.png` in `art/` and `heehee.mp3` in `audio/`.

## Requirements
A browser from 2023 or later with WebGL enabled (Chrome/Edge 111+, Firefox 113+, Safari 16.4+).

## Rebuilding after editing the source
`source/` is the original Vite project with small portability patches. To regenerate `app.js` and `styles.css`:

    cd source/tools && npm install && npm run build

The original `npm run dev` / `npm run build` (Vite) workflow still works too.
