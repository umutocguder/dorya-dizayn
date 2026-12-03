/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ROOM_THEMES,
  FLOOR_MATERIALS,
  WALL_MATERIALS,
  ITEM_FINISH_PALETTE,
  getCatalogItemById,
  getRoomPartitions,
  getWallClearancesCm,
  getRotatedFootprint,
  clampDimensions,
  clampItemToRoom,
  checkCollision,
  snapToGrid,
  roundToPrecision
} from './roomPlannerEngine.js';

function createHerringboneTexture(primaryHex, secondaryHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = -step; y < 512 + step; y += step) {
    for (let x = -step; x < 512 + step; x += step) {
      const idx = Math.round((x + y) / step);
      ctx.fillStyle = idx % 2 === 0 ? primaryHex : secondaryHex;
      ctx.globalAlpha = 0.42;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((idx % 2 === 0 ? 45 : -45) * Math.PI / 180);
      ctx.fillRect(0, 0, step * 1.35, step * 0.44);
      ctx.strokeStyle = 'rgba(15, 10, 6, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, 0, step * 1.35, step * 0.44);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture(baseHex, veinHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = veinHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 47) % 512);
    ctx.bezierCurveTo(
      170, ((i * 73) + 60) % 512,
      340, ((i * 39) + 140) % 512,
      512, ((i * 91) + 40) % 512
    );
    ctx.stroke();
  }
  // Subtle large architectural slab grid
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#6c665d';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(258, 2, 252, 252);
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(258, 258, 252, 252);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTravertineTexture(baseHex, secondaryHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = secondaryHex;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 31) % 240, (i * 17) % 250, 28 + (i % 24), 3);
  }
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = '#4e483e';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 126, 126);
  ctx.strokeRect(129, 1, 126, 126);
  ctx.strokeRect(1, 129, 126, 126);
  ctx.strokeRect(129, 129, 126, 126);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricTexture(baseHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTvArtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 144);
  grad.addColorStop(0, '#14171f');
  grad.addColorStop(0.55, '#2b241d');
  grad.addColorStop(1, '#c5a880');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 144);

  ctx.fillStyle = 'rgba(252, 251, 249, 0.85)';
  ctx.font = '600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DORYA DİZAYN', 128, 72);
  ctx.fillStyle = 'rgba(197, 168, 128, 0.9)';
  ctx.font = '10px sans-serif';
  ctx.fillText('NOLTE KÜCHEN & BESPOKE LIVING', 128, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelSprite(text, bgColor = 'rgba(14, 16, 22, 0.88)', textColor = '#dfcaa7') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(197, 168, 128, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(12, 10, 232, 44, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.95, 0.24, 1);
  return sprite;
}

function makeMat(color, roughness = 0.55, metalness = 0.08, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
    ...extra
  });
}

function addBox(parent, w, h, d, x, y, z, mat, castShadow = true, receiveShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rt, rb, h, segs, x, y, z, mat, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildChairMesh(woodMat, fabricMat, brassMat) {
  const chair = new THREE.Group();
  const legPositions = [
    [-0.18, -0.18],
    [0.18, -0.18],
    [-0.18, 0.18],
    [0.18, 0.18]
  ];
  legPositions.forEach(([lx, lz]) => {
    addCyl(chair, 0.016, 0.012, 0.44, 8, lx, 0.22, lz, brassMat);
  });
  addBox(chair, 0.44, 0.06, 0.44, 0, 0.46, 0, fabricMat);
  addBox(chair, 0.44, 0.36, 0.06, 0, 0.66, -0.19, fabricMat);
  addBox(chair, 0.46, 0.03, 0.46, 0, 0.43, 0, woodMat);
  return chair;
}

function buildBarStoolMesh(brassMat, fabricMat) {
  const stool = new THREE.Group();
  addCyl(stool, 0.18, 0.2, 0.03, 18, 0, 0.015, 0, brassMat);
  addCyl(stool, 0.024, 0.028, 0.62, 12, 0, 0.33, 0, brassMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 20), brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.24;
  stool.add(ring);
  addCyl(stool, 0.19, 0.18, 0.07, 20, 0, 0.66, 0, fabricMat);
  addBox(stool, 0.34, 0.16, 0.05, 0, 0.76, -0.15, fabricMat);
  return stool;
}

function buildKitchenRunComponents(group, w, d, cabMat, counterMat, brassMat, steelMat, screenMat, ledMat) {
  addBox(group, w - 0.04, 0.1, d - 0.06, 0, 0.05, -0.02, makeMat('#111216', 0.6, 0.2));
  addBox(group, w, 0.76, d, 0, 0.48, 0, cabMat);

  const doors = Math.max(2, Math.round(w / 0.6));
  const doorW = (w - 0.08) / doors;
  for (let i = 0; i < doors; i++) {
    const dx = -w / 2 + 0.04 + doorW * (i + 0.5);
    addBox(group, doorW - 0.02, 0.7, 0.02, dx, 0.48, d / 2 + 0.005, cabMat);
    addBox(group, 0.14, 0.015, 0.02, dx, 0.76, d / 2 + 0.02, brassMat);
  }

  addBox(group, w + 0.02, 0.04, d + 0.03, 0, 0.88, 0.01, counterMat);
  addBox(group, w, 0.58, 0.03, 0, 1.19, -d / 2 + 0.015, counterMat);

  // Sink + gooseneck faucet
  addBox(group, 0.62, 0.02, 0.42, -w * 0.22, 0.902, 0.02, steelMat);
  addCyl(group, 0.015, 0.018, 0.26, 10, -w * 0.22, 1.03, -0.16, steelMat);
  addBox(group, 0.02, 0.02, 0.14, -w * 0.22, 1.15, -0.1, steelMat);

  // 4-zone glass induction cooktop
  addBox(group, 0.64, 0.015, 0.46, w * 0.22, 0.905, 0.02, screenMat);
  [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.1], [0.14, 0.1]].forEach(([bx, bz]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.072, 18), brassMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(w * 0.22 + bx, 0.914, 0.02 + bz);
    group.add(ring);
  });

  // Upper cabinets + LED strip + architectural hood
  addBox(group, w, 0.72, 0.36, 0, 1.86, -d / 2 + 0.18, cabMat);
  addBox(group, w - 0.06, 0.02, 0.03, 0, 1.49, -d / 2 + 0.22, ledMat, false, false);
}

function buildFurnitureGroup(catalogItem, theme, placedItem, lightingMood = 'daylight') {
  const group = new THREE.Group();
  const customFinish = ITEM_FINISH_PALETTE.find(f => f.id === placedItem.finishId && f.hex);
  const cabColor = (catalogItem.brandLine === 'nolte' && customFinish) ? customFinish.hex : theme.cabinetPrimary;
  const fabricColor = (catalogItem.brandLine === 'dorya' && customFinish) ? customFinish.hex : theme.fabricPrimary;

  const cabMat = makeMat(cabColor, 0.38, 0.16);
  const counterMat = new THREE.MeshStandardMaterial({
    map: createMarbleTexture(theme.counterColor, theme.trimColor),
    roughness: 0.2,
    metalness: 0.1
  });
  const woodMat = makeMat(customFinish && catalogItem.modelType.includes('unit') ? customFinish.hex : theme.woodPrimary, 0.5, 0.06);
  const fabricMat = new THREE.MeshStandardMaterial({
    map: createFabricTexture(fabricColor),
    roughness: 0.88,
    metalness: 0.02
  });
  const darkFabricMat = makeMat('#3a3631', 0.84, 0.04);
  const brassMat = makeMat(theme.trimColor, 0.25, 0.85);
  const steelMat = makeMat('#b4b9c2', 0.2, 0.9);
  const glassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#222833'),
    roughness: 0.1,
    metalness: 0.35,
    transparent: true,
    opacity: 0.52
  });
  const screenMat = makeMat('#0a0c10', 0.14, 0.45);
  const ledIntensity = lightingMood === 'evening' ? 2.4 : (lightingMood === 'golden-hour' ? 1.7 : 1.1);
  const ledMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe4b8'),
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: ledIntensity,
    roughness: 0.3
  });

  const w = catalogItem.width;
  const d = catalogItem.depth;
  const h = catalogItem.height;

  switch (catalogItem.modelType) {
    case 'kitchen-straight': {
      buildKitchenRunComponents(group, w, d, cabMat, counterMat, brassMat, steelMat, screenMat, ledMat);
      break;
    }

    case 'kitchen-l': {
      const mainD = 0.65;
      const sideW = 0.65;
      addBox(group, w, 0.84, mainD, 0, 0.42, -d / 2 + mainD / 2, cabMat);
      addBox(group, w + 0.02, 0.04, mainD + 0.02, 0, 0.86, -d / 2 + mainD / 2, counterMat);
      const wingLen = d - mainD;
      addBox(group, sideW, 0.84, wingLen, -w / 2 + sideW / 2, 0.42, mainD / 2, cabMat);
      addBox(group, sideW + 0.02, 0.04, wingLen + 0.02, -w / 2 + sideW / 2, 0.86, mainD / 2, counterMat);
      addBox(group, w, 0.58, 0.03, 0, 1.17, -d / 2 + 0.015, counterMat);
      addBox(group, w, 0.72, 0.36, 0, 1.84, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.08, 0.02, 0.03, 0, 1.47, -d / 2 + 0.22, ledMat, false, false);
      addBox(group, 0.66, 0.015, 0.46, 0.35, 0.885, -d / 2 + mainD / 2, screenMat);
      addBox(group, 0.6, 0.02, 0.42, -w / 2 + sideW / 2, 0.882, 0.25, steelMat);
      addCyl(group, 0.015, 0.018, 0.24, 10, -w / 2 + sideW / 2 - 0.16, 1.0, 0.25, steelMat);
      addBox(group, 0.78, 0.44, 0.4, 0.35, 1.98, -d / 2 + 0.2, steelMat);
      break;
    }

    case 'kitchen-u': {
      const wingW = 0.65;
      addBox(group, w, 0.84, wingW, 0, 0.42, -d / 2 + wingW / 2, cabMat);
      addBox(group, w + 0.02, 0.04, wingW + 0.02, 0, 0.86, -d / 2 + wingW / 2, counterMat);
      const wingLen = d - wingW;
      [-w / 2 + wingW / 2, w / 2 - wingW / 2].forEach((wx) => {
        addBox(group, wingW, 0.84, wingLen, wx, 0.42, wingW / 2, cabMat);
        addBox(group, wingW + 0.02, 0.04, wingLen + 0.02, wx, 0.86, wingW / 2, counterMat);
      });
      addBox(group, w, 0.58, 0.03, 0, 1.17, -d / 2 + 0.015, counterMat);
      addBox(group, w, 0.72, 0.36, 0, 1.84, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.1, 0.02, 0.03, 0, 1.47, -d / 2 + 0.22, ledMat, false, false);
      addBox(group, 0.72, 0.015, 0.46, 0, 0.885, -d / 2 + wingW / 2, screenMat);
      addBox(group, 0.84, 0.44, 0.4, 0, 1.98, -d / 2 + 0.2, steelMat);
      addBox(group, 0.6, 0.02, 0.42, -w / 2 + wingW / 2, 0.882, 0.25, steelMat);
      addCyl(group, 0.015, 0.018, 0.24, 10, -w / 2 + wingW / 2 - 0.16, 1.0, 0.25, steelMat);
      break;
    }

    case 'kitchen-island': {
      const bodyD = d - 0.28;
      addBox(group, w - 0.06, 0.86, bodyD, 0, 0.43, -0.1, cabMat);
      addBox(group, w, 0.05, d - 0.08, 0, 0.885, -0.02, counterMat);
      addBox(group, 0.05, 0.89, d - 0.08, -w / 2 + 0.025, 0.445, -0.02, counterMat);
      addBox(group, 0.05, 0.89, d - 0.08, w / 2 - 0.025, 0.445, -0.02, counterMat);
      addBox(group, w - 0.14, 0.022, 0.022, 0, 0.04, bodyD / 2 - 0.08, ledMat, false, false);
      [-w * 0.28, 0, w * 0.28].forEach((sx) => {
        const stool = buildBarStoolMesh(brassMat, darkFabricMat);
        stool.position.set(sx, 0, d / 2 - 0.12);
        group.add(stool);
      });
      break;
    }

    case 'kitchen-tower': {
      addBox(group, w, h, d, 0, h / 2, 0, cabMat);
      addBox(group, 0.62, 0.58, 0.03, 0, 1.02, d / 2 + 0.005, screenMat);
      addBox(group, 0.56, 0.02, 0.03, 0, 1.25, d / 2 + 0.025, steelMat);
      addBox(group, 0.62, 0.38, 0.03, 0, 1.56, d / 2 + 0.005, screenMat);
      addBox(group, 0.02, 0.9, 0.03, -w * 0.24, 1.15, d / 2 + 0.02, brassMat);
      addBox(group, 0.02, 0.9, 0.03, w * 0.24, 1.15, d / 2 + 0.02, brassMat);
      break;
    }

    case 'wardrobe-glass': {
      addBox(group, w, h, d - 0.04, 0, h / 2, -0.02, cabMat);
      for (let i = 0; i < 4; i++) {
        const sx = -w / 2 + (w / 4) * (i + 0.5);
        addBox(group, 0.02, h - 0.16, 0.02, sx - 0.22, h / 2, d / 2 - 0.18, ledMat, false, false);
        addBox(group, w / 4 - 0.06, 0.025, d - 0.12, sx, 0.8 + (i % 2) * 0.35, -0.02, woodMat);
        addBox(group, w / 4 - 0.02, h - 0.08, 0.025, sx, h / 2, d / 2 - 0.015, glassMat, false, false);
        addBox(group, 0.02, 0.26, 0.03, sx + 0.22, 1.1, d / 2 + 0.01, brassMat);
      }
      break;
    }

    case 'sofa-l': {
      const seatD = 0.92;
      addBox(group, w - 0.08, 0.08, seatD - 0.08, 0, 0.04, -d / 2 + seatD / 2, woodMat);
      addBox(group, 1.02, 0.08, d - 0.08, -w / 2 + 0.52, 0.04, 0, woodMat);
      addBox(group, w, 0.34, seatD, 0, 0.25, -d / 2 + seatD / 2, fabricMat);
      addBox(group, 1.06, 0.34, d - seatD, -w / 2 + 0.53, 0.25, d / 2 - (d - seatD) / 2, fabricMat);
      addBox(group, w, 0.42, 0.22, 0, 0.6, -d / 2 + 0.11, fabricMat);
      addBox(group, 0.2, 0.36, seatD, w / 2 - 0.1, 0.48, -d / 2 + seatD / 2, fabricMat);
      addBox(group, 0.2, 0.36, d, -w / 2 + 0.1, 0.48, 0, fabricMat);
      addBox(group, 0.42, 0.34, 0.14, -w * 0.26, 0.56, -d / 2 + 0.32, brassMat);
      addBox(group, 0.42, 0.34, 0.14, w * 0.2, 0.56, -d / 2 + 0.32, darkFabricMat);
      break;
    }

    case 'sofa-3seat': {
      addBox(group, w - 0.12, 0.1, d - 0.12, 0, 0.05, 0, woodMat);
      addBox(group, w - 0.24, 0.32, d - 0.1, 0, 0.26, 0.03, fabricMat);
      addBox(group, w, 0.44, 0.22, 0, 0.6, -d / 2 + 0.11, fabricMat);
      addBox(group, 0.18, 0.42, d, -w / 2 + 0.09, 0.46, 0, fabricMat);
      addBox(group, 0.18, 0.42, d, w / 2 - 0.09, 0.46, 0, fabricMat);
      addBox(group, 0.4, 0.32, 0.14, -w * 0.28, 0.55, -0.14, brassMat);
      addBox(group, 0.4, 0.32, 0.14, w * 0.28, 0.55, -0.14, darkFabricMat);
      break;
    }

    case 'armchair': {
      addCyl(group, 0.28, 0.3, 0.04, 20, 0, 0.02, 0, brassMat);
      addCyl(group, 0.05, 0.06, 0.18, 12, 0, 0.12, 0, brassMat);
      addBox(group, w - 0.12, 0.24, d - 0.12, 0, 0.32, 0, fabricMat);
      addBox(group, w, 0.45, 0.18, 0, 0.62, -d / 2 + 0.09, fabricMat);
      addBox(group, 0.14, 0.32, d - 0.1, -w / 2 + 0.07, 0.5, 0, fabricMat);
      addBox(group, 0.14, 0.32, d - 0.1, w / 2 - 0.07, 0.5, 0, fabricMat);
      break;
    }

    case 'coffee-table': {
      addBox(group, w - 0.16, 0.03, d - 0.16, 0, 0.04, 0, brassMat);
      addBox(group, 0.04, 0.3, 0.04, -w / 2 + 0.14, 0.19, -d / 2 + 0.14, brassMat);
      addBox(group, 0.04, 0.3, 0.04, w / 2 - 0.14, 0.19, -d / 2 + 0.14, brassMat);
      addBox(group, 0.04, 0.3, 0.04, -w / 2 + 0.14, 0.19, d / 2 - 0.14, brassMat);
      addBox(group, 0.04, 0.3, 0.04, w / 2 - 0.14, 0.19, d / 2 - 0.14, brassMat);
      addBox(group, w, 0.045, d, 0, 0.36, 0, counterMat);
      addCyl(group, 0.16, 0.16, 0.02, 16, -0.2, 0.39, 0, brassMat);
      addCyl(group, 0.05, 0.07, 0.18, 12, 0.18, 0.47, 0.05, cabMat);
      break;
    }

    case 'tv-unit': {
      addBox(group, w, h, 0.04, 0, h / 2, -d / 2 + 0.02, woodMat);
      for (let x = -w / 2 + 0.1; x < w / 2 - 0.08; x += 0.12) {
        addBox(group, 0.03, h - 0.06, 0.02, x, h / 2, -d / 2 + 0.05, woodMat);
      }
      addBox(group, w, 0.4, d - 0.05, 0, 0.24, 0.02, cabMat);
      addBox(group, w, 0.03, d - 0.04, 0, 0.455, 0.02, counterMat);
      addBox(group, 1.58, 0.9, 0.03, 0, 1.18, -d / 2 + 0.09, ledMat, false, false);
      const tvFaceMat = new THREE.MeshStandardMaterial({
        map: createTvArtTexture(),
        roughness: 0.18,
        metalness: 0.25
      });
      addBox(group, 1.5, 0.84, 0.04, 0, 1.18, -d / 2 + 0.11, screenMat);
      addBox(group, 1.44, 0.78, 0.01, 0, 1.18, -d / 2 + 0.132, tvFaceMat, false, false);
      break;
    }

    case 'sideboard': {
      addBox(group, 0.04, 0.18, d - 0.1, -w / 2 + 0.12, 0.09, 0, brassMat);
      addBox(group, 0.04, 0.18, d - 0.1, w / 2 - 0.12, 0.09, 0, brassMat);
      addBox(group, w, 0.62, d, 0, 0.49, 0, woodMat);
      for (let x = -w / 2 + 0.08; x < w / 2 - 0.06; x += 0.1) {
        addBox(group, 0.025, 0.56, 0.02, x, 0.49, d / 2 + 0.008, woodMat);
      }
      addBox(group, w + 0.02, 0.04, d + 0.02, 0, 0.82, 0, counterMat);
      break;
    }

    case 'bookshelf-led': {
      addBox(group, w, h, d, 0, h / 2, 0, cabMat);
      [0.45, 0.92, 1.38, 1.84].forEach((sy) => {
        addBox(group, w - 0.08, 0.035, d - 0.02, 0, sy, 0.01, woodMat);
        addBox(group, w - 0.12, 0.015, 0.02, 0, sy - 0.025, -d / 2 + 0.04, ledMat, false, false);
      });
      addBox(group, 0.03, h - 0.08, 0.03, -w / 2 + 0.04, h / 2, d / 2 - 0.02, brassMat);
      addBox(group, 0.03, h - 0.08, 0.03, w / 2 - 0.04, h / 2, d / 2 - 0.02, brassMat);
      break;
    }

    case 'dining-table-6':
    case 'dining-table-4': {
      const tableW = w - 0.2;
      const tableD = d - 0.38;
      addBox(group, 0.16, 0.72, tableD * 0.65, -tableW * 0.28, 0.36, 0, woodMat);
      addBox(group, 0.16, 0.72, tableD * 0.65, tableW * 0.28, 0.36, 0, woodMat);
      addBox(group, tableW, 0.045, tableD, 0, 0.755, 0, counterMat);

      const perSide = catalogItem.modelType === 'dining-table-6' ? 3 : 2;
      for (let i = 0; i < perSide; i++) {
        const cx = perSide === 3
          ? (i - 1) * (tableW * 0.32)
          : (i === 0 ? -tableW * 0.25 : tableW * 0.25);

        const cNorth = buildChairMesh(woodMat, darkFabricMat, brassMat);
        cNorth.position.set(cx, 0, -tableD / 2 - 0.14);
        group.add(cNorth);

        const cSouth = buildChairMesh(woodMat, darkFabricMat, brassMat);
        cSouth.rotation.y = Math.PI;
        cSouth.position.set(cx, 0, tableD / 2 + 0.14);
        group.add(cSouth);
      }
      break;
    }

    case 'bed-king': {
      addBox(group, w + 0.14, h, 0.14, 0, h / 2, -d / 2 + 0.07, fabricMat);
      addBox(group, w, 0.3, d - 0.12, 0, 0.15, 0.06, woodMat);
      const crispMat = makeMat('#ece7de', 0.9, 0.0);
      addBox(group, w - 0.08, 0.24, d - 0.18, 0, 0.42, 0.06, crispMat);
      addBox(group, w - 0.04, 0.08, d * 0.56, 0, 0.53, d * 0.16, darkFabricMat);
      addBox(group, w * 0.38, 0.12, 0.42, -w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      addBox(group, w * 0.38, 0.12, 0.42, w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      break;
    }

    case 'nightstand': {
      addBox(group, w, 0.44, d, 0, 0.26, 0, woodMat);
      addBox(group, w + 0.02, 0.03, d + 0.02, 0, 0.495, 0, counterMat);
      addBox(group, w * 0.45, 0.015, 0.02, 0, 0.36, d / 2 + 0.01, brassMat);
      addCyl(group, 0.06, 0.08, 0.14, 12, 0, 0.58, 0, brassMat);
      addCyl(group, 0.1, 0.14, 0.16, 14, 0, 0.72, 0, ledMat, false);
      if (lightingMood === 'evening') {
        const lampGlow = new THREE.PointLight('#ffd296', 0.55, 2.5, 2);
        lampGlow.position.set(0, 0.72, 0);
        group.add(lampGlow);
      }
      break;
    }

    case 'console-vanity': {
      addBox(group, 0.04, 0.74, d - 0.06, -w / 2 + 0.06, 0.37, 0, brassMat);
      addBox(group, 0.04, 0.74, d - 0.06, w / 2 - 0.06, 0.37, 0, brassMat);
      addBox(group, w, 0.18, d, 0, 0.68, 0, woodMat);
      addBox(group, w + 0.02, 0.03, d + 0.02, 0, 0.785, 0, counterMat);
      const mirrorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 28), ledMat);
      mirrorRing.rotation.x = Math.PI / 2;
      mirrorRing.position.set(0, 1.24, -d / 2 + 0.035);
      group.add(mirrorRing);
      const mirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 28), steelMat);
      mirrorGlass.rotation.x = Math.PI / 2;
      mirrorGlass.position.set(0, 1.24, -d / 2 + 0.045);
      group.add(mirrorGlass);
      break;
    }

    case 'office-desk': {
      addBox(group, 0.06, 0.73, d - 0.25, -w / 2 + 0.08, 0.365, -0.06, brassMat);
      addBox(group, 0.42, 0.73, d - 0.25, w / 2 - 0.23, 0.365, -0.06, cabMat);
      addBox(group, w, 0.04, d - 0.18, 0, 0.74, -0.06, woodMat);
      addBox(group, 0.68, 0.015, 0.4, -0.15, 0.765, -0.04, darkFabricMat);
      const execChair = buildChairMesh(woodMat, darkFabricMat, brassMat);
      execChair.rotation.y = Math.PI;
      execChair.position.set(-0.1, 0, d / 2 - 0.16);
      group.add(execChair);
      break;
    }

    case 'rug': {
      const rugMat = makeMat(customFinish ? customFinish.hex : (theme.trimColor === '#c5a880' ? '#4a443c' : '#cfc7b8'), 0.96, 0.0);
      addBox(group, w, 0.016, d, 0, 0.008, 0, rugMat, false, true);
      const borderMat = makeMat(theme.trimColor, 0.9, 0.12);
      addBox(group, w - 0.14, 0.018, 0.06, 0, 0.009, -d / 2 + 0.1, borderMat, false, true);
      addBox(group, w - 0.14, 0.018, 0.06, 0, 0.009, d / 2 - 0.1, borderMat, false, true);
      break;
    }

    case 'floor-lamp': {
      addCyl(group, 0.16, 0.18, 0.04, 18, 0, 0.02, 0, counterMat);
      addCyl(group, 0.018, 0.022, 1.5, 10, 0, 0.77, 0, brassMat);
      addCyl(group, 0.18, 0.24, 0.28, 20, 0, 1.58, 0, ledMat, false);
      const bulbLight = new THREE.PointLight('#ffd699', lightingMood === 'evening' ? 1.5 : 0.75, 5.5, 1.8);
      bulbLight.position.set(0, 1.52, 0);
      group.add(bulbLight);
      break;
    }

    case 'indoor-plant': {
      const planterMat = makeMat('#c4b9a7', 0.65, 0.05);
      const soilMat = makeMat('#2c221b', 0.95, 0.0);
      const trunkMat = makeMat('#5a4432', 0.85, 0.0);
      const leafMat = makeMat('#5a6e4c', 0.75, 0.04);

      addCyl(group, 0.22, 0.18, 0.42, 16, 0, 0.21, 0, planterMat);
      addCyl(group, 0.2, 0.2, 0.03, 16, 0, 0.41, 0, soilMat);
      addCyl(group, 0.028, 0.04, 0.95, 10, 0, 0.86, 0, trunkMat);

      const foliageSpecs = [
        [0, 1.48, 0, 0.28],
        [-0.14, 1.32, 0.12, 0.21],
        [0.15, 1.36, -0.09, 0.22],
        [0.06, 1.62, 0.1, 0.19]
      ];
      foliageSpecs.forEach(([fx, fy, fz, rad]) => {
        const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), leafMat);
        sphere.position.set(fx, fy, fz);
        sphere.castShadow = true;
        group.add(sphere);
      });
      break;
    }

    default:
      addBox(group, w, h, d, 0, h / 2, 0, cabMat);
  }

  const s = Math.min(1.35, Math.max(0.75, Number(placedItem.scale) || 1.0));
  group.scale.set(s, s, s);
  return group;
}

export class Room3DViewport {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.roomType = 'open-plan';
    this.roomDims = clampDimensions({ width: 8.2, depth: 5.4, height: 3.0 });
    this.theme = ROOM_THEMES[0];
    this.floorId = this.theme.floorId;
    this.wallId = this.theme.wallId;
    this.lightingMood = 'daylight';
    this.showDimensions = true;
    this.autoTour = false;
    this.items = [];
    this.selectedInstanceId = null;
    this.gridSnap = true;
    this.cameraMode = 'orbit';

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.roomGroup = new THREE.Group();
    this.furnitureGroup = new THREE.Group();
    this.cadGroup = new THREE.Group();
    this.wallRefs = {};
    this.meshMap = new Map();
    this.selectionOutline = null;

    this.raycaster = new THREE.Raycaster();
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.pointer = new THREE.Vector2();
    this.draggingItem = null;
    this.dragOffset = new THREE.Vector3();
    this.keysPressed = new Set();
    this.animationFrameId = null;
    this.cameraTween = null;
    this.isDisposed = false;
  }

  init() {
    if (!this.container) return false;
    const width = this.container.clientWidth || 720;
    const height = this.container.clientHeight || 540;

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      if (this.callbacks.onError) this.callbacks.onError(err);
      return false;
    }

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c0e13');
    this.scene.fog = new THREE.Fog('#0c0e13', 18, 36);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 70);
    this.camera.position.set(7.5, 6.2, 8.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 24;
    this.controls.target.set(0, 0.8, 0);

    this.setupLighting();
    this.scene.add(this.roomGroup);
    this.scene.add(this.furnitureGroup);
    this.scene.add(this.cadGroup);

    this.rebuildRoomShell();
    this.rebuildCadGuides();
    this.bindEvents();
    this.animate();
    return true;
  }

  setupLighting() {
    this.hemiLight = new THREE.HemisphereLight('#fff6ea', '#2b2d35', 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff1dc', 1.45);
    this.sunLight.position.set(7, 11, 6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 32;
    const d = 10;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#c5a880', 0.45);
    this.fillLight.position.set(-6, 5, -7);
    this.scene.add(this.fillLight);

    this.interiorLight = new THREE.PointLight('#ffe8c4', 1.1, 20, 1.3);
    this.interiorLight.position.set(0, 2.6, 0);
    this.scene.add(this.interiorLight);

    this.applyLightingMood();
  }

  applyLightingMood() {
    if (!this.scene || !this.sunLight || !this.hemiLight || !this.interiorLight) return;

    if (this.lightingMood === 'golden-hour') {
      this.scene.background = new THREE.Color('#191416');
      this.scene.fog = new THREE.Fog('#191416', 18, 38);
      this.sunLight.color.set('#ffb36b');
      this.sunLight.intensity = 1.75;
      this.sunLight.position.set(-10, 5.2, 4);
      this.hemiLight.intensity = 0.72;
      this.interiorLight.color.set('#ffcf91');
      this.interiorLight.intensity = 1.35;
      this.renderer.toneMappingExposure = 1.18;
    } else if (this.lightingMood === 'evening') {
      this.scene.background = new THREE.Color('#07080c');
      this.scene.fog = new THREE.Fog('#07080c', 18, 36);
      this.sunLight.color.set('#647da3');
      this.sunLight.intensity = 0.32;
      this.sunLight.position.set(-6, 9, -5);
      this.hemiLight.intensity = 0.42;
      this.interiorLight.color.set('#ffd299');
      this.interiorLight.intensity = 1.95;
      this.renderer.toneMappingExposure = 1.24;
    } else {
      this.scene.background = new THREE.Color('#0c0e13');
      this.scene.fog = new THREE.Fog('#0c0e13', 18, 36);
      this.sunLight.color.set('#fff3e0');
      this.sunLight.intensity = 1.5;
      this.sunLight.position.set(7, 11, 6);
      this.hemiLight.intensity = 0.98;
      this.interiorLight.color.set('#ffe8c4');
      this.interiorLight.intensity = 1.0;
      this.renderer.toneMappingExposure = 1.12;
    }
  }

  rebuildRoomShell() {
    while (this.roomGroup.children.length > 0) {
      this.roomGroup.remove(this.roomGroup.children[0]);
    }

    const { width: w, depth: d, height: h } = this.roomDims;
    const t = this.theme;
    const floorMatDef = FLOOR_MATERIALS.find(f => f.id === this.floorId) || FLOOR_MATERIALS[0];
    const wallMatDef = WALL_MATERIALS.find(wm => wm.id === this.wallId) || WALL_MATERIALS[0];

    if (this.interiorLight) {
      this.interiorLight.position.set(0, Math.max(2.1, h - 0.25), 0);
    }

    // Procedural Floor
    let floorTex;
    if (floorMatDef.pattern === 'marble') {
      floorTex = createMarbleTexture(floorMatDef.primary, floorMatDef.secondary);
    } else if (floorMatDef.pattern === 'tile') {
      floorTex = createTravertineTexture(floorMatDef.primary, floorMatDef.secondary);
    } else {
      floorTex = createHerringboneTexture(floorMatDef.primary, floorMatDef.secondary);
    }
    floorTex.repeat.set(Math.max(1, Math.round(w / 1.8)), Math.max(1, Math.round(d / 1.8)));

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: floorMatDef.roughness,
      metalness: 0.06
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), floorMat);
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;
    this.roomGroup.add(floor);

    // Subtle architectural grid
    const grid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d) / 0.5), 0xc5a880, 0x3b352c);
    grid.position.y = 0.003;
    grid.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    grid.material.opacity = 0.16;
    grid.material.transparent = true;
    this.roomGroup.add(grid);

    const wallMat = makeMat(wallMatDef.color, 0.85, 0.02);
    const trimMat = makeMat(wallMatDef.trimColor || t.trimColor, 0.35, 0.55);
    const wallThick = 0.1;
    const coveLedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffe0ad'),
      emissive: new THREE.Color('#ffbd61'),
      emissiveIntensity: this.lightingMood === 'evening' ? 2.2 : 0.85
    });

    const makeWall = (ww, wh, wd, x, y, z, includeCove = true) => {
      const wg = new THREE.Group();
      addBox(wg, ww, wh, wd, x, y, z, wallMat, true, true);
      addBox(wg, ww, 0.1, wd + 0.02, x, 0.05, z, trimMat, false, true);
      if (includeCove) {
        addBox(wg, ww - 0.1, 0.025, wd + 0.025, x, wh - 0.06, z, coveLedMat, false, false);
      }
      return wg;
    };

    const north = makeWall(w + wallThick * 2, h, wallThick, 0, h / 2, -d / 2 - wallThick / 2);
    const south = makeWall(w + wallThick * 2, h, wallThick, 0, h / 2, d / 2 + wallThick / 2);
    const west = makeWall(wallThick, h, d, -w / 2 - wallThick / 2, h / 2, 0);
    const east = makeWall(wallThick, h, d, w / 2 + wallThick / 2, h / 2, 0);

    // Panoramic window + sheer linen drapery on West wall
    const winColor = this.lightingMood === 'evening' ? '#172230' : (this.lightingMood === 'golden-hour' ? '#ffd9a8' : '#a8cfe6');
    const winMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(winColor),
      emissive: new THREE.Color(this.lightingMood === 'evening' ? '#0e1624' : '#35495c'),
      emissiveIntensity: this.lightingMood === 'evening' ? 0.3 : 0.55,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.65
    });
    const winLen = Math.min(d * 0.52, 2.6);
    addBox(west, wallThick + 0.03, h * 0.62, winLen, -w / 2 - wallThick / 2, h * 0.52, 0, trimMat, false, false);
    addBox(west, wallThick + 0.04, h * 0.58, winLen - 0.08, -w / 2 - wallThick / 2, h * 0.52, 0, winMat, false, false);

    // Sheer drapes flanking window
    const drapeMat = makeMat('#ded8ce', 0.9, 0.0, { transparent: true, opacity: 0.85 });
    addBox(west, 0.08, h * 0.92, 0.28, -w / 2 + 0.05, h * 0.46, -winLen / 2 - 0.12, drapeMat, true, false);
    addBox(west, 0.08, h * 0.92, 0.28, -w / 2 + 0.05, h * 0.46, winLen / 2 + 0.12, drapeMat, true, false);

    // Architectural framed artwork on North wall
    const artFrameMat = makeMat(wallMatDef.trimColor, 0.3, 0.7);
    const artCanvasMat = new THREE.MeshStandardMaterial({ map: createTvArtTexture(), roughness: 0.5 });
    addBox(north, 1.15, 0.82, 0.03, -w * 0.2, h * 0.58, -d / 2 + 0.015, artFrameMat, false, false);
    addBox(north, 1.07, 0.74, 0.035, -w * 0.2, h * 0.58, -d / 2 + 0.018, artCanvasMat, false, false);

    this.wallRefs = { north, south, west, east };
    this.roomGroup.add(north, south, west, east);

    // Multi-room interior partition walls & doorway headers
    const { partitions, doorways } = getRoomPartitions(this.roomType, this.roomDims);
    const partGroup = new THREE.Group();
    for (const part of partitions) {
      const pw = part.axis === 'z' ? (part.thickness || 0.12) : part.length;
      const pd = part.axis === 'z' ? part.length : (part.thickness || 0.12);
      addBox(partGroup, pw, h, pd, part.x, h / 2, part.z, wallMat, true, true);
      addBox(partGroup, pw + 0.02, 0.1, pd + 0.02, part.x, 0.05, part.z, trimMat, false, true);
    }
    for (const door of doorways) {
      const lintelH = Math.max(0.35, h - 2.15);
      const lintelY = 2.15 + lintelH / 2;
      addBox(partGroup, 0.16, lintelH, door.width, door.x, lintelY, door.z, wallMat, true, true);
      addBox(partGroup, 0.18, 0.06, door.width + 0.04, door.x, 2.15, door.z, trimMat, false, false);
    }
    this.roomGroup.add(partGroup);
  }

  rebuildCadGuides() {
    while (this.cadGroup.children.length > 0) {
      this.cadGroup.remove(this.cadGroup.children[0]);
    }
    if (!this.showDimensions) return;

    const { width: w, depth: d } = this.roomDims;
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc5a880, transparent: true, opacity: 0.75 });

    // South perimeter dimension line
    const sPts = [
      new THREE.Vector3(-w / 2, 0.02, d / 2 + 0.35),
      new THREE.Vector3(w / 2, 0.02, d / 2 + 0.35)
    ];
    this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(sPts), lineMat));
    const widthLabel = createLabelSprite(`${w.toFixed(1)} m`);
    widthLabel.position.set(0, 0.16, d / 2 + 0.55);
    this.cadGroup.add(widthLabel);

    // East perimeter dimension line
    const ePts = [
      new THREE.Vector3(w / 2 + 0.35, 0.02, -d / 2),
      new THREE.Vector3(w / 2 + 0.35, 0.02, d / 2)
    ];
    this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ePts), lineMat));
    const depthLabel = createLabelSprite(`${d.toFixed(1)} m`);
    depthLabel.position.set(w / 2 + 0.65, 0.16, 0);
    this.cadGroup.add(depthLabel);

    // Selected item clearance guides to nearest walls
    if (this.selectedInstanceId) {
      const sel = this.items.find(i => i.instanceId === this.selectedInstanceId);
      const cat = sel ? getCatalogItemById(sel.catalogId) : null;
      if (sel && cat) {
        const clearances = getWallClearancesCm(sel, this.roomDims);
        const fp = getRotatedFootprint(cat, sel.rotationDeg || 0, sel.scale || 1);
        const guideMat = new THREE.LineBasicMaterial({ color: 0xdfcaa7, transparent: true, opacity: 0.9 });

        // Left wall guide
        const leftEdge = sel.x - fp.width / 2;
        if (clearances.left >= 15) {
          this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-w / 2, 0.04, sel.z),
            new THREE.Vector3(leftEdge, 0.04, sel.z)
          ]), guideMat));
          const lbl = createLabelSprite(`${clearances.left} cm`, 'rgba(17,19,24,0.9)', '#f2efe9');
          lbl.scale.set(0.7, 0.18, 1);
          lbl.position.set((-w / 2 + leftEdge) / 2, 0.18, sel.z);
          this.cadGroup.add(lbl);
        }

        // North wall guide
        const northEdge = sel.z - fp.depth / 2;
        if (clearances.north >= 15) {
          this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(sel.x, 0.04, -d / 2),
            new THREE.Vector3(sel.x, 0.04, northEdge)
          ]), guideMat));
          const lblN = createLabelSprite(`${clearances.north} cm`, 'rgba(17,19,24,0.9)', '#f2efe9');
          lblN.scale.set(0.7, 0.18, 1);
          lblN.position.set(sel.x, 0.18, (-d / 2 + northEdge) / 2);
          this.cadGroup.add(lblN);
        }
      }
    }
  }

  syncState({
    roomType,
    roomDims,
    themeId,
    floorId,
    wallId,
    lightingMood,
    showDimensions,
    autoTour,
    items,
    selectedInstanceId,
    gridSnap
  }) {
    let shellChanged = false;
    let furnitureForce = false;

    if (roomType && roomType !== this.roomType) {
      this.roomType = roomType;
      shellChanged = true;
    }

    if (roomDims) {
      const next = clampDimensions(roomDims);
      if (
        next.width !== this.roomDims.width ||
        next.depth !== this.roomDims.depth ||
        next.height !== this.roomDims.height
      ) {
        this.roomDims = next;
        shellChanged = true;
      }
    }

    if (themeId) {
      const nextTheme = ROOM_THEMES.find(t => t.id === themeId);
      if (nextTheme && nextTheme.id !== this.theme.id) {
        this.theme = nextTheme;
        shellChanged = true;
        furnitureForce = true;
      }
    }

    if (floorId && floorId !== this.floorId) {
      this.floorId = floorId;
      shellChanged = true;
    }

    if (wallId && wallId !== this.wallId) {
      this.wallId = wallId;
      shellChanged = true;
    }

    if (lightingMood && lightingMood !== this.lightingMood) {
      this.lightingMood = lightingMood;
      this.applyLightingMood();
      shellChanged = true;
      furnitureForce = true;
    }

    if (typeof showDimensions === 'boolean' && showDimensions !== this.showDimensions) {
      this.showDimensions = showDimensions;
    }

    if (typeof autoTour === 'boolean') {
      this.autoTour = autoTour;
      if (this.controls) {
        this.controls.autoRotate = autoTour;
        this.controls.autoRotateSpeed = 0.9;
      }
    }

    if (typeof gridSnap === 'boolean') {
      this.gridSnap = gridSnap;
    }

    if (shellChanged) {
      this.rebuildRoomShell();
    }

    if (Array.isArray(items)) {
      this.items = items;
      this.rebuildFurniture(furnitureForce);
    }

    if (selectedInstanceId !== undefined) {
      this.selectedInstanceId = selectedInstanceId;
      this.updateSelectionOutline();
    }

    this.rebuildCadGuides();
  }

  rebuildFurniture(forceAll = false) {
    const activeIds = new Set(this.items.map(i => i.instanceId));

    for (const [id, mesh] of this.meshMap.entries()) {
      const targetItem = this.items.find(i => i.instanceId === id);
      const needsReconstruct = forceAll || !activeIds.has(id) ||
        (targetItem && (mesh.userData.finishId !== targetItem.finishId || mesh.userData.scale !== targetItem.scale));
      if (needsReconstruct) {
        this.furnitureGroup.remove(mesh);
        this.meshMap.delete(id);
      }
    }

    for (const item of this.items) {
      let group = this.meshMap.get(item.instanceId);
      if (!group) {
        const cat = getCatalogItemById(item.catalogId);
        if (!cat) continue;
        group = buildFurnitureGroup(cat, this.theme, item, this.lightingMood);
        group.userData.instanceId = item.instanceId;
        group.userData.finishId = item.finishId || 'default';
        group.userData.scale = item.scale || 1.0;
        this.furnitureGroup.add(group);
        this.meshMap.set(item.instanceId, group);
      }
      group.position.set(item.x, 0, item.z);
      group.rotation.y = THREE.MathUtils.degToRad(-(item.rotationDeg || 0));
    }

    this.updateSelectionOutline();
  }

  updateSelectionOutline() {
    if (this.selectionOutline) {
      this.scene.remove(this.selectionOutline);
      this.selectionOutline = null;
    }

    if (!this.selectedInstanceId) return;
    const item = this.items.find(i => i.instanceId === this.selectedInstanceId);
    const mesh = this.meshMap.get(this.selectedInstanceId);
    if (!item || !mesh) return;

    const { partitions } = getRoomPartitions(this.roomType, this.roomDims);
    const colliding = checkCollision(item, this.items, item.instanceId, 0.04, partitions);
    const color = colliding ? 0xe05d5d : (item.locked ? 0x70b8ff : 0xc5a880);

    const box = new THREE.BoxHelper(mesh, color);
    this.selectionOutline = box;
    this.scene.add(box);
  }

  setCameraPreset(mode) {
    this.cameraMode = mode;
    const { width: w, depth: d, height: h } = this.roomDims;
    const maxDim = Math.max(w, d);

    if (mode === 'inside') {
      this.cameraTween = {
        pos: new THREE.Vector3(-w * 0.34, Math.min(1.62, h * 0.56), d * 0.36),
        target: new THREE.Vector3(w * 0.14, 0.95, -d * 0.18),
        progress: 0
      };
    } else if (mode === 'top') {
      this.cameraTween = {
        pos: new THREE.Vector3(0, maxDim * 1.4 + 1.8, 0.01),
        target: new THREE.Vector3(0, 0, 0),
        progress: 0
      };
    } else if (mode === 'isometric') {
      this.cameraTween = {
        pos: new THREE.Vector3(maxDim * 1.0, maxDim * 0.85, maxDim * 1.0),
        target: new THREE.Vector3(0, 0.6, 0),
        progress: 0
      };
    } else {
      this.cameraTween = {
        pos: new THREE.Vector3(maxDim * 0.9, maxDim * 0.72, maxDim * 1.05),
        target: new THREE.Vector3(0, 0.65, 0),
        progress: 0
      };
    }
  }

  captureSnapshotDataUrl() {
    if (!this.renderer || !this.scene || !this.camera) return null;
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  getPointerNdc(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  getFloorPointFromClient(clientX, clientY) {
    this.getPointerNdc(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    const ok = this.raycaster.ray.intersectPlane(this.floorPlane, hit);
    return ok ? { x: roundToPrecision(hit.x), z: roundToPrecision(hit.z) } : null;
  }

  pickInstanceAt(clientX, clientY) {
    this.getPointerNdc(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.furnitureGroup.children, true);
    if (hits.length === 0) return null;

    let obj = hits[0].object;
    while (obj && obj.parent && obj.parent !== this.furnitureGroup) {
      obj = obj.parent;
    }
    return obj?.userData?.instanceId || null;
  }

  bindEvents() {
    const dom = this.renderer.domElement;

    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      const pickedId = this.pickInstanceAt(e.clientX, e.clientY);
      if (pickedId) {
        const item = this.items.find(i => i.instanceId === pickedId);
        const floorPt = this.getFloorPointFromClient(e.clientX, e.clientY);
        if (item && floorPt && !item.locked) {
          this.draggingItem = { ...item };
          this.dragOffset.set(item.x - floorPt.x, 0, item.z - floorPt.z);
          this.controls.enabled = false;
          dom.style.cursor = 'grabbing';
          if (this.callbacks.onDragStart) {
            this.callbacks.onDragStart(pickedId);
          }
        }
        if (this.callbacks.onSelect) {
          this.callbacks.onSelect(pickedId);
        }
      } else if (this.selectedInstanceId && this.callbacks.onSelect) {
        this.callbacks.onSelect(null);
      }
    };

    const onPointerMove = (e) => {
      if (!this.draggingItem) {
        const hoverId = this.pickInstanceAt(e.clientX, e.clientY);
        dom.style.cursor = hoverId ? 'grab' : 'default';
        return;
      }

      const floorPt = this.getFloorPointFromClient(e.clientX, e.clientY);
      if (!floorPt) return;

      let nextX = floorPt.x + this.dragOffset.x;
      let nextZ = floorPt.z + this.dragOffset.z;
      if (this.gridSnap) {
        nextX = snapToGrid(nextX, 0.1);
        nextZ = snapToGrid(nextZ, 0.1);
      }

      const clamped = clampItemToRoom(
        { ...this.draggingItem, x: nextX, z: nextZ },
        this.roomDims
      );

      this.draggingItem.x = clamped.x;
      this.draggingItem.z = clamped.z;

      if (this.callbacks.onMoveItem) {
        this.callbacks.onMoveItem(this.draggingItem.instanceId, clamped.x, clamped.z);
      }
    };

    const onPointerUp = () => {
      if (this.draggingItem) {
        const finished = this.draggingItem;
        this.draggingItem = null;
        this.controls.enabled = true;
        dom.style.cursor = 'grab';
        if (this.callbacks.onMoveCommit) {
          this.callbacks.onMoveCommit(finished.instanceId, finished.x, finished.z);
        }
      }
    };

    const onResize = () => {
      if (!this.container || !this.renderer || !this.camera) return;
      const w = this.container.clientWidth || 720;
      const h = this.container.clientHeight || 540;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // WASD walking inside room
    this.container.addEventListener('keydown', (e) => {
      if (['w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        this.keysPressed.add(e.key.toLowerCase());
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keysPressed.delete(e.key.toLowerCase());
    });

    dom.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });

    dom.addEventListener('drop', (e) => {
      e.preventDefault();
      const catalogId = e.dataTransfer?.getData('text/plain');
      if (!catalogId) return;
      const floorPt = this.getFloorPointFromClient(e.clientX, e.clientY) || { x: 0, z: 0 };
      if (this.callbacks.onDropCatalogItem) {
        this.callbacks.onDropCatalogItem(catalogId, floorPt.x, floorPt.z);
      }
    });
  }

  applyWalkMovement() {
    if (this.keysPressed.size === 0 || !this.camera || !this.controls) return;
    const speed = 0.08;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const delta = new THREE.Vector3();
    if (this.keysPressed.has('w')) delta.addScaledVector(forward, speed);
    if (this.keysPressed.has('s')) delta.addScaledVector(forward, -speed);
    if (this.keysPressed.has('d')) delta.addScaledVector(right, speed);
    if (this.keysPressed.has('a')) delta.addScaledVector(right, -speed);

    this.camera.position.add(delta);
    this.controls.target.add(delta);
  }

  updateWallVisibility() {
    if (!this.camera || !this.wallRefs.north) return;
    const { width: w, depth: d } = this.roomDims;
    const cx = this.camera.position.x;
    const cz = this.camera.position.z;

    const isInside = Math.abs(cx) < w / 2 - 0.05 && Math.abs(cz) < d / 2 - 0.05;
    if (isInside || this.cameraMode === 'inside') {
      this.wallRefs.north.visible = true;
      this.wallRefs.south.visible = true;
      this.wallRefs.west.visible = true;
      this.wallRefs.east.visible = true;
      return;
    }

    this.wallRefs.north.visible = cz > -d / 2;
    this.wallRefs.south.visible = cz < d / 2;
    this.wallRefs.west.visible = cx > -w / 2;
    this.wallRefs.east.visible = cx < w / 2;
  }

  animate() {
    if (this.isDisposed) return;
    this.animationFrameId = requestAnimationFrame(() => this.animate());

    if (this.cameraTween) {
      this.cameraTween.progress += 0.08;
      this.camera.position.lerp(this.cameraTween.pos, 0.14);
      this.controls.target.lerp(this.cameraTween.target, 0.14);
      if (this.cameraTween.progress >= 1 || this.camera.position.distanceTo(this.cameraTween.pos) < 0.03) {
        this.camera.position.copy(this.cameraTween.pos);
        this.controls.target.copy(this.cameraTween.target);
        this.cameraTween = null;
      }
    }

    this.applyWalkMovement();
    this.updateWallVisibility();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.renderer) this.renderer.dispose();
  }
}
