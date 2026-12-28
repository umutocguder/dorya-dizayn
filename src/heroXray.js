/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const SKETCH_URL = '/assets/images/hero-sketch-m.webp';

export function initHeroXray() {
  const frame = document.querySelector('.hero-image-frame');
  if (!frame) return;

  const sketch = new Image();
  sketch.className = 'hero-xray';
  sketch.alt = '';
  sketch.width = 960;
  sketch.height = 600;
  sketch.setAttribute('aria-hidden', 'true');
  sketch.src = SKETCH_URL;
  sketch.decode().then(() => {
    if (frame.classList.contains('is-custom-image')) return;
    frame.append(sketch);
  }).catch(() => {});

  let pending = 0;
  frame.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    frame.classList.add('is-inspecting');
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      const box = frame.getBoundingClientRect();
      sketch.style.setProperty('--x', `${event.clientX - box.left}px`);
      sketch.style.setProperty('--y', `${event.clientY - box.top}px`);
    });
  });
  frame.addEventListener('pointerleave', () => frame.classList.remove('is-inspecting'));
}
