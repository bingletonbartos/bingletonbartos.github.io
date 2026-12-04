# AYOWOKI — Escape the Hotel

A first-person survival-horror game set in the abandoned Grand Meridian. Explore three playable floors, search the guest suites and service areas, find three exit keys, and escape the thing stalking the hotel.

The project is a standalone React app built with Vite and Three.js. The game requires no server, database, or third-party platform.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173
```

Optional site artwork and the recorded laugh can be copied into `public/` with:

```bash
npm run fetch-assets
```

The game itself does not require the old jumpscare image: the new jumpscare is original in-app vector art. The recorded Ayowoki laugh is loaded from `public/audio/heehee.mp3`; if the browser blocks playback, the game stays silent rather than substituting a synthetic laugh.

## Gameplay

- **WASD** moves; mouse looks around. **Shift** sprints, **Ctrl** sneaks.
- **E** interacts, hides, searches drawers and cabinets, unlocks guest-room doors, and starts the exit sequence.
- **F** whistles to attract the enemy. **Q** uses a found stun charge.
- On touch devices, use the joystick and the on-screen Interact, Whistle, and Stun controls.
- Hiding blocks direct sight. He only pulls you out after reaching the exposed side of your hiding place and actually inspecting it. A distant search timeout can no longer yank you out.
- The brass key for the locked guest-room doors is randomly placed in an accessible dresser drawer each run. Search drawers until it appears.
- One cabinet contains a limited-use stun item. A successful hit incapacitates the enemy for about 60 seconds before it gets back up.
- Three gold keys still unlock the final hotel exit. The hotel has two physical stair flights linking the ground, upper, and top floors.
- Guest-room ensuites are separated from sleeping areas with partition walls and doorways. Hallway entrances now have visible hinged door panels.

Choose Easy, Normal, Hard, or Nightmare before starting. Each level changes enemy patrol speed, pursuit speed, detection range, reaction time, hearing, and hiding-spot detection.

## Build and host

```bash
npm run build          # -> dist/
npm run preview        # try the production build locally
```

Upload the contents of `dist/` to any static host. The game lives at `/play`, so the host must serve `index.html` for unknown paths. `public/_redirects` and `vercel.json` already provide SPA fallback rules; for nginx use `try_files $uri /index.html;`. For GitHub Pages, copy `dist/index.html` to `dist/404.html`.

## Project layout

- `index.html` — page shell, title, fonts, and favicon
- `src/routes/` — pages (`/` landing, `/play` game)
- `src/components/landing/` — landing page sections
- `src/components/game/` — HUD, overlays, jumpscare, and Three.js engine
- `src/components/game/engine/map.js` — three-floor hotel grid, room props, doors, and pathfinding
- `src/components/game/engine/scene.js` — hotel geometry, lighting, furniture, and searchable containers
- `src/components/game/engine/ayowoki.js` — difficulty-aware patrol, chase, search, teleport, and stun states
- `src/components/game/engine/ayowokiModel.js` — original character model and movement animation
- `src/components/game/engine/audio.js` — generated ambience and gameplay sound effects

Fonts (Anton, Inter, JetBrains Mono) load from Google Fonts. To self-host them, install the matching `@fontsource/*` packages and import them in `src/main.jsx`.


## Creature model
The game enemy is now built by `src/components/game/engine/ayowokiModel.js`. Its four-limb low crawl, procedural face and hair animation are part of the source build. Chase speed is tuned to be escapable on Normal; sprinting can now outrun the creature in a straight corridor.
