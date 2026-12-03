three.js is loaded as a plain <script> (so the game also works when index.html is opened straight from disk).
index.html tries, in order:

  1. vendor/three.cjs                      <- put the file here to run fully offline
  2. https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.cjs
  3. https://unpkg.com/three@0.171.0/build/three.cjs

To go offline, save this file as vendor/three.cjs (keep the exact name):
  https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.cjs
