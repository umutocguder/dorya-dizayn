/* Created by 11Hopem */
import { PROJECTS, PRODUCT_COLLECTIONS } from '/src/doryaData.js?v=4.2.0';
import { fetchSiteConfig, mergeCmsProjects, mergeCmsCollections, escapeHtml, sanitizePublicUrl } from '/src/siteCms.js?v=4.2.0';
import { runScene, stageBlend, drawCopy, mix } from '/src/scrollScene.js?v=4.2.0';

const section = document.getElementById('scene');
const roomsHost = document.getElementById('rooms');
const titlesHost = document.getElementById('titles');
const pylon = document.getElementById('pylon');
const absolute = (url) => sanitizePublicUrl(/^(https?:|\/)/.test(url) ? url : `/${url}`);

const config = await fetchSiteConfig();
if (config) {
  mergeCmsProjects(PROJECTS, config.projects);
  mergeCmsCollections(PRODUCT_COLLECTIONS, config.collections);
}

const projects = PROJECTS.filter(p => p.coverImage).slice(0, 4).map(p => ({
  title: p.title,
  text: [p.location, p.year].filter(Boolean).join(', '),
  image: absolute(p.coverImage),
  href: '/projeler/',
  action: 'Projeleri gezin'
}));
const collections = PRODUCT_COLLECTIONS.filter(c => c.image).slice(0, 3).map(c => ({
  title: c.brand,
  text: c.tagline,
  image: absolute(c.image),
  href: `/koleksiyonlar/?brand=${encodeURIComponent(c.id)}`,
  action: 'Ürünleri görün'
}));
const rooms = [
  { title: 'Bu kapıdan girin.', text: 'Kaydırın, her kapı başka bir mekâna açılsın.', image: innerWidth < 720 ? '/assets/images/hero-showcase-m.webp' : '/assets/images/hero-showcase.webp' },
  ...projects.flatMap((project, i) => (collections[i] ? [project, collections[i]] : [project]))
];

section.style.setProperty('--length', `${rooms.length * 125}svh`);
roomsHost.innerHTML = rooms.map(room => `<div class="k-room"><img data-src="${escapeHtml(room.image)}" alt="${escapeHtml(room.title)}" width="1600" height="1000" decoding="async"></div>`).join('');
titlesHost.innerHTML = rooms.map((room, i) => {
  const tag = i ? 'h2' : 'h1';
  return `<div class="k-copy"><${tag}>${escapeHtml(room.title)}</${tag}><p>${escapeHtml(room.text)}</p>${room.href ? `<a href="${escapeHtml(room.href)}">${room.action}</a>` : ''}</div>`;
}).join('');

const roomEls = [...roomsHost.children];
const images = roomEls.map(room => room.firstElementChild);
const titles = [...titlesHost.children];
let scene = null;
images.forEach(image => image.addEventListener('load', () => image.decode().catch(() => {}).then(() => scene?.wake())));

function doorShape(width, height) {
  const doorHeight = Math.min(height * 0.52, width * 0.86);
  const doorWidth = doorHeight * 0.62;
  const narrow = width < 720;
  const left = narrow ? (width - doorWidth) / 2 + 14 : width * 0.94 - doorWidth;
  const top = narrow ? height * 0.13 : (height - doorHeight) / 2;
  return { left, top, width: doorWidth, height: doorHeight };
}

scene = runScene(section, (progress, { reduced }) => {
  const width = innerWidth;
  const height = section.firstElementChild.clientHeight;
  const { index, blend } = stageBlend(progress, rooms.length, 0.36);
  const open = reduced ? Math.round(blend) : blend;
  const finished = index === rooms.length - 2 && open === 1;
  const door = doorShape(width, height);
  const next = index + 1;

  roomEls.forEach((room, i) => {
    if (i <= next + 1 && !images[i].src) images[i].src = images[i].dataset.src;
    const shown = images[i].naturalWidth > 0 && ((i === index && open < 1) || i === next);
    room.style.visibility = shown ? 'visible' : 'hidden';
    if (!shown) return;
    if (i === index) {
      room.style.clipPath = 'none';
      images[i].style.transform = `scale(${mix(1, 1.35, open)})`;
      return;
    }
    const left = mix(door.left, 0, open);
    const top = mix(door.top, 0, open);
    const right = mix(width - door.left - door.width, 0, open);
    const bottom = mix(door.top + door.height, height, open);
    const radius = mix(door.height / 2, 0, Math.max(0, open * 1.6 - 0.6));
    room.style.clipPath = `inset(${top}px ${right}px ${height - bottom}px ${left}px round 0 ${radius}px ${radius}px 0)`;
    const shift = (1 - open) * (door.left + door.width / 2 - width / 2);
    const lift = (1 - open) * (door.top + door.height / 2 - height / 2);
    const fit = Math.max(door.width / width, door.height / height) * 1.25;
    images[i].style.transform = `translate(${shift}px, ${lift}px) scale(${mix(Math.max(fit, 0.5), 1, open)})`;
  });

  const barWidth = door.width * 0.17;
  const grow = 1 + open * 1.2;
  pylon.style.transform = `translate(${mix(door.left - barWidth * 1.55, -barWidth * 3, open)}px, ${mix(door.top, -height * 0.1, open)}px) scale(${barWidth * grow}, ${mix(door.height, height * 1.2, open)})`;
  pylon.style.visibility = finished ? 'hidden' : 'visible';
  drawCopy(titles, index + open);
});
