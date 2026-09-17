/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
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

const modalController = new PortfolioModalController();

document.addEventListener('DOMContentLoaded', () => {
  modalController.init();
  initNavigation();
  initProjectsSection();
  initBeforeAfterShowcase();
  initCollectionsSection();
  initMediaTabs();
  initReferences();
  initConsultationWizard();
  initContactForm();
  initPhoneHotlines();
});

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
  if (!filterContainer || !gridContainer) return;

  const validCategories = PROJECT_CATEGORIES.filter(c => c.id !== 'kitchen-living');

  filterContainer.innerHTML = validCategories.map((cat, idx) => `
    <button class="filter-btn ${idx === 0 ? 'active' : ''}" data-category="${cat.id}">
      ${cat.label}
    </button>
  `).join('');

  function render(category = 'all') {
    const items = category === 'all'
      ? PROJECTS
      : PROJECTS.filter(p => p.category === category);

    gridContainer.innerHTML = items.map(p => `
      <article class="project-card" data-id="${p.id}">
        <div class="project-thumbnail">
          <img src="${p.coverImage}" alt="${p.title}" loading="lazy" onerror="this.src='assets/images/logo.png'">
          <span class="project-category-pill">${p.categoryLabel}</span>
          <span class="project-count-pill">${p.images.length || 1} Fotoğraf</span>
        </div>
        <div class="project-info">
          <div class="project-meta-row">
            <span>📍 ${p.location}</span>
            <span>${p.year}</span>
          </div>
          <h3 class="project-name">${p.title}</h3>
          <p class="project-desc">${p.summary}</p>
          <div class="project-view-btn">
            Projeyi İncele <span>→</span>
          </div>
        </div>
      </article>
    `).join('');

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

  render('all');

  filterContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render(btn.dataset.category);
  });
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

    if (beforeImg) beforeImg.src = selected.beforeImage;
    if (afterImg) afterImg.src = selected.afterImage;

    if (overlay) overlay.style.width = '50%';
    if (handle) handle.style.left = '50%';
  });
}

function initCollectionsSection() {
  const navContainer = document.getElementById('collectionsNav');
  const displayContainer = document.getElementById('collectionDetailDisplay');
  if (!navContainer || !displayContainer) return;

  navContainer.innerHTML = PRODUCT_COLLECTIONS.map((c, idx) => `
    <button class="collection-tab-btn ${idx === 0 ? 'active' : ''}" data-id="${c.id}">
      ${c.brand}
    </button>
  `).join('');

  function renderCollection(id) {
    const col = PRODUCT_COLLECTIONS.find(c => c.id === id) || PRODUCT_COLLECTIONS[0];
    displayContainer.innerHTML = `
      <div class="collection-detail-card">
        <div class="collection-img-wrap">
          <img src="${col.image}" alt="${col.brand}" loading="lazy" onerror="this.src='assets/images/logo.png'">
        </div>
        <div class="collection-info-wrap">
          <span class="collection-brand-pill">${col.origin} Menşei • Orijinal Bayi</span>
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

  renderCollection(PRODUCT_COLLECTIONS[0].id);

  navContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.collection-tab-btn');
    if (!btn) return;
    navContainer.querySelectorAll('.collection-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCollection(btn.dataset.id);
  });
}

function initMediaTabs() {
  const pressGrid = document.getElementById('pressGrid');
  const certsGrid = document.getElementById('certsGrid');
  const tabBtns = document.querySelectorAll('.media-toggle-btn');

  if (pressGrid) {
    pressGrid.innerHTML = PRESS_FEATURES.map(item => `
      <div class="media-card" data-img="${item.image}" data-title="${item.title}" data-desc="${item.source}">
        <div class="media-thumb">
          <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='assets/images/logo.png'">
        </div>
        <div class="media-caption">
          <span>${item.source}</span>
          <h5>${item.title}</h5>
        </div>
      </div>
    `).join('');
  }

  if (certsGrid) {
    certsGrid.innerHTML = CERTIFICATES.map(item => `
      <div class="media-card" data-img="${item.image}" data-title="${item.title}" data-desc="Dorya Mimarlık Yetkili Tescil Belgesi">
        <div class="media-thumb">
          <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='assets/images/logo.png'">
        </div>
        <div class="media-caption">
          <span>Resmi Tescil & Belge</span>
          <h5>${item.title}</h5>
        </div>
      </div>
    `).join('');
  }

  document.querySelectorAll('.media-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.dataset.img;
      const title = card.dataset.title;
      const desc = card.dataset.desc;
      modalController.open({
        title,
        categoryLabel: 'Belge & Basın Arşivi',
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
  if (!refGrid) return;

  refGrid.innerHTML = REFERENCES.map((firm, idx) => {
    const imgIndex = (idx % 31) + 1;
    return `
      <div class="ref-card" title="${firm}">
        <img src="assets/images/referanslar/${imgIndex}.jpg" alt="${firm}" loading="lazy" onerror="this.style.display='none'">
        <span>${firm}</span>
      </div>
    `;
  }).join('');
}

function initConsultationWizard() {
  const form = document.getElementById('wizardForm');
  const areaInput = document.getElementById('areaInput');
  const scopeSelect = document.getElementById('scopeSelect');
  const styleContainer = document.getElementById('styleSelector');
  const summaryWeeks = document.getElementById('summaryWeeks');
  const summaryPhases = document.getElementById('summaryPhases');

  let selectedStyle = DESIGN_STYLES[0].id;

  if (styleContainer) {
    styleContainer.innerHTML = DESIGN_STYLES.map((st, idx) => `
      <div class="style-option ${idx === 0 ? 'selected' : ''}" data-id="${st.id}">
        <h5>${st.name}</h5>
        <p>${st.description}</p>
      </div>
    `).join('');

    styleContainer.addEventListener('click', (e) => {
      const opt = e.target.closest('.style-option');
      if (!opt) return;
      styleContainer.querySelectorAll('.style-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedStyle = opt.dataset.id;
    });
  }

  function updatePhases() {
    const area = Number(areaInput?.value) || 150;
    const scope = scopeSelect?.value || 'concept-3d';
    const result = calculateProjectTimeline(area, scope);

    if (summaryWeeks) {
      summaryWeeks.textContent = `Yaklaşık ${result.estimatedWeeks} Hafta`;
    }

    if (summaryPhases) {
      summaryPhases.innerHTML = result.phases.map(p => `
        <div class="phase-step-item">
          <div class="phase-num">${p.step}</div>
          <div class="phase-content">
            <h6>${p.title} (~${p.durationDays} Gün)</h6>
            <p>${p.detail}</p>
          </div>
        </div>
      `).join('');
    }
  }

  if (areaInput) areaInput.addEventListener('input', updatePhases);
  if (scopeSelect) scopeSelect.addEventListener('change', updatePhases);
  updatePhases();

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const clientName = document.getElementById('clientNameInput')?.value || '';
      const phone = document.getElementById('phoneInput')?.value || '';
      const city = document.getElementById('cityInput')?.value || 'Konya';
      const projectType = document.getElementById('projectTypeSelect')?.value || 'Müstakil Villa';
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
        alert(validation.errors.join('\n'));
        return;
      }

      const url = buildWhatsAppConsultationUrl(validation.sanitized);
      window.open(url, '_blank');
    });
  }
}

function initContactForm() {
  const contactForm = document.getElementById('directContactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('directName')?.value || '';
      const phone = document.getElementById('directPhone')?.value || '';
      const message = document.getElementById('directMessage')?.value || '';

      const inquiry = {
        clientName: name,
        phone: phone,
        city: 'Konya',
        projectType: 'Showroom Görüşmesi',
        areaM2: '150',
        scopeId: 'turnkey',
        styleId: 'minimalist-modern',
        notes: message
      };

      const validation = validateInquiry(inquiry);
      if (!validation.isValid) {
        alert(validation.errors.join('\n'));
        return;
      }

      const url = buildWhatsAppConsultationUrl(validation.sanitized);
      window.open(url, '_blank');
    });
  }
}

function initPhoneHotlines() {
  const directPhoneUrl = buildDirectCallUrl();
  document.querySelectorAll('.js-phone-link').forEach(link => {
    link.setAttribute('href', directPhoneUrl);
  });
}
