import * as THREE from "three";

const PI = Math.PI;
const ST = 0.24; // stride length (longer legs -> longer steps)
const LF = 0.16; // foot lift
const L = 0.47; // limb segment length (was 0.37) -> lanky
const SHOULDER_Y = 0.62;
const TORSO_Y = 0.68;
const NECK_Y = 0.725;
const HEAD_Y = 0.9;
const HEAD_Z = 1.0;
const LID_UP = 0.0185;
const LID_LO = -0.021;
const UP = new THREE.Vector3(0, 1, 0);
const sphere = new THREE.SphereGeometry(1, 22, 16);

const material = (color, roughness = 0.72, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

const fr = (v) => v - Math.floor(v);
const hash = (n) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);

function add(parent, geometry, mat, position, scale) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (position) mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

function makeSegment(parent, radius, length, mat) {
  const geometry = new THREE.CylinderGeometry(radius, radius * 0.78, length, 14);
  geometry.translate(0, -length / 2, 0);
  return add(parent, geometry, mat);
}

function makeLimb(parent, side, frontZ, isArm, upperMat, lowerMat, handMat, shoeMat) {
  const upper = new THREE.Group();
  const lower = new THREE.Group();
  const foot = new THREE.Group();
  const anchorY = isArm ? SHOULDER_Y : 0.49;
  upper.position.set(side * (isArm ? 0.25 : 0.23), anchorY, frontZ);
  lower.position.y = -L;
  foot.position.y = -L;
  parent.add(upper);
  upper.add(lower);
  lower.add(foot);

  // Thinner limbs than before; combined with the longer segments this reads as gangly.
  makeSegment(upper, isArm ? 0.04 : 0.052, L, upperMat);
  add(upper, sphere, upperMat, [0, -0.01, 0], [0.046, 0.046, 0.046]);
  makeSegment(lower, isArm ? 0.033 : 0.042, L, lowerMat);
  add(lower, sphere, lowerMat, [0, -0.01, 0], [0.04, 0.04, 0.04]);

  if (isArm) {
    add(lower, new THREE.CylinderGeometry(0.034, 0.034, 0.025, 12), handMat, [0, -(L - 0.06), 0]);
    add(foot, sphere, handMat, [0.035, -0.01, 0.015], [0.07, 0.034, 0.052]);
    // Long, spidery fingers, slightly splayed.
    const finger = new THREE.CylinderGeometry(0.0085, 0.005, 0.12, 8);
    finger.rotateZ(PI / 2);
    const lengths = [0.9, 1.15, 1.1, 0.85];
    for (let i = 0; i < 4; i++) {
      const f = add(foot, finger, handMat, [0.05 + 0.06 * lengths[i], -0.018, -0.033 + i * 0.022], [lengths[i], 1, 1]);
      f.rotation.y = (i - 1.5) * 0.14;
    }
  } else {
    add(foot, sphere, shoeMat, [0.065, -0.026, 0.018], [0.15, 0.046, 0.07]);
    add(foot, new THREE.BoxGeometry(0.17, 0.05, 0.14), shoeMat, [0.095, -0.04, 0.035]);
  }

  upper.userData.elbow = lower;
  return {
    up: upper,
    lo: lower,
    foot,
    l1: L,
    l2: L,
    arm: isArm,
    side,
    anchorZ: frontZ,
    anchorY,
    offset: side > 0 ? (isArm ? 0 : 0.5) : (isArm ? 0.5 : 0),
  };
}

const torsoProfile = [
  [-0.60, 0, 0.004, 0.007],
  [-0.56, 0, 0.070, 0.095],
  [-0.48, 0, 0.128, 0.150],
  [-0.36, 0.004, 0.143, 0.160],
  [-0.22, 0.010, 0.151, 0.166],
  [-0.05, 0.014, 0.171, 0.185],
  [0.12, 0.010, 0.192, 0.207],
  [0.28, 0.003, 0.214, 0.231],
  [0.40, -0.004, 0.204, 0.228],
  [0.49, -0.012, 0.145, 0.177],
  [0.56, -0.020, 0.004, 0.008],
];

function torsoSection(z) {
  let i = 0;
  while (i < torsoProfile.length - 2 && z > torsoProfile[i + 1][0]) i++;
  const a = torsoProfile[i];
  const b = torsoProfile[i + 1];
  const prev = torsoProfile[Math.max(0, i - 1)];
  const next = torsoProfile[Math.min(torsoProfile.length - 1, i + 2)];
  const dx = b[0] - a[0];
  const t = Math.max(0, Math.min(1, (z - a[0]) / dx));
  const t2 = t * t;
  const t3 = t2 * t;
  const out = [];
  for (let k = 1; k <= 3; k++) {
    const ma = (b[k] - prev[k]) / (b[0] - prev[0] || 1);
    const mb = (next[k] - a[k]) / (next[0] - a[0] || 1);
    const value =
      (2 * t3 - 3 * t2 + 1) * a[k] +
      (t3 - 2 * t2 + t) * dx * ma +
      (-2 * t3 + 3 * t2) * b[k] +
      (t3 - t2) * dx * mb;
    out.push(k === 1 ? value : Math.max(0.001, value));
  }
  // Slim, gaunt ribcage. Seam and buttons read this too, so they stay aligned.
  return { cy: out[0] * 0.92, ry: out[1] * 0.86, rx: out[2] * 0.8 };
}

function makeTorsoGeometry() {
  const along = 72;
  const around = 64;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= along; i++) {
    const z = torsoProfile[0][0] +
      (torsoProfile[torsoProfile.length - 1][0] - torsoProfile[0][0]) * i / along;
    const section = torsoSection(z);
    for (let j = 0; j <= around; j++) {
      const angle = 2 * PI * j / around;
      positions.push(section.rx * Math.sin(angle), section.cy + section.ry * Math.cos(angle), z);
    }
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j;
      const b = a + around + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function seededRandom() {
  let seed = 7;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function makeSkinMaps() {
  if (typeof document === "undefined") return {};
  const random = seededRandom();
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return {};
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#7d89a6");
  gradient.addColorStop(0.5, "#98a2bd");
  gradient.addColorStop(1, "#727e9b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 360; i++) {
    const x = random() * 512;
    const y = random() * 256;
    const radius = 2 + random() * 9;
    const alpha = 0.025 + random() * 0.075;
    ctx.fillStyle = random() > 0.5
      ? `rgba(220,226,246,${alpha})`
      : `rgba(30,34,58,${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * (0.45 + random() * 0.8), random() * PI, 0, PI * 2);
    ctx.fill();
  }
  // Faint reddish capillaries / blotches so the skin looks sickly, not plastic.
  for (let i = 0; i < 60; i++) {
    const x = random() * 512;
    const y = random() * 256;
    ctx.strokeStyle = `rgba(120,30,50,${0.04 + random() * 0.06})`;
    ctx.lineWidth = 0.6 + random() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + random() * 30 - 15, y + random() * 30 - 15, x + random() * 40 - 20, y + random() * 40 - 20, x + random() * 50 - 25, y + random() * 50 - 25);
    ctx.stroke();
  }
  const bump = document.createElement("canvas");
  bump.width = 512;
  bump.height = 256;
  const bctx = bump.getContext("2d");
  if (bctx) {
    const image = bctx.createImageData(512, 256);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = 112 + (random() * 72 | 0);
      image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
      image.data[i + 3] = 255;
    }
    bctx.putImageData(image, 0, 0);
  }
  const map = new THREE.CanvasTexture(canvas);
  const bumpMap = new THREE.CanvasTexture(bump);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

// ---- Head shape -----------------------------------------------------------
const RX = 0.175;
const RY = 0.23; // slightly longer skull/jaw than before
const RZ = 0.14;
const gauss = (v, s) => Math.exp(-(v * v) / (2 * s * s));
const smooth = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

function faceDepth(y, side) {
  const a = Math.abs(side);
  let d = 0;
  d += 0.016 * gauss(y - 0.07, 0.016) * gauss(a, 0.07); // brow ridge
  d -= 0.014 * gauss(y - 0.025, 0.02) * gauss(a - 0.058, 0.022); // eye sockets
  d += (0.006 + 0.03 * smooth(0.03, -0.05, y)) *
    smooth(0.07, 0.035, y) * smooth(-0.075, -0.058, y) *
    gauss(side, 0.009 + 0.011 * smooth(0, -0.05, y)); // nose
  d += 0.012 * gauss(y + 0.052, 0.012) * gauss(a - 0.022, 0.011);
  d += 0.015 * gauss(y + 0.02, 0.03) * gauss(a - 0.085, 0.03); // cheekbones
  d -= 0.024 * gauss(y + 0.075, 0.03) * gauss(a - 0.085, 0.03); // hollow cheeks
  d -= 0.012 * gauss(y - 0.09, 0.03) * gauss(a - 0.12, 0.03);
  d += 0.008 * gauss(y + 0.1, 0.016) * gauss(a, 0.055);
  d += 0.02 * gauss(y + 0.18, 0.024) * gauss(a, 0.04); // longer, sharper chin
  d -= 0.006 * gauss(y + 0.13, 0.01) * gauss(a, 0.04);
  return d;
}

// Front surface depth of the head at lateral x / height y, so features can sit on the skin.
function surfaceZ(x, y) {
  const t = 1 - (x / RZ) ** 2 - (y / RY) ** 2;
  if (t <= 0.001) return 0;
  const z = RX * Math.sqrt(t);
  return z + faceDepth(y, x) * Math.min(1, z / 0.05);
}

function makeHeadGeometry() {
  const geometry = new THREE.SphereGeometry(1, 128, 72);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const ux = positions.getX(i);
    const uy = positions.getY(i);
    const uz = positions.getZ(i);
    const x = uz * RZ;
    const y = uy * RY;
    let z = ux * RX;
    if (z > 0) z += faceDepth(y, x) * Math.min(1, z / 0.05);
    positions.setXYZ(i, x, y, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function makeCurve(parent, points, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return add(parent, new THREE.TubeGeometry(curve, 32, radius, 7, false), mat);
}

// z of the mouth cavity front at a given x, so teeth follow a curved arch.
const archZ = (x) => 0.14 + 0.024 * Math.sqrt(Math.max(0.02, 0.8 - (x / 0.085) ** 2));

function buildFace(head) {
  const rnd = seededRandom();
  const dark = material(0x14040a, 0.92);
  const bagMat = material(0x626d8b, 0.75);
  const eyeWhite = material(0xe6cdc8, 0.3); // slightly bloodshot
  const irisMat = material(0xe0101c, 0.2, { emissive: 0xff1018, emissiveIntensity: 1.5 });
  const limbal = material(0x560008, 0.4, { emissive: 0x3a0005, emissiveIntensity: 0.8 });
  const pupil = material(0x050105, 0.2);
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lip = material(0x674653, 0.5);
  const teethMats = [
    material(0xe6dec6, 0.38),
    material(0xcdbd94, 0.42),
    material(0xa08a63, 0.5),
  ];
  const tongueMat = material(0x5a1a2a, 0.5);
  const browMat = material(0x15161d, 0.82);
  const texture = makeSkinMaps();
  const faceMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: texture.map,
    bumpMap: texture.bumpMap,
    bumpScale: 0.035,
    roughness: 0.59,
    clearcoat: 0.12,
    clearcoatRoughness: 0.52,
  });
  const geometry = makeHeadGeometry();
  const skull = add(head, geometry, faceMat);
  skull.castShadow = true;
  const backSkin = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color: 0x1b202c,
    roughness: 0.92,
    side: THREE.BackSide,
  }));
  head.add(backSkin);

  // ---- Eyes: deep dark sockets, glowing red irises with slit pupils, heavy angry lids.
  const eyes = [];
  const brows = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.058, 0.02, 0.121);
    head.add(eye);
    add(eye, new THREE.SphereGeometry(0.031, 20, 16), dark, [0, 0, 0], [1.2, 1.25, 0.9]);

    // Everything that should move when the eye looks around lives in `ball`.
    const ball = new THREE.Group();
    eye.add(ball);
    add(ball, new THREE.SphereGeometry(0.022, 24, 18), eyeWhite, [0, 0, 0.008], [1, 1, 0.8]);
    add(ball, new THREE.SphereGeometry(0.0175, 24, 16), limbal, [0, -0.001, 0.0245], [1, 1, 0.28]);
    add(ball, new THREE.SphereGeometry(0.0155, 24, 16), irisMat, [0, -0.001, 0.026], [1, 1, 0.3]);
    add(ball, new THREE.SphereGeometry(0.006, 16, 12), pupil, [0, -0.001, 0.0305], [0.5, 1.5, 0.4]);
    add(ball, new THREE.SphereGeometry(0.0028, 10, 8), glintMat, [-0.005, 0.006, 0.0335]);

    const upper = add(eye, new THREE.SphereGeometry(0.027, 20, 12), faceMat, [0, LID_UP, 0.008], [1.15, 0.5, 1.0]);
    const lower = add(eye, new THREE.SphereGeometry(0.027, 20, 12), faceMat, [0, LID_LO, 0.008], [1.15, 0.4, 1.0]);
    upper.rotation.z = side * 0.2;
    lower.rotation.z = -side * 0.08;
    eyes.push({ ball, upper, lower, side, gx: 0, gy: 0 });

    // Heavy brow ridge and sunken, dark under-eye bags.
    const ridge = add(head, sphere, faceMat,
      [side * 0.058, 0.064, surfaceZ(0.058, 0.064) - 0.004], [0.05, 0.013, 0.014]);
    ridge.rotation.z = side * 0.2;
    add(head, sphere, bagMat,
      [side * 0.058, -0.042, surfaceZ(0.058, -0.042) - 0.002], [0.034, 0.009, 0.01]);

    const pts = side < 0
      ? [[-0.108, 0.074], [-0.082, 0.092], [-0.048, 0.085], [-0.022, 0.07]]
      : [[0.022, 0.07], [0.048, 0.085], [0.082, 0.092], [0.108, 0.074]];
    const brow = makeCurve(head, pts.map(([x, y]) => [x, y, surfaceZ(x, y) + 0.006]), 0.01, browMat);
    brow.userData.side = side;
    brows.push(brow);
  }

  // ---- Nose and ears: sharper nose tip, longer pointy ears.
  add(head, sphere, faceMat, [0, -0.05, surfaceZ(0, -0.05) - 0.004], [0.02, 0.026, 0.02]);
  for (const side of [-1, 1]) {
    const nx = side * 0.016;
    add(head, new THREE.SphereGeometry(0.006, 10, 8), dark, [nx, -0.061, surfaceZ(nx, -0.061) - 0.002], [1, 0.7, 0.65]);
    const ear = add(head, new THREE.SphereGeometry(0.016, 14, 10), faceMat, [side * 0.15, 0.0, 0.04], [0.6, 1.6, 0.9]);
    ear.rotation.z = side * -0.12;
  }

  // ---- Mouth, jaw, lips.
  const mouth = add(head, new THREE.SphereGeometry(1, 24, 16), dark, [0, -0.104, 0.14], [0.085, 0.042, 0.024]);
  add(head, new THREE.SphereGeometry(1, 18, 12), tongueMat, [0, -0.125, 0.163], [0.047, 0.011, 0.009]);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.115, 0.12);
  head.add(jaw);
  add(jaw, new THREE.SphereGeometry(1, 22, 14), faceMat, [0, -0.02, 0.005], [0.074, 0.04, 0.045]);

  const lowerLip = [-0.078, -0.039, 0, 0.039, 0.078].map((x) =>
    [x, -0.008 + (x / 0.078) ** 2 * 0.014, archZ(x) - 0.12 + 0.006]);
  makeCurve(jaw, lowerLip, 0.005, lip);
  const upperLip = [-0.078, -0.039, 0, 0.039, 0.078].map((x) =>
    [x, -0.077 + (x / 0.078) ** 2 * 0.012, archZ(x) - 0.003]);
  makeCurve(head, upperLip, 0.0045, lip);

  // ---- Crooked teeth: random offsets, lean, twist, size, tint; fangs, broken stumps and a gap.
  const upperGeo = new THREE.CylinderGeometry(0.0065, 0.0024, 1, 5);
  upperGeo.translate(0, -0.5, 0); // base at the gum, tip hangs down
  const lowerGeo = new THREE.CylinderGeometry(0.0024, 0.0065, 1, 5);
  lowerGeo.translate(0, 0.5, 0); // base at the gum, tip points up
  const teeth = [];
  for (const isUpper of [true, false]) {
    const parent = isUpper ? head : jaw;
    for (let i = 0; i < 12; i++) {
      if (!isUpper && i === 4) continue; // missing lower tooth
      const x = (i - 5.5) * 0.0135 + (rnd() - 0.5) * 0.005;
      const fang = i === 2 || i === 9;
      let h = 0.02 + rnd() * 0.014;
      if (fang) h += 0.014;
      if (rnd() < 0.12) h *= 0.55; // broken
      if (!isUpper) h *= 0.85;
      const w = 0.85 + rnd() * 0.65;
      const z = archZ(x) - (isUpper ? 0 : 0.12) + 0.003 + (rnd() - 0.5) * (isUpper ? 0.008 : 0.012);
      const y = (isUpper ? -0.08 : 0) + (rnd() - 0.5) * 0.004;
      const tooth = add(parent, isUpper ? upperGeo : lowerGeo, teethMats[(rnd() * 3) | 0], [x, y, z], [w, h, w * 0.85]);
      tooth.rotation.set(
        (rnd() - 0.5) * 0.5,
        (rnd() - 0.5) * 0.7,
        (rnd() - 0.5) * 0.6 + (fang ? Math.sign(x) * 0.15 : 0),
      );
      teeth.push(tooth);
    }
  }

  const glow = new THREE.PointLight(0xff2020, 0.65, 1.2, 2);
  glow.position.set(0, 0.02, 0.23);
  head.add(glow);
  return { eyes, brows, jaw, mouth, glow, teeth, irisMat };
}

// ---- Hair: many tapered, swaying dreadlocks rendered as one InstancedMesh ------
const HAIR_SEGS = 8;

function buildHair(head) {
  const specs = [];
  // Main mop across the skull: top, back and sides.
  for (let i = 0; i < 68; i++) {
    const theta = 0.18 + fr(i * 0.618034) * 1.45;
    let azimuth = fr(i * 0.754878 + 0.13) * 2 * PI;
    // Keep the face clear: push locks that would land on it round to the back.
    if (Math.sin(azimuth) > 0.5 && theta > 0.75) azimuth = -azimuth;
    specs.push({ theta, azimuth, segLen: 0.045 + fr(i * 0.37 + 0.2) * 0.035, framing: false });
  }
  // Shorter locks hanging beside the face.
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    const azimuth = side > 0 ? 0.3 + fr(i * 0.29) * 0.25 : PI - 0.3 - fr(i * 0.29) * 0.25;
    specs.push({ theta: 1.0 + fr(i * 0.37) * 0.4, azimuth, segLen: 0.04 + fr(i * 0.53) * 0.015, framing: true });
  }

  const strandGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
  const mesh = new THREE.InstancedMesh(
    strandGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }),
    specs.length * HAIR_SEGS,
  );
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  head.add(mesh);

  const shades = [new THREE.Color(0x11131a), new THREE.Color(0x1c1e29), new THREE.Color(0x0a0b10)];
  const locks = [];
  specs.forEach((spec, i) => {
    const { theta, azimuth } = spec;
    const normal = new THREE.Vector3(
      Math.sin(theta) * Math.cos(azimuth),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(azimuth),
    ).normalize();
    const root = new THREE.Vector3(
      0.14 * normal.x,
      0.225 * normal.y,
      0.16 * normal.z - 0.005,
    );
    const base = i * HAIR_SEGS;
    const color = shades[i % 3];
    for (let k = 0; k < HAIR_SEGS; k++) mesh.setColorAt(base + k, color);
    locks.push({
      normal,
      root,
      base,
      index: i,
      segLen: spec.segLen,
      droop: (spec.framing ? 0.5 : 0.35) + fr(i * 0.91) * 0.35,
      radius: 0.012 + fr(i * 0.53 + 0.4) * 0.008,
    });
  });
  mesh.instanceColor.needsUpdate = true;
  locks.mesh = mesh;
  return locks;
}

const tmpPosition = new THREE.Vector3();
const tmpDirection = new THREE.Vector3();
const tmpMid = new THREE.Vector3();
const tmpObj = new THREE.Object3D();

function updateHair(locks, time) {
  const mesh = locks.mesh;
  for (const lock of locks) {
    tmpPosition.copy(lock.root);
    tmpDirection.copy(lock.normal);
    for (let k = 0; k < HAIR_SEGS; k++) {
      const sway = 0.03 * (k + 1);
      tmpDirection.x += Math.sin(time * 2.6 + lock.index + k * 0.6) * sway;
      tmpDirection.z += Math.cos(time * 2.1 + lock.index * 1.3 + k * 0.5) * sway;
      tmpDirection.y -= lock.droop;
      tmpDirection.normalize();
      const length = lock.segLen;
      const radius = lock.radius * (1 - k * 0.1);
      tmpMid.copy(tmpPosition).addScaledVector(tmpDirection, length / 2);
      tmpObj.position.copy(tmpMid);
      tmpObj.quaternion.setFromUnitVectors(UP, tmpDirection);
      tmpObj.scale.set(radius, length, radius);
      tmpObj.updateMatrix();
      mesh.setMatrixAt(lock.base + k, tmpObj.matrix);
      tmpPosition.addScaledVector(tmpDirection, length);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export function buildAyowoki() {
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  group.add(pivot);
  const model = new THREE.Group();
  pivot.add(model);

  const jacket = material(0x2b2e39, 0.91);
  const jacketShade = material(0x20232d, 0.9);
  const pants = material(0x242731, 0.9);
  const tan = material(0xc2a17b, 0.72);
  const glove = material(0xdce4ef, 0.58);
  const shoe = material(0x090b10, 0.56);
  const seam = material(0x484b57, 0.96);
  const buttons = material(0xa58f71, 0.72);

  const torso = new THREE.Group();
  torso.position.set(0, TORSO_Y, 0);
  torso.rotation.x = -0.055;
  model.add(torso);
  add(torso, makeTorsoGeometry(), jacket);
  const seamPoints = [];
  for (let i = 0; i <= 24; i++) {
    const z = -0.48 + 0.91 * i / 24;
    const section = torsoSection(z);
    const y = section.cy + 0.018;
    const x = section.rx * Math.sqrt(Math.max(0.05, 1 - ((y - section.cy) / section.ry) ** 2)) + 0.002;
    seamPoints.push([x, y, z]);
  }
  makeCurve(torso, seamPoints, 0.0035, seam);
  for (let i = 0; i < 6; i++) {
    const z = -0.36 + i * 0.145;
    const section = torsoSection(z);
    add(torso, new THREE.SphereGeometry(0.012, 10, 8), buttons,
      [section.rx * 0.94 + 0.003, section.cy - section.ry * 0.88, z], [1, 0.85, 0.55]);
  }
  add(torso, new THREE.BoxGeometry(0.02, 0.02, 0.3), tan, [0.02, -0.03, 0.59]);

  const collar = add(model, new THREE.TorusGeometry(0.08, 0.016, 8, 20), tan, [0, NECK_Y - 0.03, 0.66]);
  collar.rotation.x = PI / 2;
  // Long, thin neck tilting up toward the head.
  const neckGeo = new THREE.CylinderGeometry(0.05, 0.056, 0.36, 12);
  neckGeo.rotateX(PI / 2);
  const neck = add(model, neckGeo, material(0x8994ad, 0.6), [0, NECK_Y, 0.8]);
  neck.rotation.x = -0.15;

  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    arms.push(makeLimb(model, side, 0.45, true, jacket, jacketShade, glove, shoe));
    legs.push(makeLimb(model, side, -0.48, false, pants, pants, glove, shoe));
  }

  const head = new THREE.Group();
  head.position.set(0, HEAD_Y, HEAD_Z);
  model.add(head);
  const face = buildFace(head);
  const hair = buildHair(head);

  const parts = {
    legL: legs[0].up,
    legR: legs[1].up,
    armL: arms[0].up,
    armR: arms[1].up,
    upper: torso,
    head,
    hair,
    pivot,
    model,
    teeth: face.teeth,
    jaw: face.jaw,
    eyes: face.eyes,
    brows: face.brows,
    face,
    limbs: [...arms, ...legs],
    torso,
  };
  return { group, parts };
}

function gait(phase) {
  const q = ((phase % 1) + 1) % 1;
  if (q < 0.6) return { x: ST * (1 - 2 * q / 0.6), y: 0 };
  const u = (q - 0.6) / 0.4;
  const eased = u * u * (3 - 2 * u);
  return { x: -ST + 2 * ST * eased, y: LF * Math.sin(PI * u) };
}

function solveLimb(limb, anchor, target, bendDirection) {
  const dx = target.z - anchor.z;
  const dy = target.y - anchor.y;
  const full = Math.hypot(dx, dy) || 0.0001;
  const distance = Math.min(Math.max(full, 0.01), limb.l1 + limb.l2 - 0.001);
  const ux = dx / full;
  const uy = dy / full;
  const a = (limb.l1 * limb.l1 - limb.l2 * limb.l2 + distance * distance) / (2 * distance);
  const h = Math.sqrt(Math.max(0, limb.l1 * limb.l1 - a * a));
  const jointZ = anchor.z + ux * a - uy * h * bendDirection;
  const jointY = anchor.y + uy * a + ux * h * bendDirection;
  const angleUpper = Math.atan2(jointZ - anchor.z, -(jointY - anchor.y));
  const angleLower = Math.atan2(target.z - jointZ, -(target.y - jointY));
  limb.up.rotation.x = -angleUpper;
  limb.lo.rotation.x = -(angleLower - angleUpper);
  limb.foot.rotation.x = angleLower;
}

const clamp = (value) => Math.max(0, Math.min(1, value));
const lerp = (a, b, amount) => a + (b - a) * clamp(amount);

export function animateAyowoki(parts, phase, speed, chasing, time, crawl = 0, dt = 0.016, grabbing = 0) {
  const crawlAmount = clamp(crawl);
  const grabAmount = clamp(grabbing);
  const strideStrength = 0.16 + crawlAmount * 0.08;
  const cycleWave = phase * 2 * PI;
  const bodyBob = Math.sin(cycleWave) * (0.008 + crawlAmount * 0.012);
  const weightShift = Math.sin(cycleWave + 0.35) * (0.009 + crawlAmount * 0.018);

  // A low, alternating four-point gait: each front hand plants opposite the rear foot.
  // The slight stance pause and toe lift stop the limbs from looking like rotating paddles.
  parts.pivot.position.y = bodyBob;
  parts.pivot.position.x = weightShift;
  parts.pivot.rotation.x = Math.sin(time * 1.6) * 0.012 + crawlAmount * 0.025;
  parts.pivot.rotation.z = Math.sin(cycleWave + 0.6) * (0.008 + crawlAmount * 0.022);
  parts.torso.rotation.x = -0.055 + Math.sin(time * 2.2) * 0.018 + Math.sin(cycleWave * 2) * crawlAmount * 0.025;
  parts.torso.rotation.z = Math.sin(cycleWave + 0.5) * (0.01 + crawlAmount * 0.018);

  for (const limb of parts.limbs) {
    const cycle = ((phase + limb.offset) % 1 + 1) % 1;
    const wave = cycle * 2 * PI;
    const reach = Math.cos(wave) * strideStrength;
    const toeLift = Math.pow(Math.max(0, Math.sin(wave)), 1.5) * (0.075 + crawlAmount * 0.075);
    const anchor = { y: limb.anchorY ?? SHOULDER_Y, z: limb.anchorZ };
    const target = {
      y: (limb.arm ? 0.075 : 0.07) + toeLift,
      z: anchor.z + (limb.arm ? 0.19 : -0.035) + reach,
    };

    if (grabAmount > 0 && limb.arm) {
      target.y += (0.24 - target.y) * grabAmount;
      target.z += 0.56 * grabAmount;
    } else if (grabAmount > 0) {
      target.y += 0.09 * grabAmount;
      target.z -= 0.08 * grabAmount;
    }

    solveLimb(limb, anchor, target, limb.arm ? -1 : 1);
    limb.up.rotation.z = limb.side * (limb.arm ? 1.02 : 0.9);
    limb.lo.rotation.z = limb.side * (limb.arm ? 0.68 : 0.58);
    if (limb.arm) limb.foot.rotation.z = limb.side * 0.06;
  }

  parts.head.position.set(
    0,
    HEAD_Y + Math.sin(cycleWave + 1) * (0.008 + crawlAmount * 0.012),
    HEAD_Z + Math.sin(cycleWave * 0.5) * crawlAmount * 0.018,
  );
  parts.head.rotation.set(
    Math.sin(time * 1.9) * 0.065 + (chasing ? 0.12 : 0) - grabAmount * 0.08,
    Math.sin(time * 0.7) * (0.2 - grabAmount * 0.12),
    0.1 + Math.sin(time * 2.5) * 0.045 + Math.sin(cycleWave + 0.4) * crawlAmount * 0.025,
  );

  const snarl = Math.pow(Math.max(0, Math.sin(time * 1.7)), 2);
  const jawOpen = 0.04 + 0.05 * Math.sin(time * 3) + snarl * 0.4 + Math.sin(time * 22) * 0.022 * snarl;
  parts.jaw.rotation.x = jawOpen + (chasing ? 0.2 : 0) + grabAmount * 0.62;
  parts.face.mouth.scale.y = 0.042 + snarl * 0.018 + (chasing ? 0.012 : 0) + grabAmount * 0.12;

  const blinkA = (time % 3.1) < 0.16 ? Math.sin((time % 3.1) / 0.16 * PI) : 0;
  const blinkB = ((time + 1.3) % 5.3) < 0.14
    ? Math.sin(((time + 1.3) % 5.3) / 0.14 * PI)
    : 0;
  const blink = Math.max(blinkA, blinkB);
  const flicker = 0.78 + 0.22 * Math.sin(time * 19) * Math.sin(time * 7.3);
  parts.face.glow.intensity = 0.65 * flicker + (chasing ? 0.32 : 0) + grabAmount * 0.55;
  parts.face.irisMat.emissiveIntensity = 1.3 + 0.35 * flicker + (chasing ? 0.9 : 0) + grabAmount * 0.8;

  const step = Math.floor(time * 1.7);
  let tx;
  let ty;
  if (chasing || grabAmount > 0) {
    tx = Math.sin(time * 31) * 0.02;
    ty = 0.04;
  } else if (hash(step + 5) < 0.25) {
    tx = 0;
    ty = 0;
  } else {
    tx = (hash(step) - 0.5) * 1.0;
    ty = (hash(step + 17) - 0.5) * 0.55;
  }

  for (let i = 0; i < parts.eyes.length; i++) {
    const eye = parts.eyes[i];
    const k = 1 - Math.exp(-dt * (i === 0 ? 24 : 14));
    eye.gx += (tx - eye.gx) * k;
    eye.gy += (ty - eye.gy) * k;
    const jx = Math.sin(time * 13 + i * 2) * 0.012;
    const jy = Math.sin(time * 17 + i) * 0.01;
    eye.ball.rotation.set(-(eye.gy + jy), eye.gx + jx, 0);
    const localBlink = i === 0 ? blink : Math.max(blinkB, blinkA * 0.45);
    eye.ball.scale.y = Math.max(0.08, 1 - localBlink * 0.92);
    eye.upper.position.y = LID_UP + eye.gy * 0.005 - localBlink * (LID_UP - 0.004);
    eye.lower.position.y = LID_LO + eye.gy * 0.003 + localBlink * (-LID_LO - 0.004);
    eye.upper.rotation.z = eye.side * (0.2 + snarl * 0.12 + (chasing ? 0.1 : 0) + grabAmount * 0.12);
  }
  for (const brow of parts.brows) {
    const side = brow.userData.side;
    brow.position.y = -snarl * 0.006 - (chasing ? 0.004 : 0) - grabAmount * 0.008;
    brow.rotation.z = side * (0.08 + snarl * 0.12 + (chasing ? 0.06 : 0) + grabAmount * 0.08);
  }
  updateHair(parts.hair, time + speed * 0.018);
}