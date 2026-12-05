DILLION FISH TANK — GITHUB PAGES MULTIPLAYER UPDATE

This is an update to the already-configured GitHub Pages version. It keeps the
same Firebase project and existing firebase-config.js setup.

WHAT CHANGED
- Lobby roster now displays every member, with a 4-player maximum.
- Host presence is tracked separately from the room, so a host disconnect does
  not immediately delete the whole lobby. The oldest remaining player can take
  over host controls if the original host disconnects.
- The host can choose 10, 15, 20, 25, 30, 45, or 60 seconds per question.
- The host can switch tab-leave cheat detection on or off.
- The same question timer and question order are synchronized for all players.
- Each player locks in their answer; the next question waits until everyone in
  the lobby has answered or timed out.
- Multiplayer Dillion positions:
    P1: original green Dillion, left/top
    P2: mirrored blue Dillion, right/top
    P3: yellow Dillion, below P1
    P4: mirrored red Dillion, below P2
- The live leaderboard ranks the deepest player first.

HOW TO UPDATE YOUR EXISTING GITHUB PAGES SITE
1. Unzip this package.
2. Open the folder containing index.html.
3. In your GitHub repository, open the folder currently used by GitHub Pages.
4. Upload the new index.html and replace the old one.
5. Keep your already-working firebase-config.js beside index.html. You do not
   need to create another Firebase project or repeat the Firebase setup.
6. Commit the change, wait for GitHub Pages to publish, then reload the game
   on each iPad. If Safari shows the old version, close the tab and reopen it.

The included firebase-config.js is a copy of the config in the uploaded game
archive. If you already have a working config in GitHub, keep that one.

TECH NOTES
GitHub Pages remains the static host. Firebase Realtime Database provides
lobby discovery, roster presence, shared settings, question synchronization,
and the live leaderboard. Players need internet access. The network grouping
still uses the shared public IP as an approximation of being on the same Wi-Fi.

Firebase rules and setup do not need to change for this update.
