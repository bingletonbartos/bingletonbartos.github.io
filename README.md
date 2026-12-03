<div align="center">✦ BING'S UNIVERSE
A little game shelf with a portal problem.
Find a game. Open it. Get on with it.

BROWSER GAMES  ·  DARK UI  ·  NO ACCOUNT SYSTEM
</div>What is this?
Bing's Universe is a browser-based launcher for a small collection of games. The home page puts the library in one place, then opens each game inside its own player window. The interface has a spacey dark look, glowing colors, and a short launch transition. It is a game shelf, not a giant platform pretending to be something it isn't.
The lineup
Game	Shelf category	Entry point
BeamGPT.drive	Sandbox	games/beamgpt/index.html
BBox	Arcade	games/BloodBox/Index.html
EXPENDABLE	FPS	games/expendable/index.html
Lumigami	Arcade	games/lumigami/index.html
GTA – Vice City	Arcade	games/gtavc/gtavc.html


The launcher currently has five entries. The games are separate projects inside the games/ folder, so their own controls and requirements can differ.
What the launcher does
- Search the library. Filter games by title or category as you type.
- Pin favorites. Favorite games move to the front of the list. Your picks are saved in this browser using localStorage.
- Play in the built-in player. Games open in an embedded frame instead of sending you to a new page.
- Use the player controls. Reload a game, return to the library, or switch to fullscreen.
- Keep your place. Browser history is used when opening and closing games, so the Back button can return you to the library.
- Get a little bit of atmosphere. Each game entry has its own accent colors, with a short animated transition before launch.
Run it on your computer
There is no build step included. The site is made from HTML, CSS, JavaScript, and the game files in this folder. A small local web server is the easiest way to run it.
1. Extract the project ZIP.
2. Open a terminal in the binglebigplanet-main folder (the one containing index.html).
3. Start a local server:
   python -m http.server 8000
4. Open http://localhost:8000 in your browser.
On Windows, py -m http.server 8000 works too if the Python launcher is installed.

To put the site online, upload the contents of binglebigplanet-main to a static web host. Keep the folder structure intact. File and folder capitalization matters on many hosts, so don't casually rename BloodBox, Index.html, or other paths referenced by the launcher.
Adding another game
Open index.html and find the GAMES array near the top of its script. Add one object to the array, using a unique id and paths relative to the project root:
{
  id: "my-new-game",
  title: "My New Game",
  category: "Arcade",
  icon: "icons/my-new-game.png",
  symbol: "✦",
  accent: "#80f1df",
  accent2: "#a995ff",
  url: "games/my-new-game/index.html"
}
Put the game's files in the matching folder and its icon in icons/. If you leave out icon, the launcher uses the symbol as a fallback. The accent colors are used by the card and player UI.
A couple of things worth knowing
- Favorites are stored in the current browser profile. They are not shared between devices, and clearing this site's browser data clears them.
- BBox loads Three.js and Cannon.js from public CDNs. It may need an internet connection to start correctly.
- GTA – Vice City uses resources hosted outside this project, so that entry depends on those remote hosts continuing to work. Its HTML also references games/gtavc/style.css, which is not present in this archive; the page may need that stylesheet restored.
- Fullscreen depends on browser support and permission. Some browsers or embedded contexts may block it.
- This archive does not include a backend, account system, or cloud save service.
Folder map
binglebigplanet-main/
├── index.html          # The launcher and game library
├── icons/              # Game artwork used by the launcher
└── games/
    ├── beamgpt/        # BeamGPT.drive
    ├── BloodBox/       # BBox Playground
    ├── expendable/     # EXPENDABLE
    ├── lumigami/       # Lumigami
    └── gtavc/          # GTA – Vice City entry
<div align="center">BING'S UNIVERSE  ·  Pick your next world. ✦

<sub>Made to launch games, not to give you a twelve-paragraph sales pitch.</sub>
</div>
