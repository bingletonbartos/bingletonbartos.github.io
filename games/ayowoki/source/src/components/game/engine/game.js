import * as THREE from "three";
import {
  CELL,
  FLOOR_H,
  isBlocked,
  isRamp,
  rampHeight,
  heightAt,
  floorFromHeight,
  worldToCell,
  PLAYER_START,
  AI_START,
  resetMapDoors,
  unlockMapDoor,
} from "./map";
import { buildWorld } from "./scene";
import { Ayowoki } from "./ayowoki";
import { animateAyowoki } from "./ayowokiModel";
import { Sfx } from "./audio";
import { VOICE_URL } from "@/lib/art";

const EYE = 1.62;
const R = 0.4;
const CORNERS = [[-R, -R], [R, -R], [-R, R], [R, R]];
const WHISTLE_CD = 3.5;
const UNLOCK_TIME = 3;

export class Game {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.cb = callbacks;
    this.sfx = new Sfx();
    this.sfx.setVoice(VOICE_URL);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05060b);
    this.scene.fog = new THREE.FogExp2(0x05060b, 0.032);
    this.camera = new THREE.PerspectiveCamera(74, 1, 0.08, 170);
    this.camera.rotation.order = "YXZ";
    this.scene.add(this.camera);

    this.world = buildWorld(this.scene);
    this.ai = new Ayowoki(this.scene, AI_START);
    this.difficulty = "normal";

    this.flash = new THREE.SpotLight(0xffe3bd, 82, 30, 0.76, 0.55, 1.5);
    this.flash.position.set(0.12, -0.12, 0);
    this.flashTarget = new THREE.Object3D();
    this.flashTarget.position.set(0, 0, -1);
    this.camera.add(this.flash);
    this.camera.add(this.flashTarget);
    this.flash.target = this.flashTarget;

    this.player = {
      pos: new THREE.Vector3(), yaw: 0, pitch: 0, bob: 0,
      keys: 0, hidden: false, hideSpot: null, hiddenSince: null, hideYaw: 0,
      roomKey: false, hasPistol: false, stunAmmo: 0,
    };
    this.floor = 0;
    this.touch = { x: 0, y: 0 };
    this.keysDown = new Set();
    this.dragging = false;
    this.prompt = null;
    this.activeSearch = null;
    this.searchProgress = 0;
    this.message = "";
    this.messageTimer = 0;
    this.enemyDist = 99;
    this.eyeY = EYE;
    this.noiseLevel = 0.05;
    this.noiseTimer = 0;
    this.whistleCd = 0;
    this.heartTimer = 0;
    this.hudTimer = 0;
    this.elapsed = 0;
    this.unlock = 0;
    this.exitActivated = false;
    this.environmentTimer = 5 + Math.random() * 5;
    this.stunFlash = 0;
    this.impactParticles = [];
    this.yankAnimation = null;
    this.grabSequence = null;
    this.grabCount = 0;
    this.grabOverlay = document.createElement("div");
    this.grabOverlay.className = "grab-qte";
    this.grabOverlay.hidden = true;
    this.canvas.parentElement?.appendChild(this.grabOverlay);
    this.running = false;
    this.ended = false;

    this.reset();
    this.bind();
    this.clock = new THREE.Clock();
    this.tick = this.tick.bind(this);
    this.resize();
    this.raf = requestAnimationFrame(this.tick);
  }

  setDifficulty(level) {
    this.difficulty = ["easy", "normal", "hard", "nightmare"].includes(level) ? level : "normal";
    this.ai.setDifficulty(this.difficulty);
  }

  setMessage(message, duration = 2.4) {
    this.message = message;
    this.messageTimer = duration;
  }

  reset() {
    resetMapDoors();
    const p = this.player;
    this.floor = PLAYER_START.floor;
    p.pos.set(PLAYER_START.col * CELL, PLAYER_START.floor * FLOOR_H, PLAYER_START.row * CELL);
    p.yaw = 0;
    p.pitch = 0;
    p.bob = 0;
    p.keys = 0;
    p.hidden = false;
    p.hideSpot = null;
    p.hiddenSince = null;
    p.hideYaw = 0;
    p.roomKey = false;
    p.hasPistol = false;
    p.stunAmmo = 0;

    if (this.ai.group.parent === this.camera) {
      this.camera.remove(this.ai.group);
      this.scene.add(this.ai.group);
    }
    this.ai.group.scale.setScalar(1);
    this.grabSequence = null;
    this.grabCount = 0;
    if (this.grabOverlay) this.grabOverlay.hidden = true;
    this.ai.setDifficulty(this.difficulty);
    this.ai.reset();
    this.world.randomizeItems?.();
    this.world.keys.forEach((k) => {
      k.taken = false;
      k.group.visible = true;
    });
    this.world.vases.forEach((v) => {
      v.knocked = false;
      v.group.rotation.set(0, 0, 0);
      v.group.position.y = v.floor * FLOOR_H;
    });
    this.world.doors.forEach((door) => {
      door.opened = false;
      door.openAmount = 0;
      door.pivot.rotation.y = 0;
    });
    this.world.exit.open = false;
    this.world.exit.indicatorMat.color.setHex(0x8b1220);
    this.world.exit.indicatorMat.emissive.setHex(0xb8122b);

    this.prompt = null;
    this.activeSearch = null;
    this.searchProgress = 0;
    this.message = "";
    this.messageTimer = 0;
    this.eyeY = EYE;
    this.noiseLevel = 0.05;
    this.noiseTimer = 0;
    this.whistleCd = 0;
    this.heartTimer = 0;
    this.hudTimer = 0;
    this.elapsed = 0;
    this.unlock = 0;
    this.exitActivated = false;
    this.environmentTimer = 5 + Math.random() * 5;
    this.stunFlash = 0;
    this.yankAnimation = null;
    this.impactParticles.forEach((p) => {
      this.scene.remove(p.mesh);
      p.mesh.geometry?.dispose();
      p.mesh.material?.dispose();
    });
    this.impactParticles = [];
    this.ended = false;
    this.camera.position.set(p.pos.x, p.pos.y + EYE, p.pos.z);
    this.camera.rotation.set(0, 0, 0);
  }

  begin() {
    if (this.ended) this.reset();
    this.running = true;
    this.sfx.resume();
    this.sfx.ambient();
    this.sfx.laugh(0.9, 0.4);
    this.clock.getDelta();
    try {
      const req = this.canvas.requestPointerLock?.();
      if (req && typeof req.catch === "function") req.catch(() => {});
    } catch (e) {
      // Drag-look remains available when pointer lock is blocked.
    }
    this.emitHud();
  }

  stop() {
    this.running = false;
    try {
      document.exitPointerLock?.();
    } catch (e) {
      // Ignore browsers that do not expose pointer lock.
    }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    this.canvas.removeEventListener("touchstart", this.onTouchStart);
    this.canvas.removeEventListener("touchmove", this.onTouchMove);
    this.canvas.removeEventListener("touchend", this.onTouchEnd);
    if (this.observer) this.observer.disconnect();
    this.grabOverlay?.remove();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map && m.map.dispose) m.map.dispose();
          m.dispose();
        });
      }
    });
    this.renderer.dispose();
  }

  bind() {
    this.onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", " ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
      this.keysDown.add(k);
      if (this.grabSequence) {
        if (k === "e") this.registerGrabTap();
        return;
      }
      if (!this.running || e.repeat) return;
      if (k === "e") this.interact();
      if (k === "f") this.whistle();
      if (k === "q") this.useStunItem();
    };
    this.onKeyUp = (e) => this.keysDown.delete(e.key.toLowerCase());
    this.onMouseDown = () => {
      if (!this.running) return;
      this.dragging = true;
      if (document.pointerLockElement !== this.canvas) {
        try {
          const req = this.canvas.requestPointerLock?.();
          if (req && typeof req.catch === "function") req.catch(() => {});
        } catch (e) {
          // Ignore pointer-lock errors.
        }
      }
    };
    this.onMouseUp = () => { this.dragging = false; };
    this.onMouseMove = (e) => {
      if (this.grabSequence) return;
      const locked = document.pointerLockElement === this.canvas;
      if (!locked && !this.dragging) return;
      const turn = (e.movementX || 0) * 0.0026;
      if (this.player.hidden) {
        const center = this.player.hideYaw || 0;
        this.player.yaw = Math.max(center - 0.82, Math.min(center + 0.82, this.player.yaw - turn));
      } else {
        this.player.yaw -= turn;
      }
      this.player.pitch -= (e.movementY || 0) * 0.0022;
      this.player.pitch = Math.max(-1.05, Math.min(1.05, this.player.pitch));
    };
    this.onBlur = () => {
      this.dragging = false;
      this.keysDown.clear();
      this.activeSearch = null;
      this.searchProgress = 0;
    };

    this.lastTouch = null;
    this.onTouchStart = (e) => {
      if (e.touches.length !== 1) { this.lastTouch = null; return; }
      this.lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    this.onTouchMove = (e) => {
      if (!this.lastTouch || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - this.lastTouch.x;
      const dy = t.clientY - this.lastTouch.y;
      this.lastTouch = { x: t.clientX, y: t.clientY };
      if (!this.running || this.grabSequence) return;
      this.player.yaw -= dx * 0.005;
      this.player.pitch = Math.max(-1.05, Math.min(1.05, this.player.pitch - dy * 0.004));
    };
    this.onTouchEnd = () => { this.lastTouch = null; };

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("blur", this.onBlur);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    this.canvas.addEventListener("touchstart", this.onTouchStart, { passive: true });
    this.canvas.addEventListener("touchmove", this.onTouchMove, { passive: true });
    this.canvas.addEventListener("touchend", this.onTouchEnd);
    if (typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(this.canvas);
    } else {
      window.addEventListener("resize", () => this.resize());
    }
  }

  setTouch(x, y) {
    this.touch.x = x;
    this.touch.y = y;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  canStand(x, z) {
    for (let i = 0; i < CORNERS.length; i++) {
      const c = worldToCell(x + CORNERS[i][0], z + CORNERS[i][1]);
      if (isRamp(c.col, c.row, this.floor)) continue;
      if (isBlocked(this.floor, c.col, c.row)) return false;
    }
    return true;
  }

  movePlayer(dx, dz) {
    const p = this.player;
    if (this.canStand(p.pos.x + dx, p.pos.z)) p.pos.x += dx;
    if (this.canStand(p.pos.x, p.pos.z + dz)) p.pos.z += dz;
  }

  syncVertical() {
    const cell = worldToCell(this.player.pos.x, this.player.pos.z);
    if (isRamp(cell.col, cell.row, this.floor)) {
      this.player.pos.y = rampHeight(cell.row, this.floor, cell.col);
      this.floor = floorFromHeight(this.player.pos.y);
    } else {
      this.player.pos.y = heightAt(this.floor, cell.col, cell.row);
    }
  }

  freeCellNear(cell) {
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dc, dr] of dirs) {
      if (!isBlocked(cell.floor, cell.col + dc, cell.row + dr)) return { floor: cell.floor, col: cell.col + dc, row: cell.row + dr };
    }
    return null;
  }

  nearestDrawerGroup(drawer) {
    return this.world.drawers.filter((d) => d.parent === drawer.parent);
  }

  interact() {
    const it = this.prompt;
    if (!it || this.activeSearch) return;
    if (it.type === "unhide") {
      const cell = this.freeCellNear(it.spot.cell);
      this.player.hidden = false;
      this.player.hideSpot = null;
      this.player.hiddenSince = null;
      this.player.hideYaw = 0;
      if (cell) {
        this.floor = cell.floor;
        this.player.pos.set(cell.col * CELL, cell.floor * FLOOR_H, cell.row * CELL);
      }
      this.prompt = null;
      return;
    }
    if (it.type === "hide") {
      const spot = it.spot;
      this.player.hidden = true;
      this.player.hideSpot = spot;
      this.player.hiddenSince = this.elapsed;
      this.player.hideYaw = spot.openYaw ?? this.player.yaw;
      this.player.yaw = this.player.hideYaw;
      this.floor = spot.floor;
      this.player.pos.set(spot.x, spot.floor * FLOOR_H, spot.z);
      this.sfx.step(0.5);
      return;
    }
    if (it.type === "key") {
      it.obj.taken = true;
      it.obj.group.visible = false;
      this.player.keys += 1;
      this.sfx.pickup();
      if (this.player.keys >= 3) {
        this.world.exit.indicatorMat.color.setHex(0x1f7a3a);
        this.world.exit.indicatorMat.emissive.setHex(0x2fd06a);
      }
      this.emitHud();
      return;
    }
    if (it.type === "roomkey") {
      this.player.roomKey = true;
      it.obj.taken = true;
      it.obj.keyMesh.visible = false;
      this.sfx.pickup();
      this.setMessage("Brass room key acquired. It fits the locked guest-room doors.");
      return;
    }
    if (it.type === "takePistol") {
      this.player.hasPistol = true;
      this.player.stunAmmo = 2;
      it.obj.content.visible = false;
      it.obj.taken = true;
      this.sfx.pickup();
      this.setMessage("Two stun charges found. Press Q to fire.");
      return;
    }
    if (it.type === "drawer") {
      this.activeSearch = { type: "drawer", obj: it.obj, progress: 0, duration: 1.65 };
      this.searchProgress = 0;
      this.sfx.drawer(false);
      this.noiseLevel = Math.max(this.noiseLevel, 0.22);
      this.ai.hear(this.player.pos, 6, this.sfx);
      return;
    }
    if (it.type === "cabinet") {
      this.activeSearch = { type: "cabinet", obj: it.obj, progress: 0, duration: 1.8 };
      this.searchProgress = 0;
      this.sfx.drawer(false);
      this.noiseLevel = Math.max(this.noiseLevel, 0.26);
      this.ai.hear(this.player.pos, 8, this.sfx);
      return;
    }
    if (it.type === "door") {
      if (!this.player.roomKey) {
        this.sfx.locked();
        this.setMessage("Locked. Find the brass room key in a guest-room drawer.");
        return;
      }
      this.activeSearch = { type: "door", obj: it.obj, progress: 0, duration: 1.45 };
      this.searchProgress = 0;
      this.sfx.door(false);
      this.noiseLevel = Math.max(this.noiseLevel, 0.18);
      this.ai.hear(this.player.pos, 7, this.sfx);
      return;
    }
    if (it.type === "exit") {
      if (this.player.keys < 3) this.sfx.locked();
      else {
        this.exitActivated = true;
        this.setMessage("The hotel exit is unlocking. Keep holding your position.", 2.8);
        this.sfx.door(false);
      }
    }
  }

  completeSearch() {
    const action = this.activeSearch;
    if (!action) return;
    const target = action.obj;
    if (action.type === "drawer") {
      target.opened = true;
      target.searched = true;
      target.group.userData.open = true;
      if (target.hasKey && !target.taken) {
        target.keyMesh.visible = true;
        this.setMessage("Something gold is inside the drawer.");
      } else {
        this.setMessage("Just dust and old hotel stationery.", 1.9);
      }
      this.sfx.drawer(true);
    } else if (action.type === "cabinet") {
      target.opened = true;
      target.searched = true;
      target.content.visible = target.hasPistol;
      this.sfx.door(true);
      this.setMessage(target.hasPistol ? "There is something tucked behind the cabinet door." : "The cabinet is empty.");
    } else if (action.type === "door") {
      target.opened = true;
      unlockMapDoor(target.id);
      this.sfx.door(true);
      this.setMessage("The guest-room lock clicks open.");
      this.noiseLevel = 0.8;
      this.ai.hear(this.player.pos, 15, this.sfx);
    }
    this.activeSearch = null;
    this.searchProgress = 0;
    this.prompt = null;
  }

  useStunItem() {
    if (!this.player.hasPistol || this.player.stunAmmo <= 0) {
      if (this.player.hasPistol) this.setMessage("No charges left.");
      return;
    }
    this.player.stunAmmo -= 1;
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    const toEnemy = this.ai.pos.clone().sub(this.player.pos);
    const dist = toEnemy.length();
    const sameFloor = Math.abs(this.ai.pos.y - this.player.pos.y) < 1.7;
    const aimDot = direction.normalize().dot(toEnemy.clone().normalize());
    const clearShot = sameFloor && dist < 18 && aimDot > 0.83 && this.ai.lineOfSight(this.player.pos);
    this.sfx.stun();
    this.stunFlash = 0.18;
    if (clearShot && this.ai.stun(toEnemy, 60)) {
      this.spawnImpact(this.ai.pos.clone().add(new THREE.Vector3(0, 1.1, 0)));
      this.setMessage("Direct hit. He will be down for about a minute.", 3.2);
      this.noiseLevel = 1;
      this.ai.sees = false;
    } else {
      const missPoint = this.player.pos.clone().add(direction.multiplyScalar(Math.min(9, dist)));
      this.spawnImpact(missPoint);
      this.setMessage("The shot cracks through the hotel. Keep moving.");
      this.noiseLevel = 1;
      this.ai.hear(this.player.pos, 55, this.sfx);
    }
  }

  spawnImpact(position) {
    for (let i = 0; i < 11; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xe0a26a : 0x9f3840, transparent: true, opacity: 0.92 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.045 + Math.random() * 0.045, 6, 6), mat);
      mesh.position.copy(position);
      this.scene.add(mesh);
      this.impactParticles.push({
        mesh,
        velocity: new THREE.Vector3((Math.random() - 0.5) * 5, 1.2 + Math.random() * 3.3, (Math.random() - 0.5) * 5),
        life: 0.4 + Math.random() * 0.42,
      });
    }
  }

  whistle() {
    if (this.whistleCd > 0) return;
    this.whistleCd = WHISTLE_CD;
    this.sfx.whistle();
    this.ai.hear(this.player.pos, 60, this.sfx);
    this.noiseLevel = 1;
    this.emitHud();
  }

  escape() {
    if (this.ended) return;
    this.ended = true;
    this.world.exit.open = true;
    this.sfx.win();
    this.stop();
    this.cb.onEnd?.({ result: "escaped", time: this.elapsed, keys: this.player.keys });
  }

  caught(yanked = false) {
    if (this.ended) return;
    this.ended = true;
    if (!this.grabSequence) this.sfx.scream();
    if (this.grabOverlay) this.grabOverlay.hidden = true;
    this.stop();
    this.cb.onEnd?.({ result: "caught", yanked, time: this.elapsed, keys: this.player.keys });
  }

  startGrab(yanked = false) {
    if (this.grabSequence || this.ended) return;

    this.grabCount += 1;
    const finalGrab = this.grabCount >= 2;
    const p = this.player;
    const dx = this.ai.pos.x - p.pos.x;
    const dz = this.ai.pos.z - p.pos.z;
    if (Math.hypot(dx, dz) > 0.05) p.yaw = Math.atan2(-dx, -dz);
    p.pitch = 0;
    p.hidden = false;
    p.hideSpot = null;
    p.hiddenSince = null;
    this.floor = floorFromHeight(p.pos.y);
    this.eyeY = EYE;
    this.camera.position.set(p.pos.x, p.pos.y + EYE, p.pos.z);
    this.camera.rotation.set(0, p.yaw, 0);

    this.keysDown.clear();
    this.touch.x = 0;
    this.touch.y = 0;
    this.activeSearch = null;
    this.searchProgress = 0;

    if (this.ai.group.parent) this.ai.group.parent.remove(this.ai.group);
    this.camera.add(this.ai.group);
    this.ai.group.visible = true;
    this.ai.group.position.set(0, -0.08, -3.35);
    this.ai.group.rotation.set(-0.08, 0, 0);
    this.ai.group.scale.setScalar(0.58);

    this.grabSequence = {
      elapsed: 0,
      stage: "leap",
      final: finalGrab,
      yanked,
      taps: 0,
      needed: 9,
      duration: finalGrab ? 1.42 : 2.25,
    };
    this.grabOverlay.hidden = true;
  }

  updateGrabOverlay() {
    const grab = this.grabSequence;
    if (!grab || !this.grabOverlay) return;
    this.grabOverlay.hidden = false;
    const progress = Math.min(100, grab.taps / grab.needed * 100);
    this.grabOverlay.innerHTML = `
      <div class="grab-qte__panel">
        <div class="grab-qte__eyebrow">${grab.final ? "NO SECOND CHANCE" : "HE'S ON YOU"}</div>
        <div class="grab-qte__title">${grab.final ? "HE HAS YOU" : "MASH E TO BREAK FREE"}</div>
        <div class="grab-qte__track"><span style="width:${progress}%"></span></div>
        <div class="grab-qte__hint">${grab.final ? "" : `${grab.taps} / ${grab.needed} PRESSES`}</div>
      </div>`;
  }

  registerGrabTap() {
    const grab = this.grabSequence;
    if (!grab || grab.final || grab.stage !== "cling") return;
    grab.taps += 1;
    this.updateGrabOverlay();
    if (grab.taps >= grab.needed) {
      grab.stage = "escape";
      grab.elapsed = 0;
      this.sfx.crash();
      this.grabOverlay.innerHTML = '<div class="grab-qte__panel"><div class="grab-qte__eyebrow">YOU GOT LOOSE</div><div class="grab-qte__title">MOVE!</div></div>';
    }
  }

  updateGrab(dt) {
    const grab = this.grabSequence;
    if (!grab) return;
    grab.elapsed += dt;
    this.elapsed += dt;
    this.ai.t += dt;
    this.ai.phase += dt * 2.8;

    if (grab.stage === "leap") {
      const t = Math.min(1, grab.elapsed / 0.38);
      const eased = 1 - Math.pow(1 - t, 3);
      this.ai.group.position.set(0, -0.08 - 0.65 * eased, -3.35 + 1.8 * eased);
      this.ai.group.rotation.set(-0.08 - 0.34 * eased, 0, Math.sin(this.elapsed * 17) * 0.035);
      this.ai.group.scale.setScalar(0.58 + 0.58 * eased);
      if (t >= 1) {
        grab.stage = "cling";
        grab.elapsed = 0;
        this.sfx.scream();
        this.updateGrabOverlay();
      }
    } else if (grab.stage === "escape") {
      const t = Math.min(1, grab.elapsed / 0.58);
      const eased = t * t * (3 - 2 * t);
      this.ai.group.position.set(0.36 * eased, -0.73 - 0.8 * eased, -1.55 - 1.8 * eased);
      this.ai.group.rotation.set(-0.34 + 0.8 * eased, 0, 0.72 * eased);
      this.ai.group.scale.setScalar(1.16 * (1 - eased) + 0.04);
      animateAyowoki(this.ai.parts, this.ai.phase, 0, true, this.ai.t, 1, dt, 1 - eased);
      if (t >= 1) this.releaseGrab();
      return;
    } else if (grab.stage === "cling") {
      this.ai.group.position.set(
        Math.sin(this.elapsed * 8) * 0.025,
        -0.73 + Math.sin(this.elapsed * 12) * 0.018,
        -1.55,
      );
      this.ai.group.rotation.set(-0.42 + Math.sin(this.elapsed * 9) * 0.025, 0, Math.sin(this.elapsed * 7) * 0.035);
      this.ai.group.scale.setScalar(1.16);
      animateAyowoki(this.ai.parts, this.ai.phase, 0, true, this.ai.t, 1, dt, 1);
      if (grab.elapsed >= grab.duration) {
        this.grabOverlay.innerHTML = '<div class="grab-qte__panel"><div class="grab-qte__eyebrow">TOO LATE</div><div class="grab-qte__title">HE GOT YOU</div></div>';
        this.caught(grab.yanked);
        return;
      }
    }
  }

  releaseGrab() {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();

    if (this.ai.group.parent) this.ai.group.parent.remove(this.ai.group);
    this.scene.add(this.ai.group);
    this.ai.group.scale.setScalar(1);
    const releasePosition = this.player.pos.clone().addScaledVector(forward, 2.3);
    releasePosition.y = this.player.pos.y;
    const releaseCell = worldToCell(releasePosition.x, releasePosition.z);
    if (isBlocked(this.floor, releaseCell.col, releaseCell.row) && !isRamp(releaseCell.col, releaseCell.row, this.floor)) {
      releasePosition.copy(this.player.pos).addScaledVector(forward, 1.55);
    }
    this.ai.pos.copy(releasePosition);
    this.ai.floor = this.floor;
    this.ai.yaw = Math.atan2(this.player.pos.x - releasePosition.x, this.player.pos.z - releasePosition.z);
    this.ai.targetYaw = this.ai.yaw;
    this.ai.group.position.copy(releasePosition);
    this.ai.group.rotation.set(1.25, this.ai.yaw, 0.16);
    this.ai.state = "stunned";
    this.ai.stunRemaining = 2.3;
    this.ai.fallHeight = 0.28;
    this.ai.fallVelocity = 1.5;
    this.ai.ragdollVelocity.copy(forward).multiplyScalar(2.1);
    this.ai.ragdollJoints = [];
    this.ai.path = [];
    this.ai.moveSpeed = 0;
    this.grabSequence = null;
    this.grabOverlay.hidden = true;
    this.enemyDist = 2.3;
    this.noiseLevel = 1;
    this.setMessage("You broke free. Keep moving.", 2.4);
    this.emitHud();
  }

  startYank() {
    this.startGrab(true);
  }

  computePrompt() {
    const p = this.player;
    if (p.hidden) {
      this.prompt = { type: "unhide", spot: p.hideSpot, label: "Come out" };
      return;
    }

    for (const k of this.world.keys) {
      if (k.taken || k.floor !== this.floor) continue;
      if (Math.hypot(k.x - p.pos.x, k.z - p.pos.z) < 1.9) {
        this.prompt = { type: "key", obj: k, label: "Take the gold key" };
        return;
      }
    }

    let nearestDoor = null;
    let doorDistance = 2.65;
    for (const door of this.world.doors) {
      if (door.floor !== this.floor || door.opened) continue;
      const d = Math.hypot(door.x - p.pos.x, door.z - p.pos.z);
      if (d < doorDistance) { nearestDoor = door; doorDistance = d; }
    }
    if (nearestDoor) {
      this.prompt = {
        type: "door", obj: nearestDoor,
        label: p.roomKey ? "Unlock guest room" : "Locked guest room · brass key required",
      };
      return;
    }

    let nearestDrawer = null;
    let drawerDistance = 2.25;
    for (const drawer of this.world.drawers) {
      if (drawer.floor !== this.floor) continue;
      const d = Math.hypot(drawer.x - p.pos.x, drawer.z - p.pos.z);
      if (d < drawerDistance) { nearestDrawer = drawer; drawerDistance = d; }
    }
    if (nearestDrawer) {
      const drawers = this.nearestDrawerGroup(nearestDrawer);
      const keyInThisDresser = drawers.find((drawer) => drawer.opened && drawer.hasKey && !drawer.taken);
      if (keyInThisDresser && p.roomKey === false) {
        this.prompt = { type: "roomkey", obj: keyInThisDresser, label: "Take the brass room key" };
        return;
      }
      const unopened = drawers.find((drawer) => !drawer.opened);
      if (unopened) {
        this.prompt = { type: "drawer", obj: unopened, label: `Search drawer ${unopened.index + 1}` };
        return;
      }
    }

    let nearestCabinet = null;
    let cabinetDistance = 2.35;
    for (const cabinet of this.world.cabinets) {
      if (cabinet.floor !== this.floor) continue;
      const d = Math.hypot(cabinet.x - p.pos.x, cabinet.z - p.pos.z);
      if (d < cabinetDistance) { nearestCabinet = cabinet; cabinetDistance = d; }
    }
    if (nearestCabinet) {
      if (nearestCabinet.opened && nearestCabinet.hasPistol && !nearestCabinet.taken) {
        this.prompt = { type: "takePistol", obj: nearestCabinet, label: "Take the stun pistol" };
        return;
      }
      if (!nearestCabinet.opened) {
        this.prompt = { type: "cabinet", obj: nearestCabinet, label: "Search cabinet" };
        return;
      }
    }

    let best = null;
    let bestD = 3.25;
    for (const spot of this.world.hideSpots) {
      if (spot.floor !== this.floor) continue;
      const d = Math.hypot(spot.x - p.pos.x, spot.z - p.pos.z);
      if (d < bestD) { bestD = d; best = spot; }
    }
    if (best) {
      const labels = { bed: "Hide under the bed", table: "Hide under the table", sofa: "Hide behind the sofa", wardrobe: "Hide in the wardrobe" };
      this.prompt = { type: "hide", spot: best, label: labels[best.type] };
      return;
    }

    const exit = this.world.exit;
    if (this.floor === 0 && Math.hypot(exit.x - p.pos.x, exit.z - p.pos.z) < 3.4) {
      const missing = 3 - p.keys;
      this.prompt = {
        type: "exit",
        label: missing <= 0 ? "Unlock the hotel exit" : `Exit locked · ${missing} key${missing === 1 ? "" : "s"} missing`,
      };
      return;
    }
    this.prompt = null;
  }

  emitHud() {
    this.cb.onHud?.({
      keys: this.player.keys,
      prompt: this.prompt ? this.prompt.label : null,
      promptType: this.prompt ? this.prompt.type : null,
      noise: this.noiseLevel,
      whistle: this.whistleCd > 0 ? 1 - this.whistleCd / WHISTLE_CD : 1,
      danger: Math.max(0, 1 - this.enemyDist / 15),
      hidden: this.player.hidden,
      spotted: this.ai.state === "chase",
      unlock: this.unlock,
      floor: this.floor,
      time: this.elapsed,
      roomKey: this.player.roomKey,
      stunAmmo: this.player.stunAmmo,
      hasPistol: this.player.hasPistol,
      search: this.activeSearch ? this.searchProgress : 0,
      message: this.messageTimer > 0 ? this.message : "",
      stunned: this.ai.state === "stunned" ? this.ai.stunRemaining : 0,
      difficulty: this.difficulty,
    });
  }

  tick() {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.06);
    if (this.running) this.update(dt);
    else this.idle(dt);
    this.renderer.render(this.scene, this.camera);
  }

  idle(dt) {
    this.world.keys.forEach((k, i) => {
      if (k.taken) return;
      k.group.rotation.y += dt * 1.4;
      k.group.position.y = k.baseY + 0.95 + Math.sin(this.elapsed * 2 + i) * 0.08;
    });
  }

  updateAmbient(dt) {
    this.environmentTimer -= dt;
    if (this.environmentTimer <= 0) {
      this.environmentTimer = 9 + Math.random() * 14;
      const roll = Math.random();
      if (roll < 0.42) this.sfx.creak(0.22 + Math.random() * 0.3);
      else if (roll < 0.73) this.sfx.distantFootsteps(0.22 + Math.random() * 0.22);
      else this.sfx.distant(0.18 + Math.random() * 0.28);
    }

    for (const lamp of this.world.flickerLights) {
      lamp.phase += dt;
      lamp.timer -= dt;
      if (lamp.timer <= 0) {
        lamp.timer = 3 + Math.random() * 11;
        lamp.flash = Math.random() < 0.78 ? 0.09 + Math.random() * 0.12 : 0;
      }
      if (lamp.flash > 0) {
        lamp.flash = Math.max(0, lamp.flash - dt);
        const pulse = lamp.flash > 0 ? 0.08 : 0;
        lamp.light.intensity = lamp.base * pulse;
      } else {
        lamp.light.intensity = lamp.base * (0.86 + 0.08 * Math.sin(lamp.phase * 1.6));
      }
      if (lamp.panelMat) lamp.panelMat.emissiveIntensity = lamp.light.intensity > 2 ? 0.8 : 0.12;
    }

    for (const door of this.world.doors) {
      const target = door.opened ? 1 : 0;
      door.openAmount += (target - door.openAmount) * Math.min(1, dt * 2.6);
      door.pivot.rotation.y = -door.openAmount * 1.42;
    }
    for (const drawer of this.world.drawers) {
      const target = drawer.opened ? 0.48 : 0;
      drawer.openAmount += (target - drawer.openAmount) * Math.min(1, dt * 8.5);
      drawer.group.position.z = drawer.group.userData.homeZ + drawer.openAmount;
    }
    for (const cabinet of this.world.cabinets) {
      const target = cabinet.opened ? 1 : 0;
      cabinet.openAmount += (target - cabinet.openAmount) * Math.min(1, dt * 5.2);
      cabinet.doors[0].rotation.y = -cabinet.openAmount * 1.25;
      cabinet.doors[1].rotation.y = cabinet.openAmount * 1.25;
    }
    this.world.chandeliers.forEach((chandelier, index) => {
      chandelier.rotation.z = Math.sin(this.elapsed * 0.58 + index * 1.7) * 0.012;
      chandelier.rotation.x = Math.cos(this.elapsed * 0.43 + index) * 0.008;
    });

    this.stunFlash = Math.max(0, this.stunFlash - dt);
    for (let i = this.impactParticles.length - 1; i >= 0; i--) {
      const p = this.impactParticles[i];
      p.life -= dt;
      p.velocity.y -= 7.5 * dt;
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.mesh.material.opacity = Math.max(0, p.life * 1.8);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.impactParticles.splice(i, 1);
      }
    }
  }

  update(dt) {
    if (this.grabSequence) {
      this.updateGrab(dt);
      return;
    }

    this.elapsed += dt;
    this.updateAmbient(dt);
    if (this.whistleCd > 0) this.whistleCd = Math.max(0, this.whistleCd - dt);
    if (this.messageTimer > 0) this.messageTimer = Math.max(0, this.messageTimer - dt);

    const p = this.player;
    let moving = false;
    const searching = !!this.activeSearch;

    // Arrow keys let you cautiously check both sides while tucked inside a wardrobe.
    if (p.hidden) {
      const turn = (this.keysDown.has("arrowleft") ? 1 : 0) - (this.keysDown.has("arrowright") ? 1 : 0);
      if (turn) {
        const center = p.hideYaw || 0;
        p.yaw = Math.max(center - 0.82, Math.min(center + 0.82, p.yaw + turn * dt * 1.65));
      }
    }

    if (searching) {
      this.activeSearch.progress += dt;
      this.searchProgress = Math.min(1, this.activeSearch.progress / this.activeSearch.duration);
      if (this.searchProgress >= 1) this.completeSearch();
    }

    if (!p.hidden && !searching) {
      const touchMag = Math.hypot(this.touch.x, this.touch.y);
      const sprint = this.keysDown.has("shift") || touchMag > 0.92;
      const sneak = this.keysDown.has("control");
      const speed = sprint ? 4.8 : sneak ? 1.5 : 3;
      let fx = this.touch.x;
      let fz = this.touch.y;
      if (this.keysDown.has("w") || this.keysDown.has("arrowup")) fz += 1;
      if (this.keysDown.has("s") || this.keysDown.has("arrowdown")) fz -= 1;
      if (this.keysDown.has("a")) fx -= 1;
      if (this.keysDown.has("d")) fx += 1;
      if (this.keysDown.has("arrowleft")) p.yaw += dt * 1.9;
      if (this.keysDown.has("arrowright")) p.yaw -= dt * 1.9;

      const len = Math.hypot(fx, fz);
      if (len > 0.05) {
        fx /= Math.max(len, 1);
        fz /= Math.max(len, 1);
        const sin = Math.sin(p.yaw);
        const cos = Math.cos(p.yaw);
        const vx = -sin * fz + cos * fx;
        const vz = -cos * fz - sin * fx;
        this.movePlayer(vx * speed * dt, vz * speed * dt);
        this.syncVertical();
        moving = true;
        p.bob += dt * (sprint ? 13 : sneak ? 5 : 9);
        this.noiseTimer -= dt;
        if (this.noiseTimer <= 0) {
          const radius = sprint ? 18 : sneak ? 2.5 : 7;
          this.noiseTimer = sprint ? 0.28 : 0.5;
          this.ai.hear(p.pos, radius, this.sfx);
          this.sfx.step(sneak ? 0.35 : sprint ? 1 : 0.65);
          if (!sneak && Math.random() < 0.065) this.sfx.creak(0.14);
        }
      }
      const noiseTarget = moving ? (sprint ? 1 : sneak ? 0.14 : 0.42) : 0.04;
      this.noiseLevel += (noiseTarget - this.noiseLevel) * Math.min(1, dt * 6);
    } else {
      this.noiseLevel += (0.02 - this.noiseLevel) * Math.min(1, dt * 6);
    }

    for (const v of this.world.vases) {
      if (v.knocked || v.floor !== this.floor) continue;
      if (Math.hypot(v.x - p.pos.x, v.z - p.pos.z) < 1.0) {
        v.knocked = true;
        v.group.rotation.z = 1.35;
        v.group.position.y = v.floor * FLOOR_H - 0.3;
        this.sfx.crash();
        this.ai.hear(new THREE.Vector3(v.x, v.floor * FLOOR_H, v.z), 34, this.sfx);
        this.noiseLevel = 1;
      }
    }

    const eyeTarget = p.hidden
      ? p.hideSpot?.type === "bed" ? 0.34
      : p.hideSpot?.type === "table" ? 0.52
      : p.hideSpot?.type === "sofa" ? 0.55 : 1.3
      : EYE;
    this.eyeY += (eyeTarget - this.eyeY) * Math.min(1, dt * 7);
    const bob = p.hidden ? 0 : Math.sin(p.bob) * 0.035;
    this.camera.position.set(p.pos.x, p.pos.y + this.eyeY + bob, p.pos.z);
    this.camera.rotation.set(p.pitch, p.yaw, 0);

    this.world.keys.forEach((k, i) => {
      if (k.taken) return;
      k.group.rotation.y += dt * 1.7;
      k.group.position.y = k.baseY + 0.95 + Math.sin(this.elapsed * 2.2 + i) * 0.08;
    });

    this.computePrompt();
    if (this.prompt?.type === "exit" && p.keys >= 3 && this.exitActivated && !this.activeSearch) {
      this.unlock = Math.min(1, this.unlock + dt / UNLOCK_TIME);
      if (this.unlock >= 1) { this.escape(); return; }
    } else {
      if (this.prompt?.type !== "exit") this.exitActivated = false;
      if (this.unlock > 0) this.unlock = Math.max(0, this.unlock - dt * 2.5);
    }

    const playerYaw = p.yaw;
    this.ai.update(dt, {
      playerPos: p.pos,
      playerYaw,
      hidden: p.hidden,
      hideSpot: p.hideSpot,
      hiddenFor: p.hiddenSince == null ? 0 : this.elapsed - p.hiddenSince,
      sfx: this.sfx,
      onCatch: () => this.startGrab(false),
      onYank: () => this.startGrab(true),
      onSpotted: () => this.sfx.sting(),
    });
    if (this.ended) return;

    const ddx = this.ai.pos.x - p.pos.x;
    const ddz = this.ai.pos.z - p.pos.z;
    this.enemyDist = Math.hypot(ddx, ddz);
    this.heartTimer -= dt;
    if (this.heartTimer <= 0 && this.enemyDist < 15 && this.ai.state !== "stunned") {
      const intensity = 1 - this.enemyDist / 15;
      this.heartTimer = 1.2 - intensity * 0.7;
      this.sfx.heart(intensity);
    }

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1;
      this.emitHud();
    }
  }
}
