/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  ROOM_THEMES,
  FLOOR_MATERIALS,
  WALL_MATERIALS,
  CABINET_FINISHES,
  COUNTER_FINISHES,
  ITEM_FINISH_PALETTE,
  getCatalogItemById,
  getEffectiveItemSize,
  getRoomPartitions,
  getWallClearancesCm,
  getRotatedFootprint,
  clampDimensions,
  clampItemToRoom,
  clampOpeningToWall,
  computeSmartSnap,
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
      ctx.globalAlpha = 0.45;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((idx % 2 === 0 ? 45 : -45) * Math.PI / 180);
      ctx.fillRect(0, 0, step * 1.35, step * 0.44);
      // Wood grain streaks
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(4, 6, step * 1.1, 2);
      ctx.fillRect(10, 16, step * 0.9, 1.5);
      ctx.strokeStyle = 'rgba(12, 8, 5, 0.38)';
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
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 43) % 512);
    ctx.bezierCurveTo(
      160, ((i * 73) + 60) % 512,
      340, ((i * 39) + 140) % 512,
      512, ((i * 91) + 40) % 512
    );
    ctx.stroke();
  }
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
  ctx.fillStyle = 'rgba(0,0,0,0.065)';
  for (let y = 0; y < 128; y += 3) {
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 3) {
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTvArtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 144);
  grad.addColorStop(0, '#12151d');
  grad.addColorStop(0.55, '#2b241d');
  grad.addColorStop(1, '#c5a880');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 144);

  ctx.strokeStyle = 'rgba(197, 168, 128, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 232, 120);

  ctx.fillStyle = 'rgba(252, 251, 249, 0.9)';
  ctx.font = '600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DORYA DİZAYN', 128, 70);
  ctx.fillStyle = 'rgba(197, 168, 128, 0.92)';
  ctx.font = '10px sans-serif';
  ctx.fillText('NOLTE KÜCHEN & BESPOKE LIVING', 128, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelSprite(text, bgColor = 'rgba(14, 16, 22, 0.9)', textColor = '#dfcaa7') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(197, 168, 128, 0.72)';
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

function addRoundedBox(parent, w, h, d, r, x, y, z, mat, castShadow = true, receiveShadow = true) {
  const safeR = Math.min(r, w * 0.25, h * 0.25, d * 0.25);
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, safeR), mat);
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
  [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => {
    addCyl(chair, 0.015, 0.011, 0.44, 10, lx, 0.22, lz, brassMat);
  });
  addRoundedBox(chair, 0.44, 0.07, 0.44, 0.025, 0, 0.46, 0, fabricMat);
  addRoundedBox(chair, 0.44, 0.36, 0.07, 0.025, 0, 0.66, -0.18, fabricMat);
  addBox(chair, 0.45, 0.028, 0.45, 0, 0.425, 0, woodMat);
  return chair;
}

function buildBarStoolMesh(brassMat, fabricMat) {
  const stool = new THREE.Group();
  addCyl(stool, 0.18, 0.2, 0.028, 20, 0, 0.014, 0, brassMat);
  addCyl(stool, 0.022, 0.026, 0.62, 12, 0, 0.33, 0, brassMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 24), brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.24;
  stool.add(ring);
  addCyl(stool, 0.19, 0.18, 0.07, 22, 0, 0.66, 0, fabricMat);
  addRoundedBox(stool, 0.35, 0.17, 0.06, 0.025, 0, 0.76, -0.15, fabricMat);
  return stool;
}

function addLinearPendantLight(parent, spanW, brassMat, ledMat, heightY = 2.15) {
  const pendant = new THREE.Group();
  addCyl(pendant, 0.008, 0.008, 0.7, 8, -spanW * 0.32, heightY + 0.35, 0, brassMat, false);
  addCyl(pendant, 0.008, 0.008, 0.7, 8, spanW * 0.32, heightY + 0.35, 0, brassMat, false);
  addRoundedBox(pendant, spanW, 0.045, 0.06, 0.015, 0, heightY, 0, brassMat, false, false);
  addBox(pendant, spanW - 0.08, 0.016, 0.04, 0, heightY - 0.024, 0, ledMat, false, false);
  pendant.userData.isOverhead = true;
  parent.add(pendant);
}

function buildKitchenRunComponents(group, w, d, cabMat, counterMat, brassMat, steelMat, screenMat, ledMat, glassMat) {
  addBox(group, w - 0.04, 0.1, d - 0.06, 0, 0.05, -0.02, makeMat('#111216', 0.6, 0.25));
  addBox(group, w, 0.76, d, 0, 0.48, 0, cabMat);

  const doors = Math.max(2, Math.round(w / 0.6));
  const doorW = (w - 0.08) / doors;
  for (let i = 0; i < doors; i++) {
    const dx = -w / 2 + 0.04 + doorW * (i + 0.5);
    addRoundedBox(group, doorW - 0.018, 0.72, 0.024, 0.006, dx, 0.48, d / 2 + 0.008, cabMat);
    addBox(group, Math.min(0.16, doorW * 0.35), 0.014, 0.022, dx, 0.76, d / 2 + 0.022, brassMat);
  }

  addRoundedBox(group, w + 0.02, 0.042, d + 0.03, 0.008, 0, 0.88, 0.01, counterMat);
  addBox(group, w, 0.58, 0.03, 0, 1.19, -d / 2 + 0.015, counterMat);

  // Recessed sink + curved gooseneck faucet
  addBox(group, 0.62, 0.02, 0.42, -w * 0.22, 0.902, 0.02, steelMat);
  addCyl(group, 0.015, 0.018, 0.26, 12, -w * 0.22, 1.03, -0.16, steelMat);
  addBox(group, 0.02, 0.02, 0.14, -w * 0.22, 1.15, -0.1, steelMat);

  // Induction cooktop with brass zone rings
  addBox(group, 0.66, 0.015, 0.46, w * 0.22, 0.905, 0.02, screenMat);
  [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.1], [0.14, 0.1]].forEach(([bx, bz]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.072, 20), brassMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(w * 0.22 + bx, 0.914, 0.02 + bz);
    group.add(ring);
  });

  // Upper cabinets with glass showcase doors & warm interior LED strip
  addBox(group, w, 0.72, 0.36, 0, 1.86, -d / 2 + 0.18, cabMat);
  addBox(group, w - 0.06, 0.02, 0.03, 0, 1.49, -d / 2 + 0.22, ledMat, false, false);
  for (let i = 0; i < Math.min(2, doors); i++) {
    const gx = -w * 0.24 + i * (w * 0.48);
    addBox(group, Math.min(0.54, w * 0.26), 0.56, 0.02, gx, 1.86, -d / 2 + 0.365, glassMat, false, false);
  }
}

function buildFurnitureGroup(catalogItem, theme, placedItem, options = {}) {
  const {
    lightingMood = 'daylight',
    cabinetFinishId = theme.cabinetFinishId,
    counterFinishId = theme.counterFinishId
  } = options;

  const group = new THREE.Group();
  const customFinish = ITEM_FINISH_PALETTE.find(f => f.id === placedItem.finishId && f.hex);
  const globalCab = CABINET_FINISHES.find(c => c.id === cabinetFinishId);
  const globalCounter = COUNTER_FINISHES.find(c => c.id === counterFinishId);

  const cabHex = (catalogItem.brandLine === 'nolte' && customFinish)
    ? customFinish.hex
    : (globalCab ? globalCab.hex : theme.cabinetPrimary);
  const counterHex = globalCounter ? globalCounter.hex : theme.counterColor;
  const counterVein = globalCounter ? globalCounter.vein : theme.trimColor;
  const fabricColor = (catalogItem.brandLine === 'dorya' && customFinish) ? customFinish.hex : theme.fabricPrimary;

  const cabMat = makeMat(cabHex, 0.32, 0.18);
  const counterMat = new THREE.MeshPhysicalMaterial({
    map: createMarbleTexture(counterHex, counterVein),
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18
  });
  const woodMat = makeMat(customFinish && catalogItem.modelType.includes('unit') ? customFinish.hex : theme.woodPrimary, 0.46, 0.06);
  const fabricMat = new THREE.MeshStandardMaterial({
    map: createFabricTexture(fabricColor),
    roughness: 0.88,
    metalness: 0.02
  });
  const darkFabricMat = makeMat('#3a3631', 0.84, 0.04);
  const brassMat = makeMat(theme.trimColor, 0.2, 0.88);
  const steelMat = makeMat('#c2c7d0', 0.18, 0.92);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1d242e'),
    roughness: 0.08,
    metalness: 0.25,
    transmission: 0.35,
    transparent: true,
    opacity: 0.56
  });
  const screenMat = makeMat('#090b0f', 0.1, 0.55);
  const ledIntensity = lightingMood === 'evening' ? 2.5 : (lightingMood === 'golden-hour' ? 1.7 : 1.15);
  const ledMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe4b8'),
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: ledIntensity,
    roughness: 0.25
  });

  const size = getEffectiveItemSize(catalogItem, placedItem);
  const w = size.baseWidth;
  const d = size.baseDepth;
  const h = catalogItem.height;

  switch (catalogItem.modelType) {
    case 'kitchen-straight': {
      buildKitchenRunComponents(group, w, d, cabMat, counterMat, brassMat, steelMat, screenMat, ledMat, glassMat);
      break;
    }

    case 'kitchen-l': {
      const mainD = Math.min(0.68, d * 0.42);
      const sideW = Math.min(0.68, w * 0.32);
      addBox(group, w, 0.84, mainD, 0, 0.42, -d / 2 + mainD / 2, cabMat);
      addRoundedBox(group, w + 0.02, 0.042, mainD + 0.02, 0.008, 0, 0.86, -d / 2 + mainD / 2, counterMat);
      const wingLen = Math.max(0.4, d - mainD);
      addBox(group, sideW, 0.84, wingLen, -w / 2 + sideW / 2, 0.42, mainD / 2, cabMat);
      addRoundedBox(group, sideW + 0.02, 0.042, wingLen + 0.02, 0.008, -w / 2 + sideW / 2, 0.86, mainD / 2, counterMat);
      addBox(group, w, 0.58, 0.03, 0, 1.17, -d / 2 + 0.015, counterMat);
      addBox(group, w, 0.72, 0.36, 0, 1.84, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.08, 0.02, 0.03, 0, 1.47, -d / 2 + 0.22, ledMat, false, false);
      addBox(group, 0.66, 0.015, 0.46, 0.35, 0.885, -d / 2 + mainD / 2, screenMat);
      addBox(group, 0.58, 0.02, 0.4, -w / 2 + sideW / 2, 0.882, Math.min(0.25, wingLen * 0.2), steelMat);
      addCyl(group, 0.015, 0.018, 0.24, 12, -w / 2 + sideW / 2 - 0.16, 1.0, Math.min(0.25, wingLen * 0.2), steelMat);
      addBox(group, 0.78, 0.44, 0.4, 0.35, 1.98, -d / 2 + 0.2, steelMat);
      break;
    }

    case 'kitchen-u': {
      const wingW = Math.min(0.68, w * 0.25);
      addBox(group, w, 0.84, wingW, 0, 0.42, -d / 2 + wingW / 2, cabMat);
      addRoundedBox(group, w + 0.02, 0.042, wingW + 0.02, 0.008, 0, 0.86, -d / 2 + wingW / 2, counterMat);
      const wingLen = Math.max(0.4, d - wingW);
      [-w / 2 + wingW / 2, w / 2 - wingW / 2].forEach((wx) => {
        addBox(group, wingW, 0.84, wingLen, wx, 0.42, wingW / 2, cabMat);
        addRoundedBox(group, wingW + 0.02, 0.042, wingLen + 0.02, 0.008, wx, 0.86, wingW / 2, counterMat);
      });
      addBox(group, w, 0.58, 0.03, 0, 1.17, -d / 2 + 0.015, counterMat);
      addBox(group, w, 0.72, 0.36, 0, 1.84, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.1, 0.02, 0.03, 0, 1.47, -d / 2 + 0.22, ledMat, false, false);
      addBox(group, 0.72, 0.015, 0.46, 0, 0.885, -d / 2 + wingW / 2, screenMat);
      addBox(group, 0.84, 0.44, 0.4, 0, 1.98, -d / 2 + 0.2, steelMat);
      addBox(group, 0.56, 0.02, 0.4, -w / 2 + wingW / 2, 0.882, Math.min(0.25, wingLen * 0.2), steelMat);
      break;
    }

    case 'kitchen-island': {
      const bodyD = Math.max(0.45, d - 0.28);
      addBox(group, w - 0.06, 0.86, bodyD, 0, 0.43, -0.1, cabMat);
      addRoundedBox(group, w, 0.052, d - 0.08, 0.01, 0, 0.885, -0.02, counterMat);
      addBox(group, 0.05, 0.89, d - 0.08, -w / 2 + 0.025, 0.445, -0.02, counterMat);
      addBox(group, 0.05, 0.89, d - 0.08, w / 2 - 0.025, 0.445, -0.02, counterMat);
      addBox(group, w - 0.14, 0.022, 0.022, 0, 0.04, bodyD / 2 - 0.08, ledMat, false, false);
      // Decorative sculptural vessel + tray on island
      addCyl(group, 0.18, 0.15, 0.04, 18, -w * 0.2, 0.93, -0.05, brassMat);
      addCyl(group, 0.05, 0.08, 0.22, 16, w * 0.2, 1.02, -0.05, cabMat);
      // 3 Stools
      [-w * 0.28, 0, w * 0.28].forEach((sx) => {
        const stool = buildBarStoolMesh(brassMat, darkFabricMat);
        stool.position.set(sx, 0, d / 2 - 0.12);
        group.add(stool);
      });
      addLinearPendantLight(group, Math.min(1.6, w * 0.68), brassMat, ledMat, 2.25);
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
      const bays = Math.max(2, Math.round(w / 0.6));
      const bayW = w / bays;
      for (let i = 0; i < bays; i++) {
        const sx = -w / 2 + bayW * (i + 0.5);
        addBox(group, 0.02, h - 0.16, 0.02, sx - bayW * 0.35, h / 2, d / 2 - 0.18, ledMat, false, false);
        addBox(group, bayW - 0.06, 0.025, d - 0.12, sx, 0.8 + (i % 2) * 0.35, -0.02, woodMat);
        addBox(group, bayW - 0.02, h - 0.08, 0.025, sx, h / 2, d / 2 - 0.015, glassMat, false, false);
        addBox(group, 0.02, 0.28, 0.03, sx + bayW * 0.36, 1.1, d / 2 + 0.01, brassMat);
      }
      break;
    }

    case 'sofa-l': {
      const seatD = Math.min(0.95, d * 0.52);
      const chaiseW = Math.min(1.06, w * 0.38);
      addBox(group, w - 0.08, 0.08, seatD - 0.08, 0, 0.04, -d / 2 + seatD / 2, woodMat);
      addBox(group, chaiseW - 0.04, 0.08, d - 0.08, -w / 2 + chaiseW / 2, 0.04, 0, woodMat);
      // Plush rounded cushions
      addRoundedBox(group, w, 0.34, seatD, 0.06, 0, 0.25, -d / 2 + seatD / 2, fabricMat);
      addRoundedBox(group, chaiseW, 0.34, Math.max(0.4, d - seatD), 0.06, -w / 2 + chaiseW / 2, 0.25, d / 2 - Math.max(0.4, d - seatD) / 2, fabricMat);
      addRoundedBox(group, w, 0.44, 0.24, 0.06, 0, 0.58, -d / 2 + 0.12, fabricMat);
      addRoundedBox(group, 0.22, 0.38, seatD, 0.06, w / 2 - 0.11, 0.46, -d / 2 + seatD / 2, fabricMat);
      addRoundedBox(group, 0.22, 0.38, d, 0.06, -w / 2 + 0.11, 0.46, 0, fabricMat);
      addRoundedBox(group, 0.44, 0.34, 0.15, 0.04, -w * 0.26, 0.55, -d / 2 + 0.34, brassMat);
      addRoundedBox(group, 0.44, 0.34, 0.15, 0.04, w * 0.2, 0.55, -d / 2 + 0.34, darkFabricMat);
      break;
    }

    case 'sofa-3seat': {
      addBox(group, w - 0.12, 0.1, d - 0.12, 0, 0.05, 0, woodMat);
      addRoundedBox(group, w - 0.22, 0.32, d - 0.1, 0.06, 0, 0.26, 0.03, fabricMat);
      addRoundedBox(group, w, 0.44, 0.22, 0.06, 0, 0.58, -d / 2 + 0.11, fabricMat);
      addRoundedBox(group, 0.2, 0.42, d, 0.06, -w / 2 + 0.1, 0.46, 0, fabricMat);
      addRoundedBox(group, 0.2, 0.42, d, 0.06, w / 2 - 0.1, 0.46, 0, fabricMat);
      addRoundedBox(group, 0.4, 0.32, 0.14, 0.04, -w * 0.28, 0.54, -0.14, brassMat);
      addRoundedBox(group, 0.4, 0.32, 0.14, 0.04, w * 0.28, 0.54, -0.14, darkFabricMat);
      break;
    }

    case 'armchair': {
      addCyl(group, 0.28, 0.3, 0.035, 24, 0, 0.018, 0, brassMat);
      addCyl(group, 0.045, 0.055, 0.18, 14, 0, 0.12, 0, brassMat);
      addRoundedBox(group, w - 0.12, 0.24, d - 0.12, 0.06, 0, 0.32, 0, fabricMat);
      addRoundedBox(group, w, 0.46, 0.18, 0.06, 0, 0.6, -d / 2 + 0.09, fabricMat);
      addRoundedBox(group, 0.15, 0.34, d - 0.1, 0.05, -w / 2 + 0.075, 0.48, 0, fabricMat);
      addRoundedBox(group, 0.15, 0.34, d - 0.1, 0.05, w / 2 - 0.075, 0.48, 0, fabricMat);
      break;
    }

    case 'coffee-table': {
      addBox(group, w - 0.16, 0.03, d - 0.16, 0, 0.04, 0, brassMat);
      [[-w / 2 + 0.14, -d / 2 + 0.14], [w / 2 - 0.14, -d / 2 + 0.14], [-w / 2 + 0.14, d / 2 - 0.14], [w / 2 - 0.14, d / 2 - 0.14]].forEach(([lx, lz]) => {
        addCyl(group, 0.022, 0.022, 0.3, 10, lx, 0.19, lz, brassMat);
      });
      addRoundedBox(group, w, 0.048, d, 0.015, 0, 0.36, 0, counterMat);
      addCyl(group, 0.16, 0.16, 0.02, 18, -0.2, 0.39, 0, brassMat);
      addCyl(group, 0.05, 0.07, 0.18, 14, 0.18, 0.47, 0.05, cabMat);
      break;
    }

    case 'tv-unit': {
      addBox(group, w, h, 0.04, 0, h / 2, -d / 2 + 0.02, woodMat);
      for (let x = -w / 2 + 0.1; x < w / 2 - 0.08; x += 0.12) {
        addBox(group, 0.03, h - 0.06, 0.02, x, h / 2, -d / 2 + 0.05, woodMat);
      }
      addRoundedBox(group, w, 0.4, d - 0.05, 0.015, 0, 0.24, 0.02, cabMat);
      addRoundedBox(group, w, 0.032, d - 0.04, 0.008, 0, 0.455, 0.02, counterMat);
      const tvW = Math.min(1.65, w * 0.65);
      addBox(group, tvW + 0.08, 0.9, 0.03, 0, 1.18, -d / 2 + 0.09, ledMat, false, false);
      const tvFaceMat = new THREE.MeshStandardMaterial({ map: createTvArtTexture(), roughness: 0.16, metalness: 0.25 });
      addBox(group, tvW, 0.84, 0.04, 0, 1.18, -d / 2 + 0.11, screenMat);
      addBox(group, tvW - 0.06, 0.78, 0.01, 0, 1.18, -d / 2 + 0.132, tvFaceMat, false, false);
      break;
    }

    case 'sideboard': {
      addBox(group, 0.04, 0.18, d - 0.1, -w / 2 + 0.12, 0.09, 0, brassMat);
      addBox(group, 0.04, 0.18, d - 0.1, w / 2 - 0.12, 0.09, 0, brassMat);
      addRoundedBox(group, w, 0.62, d, 0.015, 0, 0.49, 0, woodMat);
      for (let x = -w / 2 + 0.08; x < w / 2 - 0.06; x += 0.1) {
        addBox(group, 0.025, 0.56, 0.02, x, 0.49, d / 2 + 0.008, woodMat);
      }
      addRoundedBox(group, w + 0.02, 0.04, d + 0.02, 0.01, 0, 0.82, 0, counterMat);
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
      const tableW = Math.max(0.9, w - 0.2);
      const tableD = Math.max(0.65, d - 0.38);
      addCyl(group, 0.14, 0.22, 0.72, 18, -tableW * 0.28, 0.36, 0, woodMat);
      addCyl(group, 0.14, 0.22, 0.72, 18, tableW * 0.28, 0.36, 0, woodMat);
      addRoundedBox(group, tableW, 0.048, tableD, 0.016, 0, 0.755, 0, counterMat);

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
      addLinearPendantLight(group, Math.min(1.5, tableW * 0.72), brassMat, ledMat, 2.25);
      break;
    }

    case 'bed-king': {
      addRoundedBox(group, w + 0.14, h, 0.15, 0.04, 0, h / 2, -d / 2 + 0.075, fabricMat);
      addRoundedBox(group, w, 0.3, d - 0.12, 0.03, 0, 0.15, 0.06, woodMat);
      const crispMat = makeMat('#ece7de', 0.9, 0.0);
      addRoundedBox(group, w - 0.08, 0.24, d - 0.18, 0.05, 0, 0.42, 0.06, crispMat);
      addRoundedBox(group, w - 0.04, 0.08, d * 0.56, 0.03, 0, 0.53, d * 0.16, darkFabricMat);
      addRoundedBox(group, w * 0.38, 0.12, 0.42, 0.04, -w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      addRoundedBox(group, w * 0.38, 0.12, 0.42, 0.04, w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      break;
    }

    case 'nightstand': {
      addRoundedBox(group, w, 0.44, d, 0.02, 0, 0.26, 0, woodMat);
      addRoundedBox(group, w + 0.02, 0.032, d + 0.02, 0.008, 0, 0.495, 0, counterMat);
      addBox(group, w * 0.45, 0.015, 0.02, 0, 0.36, d / 2 + 0.01, brassMat);
      addCyl(group, 0.06, 0.08, 0.14, 14, 0, 0.58, 0, brassMat);
      addCyl(group, 0.1, 0.14, 0.16, 16, 0, 0.72, 0, ledMat, false);
      if (lightingMood === 'evening') {
        const lampGlow = new THREE.PointLight('#ffd296', 0.65, 2.8, 2);
        lampGlow.position.set(0, 0.72, 0);
        group.add(lampGlow);
      }
      break;
    }

    case 'console-vanity': {
      addBox(group, 0.04, 0.74, d - 0.06, -w / 2 + 0.06, 0.37, 0, brassMat);
      addBox(group, 0.04, 0.74, d - 0.06, w / 2 - 0.06, 0.37, 0, brassMat);
      addRoundedBox(group, w, 0.18, d, 0.02, 0, 0.68, 0, woodMat);
      addRoundedBox(group, w + 0.02, 0.032, d + 0.02, 0.008, 0, 0.785, 0, counterMat);
      const mirrorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 32), ledMat);
      mirrorRing.rotation.x = Math.PI / 2;
      mirrorRing.position.set(0, 1.24, -d / 2 + 0.035);
      group.add(mirrorRing);
      const mirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 32), steelMat);
      mirrorGlass.rotation.x = Math.PI / 2;
      mirrorGlass.position.set(0, 1.24, -d / 2 + 0.045);
      group.add(mirrorGlass);
      break;
    }

    case 'office-desk': {
      addBox(group, 0.06, 0.73, d - 0.25, -w / 2 + 0.08, 0.365, -0.06, brassMat);
      addRoundedBox(group, 0.42, 0.73, d - 0.25, 0.02, w / 2 - 0.23, 0.365, -0.06, cabMat);
      addRoundedBox(group, w, 0.04, d - 0.18, 0.01, 0, 0.74, -0.06, woodMat);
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
      addCyl(group, 0.16, 0.18, 0.04, 20, 0, 0.02, 0, counterMat);
      addCyl(group, 0.018, 0.022, 1.5, 12, 0, 0.77, 0, brassMat);
      addCyl(group, 0.18, 0.24, 0.28, 24, 0, 1.58, 0, ledMat, false);
      const bulbLight = new THREE.PointLight('#ffd699', lightingMood === 'evening' ? 1.65 : 0.75, 5.5, 1.8);
      bulbLight.position.set(0, 1.52, 0);
      group.add(bulbLight);
      break;
    }

    case 'indoor-plant': {
      const planterMat = makeMat('#c4b9a7', 0.62, 0.05);
      const soilMat = makeMat('#2c221b', 0.95, 0.0);
      const trunkMat = makeMat('#5a4432', 0.85, 0.0);
      const leafMat = makeMat('#5a6e4c', 0.75, 0.04);

      addCyl(group, 0.22, 0.18, 0.42, 18, 0, 0.21, 0, planterMat);
      addCyl(group, 0.2, 0.2, 0.03, 18, 0, 0.41, 0, soilMat);
      addCyl(group, 0.028, 0.04, 0.95, 12, 0, 0.86, 0, trunkMat);

      [
        [0, 1.48, 0, 0.28],
        [-0.14, 1.32, 0.12, 0.21],
        [0.15, 1.36, -0.09, 0.22],
        [0.06, 1.62, 0.1, 0.19]
      ].forEach(([fx, fy, fz, rad]) => {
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

  return group;
}

export class Room3DViewport {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.roomType = 'villa-floor';
    this.roomDims = clampDimensions({ width: 11.4, depth: 7.6, height: 3.1 });
    this.theme = ROOM_THEMES[0];
    this.floorId = this.theme.floorId;
    this.wallId = this.theme.wallId;
    this.cabinetFinishId = this.theme.cabinetFinishId;
    this.counterFinishId = this.theme.counterFinishId;
    this.lightingMood = 'daylight';
    this.openings = [];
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
    this.pmremGenerator = null;
    this.envRT = null;
    this.roomGroup = new THREE.Group();
    this.furnitureGroup = new THREE.Group();
    this.cadGroup = new THREE.Group();
    this.snapGuideGroup = new THREE.Group();
    this.ceilingGroup = null;
    this.wallRefs = {};
    this.meshMap = new Map();
    this.selectionOutline = null;
    this.ghostMesh = null;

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

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c0e13');
    this.scene.fog = new THREE.Fog('#0c0e13', 20, 42);

    // Real PBR environment reflections
    try {
      this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.55;
    } catch (_) {}

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
    this.camera.position.set(9.5, 7.6, 10.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 26;
    this.controls.target.set(0, 0.8, 0);

    this.setupLighting();
    this.scene.add(this.roomGroup);
    this.scene.add(this.furnitureGroup);
    this.scene.add(this.cadGroup);
    this.scene.add(this.snapGuideGroup);

    this.rebuildRoomShell();
    this.rebuildCadGuides();
    this.bindEvents();
    this.animate();
    return true;
  }

  setupLighting() {
    this.hemiLight = new THREE.HemisphereLight('#fff6ea', '#2b2d35', 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff1dc', 1.4);
    this.sunLight.position.set(7, 11, 6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 34;
    const d = 11;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#c5a880', 0.42);
    this.fillLight.position.set(-6, 5, -7);
    this.scene.add(this.fillLight);

    this.interiorLight = new THREE.PointLight('#ffe8c4', 1.05, 22, 1.3);
    this.interiorLight.position.set(0, 2.7, 0);
    this.scene.add(this.interiorLight);

    this.applyLightingMood();
  }

  applyLightingMood() {
    if (!this.scene || !this.sunLight || !this.hemiLight || !this.interiorLight) return;

    if (this.lightingMood === 'golden-hour') {
      this.scene.background = new THREE.Color('#191416');
      this.scene.fog = new THREE.Fog('#191416', 20, 42);
      this.sunLight.color.set('#ffb36b');
      this.sunLight.intensity = 1.75;
      this.sunLight.position.set(-11, 5.2, 4);
      this.hemiLight.intensity = 0.7;
      this.interiorLight.color.set('#ffcf91');
      this.interiorLight.intensity = 1.35;
      this.scene.environmentIntensity = 0.45;
      this.renderer.toneMappingExposure = 1.18;
    } else if (this.lightingMood === 'evening') {
      this.scene.background = new THREE.Color('#07080c');
      this.scene.fog = new THREE.Fog('#07080c', 20, 40);
      this.sunLight.color.set('#647da3');
      this.sunLight.intensity = 0.3;
      this.sunLight.position.set(-6, 9, -5);
      this.hemiLight.intensity = 0.38;
      this.interiorLight.color.set('#ffd299');
      this.interiorLight.intensity = 1.9;
      this.scene.environmentIntensity = 0.25;
      this.renderer.toneMappingExposure = 1.24;
    } else {
      this.scene.background = new THREE.Color('#10131a');
      this.scene.fog = new THREE.Fog('#10131a', 22, 46);
      this.sunLight.color.set('#fff5e6');
      this.sunLight.intensity = 1.85;
      this.sunLight.position.set(7, 11, 6);
      this.hemiLight.intensity = 1.18;
      this.interiorLight.color.set('#ffedd1');
      this.interiorLight.intensity = 1.25;
      this.scene.environmentIntensity = 0.72;
      this.renderer.toneMappingExposure = 1.18;
    }
  }

  buildSegmentedWall(wallName, span, h, wallThick, fixedCoord, wallMat, trimMat, coveLedMat, woodMat, brassMat) {
    const isHorizontal = wallName === 'north' || wallName === 'south';
    const wallGroup = new THREE.Group();
    const wallOpenings = (this.openings || [])
      .map(o => clampOpeningToWall(o, this.roomDims))
      .filter(o => o.wall === wallName)
      .sort((a, b) => a.offset - b.offset);

    const placeSegment = (start, end, segY, segH, mat, extraThick = 0, cast = true) => {
      const len = end - start;
      if (len <= 0.02) return;
      const mid = (start + end) / 2;
      const w = isHorizontal ? len : wallThick + extraThick;
      const d = isHorizontal ? wallThick + extraThick : len;
      const x = isHorizontal ? mid : fixedCoord;
      const z = isHorizontal ? fixedCoord : mid;
      addBox(wallGroup, w, segH, d, x, segY, z, mat, cast, true);
    };

    const winColor = this.lightingMood === 'evening' ? '#172230' : (this.lightingMood === 'golden-hour' ? '#ffd9a8' : '#a8cfe6');
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(winColor),
      emissive: new THREE.Color(this.lightingMood === 'evening' ? '#0e1624' : '#35495c'),
      emissiveIntensity: this.lightingMood === 'evening' ? 0.35 : 0.65,
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.55
    });
    const drapeMat = makeMat('#ded8ce', 0.9, 0.0, { transparent: true, opacity: 0.85 });

    let cursor = -span / 2;
    for (const op of wallOpenings) {
      const opStart = Math.max(-span / 2 + 0.1, op.offset - op.width / 2);
      const opEnd = Math.min(span / 2 - 0.1, op.offset + op.width / 2);
      if (opStart > cursor) {
        placeSegment(cursor, opStart, h / 2, h, wallMat);
        placeSegment(cursor, opStart, 0.05, 0.1, trimMat, 0.02, false);
        placeSegment(cursor, opStart, h - 0.05, 0.03, coveLedMat, 0.025, false);
      }

      if (opEnd > opStart) {
        const opLen = opEnd - opStart;
        const opMid = (opStart + opEnd) / 2;
        if (op.type === 'door') {
          const doorH = Math.min(2.15, h - 0.2);
          placeSegment(opStart, opEnd, doorH + (h - doorH) / 2, h - doorH, wallMat);
          placeSegment(opStart, opEnd, doorH, 0.05, trimMat, 0.03, false);
          // Half-open architectural walnut door leaf
          const doorPivot = new THREE.Group();
          const leafW = opLen - 0.04;
          const px = isHorizontal ? opStart + 0.02 : fixedCoord;
          const pz = isHorizontal ? fixedCoord : opStart + 0.02;
          doorPivot.position.set(px, 0, pz);
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(isHorizontal ? leafW : 0.045, doorH - 0.04, isHorizontal ? 0.045 : leafW), woodMat);
          leaf.position.set(isHorizontal ? leafW / 2 : 0, (doorH - 0.04) / 2, isHorizontal ? 0 : leafW / 2);
          leaf.castShadow = true;
          doorPivot.add(leaf);
          doorPivot.rotation.y = (wallName === 'north' || wallName === 'west') ? 0.55 : -0.55;
          wallGroup.add(doorPivot);
        } else {
          // Window or Balcony sliding glass
          const sillH = op.type === 'balcony' ? 0.06 : 0.72;
          const topH = Math.min(h - 0.25, op.type === 'balcony' ? 2.35 : 2.3);
          placeSegment(opStart, opEnd, sillH / 2, sillH, wallMat);
          placeSegment(opStart, opEnd, topH + (h - topH) / 2, h - topH, wallMat);
          // Glass pane & mullion bar
          const gw = isHorizontal ? opLen : 0.03;
          const gd = isHorizontal ? 0.03 : opLen;
          const gx = isHorizontal ? opMid : fixedCoord;
          const gz = isHorizontal ? fixedCoord : opMid;
          addBox(wallGroup, gw, topH - sillH, gd, gx, (sillH + topH) / 2, gz, glassMat, false, false);
          addBox(wallGroup, isHorizontal ? 0.04 : wallThick + 0.02, topH - sillH, isHorizontal ? wallThick + 0.02 : 0.04, gx, (sillH + topH) / 2, gz, trimMat, false, false);

          // Sheer drapes on inside edge
          const inward = (wallName === 'north' || wallName === 'west') ? 0.11 : -0.11;
          const drapeW = isHorizontal ? 0.24 : 0.08;
          const drapeD = isHorizontal ? 0.08 : 0.24;
          addBox(wallGroup, drapeW, h * 0.9, drapeD, isHorizontal ? opStart + 0.1 : fixedCoord + inward, h * 0.45, isHorizontal ? fixedCoord + inward : opStart + 0.1, drapeMat, true, false);
          addBox(wallGroup, drapeW, h * 0.9, drapeD, isHorizontal ? opEnd - 0.1 : fixedCoord + inward, h * 0.45, isHorizontal ? fixedCoord + inward : opEnd - 0.1, drapeMat, true, false);
        }
        cursor = opEnd;
      }
    }

    if (cursor < span / 2) {
      placeSegment(cursor, span / 2, h / 2, h, wallMat);
      placeSegment(cursor, span / 2, 0.05, 0.1, trimMat, 0.02, false);
      placeSegment(cursor, span / 2, h - 0.05, 0.03, coveLedMat, 0.025, false);
    }

    return wallGroup;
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

    let floorTex;
    if (floorMatDef.pattern === 'marble') {
      floorTex = createMarbleTexture(floorMatDef.primary, floorMatDef.secondary);
    } else if (floorMatDef.pattern === 'tile') {
      floorTex = createTravertineTexture(floorMatDef.primary, floorMatDef.secondary);
    } else {
      floorTex = createHerringboneTexture(floorMatDef.primary, floorMatDef.secondary);
    }
    floorTex.repeat.set(Math.max(1, Math.round(w / 1.8)), Math.max(1, Math.round(d / 1.8)));

    const floorMat = new THREE.MeshPhysicalMaterial({
      map: floorTex,
      roughness: floorMatDef.roughness,
      metalness: 0.06,
      clearcoat: floorMatDef.pattern === 'marble' ? 0.55 : 0.15,
      clearcoatRoughness: 0.25
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), floorMat);
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;
    this.roomGroup.add(floor);

    const grid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d) / 0.5), 0xc5a880, 0x3b352c);
    grid.position.y = 0.003;
    grid.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    grid.material.opacity = 0.15;
    grid.material.transparent = true;
    this.roomGroup.add(grid);

    const wallMat = makeMat(wallMatDef.color, 0.85, 0.02);
    const trimMat = makeMat(wallMatDef.trimColor || t.trimColor, 0.3, 0.6);
    const woodMat = makeMat(t.woodPrimary, 0.45, 0.06);
    const brassMat = makeMat(t.trimColor, 0.22, 0.85);
    const wallThick = 0.1;
    const coveLedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffe0ad'),
      emissive: new THREE.Color('#ffbd61'),
      emissiveIntensity: this.lightingMood === 'evening' ? 2.4 : 0.85
    });

    const north = this.buildSegmentedWall('north', w + wallThick * 2, h, wallThick, -d / 2 - wallThick / 2, wallMat, trimMat, coveLedMat, woodMat, brassMat);
    const south = this.buildSegmentedWall('south', w + wallThick * 2, h, wallThick, d / 2 + wallThick / 2, wallMat, trimMat, coveLedMat, woodMat, brassMat);
    const west = this.buildSegmentedWall('west', d, h, wallThick, -w / 2 - wallThick / 2, wallMat, trimMat, coveLedMat, woodMat, brassMat);
    const east = this.buildSegmentedWall('east', d, h, wallThick, w / 2 + wallThick / 2, wallMat, trimMat, coveLedMat, woodMat, brassMat);

    // Framed gallery artwork on North wall if no opening conflicts
    const artCanvasMat = new THREE.MeshStandardMaterial({ map: createTvArtTexture(), roughness: 0.48 });
    addBox(north, 1.15, 0.82, 0.03, -w * 0.15, h * 0.58, -d / 2 + 0.015, brassMat, false, false);
    addBox(north, 1.07, 0.74, 0.035, -w * 0.15, h * 0.58, -d / 2 + 0.018, artCanvasMat, false, false);

    this.wallRefs = { north, south, west, east };
    this.roomGroup.add(north, south, west, east);

    // Architectural coffered ceiling with recessed spotlights (visible from inside room!)
    const ceilGroup = new THREE.Group();
    const ceilMat = makeMat(wallMatDef.color, 0.9, 0.02);
    addBox(ceilGroup, w, 0.06, d, 0, h + 0.03, 0, ceilMat, false, true);
    const spotCols = Math.max(2, Math.round(w / 2.8));
    const spotRows = Math.max(2, Math.round(d / 2.6));
    for (let r = 0; r < spotRows; r++) {
      for (let c = 0; c < spotCols; c++) {
        const sx = -w / 2 + (w / (spotCols + 1)) * (c + 1);
        const sz = -d / 2 + (d / (spotRows + 1)) * (r + 1);
        addCyl(ceilGroup, 0.07, 0.07, 0.02, 16, sx, h - 0.005, sz, coveLedMat, false);
      }
    }
    this.ceilingGroup = ceilGroup;
    this.roomGroup.add(ceilGroup);

    // Multi-room interior partition walls & doorway frames
    const { partitions, doorways } = getRoomPartitions(this.roomType, this.roomDims);
    const partGroup = new THREE.Group();
    for (const part of partitions) {
      const pw = part.axis === 'z' ? (part.thickness || 0.12) : part.length;
      const pd = part.axis === 'z' ? part.length : (part.thickness || 0.12);
      addBox(partGroup, pw, h, pd, part.x, h / 2, part.z, wallMat, true, true);
      addBox(partGroup, pw + 0.02, 0.1, pd + 0.02, part.x, 0.05, part.z, trimMat, false, true);
      addBox(partGroup, pw + 0.02, 0.025, pd + 0.02, part.x, h - 0.05, part.z, coveLedMat, false, false);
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
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc5a880, transparent: true, opacity: 0.78 });

    this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-w / 2, 0.02, d / 2 + 0.35),
      new THREE.Vector3(w / 2, 0.02, d / 2 + 0.35)
    ]), lineMat));
    const widthLabel = createLabelSprite(`${w.toFixed(1)} m`);
    widthLabel.position.set(0, 0.16, d / 2 + 0.55);
    this.cadGroup.add(widthLabel);

    this.cadGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(w / 2 + 0.35, 0.02, -d / 2),
      new THREE.Vector3(w / 2 + 0.35, 0.02, d / 2)
    ]), lineMat));
    const depthLabel = createLabelSprite(`${d.toFixed(1)} m`);
    depthLabel.position.set(w / 2 + 0.65, 0.16, 0);
    this.cadGroup.add(depthLabel);

    if (this.selectedInstanceId) {
      const sel = this.items.find(i => i.instanceId === this.selectedInstanceId);
      const cat = sel ? getCatalogItemById(sel.catalogId) : null;
      if (sel && cat) {
        const clearances = getWallClearancesCm(sel, this.roomDims);
        const fp = getRotatedFootprint(cat, sel.rotationDeg || 0, sel);
        const guideMat = new THREE.LineBasicMaterial({ color: 0xdfcaa7, transparent: true, opacity: 0.92 });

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

  renderSnapGuides(guides = []) {
    while (this.snapGuideGroup.children.length > 0) {
      this.snapGuideGroup.remove(this.snapGuideGroup.children[0]);
    }
    if (!guides || guides.length === 0) return;

    const mat = new THREE.LineBasicMaterial({ color: 0xf4d299, transparent: true, opacity: 0.9 });
    for (const g of guides) {
      this.snapGuideGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(g.x1, 0.035, g.z1),
        new THREE.Vector3(g.x2, 0.035, g.z2)
      ]), mat));
    }
  }

  syncState({
    roomType,
    roomDims,
    themeId,
    floorId,
    wallId,
    cabinetFinishId,
    counterFinishId,
    lightingMood,
    openings,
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

    if (cabinetFinishId && cabinetFinishId !== this.cabinetFinishId) {
      this.cabinetFinishId = cabinetFinishId;
      furnitureForce = true;
    }

    if (counterFinishId && counterFinishId !== this.counterFinishId) {
      this.counterFinishId = counterFinishId;
      furnitureForce = true;
    }

    if (Array.isArray(openings)) {
      const serialized = JSON.stringify(openings);
      if (serialized !== JSON.stringify(this.openings)) {
        this.openings = openings.map(o => ({ ...o }));
        shellChanged = true;
      }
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
        this.controls.autoRotateSpeed = 0.85;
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
      const sig = targetItem
        ? `${targetItem.finishId || 'default'}_${targetItem.scale || 1}_${targetItem.customWidth || 0}_${targetItem.customDepth || 0}`
        : '';
      if (forceAll || !activeIds.has(id) || mesh.userData.sig !== sig) {
        this.furnitureGroup.remove(mesh);
        this.meshMap.delete(id);
      }
    }

    for (const item of this.items) {
      let group = this.meshMap.get(item.instanceId);
      if (!group) {
        const cat = getCatalogItemById(item.catalogId);
        if (!cat) continue;
        group = buildFurnitureGroup(cat, this.theme, item, {
          lightingMood: this.lightingMood,
          cabinetFinishId: this.cabinetFinishId,
          counterFinishId: this.counterFinishId
        });
        group.userData.instanceId = item.instanceId;
        group.userData.sig = `${item.finishId || 'default'}_${item.scale || 1}_${item.customWidth || 0}_${item.customDepth || 0}`;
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

  setCameraTarget(posArr, targetArr, mode = 'inside') {
    this.cameraMode = mode;
    this.cameraTween = {
      pos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
      target: new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]),
      progress: 0
    };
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
        pos: new THREE.Vector3(maxDim * 0.95, maxDim * 0.85, maxDim * 0.95),
        target: new THREE.Vector3(0, 0.6, 0),
        progress: 0
      };
    } else {
      this.cameraTween = {
        pos: new THREE.Vector3(maxDim * 0.88, maxDim * 0.72, maxDim * 1.02),
        target: new THREE.Vector3(0, 0.65, 0),
        progress: 0
      };
    }
  }

  captureProRender(meta = {}) {
    if (!this.renderer || !this.scene || !this.camera) return null;
    this.renderer.render(this.scene, this.camera);

    const srcCanvas = this.renderer.domElement;
    const out = document.createElement('canvas');
    out.width = srcCanvas.width;
    out.height = srcCanvas.height + 64;
    const ctx = out.getContext('2d');

    ctx.drawImage(srcCanvas, 0, 0);
    ctx.fillStyle = '#090a0d';
    ctx.fillRect(0, srcCanvas.height, out.width, 64);
    ctx.fillStyle = '#c5a880';
    ctx.fillRect(0, srcCanvas.height, out.width, 2);

    ctx.fillStyle = '#fcfbf9';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('DORYA DİZAYN • NOLTE KÜCHEN & BESPOKE LIVING', 24, srcCanvas.height + 30);

    ctx.fillStyle = '#c5a880';
    ctx.font = '14px sans-serif';
    const specLine = `${meta.roomName || '3D Studio'} | ${meta.dimensionsText || ''} | ${meta.areaM2 || ''} m²`;
    ctx.fillText(specLine, 24, srcCanvas.height + 52);

    return out.toDataURL('image/png');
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

      const snapRes = computeSmartSnap(
        { ...this.draggingItem, x: nextX, z: nextZ },
        this.items,
        this.roomDims,
        0.14
      );
      this.renderSnapGuides(snapRes.guides);

      const clamped = clampItemToRoom(
        { ...this.draggingItem, x: snapRes.x, z: snapRes.z },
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
        this.renderSnapGuides([]);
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
      const catalogId = e.dataTransfer?.types?.includes('text/plain') ? 'preview' : null;
      if (catalogId) {
        const pt = this.getFloorPointFromClient(e.clientX, e.clientY);
        if (pt) this.showDropGhost(pt.x, pt.z);
      }
    });

    dom.addEventListener('dragleave', () => this.hideDropGhost());

    dom.addEventListener('drop', (e) => {
      e.preventDefault();
      this.hideDropGhost();
      const catalogId = e.dataTransfer?.getData('text/plain');
      if (!catalogId) return;
      const floorPt = this.getFloorPointFromClient(e.clientX, e.clientY) || { x: 0, z: 0 };
      if (this.callbacks.onDropCatalogItem) {
        this.callbacks.onDropCatalogItem(catalogId, floorPt.x, floorPt.z);
      }
    });
  }

  showDropGhost(x, z) {
    if (!this.ghostMesh) {
      this.ghostMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.42, 24),
        new THREE.MeshBasicMaterial({ color: 0xc5a880, side: THREE.DoubleSide })
      );
      this.ghostMesh.rotation.x = -Math.PI / 2;
      this.scene.add(this.ghostMesh);
    }
    this.ghostMesh.position.set(x, 0.03, z);
    this.ghostMesh.visible = true;
  }

  hideDropGhost() {
    if (this.ghostMesh) this.ghostMesh.visible = false;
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

  updateVisibilityForCamera() {
    if (!this.camera || !this.wallRefs.north) return;
    const { width: w, depth: d, height: h } = this.roomDims;
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;

    const isInside = Math.abs(cx) < w / 2 - 0.05 && Math.abs(cz) < d / 2 - 0.05 && cy < h - 0.1;
    if (this.ceilingGroup) {
      this.ceilingGroup.visible = isInside;
    }

    // Show pendant lights cleanly when looking low or inside, keep unobstructed in top plan
    this.furnitureGroup.traverse((child) => {
      if (child.userData?.isOverhead) {
        child.visible = cy < h + 1.8 && this.cameraMode !== 'top';
      }
    });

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
      this.cameraTween.progress += 0.12;
      this.camera.position.lerp(this.cameraTween.pos, 0.24);
      this.controls.target.lerp(this.cameraTween.target, 0.24);
      if (this.cameraTween.progress >= 1 || this.camera.position.distanceTo(this.cameraTween.pos) < 0.03) {
        this.camera.position.copy(this.cameraTween.pos);
        this.controls.target.copy(this.cameraTween.target);
        this.cameraTween = null;
      }
    }

    this.applyWalkMovement();
    this.updateVisibilityForCamera();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.envRT) this.envRT.dispose();
    if (this.pmremGenerator) this.pmremGenerator.dispose();
    if (this.renderer) this.renderer.dispose();
  }
}
