import * as THREE from "three";

function makeCanvas(size = 256) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

export function makeCarpet() {
  const c = makeCanvas(256);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a1418";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(128,52,58,0.30)" : "rgba(14,4,6,0.45)";
    ctx.fillRect(x, y, 1.6, 1.6);
  }

  ctx.strokeStyle = "rgba(176,134,74,0.10)";
  ctx.lineWidth = 2;
  for (let i = -256; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeWallpaper() {
  const c = makeCanvas(256);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2a2a24";
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? "rgba(12,12,10,0.35)" : "rgba(58,58,46,0.35)";
    ctx.fillRect(x, 0, 16, 256);
  }

  ctx.strokeStyle = "rgba(196,164,96,0.09)";
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(120,96,48,0.10)";
  for (let y = 16; y < 256; y += 64) {
    for (let x = 8; x < 256; x += 32) {
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.18})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeWood() {
  const c = makeCanvas(128);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2e1f16";
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? "70,48,32" : "18,10,6"},0.5)`;
    ctx.lineWidth = Math.random() * 2;
    ctx.beginPath();
    const y = Math.random() * 128;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(40, y + 6, 80, y - 6, 128, y + 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}