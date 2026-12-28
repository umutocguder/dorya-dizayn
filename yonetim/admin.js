/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { PROJECTS, PRODUCT_COLLECTIONS, STUDIO_PROFILE, REFERENCES } from '/src/doryaData.js';
import { FURNITURE_CATALOG } from '/src/roomPlannerEngine.js';
import { TRANSLATIONS } from '/src/i18n.js';
import { normalizeProduct } from '/src/siteCms.js';
import {
  CMS_DEFAULT_SECTIONS,
  CMS_TEXT_GROUPS,
  STUDIO_MODEL_TYPES,
  ROOM_TYPES_FOR_ADMIN,
  PROJECT_CATEGORIES_FOR_ADMIN
} from '/yonetim/cmsFields.js';
import { solveLoginChallenge } from '/yonetim/loginChallenge.js';

const state = {
  session: null,
  siteConfig: {
    layout: { sections: [], customSections: [] },
    texts: {},
    brandTheme: {},
    references: []
  },
  dbProjects: [],
  dbCollections: [],
  dbStudioItems: [],
  inquiries: [],
  media: [],
  activeTab: 'inquiries'
};

let toastTimer = null;

function imageSrc(url) {
  const value = String(url || '');
  if (!value) return '/favicon.svg';
  return /^(https?:|\/)/.test(value) ? value : `/${value}`;
}

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg, isError = false) {
  const el = document.getElementById('adminToast');
  if (!el) return;
  el.textContent = msg;
  el.style.borderColor = isError ? 'var(--danger)' : 'var(--gold)';
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

async function api(url, opts = {}) {
  const method = String(opts.method || 'GET').toUpperCase();
  const requestUrl = method === 'GET'
    ? `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`
    : url;
  const res = await fetch(requestUrl, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...opts
  });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  if (res.status === 401 && !url.includes('/api/admin/login') && !url.includes('/api/admin/session')) {
    showAuthGate('Oturum süresi doldu veya geçersiz kılındı. Tekrar giriş yapın.');
  }
  return { status: res.status, ...data };
}

function showAuthGate(errorMsg = '') {
  document.getElementById('adminModal').hidden = true;
  document.getElementById('appShell').hidden = true;
  document.getElementById('loginView').hidden = false;
  const errEl = document.getElementById('loginError');
  if (errorMsg) {
    errEl.textContent = errorMsg;
    errEl.hidden = false;
  } else {
    errEl.hidden = true;
  }
}

function showAppShell() {
  document.getElementById('loginView').hidden = true;
  document.getElementById('appShell').hidden = false;
  document.getElementById('adminModal').hidden = !document.getElementById('modalBody').innerHTML;
}

/* ==================== SESSION KEEP-ALIVE ==================== */
const KEEP_ALIVE_MS = 5 * 60 * 1000;
let usedSinceRenewal = false;

function startSessionKeepAlive() {
  for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, () => { usedSinceRenewal = true; }, { passive: true });
  }
  setInterval(async () => {
    if (!usedSinceRenewal || document.getElementById('appShell').hidden) return;
    usedSinceRenewal = false;
    const sess = await api('/api/admin/session').catch(() => null);
    if (sess?.ok && !sess.authenticated) showAuthGate('Oturum süresi doldu. Tekrar giriş yapın.');
  }, KEEP_ALIVE_MS);
}

/* ==================== MODAL & MEDIA PICKER ==================== */
function openModal(title, html, onMount) {
  document.getElementById('modalTitle').textContent = title;
  const body = document.getElementById('modalBody');
  body.innerHTML = html;
  document.getElementById('adminModal').hidden = false;
  if (typeof onMount === 'function') onMount(body);
}

function closeModal() {
  document.getElementById('adminModal').hidden = true;
  document.getElementById('modalBody').innerHTML = '';
}

function openMediaPicker(onSelectUrl) {
  const tiles = state.media.length
    ? state.media.map(m => `
        <button type="button" class="media-tile" data-pick-url="${esc(m.url)}" style="cursor:pointer;text-align:left;border:1px solid var(--border-soft);">
          <img src="${esc(m.url)}" alt="${esc(m.filename)}">
          <div class="media-tile-meta">${esc(m.filename)}</div>
        </button>
      `).join('')
    : '<p style="color:var(--muted);">Henüz R2 medyanız yok. Önce "Medya & Güvenlik" sekmesinden görsel yükleyin veya manuel URL girin.</p>';

  const pickerOverlay = document.createElement('div');
  pickerOverlay.className = 'admin-modal';
  pickerOverlay.style.zIndex = '140';
  pickerOverlay.innerHTML = `
    <div class="modal-backdrop"></div>
    <div class="modal-box">
      <div class="modal-head">
        <h3>R2 Medya Kütüphanesinden Seç</h3>
        <button type="button" class="btn-icon" data-close-picker>×</button>
      </div>
      <div class="media-grid">${tiles}</div>
    </div>
  `;
  document.body.appendChild(pickerOverlay);

  const destroy = () => pickerOverlay.remove();
  pickerOverlay.querySelector('.modal-backdrop').addEventListener('click', destroy);
  pickerOverlay.querySelector('[data-close-picker]').addEventListener('click', destroy);
  pickerOverlay.querySelectorAll('[data-pick-url]').forEach(btn => {
    btn.addEventListener('click', () => {
      onSelectUrl(btn.dataset.pickUrl);
      destroy();
    });
  });
}

/* ==================== WEBP RESIZER (HD STANDARD FORMATS) ==================== */
const MEDIA_FORMAT_PRESETS = {
  '16x10': { width: 1600, height: 1000, thumbWidth: 640, thumbHeight: 400 },
  '3x2': { width: 1440, height: 960, thumbWidth: 600, thumbHeight: 400 },
  '3x4': { width: 900, height: 1200, thumbWidth: 450, thumbHeight: 600 },
  '1x1': { width: 800, height: 800, thumbWidth: 400, thumbHeight: 400 },
  free: { maxSide: 1920, thumbMaxSide: 640 }
};

async function convertFileToWebP(file, options = {}) {
  const { targetWidth = 0, targetHeight = 0, maxSide = 1920, quality = 0.88 } = options;
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      let width = srcW;
      let height = srcH;
      let sx = 0;
      let sy = 0;
      let sWidth = srcW;
      let sHeight = srcH;

      if (targetWidth > 0 && targetHeight > 0) {
        width = targetWidth;
        height = targetHeight;
        const targetRatio = targetWidth / targetHeight;
        const srcRatio = srcW / srcH;
        if (srcRatio > targetRatio) {
          sWidth = Math.max(1, Math.round(srcH * targetRatio));
          sx = Math.max(0, Math.round((srcW - sWidth) / 2));
        } else {
          sHeight = Math.max(1, Math.round(srcW / targetRatio));
          sy = Math.max(0, Math.round((srcH - sHeight) / 2));
        }
      } else if (width > maxSide || height > maxSide) {
        const scale = Math.min(maxSide / width, maxSide / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error('WebP conversion failed'));
        resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' }));
      }, 'image/webp', quality);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Görsel okunamadı'));
    };
    img.src = objectUrl;
  });
}

async function uploadImage(file, preset, folder) {
  const [main, thumb] = await Promise.all([
    convertFileToWebP(file, {
      targetWidth: preset.width || 0,
      targetHeight: preset.height || 0,
      maxSide: preset.maxSide || 1920,
      quality: 0.88
    }),
    convertFileToWebP(file, {
      targetWidth: preset.thumbWidth || 0,
      targetHeight: preset.thumbHeight || 0,
      maxSide: preset.thumbMaxSide || 640,
      quality: 0.82
    })
  ]);
  const form = new FormData();
  form.append('folder', folder);
  form.append('file', main);
  form.append('thumb', thumb);
  const res = await api('/api/admin/media', { method: 'POST', body: form });
  if (!res.ok) throw new Error(res.error || `${file.name} yüklenemedi`);
  state.media.unshift({ key: res.key, url: res.url, filename: res.filename });
  return res;
}

/* ==================== MERGED VIEW HELPERS ==================== */
function getMergedProjects() {
  const map = new Map();
  PROJECTS.forEach((p, idx) => {
    map.set(p.id, { ...p, sortOrder: idx, isStatic: true, isHidden: false, isDeleted: false });
  });
  state.dbProjects.forEach(p => {
    const prev = map.get(p.id) || {};
    map.set(p.id, {
      ...prev,
      ...p,
      isStatic: Boolean(prev.isStatic),
      inDb: true
    });
  });
  return Array.from(map.values()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function getMergedCollections() {
  const map = new Map();
  PRODUCT_COLLECTIONS.forEach((c, idx) => {
    map.set(c.id, { ...c, sortOrder: idx, isStatic: true, isHidden: false, isDeleted: false });
  });
  state.dbCollections.forEach(c => {
    const prev = map.get(c.id) || {};
    map.set(c.id, {
      ...prev,
      ...c,
      isStatic: Boolean(prev.isStatic),
      inDb: true
    });
  });
  return Array.from(map.values()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function getMergedStudioItems() {
  const map = new Map();
  FURNITURE_CATALOG.forEach((item, idx) => {
    map.set(item.id, { ...item, sortOrder: idx, isStatic: true, isHidden: false, isDeleted: false });
  });
  state.dbStudioItems.forEach(item => {
    const prev = map.get(item.id) || {};
    map.set(item.id, {
      ...prev,
      ...item,
      isStatic: Boolean(prev.isStatic),
      inDb: true
    });
  });
  return Array.from(map.values()).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

/* ==================== LOAD ALL ==================== */
async function loadAllData() {
  const [cfgRes, projRes, collRes, studioRes, inqRes, mediaRes, sessRes] = await Promise.all([
    api('/api/admin/site-config'),
    api('/api/admin/projects'),
    api('/api/admin/collections'),
    api('/api/admin/studio-items'),
    api('/api/admin/inquiries'),
    api('/api/admin/media'),
    api('/api/admin/session')
  ]);

  if (cfgRes.ok) {
    state.siteConfig = {
      layout: cfgRes.layout || { sections: [], customSections: [] },
      texts: cfgRes.texts || {},
      brandTheme: cfgRes.brandTheme || {},
      references: Array.isArray(cfgRes.references) ? cfgRes.references : []
    };
  }
  if (projRes.ok) state.dbProjects = projRes.projects || [];
  if (collRes.ok) state.dbCollections = collRes.collections || [];
  if (studioRes.ok) state.dbStudioItems = studioRes.studioItems || [];
  if (inqRes.ok) state.inquiries = inqRes.inquiries || [];
  if (mediaRes.ok) state.media = mediaRes.assets || [];
  if (sessRes.authenticated) state.session = sessRes;

  renderAll();
}

function renderAll() {
  renderInquiries();
  renderProjects();
  renderCollections();
  renderStudioItems();
  renderLayoutList();
  renderThemeForm();
  renderReferencesAdmin();
  renderTextGroups();
  renderMediaGrid();
  renderSecurityStatus();
}

/* ==================== 1. INQUIRIES ==================== */
function renderInquiries() {
  const listEl = document.getElementById('inquiriesList');
  const filter = document.getElementById('inquiryStatusFilter')?.value || 'all';
  const badge = document.getElementById('badgeNewLeads');

  const newCount = state.inquiries.filter(i => i.status === 'new').length;
  if (badge) {
    badge.textContent = String(newCount);
    badge.hidden = newCount === 0;
  }

  const items = filter === 'all'
    ? state.inquiries
    : state.inquiries.filter(i => i.status === filter);

  if (!items.length) {
    listEl.innerHTML = '<div class="surface-box" style="color:var(--muted);">Seçili filtrede müşteri talebi bulunmuyor.</div>';
    return;
  }

  const statusLabels = { new: 'Yeni', contacted: 'Görüşüldü', quoted: 'Teklif Verildi', archived: 'Arşiv' };
  const sourceLabels = { wizard: 'Keşif Sihirbazı', contact_form: 'İletişim Formu', '3d_studio': '3D Oda Stüdyosu' };

  listEl.innerHTML = items.map(item => `
    <div class="cms-card" data-inq-id="${esc(item.id)}">
      <div class="cms-card-body">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;">
          <div>
            <strong style="font-size:15px;">${esc(item.client_name)}</strong>
            <span class="pill" style="margin-left:8px;">${esc(sourceLabels[item.source] || item.source)}</span>
            <span class="pill ${item.status === 'new' ? 'pill-warn' : 'pill-ok'}" style="margin-left:6px;">${esc(statusLabels[item.status] || item.status)}</span>
          </div>
          <span class="cms-card-meta">${esc((item.created_at || '').slice(0, 16).replace('T', ' '))}</span>
        </div>
        <div class="cms-card-meta">
          Tel: <strong>${esc(item.phone || '-')}</strong> • Şehir: ${esc(item.city || '-')} • Mekan: ${esc(item.project_type || '-')} (~${esc(item.area_m2 || '-')} m²)
        </div>
        ${item.notes ? `<p style="margin:4px 0;white-space:pre-line;color:var(--text);font-size:13px;">${esc(item.notes)}</p>` : ''}
        ${item.design_token ? `<div><a href="/3d-studyo/?design=${encodeURIComponent(item.design_token)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">3D Tasarımı Sahnede Aç ↗</a></div>` : ''}
        <div class="cms-card-actions">
          <select class="input-sm js-inq-status">
            ${Object.entries(statusLabels).map(([k, l]) => `<option value="${k}" ${item.status === k ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <input type="text" class="input-sm js-inq-note" value="${esc(item.admin_note || '')}" placeholder="Mimar notu ekle..." style="flex:1;min-width:200px;">
          <button type="button" class="btn btn-primary btn-sm js-inq-save">Kaydet</button>
          <button type="button" class="btn btn-danger btn-sm js-inq-del">Sil</button>
        </div>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-inq-id]').forEach(card => {
    const id = card.dataset.inqId;
    card.querySelector('.js-inq-save').addEventListener('click', async () => {
      const status = card.querySelector('.js-inq-status').value;
      const adminNote = card.querySelector('.js-inq-note').value;
      const res = await api('/api/admin/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, adminNote })
      });
      if (!res.ok) return showToast(res.error || 'Kaydedilemedi', true);
      showToast('Talep durumu güncellendi');
      loadAllData();
    });
    card.querySelector('.js-inq-del').addEventListener('click', async () => {
      if (!confirm('Bu talep kaydı kalıcı olarak silinsin mi?')) return;
      const res = await api(`/api/admin/inquiries?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) return showToast(res.error || 'Silinemedi', true);
      showToast('Talep silindi');
      loadAllData();
    });
  });
}

/* ==================== 2. PROJECTS ==================== */
function renderProjects() {
  const listEl = document.getElementById('projectsAdminList');
  const projects = getMergedProjects();
  listEl.innerHTML = projects.map(p => `
    <div class="cms-card ${p.isHidden ? 'is-hidden' : ''} ${p.isDeleted ? 'is-deleted' : ''}" data-proj-id="${esc(p.id)}">
      <div class="cms-card-thumb">
        <img src="${esc(imageSrc(p.coverImage))}" alt="${esc(p.title)}">
      </div>
      <div class="cms-card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="pill">${esc(p.categoryLabel || p.category)}</span>
          ${p.inDb ? '<span class="pill pill-ok">CMS Kayıtlı</span>' : '<span class="pill">Varsayılan</span>'}
          ${p.isHidden ? '<span class="pill pill-warn">Gizli</span>' : ''}
          ${p.isDeleted ? '<span class="pill pill-warn">Silindi</span>' : ''}
        </div>
        <h4 class="cms-card-title">${esc(p.title)}</h4>
        <div class="cms-card-meta">${esc(p.location)} • ${esc(p.year)} • ${esc(p.areaM2)}</div>
        <div class="cms-card-actions">
          <button type="button" class="btn btn-outline btn-sm js-edit-proj">Düzenle</button>
          ${p.isDeleted
            ? '<button type="button" class="btn btn-primary btn-sm js-restore-proj">Geri Yükle</button>'
            : '<button type="button" class="btn btn-danger btn-sm js-del-proj">Sil</button>'}
        </div>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-proj-id]').forEach(card => {
    const id = card.dataset.projId;
    const item = projects.find(p => p.id === id);
    card.querySelector('.js-edit-proj').addEventListener('click', () => openProjectModal(item));
    const restoreBtn = card.querySelector('.js-restore-proj');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', async () => {
        const res = await api('/api/admin/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'restore', id })
        });
        if (!res.ok) return showToast(res.error || 'Geri yüklenemedi', true);
        showToast('Proje geri yüklendi');
        loadAllData();
      });
    }
    const delBtn = card.querySelector('.js-del-proj');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (!confirm(`"${item.title}" projesi silinsin mi?`)) return;
        const res = await api(`/api/admin/projects?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return showToast(res.error || 'Silinemedi', true);
        showToast('Proje gizlendi / silindi');
        loadAllData();
      });
    }
  });
}

function openProjectModal(item = null) {
  const p = item || {
    id: '',
    title: '',
    category: 'residential',
    categoryLabel: 'Konut & Villa',
    location: 'Meram / Konya',
    year: '2026',
    areaM2: '240 m²',
    summary: '',
    scope: 'Konsept & Anahtar Teslim Uygulama',
    materials: [],
    coverImage: '',
    images: [],
    sortOrder: 0,
    isHidden: false
  };

  openModal(item ? `Projeyi Düzenle: ${p.title}` : 'Yeni Proje Ekle', `
    <form id="projModalForm">
      <div class="form-grid">
        <div class="field"><label>Proje Başlığı *</label><input type="text" id="pmTitle" value="${esc(p.title)}" required></div>
        <div class="field">
          <label>Kategori</label>
          <select id="pmCat">
            ${PROJECT_CATEGORIES_FOR_ADMIN.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Kategori Etiketi</label><input type="text" id="pmCatLabel" value="${esc(p.categoryLabel)}"></div>
        <div class="field"><label>Konum</label><input type="text" id="pmLocation" value="${esc(p.location)}"></div>
        <div class="field"><label>Yıl</label><input type="text" id="pmYear" value="${esc(p.year)}"></div>
        <div class="field"><label>Alan (m²)</label><input type="text" id="pmArea" value="${esc(p.areaM2)}"></div>
      </div>
      <div class="field"><label>Kapsam</label><input type="text" id="pmScope" value="${esc(p.scope)}"></div>
      <div class="field"><label>Özet Açıklama</label><textarea id="pmSummary" rows="3">${esc(p.summary)}</textarea></div>
      <div class="field"><label>Kullanılan Malzemeler (virgülle ayırın)</label><input type="text" id="pmMaterials" value="${esc((p.materials || []).join(', '))}"></div>
      <div class="field">
        <label>Kapak Görseli URL</label>
        <div style="display:flex;gap:8px;">
          <input type="text" id="pmCover" value="${esc(p.coverImage)}">
          <button type="button" class="btn btn-outline btn-sm" id="pmPickCover">Medyadan Seç</button>
        </div>
      </div>
      <div class="field">
        <label>Galeri Görselleri (her satıra bir URL)</label>
        <textarea id="pmImages" rows="3">${esc((p.images || []).join('\n'))}</textarea>
        <button type="button" class="btn btn-outline btn-sm" id="pmAddGalleryImg" style="margin-top:6px;">+ Medyadan Galeriye Ekle</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Sıra</label><input type="number" id="pmSort" value="${esc(p.sortOrder ?? 0)}"></div>
        <div class="field" style="display:flex;align-items:center;gap:8px;padding-top:22px;">
          <input type="checkbox" id="pmHidden" style="width:auto;" ${p.isHidden ? 'checked' : ''}>
          <label for="pmHidden" style="margin:0;">Canlı sitede gizle</label>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button type="button" class="btn btn-outline" id="pmCancel">İptal</button>
        <button type="submit" class="btn btn-primary">Kaydet</button>
      </div>
    </form>
  `, (root) => {
    root.querySelector('#pmCancel').addEventListener('click', closeModal);
    root.querySelector('#pmPickCover').addEventListener('click', () => {
      openMediaPicker(url => { root.querySelector('#pmCover').value = url; });
    });
    root.querySelector('#pmAddGalleryImg').addEventListener('click', () => {
      openMediaPicker(url => {
        const ta = root.querySelector('#pmImages');
        ta.value = ta.value.trim() ? `${ta.value.trim()}\n${url}` : url;
      });
    });
    root.querySelector('#projModalForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const catSel = root.querySelector('#pmCat');
      const payload = {
        id: p.id || undefined,
        title: root.querySelector('#pmTitle').value,
        category: catSel.value,
        categoryLabel: root.querySelector('#pmCatLabel').value || catSel.options[catSel.selectedIndex].text,
        location: root.querySelector('#pmLocation').value,
        year: root.querySelector('#pmYear').value,
        areaM2: root.querySelector('#pmArea').value,
        scope: root.querySelector('#pmScope').value,
        summary: root.querySelector('#pmSummary').value,
        materials: root.querySelector('#pmMaterials').value.split(',').map(s => s.trim()).filter(Boolean),
        coverImage: root.querySelector('#pmCover').value.trim(),
        images: root.querySelector('#pmImages').value.split(/\n+/).map(s => s.trim()).filter(Boolean),
        sortOrder: Number(root.querySelector('#pmSort').value) || 0,
        isHidden: root.querySelector('#pmHidden').checked
      };
      const res = await api('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return showToast(res.error || 'Kaydedilemedi', true);
      closeModal();
      showToast('Proje kaydedildi');
      loadAllData();
    });
  });
}

/* ==================== 3. COLLECTIONS ==================== */
function renderCollections() {
  const listEl = document.getElementById('collectionsAdminList');
  const cols = getMergedCollections();
  listEl.innerHTML = cols.map(c => `
    <div class="cms-card ${c.isHidden ? 'is-hidden' : ''} ${c.isDeleted ? 'is-deleted' : ''}" data-coll-id="${esc(c.id)}">
      <div class="cms-card-thumb">
        <img src="${esc(imageSrc(c.image))}" alt="${esc(c.brand)}">
      </div>
      <div class="cms-card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="pill">${esc(c.origin)}</span>
          ${c.inDb ? '<span class="pill pill-ok">CMS Kayıtlı</span>' : '<span class="pill">Varsayılan</span>'}
          ${c.isHidden ? '<span class="pill pill-warn">Gizli</span>' : ''}
        </div>
        <h4 class="cms-card-title">${esc(c.brand)}</h4>
        <div class="cms-card-meta">${esc(c.tagline)}</div>
        <div class="cms-card-actions">
          <button type="button" class="btn btn-outline btn-sm js-edit-coll">Düzenle</button>
          ${c.isDeleted
            ? '<button type="button" class="btn btn-primary btn-sm js-restore-coll">Geri Yükle</button>'
            : '<button type="button" class="btn btn-danger btn-sm js-del-coll">Sil</button>'}
        </div>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-coll-id]').forEach(card => {
    const id = card.dataset.collId;
    const item = cols.find(c => c.id === id);
    card.querySelector('.js-edit-coll').addEventListener('click', () => openCollectionModal(item));
    const restoreBtn = card.querySelector('.js-restore-coll');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', async () => {
        const res = await api('/api/admin/collections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'restore', id })
        });
        if (!res.ok) return showToast(res.error || 'Geri yüklenemedi', true);
        showToast('Koleksiyon geri yüklendi');
        loadAllData();
      });
    }
    const delBtn = card.querySelector('.js-del-coll');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (!confirm(`"${item.brand}" koleksiyonu silinsin mi?`)) return;
        const res = await api(`/api/admin/collections?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return showToast(res.error || 'Silinemedi', true);
        showToast('Koleksiyon kaldırıldı');
        loadAllData();
      });
    }
  });
}

function mountSeriesEditor(host, subcategories = []) {
  let uploads = 0;
  const series = (subcategories || []).map(sub => ({
    name: String(sub?.name || ''),
    products: (sub?.models || []).map(normalizeProduct)
  }));

  function productRow(product, si, pi, count) {
    const src = product.image ? imageSrc(product.image) : '';
    return `
      <div class="product-row" data-si="${si}" data-pi="${pi}">
        <label class="product-photo" title="Fotoğraf yükle">
          ${src ? `<img src="${esc(src)}" alt="">` : '<span>Fotoğraf</span>'}
          <input type="file" accept="image/*" data-act="photo" aria-label="${esc(product.name || 'Ürün')} fotoğrafı">
        </label>
        <div class="product-fields">
          <input type="text" data-field="name" value="${esc(product.name)}" placeholder="Ürün adı" maxlength="160" aria-label="Ürün adı">
          <input type="text" data-field="note" value="${esc(product.note)}" placeholder="Kısa açıklama (isteğe bağlı)" maxlength="400" aria-label="Kısa açıklama">
        </div>
        <div class="product-actions">
          <button type="button" class="btn-text" data-act="up" ${pi === 0 ? 'disabled' : ''}>Yukarı</button>
          <button type="button" class="btn-text" data-act="down" ${pi === count - 1 ? 'disabled' : ''}>Aşağı</button>
          ${product.image ? '<button type="button" class="btn-text" data-act="clear-photo">Fotoğrafı kaldır</button>' : ''}
          <button type="button" class="btn-text btn-text-danger" data-act="remove">Sil</button>
        </div>
      </div>
    `;
  }

  function render() {
    host.innerHTML = series.map((entry, si) => `
      <fieldset class="series-block" data-series="${si}">
        <div class="series-head">
          <input type="text" data-series-name value="${esc(entry.name)}" placeholder="Seri adı" maxlength="160" aria-label="Seri adı">
          <button type="button" class="btn-text btn-text-danger" data-act="remove-series">Seriyi sil</button>
        </div>
        ${entry.products.map((product, pi) => productRow(product, si, pi, entry.products.length)).join('')}
        <button type="button" class="btn btn-outline btn-sm" data-act="add-product">+ Ürün Ekle</button>
      </fieldset>
    `).join('');
  }

  host.addEventListener('input', (event) => {
    const si = Number(event.target.closest('[data-series]')?.dataset.series);
    if (event.target.matches('[data-series-name]')) series[si].name = event.target.value;
    const row = event.target.closest('.product-row');
    if (row && event.target.dataset.field) {
      series[si].products[Number(row.dataset.pi)][event.target.dataset.field] = event.target.value;
    }
  });

  host.addEventListener('click', (event) => {
    const act = event.target.closest('button[data-act]')?.dataset.act;
    if (!act) return;
    const si = Number(event.target.closest('[data-series]').dataset.series);
    const products = series[si].products;
    const pi = Number(event.target.closest('.product-row')?.dataset.pi);
    if (act === 'remove-series') {
      if (products.length && !confirm(`"${series[si].name}" serisi ve içindeki ${products.length} ürün listeden çıkarılsın mı?`)) return;
      series.splice(si, 1);
    }
    if (act === 'add-product') products.push({ name: '', image: '', note: '' });
    if (act === 'remove') products.splice(pi, 1);
    if (act === 'clear-photo') products[pi].image = '';
    if (act === 'up') products.splice(pi - 1, 0, products.splice(pi, 1)[0]);
    if (act === 'down') products.splice(pi + 1, 0, products.splice(pi, 1)[0]);
    render();
    if (act === 'add-product') {
      host.querySelector(`.product-row[data-si="${si}"][data-pi="${products.length - 1}"] [data-field="name"]`)?.focus();
    }
  });

  host.addEventListener('change', async (event) => {
    if (event.target.dataset.act !== 'photo') return;
    const file = event.target.files?.[0];
    if (!file) return;
    const row = event.target.closest('.product-row');
    const product = series[Number(row.dataset.si)].products[Number(row.dataset.pi)];
    uploads += 1;
    row.classList.add('is-uploading');
    try {
      const asset = await uploadImage(file, MEDIA_FORMAT_PRESETS['16x10'], 'collections');
      product.image = asset.url;
      showToast('Fotoğraf yüklendi. Sitede görünmesi için Kaydet’e basın.');
    } catch (err) {
      showToast(err.message || 'Fotoğraf yüklenemedi', true);
    } finally {
      uploads -= 1;
      render();
    }
  });

  render();
  return {
    addSeries() {
      series.push({ name: '', products: [] });
      render();
      host.querySelector('.series-block:last-child [data-series-name]')?.focus();
    },
    isUploading: () => uploads > 0,
    hasUnnamed: () => series.some(s => !s.name.trim() || s.products.some(p => !p.name.trim())),
    read: () => series.map(s => ({ name: s.name, models: s.products }))
  };
}

function openCollectionModal(item = null) {
  const c = item || {
    id: '',
    brand: '',
    origin: 'Almanya',
    tagline: '',
    description: '',
    image: '',
    subcategories: [],
    sortOrder: 0,
    isHidden: false
  };
  openModal(item ? `Koleksiyon Düzenle: ${c.brand}` : 'Yeni Koleksiyon Ekle', `
    <form id="collModalForm">
      <div class="form-grid">
        <div class="field"><label>Marka / Koleksiyon Adı *</label><input type="text" id="cmBrand" value="${esc(c.brand)}" required></div>
        <div class="field"><label>Menşei</label><input type="text" id="cmOrigin" value="${esc(c.origin)}"></div>
      </div>
      <div class="field"><label>Kısa Slogan (Tagline)</label><input type="text" id="cmTagline" value="${esc(c.tagline)}"></div>
      <div class="field"><label>Açıklama</label><textarea id="cmDesc" rows="3">${esc(c.description)}</textarea></div>
      <div class="field">
        <label>Görsel URL</label>
        <div style="display:flex;gap:8px;">
          <input type="text" id="cmImg" value="${esc(c.image)}">
          <button type="button" class="btn btn-outline btn-sm" id="cmPickImg">Medyadan Seç</button>
        </div>
      </div>
      <div class="field">
        <label>Seriler ve Ürünler</label>
        <p class="field-hint">Fotoğraf eklenen ürün sitede kart olarak, fotoğrafsız ürün yalnızca ad olarak görünür.</p>
        <div id="cmSeries" class="series-editor"></div>
        <button type="button" class="btn btn-outline btn-sm" id="cmAddSeries">+ Seri Ekle</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Sıra</label><input type="number" id="cmSort" value="${esc(c.sortOrder ?? 0)}"></div>
        <div class="field" style="display:flex;align-items:center;gap:8px;padding-top:22px;">
          <input type="checkbox" id="cmHidden" style="width:auto;" ${c.isHidden ? 'checked' : ''}>
          <label for="cmHidden" style="margin:0;">Gizle</label>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button type="button" class="btn btn-outline" id="cmCancel">İptal</button>
        <button type="submit" class="btn btn-primary">Kaydet</button>
      </div>
    </form>
  `, (root) => {
    root.querySelector('#cmCancel').addEventListener('click', closeModal);
    root.querySelector('#cmPickImg').addEventListener('click', () => {
      openMediaPicker(url => { root.querySelector('#cmImg').value = url; });
    });
    const seriesEditor = mountSeriesEditor(root.querySelector('#cmSeries'), c.subcategories);
    root.querySelector('#cmAddSeries').addEventListener('click', seriesEditor.addSeries);
    root.querySelector('#collModalForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (seriesEditor.isUploading()) return showToast('Fotoğraf yükleniyor, birkaç saniye sonra kaydedin', true);
      if (seriesEditor.hasUnnamed()) return showToast('Adı boş olan seri veya ürün var. Ad yazın ya da silin.', true);
      const subcategories = seriesEditor.read();

      const res = await api('/api/admin/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: c.id || undefined,
          brand: root.querySelector('#cmBrand').value,
          origin: root.querySelector('#cmOrigin').value,
          tagline: root.querySelector('#cmTagline').value,
          description: root.querySelector('#cmDesc').value,
          image: root.querySelector('#cmImg').value.trim(),
          subcategories,
          sortOrder: Number(root.querySelector('#cmSort').value) || 0,
          isHidden: root.querySelector('#cmHidden').checked
        })
      });
      if (!res.ok) return showToast(res.error || 'Kaydedilemedi', true);
      closeModal();
      showToast('Koleksiyon kaydedildi');
      loadAllData();
    });
  });
}

/* ==================== 4. 3D STUDIO CATALOG ==================== */
function renderStudioItems() {
  const listEl = document.getElementById('studioAdminList');
  const items = getMergedStudioItems();

  listEl.innerHTML = items.map(it => `
    <div class="cms-card ${it.isHidden ? 'is-hidden' : ''} ${it.isDeleted ? 'is-deleted' : ''}" data-studio-id="${esc(it.id)}">
      <div class="cms-card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="pill">${it.brandLine === 'nolte' ? 'MODÜLER' : 'DORYA'}</span>
          <span class="pill">${esc(it.category)}</span>
          ${it.inDb ? '<span class="pill pill-ok">CMS Kayıtlı</span>' : '<span class="pill">Varsayılan</span>'}
          ${it.isHidden ? '<span class="pill pill-warn">Gizli</span>' : ''}
        </div>
        <h4 class="cms-card-title">${esc(it.nameTr)}</h4>
        <div class="cms-card-meta">${esc(it.specTr)}</div>
        <div class="cms-card-meta">Ölçü: ${Math.round((it.width || 1) * 100)} × ${Math.round((it.depth || 1) * 100)} × ${Math.round((it.height || 1) * 100)} cm • Geometri: ${esc(it.modelType)}</div>
        <div class="cms-card-actions">
          <button type="button" class="btn btn-outline btn-sm js-edit-studio">Düzenle</button>
          ${it.isDeleted
            ? '<button type="button" class="btn btn-primary btn-sm js-restore-studio">Geri Yükle</button>'
            : '<button type="button" class="btn btn-danger btn-sm js-del-studio">Sil</button>'}
        </div>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-studio-id]').forEach(card => {
    const id = card.dataset.studioId;
    const item = items.find(i => i.id === id);
    card.querySelector('.js-edit-studio').addEventListener('click', () => openStudioModal(item));
    const restoreBtn = card.querySelector('.js-restore-studio');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', async () => {
        const res = await api('/api/admin/studio-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'restore', id })
        });
        if (!res.ok) return showToast(res.error || 'Geri yüklenemedi', true);
        showToast('Modül geri yüklendi');
        loadAllData();
      });
    }
    const delBtn = card.querySelector('.js-del-studio');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (!confirm(`"${item.nameTr}" 3D modülü kaldırılsın mı?`)) return;
        const res = await api(`/api/admin/studio-items?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return showToast(res.error || 'Silinemedi', true);
        showToast('3D Modül silindi');
        loadAllData();
      });
    }
  });
}

function openStudioModal(item = null) {
  const it = item || {
    id: '',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'sofa-3seat',
    nameTr: '',
    nameEn: '',
    specTr: '',
    specEn: '',
    width: 2.2,
    depth: 0.95,
    height: 0.85,
    compatibleRooms: ['living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    isFloorCover: false,
    sortOrder: 0,
    isHidden: false
  };

  openModal(item ? `3D Modül Düzenle: ${it.nameTr}` : 'Yeni 3D Modül Ekle', `
    <form id="studioModalForm">
      <div class="form-grid">
        <div class="field">
          <label>Marka Hattı</label>
          <select id="smBrand">
            <option value="dorya" ${it.brandLine === 'dorya' ? 'selected' : ''}>Dorya Özel Üretim</option>
            <option value="nolte" ${it.brandLine === 'nolte' ? 'selected' : ''}>Modüler mutfak / gardırop</option>
          </select>
        </div>
        <div class="field">
          <label>Kategori</label>
          <select id="smCat">
            <option value="kitchen" ${it.category === 'kitchen' ? 'selected' : ''}>Mutfak</option>
            <option value="living" ${it.category === 'living' ? 'selected' : ''}>Salon</option>
            <option value="dining" ${it.category === 'dining' ? 'selected' : ''}>Yemek Alanı</option>
            <option value="bedroom" ${it.category === 'bedroom' ? 'selected' : ''}>Yatak / Giyinme</option>
          </select>
        </div>
        <div class="field">
          <label>3D Geometri Kalıbı</label>
          <select id="smModel">
            ${STUDIO_MODEL_TYPES.map(m => `<option value="${m.id}" ${it.modelType === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Modül Adı (TR) *</label><input type="text" id="smNameTr" value="${esc(it.nameTr)}" required></div>
        <div class="field"><label>Modül Adı (EN)</label><input type="text" id="smNameEn" value="${esc(it.nameEn)}"></div>
        <div class="field"><label>Özellik Metni (TR)</label><input type="text" id="smSpecTr" value="${esc(it.specTr)}"></div>
        <div class="field"><label>Özellik Metni (EN)</label><input type="text" id="smSpecEn" value="${esc(it.specEn)}"></div>
        <div class="field"><label>Genişlik (metre)</label><input type="number" step="0.05" min="0.35" max="6" id="smWidth" value="${esc(it.width)}"></div>
        <div class="field"><label>Derinlik (metre)</label><input type="number" step="0.05" min="0.35" max="5" id="smDepth" value="${esc(it.depth)}"></div>
        <div class="field"><label>Yükseklik (metre)</label><input type="number" step="0.05" min="0.02" max="3.5" id="smHeight" value="${esc(it.height)}"></div>
        <div class="field"><label>Sıra</label><input type="number" id="smSort" value="${esc(it.sortOrder ?? 0)}"></div>
      </div>
      <div class="field">
        <label>Uyumlu Oda Tipi Önerileri</label>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          ${ROOM_TYPES_FOR_ADMIN.map(r => `
            <label style="display:inline-flex;align-items:center;gap:6px;font-weight:400;color:var(--text);">
              <input type="checkbox" class="js-sm-room" value="${r.id}" style="width:auto;" ${(it.compatibleRooms || []).includes(r.id) ? 'checked' : ''}>
              ${esc(r.label)}
            </label>
          `).join('')}
        </div>
      </div>
      <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:8px;">
        <label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" id="smFloor" style="width:auto;" ${it.isFloorCover ? 'checked' : ''}> Zemin Kaplaması (Halı vb. — üzerine eşya konabilir)</label>
        <label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" id="smHidden" style="width:auto;" ${it.isHidden ? 'checked' : ''}> Katalogda Gizle</label>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button type="button" class="btn btn-outline" id="smCancel">İptal</button>
        <button type="submit" class="btn btn-primary">Kaydet</button>
      </div>
    </form>
  `, (root) => {
    root.querySelector('#smCancel').addEventListener('click', closeModal);
    root.querySelector('#studioModalForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const compatibleRooms = Array.from(root.querySelectorAll('.js-sm-room:checked')).map(c => c.value);
      const res = await api('/api/admin/studio-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: it.id || undefined,
          brandLine: root.querySelector('#smBrand').value,
          category: root.querySelector('#smCat').value,
          modelType: root.querySelector('#smModel').value,
          nameTr: root.querySelector('#smNameTr').value,
          nameEn: root.querySelector('#smNameEn').value,
          specTr: root.querySelector('#smSpecTr').value,
          specEn: root.querySelector('#smSpecEn').value,
          width: Number(root.querySelector('#smWidth').value) || 1.5,
          depth: Number(root.querySelector('#smDepth').value) || 0.8,
          height: Number(root.querySelector('#smHeight').value) || 0.9,
          compatibleRooms,
          isFloorCover: root.querySelector('#smFloor').checked,
          sortOrder: Number(root.querySelector('#smSort').value) || 0,
          isHidden: root.querySelector('#smHidden').checked
        })
      });
      if (!res.ok) return showToast(res.error || 'Kaydedilemedi', true);
      closeModal();
      showToast('3D Stüdyo modülü kaydedildi');
      loadAllData();
    });
  });
}

/* ==================== 5. LAYOUT & CUSTOM SECTIONS ==================== */
function ensureWorkingSections() {
  const current = Array.isArray(state.siteConfig.layout?.sections) && state.siteConfig.layout.sections.length
    ? [...state.siteConfig.layout.sections]
    : CMS_DEFAULT_SECTIONS.map(s => ({ id: s.id, label: s.label, visible: true, isCustom: false }));
  state.siteConfig.layout = {
    sections: current,
    customSections: [...(state.siteConfig.layout?.customSections || [])]
  };
  return state.siteConfig.layout;
}

function renderLayoutList() {
  const listEl = document.getElementById('layoutList');
  const layout = ensureWorkingSections();

  listEl.innerHTML = layout.sections.map((sec, idx) => `
    <div class="layout-row" data-sec-idx="${idx}">
      <div class="layout-row-info">
        <span class="pill">#${idx + 1}</span>
        <div>
          <strong>${esc(sec.label || sec.id)}</strong>
          <div class="cms-card-meta">${esc(sec.id)} ${sec.isCustom ? '• Özel Bölüm' : ''}</div>
        </div>
      </div>
      <div class="layout-row-actions">
        <button type="button" class="btn btn-outline btn-sm js-move-up" ${idx === 0 ? 'disabled' : ''}>↑ Yukarı</button>
        <button type="button" class="btn btn-outline btn-sm js-move-down" ${idx === layout.sections.length - 1 ? 'disabled' : ''}>↓ Aşağı</button>
        <label style="display:inline-flex;align-items:center;gap:6px;margin:0 8px;">
          <input type="checkbox" class="js-sec-vis" style="width:auto;" ${sec.visible !== false ? 'checked' : ''}> Göster
        </label>
        ${sec.isCustom ? '<button type="button" class="btn btn-outline btn-sm js-edit-custom">Düzenle</button><button type="button" class="btn btn-danger btn-sm js-del-custom">Sil</button>' : ''}
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-sec-idx]').forEach(row => {
    const idx = Number(row.dataset.secIdx);
    const sec = layout.sections[idx];
    row.querySelector('.js-move-up').addEventListener('click', () => {
      if (idx === 0) return;
      const tmp = layout.sections[idx - 1];
      layout.sections[idx - 1] = sec;
      layout.sections[idx] = tmp;
      renderLayoutList();
    });
    row.querySelector('.js-move-down').addEventListener('click', () => {
      if (idx >= layout.sections.length - 1) return;
      const tmp = layout.sections[idx + 1];
      layout.sections[idx + 1] = sec;
      layout.sections[idx] = tmp;
      renderLayoutList();
    });
    row.querySelector('.js-sec-vis').addEventListener('change', (e) => {
      sec.visible = e.target.checked;
    });
    const editBtn = row.querySelector('.js-edit-custom');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        const customObj = layout.customSections.find(c => c.id === sec.id);
        if (customObj) openCustomSectionModal(customObj);
      });
    }
    const delBtn = row.querySelector('.js-del-custom');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        layout.sections = layout.sections.filter(s => s.id !== sec.id);
        layout.customSections = layout.customSections.filter(c => c.id !== sec.id);
        renderLayoutList();
      });
    }
  });
}

function openCustomSectionModal(existing = null) {
  const layout = ensureWorkingSections();
  const c = existing || {
    id: '',
    eyebrow: { tr: '', en: '' },
    title: { tr: '', en: '' },
    subtitle: { tr: '', en: '' },
    body: { tr: '', en: '' },
    img: '',
    ctaLabel: { tr: '', en: '' },
    ctaUrl: '#iletisim',
    surface: 'default'
  };

  openModal(existing ? 'Özel Bölümü Düzenle' : 'Yeni Özel Sayfa Bölümü Ekle', `
    <form id="customSecForm">
      <div class="bi-row">
        <div class="field"><label>Üst Küçük Başlık (TR)</label><input type="text" id="csEyeTr" value="${esc(c.eyebrow?.tr || '')}"></div>
        <div class="field"><label>Üst Küçük Başlık (EN)</label><input type="text" id="csEyeEn" value="${esc(c.eyebrow?.en || '')}"></div>
      </div>
      <div class="bi-row">
        <div class="field"><label>Başlık (TR) *</label><input type="text" id="csTitleTr" value="${esc(c.title?.tr || '')}" required></div>
        <div class="field"><label>Başlık (EN)</label><input type="text" id="csTitleEn" value="${esc(c.title?.en || '')}"></div>
      </div>
      <div class="bi-row">
        <div class="field"><label>Alt Başlık (TR)</label><input type="text" id="csSubTr" value="${esc(c.subtitle?.tr || '')}"></div>
        <div class="field"><label>Alt Başlık (EN)</label><input type="text" id="csSubEn" value="${esc(c.subtitle?.en || '')}"></div>
      </div>
      <div class="bi-row">
        <div class="field"><label>İçerik Paragrafları (TR)</label><textarea id="csBodyTr" rows="4">${esc(c.body?.tr || '')}</textarea></div>
        <div class="field"><label>İçerik Paragrafları (EN)</label><textarea id="csBodyEn" rows="4">${esc(c.body?.en || '')}</textarea></div>
      </div>
      <div class="field">
        <label>Görsel URL (İsteğe bağlı)</label>
        <div style="display:flex;gap:8px;">
          <input type="text" id="csImg" value="${esc(c.img || '')}">
          <button type="button" class="btn btn-outline btn-sm" id="csPickImg">Medyadan Seç</button>
        </div>
      </div>
      <div class="bi-row">
        <div class="field"><label>Buton Yazısı (TR)</label><input type="text" id="csCtaTr" value="${esc(c.ctaLabel?.tr || '')}"></div>
        <div class="field"><label>Buton Yazısı (EN)</label><input type="text" id="csCtaEn" value="${esc(c.ctaLabel?.en || '')}"></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Buton Hedefi</label><input type="text" id="csCtaUrl" value="${esc(c.ctaUrl || '#iletisim')}"></div>
        <div class="field">
          <label>Zemin Rengi</label>
          <select id="csSurface">
            <option value="default" ${c.surface === 'default' ? 'selected' : ''}>Obsidyen (Koyu)</option>
            <option value="elevated" ${c.surface === 'elevated' ? 'selected' : ''}>Vurgulu Yüzey</option>
          </select>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button type="button" class="btn btn-outline" id="csCancel">İptal</button>
        <button type="submit" class="btn btn-primary">Listeye Ekle (Sonra Düzeni Kaydet)</button>
      </div>
    </form>
  `, (root) => {
    root.querySelector('#csCancel').addEventListener('click', closeModal);
    root.querySelector('#csPickImg').addEventListener('click', () => {
      openMediaPicker(url => { root.querySelector('#csImg').value = url; });
    });
    root.querySelector('#customSecForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleTr = root.querySelector('#csTitleTr').value.trim();
      const newObj = {
        id: c.id || `custom-${Date.now().toString(36)}`,
        eyebrow: { tr: root.querySelector('#csEyeTr').value.trim(), en: root.querySelector('#csEyeEn').value.trim() },
        title: { tr: titleTr, en: root.querySelector('#csTitleEn').value.trim() || titleTr },
        subtitle: { tr: root.querySelector('#csSubTr').value.trim(), en: root.querySelector('#csSubEn').value.trim() },
        body: { tr: root.querySelector('#csBodyTr').value.trim(), en: root.querySelector('#csBodyEn').value.trim() },
        img: root.querySelector('#csImg').value.trim(),
        ctaLabel: { tr: root.querySelector('#csCtaTr').value.trim(), en: root.querySelector('#csCtaEn').value.trim() },
        ctaUrl: root.querySelector('#csCtaUrl').value.trim(),
        surface: root.querySelector('#csSurface').value
      };

      const existingIdx = layout.customSections.findIndex(x => x.id === newObj.id);
      if (existingIdx >= 0) {
        layout.customSections[existingIdx] = newObj;
        const secEntry = layout.sections.find(s => s.id === newObj.id);
        if (secEntry) secEntry.label = titleTr;
      } else {
        layout.customSections.push(newObj);
        layout.sections.push({ id: newObj.id, label: titleTr, visible: true, isCustom: true });
      }
      closeModal();
      renderLayoutList();
      showToast('Bölüm listeye eklendi — kalıcı olması için "Düzeni Kaydet"e basın');
    });
  });
}

/* ==================== 6. BRAND THEME & TEXTS ==================== */
function renderThemeForm() {
  const container = document.getElementById('brandThemeForm');
  const th = state.siteConfig.brandTheme || {};

  container.innerHTML = `
    <div class="field"><label>Ana Altın Rengi</label><input type="color" id="btGold" value="${esc(th.goldPrimary || '#c5a880')}"></div>
    <div class="field"><label>Açık Altın Vurgu</label><input type="color" id="btGoldLight" value="${esc(th.goldLight || '#dfcaa7')}"></div>
    <div class="field"><label>Zemin Rengi</label><input type="color" id="btBgCanvas" value="${esc(th.bgCanvas || '#090a0d')}"></div>
    <div class="field"><label>Kart Yüzey Rengi</label><input type="color" id="btBgSurface" value="${esc(th.bgSurface || '#111317')}"></div>
    <div class="field">
      <label>Hero Vitrin Görseli</label>
      <div style="display:flex;gap:6px;"><input type="text" id="btHeroImg" value="${esc(th.heroImage || '')}" placeholder="Varsayılan"><button type="button" class="btn btn-outline btn-sm" id="btPickHero">Seç</button></div>
    </div>
    <div class="field">
      <label>Hakkımızda Görseli</label>
      <div style="display:flex;gap:6px;"><input type="text" id="btAboutImg" value="${esc(th.aboutImage || '')}" placeholder="Varsayılan"><button type="button" class="btn btn-outline btn-sm" id="btPickAbout">Seç</button></div>
    </div>
    <div class="field"><label>WhatsApp Hattı</label><input type="text" id="btWhatsapp" value="${esc(th.whatsappPhone || STUDIO_PROFILE.whatsapp || '')}"></div>
    <div class="field"><label>Sabit Telefon</label><input type="text" id="btPhone" value="${esc(th.phone || STUDIO_PROFILE.phone || '')}"></div>
    <div class="field"><label>E-Posta</label><input type="text" id="btEmail" value="${esc(th.email || STUDIO_PROFILE.email || '')}"></div>
    <div class="field"><label>Showroom Adresi</label><input type="text" id="btAddress" value="${esc(th.address || STUDIO_PROFILE.address || '')}"></div>
    <div class="field"><label>Yıllık Deneyim Sayaç</label><input type="text" id="btStatExp" value="${esc(th.statExp || '25+')}"></div>
    <div class="field"><label>İmzalı Proje Sayaç</label><input type="text" id="btStatProj" value="${esc(th.statProjects || '21+')}"></div>
    <div class="field"><label>Kurumsal Referans Sayaç</label><input type="text" id="btStatRefs" value="${esc(th.statRefs || '28+')}"></div>
  `;

  container.querySelector('#btPickHero').addEventListener('click', () => {
    openMediaPicker(url => { container.querySelector('#btHeroImg').value = url; });
  });
  container.querySelector('#btPickAbout').addEventListener('click', () => {
    openMediaPicker(url => { container.querySelector('#btAboutImg').value = url; });
  });
}

function getWorkingReferences() {
  if (Array.isArray(state.siteConfig.references) && state.siteConfig.references.length > 0) {
    return state.siteConfig.references.map(r => ({ ...r }));
  }
  return REFERENCES.map((name, idx) => ({
    name,
    image: `/assets/images/referanslar/${(idx % 31) + 1}.webp`
  }));
}

function renderReferencesAdmin() {
  const list = document.getElementById('referencesAdminList');
  if (!list) return;
  const items = getWorkingReferences();
  state.siteConfig.references = items;

  list.innerHTML = items.map((ref, idx) => `
    <div class="layout-row js-ref-row" data-ref-idx="${idx}" style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:center;padding:8px 10px;">
      <input type="text" class="js-ref-name" value="${esc(ref.name)}" placeholder="Firma Adı">
      <div style="display:flex;gap:6px;">
        <input type="text" class="js-ref-img" value="${esc(ref.image || '')}" placeholder="/assets/images/referanslar/1.webp">
        <button type="button" class="btn btn-outline btn-sm js-ref-pick">Seç</button>
      </div>
      <div style="display:flex;gap:4px;">
        <button type="button" class="btn btn-outline btn-sm js-ref-up" ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn btn-danger btn-sm js-ref-del">×</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.js-ref-row').forEach(row => {
    const idx = Number(row.dataset.refIdx);
    row.querySelector('.js-ref-name').addEventListener('input', (e) => {
      state.siteConfig.references[idx].name = e.target.value;
    });
    row.querySelector('.js-ref-img').addEventListener('input', (e) => {
      state.siteConfig.references[idx].image = e.target.value;
    });
    row.querySelector('.js-ref-pick').addEventListener('click', () => {
      openMediaPicker(url => {
        state.siteConfig.references[idx].image = url;
        row.querySelector('.js-ref-img').value = url;
      });
    });
    row.querySelector('.js-ref-up').addEventListener('click', () => {
      if (idx <= 0) return;
      const arr = state.siteConfig.references;
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      renderReferencesAdmin();
    });
    row.querySelector('.js-ref-del').addEventListener('click', () => {
      state.siteConfig.references.splice(idx, 1);
      renderReferencesAdmin();
    });
  });
}

function renderTextGroups() {
  const container = document.getElementById('textGroupsContainer');
  const filter = (document.getElementById('textSearchInput')?.value || '').trim().toLowerCase();
  const overrides = state.siteConfig.texts || {};

  container.innerHTML = CMS_TEXT_GROUPS.map(group => {
    const visibleFields = group.fields.filter(f => {
      if (!filter) return true;
      const defTr = (TRANSLATIONS.tr[f.key] || '').toLowerCase();
      return f.label.toLowerCase().includes(filter) || f.key.toLowerCase().includes(filter) || defTr.includes(filter);
    });
    if (!visibleFields.length) return '';

    return `
      <div class="text-group-card">
        <h3>${esc(group.title)}</h3>
        ${visibleFields.map(f => {
          const cur = overrides[f.key] || { tr: '', en: '' };
          const defTr = TRANSLATIONS.tr[f.key] || '';
          const defEn = TRANSLATIONS.en[f.key] || '';
          if (f.multiline) {
            return `
              <div class="bi-row">
                <div class="field"><label>${esc(f.label)} (TR)</label><textarea class="js-txt-input" data-txt-key="${esc(f.key)}" data-txt-lang="tr" rows="2" placeholder="${esc(defTr)}">${esc(cur.tr || '')}</textarea></div>
                <div class="field"><label>${esc(f.label)} (EN)</label><textarea class="js-txt-input" data-txt-key="${esc(f.key)}" data-txt-lang="en" rows="2" placeholder="${esc(defEn)}">${esc(cur.en || '')}</textarea></div>
              </div>
            `;
          }
          return `
            <div class="bi-row">
              <div class="field"><label>${esc(f.label)} (TR)</label><input type="text" class="js-txt-input" data-txt-key="${esc(f.key)}" data-txt-lang="tr" value="${esc(cur.tr || '')}" placeholder="${esc(defTr)}"></div>
              <div class="field"><label>${esc(f.label)} (EN)</label><input type="text" class="js-txt-input" data-txt-key="${esc(f.key)}" data-txt-lang="en" value="${esc(cur.en || '')}" placeholder="${esc(defEn)}"></div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }).join('');
}

/* ==================== 7. MEDIA & SECURITY ==================== */
function renderMediaGrid() {
  const grid = document.getElementById('mediaGrid');
  if (!state.media.length) {
    grid.innerHTML = '<div style="color:var(--muted);">Henüz R2 üzerinde kayıtlı medya yok.</div>';
    return;
  }

  grid.innerHTML = state.media.map(asset => `
    <div class="media-tile" data-media-key="${esc(asset.key)}">
      <img src="${esc(asset.url)}" alt="${esc(asset.filename)}" loading="lazy">
      <div class="media-tile-meta">
        <div style="color:var(--text);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(asset.filename)}</div>
        <div>${Math.round((asset.size_bytes || 0) / 1024)} KB • ${esc(asset.folder)}</div>
      </div>
      <div class="media-tile-actions">
        <button type="button" class="btn btn-outline btn-sm js-copy-media" data-url="${esc(asset.url)}" style="flex:1;">URL Kopyala</button>
        <button type="button" class="btn btn-danger btn-sm js-del-media">Sil</button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.js-copy-media').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.url);
      showToast(`URL kopyalandı: ${btn.dataset.url}`);
    });
  });

  grid.querySelectorAll('[data-media-key]').forEach(tile => {
    const key = tile.dataset.mediaKey;
    tile.querySelector('.js-del-media').addEventListener('click', async () => {
      if (!confirm('Bu görseli R2 depolamadan silmek istediğinize emin misiniz?')) return;
      const res = await api(`/api/admin/media?key=${encodeURIComponent(key)}`, { method: 'DELETE' });
      if (!res.ok) return showToast(res.error || 'Silinemedi', true);
      showToast('Görsel silindi');
      loadAllData();
    });
  });
}

function renderSecurityStatus() {
  const box = document.getElementById('securityStatusBox');
  const s = state.session || {};
  box.innerHTML = `
    <div><strong>Oturum Sürümü:</strong> v${esc(s.sessionVersion || 1)}</div>
    <div><strong>Parola Kaynağı:</strong> ${s.hasCustomPassword ? 'Veritabanı Özel Parolası (PBKDF2-SHA256)' : 'Sunucu Ortam Parolası (ADMIN_PASSWORD)'}</div>
  `;
}

/* ==================== BOOTSTRAP & EVENTS ==================== */
async function init() {
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('loginError');
    errEl.hidden = true;
    const btn = document.getElementById('loginBtn');
    const btnLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Doğrulanıyor…';

    let res;
    try {
      const gate = await api('/api/admin/challenge');
      res = gate.ok
        ? await api('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password: document.getElementById('loginPassword').value,
            website: document.getElementById('loginWebsite').value,
            challenge: gate.challenge,
            nonce: await solveLoginChallenge(gate.challenge, gate.difficulty)
          })
        })
        : gate;
    } catch {
      res = { ok: false, error: 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.' };
    }
    btn.disabled = false;
    btn.textContent = btnLabel;

    if (!res.ok) {
      errEl.textContent = res.error || 'Giriş başarısız.';
      errEl.hidden = false;
      return;
    }

    document.getElementById('loginPassword').value = '';
    showAppShell();
    if (!state.session) loadAllData();
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await api('/api/admin/logout', { method: 'POST' });
    closeModal();
    state.session = null;
    showAuthGate();
  });

  document.getElementById('refreshAllBtn').addEventListener('click', loadAllData);

  document.getElementById('adminTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;
    state.activeTab = tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.hidden = p.dataset.panel !== tab;
      p.classList.toggle('active', p.dataset.panel === tab);
    });
  });

  document.getElementById('inquiryStatusFilter').addEventListener('change', renderInquiries);
  document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal(null));
  document.getElementById('addCollectionBtn').addEventListener('click', () => openCollectionModal(null));
  document.getElementById('addStudioItemBtn').addEventListener('click', () => openStudioModal(null));
  document.getElementById('addCustomSectionBtn').addEventListener('click', () => openCustomSectionModal(null));

  document.getElementById('saveLayoutBtn').addEventListener('click', async () => {
    const res = await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ layout: ensureWorkingSections() })
    });
    if (!res.ok) return showToast(res.error || 'Düzen kaydedilemedi', true);
    showToast('Sayfa düzeni kaydedildi');
    loadAllData();
  });

  document.getElementById('resetLayoutBtn').addEventListener('click', async () => {
    if (!confirm('Bölüm sıralaması ve özel bölümler varsayılana sıfırlansın mı?')) return;
    const res = await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset_layout' })
    });
    if (!res.ok) return showToast(res.error || 'Sıfırlanamadı', true);
    showToast('Sayfa düzeni sıfırlandı');
    loadAllData();
  });

  document.getElementById('saveThemeBtn').addEventListener('click', async () => {
    const brandTheme = {
      goldPrimary: document.getElementById('btGold').value,
      goldLight: document.getElementById('btGoldLight').value,
      bgCanvas: document.getElementById('btBgCanvas').value,
      bgSurface: document.getElementById('btBgSurface').value,
      heroImage: document.getElementById('btHeroImg').value.trim(),
      aboutImage: document.getElementById('btAboutImg').value.trim(),
      whatsappPhone: document.getElementById('btWhatsapp').value.trim(),
      phone: document.getElementById('btPhone').value.trim(),
      email: document.getElementById('btEmail').value.trim(),
      address: document.getElementById('btAddress').value.trim(),
      statExp: document.getElementById('btStatExp').value.trim(),
      statProjects: document.getElementById('btStatProj').value.trim(),
      statRefs: document.getElementById('btStatRefs').value.trim()
    };
    const res = await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brandTheme })
    });
    if (!res.ok) return showToast(res.error || 'Tema kaydedilemedi', true);
    showToast('Marka teması güncellendi');
    loadAllData();
  });

  document.getElementById('resetThemeBtn').addEventListener('click', async () => {
    if (!confirm('Tema ayarları varsayılana döndürülsün mü?')) return;
    await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset_theme' })
    });
    showToast('Tema sıfırlandı');
    loadAllData();
  });

  document.getElementById('addRefBtn')?.addEventListener('click', () => {
    const arr = getWorkingReferences();
    arr.unshift({ name: 'Yeni Kurumsal İş Ortağı', image: '/assets/images/referanslar/1.webp' });
    state.siteConfig.references = arr;
    renderReferencesAdmin();
  });

  document.getElementById('saveRefsBtn')?.addEventListener('click', async () => {
    const cleaned = getWorkingReferences()
      .map(r => ({ name: String(r.name || '').trim(), image: String(r.image || '').trim() }))
      .filter(r => r.name);
    const res = await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ references: cleaned })
    });
    if (!res.ok) return showToast(res.error || 'Referanslar kaydedilemedi', true);
    showToast('Kurumsal referanslar güncellendi');
    loadAllData();
  });

  document.getElementById('resetRefsBtn')?.addEventListener('click', async () => {
    if (!confirm('Kurumsal referans listesi varsayılana sıfırlansın mı?')) return;
    await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset_references' })
    });
    showToast('Referanslar sıfırlandı');
    loadAllData();
  });

  document.getElementById('textSearchInput').addEventListener('input', renderTextGroups);

  document.getElementById('saveTextsBtn').addEventListener('click', async () => {
    const nextTexts = { ...(state.siteConfig.texts || {}) };
    document.querySelectorAll('.js-txt-input').forEach(el => {
      const k = el.dataset.txtKey;
      const lang = el.dataset.txtLang;
      if (!nextTexts[k]) nextTexts[k] = { tr: '', en: '' };
      nextTexts[k][lang] = el.value.trim();
    });
    const res = await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: nextTexts })
    });
    if (!res.ok) return showToast(res.error || 'Yazılar kaydedilemedi', true);
    showToast('Site yazıları güncellendi');
    loadAllData();
  });

  document.getElementById('resetTextsBtn').addEventListener('click', async () => {
    if (!confirm('Tüm özel metin değişiklikleri sıfırlansın mı?')) return;
    await api('/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset_texts' })
    });
    showToast('Yazılar varsayılana sıfırlandı');
    loadAllData();
  });

  document.getElementById('mediaUploadInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const folder = document.getElementById('mediaFolderSelect').value;
    const formatKey = document.getElementById('mediaFormatSelect')?.value || '16x10';
    const preset = MEDIA_FORMAT_PRESETS[formatKey] || MEDIA_FORMAT_PRESETS['16x10'];

    for (const file of files) {
      try {
        showToast(`${file.name} HD WebP formatına dönüştürülüyor...`);
        await uploadImage(file, preset, folder);
        showToast(`${file.name} HD WebP olarak R2'ye yüklendi`);
      } catch (err) {
        showToast(err.message || 'Yükleme hatası', true);
      }
    }
    e.target.value = '';
    loadAllData();
  });

  document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cur = document.getElementById('secCurrentPw').value;
    const nw = document.getElementById('secNewPw').value;
    const cf = document.getElementById('secConfirmPw').value;
    if (nw !== cf) return showToast('Yeni parolalar eşleşmiyor', true);

    const res = await api('/api/admin/security', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change_password', currentPassword: cur, newPassword: nw })
    });
    if (!res.ok) return showToast(res.error || 'Parola güncellenemedi', true);
    document.getElementById('secCurrentPw').value = '';
    document.getElementById('secNewPw').value = '';
    document.getElementById('secConfirmPw').value = '';
    showToast('Parola güncellendi ve yeni oturum açıldı');
    loadAllData();
  });

  document.getElementById('invalidateSessionsBtn').addEventListener('click', async () => {
    if (!confirm('Diğer tüm cihazlardaki aktif admin oturumları kapatılsın mı?')) return;
    const res = await api('/api/admin/security', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'invalidate_sessions' })
    });
    if (!res.ok) return showToast(res.error || 'İşlem başarısız', true);
    showToast('Tüm diğer oturumlar sonlandırıldı');
    loadAllData();
  });

  startSessionKeepAlive();
  const sess = await api('/api/admin/session');
  if (sess.ok && sess.authenticated) {
    showAppShell();
    loadAllData();
  } else {
    showAuthGate();
  }
}

document.addEventListener('DOMContentLoaded', init);
