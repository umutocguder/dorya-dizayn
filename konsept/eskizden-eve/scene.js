/* Created by 11Hopem */
import { runScene, stageBlend, drawCopy, mix } from '/src/scrollScene.js?v=4.2.0';

const FIRE = { x: 0.515, y: 0.6 };
const section = document.getElementById('scene');
const frame = section.querySelector('.k-frame');
const scan = section.querySelector('.k-scan');
const copy = [...section.querySelectorAll('[data-copy]')];
const [, clay, real, night] = ['sketch', 'clay', 'real', 'night'].map(name => section.querySelector(`[data-layer="${name}"]`));
[clay, real, night].forEach(image => image.decode().catch(() => {}));

function firePoint(width, height) {
  const scale = Math.max(width / 1600, height / 1000);
  return {
    x: width / 2 + (FIRE.x - 0.5) * 1600 * scale,
    y: height / 2 + (FIRE.y - 0.5) * 1000 * scale
  };
}

runScene(section, (progress, { reduced }) => {
  const { index, blend } = stageBlend(progress, 4);
  const position = index + blend;
  const width = innerWidth;
  const height = section.firstElementChild.clientHeight;
  const amount = (stage) => {
    const value = Math.min(1, Math.max(0, position - stage));
    return reduced ? Math.round(value) : value;
  };

  const volume = amount(0);
  const material = amount(1);
  const evening = amount(2);
  const fire = firePoint(width, height);
  const radius = Math.hypot(Math.max(fire.x, width - fire.x), Math.max(fire.y, height - fire.y));

  clay.style.clipPath = `inset(0 ${(1 - volume) * 100}% 0 0)`;
  real.style.clipPath = `circle(${material * radius}px at ${fire.x}px ${fire.y}px)`;
  night.style.clipPath = `inset(0 0 ${(1 - evening) * 100}% 0)`;
  clay.style.visibility = volume > 0 && material < 1 ? 'visible' : 'hidden';
  real.style.visibility = material > 0 && evening < 1 ? 'visible' : 'hidden';
  night.style.visibility = evening > 0 ? 'visible' : 'hidden';

  scan.style.opacity = volume > 0 && volume < 1 ? 1 : 0;
  scan.style.transform = `translateX(${volume * width}px)`;
  frame.style.transform = reduced ? '' : `scale(${mix(1.1, 1, progress)})`;
  drawCopy(copy, position);
});
