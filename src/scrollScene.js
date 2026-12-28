/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const range = (value, from, to) => clamp((value - from) / (to - from));
export const mix = (from, to, amount) => from + (to - from) * amount;
export const ease = (value) => value * value * (3 - 2 * value);

export function sceneProgress(top, height, viewport) {
  return clamp(-top / Math.max(1, height - viewport));
}

export function stageBlend(progress, count, hold = 0.42) {
  const position = clamp(progress) * (count - 1);
  const index = Math.min(count - 2, Math.floor(position));
  return { index, blend: ease(range(position - index, hold / 2, 1 - hold / 2)) };
}

export function copyOpacity(position, index) {
  return clamp(1 - (Math.abs(position - index) - 0.22) / 0.2);
}

export function runScene(section, draw, { continuous = false } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let frame = 0;
  let visible = false;
  let last = 0;
  let drawn = 0;

  function tick(now) {
    frame = 0;
    const box = section.getBoundingClientRect();
    const target = sceneProgress(box.top, box.height, innerHeight);
    const delta = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (current < 0 || reduced.matches) current = target;
    else current += (target - current) * (1 - Math.exp(-delta * 9));
    const settled = Math.abs(target - current) < 0.0002;
    if (settled) current = target;
    if (!settled || !continuous || now - drawn > 30) {
      drawn = now;
      draw(current, { now, reduced: reduced.matches });
    }
    if (visible && !document.hidden && (!settled || (continuous && !reduced.matches))) wake();
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(section);
  addEventListener('scroll', () => visible && wake(), { passive: true });
  addEventListener('resize', wake);
  document.addEventListener('visibilitychange', wake);
  wake();
  return { wake };
}

export function drawCopy(elements, position) {
  elements.forEach((element, index) => {
    const opacity = copyOpacity(position, index);
    element.style.opacity = opacity;
    element.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    element.style.transform = `translateY(${(index - position) * 60}px)`;
  });
}
