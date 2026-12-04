# AYOWOKI: Escape the Hotel

The full updated project is included in `source/`. The revised game has three playable floors, two stair flights, room partitions and hinged doors, repositioned furniture, a corrected MP3 voice path, wardrobe peeking, and a less punishing enemy search/chase loop.

## Build the complete updated game

On Windows, double-click **`BUILD_FIXED_GAME.bat`**. It installs the small build toolchain and regenerates the root `app.js` and `styles.css` from the updated source. It then opens `index.html`.

Requirements: Node.js 20 or newer and an internet connection for the first-time npm package install. After the build, the game can be opened from `index.html` or hosted as a static site. Three.js is loaded from a CDN, so an internet connection is also required when starting the game unless you provide a local Three.js build.

For macOS/Linux, run `./BUILD_FIXED_GAME.sh` from the project folder.

## Important note about the included browser snapshot

The environment used to prepare this archive could not reach the npm package registry, so it could not regenerate the compiled browser bundle here. The included root `app.js` is patched for the MP3 voice, the old synthetic-laugh fallback, safer hiding behavior, slower pursuit, and arrow-key peeking. The complete three-floor map, room geometry, partitions, furniture layout, and current source-side AI changes are in `source/`; run the build script above before playing to get the complete revision.

## What changed

- The game references `audio/heehee.mp3` for Ayowoki's laugh and close-up vocal. Failed playback stays silent instead of substituting the synthetic pixel-like laugh.
- Wardrobe hiding records the open side. Left/right arrows let you cautiously look through the opening without moving; mouse look is limited while hidden.
- Ayowoki no longer yanks you out when a search timer expires. He must be investigating, reach the exposed side of your hiding place, and see the opening before a pull-out can happen.
- Chase speeds, hearing, detection, and reaction windows have been retuned. Sprinting is useful again, and the player gets an eight-second grace period at the start.
- The hotel has three playable floors and two stair flights. All three gold-key locations have verified routes from the starting room.
- Guest rooms have entry panels, ensuites have partitions and their own doorways, bathroom mirrors are positioned against walls, and misplaced furniture has been moved out of the central corridors.

## Controls

- **WASD**: move
- **Mouse**: look around
- **Left / Right arrows while hidden**: peek from side to side inside the wardrobe
- **Shift**: sprint
- **Ctrl**: sneak
- **E**: interact, hide, search, unlock
- **F**: whistle
- **Q**: use a stun charge

## Project layout

- `index.html`, `app.js`, `styles.css`: root static browser build
- `audio/heehee.mp3`: creature recording used by the game
- `source/src/components/game/engine/map.js`: floor layouts, doors, furniture positions, stairs and pathfinding
- `source/src/components/game/engine/scene.js`: hotel geometry, doors, lighting and hide spots
- `source/src/components/game/engine/ayowoki.js`: enemy patrol, chase, investigation, and hiding inspection
- `source/src/components/game/engine/game.js`: player controls and interactions
- `source/src/components/game/engine/audio.js`: recorded voice and gameplay sound effects
- `source/tools/build-static.mjs`: static site bundler used by the Windows build script
