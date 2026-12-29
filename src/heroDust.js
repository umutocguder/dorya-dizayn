/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { runScene, stageBlend, drawCopy, mix, range } from '/src/scrollScene.js';
import { seededRandom, logoShape, planShape, villaShape, kitchenShape } from '/src/heroShapes.js';

const section = document.getElementById('heroDust');
const canvas = document.getElementById('heroDustCanvas');
const photo = document.getElementById('heroShowcaseImage');
const copy = [...section.querySelectorAll('[data-copy]')];
const small = innerWidth < 720;
const COLUMNS = small ? 168 : 256;
const ROWS = small ? 105 : 160;
const COUNT = COLUMNS * ROWS;
const VIEWS = [
  { turn: -0.35, tilt: 0.08, size: 0.88, shift: 0.44, lift: 0.46 },
  { turn: 0.55, tilt: 0.98, size: 0.84, shift: 0.28, lift: 0.24 },
  { turn: -0.62, tilt: 0.24, size: 0.8, shift: 0.28, lift: 0.24 },
  { turn: 0.42, tilt: 0.2, size: 0.84, shift: 0.25, lift: 0.24 },
  { turn: 0, tilt: 0, size: 1, shift: 0, lift: 0 }
];

const VERTEX = `
attribute vec3 from, to, tint;
attribute vec2 cell;
attribute float seed;
uniform float blend, time, picture, unit, cellSize, drift;
uniform vec2 resolution, cover, offset;
uniform vec3 view;
varying vec3 color;
varying float alpha;
void main() {
  float local = clamp(blend * 1.55 - seed * .55, 0., 1.);
  local = local * local * (3. - 2. * local);
  vec3 p = mix(from, to, local);
  float flight = sin(local * 3.14159);
  float angle = seed * 40. + local * 3.;
  p += vec3(cos(angle), sin(angle * 1.3), sin(angle)) * flight * (.25 + seed * .75);
  p += vec3(sin(time + seed * 60.), cos(time * .8 + seed * 90.), 0.) * .012 * drift;
  float cy = cos(view.x), sy = sin(view.x), cx = cos(view.y), sx = sin(view.y);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  float depth = 7. / (7. - p.z);
  vec2 object = p.xy * unit * view.z * depth / resolution * 2. + offset;
  float settle = picture * clamp(blend * 1.55 - seed * .55, 0., 1.);
  settle = settle * settle * (3. - 2. * settle);
  vec2 lift = vec2(cos(angle), sin(angle)) * sin(settle * 3.14159) * .18;
  gl_Position = vec4(mix(object, cell * cover, settle) + lift, 0., 1.);
  gl_PointSize = mix(max(1.4, unit * .0135 * depth * (.7 + seed * .6)), cellSize, settle);
  color = mix(mix(vec3(.55, .42, .27), vec3(.96, .89, .76), clamp(depth * 1.6 - 1.15 + seed * .25, 0., 1.)), tint, settle);
  alpha = mix(.82, 1., settle);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 color;
varying float alpha;
void main() { gl_FragColor = vec4(color * alpha, alpha); }`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

async function readTints(order) {
  await photo.decode();
  const surface = document.createElement('canvas');
  surface.width = COLUMNS;
  surface.height = ROWS;
  const context = surface.getContext('2d', { willReadFrequently: true });
  context.drawImage(photo, 0, 0, COLUMNS, ROWS);
  const pixels = context.getImageData(0, 0, COLUMNS, ROWS).data;
  const tints = new Float32Array(COUNT * 3);
  order.forEach((source, i) => {
    for (let c = 0; c < 3; c += 1) tints[i * 3 + c] = pixels[source * 4 + c] / 255;
  });
  return tints;
}

function createRenderer() {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const random = seededRandom(11);
  const buffer = (data) => {
    const handle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, handle);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return handle;
  };
  const bind = (name, handle, size) => {
    const location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, handle);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };
  const uniforms = new Proxy({}, {
    get(cache, name) {
      cache[name] ??= gl.getUniformLocation(program, name);
      return cache[name];
    }
  });

  const builders = [logoShape, planShape, villaShape, kitchenShape];
  const shapes = [];
  const shapeAt = (index) => {
    const slot = Math.min(index, builders.length - 1);
    shapes[slot] ??= buffer(builders[slot](COUNT, random));
    return shapes[slot];
  };
  const whenIdle = window.requestIdleCallback || ((task) => setTimeout(task, 200));
  const prepare = (index) => whenIdle(() => {
    shapeAt(index);
    if (index < builders.length - 1) prepare(index + 1);
  });
  prepare(1);
  const order = Array.from({ length: COUNT }, (_, i) => i);
  for (let i = COUNT - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const cells = new Float32Array(COUNT * 2);
  order.forEach((source, i) => {
    cells[i * 2] = ((source % COLUMNS) + 0.5) / COLUMNS * 2 - 1;
    cells[i * 2 + 1] = 1 - (Math.floor(source / COLUMNS) + 0.5) / ROWS * 2;
  });
  bind('cell', buffer(cells), 2);
  bind('seed', buffer(Float32Array.from({ length: COUNT }, random)), 1);
  bind('tint', buffer(new Float32Array(COUNT * 3).fill(0.6)), 3);
  const updateTints = () => readTints(order).then(tints => bind('tint', buffer(tints), 3)).catch(() => {});
  updateTints();
  photo.addEventListener('load', updateTints);

  return (index, blend, now, reduced) => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const last = index === VIEWS.length - 2;
    const photoWidth = photo.naturalWidth || 1600;
    const photoHeight = photo.naturalHeight || 1000;
    const cover = Math.max(width / photoWidth, height / photoHeight);
    const a = VIEWS[index];
    const b = VIEWS[last ? index : index + 1];
    const sway = reduced ? 0 : Math.sin(now / 4200) * 0.09;
    const portrait = height > width;

    bind('from', shapeAt(index), 3);
    bind('to', shapeAt(index + 1), 3);
    gl.uniform1f(uniforms.blend, blend);
    gl.uniform1f(uniforms.time, now / 1000);
    gl.uniform1f(uniforms.drift, reduced ? 0 : 1);
    gl.uniform1f(uniforms.picture, last ? 1 : 0);
    gl.uniform1f(uniforms.unit, portrait ? width / 6.6 : Math.min(width / 8.4, height / 5.2));
    gl.uniform1f(uniforms.cellSize, Math.max((photoWidth * cover) / COLUMNS, (photoHeight * cover) / ROWS) + 1);
    gl.uniform2f(uniforms.resolution, width, height);
    gl.uniform2f(uniforms.cover, (photoWidth * cover) / width, (photoHeight * cover) / height);
    gl.uniform2f(uniforms.offset, portrait ? 0 : mix(a.shift, b.shift, blend), portrait ? mix(a.lift, b.lift, blend) : 0.1);
    gl.uniform3f(uniforms.view, mix(a.turn, b.turn, blend) + sway, mix(a.tilt, b.tilt, blend), mix(a.size, b.size, blend));
    gl.drawArrays(gl.POINTS, 0, COUNT);
  };
}

let render = null;
try {
  render = createRenderer();
} catch (error) {
  console.warn('Particle scene unavailable', error);
}
canvas.addEventListener('webglcontextlost', () => {
  render = null;
  canvas.style.opacity = 0;
});
runScene(section, (progress, { now, reduced }) => {
  const { index, blend } = stageBlend(progress, VIEWS.length, 0.36);
  const amount = reduced ? Math.round(blend) : blend;
  const reveal = index === VIEWS.length - 2 ? range(amount, 0.86, 1) : 0;
  photo.style.opacity = render ? reveal : 1;
  canvas.style.opacity = render ? 1 - range(reveal, 0.5, 1) : 0;
  if (render && reveal < 1) render(index, amount, now, reduced);
  drawCopy(copy, index + amount);
}, { continuous: true });
