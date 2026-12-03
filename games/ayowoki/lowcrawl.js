(function () {
  if (!window.THREE) return;
const THREE = window.THREE;

const PI = Math.PI;
const ST = 0.2;
const LF = 0.13;
const UP = new THREE.Vector3(0, 1, 0);
const sphere = new THREE.SphereGeometry(1, 22, 16);

const material = (color, roughness = 0.72, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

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
  const geometry = new THREE.CylinderGeometry(radius, radius * 0.82, length, 14);
  geometry.translate(0, -length / 2, 0);
  return add(parent, geometry, mat);
}

function makeLimb(parent, side, frontZ, isArm, upperMat, lowerMat, handMat, shoeMat) {
  const upper = new THREE.Group();
  const lower = new THREE.Group();
  const foot = new THREE.Group();
  upper.position.set(side * (isArm ? 0.29 : 0.27), 0.49, frontZ);
  lower.position.y = -0.37;
  foot.position.y = -0.37;
  parent.add(upper);
  upper.add(lower);
  lower.add(foot);

  makeSegment(upper, isArm ? 0.05 : 0.064, 0.37, upperMat);
  add(upper, sphere, upperMat, [0, -0.01, 0], [0.058, 0.058, 0.058]);
  makeSegment(lower, isArm ? 0.043 : 0.053, 0.37, lowerMat);
  add(lower, sphere, lowerMat, [0, -0.01, 0], [0.05, 0.05, 0.05]);

  if (isArm) {
    add(lower, new THREE.CylinderGeometry(0.042, 0.042, 0.025, 12), handMat, [0, -0.31, 0]);
    add(foot, sphere, handMat, [0.035, -0.01, 0.015], [0.075, 0.038, 0.058]);
    const finger = new THREE.CylinderGeometry(0.011, 0.008, 0.075, 8);
    finger.rotateZ(PI / 2);
    for (let i = 0; i < 4; i++) {
      add(foot, finger, handMat, [0.105, -0.018, -0.035 + i * 0.022]);
    }
  } else {
    add(foot, sphere, shoeMat, [0.065, -0.026, 0.018], [0.14, 0.052, 0.078]);
    add(foot, new THREE.BoxGeometry(0.16, 0.055, 0.16), shoeMat, [0.09, -0.04, 0.035]);
  }

  upper.userData.elbow = lower;
  return {
    up: upper,
    lo: lower,
    foot,
    l1: 0.37,
    l2: 0.37,
    arm: isArm,
    side,
    anchorZ: frontZ,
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
  return { cy: out[0], ry: out[1], rx: out[2] };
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

function makeHeadGeometry() {
  const RX = 0.175;
  const RY = 0.21;
  const RZ = 0.14;
  const gauss = (v, s) => Math.exp(-(v * v) / (2 * s * s));
  const smooth = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const faceDepth = (y, side) => {
    const a = Math.abs(side);
    let d = 0;
    d += 0.016 * gauss(y - 0.07, 0.016) * gauss(a, 0.07);
    d -= 0.014 * gauss(y - 0.025, 0.02) * gauss(a - 0.058, 0.022);
    d += (0.006 + 0.03 * smooth(0.03, -0.05, y)) *
      smooth(0.07, 0.035, y) * smooth(-0.075, -0.058, y) *
      gauss(side, 0.009 + 0.011 * smooth(0, -0.05, y));
    d += 0.012 * gauss(y + 0.052, 0.012) * gauss(a - 0.022, 0.011);
    d += 0.011 * gauss(y + 0.02, 0.03) * gauss(a - 0.085, 0.03);
    d -= 0.016 * gauss(y + 0.075, 0.03) * gauss(a - 0.085, 0.03);
    d -= 0.012 * gauss(y - 0.09, 0.03) * gauss(a - 0.12, 0.03);
    d += 0.008 * gauss(y + 0.1, 0.016) * gauss(a, 0.055);
    d += 0.014 * gauss(y + 0.175, 0.022) * gauss(a, 0.04);
    d -= 0.006 * gauss(y + 0.13, 0.01) * gauss(a, 0.04);
    return d;
  };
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

function buildFace(head) {
  const skin = material(0x8d99b4, 0.62);
  const dark = material(0x14040a, 0.92);
  const eyeWhite = material(0xd9d9ce, 0.32);
  const iris = material(0xd31620, 0.26, { emissive: 0x5b0008, emissiveIntensity: 1.0 });
  const pupil = material(0x080206, 0.24);
  const lip = material(0x674653, 0.5);
  const teethMat = material(0xe6dec6, 0.35);
  const tongueMat = material(0x5a1a2a, 0.5);
  const browMat = material(0x15161d, 0.82);
  const texture = makeSkinMaps();
  const faceMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: texture.map,
    bumpMap: texture.bumpMap,
    bumpScale: 0.035,
    roughness: 0.59,
    clearcoat: 0.12,
    clearcoatRoughness: 0.52,
  });
  const geometry = makeHeadGeometry();
  const skull = add(head, geometry, faceMaterial);
  skull.castShadow = true;
  const backSkin = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color: 0x1b202c,
    roughness: 0.92,
    side: THREE.BackSide,
  }));
  head.add(backSkin);

  const eyes = [];
  const brows = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.058, 0.02, 0.126);
    head.add(eye);
    add(eye, new THREE.SphereGeometry(0.031, 20, 16), dark, [0, 0, 0], [1.08, 1.12, 0.68]);
    const ball = add(eye, new THREE.SphereGeometry(0.022, 24, 18), eyeWhite, [0, 0, 0.008], [1, 1, 0.8]);
    add(eye, new THREE.SphereGeometry(0.013, 20, 16), iris, [0, -0.001, 0.026], [1, 1, 0.3]);
    add(eye, new THREE.SphereGeometry(0.006, 16, 12), pupil, [0, -0.001, 0.030], [1, 1, 0.4]);
    add(eye, new THREE.SphereGeometry(0.0028, 10, 8), eyeWhite, [-0.004, 0.005, 0.032]);
    const upper = add(eye, new THREE.SphereGeometry(0.024, 20, 12), skin, [0, 0.023, 0.005], [1.12, 0.45, 0.78]);
    const lower = add(eye, new THREE.SphereGeometry(0.024, 20, 12), skin, [0, -0.023, 0.005], [1.12, 0.38, 0.78]);
    eyes.push({ ball, upper, lower });
    const browPoints = side < 0
      ? [[-0.105, 0.078, 0.105], [-0.08, 0.095, 0.13], [-0.045, 0.084, 0.137], [-0.022, 0.07, 0.14]]
      : [[0.022, 0.07, 0.14], [0.045, 0.084, 0.137], [0.08, 0.095, 0.13], [0.105, 0.078, 0.105]];
    const brow = makeCurve(head, browPoints, 0.009, browMat);
    brow.userData.side = side;
    brows.push(brow);
  }

  const nose = add(head, new THREE.SphereGeometry(1, 20, 16), skin, [0, -0.028, 0.153], [0.026, 0.034, 0.035]);
  for (const side of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.006, 10, 8), dark, [side * 0.016, -0.061, 0.164], [1, 0.7, 0.65]);
    add(head, new THREE.SphereGeometry(0.014, 14, 10), skin, [side * 0.15, -0.005, 0.04], [0.8, 1.1, 0.6]);
  }
  nose.castShadow = true;

  const mouth = add(head, new THREE.SphereGeometry(1, 24, 16), dark, [0, -0.104, 0.14], [0.076, 0.039, 0.024]);
  add(head, new THREE.SphereGeometry(1, 18, 12), tongueMat, [0, -0.125, 0.163], [0.047, 0.011, 0.009]);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.115, 0.12);
  head.add(jaw);
  add(jaw, new THREE.SphereGeometry(1, 22, 14), skin, [0, -0.018, 0.005], [0.078, 0.035, 0.045]);
  makeCurve(jaw, [[-0.071, 0.009, 0.04], [-0.035, 0.015, 0.049], [0, 0.018, 0.052], [0.035, 0.015, 0.049], [0.071, 0.009, 0.04]], 0.0055, lip);

  const tooth = new THREE.BoxGeometry(0.012, 0.027, 0.012);
  const teeth = [];
  for (let i = 0; i < 12; i++) {
    const x = -0.066 + i * 0.012;
    const height = i === 2 || i === 9 ? 0.034 : 0.02 + (i % 3) * 0.004;
    const upperTooth = add(head, tooth, teethMat, [x, -0.088, 0.161], [1, height / 0.027, 1]);
    upperTooth.rotation.z = (i % 2 ? -1 : 1) * 0.12;
    const lowerTooth = add(jaw, tooth, teethMat, [x, 0.009, 0.047], [1, height / 0.027, 1]);
    lowerTooth.rotation.z = (i % 2 ? 1 : -1) * 0.12;
    teeth.push(upperTooth, lowerTooth);
  }

  const glow = new THREE.PointLight(0xff2020, 0.65, 1.2, 2);
  glow.position.set(0, 0.02, 0.23);
  head.add(glow);
  return { eyes, brows, jaw, mouth, glow, teeth };
}

function buildHair(head) {
  const locks = [];
  const hairMat = material(0x11131a, 0.78);
  const strandGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
  for (let i = 0; i < 22; i++) {
    const theta = 0.24 + ((i * 0.618034) % 1) * 1.35;
    let azimuth = ((i * 0.754878) % 1) * 2 * PI;
    // Keep the face mostly clear while retaining a heavy, uneven hairline.
    if (Math.sin(azimuth) > 0.48 && theta > 0.7) azimuth += PI * 0.9;
    const normal = new THREE.Vector3(
      Math.sin(theta) * Math.cos(azimuth),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(azimuth),
    ).normalize();
    const root = new THREE.Vector3(
      0.14 * normal.x,
      0.205 * normal.y,
      0.125 * normal.z - 0.01,
    );
    const meshes = [];
    for (let k = 0; k < 6; k++) meshes.push(add(head, strandGeo, hairMat));
    locks.push({ normal, root, meshes, index: i });
  }
  return locks;
}

const tmpPosition = new THREE.Vector3();
const tmpDirection = new THREE.Vector3();
const tmpMid = new THREE.Vector3();

function updateHair(locks, time) {
  for (const lock of locks) {
    tmpPosition.copy(lock.root);
    tmpDirection.copy(lock.normal);
    for (let k = 0; k < 6; k++) {
      tmpDirection.x += Math.sin(time * 2.6 + lock.index + k * 0.6) * 0.1 * (k + 1) * 0.3;
      tmpDirection.z += Math.cos(time * 2.1 + lock.index * 1.3 + k * 0.5) * 0.1 * (k + 1) * 0.3;
      tmpDirection.y -= 0.55;
      tmpDirection.normalize();
      const length = 0.075;
      const radius = 0.016 * (1 - k * 0.1);
      const mesh = lock.meshes[k];
      tmpMid.copy(tmpPosition).addScaledVector(tmpDirection, length / 2);
      mesh.position.copy(tmpMid);
      mesh.quaternion.setFromUnitVectors(UP, tmpDirection);
      mesh.scale.set(radius, length, radius);
      tmpPosition.addScaledVector(tmpDirection, length);
    }
  }
}

function buildAyowoki() {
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
  torso.position.set(0, 0.55, 0);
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

  const collar = add(model, new THREE.TorusGeometry(0.085, 0.017, 8, 20), tan, [0, 0.56, 0.66]);
  collar.rotation.x = PI / 2;
  const neckGeo = new THREE.CylinderGeometry(0.06, 0.065, 0.25, 12);
  neckGeo.rotateX(PI / 2);
  add(model, neckGeo, material(0x8994ad, 0.6), [0, 0.56, 0.76]);

  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    arms.push(makeLimb(model, side, 0.43, true, jacket, jacketShade, glove, shoe));
    legs.push(makeLimb(model, side, -0.45, false, pants, pants, glove, shoe));
  }

  const head = new THREE.Group();
  head.position.set(0, 0.76, 0.88);
  model.add(head);
  const face = buildFace(head);
  const hair = buildHair(head);

  // Dreadlocks frame the face and trail along the back of the skull.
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

function animateAyowoki(parts, phase, speed, chasing, time, crawl = 0, dt = 0.016) {
  const bob = Math.sin(phase * 4 * PI) * 0.008;
  parts.pivot.position.y = bob;
  parts.pivot.rotation.x = Math.sin(time * 1.6) * 0.012;
  parts.torso.rotation.x = -0.055 + Math.sin(time * 2.2) * 0.022;
  parts.torso.rotation.z = Math.sin(time * 1.7) * 0.018;

  for (const limb of parts.limbs) {
    const step = gait(phase + limb.offset);
    const anchor = { y: 0.49, z: limb.anchorZ };
    const target = {
      y: (limb.arm ? 0.075 : 0.085) + step.y - bob,
      z: anchor.z + (limb.arm ? 0.14 : 0.02) + step.x,
    };
    solveLimb(limb, anchor, target, limb.arm ? -1 : 1);
    limb.up.rotation.z = limb.side * (limb.arm ? 1.05 : 0.92);
    limb.lo.rotation.z = limb.side * (limb.arm ? 0.72 : 0.62);
  }

  parts.head.position.set(0, 0.76 + Math.sin(phase * 4 * PI + 1) * 0.01, 0.88);
  parts.head.rotation.set(
    Math.sin(time * 1.9) * 0.08 + (chasing ? 0.12 : 0),
    Math.sin(time * 0.7) * 0.28,
    0.1 + Math.sin(time * 2.5) * 0.05,
  );

  const snarl = Math.pow(Math.max(0, Math.sin(time * 1.7)), 2);
  const jawOpen = 0.045 + 0.055 * Math.sin(time * 3) + snarl * 0.42 + Math.sin(time * 22) * 0.025 * snarl;
  parts.jaw.rotation.x = jawOpen + (chasing ? 0.24 : 0);
  parts.face.mouth.scale.y = 0.039 + snarl * 0.018 + (chasing ? 0.012 : 0);

  const blinkA = (time % 3.1) < 0.16 ? Math.sin((time % 3.1) / 0.16 * PI) : 0;
  const blinkB = ((time + 1.3) % 5.3) < 0.14
    ? Math.sin(((time + 1.3) % 5.3) / 0.14 * PI)
    : 0;
  const blink = Math.max(blinkA, blinkB);
  const flicker = 0.78 + 0.22 * Math.sin(time * 19) * Math.sin(time * 7.3);
  parts.face.glow.intensity = 0.65 * flicker + (chasing ? 0.32 : 0);
  for (let i = 0; i < parts.eyes.length; i++) {
    const eye = parts.eyes[i];
    const localBlink = i === 0 ? blink : Math.max(blinkB, blinkA * 0.45);
    eye.ball.scale.y = Math.max(0.08, 1 - localBlink * 0.92);
    eye.upper.position.y = 0.023 - localBlink * 0.018;
    eye.lower.position.y = -0.023 + localBlink * 0.018;
    eye.ball.rotation.y = Math.sin(time * 5) * 0.05 + Math.sin(time * 13) * 0.015;
    eye.ball.rotation.z = Math.sin(time * 3.7) * 0.03;
  }
  for (const brow of parts.brows) {
    brow.rotation.x = brow.userData.side * (0.12 + snarl * 0.22);
    brow.rotation.z = -brow.userData.side * (0.05 + snarl * 0.1);
  }
  updateHair(parts.hair, time + speed * 0.018);
}



  window.__animateLowCrawl = animateAyowoki;
  window.__attachLowCrawlCreature = function attachLowCrawlCreature(game) {
    if (!game || !game.ai || !game.scene || game.__lowCrawlAttached) return;
    const ai = game.ai;
    const oldGroup = ai.group;
    game.scene.remove(oldGroup);
    if (oldGroup && oldGroup.traverse) {
      oldGroup.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry && object.geometry.dispose && object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((mat) => mat && mat.dispose && mat.dispose());
      });
    }
    const built = buildAyowoki();
    built.parts.__isLowCrawl = true;
    ai.group = built.group;
    ai.parts = built.parts;
    game.scene.add(ai.group);
    ai.reset();
    animateAyowoki(ai.parts, 0, 0, false, 0, 0);
    ai.group.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    game.__lowCrawlAttached = true;
  };
})();
