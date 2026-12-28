/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { STUDIO_METRICS } from './portfolioData.js';
import { setRuntimeTextOverrides, applyTranslations, getLanguage } from './i18n.js';

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizePublicUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (
    s.startsWith('#') ||
    (s.startsWith('/') && !s.startsWith('//')) ||
    /^tel:/i.test(s) ||
    /^mailto:/i.test(s) ||
    /^https?:\/\//i.test(s)
  ) {
    return s;
  }
  return '';
}

export function normalizeProduct(model) {
  if (typeof model === 'string') return { name: model, image: '', note: '' };
  return {
    name: String(model?.name || ''),
    image: String(model?.image || ''),
    note: String(model?.note || '')
  };
}

export function thumbnailUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  const local = url.match(/^\/?assets\/images\/(projeler|urunler)\/(.+)\.webp$/);
  if (local) return `/assets/images/thumbs/${local[1]}/${local[2].replace(/\//g, '-')}.webp`;
  if (/^\/api\/media\/.+\.webp$/.test(url) && !/-t\.webp$/.test(url)) return url.replace(/\.webp$/, '-t.webp');
  return url;
}

function pickBiText(val, lang) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (lang === 'en') return String(val.en || val.tr || '');
  return String(val.tr || val.en || '');
}

function createCustomSectionElement(sec) {
  const el = document.createElement('section');
  el.id = sec.id;
  el.className = 'section-block cms-custom-section';
  el.setAttribute('data-cms-custom', '1');
  if (sec.surface === 'elevated') {
    el.style.background = 'var(--bg-surface)';
  }

  const lang = getLanguage();
  const eyebrow = pickBiText(sec.eyebrow, lang);
  const title = pickBiText(sec.title, lang);
  const subtitle = pickBiText(sec.subtitle, lang);
  const body = pickBiText(sec.body, lang);
  const ctaLabel = pickBiText(sec.ctaLabel, lang);
  const ctaHref = sanitizePublicUrl(sec.ctaUrl);
  const mediaSrc = sanitizePublicUrl(sec.img);

  const paragraphs = body
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p class="cms-custom-p">${escapeHtml(p)}</p>`)
    .join('');

  el.innerHTML = `
    <div class="container">
      <div class="cms-custom-card ${mediaSrc ? 'cms-custom-card--split' : ''}">
        <div class="cms-custom-body">
          ${eyebrow ? `<span class="section-eyebrow">${escapeHtml(eyebrow)}</span>` : ''}
          <h2 class="section-title">${escapeHtml(title)}</h2>
          ${subtitle ? `<p class="cms-custom-p" style="color:var(--gold-light);font-weight:500;">${escapeHtml(subtitle)}</p>` : ''}
          ${paragraphs}
          ${ctaLabel && ctaHref ? `<div style="margin-top: 24px;"><a class="btn btn-primary" href="${escapeHtml(ctaHref)}">${escapeHtml(ctaLabel)}</a></div>` : ''}
        </div>
        ${mediaSrc ? `<div class="cms-custom-media"><img src="${escapeHtml(mediaSrc)}" alt="${escapeHtml(title)}" loading="lazy"></div>` : ''}
      </div>
    </div>
  `;
  return el;
}

export function applyCmsLayout(layout = {}) {
  const main = document.querySelector('main');
  if (!main) return;

  main.querySelectorAll('[data-cms-custom="1"]').forEach(el => el.remove());

  const sections = Array.isArray(layout.sections) ? layout.sections : [];
  const customSections = Array.isArray(layout.customSections) ? layout.customSections : [];
  const customMap = new Map(customSections.map(c => [c.id, c]));

  const existingNodes = new Map();
  Array.from(main.children).forEach(node => {
    if (node.tagName === 'SECTION' && node.id) {
      existingNodes.set(node.id, node);
    }
  });

  const placedIds = new Set();
  sections.forEach(entry => {
    if (!entry || !entry.id || placedIds.has(entry.id)) return;
    placedIds.add(entry.id);

    const existing = existingNodes.get(entry.id);
    if (existing) {
      existing.hidden = entry.visible === false;
      main.appendChild(existing);
      return;
    }

    const custom = customMap.get(entry.id);
    if (custom) {
      const customEl = createCustomSectionElement(custom);
      customEl.hidden = entry.visible === false;
      main.appendChild(customEl);
    }
  });

  existingNodes.forEach((node, id) => {
    if (!placedIds.has(id)) {
      node.hidden = false;
      main.appendChild(node);
    }
  });

  customSections.forEach(custom => {
    if (custom?.id && !placedIds.has(custom.id)) {
      placedIds.add(custom.id);
      main.appendChild(createCustomSectionElement(custom));
    }
  });
}

export function applyCmsTexts(texts = {}) {
  if (!texts || typeof texts !== 'object') return;
  const normalized = { tr: {}, en: {} };
  Object.entries(texts).forEach(([key, val]) => {
    if (val && typeof val === 'object') {
      if (typeof val.tr === 'string' && val.tr.trim()) normalized.tr[key] = val.tr;
      if (typeof val.en === 'string' && val.en.trim()) normalized.en[key] = val.en;
    }
  });
  setRuntimeTextOverrides(normalized);
  applyTranslations(getLanguage());
}

export function applyBrandTheme(theme = {}) {
  if (!theme || typeof theme !== 'object') return;
  const root = document.documentElement;

  const defaults = {
    goldPrimary: '#c5a880',
    goldLight: '#dfcaa7',
    bgCanvas: '#090a0d',
    bgSurface: '#111317'
  };

  const setCss = (varName, val, defaultHex) => {
    const clean = typeof val === 'string' ? val.trim().toLowerCase() : '';
    if (/^#[0-9a-f]{6}$/.test(clean) && clean !== defaultHex) {
      root.style.setProperty(varName, clean);
    }
  };

  setCss('--gold-primary', theme.goldPrimary, defaults.goldPrimary);
  setCss('--gold-light', theme.goldLight, defaults.goldLight);
  setCss('--bg-canvas', theme.bgCanvas || theme.bgDeep, defaults.bgCanvas);
  setCss('--bg-surface', theme.bgSurface, defaults.bgSurface);

  const mobile = theme.whatsappPhone || theme.whatsapp;
  if (theme.phone) STUDIO_METRICS.studioPhone = String(theme.phone);
  if (mobile) STUDIO_METRICS.studioMobile = String(mobile);
  if (theme.email) STUDIO_METRICS.studioEmail = String(theme.email);
  if (theme.address) {
    STUDIO_METRICS.studioAddress = String(theme.address);
    const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(String(theme.address))}`;
    document.querySelectorAll('.js-address-link').forEach(link => {
      link.setAttribute('href', mapsUrl);
    });
  }

  const heroImgEl = document.getElementById('heroShowcaseImage') || document.querySelector('.hero-image-frame img');
  const safeHeroImg = sanitizePublicUrl(theme.heroImage);
  if (heroImgEl && safeHeroImg) {
    heroImgEl.removeAttribute('srcset');
    heroImgEl.src = safeHeroImg;
    heroImgEl.closest('.hero-image-frame')?.classList.add('is-custom-image');
  }

  const aboutImgEl = document.getElementById('aboutShowcaseImage') || document.querySelector('.about-image-wrap img');
  const safeAboutImg = sanitizePublicUrl(theme.aboutImage);
  if (aboutImgEl && safeAboutImg) {
    aboutImgEl.removeAttribute('srcset');
    aboutImgEl.src = safeAboutImg;
  }

  const waDigits = String(STUDIO_METRICS.studioMobile || '05354031363').replace(/\D/g, '');
  const waIntl = waDigits.startsWith('0') ? `9${waDigits}` : (waDigits.startsWith('90') ? waDigits : `90${waDigits}`);
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => {
    if (waIntl) link.setAttribute('href', `https://wa.me/${waIntl}`);
  });

  if (theme.phone) {
    const cleanPhoneText = String(theme.phone);
    document.querySelectorAll('.js-phone-text').forEach(el => {
      el.textContent = cleanPhoneText;
    });
    const phoneDigits = cleanPhoneText.replace(/\D/g, '');
    if (phoneDigits) {
      document.querySelectorAll('.js-phone-link').forEach(link => {
        link.setAttribute('href', `tel:${phoneDigits}`);
      });
    }
  }

  if (theme.email) {
    document.querySelectorAll('.js-email-link').forEach(el => {
      el.textContent = theme.email;
      el.setAttribute('href', `mailto:${theme.email}`);
    });
  }

  if (theme.statExp) {
    document.querySelectorAll('[data-stat="exp"]').forEach(el => {
      el.textContent = String(theme.statExp);
    });
  }
  if (theme.statProjects) {
    document.querySelectorAll('[data-stat="projects"]').forEach(el => {
      el.textContent = String(theme.statProjects);
    });
  }
  if (theme.statRefs) {
    document.querySelectorAll('[data-stat="refs"]').forEach(el => {
      el.textContent = String(theme.statRefs);
    });
  }
}

export function mergeCatalogItems(staticCatalog = [], cmsItems = []) {
  if (!Array.isArray(cmsItems) || cmsItems.length === 0) return staticCatalog;
  const map = new Map(staticCatalog.map(item => [item.id, { ...item }]));

  cmsItems.forEach(item => {
    if (!item || !item.id) return;
    if (item.isHidden || item.isDeleted) {
      map.delete(item.id);
      return;
    }
    const prev = map.get(item.id) || {};
    map.set(item.id, {
      ...prev,
      id: item.id,
      brandLine: item.brandLine === 'nolte' ? 'nolte' : 'dorya',
      category: item.category || prev.category || 'living',
      modelType: item.modelType || prev.modelType || 'sofa-3seat',
      nameTr: item.nameTr || prev.nameTr || item.id,
      nameEn: item.nameEn || prev.nameEn || item.nameTr || item.id,
      specTr: item.specTr || prev.specTr || '',
      specEn: item.specEn || prev.specEn || item.specTr || '',
      width: Number(item.width) || prev.width || 1.2,
      depth: Number(item.depth) || prev.depth || 0.8,
      height: Number(item.height) || prev.height || 0.9,
      compatibleRooms: Array.isArray(item.compatibleRooms) && item.compatibleRooms.length > 0
        ? item.compatibleRooms
        : (prev.compatibleRooms || ['living', 'kitchen', 'open-plan']),
      isFloorCover: typeof item.isFloorCover === 'boolean' ? item.isFloorCover : Boolean(prev.isFloorCover),
      wallHugger: typeof item.wallHugger === 'boolean' ? item.wallHugger : Boolean(prev.wallHugger),
      accentColor: item.accentColor || prev.accentColor || '#c5a880'
    });
  });

  const merged = Array.from(map.values());
  staticCatalog.splice(0, staticCatalog.length, ...merged);
  return staticCatalog;
}

export function mergeCmsProjects(staticProjects = [], cmsProjects = []) {
  if (!Array.isArray(cmsProjects) || cmsProjects.length === 0) return staticProjects;
  const map = new Map(staticProjects.map((p, idx) => [p.id, { ...p, sortOrder: idx }]));

  cmsProjects.forEach(item => {
    if (!item || !item.id) return;
    if (item.isHidden || item.isDeleted) {
      map.delete(item.id);
      return;
    }
    const prev = map.get(item.id) || {};
    map.set(item.id, {
      ...prev,
      ...item,
      images: Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : (item.coverImage ? [item.coverImage] : (prev.images || []))
    });
  });

  const merged = Array.from(map.values()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  staticProjects.splice(0, staticProjects.length, ...merged);
  return staticProjects;
}

export function mergeCmsCollections(staticCollections = [], cmsCollections = []) {
  if (!Array.isArray(cmsCollections) || cmsCollections.length === 0) return staticCollections;
  const map = new Map(staticCollections.map((c, idx) => [c.id, { ...c, sortOrder: idx }]));

  cmsCollections.forEach(item => {
    if (!item || !item.id) return;
    if (item.isHidden || item.isDeleted) {
      map.delete(item.id);
      return;
    }
    const prev = map.get(item.id) || {};
    map.set(item.id, {
      ...prev,
      ...item,
      subcategories: Array.isArray(item.subcategories) && item.subcategories.length > 0
        ? item.subcategories
        : (prev.subcategories || [])
    });
  });

  const merged = Array.from(map.values()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  staticCollections.splice(0, staticCollections.length, ...merged);
  return staticCollections;
}

export function mergeCmsReferences(staticRefs = [], cmsRefs = []) {
  const source = Array.isArray(cmsRefs) && cmsRefs.length > 0 ? cmsRefs : staticRefs;
  return source
    .map((item, idx) => {
      if (typeof item === 'string') {
        const imgIndex = (idx % 31) + 1;
        return { name: item, image: `/assets/images/referanslar/${imgIndex}.webp` };
      }
      if (item && typeof item === 'object' && item.name) {
        const imgIndex = (idx % 31) + 1;
        return {
          name: String(item.name),
          image: sanitizePublicUrl(item.image) || `/assets/images/referanslar/${imgIndex}.webp`
        };
      }
      return null;
    })
    .filter(Boolean);
}

export async function fetchSiteConfig() {
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch(`/api/site-config?_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.ok ? data : null;
  } catch (_) {
    return null;
  }
}

export async function submitInquiryRecord(payload = {}) {
  if (typeof fetch !== 'function') return { ok: false };
  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({ ok: false }));
    return data;
  } catch (_) {
    return { ok: false };
  }
}
