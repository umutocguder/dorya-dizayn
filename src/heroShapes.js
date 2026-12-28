/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const box = (x, y, z, w, h, d) => ({ x, y, z, w, h, d, area: 2 * (w * h + h * d + w * d) + 0.6 * (w + h + d) });

function sampleBoxes(boxes, count, random, edgeShare = 0.55) {
  const total = boxes.reduce((sum, b) => sum + b.area, 0);
  const out = new Float32Array(count * 3);
  let cursor = 0;
  boxes.forEach((b, i) => {
    const quota = i === boxes.length - 1 ? count - cursor : Math.min(count - cursor, Math.round((b.area / total) * count));
    for (let n = 0; n < quota; n += 1, cursor += 1) {
      const p = [random(), random(), random()];
      const face = Math.floor(random() * 3);
      p[face] = random() < 0.5 ? 0 : 1;
      if (random() < edgeShare) {
        const other = (face + 1 + Math.floor(random() * 2)) % 3;
        p[other] = random() < 0.5 ? 0 : 1;
      }
      out[cursor * 3] = b.x + (p[0] - 0.5) * b.w;
      out[cursor * 3 + 1] = b.y + p[1] * b.h;
      out[cursor * 3 + 2] = b.z + (p[2] - 0.5) * b.d;
    }
  });
  return out;
}

export function logoShape(count, random) {
  const out = new Float32Array(count * 3);
  let i = 0;
  while (i < count) {
    const x = 116 + random() * 288;
    const y = 104 + random() * 304;
    const pylon = x <= 162;
    const dx = x - 252;
    const dy = y - 256;
    const outer = x >= 192 && (x <= 252 || dx * dx + dy * dy <= 152 * 152);
    const inner = y > 162 && y < 350 && (x < 248 || (x - 248) ** 2 + dy * dy < 94 * 94);
    if (!pylon && (!outer || inner)) continue;
    out[i * 3] = (x - 260) / 118;
    out[i * 3 + 1] = (256 - y) / 118;
    out[i * 3 + 2] = (random() - 0.5) * 0.5;
    i += 1;
  }
  return out;
}

export function planShape(count, random) {
  const t = 0.07;
  const h = 0.16;
  const walls = [
    box(0, 0, -1.7, 5, h, t), box(-1.5, 0, 1.7, 2, h, t), box(1.7, 0, 1.7, 1.6, h, t),
    box(-2.5, 0, 0, t, h, 3.4), box(2.5, 0, -0.9, t, h, 1.6), box(2.5, 0, 1.2, t, h, 1),
    box(-0.6, 0, -1.05, t, h, 1.3), box(-1.9, 0, -0.1, 1.2, h, t), box(0.9, 0, -0.35, 1.6, h, t),
    box(0.9, 0, -1.4, t, h, 0.6), box(-0.6, 0, 1.2, t, h, 1),
    box(1.5, 0, 0.75, 1.1, 0.08, 0.5), box(-1.6, 0, 0.8, 1, 0.08, 0.5), box(-1.6, 0, -1, 0.9, 0.08, 0.8), box(1.7, 0, -1.1, 0.8, 0.08, 0.7)
  ];
  return sampleBoxes(walls, count, random, 0.7);
}

export function villaShape(count, random) {
  const parts = [
    box(0, -1.25, 0, 6, 0.05, 4), box(-0.4, -1.2, 0, 3.8, 1.15, 2.2), box(0.5, -0.05, -0.05, 4.4, 0.1, 2.7),
    box(0.8, 0.05, -0.1, 3, 1, 2), box(0.7, 1.05, -0.1, 3.8, 0.1, 2.6), box(-2, -1.2, -0.2, 0.35, 2.8, 0.6),
    box(2.5, -1.2, 1.1, 0.08, 1.15, 0.08), box(2.5, -1.2, -1.1, 0.08, 1.15, 0.08), box(-1.6, -1.2, 1.72, 2.2, 0.06, 0.8)
  ];
  for (let i = 0; i < 6; i += 1) parts.push(box(-2 + i * 0.62, -1.2, 1.1, 0.04, 1.1, 0.04));
  for (let i = 0; i < 5; i += 1) parts.push(box(-0.5 + i * 0.62, 0.05, 0.9, 0.04, 1, 0.04));
  return sampleBoxes(parts, count, random, 0.62);
}

function ring(x, y, z, radius, thickness, height) {
  return Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    return box(x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius, thickness, height, thickness);
  });
}

export function kitchenShape(count, random) {
  const parts = [
    box(-0.3, -1.2, 0.3, 2.7, 0.36, 0.95), box(-0.3, -0.8, 0.3, 2.7, 0.36, 0.95), box(-0.3, -0.42, 0.3, 2.85, 0.06, 1.08),
    box(1.5, -1.2, 1.5, 0.06, 0.7, 0.06), ...ring(1.5, -0.5, 1.5, 0.48, 0.12, 0.04),
    ...ring(0.6, 0.75, 0.4, 0.2, 0.05, 0.05), ...ring(0.6, 0.6, 0.4, 0.12, 0.04, 0.04), ...ring(0.6, 0.9, 0.4, 0.12, 0.04, 0.04),
    box(0.6, 0.95, 0.4, 0.02, 0.55, 0.02)
  ];
  for (const x of [-2.75, -0.95, 0.85]) {
    for (let shelf = 0; shelf < 6; shelf += 1) parts.push(box(x, -1.2 + shelf * 0.4, -1.7, 0.3, 0.4, 0.5));
  }
  for (const x of [-2.2, -1.5, -0.4, 0.3]) parts.push(box(x, -1.2, -1.7, 0.7, 2.4, 0.5));
  for (let i = 0; i < 4; i += 1) {
    parts.push(box(2.4, -1.2, -1.2 + i * 0.75, 0.6, 0.85, 0.73), box(2.5, 0.3, -1.2 + i * 0.75, 0.4, 0.6, 0.73));
  }
  return sampleBoxes(parts, count, random, 0.66);
}
