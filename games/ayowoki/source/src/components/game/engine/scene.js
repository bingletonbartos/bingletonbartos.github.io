import * as THREE from "three";
import {
  CELL,
  WALL_H,
  FLOOR_H,
  GRID_SIZE,
  FURNITURE_CELLS,
  EXIT_CELL,
  KEY_CELLS,
  LOCKED_DOOR_CELLS,
  PLAYER_START,
  findPath,
  tileAt,
} from "./map";
import { makeCarpet, makeWallpaper, makeWood } from "./textures";

const CENTER = ((GRID_SIZE - 1) * CELL) / 2;

function furnitureMats(woodTex) {
  return {
    dark: new THREE.MeshStandardMaterial({ map: woodTex, color: 0x4a3527, roughness: 0.8 }),
    mid: new THREE.MeshStandardMaterial({ map: woodTex, color: 0x6b5138, roughness: 0.72 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 1, roughness: 0.35 }),
    sheet: new THREE.MeshStandardMaterial({ color: 0xa9aeb8, roughness: 0.95 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xd7d3c8, roughness: 0.92 }),
    blanket: new THREE.MeshStandardMaterial({ color: 0x571a22, roughness: 1 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0x3a1d24, roughness: 1 }),
    fabricLight: new THREE.MeshStandardMaterial({ color: 0x48252d, roughness: 1 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x9fb8bd,
      transparent: true,
      opacity: 0.24,
      roughness: 0.1,
      metalness: 0.5,
    }),
    runner: new THREE.MeshStandardMaterial({ color: 0x8c1f28, roughness: 1 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xc9c9c2, roughness: 0.24 }),
    porcelainDark: new THREE.MeshStandardMaterial({ color: 0x626c70, roughness: 0.25, metalness: 0.25 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xa6afb4, metalness: 0.86, roughness: 0.24 }),
    counter: new THREE.MeshStandardMaterial({ color: 0x393a39, roughness: 0.48 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x626a70, metalness: 0.8, roughness: 0.3 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x17191d, metalness: 0.35, roughness: 0.18 }),
  };
}

function makeBed(M) {
  const g = new THREE.Group();

  const legGeo = new THREE.BoxGeometry(0.15, 0.34, 0.15);
  [[-0.98, -0.86], [0.98, -0.86], [-0.98, 0.86], [0.98, 0.86]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, M.dark);
    leg.position.set(x, 0.17, z);
    g.add(leg);
  });

  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.2, 1.94), M.mid);
  rail.position.y = 0.42;
  g.add(rail);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.28, 1.84), M.sheet);
  mattress.position.y = 0.66;
  g.add(mattress);

  const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.16, 1.26), M.blanket);
  duvet.position.set(0, 0.85, 0.27);
  g.add(duvet);

  const fold = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.1, 0.26), M.sheet);
  fold.position.set(0, 0.9, -0.4);
  g.add(fold);

  [-0.5, 0.5].forEach((x) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.42), M.pillow);
    pillow.position.set(x, 0.9, -0.66);
    pillow.rotation.x = -0.12;
    g.add(pillow);
  });

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 0.12), M.dark);
  headboard.position.set(0, 0.72, -1.0);
  g.add(headboard);
  const headTop = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 0.2), M.mid);
  headTop.position.set(0, 1.26, -1.0);
  g.add(headTop);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.1), M.dark);
  footboard.position.set(0, 0.55, 1.0);
  g.add(footboard);

  return g;
}

function makeTable(M) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.6), M.mid);
  top.position.y = 0.98;
  g.add(top);

  [-0.72, 0.72].forEach((z) => {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.12, 0.08), M.mid);
    apron.position.set(0, 0.87, z);
    g.add(apron);
  });
  [-1.09, 1.09].forEach((x) => {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.34), M.mid);
    apron.position.set(x, 0.87, 0);
    g.add(apron);
  });

  const legGeo = new THREE.CylinderGeometry(0.065, 0.048, 0.86, 10);
  [[-1.02, -0.64], [1.02, -0.64], [-1.02, 0.64], [1.02, 0.64]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, M.dark);
    leg.position.set(x, 0.43, z);
    g.add(leg);
  });

  const runner = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.02, 1.44), M.runner);
  runner.position.y = 1.04;
  g.add(runner);

  return g;
}

function makeDresser(M) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.14, 0.82), M.mid);
  body.position.y = 0.72;
  g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 0.92), M.dark);
  top.position.y = 1.33;
  g.add(top);
  const footGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.14, 8);
  [[-0.82, -0.32], [0.82, -0.32], [-0.82, 0.32], [0.82, 0.32]].forEach(([x, z]) => {
    const foot = new THREE.Mesh(footGeo, M.dark);
    foot.position.set(x, 0.07, z);
    g.add(foot);
  });

  const drawers = [];
  for (let i = 0; i < 3; i++) {
    const y = 0.4 + i * 0.36;
    const drawer = new THREE.Group();
    drawer.position.set(0, y, 0.39);
    const front = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.3, 0.06), M.dark);
    front.position.z = 0.035;
    drawer.add(front);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.045, 0.62), M.mid);
    bottom.position.set(0, -0.13, -0.24);
    drawer.add(bottom);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.25, 0.05), M.mid);
    back.position.set(0, 0, -0.53);
    drawer.add(back);
    [-0.34, 0.34].forEach((x) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), M.brass);
      knob.position.set(x, 0, 0.08);
      drawer.add(knob);
    });
    drawer.userData.homeZ = 0.39;
    drawer.userData.open = false;
    g.add(drawer);
    drawers.push(drawer);
  }
  g.userData.drawers = drawers;
  return g;
}

function makeCabinet(M) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.16, 0.8), M.dark);
  plinth.position.y = 0.08;
  g.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.94, 0.72), M.mid);
  body.position.y = 1.05;
  g.add(body);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.86), M.dark);
  crown.position.y = 2.06;
  g.add(crown);

  const doors = [];
  [-0.45, 0.45].forEach((x, i) => {
    const hinge = new THREE.Group();
    hinge.position.set(x + (i === 0 ? -0.39 : 0.39), 1.2, 0.38);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.5, 0.055), M.dark);
    door.position.x = i === 0 ? 0.39 : -0.39;
    hinge.add(door);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.63, 1.28, 0.025), M.glass);
    pane.position.set(door.position.x, 0, 0.04);
    hinge.add(pane);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), M.brass);
    knob.position.set(i === 0 ? 0.69 : -0.69, -0.06, 0.09);
    hinge.add(knob);
    g.add(hinge);
    doors.push(hinge);
  });
  g.userData.doors = doors;
  g.userData.open = false;
  return g;
}

function makeToilet(M) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.36, 16), M.porcelain);
  base.position.y = 0.2;
  g.add(base);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), M.porcelain);
  bowl.scale.set(1, 0.48, 1.22);
  bowl.position.set(0, 0.39, 0.08);
  g.add(bowl);
  const opening = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 18), M.porcelainDark);
  opening.rotation.x = Math.PI / 2;
  opening.position.set(0, 0.53, 0.1);
  g.add(opening);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.22), M.porcelain);
  tank.position.set(0, 0.75, -0.32);
  g.add(tank);
  const flush = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 8), M.chrome);
  flush.rotation.x = Math.PI / 2;
  flush.position.set(0.15, 0.96, -0.19);
  g.add(flush);
  return g;
}

function makeSink(M) {
  const g = new THREE.Group();
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 0.55), M.mid);
  pedestal.position.y = 0.38;
  g.add(pedestal);
  const basin = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 12), M.porcelain);
  basin.scale.set(0.92, 0.28, 0.62);
  basin.position.set(0, 0.78, 0.02);
  g.add(basin);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 10), M.porcelainDark);
  inner.scale.set(0.9, 0.2, 0.58);
  inner.position.set(0, 0.81, 0.02);
  g.add(inner);
  const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 14, Math.PI), M.chrome);
  faucet.position.set(0, 0.98, -0.2);
  faucet.rotation.z = Math.PI;
  g.add(faucet);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), M.chrome);
  spout.position.set(0, 0.9, -0.06);
  g.add(spout);
  return g;
}

function makeMirror(M) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.3, 0.09), M.dark);
  frame.position.y = 1.78;
  g.add(frame);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.08), new THREE.MeshStandardMaterial({ color: 0x8d9da1, metalness: 0.85, roughness: 0.12, emissive: 0x10191b }));
  glass.position.set(0, 1.78, 0.055);
  g.add(glass);
  return g;
}

function makeBathtub(M) {
  const g = new THREE.Group();
  const feet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.82), M.dark);
  feet.position.y = 0.12;
  g.add(feet);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.46, 0.96), M.porcelain);
  shell.position.y = 0.39;
  g.add(shell);
  const basin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.68), M.porcelainDark);
  basin.position.set(0, 0.63, 0);
  g.add(basin);
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.015, 0.54), new THREE.MeshStandardMaterial({ color: 0x40575b, transparent: true, opacity: 0.58, roughness: 0.18 }));
  water.position.set(0, 0.69, 0);
  g.add(water);
  return g;
}

function makeShower(M) {
  const g = new THREE.Group();
  const pan = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 1.42), M.porcelain);
  pan.position.y = 0.12;
  g.add(pan);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.35, 8), M.chrome);
  pole.position.set(-0.56, 1.25, -0.55);
  g.add(pole);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 8), M.chrome);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 2.35, -0.55);
  g.add(rod);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.0, 8, 12), new THREE.MeshStandardMaterial({ color: 0x7a7770, transparent: true, opacity: 0.28, side: THREE.DoubleSide, roughness: 0.92 }));
  curtain.position.set(0.46, 1.24, -0.52);
  curtain.rotation.y = 0.03;
  g.add(curtain);
  return g;
}

function makeLamp(M) {
  const g = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), M.dark);
  table.position.y = 0.28;
  g.add(table);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.42, 10), M.brass);
  stem.position.y = 0.76;
  g.add(stem);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.33, 0.38, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0x8e8066, roughness: 0.95, side: THREE.DoubleSide }));
  shade.position.y = 1.13;
  g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0 }));
  bulb.position.y = 0.98;
  g.add(bulb);
  return g;
}

function makeKitchenCounter(M) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.82), M.mid);
  base.position.y = 0.48;
  g.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.12, 0.94), M.counter);
  top.position.y = 1.0;
  g.add(top);
  for (let x = -0.85; x <= 0.86; x += 0.85) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.04), M.dark);
    door.position.set(x, 0.48, 0.43);
    g.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.035), M.brass);
    handle.position.set(x + 0.2, 0.5, 0.47);
    g.add(handle);
  }
  return g;
}

function makeFridge(M) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.38, 0.9), M.steel);
  body.position.y = 1.22;
  g.add(body);
  const freezer = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.68, 0.045), M.blackGlass);
  freezer.position.set(0, 1.98, 0.47);
  g.add(freezer);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.48, 0.045), M.steel);
  door.position.set(0, 0.89, 0.47);
  g.add(door);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.07), M.chrome);
  handle.position.set(0.42, 1.04, 0.54);
  g.add(handle);
  return g;
}

function makeRange(M) {
  const g = makeKitchenCounter(M);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.045, 0.72), M.blackGlass);
  top.position.set(0, 1.09, 0);
  g.add(top);
  [-0.72, 0.72].forEach((x) => [-0.2, 0.2].forEach((z) => {
    const burner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14), M.steel);
    burner.position.set(x, 1.13, z);
    g.add(burner);
  }));
  return g;
}

function makeDiningChair(M) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.78), M.dark);
  seat.position.y = 0.58;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.9, 0.12), M.mid);
  back.position.set(0, 1.06, -0.34);
  g.add(back);
  [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.07), M.dark);
    leg.position.set(x, 0.29, z);
    g.add(leg);
  });
  return g;
}

function makeSofa(M) {
  const g = new THREE.Group();

  const footGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.18, 8);
  [[-1.0, -0.42], [1.0, -0.42], [-1.0, 0.42], [1.0, 0.42]].forEach(([x, z]) => {
    const foot = new THREE.Mesh(footGeo, M.dark);
    foot.position.set(x, 0.09, z);
    g.add(foot);
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 1.05), M.fabric);
  base.position.y = 0.34;
  g.add(base);

  [-0.56, 0.56].forEach((x) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 0.98), M.fabricLight);
    seat.position.set(x, 0.58, 0.02);
    g.add(seat);
  });

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.78, 0.22), M.fabric);
  back.position.set(0, 0.86, -0.42);
  back.rotation.x = -0.08;
  g.add(back);

  [-0.56, 0.56].forEach((x) => {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.16), M.fabricLight);
    cushion.position.set(x, 0.9, -0.28);
    cushion.rotation.x = -0.14;
    g.add(cushion);
  });

  [-1.09, 1.09].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 1.05), M.fabric);
    arm.position.set(x, 0.6, 0);
    g.add(arm);
  });

  return g;
}

function makeWardrobe(M) {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 0.86), M.dark);
  plinth.position.y = 0.07;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.24, 0.82), M.mid);
  body.position.y = 1.26;
  g.add(body);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.12, 0.94), M.dark);
  cornice.position.y = 2.44;
  g.add(cornice);

  [-0.47, 0.47].forEach((x, i) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.0, 0.05), M.mid);
    door.position.set(x, 1.26, 0.43);
    g.add(door);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.08, 0.03), M.dark);
    panel.position.set(x, 1.64, 0.46);
    g.add(panel);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), M.brass);
    handle.position.set(x + (i === 0 ? 0.34 : -0.34), 1.26, 0.48);
    g.add(handle);
  });

  return g;
}

function makeVase() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1d3b34, roughness: 0.35, metalness: 0.25 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.72, 12), mat);
  body.position.y = 0.36;
  g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.2, 12), mat);
  neck.position.y = 0.8;
  g.add(neck);
  return g;
}

function makeKey() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd9b13f,
    metalness: 1,
    roughness: 0.22,
    emissive: 0x6b4a00,
    emissiveIntensity: 1.4,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.034, 8, 18), gold);
  ring.position.y = 0.06;
  g.add(ring);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), gold);
  shaft.position.y = -0.16;
  g.add(shaft);
  const bit = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.05), gold);
  bit.position.set(0.07, -0.3, 0);
  g.add(bit);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffcc55, transparent: true, opacity: 0.07 })
  );
  g.add(halo);
  return g;
}

function frameMatFor() {
  return new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.8 });
}

function makeExit() {
  const g = new THREE.Group();
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x12141c, metalness: 0.55, roughness: 0.45 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 1, roughness: 0.3 });

  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 2.7), doorMat);
  panel.position.y = 1.3;
  g.add(panel);
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 2.9), frameMatFor());
  trimTop.position.y = 2.66;
  g.add(trimTop);
  [-1.45, 1.45].forEach((z) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.8, 0.14), frameMatFor());
    side.position.set(0, 1.4, z);
    g.add(side);
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), gold);
  bar.position.set(0.2, 1.05, 0.55);
  g.add(bar);

  const indicatorMat = new THREE.MeshStandardMaterial({
    color: 0x8b1220,
    emissive: 0xb8122b,
    emissiveIntensity: 2,
  });
  const indicator = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), indicatorMat);
  indicator.position.set(0.2, 1.85, -0.95);
  g.add(indicator);

  return { group: g, indicatorMat };
}

// Two physical stair flights connect all three storeys. The original north-east
// flight joins ground to level one; the second flight rises from the upper lounge.
function buildStairs(scene, woodTex) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x5a4432, roughness: 0.7 });
  const treadMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x6d523a, roughness: 0.6 });
  const STEPS = 18;

  const flight = ({ col, topRow, bottomRow, baseFloor }) => {
    const zStart = topRow * CELL - CELL / 2;
    const span = (bottomRow - topRow) * CELL;
    const depth = span / STEPS;
    const baseY = baseFloor * FLOOR_H;
    for (let i = 0; i < STEPS; i++) {
      const z = zStart + depth * (i + 0.5);
      const progress = Math.min(1, Math.max(0, 1 - (z - zStart) / span));
      const top = baseY + 0.35 + progress * (FLOOR_H - 0.35);
      const rise = Math.max(0.35, top - baseY);
      const body = new THREE.Mesh(new THREE.BoxGeometry(CELL - 0.06, rise, depth + 0.01), mat);
      body.position.set(col * CELL, baseY + rise / 2, z);
      g.add(body);
      const nosing = new THREE.Mesh(new THREE.BoxGeometry(CELL - 0.04, 0.05, depth + 0.06), treadMat);
      nosing.position.set(col * CELL, top + 0.01, z);
      g.add(nosing);
    }
  };

  flight({ col: 22, topRow: 4, bottomRow: 9, baseFloor: 0 });
  flight({ col: 22, topRow: 20, bottomRow: 23, baseFloor: 1 });
  scene.add(g);
}

function makeChandelier() {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0x8a6a35, metalness: 0.82, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x17130e, roughness: 0.65 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xffdca1, emissive: 0xffa84a, emissiveIntensity: 1.2 });
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), brass);
  chain.position.y = 2.3;
  g.add(chain);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), brass);
  hub.position.y = 1.82;
  g.add(hub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.78, 8), brass);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = a;
    arm.position.set(Math.cos(a) * 0.34, 1.78, Math.sin(a) * 0.34);
    g.add(arm);
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 8), dark);
    socket.position.set(Math.cos(a) * 0.72, 1.68, Math.sin(a) * 0.72);
    g.add(socket);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glass);
    bulb.position.set(Math.cos(a) * 0.72, 1.53, Math.sin(a) * 0.72);
    g.add(bulb);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 8, 32), brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.78;
  g.add(ring);
  return g;
}

function makeLockedDoor() {
  const group = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x1b1715, roughness: 0.82 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x34251e, roughness: 0.78 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xb18a48, metalness: 0.9, roughness: 0.3 });
  const sideA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.22), frame);
  sideA.position.set(-1.38, 1.42, 0);
  group.add(sideA);
  const sideB = sideA.clone();
  sideB.position.x = 1.38;
  group.add(sideB);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 0.22), frame);
  lintel.position.set(0, 2.83, 0);
  group.add(lintel);
  const pivot = new THREE.Group();
  pivot.position.set(-1.28, 0, 0.04);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.56, 2.65, 0.12), wood);
  panel.position.set(1.28, 1.32, 0);
  pivot.add(panel);
  const inset = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 0.035), frame);
  inset.position.set(1.28, 1.45, 0.08);
  pivot.add(inset);
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 0.035), frame);
  lower.position.set(1.28, 0.53, 0.08);
  pivot.add(lower);
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), brass);
  handle.position.set(2.28, 1.28, 0.15);
  pivot.add(handle);
  const keyPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.04), brass);
  keyPlate.position.set(2.27, 1.28, 0.12);
  pivot.add(keyPlate);
  group.add(pivot);
  group.userData.pivot = pivot;
  return group;
}

function makeStunPistolProp() {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.42, metalness: 0.38 });
  const grip = new THREE.MeshStandardMaterial({ color: 0x34251d, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.16), dark);
  body.position.y = 0.11;
  g.add(body);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.31, 8), dark);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.12, -0.19);
  g.add(barrel);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.15), grip);
  handle.position.set(0, -0.06, 0.04);
  handle.rotation.x = -0.22;
  g.add(handle);
  const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xa8eaff }));
  emitter.position.set(0, 0.12, -0.36);
  g.add(emitter);
  return g;
}

const BUILDERS = {
  B: makeBed,
  T: makeTable,
  D: makeDresser,
  C: makeCabinet,
  S: makeSofa,
  W: makeWardrobe,
  H: makeToilet,
  O: makeSink,
  M: makeMirror,
  A: makeBathtub,
  J: makeShower,
  L: makeLamp,
  K: makeKitchenCounter,
  R: makeFridge,
  Q: makeRange,
  P: makeDiningChair,
};

const HIDE_TYPES = { B: "bed", T: "table", S: "sofa", W: "wardrobe" };
const BACK_OFFSET = {
  B: 0.35, T: 0, D: 0.85, C: 0.85, S: 0.85, W: 0.9,
  H: 0, O: 0, M: 1.35, A: 0, J: 0, L: 0, K: 0, R: 0, Q: 0, P: 0,
};

function accessibleFromStart(floor, col, row) {
  return findPath(PLAYER_START.floor, PLAYER_START, floor, { col, row }).length > 0;
}

export function buildWorld(scene) {
  const world = {
    keys: [], vases: [], hideSpots: [], drawers: [], cabinets: [], doors: [],
    flickerLights: [], chandeliers: [], exit: null, randomizeItems: null,
  };
  const woodTex = makeWood();
  const M = furnitureMats(woodTex);

  const carpet = makeCarpet();
  carpet.repeat.set(GRID_SIZE, GRID_SIZE);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(GRID_SIZE * CELL, GRID_SIZE * CELL),
    new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.98 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(CENTER, 0, CENTER);
  floor.receiveShadow = true;
  scene.add(floor);

  const slabGeo = new THREE.BoxGeometry(CELL, 0.12, CELL);
  const upperCarpet = makeCarpet();
  upperCarpet.repeat.set(GRID_SIZE, GRID_SIZE);
  const slabMat = new THREE.MeshStandardMaterial({ map: upperCarpet, roughness: 0.95 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x12121a, roughness: 1 });
  const floorSlabs = [[], [], []];
  const floorCeilings = [[], [], []];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      for (let f = 0; f < 3; f++) {
        const tile = tileAt(f, col, row);
        if (f > 0 && tile !== "#") {
          const stairOpening = (f === 1 && col === 22 && row >= 5 && row <= 9)
            || (f === 2 && col === 22 && row >= 21 && row <= 23);
          if (!stairOpening) floorSlabs[f].push({ col, row });
        }
        if (f < 2 && tileAt(f + 1, col, row) === "#") floorCeilings[f].push({ col, row });
        if (f === 2 && tile !== "#") floorCeilings[f].push({ col, row });
      }
    }
  }

  const addInstanced = (list, y, mat, geo) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const matrix = new THREE.Matrix4();
    list.forEach((c, i) => {
      matrix.makeTranslation(c.col * CELL, y, c.row * CELL);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);
  };
  for (let f = 1; f < 3; f++) {
    addInstanced(floorSlabs[f], f * FLOOR_H - 0.06, slabMat, slabGeo);
  }
  for (let f = 0; f < 3; f++) {
    addInstanced(floorCeilings[f], f * FLOOR_H + WALL_H, ceilingMat, slabGeo);
  }

  const wallpaper = makeWallpaper();
  const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallpaper, color: 0x9c948a, roughness: 0.92 });
  const wallLevels = [[], [], []];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      for (let f = 0; f < 3; f++) {
        if (tileAt(f, col, row) === "#") wallLevels[f].push({ col, row });
      }
    }
  }
  wallLevels.forEach((walls, f) => {
    addInstanced(walls, f * FLOOR_H + WALL_H / 2, wallMat, wallGeo);
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.9 });
  const baseGeo = new THREE.BoxGeometry(CELL + 0.02, 0.16, CELL + 0.02);
  wallLevels.forEach((walls, f) => {
    addInstanced(walls, f * FLOOR_H + 0.08, baseMat, baseGeo);
  });

  buildStairs(scene, woodTex);
  scene.add(new THREE.HemisphereLight(0x93a4c4, 0x2a1712, 0.78));
  scene.add(new THREE.AmbientLight(0x5d6577, 0.52));

  const lamps = [
    { f: 0, col: 4, row: 11 }, { f: 0, col: 11, row: 11 },
    { f: 0, col: 18, row: 11 }, { f: 0, col: 11, row: 20 },
    { f: 0, col: 3, row: 5 }, { f: 0, col: 20, row: 5 },
    { f: 1, col: 4, row: 11 }, { f: 1, col: 11, row: 11 },
    { f: 1, col: 18, row: 11 }, { f: 1, col: 6, row: 22 },
    { f: 1, col: 3, row: 5 }, { f: 1, col: 19, row: 5 },
    { f: 2, col: 4, row: 11 }, { f: 2, col: 11, row: 11 },
    { f: 2, col: 18, row: 11 }, { f: 2, col: 6, row: 22 },
    { f: 2, col: 3, row: 5 }, { f: 2, col: 19, row: 5 },
  ];
  lamps.forEach(({ f, col, row }, index) => {
    const x = col * CELL;
    const z = row * CELL;
    const base = f * FLOOR_H;
    const light = new THREE.PointLight(index % 3 === 0 ? 0xffb877 : 0xd8c7a3, 20, 15, 2);
    light.position.set(x, base + 2.75, z);
    light.castShadow = false;
    if (light.castShadow) {
      light.shadow.mapSize.set(512, 512);
      light.shadow.camera.near = 0.2;
      light.shadow.camera.far = 18;
    }
    scene.add(light);
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0xffe6bd, emissive: 0xffbf75, emissiveIntensity: 0.9,
    });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.82), panelMat);
    panel.position.set(x, base + WALL_H - 0.12, z);
    scene.add(panel);
    world.flickerLights.push({ light, panelMat, base: light.intensity, timer: 1 + Math.random() * 9, phase: Math.random() * 6 });
  });

  // The dining chandelier anchors the ground floor; quieter fixtures mark both upper levels.
  [
    { f: 0, col: 4, row: 22, power: 38 },
    { f: 1, col: 11, row: 22, power: 24 },
    { f: 2, col: 11, row: 22, power: 19 },
  ].forEach(({ f, col, row, power }) => {
    const chandelier = makeChandelier();
    chandelier.position.set(col * CELL, f * FLOOR_H + 0.15, row * CELL);
    scene.add(chandelier);
    const light = new THREE.PointLight(0xffc98a, power, 19, 2);
    light.position.set(col * CELL, f * FLOOR_H + 1.75, row * CELL);
    light.castShadow = f === 0;
    if (light.castShadow) light.shadow.mapSize.set(512, 512);
    scene.add(light);
    world.chandeliers.push(chandelier);
    world.flickerLights.push({ light, panelMat: null, base: power, timer: 4 + Math.random() * 8, phase: Math.random() * 6 });
  });

  FURNITURE_CELLS.forEach((c) => {
    if (c.t === "V") {
      const vase = makeVase();
      vase.position.set(c.x, c.floor * FLOOR_H, c.z);
      vase.rotation.y = (c.rot * Math.PI) / 180;
      scene.add(vase);
      world.vases.push({ x: c.x, z: c.z, floor: c.floor, y: c.floor * FLOOR_H, group: vase, knocked: false });
      return;
    }
    const build = BUILDERS[c.t];
    if (!build) return;
    const mesh = build(M);
    const yaw = (c.rot * Math.PI) / 180;
    const back = BACK_OFFSET[c.t] || 0;
    const ox = -Math.sin(yaw) * back;
    const oz = -Math.cos(yaw) * back;
    mesh.position.set(c.x + ox, c.floor * FLOOR_H, c.z + oz);
    mesh.rotation.y = yaw;
    scene.add(mesh);

    const hideType = HIDE_TYPES[c.t];
    if (hideType) {
      const openingYaw = yaw + Math.PI;
      const openingDistance = hideType === "wardrobe" ? 1.65 : 1.45;
      world.hideSpots.push({
        x: c.x + ox, z: c.z + oz, floor: c.floor, type: hideType,
        openYaw: openingYaw,
        approach: {
          x: c.x + ox + Math.sin(yaw) * openingDistance,
          z: c.z + oz + Math.cos(yaw) * openingDistance,
        },
        cell: { floor: c.floor, col: c.col, row: c.row },
      });
    }

    if (c.t === "D" && mesh.userData.drawers) {
      mesh.userData.drawers.forEach((drawer, index) => {
        const local = new THREE.Vector3(0, 0, 0.78).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        const x = mesh.position.x + local.x;
        const z = mesh.position.z + local.z;
        const keyMesh = makeKey();
        keyMesh.scale.setScalar(0.5);
        keyMesh.position.set(0, 0.02, -0.16);
        keyMesh.visible = false;
        drawer.add(keyMesh);
        world.drawers.push({
          group: drawer, keyMesh, floor: c.floor, x, z,
          cell: { floor: c.floor, col: c.col, row: c.row },
          parent: mesh, index, opened: false, openAmount: 0, searched: false, hasKey: false,
        });
      });
    }

    if (c.t === "C" && mesh.userData.doors) {
      const local = new THREE.Vector3(0, 0, 0.9).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      const x = mesh.position.x + local.x;
      const z = mesh.position.z + local.z;
      const content = makeStunPistolProp();
      content.position.set(0, 0.9, -0.02);
      content.visible = false;
      mesh.add(content);
      world.cabinets.push({
        group: mesh, doors: mesh.userData.doors, content, floor: c.floor,
        x, z, cell: { floor: c.floor, col: c.col, row: c.row },
        opened: false, openAmount: 0, searched: false, hasPistol: false,
      });
    }
  });

  // Every guest wing has a visible open doorway. These are real door frames
  // and hinged panels, but they do not block the main escape routes.
  const roomEntrances = [
    { col: 11, row: 9 },
    { col: 5, row: 13 }, { col: 11, row: 13 }, { col: 18, row: 13 },
  ];
  for (let floor = 0; floor < 3; floor++) {
    for (const entrance of roomEntrances) {
      if (tileAt(floor, entrance.col, entrance.row) === "#") continue;
      if (LOCKED_DOOR_CELLS.some((door) => door.floor === floor && door.col === entrance.col && door.row === entrance.row)) continue;
      const doorway = makeLockedDoor();
      doorway.position.set(entrance.col * CELL, floor * FLOOR_H, entrance.row * CELL);
      doorway.userData.pivot.rotation.y = -1.42;
      scene.add(doorway);
    }
  }

  // Each ensuite also has a proper open door in its partition, so toilets and
  // mirrors no longer sit in the same undivided space as the beds.
  const bathroomEntrances = [
    { col: 3, row: 8 }, { col: 11, row: 8 }, { col: 18, row: 8 },
    { col: 3, row: 14 }, { col: 11, row: 14 }, { col: 19, row: 14 },
  ];
  for (let floor = 0; floor < 3; floor++) {
    for (const entrance of bathroomEntrances) {
      const doorway = makeLockedDoor();
      doorway.position.set(entrance.col * CELL, floor * FLOOR_H, entrance.row * CELL);
      doorway.rotation.y = Math.PI / 2;
      doorway.userData.pivot.rotation.y = -1.42;
      scene.add(doorway);
    }
  }

  // Room-key doors are physical door meshes and real pathfinding blockers.
  LOCKED_DOOR_CELLS.forEach((cell) => {
    const group = makeLockedDoor();
    group.position.set(cell.col * CELL, cell.floor * FLOOR_H, cell.row * CELL);
    scene.add(group);
    world.doors.push({
      ...cell, x: cell.col * CELL, z: cell.row * CELL,
      group, pivot: group.userData.pivot, opened: false, openAmount: 0,
    });
  });

  KEY_CELLS.forEach((c, i) => {
    const key = makeKey();
    const baseY = c.floor * FLOOR_H;
    key.position.set(c.col * CELL, baseY + 0.95, c.row * CELL);
    key.rotation.y = i * 1.7;
    scene.add(key);
    world.keys.push({ x: c.col * CELL, z: c.row * CELL, floor: c.floor, baseY, group: key, taken: false, seed: i });
  });

  world.randomizeItems = () => {
    world.drawers.forEach((drawer) => {
      drawer.hasKey = false;
      drawer.opened = false;
      drawer.openAmount = 0;
      drawer.searched = false;
      drawer.taken = false;
      drawer.group.position.z = drawer.group.userData.homeZ;
      drawer.keyMesh.visible = false;
    });
    world.cabinets.forEach((cabinet) => {
      cabinet.hasPistol = false;
      cabinet.opened = false;
      cabinet.openAmount = 0;
      cabinet.searched = false;
      cabinet.taken = false;
      cabinet.doors.forEach((door) => { door.rotation.y = 0; });
      cabinet.content.visible = false;
    });

    const validDrawers = world.drawers.filter((drawer) =>
      accessibleFromStart(drawer.floor, drawer.cell.col, drawer.cell.row)
    );
    const fallbackDrawer = world.drawers.find((drawer) =>
      drawer.floor === 0 && drawer.cell.col === 13 && drawer.cell.row === 16
    );
    const drawerPool = validDrawers.length ? validDrawers : (fallbackDrawer ? [fallbackDrawer] : []);
    if (drawerPool.length) {
      const chosen = drawerPool[Math.floor(Math.random() * drawerPool.length)];
      chosen.hasKey = true;
    }

    const validCabinets = world.cabinets.filter((cabinet) =>
      accessibleFromStart(cabinet.floor, cabinet.cell.col, cabinet.cell.row)
    );
    const fallbackCabinet = world.cabinets.find((cabinet) =>
      cabinet.floor === 0 && cabinet.cell.col === 15 && cabinet.cell.row === 23
    );
    const cabinetPool = validCabinets.length ? validCabinets : (fallbackCabinet ? [fallbackCabinet] : []);
    if (cabinetPool.length) {
      const chosen = cabinetPool[Math.floor(Math.random() * cabinetPool.length)];
      chosen.hasPistol = true;
    }
  };
  world.randomizeItems();

  const exit = makeExit();
  exit.group.position.set(EXIT_CELL.x, 0, EXIT_CELL.z);
  scene.add(exit.group);
  world.exit = {
    x: EXIT_CELL.x, z: EXIT_CELL.z, floor: 0,
    group: exit.group, indicatorMat: exit.indicatorMat, open: false,
  };

  // Keep the abandoned hotel's geometry shadowed while limiting shadow-casting
  // lights to the dining chandelier for a more affordable real-time scene.
  scene.traverse((object) => {
    if (object.isMesh || object.isInstancedMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return world;
}
