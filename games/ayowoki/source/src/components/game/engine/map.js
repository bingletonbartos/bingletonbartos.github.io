export const CELL = 3;
export const WALL_H = 3.4;
export const FLOOR_H = 3.6;
export const GRID_SIZE = 25;

// The hotel keeps its original footprint, but both floors now use a complete
// room-and-corridor layout. U marks the stairwell which joins at (22, 4).
const GROUND_ROWS = [
  "#########################",
  "#......#.......#.....####",
  "#......#.......#.....####",
  "#......#.......#.....####",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#####.#####.######.###U##",
  "#.......................#",
  "#.......................#",
  "#.......................#",
  "#####.#####.######.######",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#####.##########.########",
  "#.......................#",
  "E.......................#",
  "#.......................#",
  "#.......................#",
  "#########################",
];

// The upper floor is a real second storey, not a tiny decorative landing.
// It mirrors the guest-room wings and has its own southern suites.
const UPPER_ROWS = [
  "#########################",
  "#......#.......#.....####",
  "#......#.......#.....####",
  "#......#.......#.....####",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#......#.......#.....#U##",
  "#####.#####.######.###U##",
  "#.......................#",
  "#.......................#",
  "#.......................#",
  "#####.#####.######.######",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#......#.......#........#",
  "#####.##########.########",
  "#.......................#",
  "#.......................#",
  "#.......................#",
  "#.......................#",
  "#########################",
];

// B bed · T table · W wardrobe · S sofa · D dresser · C cabinet · V vase
// Bathroom: H toilet · O sink · A tub · M mirror · J shower
// Kitchen: K counter · R refrigerator · Q range · P dining chair · L lamp
// Furniture is deliberately kept inside rooms; the hallway grid stays open.
const FURNITURE = [
  // Ground floor: north-west guest room and ensuite.
  { f: 0, col: 2, row: 2, t: "B", rot: 0 },
  { f: 0, col: 5, row: 2, t: "D", rot: 0 },
  { f: 0, col: 2, row: 5, t: "W", rot: 180 },
  { f: 0, col: 4, row: 6, t: "H", rot: 180 },
  { f: 0, col: 5, row: 6, t: "O", rot: 180 },
  { f: 0, col: 4, row: 8, t: "M", rot: 180 },
  { f: 0, col: 5, row: 7, t: "A", rot: 180 },
  { f: 0, col: 6, row: 6, t: "J", rot: 180 },
  { f: 0, col: 1, row: 7, t: "V", rot: 0 },

  // Ground floor: north-centre guest room and ensuite.
  { f: 0, col: 9, row: 2, t: "B", rot: 0 },
  { f: 0, col: 13, row: 2, t: "D", rot: 0 },
  { f: 0, col: 9, row: 5, t: "W", rot: 180 },
  { f: 0, col: 12, row: 6, t: "H", rot: 180 },
  { f: 0, col: 13, row: 6, t: "O", rot: 180 },
  { f: 0, col: 12, row: 8, t: "M", rot: 180 },
  { f: 0, col: 13, row: 7, t: "A", rot: 180 },
  { f: 0, col: 14, row: 6, t: "J", rot: 180 },
  { f: 0, col: 14, row: 3, t: "C", rot: 270 },

  // Ground floor: north-east guest room and ensuite.
  { f: 0, col: 18, row: 2, t: "B", rot: 0 },
  { f: 0, col: 21, row: 2, t: "D", rot: 0 },
  { f: 0, col: 17, row: 5, t: "W", rot: 180 },
  { f: 0, col: 19, row: 6, t: "H", rot: 180 },
  { f: 0, col: 20, row: 6, t: "O", rot: 180 },
  { f: 0, col: 19, row: 8, t: "M", rot: 180 },
  { f: 0, col: 20, row: 7, t: "A", rot: 180 },
  { f: 0, col: 21, row: 6, t: "J", rot: 180 },
  { f: 0, col: 16, row: 6, t: "S", rot: 90 },
  { f: 0, col: 16, row: 8, t: "V", rot: 0 },

  // Ground floor: south-west guest room and ensuite.
  { f: 0, col: 2, row: 16, t: "B", rot: 180 },
  { f: 0, col: 1, row: 16, t: "D", rot: 180 },
  { f: 0, col: 2, row: 14, t: "W", rot: 0 },
  { f: 0, col: 4, row: 15, t: "H", rot: 0 },
  { f: 0, col: 5, row: 15, t: "O", rot: 0 },
  { f: 0, col: 4, row: 18, t: "M", rot: 0 },
  { f: 0, col: 5, row: 17, t: "A", rot: 0 },
  { f: 0, col: 6, row: 15, t: "J", rot: 0 },
  { f: 0, col: 1, row: 14, t: "V", rot: 0 },

  // Ground floor: south-centre room (the player starts here).
  { f: 0, col: 9, row: 16, t: "B", rot: 180 },
  { f: 0, col: 10, row: 16, t: "D", rot: 180 },
  { f: 0, col: 9, row: 14, t: "W", rot: 0 },
  { f: 0, col: 12, row: 15, t: "H", rot: 0 },
  { f: 0, col: 13, row: 15, t: "O", rot: 0 },
  { f: 0, col: 12, row: 18, t: "M", rot: 0 },
  { f: 0, col: 13, row: 17, t: "A", rot: 0 },
  { f: 0, col: 14, row: 15, t: "J", rot: 0 },
  { f: 0, col: 8, row: 18, t: "L", rot: 0 },

  // Ground floor: south-east room and ensuite.
  { f: 0, col: 18, row: 16, t: "B", rot: 180 },
  { f: 0, col: 17, row: 16, t: "D", rot: 180 },
  { f: 0, col: 17, row: 14, t: "W", rot: 0 },
  { f: 0, col: 20, row: 15, t: "H", rot: 0 },
  { f: 0, col: 21, row: 15, t: "O", rot: 0 },
  { f: 0, col: 20, row: 18, t: "M", rot: 0 },
  { f: 0, col: 21, row: 17, t: "A", rot: 0 },
  { f: 0, col: 22, row: 15, t: "J", rot: 0 },
  { f: 0, col: 16, row: 18, t: "V", rot: 0 },

  // Upstairs: three additional north-wing guest rooms with bathrooms.
  { f: 1, col: 2, row: 2, t: "B", rot: 0 },
  { f: 1, col: 5, row: 2, t: "D", rot: 0 },
  { f: 1, col: 2, row: 5, t: "W", rot: 180 },
  { f: 1, col: 4, row: 6, t: "H", rot: 180 },
  { f: 1, col: 5, row: 6, t: "O", rot: 180 },
  { f: 1, col: 4, row: 7, t: "M", rot: 180 },
  { f: 1, col: 5, row: 7, t: "A", rot: 180 },
  { f: 1, col: 6, row: 6, t: "J", rot: 180 },

  { f: 1, col: 9, row: 2, t: "B", rot: 0 },
  { f: 1, col: 13, row: 2, t: "D", rot: 0 },
  { f: 1, col: 9, row: 5, t: "W", rot: 180 },
  { f: 1, col: 12, row: 6, t: "H", rot: 180 },
  { f: 1, col: 13, row: 6, t: "O", rot: 180 },
  { f: 1, col: 12, row: 7, t: "M", rot: 180 },
  { f: 1, col: 13, row: 7, t: "A", rot: 180 },
  { f: 1, col: 14, row: 6, t: "J", rot: 180 },

  { f: 1, col: 18, row: 2, t: "B", rot: 0 },
  { f: 1, col: 21, row: 2, t: "D", rot: 0 },
  { f: 1, col: 17, row: 5, t: "W", rot: 180 },
  { f: 1, col: 19, row: 6, t: "H", rot: 180 },
  { f: 1, col: 20, row: 6, t: "O", rot: 180 },
  { f: 1, col: 19, row: 7, t: "M", rot: 180 },
  { f: 1, col: 20, row: 7, t: "A", rot: 180 },
  { f: 1, col: 21, row: 6, t: "J", rot: 180 },

  // Upstairs: three southern suites.
  { f: 1, col: 2, row: 16, t: "B", rot: 180 },
  { f: 1, col: 1, row: 16, t: "D", rot: 180 },
  { f: 1, col: 2, row: 14, t: "W", rot: 0 },
  { f: 1, col: 4, row: 15, t: "H", rot: 0 },
  { f: 1, col: 5, row: 15, t: "O", rot: 0 },
  { f: 1, col: 4, row: 18, t: "M", rot: 0 },
  { f: 1, col: 5, row: 17, t: "A", rot: 0 },
  { f: 1, col: 6, row: 15, t: "J", rot: 0 },

  { f: 1, col: 9, row: 16, t: "B", rot: 180 },
  { f: 1, col: 10, row: 16, t: "D", rot: 180 },
  { f: 1, col: 9, row: 14, t: "W", rot: 0 },
  { f: 1, col: 12, row: 15, t: "H", rot: 0 },
  { f: 1, col: 13, row: 15, t: "O", rot: 0 },
  { f: 1, col: 12, row: 18, t: "M", rot: 0 },
  { f: 1, col: 13, row: 17, t: "A", rot: 0 },
  { f: 1, col: 14, row: 15, t: "J", rot: 0 },

  { f: 1, col: 18, row: 16, t: "B", rot: 180 },
  { f: 1, col: 17, row: 16, t: "D", rot: 180 },
  { f: 1, col: 17, row: 14, t: "W", rot: 0 },
  { f: 1, col: 20, row: 15, t: "H", rot: 0 },
  { f: 1, col: 21, row: 15, t: "O", rot: 0 },
  { f: 1, col: 20, row: 18, t: "M", rot: 0 },
  { f: 1, col: 21, row: 17, t: "A", rot: 0 },
  { f: 1, col: 22, row: 15, t: "J", rot: 0 },

  // Dining room, kept well away from the guest-room hallways.
  { f: 0, col: 4, row: 22, t: "T", rot: 0 },
  { f: 0, col: 2, row: 21, t: "P", rot: 180 },
  { f: 0, col: 4, row: 21, t: "P", rot: 180 },
  { f: 0, col: 6, row: 21, t: "P", rot: 180 },
  { f: 0, col: 2, row: 23, t: "P", rot: 0 },
  { f: 0, col: 4, row: 23, t: "P", rot: 0 },
  { f: 0, col: 6, row: 23, t: "P", rot: 0 },
  { f: 0, col: 8, row: 22, t: "C", rot: 90 },

  // Kitchen: counters, cabinets, sink, refrigerator and range.
  { f: 0, col: 15, row: 21, t: "K", rot: 0 },
  { f: 0, col: 17, row: 21, t: "K", rot: 0 },
  { f: 0, col: 19, row: 21, t: "K", rot: 0 },
  { f: 0, col: 21, row: 21, t: "R", rot: 0 },
  { f: 0, col: 15, row: 23, t: "C", rot: 180 },
  { f: 0, col: 17, row: 23, t: "O", rot: 180 },
  { f: 0, col: 19, row: 23, t: "Q", rot: 180 },
  { f: 0, col: 21, row: 23, t: "K", rot: 180 },

  // Small upstairs sitting room and linen cupboards.
  { f: 1, col: 4, row: 22, t: "S", rot: 180 },
  { f: 1, col: 7, row: 22, t: "T", rot: 0 },
  { f: 1, col: 16, row: 22, t: "S", rot: 180 },
  { f: 1, col: 20, row: 22, t: "C", rot: 180 },
];

function toGrid(rows) {
  return rows.map((row) => row.split(""));
}

// The top storey reuses the full guest-wing footprint, with a second stairwell
// descending into the upper-floor lounge at the east end.
const grids = [toGrid(GROUND_ROWS), toGrid(UPPER_ROWS), toGrid(UPPER_ROWS)];
for (const floor of [1, 2]) {
  for (let row = 20; row <= 23; row++) grids[floor][row][22] = "U";
}
// The original ground-to-upper stairwell does not continue through the top
// storey; only the second flight reaches this floor.
for (let row = 4; row <= 9; row++) grids[2][row][22] = ".";
// Guest bathrooms are separated from the sleeping areas by short partition walls.
// The open cells at the end of each partition are the bathroom doorways.
for (const floor of [0, 1, 2]) {
  for (const col of [3, 11, 18]) {
    for (let row = 5; row <= 7; row++) grids[floor][row][col] = "#";
  }
  for (const [col, start, end] of [[3, 15, 18], [11, 15, 18], [19, 15, 18]]) {
    for (let row = start; row <= end; row++) grids[floor][row][col] = "#";
  }
}
// Furnish the third floor with the upper-floor suite plan so it feels lived-in,
// while keeping the new staircase landing clear.
FURNITURE.push(
  ...FURNITURE.filter((item) => item.f === 1).map((item) => ({ ...item, f: 2 }))
);
FURNITURE.forEach(({ f, col, row, t }) => {
  if (grids[f]?.[row]?.[col] && grids[f][row][col] !== "#") {
    grids[f][row][col] = t;
  }
});

export const TILES = grids;

export const KEY_CELLS = [
  { floor: 0, col: 10, row: 2 },
  { floor: 1, col: 17, row: 17 },
  { floor: 2, col: 10, row: 2 },
];

export const PLAYER_START = { floor: 0, col: 10, row: 18 };
// He begins on the top storey, giving the player room to learn the hotel and
// gather bearings before the patrol can descend.
export const AI_START = { floor: 2, col: 12, row: 11 };

export const LOCKED_DOOR_CELLS = [
  { id: "north-west-suite", floor: 0, col: 5, row: 9 },
  { id: "north-east-suite", floor: 0, col: 18, row: 9 },
  { id: "upper-east-suite", floor: 1, col: 18, row: 9 },
  { id: "penthouse-east-suite", floor: 2, col: 18, row: 9 },
];

const unlockedDoors = new Set();
export function resetMapDoors() {
  unlockedDoors.clear();
}
export function unlockMapDoor(id) {
  unlockedDoors.add(id);
}
export function isMapDoorUnlocked(id) {
  return unlockedDoors.has(id);
}
export function doorAt(floor, col, row) {
  return LOCKED_DOOR_CELLS.find(
    (door) => door.floor === floor && door.col === col && door.row === row
  ) || null;
}

const SOLID = new Set([
  "#", "B", "T", "W", "S", "D", "C", "V", "H", "O", "A", "M", "J",
  "L", "K", "R", "Q", "P",
]);

export function tileAt(floor, col, row) {
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return "#";
  const grid = grids[floor] || grids[0];
  return grid[row][col];
}

export function isBlocked(floor, col, row) {
  const door = doorAt(floor, col, row);
  if (door && !unlockedDoors.has(door.id)) return true;
  return SOLID.has(tileAt(floor, col, row));
}

export const isRamp = (col, row, floor = 0) => {
  if (col !== 22) return false;
  const firstFlight = row >= 4 && row <= 9 && (floor === 0 || floor === 1);
  const upperFlight = row >= 20 && row <= 23 && (floor === 1 || floor === 2);
  return firstFlight || upperFlight;
};

export function rampHeight(row, floor = 0, col = 22) {
  if (col === 22 && row >= 4 && row <= 9) {
    const t = Math.min(1, Math.max(0, (9 - row) / 5));
    return 0.35 + t * (FLOOR_H - 0.35);
  }
  if (col === 22 && row >= 20 && row <= 23) {
    const t = Math.min(1, Math.max(0, (23 - row) / 3));
    return FLOOR_H + 0.35 + t * (FLOOR_H - 0.35);
  }
  return floor * FLOOR_H;
}

export function floorFromHeight(y) {
  return Math.max(0, Math.min(2, Math.round(y / FLOOR_H)));
}

export function heightAt(floor, col, row) {
  if (isRamp(col, row, floor)) return rampHeight(row, floor, col);
  return floor * FLOOR_H;
}

export const cellToWorld = (col, row) => ({ x: col * CELL, z: row * CELL });
export const worldToCell = (x, z) => ({
  col: Math.round(x / CELL),
  row: Math.round(z / CELL),
});

export function collectOnFloor(floor, chars) {
  const out = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const ch = grids[floor][row][col];
      if (chars.includes(ch)) {
        out.push({
          t: ch,
          floor,
          col,
          row,
          x: col * CELL,
          z: row * CELL,
          y: heightAt(floor, col, row),
        });
      }
    }
  }
  return out;
}

export const FURNITURE_CELLS = FURNITURE
  // Ignore old placements that landed inside a wall tile. They were rendered
  // anyway, which is why some fixtures appeared embedded or floating.
  .filter(({ f, col, row }) => grids[f]?.[row]?.[col] && grids[f][row][col] !== "#")
  .map(({ f, col, row, t, rot }) => ({
    t,
    floor: f,
    col,
    row,
    rot: rot || 0,
    x: col * CELL,
    z: row * CELL,
    y: heightAt(f, col, row),
  }));

export const WALL_CELLS = grids.flatMap((_, floor) => collectOnFloor(floor, "#"));

export const EXIT_CELL = collectOnFloor(0, "E")[0] || {
  floor: 0, col: 0, row: 21, x: 0, z: 63, y: 0,
};

export const WALKABLE = grids.flatMap((_, floor) => collectOnFloor(floor, ".U"));

const NEIGHBORS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
];
const STAIR_LINKS = [
  { from: 0, to: 1, col: 22, row: 4 },
  { from: 1, to: 2, col: 22, row: 20 },
];
const nodeKey = (f, c, r) => f * GRID_SIZE * GRID_SIZE + r * GRID_SIZE + c;

function nearestOpen(floor, cell) {
  let frontier = [cell];
  const seen = new Set([nodeKey(floor, cell.col, cell.row)]);
  for (let depth = 0; depth < 8 && frontier.length; depth++) {
    const next = [];
    for (const c of frontier) {
      for (const [dc, dr] of NEIGHBORS) {
        const nc = c.col + dc;
        const nr = c.row + dr;
        if (nc < 0 || nr < 0 || nc >= GRID_SIZE || nr >= GRID_SIZE) continue;
        const k = nodeKey(floor, nc, nr);
        if (seen.has(k)) continue;
        seen.add(k);
        if (!isBlocked(floor, nc, nr)) return { floor, col: nc, row: nr };
        next.push({ col: nc, row: nr });
      }
    }
    frontier = next;
  }
  return null;
}

export function findPath(startFloor, start, goalFloor, goal) {
  let target = { floor: goalFloor, col: goal.col, row: goal.row };
  if (isBlocked(target.floor, target.col, target.row)) {
    // A locked doorway has two sides. Choose the side reachable from the
    // caller, rather than blindly selecting the geometrically nearest tile
    // (which could be inside the locked room).
    const candidates = NEIGHBORS
      .map(([dc, dr]) => ({ floor: target.floor, col: target.col + dc, row: target.row + dr }))
      .filter((cell) => cell.col >= 0 && cell.row >= 0 && cell.col < GRID_SIZE && cell.row < GRID_SIZE)
      .filter((cell) => !isBlocked(cell.floor, cell.col, cell.row));
    const reachable = candidates
      .map((cell) => ({ cell, path: findPath(startFloor, start, goalFloor, cell) }))
      .filter((result) => result.path.length > 0)
      .sort((a, b) => a.path.length - b.path.length);
    if (reachable.length) target = reachable[0].cell;
    else {
      const alt = nearestOpen(target.floor, target);
      if (!alt) return [];
      target = alt;
    }
  }

  const startK = nodeKey(startFloor, start.col, start.row);
  const goalK = nodeKey(target.floor, target.col, target.row);
  if (startK === goalK) return [{ floor: target.floor, col: target.col, row: target.row }];

  const heuristic = (f, c, r) =>
    Math.abs(c - target.col) + Math.abs(r - target.row) + Math.abs(f - target.floor) * 8;
  const open = [startK];
  const openMap = new Map([[startK, { f: startFloor, c: start.col, r: start.row, g: 0, score: 0 }]]);
  const cameFrom = new Map();
  const gScore = new Map([[startK, 0]]);

  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (openMap.get(open[i]).score < openMap.get(open[best]).score) best = i;
    }
    const currentKey = open.splice(best, 1)[0];
    const current = openMap.get(currentKey);
    openMap.delete(currentKey);

    if (currentKey === goalK) {
      const path = [];
      let k = currentKey;
      while (k !== undefined) {
        const f = Math.floor(k / (GRID_SIZE * GRID_SIZE));
        const rest = k - f * GRID_SIZE * GRID_SIZE;
        path.push({ floor: f, col: rest % GRID_SIZE, row: Math.floor(rest / GRID_SIZE) });
        k = cameFrom.get(k);
      }
      return path.reverse();
    }

    const next = [];
    for (const [dc, dr] of NEIGHBORS) {
      const nc = current.c + dc;
      const nr = current.r + dr;
      if (nc < 0 || nr < 0 || nc >= GRID_SIZE || nr >= GRID_SIZE) continue;
      if (isBlocked(current.f, nc, nr)) continue;
      next.push({ f: current.f, c: nc, r: nr, cost: 1 });
    }
    for (const stair of STAIR_LINKS) {
      if (current.c !== stair.col || current.r !== stair.row) continue;
      const other = current.f === stair.from ? stair.to : current.f === stair.to ? stair.from : -1;
      if (other >= 0 && !isBlocked(other, current.c, current.r)) {
        next.push({ f: other, c: current.c, r: current.r, cost: 8 });
      }
    }

    for (const n of next) {
      const nk = nodeKey(n.f, n.c, n.r);
      const tentative = current.g + n.cost;
      if (tentative < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, currentKey);
        gScore.set(nk, tentative);
        if (!openMap.has(nk)) open.push(nk);
        openMap.set(nk, {
          f: n.f, c: n.c, r: n.r, g: tentative,
          score: tentative + heuristic(n.f, n.c, n.r),
        });
      }
    }
  }
  return [];
}
