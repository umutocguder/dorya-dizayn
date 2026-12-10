/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  STUDIO_PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  PRODUCT_COLLECTIONS,
  CERTIFICATES,
  PRESS_FEATURES,
  REFERENCES,
  BEFORE_AFTER_SHOWCASE,
  DESIGN_STYLES,
  SERVICE_PACKAGES
} from '../src/portfolioData.js';

import {
  calculateProjectTimeline,
  validateInquiry
} from '../src/projectEstimator.js';

import {
  buildWhatsAppConsultationUrl,
  buildDirectCallUrl
} from '../src/whatsappConsultant.js';

import {
  PortfolioModalController,
  initBeforeAfterSlider
} from '../src/portfolioModal.js';

import {
  detectUserLanguage,
  detectGeoCountryAsync,
  applyTranslations,
  setLanguage,
  getLanguage,
  t,
  STORAGE_KEY
} from '../src/i18n.js';

import { FURNITURE_CATALOG } from '../src/roomPlannerEngine.js';
import {
  fetchSiteConfig,
  applyCmsLayout,
  applyCmsTexts,
  applyBrandTheme,
  mergeCatalogItems,
  mergeCmsProjects,
  mergeCmsCollections,
  mergeCmsReferences,
  submitInquiryRecord
} from '../src/siteCms.js';

const modalController = new PortfolioModalController();
let toastTimer = null;
let loadedSiteConfig = null;

function resolveAssetUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '/assets/images/logo.png';
  if (/^(https?:|data:|\/)/i.test(s)) return s;
  return `/${s.replace(/^\.?\//, '')}`;
}

function showSiteToast(message, variant = 'success') {
  const el = document.getElementById('siteToast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('is-error', 'is-success', 'is-visible');
  el.classList.add(variant === 'error' ? 'is-error' : 'is-success');
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('is-visible'));
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => {
      if (!el.classList.contains('is-visible')) el.hidden = true;
    }, 260);
  }, 4200);
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const curParams = new URLSearchParams(window.location.search);
    if (curParams.has('design') && (window.location.pathname === '/' || window.location.pathname === '/index.html')) {
      window.location.replace(`/3d-studyo/?design=${encodeURIComponent(curParams.get('design'))}`);
      return;
    }
  } catch (_) {}

  modalController.init();
  initLanguageSupport();
  initThemeSupport();
  initNavigation();
  initHeroCrossfade();
  initScrollChoreography();

  let studioCtrl = null;
  const projectsCtrl = initProjectsSection();
  initBeforeAfterShowcase();
  const collectionsCtrl = initCollectionsSection();
  initMediaTabs();
  const referencesCtrl = initReferences();
  initConsultationWizard();
  initContactForm();
  initPhoneHotlines();

  const ctx = {
    get studioCtrl() { return studioCtrl; },
    projectsCtrl,
    collectionsCtrl,
    referencesCtrl
  };

  if (document.getElementById('tasarim-studyosu')) {
    import('../src/roomStudioUi.js').then(({ initRoomStudio }) => {
      studioCtrl = initRoomStudio();
      if (loadedSiteConfig?.studioItems?.length) {
        studioCtrl?.refreshCatalog?.();
      }
    });
  }

  hydrateSiteCms(ctx);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) hydrateSiteCms(ctx);
  });
});

async function hydrateSiteCms(ctx) {
  const { projectsCtrl, collectionsCtrl, referencesCtrl } = ctx;
  const cfg = await fetchSiteConfig();
  if (!cfg) return;
  loadedSiteConfig = cfg;

  if (cfg.brandTheme) {
    applyBrandTheme(cfg.brandTheme);
    initPhoneHotlines();
  }
  if (cfg.texts) {
    applyCmsTexts(cfg.texts);
  }
  if (cfg.layout && document.getElementById('hero')) {
    applyCmsLayout(cfg.layout);
  }
  if (Array.isArray(cfg.projects) && cfg.projects.length > 0) {
    mergeCmsProjects(PROJECTS, cfg.projects);
    projectsCtrl?.refresh?.();
  }
  if (Array.isArray(cfg.collections) && cfg.collections.length > 0) {
    mergeCmsCollections(PRODUCT_COLLECTIONS, cfg.collections);
    collectionsCtrl?.refresh?.();
  }
  if (Array.isArray(cfg.references) && cfg.references.length > 0) {
    referencesCtrl?.refresh?.(cfg.references);
  }
  if (Array.isArray(cfg.studioItems) && cfg.studioItems.length > 0) {
    mergeCatalogItems(FURNITURE_CATALOG, cfg.studioItems);
    ctx.studioCtrl?.refreshCatalog?.();
  }

  window.addEventListener('languageChanged', () => {
    if (loadedSiteConfig?.layout) applyCmsLayout(loadedSiteConfig.layout);
  });
}

function initThemeSupport() {
  const THEME_KEY = 'dorya_theme_mode';
  try {
    window.localStorage.removeItem('dorya_logo_variant');
  } catch (_) {}
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyBrandLogoVariant(theme) {
    const src = theme === 'light' ? '/assets/icons/logo-alt-pylon-light.svg' : '/favicon.svg';
    document.querySelectorAll('.brand-logo, .mobile-drawer-logo, .site-footer .footer-top img').forEach(img => {
      img.src = src;
    });
  }

  function applyThemeMode(theme, persist = false) {
    const clean = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', clean);
    if (themeMeta) {
      themeMeta.setAttribute('content', clean === 'light' ? '#f5f2eb' : '#090a0d');
    }

    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, clean);
      } catch (_) {}
    }

    const isLight = clean === 'light';
    const nextActionLabel = isLight ? t('themeToDark') : t('themeToLight');
    const shortLabel = isLight ? t('themeDarkShort') : t('themeLightShort');

    [document.getElementById('themeToggleBtn'), document.getElementById('themeToggleMobile')].forEach(btn => {
      if (!btn) return;
      btn.setAttribute('aria-label', nextActionLabel);
      btn.setAttribute('title', nextActionLabel);
      btn.setAttribute('aria-pressed', String(isLight));
      const sun = btn.querySelector('.theme-icon-sun');
      const moon = btn.querySelector('.theme-icon-moon');
      const lbl = btn.querySelector('.theme-toggle-label');
      if (sun) sun.hidden = isLight;
      if (moon) moon.hidden = !isLight;
      if (lbl) lbl.textContent = shortLabel;
    });

    applyBrandLogoVariant(clean);
  }

  const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyThemeMode(current, false);

  [document.getElementById('themeToggleBtn'), document.getElementById('themeToggleMobile')].forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyThemeMode(next, true);
    });
  });

  window.addEventListener('languageChanged', () => {
    const activeTheme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyThemeMode(activeTheme, false);
  });
}

function initLanguageSupport() {
  const initialLang = detectUserLanguage();
  setLanguage(initialLang);

  document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const selected = btn.getAttribute('data-lang');
      if (selected) {
        setLanguage(selected);
        if (typeof window !== 'undefined' && window.history?.replaceState) {
          const url = new URL(window.location.href);
          if (selected === 'tr') url.searchParams.delete('lang');
          else url.searchParams.set('lang', selected);
          window.history.replaceState(null, '', url.toString());
        }
      }
    });
  });

  const hasExplicitParam = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('lang');
  const hasSavedPref = typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem(STORAGE_KEY);

  if (!hasExplicitParam && !hasSavedPref) {
    detectGeoCountryAsync().then(country => {
      if (country && country !== 'TR' && getLanguage() !== 'en') {
        setLanguage('en');
      }
    });
  }
}

function initNavigation() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  const closeBtn = document.getElementById('mobileDrawerClose');
  if (!menuBtn || !drawer) return;

  function toggleMenu(isOpen) {
    if (isOpen) {
      menuBtn.classList.add('active');
      menuBtn.setAttribute('aria-expanded', 'true');
      drawer.classList.add('active');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    } else {
      menuBtn.classList.remove('active');
      menuBtn.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('active');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  menuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const isCurrentlyActive = drawer.classList.contains('active');
    toggleMenu(!isCurrentlyActive);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleMenu(false);
    });
  }

  drawer.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggleMenu(false);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('active')) {
      toggleMenu(false);
    }
  });
}

function initProjectsSection() {
  const filterContainer = document.getElementById('projectFilterBar');
  const gridContainer = document.getElementById('projectsMasonry');
  if (!gridContainer) return;

  let currentCategory = 'all';
  try {
    const reqCat = new URLSearchParams(window.location.search).get('cat');
    if (reqCat && PROJECT_CATEGORIES.some(c => c.id === reqCat)) {
      currentCategory = reqCat;
    }
  } catch (_) {}

  const validCategories = PROJECT_CATEGORIES.filter(c => c.id !== 'kitchen-living');
  const limitCount = Number(gridContainer.dataset.limit || 0);

  function renderFilters() {
    if (!filterContainer) return;
    const isEn = getLanguage() === 'en';
    filterContainer.innerHTML = validCategories.map((cat) => {
      const isActive = cat.id === currentCategory;
      const label = (isEn && cat.labelEn) ? cat.labelEn : cat.label;
      return `
        <button class="filter-btn ${isActive ? 'active' : ''}" data-category="${cat.id}">
          ${label}
        </button>
      `;
    }).join('');
  }

  function render(category = 'all') {
    currentCategory = category;
    const isEn = getLanguage() === 'en';
    const filtered = category === 'all'
      ? PROJECTS
      : PROJECTS.filter(p => p.category === category);
    const items = limitCount > 0 ? filtered.slice(0, limitCount) : filtered;

    gridContainer.innerHTML = items.map(p => {
      const catObj = PROJECT_CATEGORIES.find(c => c.id === p.category);
      const catLabel = (isEn && catObj && catObj.labelEn) ? catObj.labelEn : p.categoryLabel;
      const photosText = isEn ? 'Photos' : 'Fotoğraf';
      const viewText = isEn ? 'View Project' : 'Projeyi İncele';

      return `
        <article class="project-card" data-id="${p.id}" data-reveal-item>
          <div class="project-thumbnail">
            <img src="${resolveAssetUrl(p.coverImage)}" width="1600" height="1000" alt="${p.title}" loading="lazy" onerror="this.src='/assets/images/logo.png'">
          </div>
          <div class="project-info">
            <div class="project-meta-row">
              <span class="project-loc-tag">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${p.location} · ${p.year}
              </span>
              <span>${catLabel} · ${p.images.length || 1} ${photosText}</span>
            </div>
            <h3 class="project-name">${p.title}</h3>
            <p class="project-desc">${p.summary}</p>
            <div class="project-view-btn">
              ${viewText} <span>→</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    gridContainer.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        const target = PROJECTS.find(item => item.id === id);
        if (target) {
          modalController.open(target, 0);
        }
      });
    });
  }

  renderFilters();
  render(currentCategory);

  if (filterContainer) {
    filterContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render(btn.dataset.category);
    });
  }

  window.addEventListener('languageChanged', () => {
    renderFilters();
    render(currentCategory);
  });

  return {
    refresh() {
      renderFilters();
      render(currentCategory);
    }
  };
}

function initBeforeAfterShowcase() {
  const baContainer = document.getElementById('beforeAfterSlider');
  const switcher = document.getElementById('baSwitcher');
  const beforeImg = document.getElementById('baBeforeImg');
  const afterImg = document.getElementById('baAfterImg');
  const overlay = document.getElementById('baOverlay');
  const handle = document.getElementById('baHandle');

  if (!baContainer || !switcher) return;

  initBeforeAfterSlider(baContainer);

  switcher.innerHTML = BEFORE_AFTER_SHOWCASE.map((item, idx) => `
    <button class="ba-switch-btn ${idx === 0 ? 'active' : ''}" data-id="${item.id}">
      ${item.title}
    </button>
  `).join('');

  switcher.addEventListener('click', (e) => {
    const btn = e.target.closest('.ba-switch-btn');
    if (!btn) return;

    switcher.querySelectorAll('.ba-switch-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const selected = BEFORE_AFTER_SHOWCASE.find(item => item.id === btn.dataset.id);
    if (!selected) return;

    if (beforeImg) beforeImg.src = resolveAssetUrl(selected.beforeImage);
    if (afterImg) afterImg.src = resolveAssetUrl(selected.afterImage);

    if (overlay) overlay.style.width = '50%';
    if (handle) handle.style.left = '50%';
  });
}

function initCollectionsSection() {
  const navContainer = document.getElementById('collectionsNav');
  const displayContainer = document.getElementById('collectionDetailDisplay');
  if (!navContainer || !displayContainer) return;

  let activeCollectionId = PRODUCT_COLLECTIONS[0].id;
  try {
    const reqBrand = new URLSearchParams(window.location.search).get('brand');
    if (reqBrand && PRODUCT_COLLECTIONS.some(c => c.id === reqBrand)) {
      activeCollectionId = reqBrand;
    }
  } catch (_) {}

  function renderTabs() {
    if (!navContainer) return;
    navContainer.innerHTML = PRODUCT_COLLECTIONS.map(c => `
      <button class="collection-tab-btn ${c.id === activeCollectionId ? 'active' : ''}" data-id="${c.id}">
        ${c.brand}
      </button>
    `).join('');
  }

  renderTabs();

  function renderCollection(id) {
    activeCollectionId = id;
    const col = PRODUCT_COLLECTIONS.find(c => c.id === id) || PRODUCT_COLLECTIONS[0];
    const isEn = getLanguage() === 'en';
    const originPill = isEn
      ? `${col.origin === 'Almanya' ? 'German Origin' : col.origin} • Official Dealer`
      : `${col.origin} Menşei • Orijinal Bayi`;

    displayContainer.innerHTML = `
      <div class="collection-detail-card">
        <div class="collection-img-wrap">
          <img src="${resolveAssetUrl(col.image)}" alt="${col.brand}" loading="lazy" onerror="this.src='/assets/images/logo.png'">
        </div>
        <div class="collection-info-wrap">
          <span class="collection-brand-pill">${originPill}</span>
          <h3 class="collection-name">${col.brand}</h3>
          <p class="collection-tagline">${col.tagline}</p>
          <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 24px; line-height: 1.7;">${col.description}</p>
          <div class="subcategories-list">
            ${col.subcategories.map(sub => `
              <div class="subcat-item">
                <h5 class="subcat-title">${sub.name}</h5>
                <div class="model-chips">
                  ${sub.models.map(m => `<span class="model-chip">${m}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  renderCollection(activeCollectionId);

  navContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.collection-tab-btn');
    if (!btn) return;
    navContainer.querySelectorAll('.collection-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCollection(btn.dataset.id);
  });

  window.addEventListener('languageChanged', () => {
    renderCollection(activeCollectionId);
  });

  return {
    refresh() {
      if (!PRODUCT_COLLECTIONS.some(c => c.id === activeCollectionId) && PRODUCT_COLLECTIONS[0]) {
        activeCollectionId = PRODUCT_COLLECTIONS[0].id;
      }
      renderTabs();
      renderCollection(activeCollectionId);
    }
  };
}

function initMediaTabs() {
  const pressGrid = document.getElementById('pressGrid');
  const certsGrid = document.getElementById('certsGrid');
  const tabBtns = document.querySelectorAll('.media-toggle-btn');

  if (pressGrid) {
    pressGrid.innerHTML = PRESS_FEATURES.map(item => `
      <div class="media-card" data-img="${resolveAssetUrl(item.image)}" data-title="${item.title}" data-desc="${item.source}">
        <div class="media-thumb media-thumb--press">
          <img src="${resolveAssetUrl(item.image)}" alt="${item.title}" loading="lazy" onerror="this.src='/assets/images/logo.png'">
        </div>
        <div class="media-caption">
          <span>${item.source}</span>
          <h5>${item.title}</h5>
        </div>
      </div>
    `).join('');
  }

  function renderCerts() {
    if (!certsGrid) return;
    const isEn = getLanguage() === 'en';
    const subLabel = isEn ? 'Official Registry & Certificate' : 'Resmi Tescil & Belge';
    const descAttr = isEn ? 'Dorya Authorized Dealership & Registry Document' : 'Dorya Dizayn Yetkili Tescil Belgesi';
    certsGrid.innerHTML = CERTIFICATES.map(item => `
      <div class="media-card" data-img="${resolveAssetUrl(item.image)}" data-title="${item.title}" data-desc="${descAttr}">
        <div class="media-thumb media-thumb--cert">
          <img src="${resolveAssetUrl(item.image)}" alt="${item.title}" loading="lazy" onerror="this.src='/assets/images/logo.png'">
        </div>
        <div class="media-caption">
          <span>${subLabel}</span>
          <h5>${item.title}</h5>
        </div>
      </div>
    `).join('');
  }
  renderCerts();
  window.addEventListener('languageChanged', renderCerts);

  document.querySelectorAll('.media-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.dataset.img;
      const title = card.dataset.title;
      const desc = card.dataset.desc;
      modalController.open({
        title,
        categoryLabel: getLanguage() === 'en' ? 'Official Documents & Press' : 'Belge & Basın Arşivi',
        location: 'Meram / Konya',
        year: 'Tescilli',
        summary: desc,
        coverImage: img,
        images: [img]
      }, 0);
    });
  });

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      if (target === 'press') {
        if (pressGrid) pressGrid.style.display = 'grid';
        if (certsGrid) certsGrid.style.display = 'none';
      } else {
        if (pressGrid) pressGrid.style.display = 'none';
        if (certsGrid) certsGrid.style.display = 'grid';
      }
    });
  });
}

function initReferences() {
  const refGrid = document.getElementById('referencesGrid');
  if (!refGrid) return null;

  const limit = Number(refGrid.getAttribute('data-limit')) || 0;
  const variant = refGrid.getAttribute('data-variant') || 'grid';
  let pulseTimer = null;

  function render(cmsRefs = []) {
    const items = mergeCmsReferences(REFERENCES, cmsRefs);
    const visible = limit > 0 ? items.slice(0, limit) : items;
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = null;
    }

    if (variant === 'statement') {
      refGrid.innerHTML = visible.map((ref, idx) => {
        const sep = idx < visible.length - 1 ? ',' : '.';
        return `<span class="ref-token${idx === 0 ? ' is-lit' : ''}" data-ref-idx="${idx}">${ref.name}${sep}</span>`;
      }).join(' ');

      const tokens = [...refGrid.querySelectorAll('.ref-token')];
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced && tokens.length > 1) {
        let activeIdx = 0;
        pulseTimer = setInterval(() => {
          if (document.hidden) return;
          tokens[activeIdx]?.classList.remove('is-lit');
          activeIdx = (activeIdx + 1) % tokens.length;
          tokens[activeIdx]?.classList.add('is-lit');
        }, 2000);
      }
      return;
    }

    refGrid.innerHTML = visible.map((ref) => `
      <div class="ref-card" title="${ref.name}">
        <img src="${resolveAssetUrl(ref.image)}" alt="${ref.name}" loading="lazy" onerror="this.style.display='none'">
        <span>${ref.name}</span>
      </div>
    `).join('');
  }

  render();
  return { refresh: render };
}

function initHeroCrossfade() {
  const stage = document.querySelector('[data-crossfade-stage]');
  if (!stage) return;
  const slides = [...stage.querySelectorAll('.hero-slide')];
  if (slides.length < 2) return;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  let active = 0;
  setInterval(() => {
    if (document.hidden) return;
    slides[active].classList.remove('is-active');
    active = (active + 1) % slides.length;
    slides[active].classList.add('is-active');
  }, 5500);
}

function initScrollChoreography() {
  const quickBar = document.getElementById('mobileQuickBar');
  const syncQuickBar = () => {
    if (!quickBar) return;
    quickBar.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.55);
  };
  if (quickBar) {
    window.addEventListener('scroll', syncQuickBar, { passive: true });
    syncQuickBar();
  }

  const noPref = !window.matchMedia || window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const groups = [...document.querySelectorAll('[data-reveal="group"]')];
  if (!groups.length || !noPref || !('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal-item]').forEach(el => el.classList.add('is-revealed'));
    return;
  }

  document.documentElement.classList.add('motion-ready');

  const revealGroup = (group) => {
    if (group.dataset.revealed === '1') return;
    group.dataset.revealed = '1';
    const items = [...group.querySelectorAll('[data-reveal-item]')];
    items.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 70, 350)}ms`;
      requestAnimationFrame(() => el.classList.add('is-revealed'));
    });
  };

  const heroGroup = document.querySelector('#hero [data-reveal="group"]');
  document.querySelectorAll('#hero [data-reveal="group"]').forEach(g => revealGroup(g));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealGroup(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  groups.forEach((group) => {
    if (group.closest('#hero') || group === heroGroup) return;
    io.observe(group);
  });
}

function initConsultationWizard() {
  const form = document.getElementById('wizardForm');
  const areaInput = document.getElementById('areaInput');
  const scopeSelect = document.getElementById('scopeSelect');
  const styleContainer = document.getElementById('styleSelector');
  const summaryWeeks = document.getElementById('summaryWeeks');
  const summaryPhases = document.getElementById('summaryPhases');

  try {
    const prefillRaw = window.sessionStorage?.getItem('dorya_wizard_prefill');
    if (prefillRaw && form) {
      const pf = JSON.parse(prefillRaw);
      if (areaInput && pf.areaM2) areaInput.value = String(pf.areaM2);
      const notesEl = document.getElementById('notesInput');
      if (notesEl && pf.notes) notesEl.value = pf.notes;
      const typeEl = document.getElementById('projectTypeSelect');
      if (typeEl && pf.roomType === 'kitchen') typeEl.value = 'Nolte Mutfak Renovasyonu';
      window.sessionStorage.removeItem('dorya_wizard_prefill');
    }
  } catch (_) {}

  let selectedStyle = DESIGN_STYLES[0].id;

  function renderStyles() {
    if (!styleContainer) return;
    const isEn = getLanguage() === 'en';
    styleContainer.innerHTML = DESIGN_STYLES.map((st) => `
      <div class="style-option ${st.id === selectedStyle ? 'selected' : ''}" data-id="${st.id}">
        <h5>${(isEn && st.nameEn) ? st.nameEn : st.name}</h5>
        <p>${(isEn && st.descriptionEn) ? st.descriptionEn : st.description}</p>
      </div>
    `).join('');

    styleContainer.querySelectorAll('.style-option').forEach(opt => {
      opt.addEventListener('click', () => {
        styleContainer.querySelectorAll('.style-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedStyle = opt.dataset.id;
      });
    });
  }

  function updatePhases() {
    const lang = getLanguage();
    const area = Number(areaInput?.value) || 150;
    const scope = scopeSelect?.value || 'concept-3d';
    const result = calculateProjectTimeline(area, scope, lang);

    if (summaryWeeks) {
      summaryWeeks.textContent = lang === 'en'
        ? `Approx. ${result.estimatedWeeks} Weeks`
        : `Yaklaşık ${result.estimatedWeeks} Hafta`;
    }

    if (summaryPhases) {
      const daysText = lang === 'en' ? 'Days' : 'Gün';
      summaryPhases.innerHTML = result.phases.map(p => `
        <div class="phase-step-item">
          <div class="phase-num">${p.step}</div>
          <div class="phase-content">
            <h6>${p.title} (~${p.durationDays} ${daysText})</h6>
            <p>${p.detail}</p>
          </div>
        </div>
      `).join('');
    }
  }

  renderStyles();

  if (areaInput) areaInput.addEventListener('input', updatePhases);
  if (scopeSelect) scopeSelect.addEventListener('change', updatePhases);
  updatePhases();

  window.addEventListener('languageChanged', () => {
    renderStyles();
    updatePhases();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const currentLang = getLanguage();
      const clientName = document.getElementById('clientNameInput')?.value || '';
      const phone = document.getElementById('phoneInput')?.value || '';
      const city = document.getElementById('cityInput')?.value || (currentLang === 'en' ? 'Konya / International' : 'Konya');
      const projectType = document.getElementById('projectTypeSelect')?.value || (currentLang === 'en' ? 'Villa' : 'Müstakil Villa');
      const areaM2 = document.getElementById('areaInput')?.value || '150';
      const scopeId = scopeSelect?.value || 'turnkey';
      const notes = document.getElementById('notesInput')?.value || '';

      const validation = validateInquiry({
        clientName,
        phone,
        city,
        projectType,
        areaM2,
        scopeId,
        styleId: selectedStyle,
        notes
      });

      if (!validation.isValid) {
        showSiteToast(validation.errors.join(' • '), 'error');
        return;
      }

      const hpVal = document.getElementById('wizardWebsite')?.value || '';
      submitInquiryRecord({
        source: 'wizard',
        ...validation.sanitized,
        notes,
        website: hpVal
      });
      showSiteToast(t('inquirySentToast', currentLang), 'success');

      const url = buildWhatsAppConsultationUrl({
        ...validation.sanitized,
        lang: currentLang
      });
      window.open(url, '_blank', 'noopener');
    });
  }
}

function initContactForm() {
  const contactForm = document.getElementById('directContactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const currentLang = getLanguage();
      const name = document.getElementById('directName')?.value || '';
      const phone = document.getElementById('directPhone')?.value || '';
      const message = document.getElementById('directMessage')?.value || '';

      const inquiry = {
        clientName: name,
        phone: phone,
        city: currentLang === 'en' ? 'Konya / International' : 'Konya',
        projectType: currentLang === 'en' ? 'Showroom Consultation' : 'Showroom Görüşmesi',
        areaM2: '150',
        scopeId: 'turnkey',
        styleId: 'minimalist-modern',
        notes: message,
        lang: currentLang
      };

      const validation = validateInquiry(inquiry);
      if (!validation.isValid) {
        showSiteToast(validation.errors.join(' • '), 'error');
        return;
      }

      const hpVal = document.getElementById('directWebsite')?.value || '';
      submitInquiryRecord({
        source: 'contact_form',
        ...validation.sanitized,
        notes: message,
        website: hpVal
      });
      showSiteToast(t('inquirySentToast', currentLang), 'success');

      const url = buildWhatsAppConsultationUrl({
        ...validation.sanitized,
        lang: currentLang
      });
      window.open(url, '_blank', 'noopener');
    });
  }
}

function initPhoneHotlines() {
  const directPhoneUrl = buildDirectCallUrl();
  document.querySelectorAll('.js-phone-link').forEach(link => {
    link.setAttribute('href', directPhoneUrl);
  });
}
