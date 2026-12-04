import * as THREE from "three";
import {
  CELL,
  FLOOR_H,
  findPath,
  isBlocked,
  isRamp,
  rampHeight,
  heightAt,
  floorFromHeight,
  worldToCell,
  WALKABLE,
} from "./map";
import { buildAyowoki, animateAyowoki } from "./ayowokiModel";

const PATROL_POINTS = WALKABLE.filter((p) => p.col > 0 && p.row > 0 && p.col < 24 && p.row < 24);
const DIFFICULTIES = {
  easy: {
    patrol: 1.45, investigate: 2.1, chase: 3.75,
    visionRange: 18, visionInterval: 0.22, visionDot: 0.42,
    reaction: 1.05, lostGrace: 2.0, searchTime: 4.5,
    catchDistance: 1.28, hideSense: 1.0, hearing: 0.72,
  },
  normal: {
    patrol: 1.85, investigate: 2.5, chase: 4.35,
    visionRange: 22, visionInterval: 0.17, visionDot: 0.28,
    reaction: 0.68, lostGrace: 2.6, searchTime: 6.4,
    catchDistance: 1.48, hideSense: 1.2, hearing: 0.88,
  },
  hard: {
    patrol: 2.1, investigate: 3.1, chase: 5.15,
    visionRange: 26, visionInterval: 0.12, visionDot: 0.16,
    reaction: 0.38, lostGrace: 3.1, searchTime: 8.0,
    catchDistance: 1.62, hideSense: 1.45, hearing: 1.0,
  },
  nightmare: {
    patrol: 2.4, investigate: 3.7, chase: 6.2,
    visionRange: 30, visionInterval: 0.09, visionDot: 0.02,
    reaction: 0.22, lostGrace: 3.6, searchTime: 9.5,
    catchDistance: 1.78, hideSense: 1.7, hearing: 1.12,
  },
};

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

export class Ayowoki {
  constructor(scene, startCell) {
    const built = buildAyowoki();
    this.group = built.group;
    this.parts = built.parts;
    this.group.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    scene.add(this.group);
    this.startCell = startCell;
    this.pos = new THREE.Vector3();
    this.t = 0;
    this.setDifficulty("normal");
    this.reset();
  }

  setDifficulty(level) {
    this.difficultyName = DIFFICULTIES[level] ? level : "normal";
    this.config = DIFFICULTIES[this.difficultyName];
  }

  reset() {
    this.floor = this.startCell.floor;
    this.pos.set(this.startCell.col * CELL, this.startCell.floor * FLOOR_H, this.startCell.row * CELL);
    this.group.position.copy(this.pos);
    this.group.rotation.set(0, Math.PI, 0);
    this.group.visible = true;
    this.state = "patrol";
    this.path = [];
    this.pathTimer = 1.8;
    this.searchTimer = 0;
    this.searchHop = 0;
    this.lostTimer = 0;
    this.giggleTimer = 4 + Math.random() * 5;
    this.footstepTimer = 0.3;
    this.yaw = Math.PI;
    this.targetYaw = Math.PI;
    this.lastKnown = null;
    this.target = null;
    this.phase = 0;
    this.moveSpeed = 0;
    this.visionTimer = 0;
    this.sees = false;
    this.reactionTimer = 0;
    this.crawl = 0;
    this.startGrace = 8;
    this.relocateTimer = 28 + Math.random() * 15;
    this.teleportTimer = 0;
    this.teleportTarget = null;
    this.stunRemaining = 0;
    this.recoverTimer = 0;
    this.fallHeight = 0;
    this.fallVelocity = 0;
    this.ragdollVelocity = new THREE.Vector3();
    this.ragdollJoints = [];
    this.ragdollRoll = 0;
    this.ragdollPitch = 0;
    this.group.position.copy(this.pos);
    animateAyowoki(this.parts, 0, 0, false, 0, 0);
  }

  hear(pos, radius, sfx) {
    if (this.state === "chase" || this.state === "stunned" || this.state === "recover" || this.state === "teleporting") return;
    const dx = pos.x - this.pos.x;
    const dz = pos.z - this.pos.z;
    const dy = (pos.y ?? this.pos.y) - this.pos.y;
    // Floors muffle ordinary movement and drawer noise; loud whistles still carry.
    const d = Math.hypot(dx, dz, dy * 1.55);
    const adjustedRadius = radius * this.config.hearing;
    if (d > adjustedRadius) return;
    this.state = "investigate";
    this.target = new THREE.Vector3(pos.x, pos.y ?? this.pos.y, pos.z);
    this.path = [];
    this.pathTimer = 0;
    this.searchTimer = 0;
    this.lastKnown = this.target.clone();
    if (Math.random() < 0.3) sfx?.laugh(0.9, 0.42);
  }

  canSee(playerPos, dist) {
    if (Math.abs(playerPos.y - this.pos.y) > 1.6) return false;
    const dx = playerPos.x - this.pos.x;
    const dz = playerPos.z - this.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    const dot = (dx / len) * Math.sin(this.yaw) + (dz / len) * Math.cos(this.yaw);
    if (dist > 4.5 && dot < this.config.visionDot) return false;
    return this.lineOfSight(playerPos);
  }

  lineOfSight(playerPos) {
    const dx = playerPos.x - this.pos.x;
    const dz = playerPos.z - this.pos.z;
    const d = Math.hypot(dx, dz);
    const steps = Math.ceil(d / 0.62);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const cell = worldToCell(this.pos.x + dx * t, this.pos.z + dz * t);
      if (isBlocked(this.floor, cell.col, cell.row) && !isRamp(cell.col, cell.row, this.floor)) return false;
    }
    return true;
  }

  pickPatrolPoint(playerPos) {
    const candidates = PATROL_POINTS.filter((p) => {
      const d = Math.hypot(p.x - playerPos.x, p.z - playerPos.z);
      return d > 13 && !(p.floor === 0 && Math.abs(playerPos.y - this.pos.y) > 1.8 && d < 5);
    });
    const pool = candidates.length ? candidates : PATROL_POINTS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  repath(playerPos) {
    let goal = null;
    let goalFloor = this.floor;
    if (this.state === "chase") {
      goal = worldToCell(playerPos.x, playerPos.z);
      goalFloor = floorFromHeight(playerPos.y);
    } else if (this.state === "investigate" && this.target) {
      goal = worldToCell(this.target.x, this.target.z);
      goalFloor = floorFromHeight(this.target.y);
    } else if (this.state === "search") {
      const origin = this.lastKnown || this.target || this.pos;
      const base = worldToCell(origin.x, origin.z);
      const around = PATROL_POINTS.filter((p) =>
        p.floor === this.floor && Math.abs(p.col - base.col) <= 3 && Math.abs(p.row - base.row) <= 3
      );
      const pool = around.length ? around : PATROL_POINTS.filter((p) => p.floor === this.floor);
      const pick = pool[Math.floor(Math.random() * Math.max(1, pool.length))];
      if (pick) {
        goal = { col: pick.col, row: pick.row };
        goalFloor = pick.floor;
      }
    } else if (this.state === "patrol") {
      const pick = this.pickPatrolPoint(playerPos);
      goal = { col: pick.col, row: pick.row };
      goalFloor = pick.floor;
    }
    if (!goal) return;
    const start = worldToCell(this.pos.x, this.pos.z);
    const path = findPath(this.floor, start, goalFloor, goal);
    this.path = path.length > 1 ? path.slice(1) : [];
  }

  syncHeight() {
    const cell = worldToCell(this.pos.x, this.pos.z);
    if (isRamp(cell.col, cell.row, this.floor)) {
      this.pos.y = rampHeight(cell.row, this.floor, cell.col);
      this.floor = floorFromHeight(this.pos.y);
    } else {
      this.pos.y = heightAt(this.floor, cell.col, cell.row);
    }
  }

  beginTeleport(playerPos, sfx) {
    const playerFloor = floorFromHeight(playerPos.y);
    const candidateVisible = (p) => {
      if (p.floor !== playerFloor) return false;
      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const distance = Math.hypot(dx, dz);
      const steps = Math.ceil(distance / 0.6);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const cell = worldToCell(playerPos.x + dx * t, playerPos.z + dz * t);
        if (isBlocked(playerFloor, cell.col, cell.row) && !isRamp(cell.col, cell.row, playerFloor)) return false;
      }
      return true;
    };
    const candidates = PATROL_POINTS.filter((p) => {
      const d = Math.hypot(p.x - playerPos.x, p.z - playerPos.z);
      if (d < 13 || d > 29) return false;
      if (candidateVisible(p)) return false;
      return findPath(this.floor, worldToCell(this.pos.x, this.pos.z), p.floor, p).length > 1;
    });
    if (!candidates.length) return false;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    this.teleportTarget = pick;
    this.state = "teleporting";
    this.teleportTimer = 0.85;
    this.group.visible = false;
    this.path = [];
    sfx?.creak?.(0.45);
    return true;
  }

  stun(direction = new THREE.Vector3(0, 0, 1), seconds = 60) {
    if (this.state === "stunned" || this.state === "recover") return false;
    const impulse = direction.clone();
    impulse.y = 0;
    if (impulse.lengthSq() < 0.01) impulse.set(0, 0, 1);
    impulse.normalize();
    this.state = "stunned";
    this.stunRemaining = seconds;
    this.recoverTimer = 0;
    this.path = [];
    this.sees = false;
    this.moveSpeed = 0;
    this.fallHeight = 0.15;
    this.fallVelocity = 3.25;
    this.ragdollVelocity.copy(impulse.multiplyScalar(6.4));
    const jointKick = (object, axis, strength = 6) => ({
      object, axis, angle: 0,
      velocity: (Math.random() - 0.5) * strength,
    });
    this.ragdollJoints = [
      jointKick(this.parts.legL, "x", 7), jointKick(this.parts.legL, "z", 5),
      jointKick(this.parts.legR, "x", 7), jointKick(this.parts.legR, "z", 5),
      jointKick(this.parts.armL, "x", 9), jointKick(this.parts.armL, "z", 6),
      jointKick(this.parts.armR, "x", 9), jointKick(this.parts.armR, "z", 6),
      jointKick(this.parts.armL.userData.elbow, "x", 7),
      jointKick(this.parts.armR.userData.elbow, "x", 7),
      jointKick(this.parts.head, "x", 5), jointKick(this.parts.head, "y", 5),
      jointKick(this.parts.head, "z", 5), jointKick(this.parts.upper, "z", 3),
    ];
    this.ragdollRoll = (Math.random() < 0.5 ? -1 : 1) * 0.18;
    this.ragdollPitch = 0.5;
    this.group.visible = true;
    return true;
  }

  updateStunned(dt, sfx) {
    this.stunRemaining = Math.max(0, this.stunRemaining - dt);
    if (this.stunRemaining > 57) {
      this.pos.x += this.ragdollVelocity.x * dt;
      this.pos.z += this.ragdollVelocity.z * dt;
      this.ragdollVelocity.multiplyScalar(Math.max(0, 1 - dt * 2.4));
      const cell = worldToCell(this.pos.x, this.pos.z);
      if (isBlocked(this.floor, cell.col, cell.row) && !isRamp(cell.col, cell.row, this.floor)) {
        this.pos.x -= this.ragdollVelocity.x * dt * 1.8;
        this.pos.z -= this.ragdollVelocity.z * dt * 1.8;
        this.ragdollVelocity.multiplyScalar(-0.18);
      }
      this.fallHeight += this.fallVelocity * dt;
      this.fallVelocity -= 9.8 * dt;
      if (this.fallHeight < 0.28) {
        this.fallHeight = 0.28;
        this.fallVelocity = Math.max(0, -this.fallVelocity * 0.18);
      }
      this.ragdollPitch = lerp(this.ragdollPitch, 1.42, dt * 3.8);
      this.ragdollRoll = lerp(this.ragdollRoll, Math.sign(this.ragdollRoll || 1) * 0.14, dt * 2.1);
    } else {
      this.fallHeight = 0.28;
      this.ragdollVelocity.multiplyScalar(Math.max(0, 1 - dt * 5));
    }
    this.syncHeight();
    this.group.position.set(this.pos.x, this.pos.y + this.fallHeight, this.pos.z);
    this.group.rotation.set(this.ragdollPitch, this.yaw, this.ragdollRoll);
    this.phase += this.stunRemaining > 57 ? dt * 10 : dt * 0.35;
    animateAyowoki(this.parts, this.phase, 0, false, this.t, 0.08, dt);
    this.ragdollJoints.forEach((joint) => {
      joint.angle = Math.max(-1.7, Math.min(1.7, joint.angle + joint.velocity * dt));
      joint.velocity *= Math.exp(-dt * (this.stunRemaining > 57 ? 2.7 : 6.5));
      joint.object.rotation[joint.axis] += joint.angle;
    });
    if (this.stunRemaining <= 0) {
      this.state = "recover";
      this.recoverTimer = 2.8;
      sfx?.creak?.(0.65);
    }
  }

  update(dt, ctx) {
    this.t += dt;
    const { playerPos, hidden, hideSpot, hiddenFor = 0, sfx } = ctx;
    if (this.state === "stunned") {
      this.updateStunned(dt, sfx);
      return;
    }
    if (this.state === "recover") {
      this.recoverTimer -= dt;
      const blend = Math.min(1, dt * 2.4);
      this.fallHeight = lerp(this.fallHeight, 0, blend);
      this.ragdollPitch = lerp(this.ragdollPitch, 0, blend);
      this.ragdollRoll = lerp(this.ragdollRoll, 0, blend);
      this.group.position.set(this.pos.x, this.pos.y + this.fallHeight, this.pos.z);
      this.group.rotation.set(this.ragdollPitch, this.yaw, this.ragdollRoll);
      animateAyowoki(this.parts, this.phase, 0, false, this.t, 0);
      if (this.recoverTimer <= 0) {
        this.state = "patrol";
        this.group.rotation.set(0, this.yaw, 0);
        this.path = [];
        this.pathTimer = 0;
        this.searchTimer = 0;
        this.relocateTimer = 30 + Math.random() * 15;
      }
      return;
    }
    if (this.state === "teleporting") {
      this.teleportTimer -= dt;
      if (this.teleportTimer <= 0 && this.teleportTarget) {
        const p = this.teleportTarget;
        this.floor = p.floor;
        this.pos.set(p.col * CELL, p.floor * FLOOR_H, p.row * CELL);
        this.group.position.copy(this.pos);
        this.group.rotation.set(0, Math.random() * Math.PI * 2, 0);
        this.yaw = this.group.rotation.y;
        this.targetYaw = this.yaw;
        this.group.visible = true;
        this.teleportTarget = null;
        this.state = "patrol";
        this.path = [];
        this.pathTimer = 0.5;
        this.relocateTimer = 36 + Math.random() * 18;
      }
      return;
    }

    const dx = playerPos.x - this.pos.x;
    const dz = playerPos.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const sameLevel = Math.abs(playerPos.y - this.pos.y) < 1.55;
    this.startGrace = Math.max(0, this.startGrace - dt);

    this.visionTimer -= dt;
    if (this.visionTimer <= 0) {
      this.visionTimer = this.config.visionInterval;
      this.sees = !hidden && this.startGrace <= 0 && sameLevel && dist < this.config.visionRange && this.canSee(playerPos, dist);
    }

    if (this.sees) {
      if (this.state !== "chase") {
        this.reactionTimer = this.config.reaction;
        const pan = Math.sin(Math.atan2(this.pos.x - playerPos.x, this.pos.z - playerPos.z) - (ctx.playerYaw || 0));
        sfx?.laugh(1.08, 0.65, pan);
      }
      this.lastKnown = playerPos.clone();
      this.lostTimer = 0;
      if (this.reactionTimer > 0) this.reactionTimer -= dt;
      if (this.reactionTimer <= 0) this.state = "chase";
    } else if (this.state === "chase") {
      this.lostTimer += dt;
      if (this.lostTimer > this.config.lostGrace) {
        this.state = "investigate";
        this.target = this.lastKnown ? this.lastKnown.clone() : null;
        this.path = [];
        this.pathTimer = 0;
        this.searchTimer = this.config.searchTime;
      }
    }

    if (!hidden && sameLevel && dist < this.config.catchDistance) {
      ctx.onCatch?.();
      return;
    }

    // Hiding is cover, not a guaranteed death timer. He must be actively
    // investigating and physically reach the exposed side of the furniture.
    // In particular, remove the old search-timeout rule that yanked players
    // from across the room even when the hiding place was never inspected.
    if (hidden && hideSpot && sameLevel && hiddenFor > 1.25) {
      const opening = hideSpot.approach || { x: hideSpot.x, z: hideSpot.z };
      const dxOpen = opening.x - this.pos.x;
      const dzOpen = opening.z - this.pos.z;
      const openingDistance = Math.hypot(dxOpen, dzOpen);
      const inspectRange = hideSpot.type === "wardrobe" ? 1.9 : 2.25;
      const investigating = this.state === "search" || this.state === "investigate";
      const openingTarget = {
        x: opening.x,
        y: hideSpot.floor * FLOOR_H,
        z: opening.z,
      };
      const seesOpening = this.startGrace <= 0
        && investigating
        && openingDistance < inspectRange
        && this.canSee(openingTarget, openingDistance);
      if (seesOpening) {
        ctx.onYank?.();
        return;
      }
    }

    const baseSpeed = this.state === "chase"
      ? this.config.chase
      : this.state === "investigate"
      ? this.config.investigate
      : this.config.patrol;
    // No hidden 2x multiplier: sprinting should remain a meaningful escape option.
    const speed = baseSpeed;

    this.pathTimer -= dt;
    if (this.pathTimer <= 0) {
      this.pathTimer = this.state === "chase" ? 0.3 : this.state === "search" ? 1.1 : 0.75;
      this.repath(playerPos);
    }
    this.moveSpeed = 0;

    let beelined = false;
    if (this.state === "chase" && sameLevel && this.sees && dist < 9 && dist > 0.01) {
      const step = Math.min(speed * dt, dist);
      const nx = this.pos.x + (dx / dist) * step;
      const nz = this.pos.z + (dz / dist) * step;
      const ahead = worldToCell(nx, nz);
      if (!isBlocked(this.floor, ahead.col, ahead.row) || isRamp(ahead.col, ahead.row, this.floor)) {
        this.pos.x = nx;
        this.pos.z = nz;
        this.targetYaw = Math.atan2(dx, dz);
        this.moveSpeed = speed;
        this.path = [];
        beelined = true;
      }
    }

    if (this.state === "search") {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        this.state = "patrol";
        this.path = [];
        this.pathTimer = 0;
      }
    }

    if (!beelined && this.path.length) {
      const next = this.path[0];
      const tx = next.col * CELL;
      const tz = next.row * CELL;
      const ndx = tx - this.pos.x;
      const ndz = tz - this.pos.z;
      const nd = Math.hypot(ndx, ndz);
      if (nd < 0.38) {
        this.path.shift();
        if (this.state === "investigate" && !this.path.length) {
          this.state = "search";
          this.searchTimer = this.config.searchTime;
          this.pathTimer = 0;
        }
      } else {
        const step = Math.min(speed * dt, nd);
        this.pos.x += (ndx / nd) * step;
        this.pos.z += (ndz / nd) * step;
        this.targetYaw = Math.atan2(ndx, ndz);
        this.moveSpeed = speed;
      }
    } else if (!beelined && this.state === "investigate" && !this.path.length) {
      this.state = "search";
      this.searchTimer = this.config.searchTime;
      this.pathTimer = 0;
    }

    this.relocateTimer -= dt;
    if (
      this.relocateTimer <= 0 && !this.sees && dist > 10 &&
      (this.state === "patrol" || this.state === "search")
    ) {
      if (this.beginTeleport(playerPos, sfx)) {
        this.relocateTimer = 42 + Math.random() * 15;
        return;
      }
      this.relocateTimer = 10;
    }

    this.giggleTimer -= dt;
    if (this.giggleTimer <= 0) {
      this.giggleTimer = 8 + Math.random() * 10;
      if (this.state === "patrol" || this.state === "search") {
        const pan = Math.sin(Math.atan2(this.pos.x - playerPos.x, this.pos.z - playerPos.z) - (ctx.playerYaw || 0));
        sfx?.laugh(0.92, 0.42, pan);
      }
    }

    this.footstepTimer -= dt;
    if (this.footstepTimer <= 0 && this.moveSpeed > 0.1) {
      this.footstepTimer = this.moveSpeed > 5 ? 0.28 : 0.48;
      const near = Math.max(0.12, 1 - dist / 28);
      const relative = Math.atan2(this.pos.x - playerPos.x, this.pos.z - playerPos.z) - (ctx.playerYaw || 0);
      sfx?.enemyStep?.(near * (this.state === "chase" ? 1.1 : 0.6), Math.sin(relative));
    }

    if (this.targetYaw != null) {
      const diff = Math.atan2(Math.sin(this.targetYaw - this.yaw), Math.cos(this.targetYaw - this.yaw));
      this.yaw += diff * Math.min(1, dt * (this.state === "chase" ? 9 : 5.5));
    }
    this.syncHeight();

    const shouldCrawl = this.state === "chase" || (this.state === "investigate" && dist < 8) || (this.state === "search" && dist < 6);
    this.crawl += ((shouldCrawl ? 1 : 0) - this.crawl) * Math.min(1, dt * 3.6);
    this.group.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.group.rotation.set(0, this.yaw, 0);
    this.phase += dt * (this.moveSpeed > 0.1 ? this.moveSpeed * 2.0 : 0.75);
    animateAyowoki(this.parts, this.phase, this.moveSpeed, this.state === "chase", this.t, this.crawl);
  }
}
