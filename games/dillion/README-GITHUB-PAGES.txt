DILLION FISH TANK — GITHUB PAGES MULTIPLAYER

This build is designed to be hosted on GitHub Pages. It does NOT require a Mac
Python server and does NOT make /api requests to your GitHub Pages site. The game
uses Firebase Realtime Database as its lobby/state service.

IMPORTANT ABOUT “SAME WI-FI”
GitHub Pages can host the game, but a separate shared service is needed for
automatic lobby discovery. This build uses Firebase for lobby discovery and game
state, so players need internet access even when they are all on the same Wi-Fi.
It groups players by their public internet IP address, which usually puts devices on
the same home Wi-Fi together. This is an approximation, not proof of the exact
Wi-Fi/router: VPNs, mobile relays, school networks, and carrier routing can affect it.

ONE-TIME SETUP
1. Create a Firebase project at https://console.firebase.google.com/ .
2. In Project settings, add a Web app and copy its Firebase config values.
3. Open firebase-config.js and replace the example apiKey, authDomain,
   databaseURL, projectId, and appId with the values from your Firebase web app.
4. In Firebase Authentication > Sign-in method, enable Anonymous.
5. In Realtime Database, create a database.
6. Open the Realtime Database Rules tab and paste the contents of
   firebase-rules.json, then publish the rules.
7. Upload index.html and firebase-config.js to the root of your GitHub Pages
   repository (keep the two files beside each other).
8. Commit/push the files and open your normal GitHub Pages URL.

AFTER SETUP
- Everyone opens the same GitHub Pages URL in Safari.
- Tap LOCAL LOBBY. Create a room or join one from OPEN LOBBIES.
- The host can start once at least one other player has joined.
- No Mac helper, Python install, invite code, or separate local webpage is needed.

FIREBASE RULES / PRIVACY
This simple game setup allows signed-in anonymous game clients to read and write
the DILLION data tree for their network group. It is suitable for a small private game test, not a public
production service with untrusted users. Do not use real names, personal details,
or passwords you use elsewhere. Lobby passwords are only for the game.

The Firebase web config is public browser configuration; never put a service
account private key, database secret, or other server credential in this repo.

WHY FIREBASE IS REQUIRED
GitHub Pages serves static files and cannot run the lobby API that the previous
ZIP expected at /api/register, /api/action, and /api/poll. This build replaces
those calls with Firebase Realtime Database.
