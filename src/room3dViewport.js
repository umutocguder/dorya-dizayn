/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ROOM_THEMES,
  getCatalogItemById,
  clampDimensions,
  clampItemToRoom,
  checkCollision,
  snapToGrid,
  roundToPrecision
} from './roomPlannerEngine.js';

function createWoodFloorTexture(primaryHex, secondaryHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 512, 512);

  const plankRows = 8;
  const plankH = 512 / plankRows;
  for (let r = 0; r < plankRows; r++) {
    const offset = (r % 2) * 128;
    for (let c = -1; c < 3; c++) {
      const x = c * 256 + offset;
      const y = r * plankH;
      ctx.fillStyle = (r + c) % 2 === 0 ? primaryHex : secondaryHex;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x + 2, y + 2, 252, plankH - 4);

      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = '#120e0a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 256, plankH);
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
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = veinHex;
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 37) % 256);
    ctx.bezierCurveTo(85, ((i * 53) + 40) % 256, 170, ((i * 29) + 90) % 256, 256, ((i * 71) + 20) % 256);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  // Footrest ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 20), brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.24;
  stool.add(ring);
  addCyl(stool, 0.19, 0.18, 0.07, 20, 0, 0.66, 0, fabricMat);
  addBox(stool, 0.34, 0.16, 0.05, 0, 0.76, -0.15, fabricMat);
  return stool;
}

function buildFurnitureGroup(catalogItem, theme) {
  const group = new THREE.Group();
  const cabMat = makeMat(theme.cabinetPrimary, 0.42, 0.15);
  const counterMat = new THREE.MeshStandardMaterial({
    map: createMarbleTexture(theme.counterColor, theme.trimColor),
    roughness: 0.25,
    metalness: 0.08
  });
  const woodMat = makeMat(theme.woodPrimary, 0.55, 0.05);
  const fabricMat = makeMat(theme.fabricPrimary, 0.85, 0.02);
  const darkFabricMat = makeMat('#3f3b36', 0.82, 0.04);
  const brassMat = makeMat(theme.trimColor, 0.28, 0.82);
  const steelMat = makeMat('#a8adb5', 0.22, 0.88);
  const glassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#232933'),
    roughness: 0.12,
    metalness: 0.3,
    transparent: true,
    opacity: 0.55
  });
  const screenMat = makeMat('#0a0c10', 0.15, 0.4);
  const ledMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffdfaa'),
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: 1.4,
    roughness: 0.3
  });

  const w = catalogItem.width;
  const d = catalogItem.depth;
  const h = catalogItem.height;

  switch (catalogItem.modelType) {
    case 'kitchen-straight': {
      // Base cabinets + toe kick
      addBox(group, w - 0.04, 0.1, d - 0.06, 0, 0.05, -0.02, makeMat('#111216', 0.6, 0.2));
      addBox(group, w, 0.76, d, 0, 0.48, 0, cabMat);
      // Cabinet door seams & brass pulls
      const doors = 4;
      const doorW = (w - 0.08) / doors;
      for (let i = 0; i < doors; i++) {
        const dx = -w / 2 + 0.04 + doorW * (i + 0.5);
        addBox(group, doorW - 0.02, 0.7, 0.02, dx, 0.48, d / 2 + 0.005, cabMat);
        addBox(group, 0.14, 0.015, 0.02, dx, 0.76, d / 2 + 0.02, brassMat);
      }
      // Stone countertop & backsplash
      addBox(group, w + 0.02, 0.04, d + 0.03, 0, 0.88, 0.01, counterMat);
      addBox(group, w, 0.58, 0.03, 0, 1.19, -d / 2 + 0.015, counterMat);
      // Sink & faucet on left half
      addBox(group, 0.62, 0.02, 0.42, -w * 0.22, 0.902, 0.02, steelMat);
      addCyl(group, 0.015, 0.018, 0.24, 10, -w * 0.22, 1.02, -0.15, steelMat);
      addBox(group, 0.02, 0.02, 0.14, -w * 0.22, 1.13, -0.09, steelMat);
      // Induction cooktop on right half
      addBox(group, 0.64, 0.015, 0.46, w * 0.22, 0.905, 0.02, screenMat);
      // Upper cabinets + LED strip
      addBox(group, w, 0.72, 0.36, 0, 1.84, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.06, 0.018, 0.03, 0, 1.47, -d / 2 + 0.22, ledMat, false, false);
      break;
    }

    case 'kitchen-l': {
      const mainD = 0.65;
      const sideW = 0.65;
      // Back horizontal run
      addBox(group, w, 0.84, mainD, 0, 0.42, -d / 2 + mainD / 2, cabMat);
      addBox(group, w + 0.02, 0.04, mainD + 0.02, 0, 0.86, -d / 2 + mainD / 2, counterMat);
      // Left return wing
      const wingLen = d - mainD;
      addBox(group, sideW, 0.84, wingLen, -w / 2 + sideW / 2, 0.42, mainD / 2, cabMat);
      addBox(group, sideW + 0.02, 0.04, wingLen + 0.02, -w / 2 + sideW / 2, 0.86, mainD / 2, counterMat);
      // Backsplash & upper cabinets along back wall
      addBox(group, w, 0.56, 0.03, 0, 1.16, -d / 2 + 0.015, counterMat);
      addBox(group, w, 0.72, 0.36, 0, 1.82, -d / 2 + 0.18, cabMat);
      addBox(group, w - 0.08, 0.018, 0.03, 0, 1.45, -d / 2 + 0.22, ledMat, false, false);
      // Cooktop & sink
      addBox(group, 0.66, 0.015, 0.46, 0.35, 0.885, -d / 2 + mainD / 2, screenMat);
      addBox(group, 0.6, 0.02, 0.42, -w / 2 + sideW / 2, 0.882, 0.25, steelMat);
      addCyl(group, 0.015, 0.018, 0.24, 10, -w / 2 + sideW / 2 - 0.16, 1.0, 0.25, steelMat);
      // Decorative range hood
      addBox(group, 0.78, 0.42, 0.4, 0.35, 1.97, -d / 2 + 0.2, steelMat);
      break;
    }

    case 'kitchen-island': {
      const bodyD = d - 0.28;
      addBox(group, w - 0.06, 0.86, bodyD, 0, 0.43, -0.1, cabMat);
      addBox(group, w, 0.05, d - 0.08, 0, 0.885, -0.02, counterMat);
      // Waterfall side panels
      addBox(group, 0.05, 0.89, d - 0.08, -w / 2 + 0.025, 0.445, -0.02, counterMat);
      addBox(group, 0.05, 0.89, d - 0.08, w / 2 - 0.025, 0.445, -0.02, counterMat);
      // Warm plinth LED
      addBox(group, w - 0.14, 0.02, 0.02, 0, 0.04, bodyD / 2 - 0.08, ledMat, false, false);
      // 3 Designer barstools on overhang side (+z)
      [-w * 0.28, 0, w * 0.28].forEach((sx) => {
        const stool = buildBarStoolMesh(brassMat, darkFabricMat);
        stool.position.set(sx, 0, d / 2 - 0.12);
        group.add(stool);
      });
      break;
    }

    case 'kitchen-tower': {
      addBox(group, w, h, d, 0, h / 2, 0, cabMat);
      // Built-in oven + microwave recessed faces in center column
      addBox(group, 0.62, 0.58, 0.03, 0, 1.02, d / 2 + 0.005, screenMat);
      addBox(group, 0.56, 0.02, 0.03, 0, 1.25, d / 2 + 0.025, steelMat);
      addBox(group, 0.62, 0.38, 0.03, 0, 1.56, d / 2 + 0.005, screenMat);
      // Vertical pantry door handles
      addBox(group, 0.02, 0.9, 0.03, -w * 0.24, 1.15, d / 2 + 0.02, brassMat);
      addBox(group, 0.02, 0.9, 0.03, w * 0.24, 1.15, d / 2 + 0.02, brassMat);
      break;
    }

    case 'wardrobe-glass': {
      addBox(group, w, h, d - 0.04, 0, h / 2, -0.02, cabMat);
      // Interior warm LED strips + shelves visible behind glass
      for (let i = 0; i < 4; i++) {
        const sx = -w / 2 + (w / 4) * (i + 0.5);
        addBox(group, 0.02, h - 0.16, 0.02, sx - 0.22, h / 2, d / 2 - 0.18, ledMat, false, false);
        addBox(group, w / 4 - 0.06, 0.025, d - 0.12, sx, 0.8 + (i % 2) * 0.35, -0.02, woodMat);
        // Smoked glass doors with bronze frames
        addBox(group, w / 4 - 0.02, h - 0.08, 0.025, sx, h / 2, d / 2 - 0.015, glassMat, false, false);
        addBox(group, 0.02, 0.26, 0.03, sx + 0.22, 1.1, d / 2 + 0.01, brassMat);
      }
      break;
    }

    case 'sofa-l': {
      const seatD = 0.92;
      // Walnut plinth base
      addBox(group, w - 0.08, 0.08, seatD - 0.08, 0, 0.04, -d / 2 + seatD / 2, woodMat);
      addBox(group, 1.02, 0.08, d - 0.08, -w / 2 + 0.52, 0.04, 0, woodMat);
      // Main seat & chaise cushions
      addBox(group, w, 0.34, seatD, 0, 0.25, -d / 2 + seatD / 2, fabricMat);
      addBox(group, 1.06, 0.34, d - seatD, -w / 2 + 0.53, 0.25, d / 2 - (d - seatD) / 2, fabricMat);
      // Backrest & side armrests
      addBox(group, w, 0.42, 0.22, 0, 0.6, -d / 2 + 0.11, fabricMat);
      addBox(group, 0.2, 0.36, seatD, w / 2 - 0.1, 0.48, -d / 2 + seatD / 2, fabricMat);
      addBox(group, 0.2, 0.36, d, -w / 2 + 0.1, 0.48, 0, fabricMat);
      // Accent throw pillows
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
      // Decorative tray + vase
      addCyl(group, 0.16, 0.16, 0.02, 16, -0.2, 0.39, 0, brassMat);
      addCyl(group, 0.05, 0.07, 0.18, 12, 0.18, 0.47, 0.05, cabMat);
      break;
    }

    case 'tv-unit': {
      // Back fluted accent wall panel
      addBox(group, w, h, 0.04, 0, h / 2, -d / 2 + 0.02, woodMat);
      for (let x = -w / 2 + 0.1; x < w / 2 - 0.08; x += 0.12) {
        addBox(group, 0.03, h - 0.06, 0.02, x, h / 2, -d / 2 + 0.05, woodMat);
      }
      // Low console
      addBox(group, w, 0.4, d - 0.05, 0, 0.24, 0.02, cabMat);
      addBox(group, w, 0.03, d - 0.04, 0, 0.455, 0.02, counterMat);
      // LED backlight + wide 65" TV screen
      addBox(group, 1.56, 0.88, 0.03, 0, 1.16, -d / 2 + 0.09, ledMat, false, false);
      addBox(group, 1.5, 0.84, 0.04, 0, 1.16, -d / 2 + 0.11, screenMat);
      break;
    }

    case 'dining-table-6':
    case 'dining-table-4': {
      const tableW = w - 0.2;
      const tableD = d - 0.38;
      // Sculptural pedestal legs + marble/ceramic tabletop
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
      // Headboard + base
      addBox(group, w + 0.12, h, 0.14, 0, h / 2, -d / 2 + 0.07, fabricMat);
      addBox(group, w, 0.3, d - 0.12, 0, 0.15, 0.06, woodMat);
      // Crisp mattress + blanket throw
      const crispMat = makeMat('#ebe6dd', 0.9, 0.0);
      addBox(group, w - 0.08, 0.24, d - 0.18, 0, 0.42, 0.06, crispMat);
      addBox(group, w - 0.04, 0.08, d * 0.56, 0, 0.53, d * 0.16, darkFabricMat);
      // 2 Pillows
      addBox(group, w * 0.38, 0.12, 0.42, -w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      addBox(group, w * 0.38, 0.12, 0.42, w * 0.24, 0.58, -d / 2 + 0.38, crispMat);
      break;
    }

    case 'nightstand': {
      addBox(group, w, 0.44, d, 0, 0.26, 0, woodMat);
      addBox(group, w + 0.02, 0.03, d + 0.02, 0, 0.495, 0, counterMat);
      addBox(group, w * 0.45, 0.015, 0.02, 0, 0.36, d / 2 + 0.01, brassMat);
      // Warm bedside lamp
      addCyl(group, 0.06, 0.08, 0.14, 12, 0, 0.58, 0, brassMat);
      addCyl(group, 0.1, 0.14, 0.16, 14, 0, 0.72, 0, ledMat, false);
      break;
    }

    case 'console-vanity': {
      addBox(group, 0.04, 0.74, d - 0.06, -w / 2 + 0.06, 0.37, 0, brassMat);
      addBox(group, 0.04, 0.74, d - 0.06, w / 2 - 0.06, 0.37, 0, brassMat);
      addBox(group, w, 0.18, d, 0, 0.68, 0, woodMat);
      addBox(group, w + 0.02, 0.03, d + 0.02, 0, 0.785, 0, counterMat);
      // Backlit architectural round mirror
      const mirrorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 28), brassMat);
      mirrorRing.rotation.x = Math.PI / 2;
      mirrorRing.position.set(0, 1.24, -d / 2 + 0.04);
      group.add(mirrorRing);
      const mirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.035, 28), steelMat);
      mirrorGlass.rotation.x = Math.PI / 2;
      mirrorGlass.position.set(0, 1.24, -d / 2 + 0.045);
      group.add(mirrorGlass);
      break;
    }

    case 'rug': {
      const rugMat = makeMat(theme.trimColor === '#c5a880' ? '#4e4840' : '#cfc7b8', 0.96, 0.0);
      addBox(group, w, 0.016, d, 0, 0.008, 0, rugMat, false, true);
      const borderMat = makeMat(theme.trimColor, 0.9, 0.1);
      addBox(group, w - 0.14, 0.018, 0.06, 0, 0.009, -d / 2 + 0.1, borderMat, false, true);
      addBox(group, w - 0.14, 0.018, 0.06, 0, 0.009, d / 2 - 0.1, borderMat, false, true);
      break;
    }

    case 'floor-lamp': {
      addCyl(group, 0.16, 0.18, 0.04, 18, 0, 0.02, 0, counterMat);
      addCyl(group, 0.018, 0.022, 1.5, 10, 0, 0.77, 0, brassMat);
      addCyl(group, 0.18, 0.24, 0.28, 20, 0, 1.58, 0, ledMat, false);
      const bulbLight = new THREE.PointLight('#ffd699', 0.75, 4.5, 1.8);
      bulbLight.position.set(0, 1.52, 0);
      group.add(bulbLight);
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
    this.roomDims = clampDimensions({ width: 5.8, depth: 4.6, height: 2.9 });
    this.theme = ROOM_THEMES[0];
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
    this.wallRefs = {};
    this.meshMap = new Map();
    this.selectionOutline = null;

    this.raycaster = new THREE.Raycaster();
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.pointer = new THREE.Vector2();
    this.draggingItem = null;
    this.dragOffset = new THREE.Vector3();
    this.animationFrameId = null;
    this.cameraTween = null;
    this.isDisposed = false;
  }

  init() {
    if (!this.container) return false;
    const width = this.container.clientWidth || 720;
    const height = this.container.clientHeight || 520;

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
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
    this.scene.fog = new THREE.Fog('#0c0e13', 14, 30);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
    this.camera.position.set(6.2, 5.4, 6.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 1.4;
    this.controls.maxDistance = 18;
    this.controls.target.set(0, 0.8, 0);

    this.setupLighting();
    this.scene.add(this.roomGroup);
    this.scene.add(this.furnitureGroup);
    this.rebuildRoomShell();
    this.bindEvents();
    this.animate();
    return true;
  }

  setupLighting() {
    const hemi = new THREE.HemisphereLight('#fff6ea', '#2b2d35', 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff1dc', 1.45);
    sun.position.set(6, 10, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 28;
    const d = 8;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight('#c5a880', 0.45);
    fill.position.set(-5, 4, -6);
    this.scene.add(fill);

    this.interiorLight = new THREE.PointLight('#ffe8c4', 1.1, 16, 1.4);
    this.interiorLight.position.set(0, 2.5, 0);
    this.scene.add(this.interiorLight);
  }

  rebuildRoomShell() {
    while (this.roomGroup.children.length > 0) {
      this.roomGroup.remove(this.roomGroup.children[0]);
    }

    const { width: w, depth: d, height: h } = this.roomDims;
    const t = this.theme;
    if (this.interiorLight) {
      this.interiorLight.position.set(0, Math.max(2.1, h - 0.25), 0);
    }

    // Floor with procedural wood parquet
    const floorTex = createWoodFloorTexture(t.floorColor, t.floorSecondary);
    floorTex.repeat.set(Math.max(1, Math.round(w / 1.8)), Math.max(1, Math.round(d / 1.8)));
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.58,
      metalness: 0.06
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), floorMat);
    floor.position.set(0, -0.04, 0);
    floor.receiveShadow = true;
    this.roomGroup.add(floor);

    // Subtle champagne architectural meter grid on floor
    const grid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d) / 0.5), 0xc5a880, 0x3b352c);
    grid.position.y = 0.003;
    grid.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    grid.material.opacity = 0.22;
    grid.material.transparent = true;
    this.roomGroup.add(grid);

    // Walls (4 separate groups for camera-facing cutaway visibility)
    const wallMat = makeMat(t.wallColor, 0.85, 0.02);
    const trimMat = makeMat(t.trimColor, 0.4, 0.45);
    const wallThick = 0.1;

    const makeWall = (ww, wh, wd, x, y, z) => {
      const wg = new THREE.Group();
      addBox(wg, ww, wh, wd, x, y, z, wallMat, true, true);
      // Baseboard trim
      addBox(wg, ww, 0.1, wd + 0.02, x, 0.05, z, trimMat, false, true);
      return wg;
    };

    const north = makeWall(w + wallThick * 2, h, wallThick, 0, h / 2, -d / 2 - wallThick / 2);
    const south = makeWall(w + wallThick * 2, h, wallThick, 0, h / 2, d / 2 + wallThick / 2);
    const west = makeWall(wallThick, h, d, -w / 2 - wallThick / 2, h / 2, 0);
    const east = makeWall(wallThick, h, d, w / 2 + wallThick / 2, h / 2, 0);

    // Architectural panoramic window frame on West wall
    const winMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9ec4db'),
      emissive: new THREE.Color('#273847'),
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.65
    });
    const winLen = Math.min(d * 0.5, 2.2);
    addBox(west, wallThick + 0.03, h * 0.56, winLen, -w / 2 - wallThick / 2, h * 0.54, 0, trimMat, false, false);
    addBox(west, wallThick + 0.04, h * 0.52, winLen - 0.08, -w / 2 - wallThick / 2, h * 0.54, 0, winMat, false, false);

    this.wallRefs = { north, south, west, east };
    this.roomGroup.add(north, south, west, east);
  }

  syncState({ roomDims, themeId, items, selectedInstanceId, gridSnap }) {
    let shellChanged = false;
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
      this.rebuildFurniture(shellChanged);
    }

    if (selectedInstanceId !== undefined) {
      this.selectedInstanceId = selectedInstanceId;
      this.updateSelectionOutline();
    }
  }

  rebuildFurniture(forceAll = false) {
    const activeIds = new Set(this.items.map(i => i.instanceId));

    // Remove stale meshes
    for (const [id, mesh] of this.meshMap.entries()) {
      if (forceAll || !activeIds.has(id)) {
        this.furnitureGroup.remove(mesh);
        this.meshMap.delete(id);
      }
    }

    for (const item of this.items) {
      let group = this.meshMap.get(item.instanceId);
      if (!group) {
        const cat = getCatalogItemById(item.catalogId);
        if (!cat) continue;
        group = buildFurnitureGroup(cat, this.theme);
        group.userData.instanceId = item.instanceId;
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

    const colliding = checkCollision(item, this.items, item.instanceId);
    const color = colliding ? 0xe05d5d : 0xc5a880;

    const box = new THREE.BoxHelper(mesh, color);
    this.selectionOutline = box;
    this.scene.add(box);
  }

  setCameraPreset(mode) {
    this.cameraMode = mode;
    const { width: w, depth: d, height: h } = this.roomDims;
    const maxDim = Math.max(w, d);

    if (mode === 'inside') {
      // Eye-level inside the room near front-right corner looking diagonally across the interior
      this.cameraTween = {
        pos: new THREE.Vector3(w * 0.36, Math.min(1.62, h * 0.58), d * 0.38),
        target: new THREE.Vector3(-w * 0.14, 0.95, -d * 0.18),
        progress: 0
      };
    } else if (mode === 'top') {
      this.cameraTween = {
        pos: new THREE.Vector3(0, maxDim * 1.45 + 1.5, 0.01),
        target: new THREE.Vector3(0, 0, 0),
        progress: 0
      };
    } else if (mode === 'isometric') {
      this.cameraTween = {
        pos: new THREE.Vector3(maxDim * 1.05, maxDim * 0.9, maxDim * 1.05),
        target: new THREE.Vector3(0, 0.6, 0),
        progress: 0
      };
    } else {
      // Default comfortable 3D orbit
      this.cameraTween = {
        pos: new THREE.Vector3(maxDim * 0.95, maxDim * 0.72, maxDim * 1.1),
        target: new THREE.Vector3(0, 0.7, 0),
        progress: 0
      };
    }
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
        if (item && floorPt) {
          this.draggingItem = { ...item };
          this.dragOffset.set(item.x - floorPt.x, 0, item.z - floorPt.z);
          this.controls.enabled = false;
          dom.style.cursor = 'grabbing';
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
      const h = this.container.clientHeight || 520;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Drag & drop from catalog directly onto 3D viewport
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

    // Dynamic cutaway: hide walls that sit directly between the camera and the interior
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
