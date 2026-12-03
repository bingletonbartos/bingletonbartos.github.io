import * as THREE from "three";

export function buildAyowoki() {
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.position.y = 0.95;
  group.add(pivot);
  const model = new THREE.Group();
  model.position.y = -0.95;
  pivot.add(model);

  const suit = new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.7 });
  const suitShadow = new THREE.MeshStandardMaterial({ color: 0xbeb9b0, roughness: 0.8 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xd9cbbd, roughness: 0.88 });
  const skinShade = new THREE.MeshStandardMaterial({ color: 0x9c877c, roughness: 0.95 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x09090c, roughness: 0.3, metalness: 0.18 });
  const hairHighlight = new THREE.MeshStandardMaterial({ color: 0x242127, roughness: 0.36, metalness: 0.12 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf1eadb, roughness: 0.35 });
  const iris = new THREE.MeshStandardMaterial({ color: 0x9d6946, roughness: 0.26 });
  const pupil = new THREE.MeshStandardMaterial({ color: 0x070609, roughness: 0.2 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x19090b, roughness: 1 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xd6cbb4, roughness: 0.82 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x8d7444, metalness: 0.78, roughness: 0.35 });
  const glove = new THREE.MeshStandardMaterial({ color: 0xe4e0d8, roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.38, metalness: 0.22 });

  // A narrow, sloping torso and longer limbs give the silhouette a more
  // human-like stage-performer shape without resembling a specific person.
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 12), suitShadow);
  pelvis.scale.set(1.12, 0.78, 0.9);
  pelvis.position.y = 0.88;
  model.add(pelvis);

  const legGeo = new THREE.CylinderGeometry(0.105, 0.075, 0.93, 12);
  const shoeGeo = new THREE.BoxGeometry(0.2, 0.11, 0.36);
  const legL = new THREE.Group();
  legL.position.set(-0.15, 0.92, 0);
  const legLUpper = new THREE.Mesh(legGeo, suitShadow);
  legLUpper.position.y = -0.43;
  legL.add(legLUpper);
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
  shoeL.position.set(0, -0.91, 0.09);
  shoeL.scale.set(1.12, 0.72, 1.25);
  legL.add(shoeL);
  model.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.15, 0.92, 0);
  const legRUpper = new THREE.Mesh(legGeo, suitShadow);
  legRUpper.position.y = -0.43;
  legR.add(legRUpper);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat);
  shoeR.position.set(0, -0.91, 0.09);
  shoeR.scale.set(1.12, 0.72, 1.25);
  legR.add(shoeR);
  model.add(legR);

  const upper = new THREE.Group();
  model.add(upper);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.83, 16), suit);
  torso.position.y = 1.32;
  upper.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), suit);
  chest.scale.set(1.1, 0.7, 0.82);
  chest.position.set(0, 1.63, 0);
  upper.add(chest);
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.035), suitShadow);
  lapelL.position.set(-0.105, 1.55, 0.255);
  lapelL.rotation.z = -0.28;
  upper.add(lapelL);
  const lapelR = lapelL.clone();
  lapelR.position.x = 0.105;
  lapelR.rotation.z = 0.28;
  upper.add(lapelR);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.68, 0.028), trim);
  zip.position.set(0, 1.34, 0.29);
  upper.add(zip);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.055, 0.08), trim);
  collar.position.set(0, 1.77, 0.14);
  upper.add(collar);

  const shoulderGeo = new THREE.SphereGeometry(0.145, 12, 10);
  const shoulderL = new THREE.Mesh(shoulderGeo, suit);
  shoulderL.position.set(-0.32, 1.61, 0);
  upper.add(shoulderL);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = 0.32;
  upper.add(shoulderR);

  const armGeo = new THREE.CylinderGeometry(0.075, 0.06, 0.72, 10);
  const forearmGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.58, 10);
  const handGeo = new THREE.SphereGeometry(0.13, 12, 10);
  const armL = new THREE.Group();
  armL.position.set(-0.35, 1.58, 0);
  const armLUpper = new THREE.Mesh(armGeo, suit);
  armLUpper.position.y = -0.35;
  armL.add(armLUpper);
  const elbowL = new THREE.Group();
  elbowL.position.y = -0.7;
  const foreL = new THREE.Mesh(forearmGeo, suitShadow);
  foreL.position.y = -0.28;
  elbowL.add(foreL);
  const handL = new THREE.Mesh(handGeo, glove);
  handL.position.set(0, -0.58, 0.02);
  handL.scale.set(1.12, 0.42, 1.34);
  elbowL.add(handL);
  armL.add(elbowL);
  armL.userData.elbow = elbowL;
  armL.rotation.z = 0.08;
  upper.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.35, 1.58, 0);
  const armRUpper = new THREE.Mesh(armGeo, suit);
  armRUpper.position.y = -0.35;
  armR.add(armRUpper);
  const elbowR = new THREE.Group();
  elbowR.position.y = -0.7;
  const foreR = new THREE.Mesh(forearmGeo, suitShadow);
  foreR.position.y = -0.28;
  elbowR.add(foreR);
  const handR = new THREE.Mesh(handGeo, glove);
  handR.position.set(0, -0.58, 0.02);
  handR.scale.set(1.12, 0.42, 1.34);
  elbowR.add(handR);
  armR.add(elbowR);
  armR.userData.elbow = elbowR;
  armR.rotation.z = -0.08;
  upper.add(armR);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.17, 12), skin);
  neck.position.y = 1.82;
  upper.add(neck);
  const head = new THREE.Group();
  head.position.set(0, 2.02, 0.01);
  upper.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 18), skin);
  skull.scale.set(1.08, 1.13, 0.98);
  head.add(skull);
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinShade);
  cheekL.scale.set(1.15, 0.72, 0.42);
  cheekL.position.set(-0.16, -0.105, 0.14);
  head.add(cheekL);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.16;
  head.add(cheekR);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skin);
  jaw.scale.set(0.9, 0.72, 0.94);
  jaw.position.set(0, -0.16, 0.075);
  head.add(jaw);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 8), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.015, 0.235);
  head.add(nose);

  // Oversized eyes sit deep in dark sockets and do not blink in sync.
  [-1, 1].forEach((side, index) => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mouthMat);
    socket.scale.set(1.13, 1.22, 0.52);
    socket.position.set(0.115 * side, 0.065, 0.192);
    head.add(socket);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), eyeWhite);
    white.scale.set(index === 0 ? 1.05 : 0.94, 1.2, 0.72);
    white.position.set(0.115 * side, 0.06 + (index ? 0.005 : -0.002), 0.235);
    head.add(white);
    const irisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), iris);
    irisMesh.position.set(0.115 * side + (side * -0.012), 0.058, 0.296);
    head.add(irisMesh);
    const pupilMesh = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), pupil);
    pupilMesh.position.set(irisMesh.position.x, 0.058, 0.329);
    head.add(pupilMesh);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), eyeWhite);
    glint.position.set(pupilMesh.position.x - 0.008, 0.074, 0.348);
    head.add(glint);
  });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.065, 0.08), hairMat);
  browL.position.set(-0.12, 0.205, 0.17);
  browL.rotation.z = 0.25;
  head.add(browL);
  const browR = browL.clone();
  browR.position.x = 0.12;
  browR.rotation.z = -0.2;
  head.add(browR);

  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mouthMat);
  mouth.scale.set(1.28, 0.44, 0.58);
  mouth.position.set(0, -0.17, 0.235);
  head.add(mouth);
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    const w = i % 3 === 0 ? 0.035 : 0.026;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06 + (i % 2) * 0.018, 0.026), toothMat);
    tooth.position.set(-0.108 + i * 0.031, -0.115 + (i % 2 ? 0.012 : -0.005), 0.31);
    tooth.rotation.z = (i % 2 ? -1 : 1) * (0.12 + (i % 3) * 0.12);
    head.add(tooth);
    teeth.push(tooth);
  }

  // Swept-back, uneven strands are separate springy pivots so hair reacts to
  // sprints, crawls, turns and impacts instead of staying glued to the skull.
  const hair = [];
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
  cap.position.set(0, 0.09, -0.02);
  cap.scale.set(1.1, 1, 1.04);
  head.add(cap);
  const backMass = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14), hairMat);
  backMass.scale.set(1.04, 0.82, 1.05);
  backMass.position.set(0, -0.04, -0.13);
  head.add(backMass);
  for (let i = 0; i < 17; i++) {
    const a = (i / 16) * Math.PI - Math.PI / 2;
    const strand = new THREE.Group();
    const side = Math.sin(a);
    strand.position.set(side * 0.21, 0.03 + Math.cos(a) * 0.07, -0.075 - Math.abs(side) * 0.08);
    const length = 0.46 + (i % 4) * 0.11;
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.012, length, 7), i % 4 === 0 ? hairHighlight : hairMat);
    lock.position.y = -length * 0.48;
    lock.rotation.z = side * 0.28;
    strand.add(lock);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.17, 6), hairMat);
    tip.position.y = -length * 0.92;
    tip.rotation.z = side * 0.28;
    strand.add(tip);
    strand.userData = {
      baseX: -0.14 - (i % 3) * 0.08,
      baseZ: side * 0.22,
      phase: i * 0.73,
      velX: 0,
      velZ: 0,
    };
    head.add(strand);
    hair.push(strand);
  }
  // A loose forelock breaks the face silhouette and moves independently.
  for (let i = 0; i < 3; i++) {
    const bang = new THREE.Group();
    bang.position.set(-0.1 + i * 0.1, 0.2, 0.18);
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.012, 0.39 + i * 0.04, 7), hairMat);
    lock.position.y = -0.18;
    lock.position.z = 0.045;
    lock.rotation.z = (i - 1) * 0.28;
    bang.add(lock);
    bang.userData = { baseX: 0.08 + i * 0.02, baseZ: (i - 1) * 0.16, phase: i + 6, velX: 0, velZ: 0 };
    head.add(bang);
    hair.push(bang);
  }

  const parts = { legL, legR, armL, armR, upper, head, hair, pivot, model, teeth };
  return { group, parts };
}

const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));

export function animateAyowoki(parts, phase, speed, chasing, t, crawl = 0, dt = 0.016) {
  const c = Math.max(0, Math.min(1, crawl));
  const s = Math.sin(phase);
  const swing = Math.min(speed / 5.2, 1) * 0.78;
  const bob = Math.abs(s) * (speed > 0.2 ? 0.05 : 0.014);

  const standLegL = s * swing;
  const standLegR = -s * swing;
  const standArmL = chasing ? -1.0 + s * 0.3 : -s * swing * 0.72;
  const standArmR = chasing ? -1.0 - s * 0.3 : s * swing * 0.72;
  // The arms reach ahead while the legs brace behind, creating a real
  // hands-and-feet crawl instead of a kneeling shuffle.
  const crawlArmL = -1.16 + s * 0.16;
  const crawlArmR = -1.16 - s * 0.16;
  const crawlLegL = -0.18 - s * 0.2;
  const crawlLegR = -0.18 + s * 0.2;

  parts.pivot.rotation.x = lerp(0.02, 1.06, c);
  // This height keeps the palms and shoe soles on the floor plane.
  parts.pivot.position.y = lerp(0.95, 0.78, c) + (1 - c) * bob + c * Math.abs(s) * 0.014;
  parts.upper.rotation.x = lerp(0, -0.12 + Math.sin(t * 2.6) * 0.035, c);
  parts.upper.rotation.z = (1 - c) * Math.sin(t * 1.7) * 0.018;
  parts.upper.position.y = (1 - c) * bob;

  parts.legL.rotation.x = lerp(standLegL, crawlLegL, c);
  parts.legR.rotation.x = lerp(standLegR, crawlLegR, c);
  parts.legL.rotation.z = lerp(0, -0.08 + Math.sin(phase * 0.5) * 0.12, c);
  parts.legR.rotation.z = lerp(0, 0.08 - Math.sin(phase * 0.5) * 0.12, c);
  parts.armL.rotation.x = lerp(standArmL, crawlArmL, c);
  parts.armR.rotation.x = lerp(standArmR, crawlArmR, c);
  parts.armL.rotation.z = lerp(chasing ? 0.28 : 0.08, 0.38 + Math.sin(phase) * 0.12, c);
  parts.armR.rotation.z = lerp(chasing ? -0.28 : -0.08, -0.38 - Math.sin(phase) * 0.12, c);
  // Keep the elbows nearly straight while weight is carried through the hands;
  // alternate a small bend so the crawl has a clear left-right rhythm.
  parts.armL.userData.elbow.rotation.x = lerp(0.06, -0.53 + Math.max(0, s) * 0.1, c);
  parts.armR.userData.elbow.rotation.x = lerp(0.06, -0.53 + Math.max(0, -s) * 0.1, c);

  parts.head.rotation.x = lerp(chasing ? -0.16 : Math.sin(t * 1.6) * 0.05, -0.32 + Math.sin(t * 7.5) * 0.1, c);
  parts.head.rotation.z = lerp(Math.sin(t * 2.4) * 0.04, Math.sin(t * 5.1) * 0.14, c);
  parts.head.rotation.y = lerp(chasing ? Math.sin(t * 3) * 0.1 : Math.sin(t * 0.8) * 0.14, Math.sin(t * 3.4) * 0.22, c);

  const motion = Math.min(1.8, speed * 0.12);
  const hairAmount = 0.11 + motion * 0.22 + c * 0.16;
  parts.hair.forEach((strand) => {
    const u = strand.userData;
    const targetX = u.baseX + Math.sin(t * (5.4 + motion * 3) + u.phase) * hairAmount;
    const targetZ = u.baseZ + Math.cos(t * (4.1 + motion * 2) + u.phase) * hairAmount * 0.55;
    u.velX += (targetX - strand.rotation.x) * Math.min(1, dt * 18);
    u.velZ += (targetZ - strand.rotation.z) * Math.min(1, dt * 14);
    u.velX *= Math.max(0, 1 - dt * 5.5);
    u.velZ *= Math.max(0, 1 - dt * 5.5);
    strand.rotation.x += u.velX * dt * 7;
    strand.rotation.z += u.velZ * dt * 7;
  });
}
