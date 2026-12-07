/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

function resolveAssetUrl(src) {
  const s = String(src || '').trim();
  if (!s) return '/assets/images/logo.png';
  if (/^(https?:|data:|\/)/i.test(s)) return s;
  return `/${s.replace(/^\.?\//, '')}`;
}

export class PortfolioModalController {
  constructor() {
    this.currentProject = null;
    this.currentImageIndex = 0;
    this.isOpen = false;
    this.modalEl = null;
    this.imageEl = null;
    this.captionEl = null;
    this.counterEl = null;
    this.titleEl = null;
    this.metaEl = null;
    this.thumbsEl = null;
    this.touchStartX = 0;
    this.touchEndX = 0;
  }

  init() {
    this.modalEl = document.getElementById('projectModal');
    if (!this.modalEl) return;

    this.imageEl = this.modalEl.querySelector('.modal-current-image');
    this.captionEl = this.modalEl.querySelector('.modal-image-caption');
    this.counterEl = this.modalEl.querySelector('.modal-counter');
    this.titleEl = this.modalEl.querySelector('.modal-title');
    this.metaEl = this.modalEl.querySelector('.modal-meta');
    this.thumbsEl = this.modalEl.querySelector('.modal-thumbs');

    const closeBtn = this.modalEl.querySelector('.modal-close');
    const prevBtn = this.modalEl.querySelector('.modal-prev');
    const nextBtn = this.modalEl.querySelector('.modal-next');
    const backdrop = this.modalEl.querySelector('.modal-backdrop');
    const bodyEl = this.modalEl.querySelector('.modal-body');

    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    if (backdrop) backdrop.addEventListener('click', () => this.close());
    if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
    if (nextBtn) nextBtn.addEventListener('click', () => this.next());

    if (bodyEl) {
      bodyEl.addEventListener('touchstart', (e) => {
        if (!e.touches.length) return;
        this.touchStartX = e.touches[0].clientX;
      }, { passive: true });

      bodyEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches.length) return;
        this.touchEndX = e.changedTouches[0].clientX;
        const diff = this.touchStartX - this.touchEndX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) {
            this.next();
          } else {
            this.prev();
          }
        }
      }, { passive: true });
    }

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.prev();
      if (e.key === 'ArrowRight') this.next();
    });
  }

  open(project, initialIndex = 0) {
    if (!this.modalEl || !project) return;
    this.currentProject = project;
    this.currentImageIndex = initialIndex;
    this.isOpen = true;

    this.modalEl.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (this.titleEl) this.titleEl.textContent = project.title;
    if (this.metaEl) this.metaEl.textContent = `${project.categoryLabel || 'İç Mimari'} • ${project.location || 'Meram'} • ${project.year || '2021'}`;

    this.renderThumbs();
    this.updateDisplay();
  }

  close() {
    if (!this.modalEl) return;
    this.modalEl.classList.remove('active');
    document.body.style.overflow = '';
    this.isOpen = false;
    this.currentProject = null;
  }

  prev() {
    if (!this.currentProject || !this.currentProject.images.length) return;
    this.currentImageIndex = (this.currentImageIndex - 1 + this.currentProject.images.length) % this.currentProject.images.length;
    this.updateDisplay();
  }

  next() {
    if (!this.currentProject || !this.currentProject.images.length) return;
    this.currentImageIndex = (this.currentImageIndex + 1) % this.currentProject.images.length;
    this.updateDisplay();
  }

  renderThumbs() {
    if (!this.thumbsEl || !this.currentProject) return;
    const images = this.currentProject.images;
    if (images.length <= 1) {
      this.thumbsEl.innerHTML = '';
      return;
    }

    this.thumbsEl.innerHTML = images.map((src, idx) => `
      <button class="modal-thumb-btn ${idx === this.currentImageIndex ? 'active' : ''}" data-index="${idx}">
        <img src="${resolveAssetUrl(src)}" alt="Thumb ${idx + 1}" loading="lazy" onerror="this.src='/assets/images/logo.png'">
      </button>
    `).join('');

    this.thumbsEl.querySelectorAll('.modal-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = Number(btn.dataset.index);
        this.currentImageIndex = index;
        this.updateDisplay();
      });
    });
  }

  updateDisplay() {
    if (!this.currentProject) return;
    const images = this.currentProject.images;
    const total = images.length || 1;
    const curImg = resolveAssetUrl(images[this.currentImageIndex] || this.currentProject.coverImage);

    if (this.imageEl) {
      this.imageEl.src = curImg;
      this.imageEl.alt = `${this.currentProject.title} - Görsel ${this.currentImageIndex + 1}`;
    }

    if (this.counterEl) {
      this.counterEl.textContent = `${this.currentImageIndex + 1} / ${total}`;
    }

    if (this.captionEl) {
      this.captionEl.textContent = this.currentProject.summary || this.currentProject.title;
    }

    if (this.thumbsEl) {
      this.thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((b, idx) => {
        if (idx === this.currentImageIndex) {
          b.classList.add('active');
          b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
          b.classList.remove('active');
        }
      });
    }
  }
}

export function initBeforeAfterSlider(containerEl) {
  if (!containerEl) return;
  const overlay = containerEl.querySelector('.ba-overlay');
  const handle = containerEl.querySelector('.ba-handle');
  if (!overlay || !handle) return;

  let isDown = false;

  function updatePosition(xPos) {
    const rect = containerEl.getBoundingClientRect();
    let pos = (xPos - rect.left) / rect.width;
    pos = Math.max(0.04, Math.min(0.96, pos));
    const percentage = pos * 100;
    overlay.style.width = `${percentage}%`;
    handle.style.left = `${percentage}%`;
  }

  containerEl.addEventListener('mousedown', (e) => {
    isDown = true;
    updatePosition(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    isDown = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    updatePosition(e.clientX);
  });

  containerEl.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    isDown = true;
    updatePosition(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDown = false;
  });

  containerEl.addEventListener('touchmove', (e) => {
    if (!isDown || !e.touches.length) return;
    updatePosition(e.touches[0].clientX);
  }, { passive: true });
}
