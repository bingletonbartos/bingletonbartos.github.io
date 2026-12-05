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
- Multiplayer is now a real race. One camera follows whoever is deepest, and
  every Dillion's height is how far behind the leader it is. Equal depth means
  equal height, so nobody gets a head start from the spot they spawn in.
  (P1 green, P2 blue, P3 yellow, P4 red. P3/P4 no longer start lower.)
- Fall more than 3,000 m behind the leader and you drift off camera and die.
  This is checked after each question, once everyone has answered. Dead players
  spectate the rest of the dive and show as OUT on the leaderboard.
- Answers now sink you twice as far (20 m per point, streak bonus doubled).
- The live leaderboard ranks the deepest player first.
- Tuning is in one line near the lobby code:
  const METRES_PER_POINT=20, STREAK_BONUS_M=100, DEATH_GAP_M=3000;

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
