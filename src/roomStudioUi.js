/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  ROOM_TYPES,
  ROOM_THEMES,
  FURNITURE_CATALOG,
  clampDimensions,
  clampItemToRoom,
  createPlacedItem,
  findOpenSpot,
  getCatalogItemById,
  checkCollision,
  autoDesignRoom,
  buildRoomDesignSummary,
  roundToPrecision,
  snapToGrid
} from './roomPlannerEngine.js';
import { Room3DViewport } from './room3dViewport.js';
import { getLanguage, t } from './i18n.js';
import { buildRoomDesignWhatsAppUrl } from './whatsappConsultant.js';
import { logger } from './telemetry/logger.js';

export function initRoomStudio() {
  const root = document.getElementById('tasarim-studyosu');
  if (!root) return null;

  const viewportEl = document.getElementById('studio3dCanvas');
  const roomTabsEl = document.getElementById('studioRoomTabs');
  const widthInput = document.getElementById('studioWidthInput');
  const depthInput = document.getElementById('studioDepthInput');
  const heightInput = document.getElementById('studioHeightInput');
  const widthValEl = document.getElementById('studioWidthVal');
  const depthValEl = document.getElementById('studioDepthVal');
  const heightValEl = document.getElementById('studioHeightVal');
  const areaBadgeEl = document.getElementById('studioAreaBadge');
  const themeSwatchesEl = document.getElementById('studioThemeSwatches');
  const catalogFiltersEl = document.getElementById('studioCatalogFilters');
  const catalogGridEl = document.getElementById('studioCatalogGrid');
  const autoDesignBtn = document.getElementById('studioAutoDesignBtn');
  const clearBtn = document.getElementById('studioClearBtn');
  const gridSnapBtn = document.getElementById('studioGridSnapBtn');
  const cameraBtns = document.querySelectorAll('.studio-cam-btn');
  const inspectorEl = document.getElementById('studioInspector');
  const inspectorTitleEl = document.getElementById('studioInspectorTitle');
  const inspectorSpecsEl = document.getElementById('studioInspectorSpecs');
  const inspectorCollisionEl = document.getElementById('studioInspectorCollision');
  const rotateBtn = document.getElementById('studioRotateItemBtn');
  const duplicateBtn = document.getElementById('studioDuplicateItemBtn');
  const deleteBtn = document.getElementById('studioDeleteItemBtn');
  const placedListEl = document.getElementById('studioPlacedSummary');
  const itemCountBadgeEl = document.getElementById('studioItemCountBadge');
  const sendWhatsAppBtn = document.getElementById('studioSendWhatsAppBtn');
  const sendToWizardBtn = document.getElementById('studioToWizardBtn');

  if (!viewportEl) return null;

  const initialRoom = ROOM_TYPES.find(r => r.id === 'open-plan') || ROOM_TYPES[0];
  const state = {
    roomType: initialRoom.id,
    dimensions: { ...initialRoom.defaultDims },
    themeId: ROOM_THEMES[0].id,
    catalogFilter: 'recommended',
    gridSnap: true,
    selectedInstanceId: null,
    autoVariant: 0,
    items: autoDesignRoom(initialRoom.id, initialRoom.defaultDims, 0)
  };

  let viewport = null;

  function syncViewport() {
    if (!viewport) return;
    viewport.syncState({
      roomDims: state.dimensions,
      themeId: state.themeId,
      items: state.items,
      selectedInstanceId: state.selectedInstanceId,
      gridSnap: state.gridSnap
    });
  }

  function renderDimensionControls() {
    const { width, depth, height } = state.dimensions;
    if (widthInput) widthInput.value = String(width);
    if (depthInput) depthInput.value = String(depth);
    if (heightInput) heightInput.value = String(height);
    if (widthValEl) widthValEl.textContent = `${width.toFixed(1)} m`;
    if (depthValEl) depthValEl.textContent = `${depth.toFixed(1)} m`;
    if (heightValEl) heightValEl.textContent = `${height.toFixed(1)} m`;
    if (areaBadgeEl) {
      const m2 = roundToPrecision(width * depth, 1).toFixed(1);
      areaBadgeEl.textContent = `${m2} m²`;
    }
  }

  function renderRoomTabs() {
    if (!roomTabsEl) return;
    const isEn = getLanguage() === 'en';
    roomTabsEl.innerHTML = ROOM_TYPES.map(rt => `
      <button type="button" class="studio-room-tab ${rt.id === state.roomType ? 'active' : ''}" data-room="${rt.id}">
        <span>${isEn ? rt.nameEn : rt.nameTr}</span>
      </button>
    `).join('');
  }

  function renderThemes() {
    if (!themeSwatchesEl) return;
    const isEn = getLanguage() === 'en';
    themeSwatchesEl.innerHTML = ROOM_THEMES.map(th => `
      <button
        type="button"
        class="studio-theme-btn ${th.id === state.themeId ? 'active' : ''}"
        data-theme="${th.id}"
        title="${isEn ? th.nameEn : th.nameTr}"
      >
        <span class="theme-swatch-split">
          <i style="background:${th.floorColor}"></i>
          <i style="background:${th.cabinetPrimary}"></i>
          <i style="background:${th.trimColor}"></i>
        </span>
        <span class="theme-swatch-name">${isEn ? th.nameEn : th.nameTr}</span>
      </button>
    `).join('');
  }

  function renderCatalogFilters() {
    if (!catalogFiltersEl) return;
    const filters = [
      { id: 'recommended', label: t('studioFilterRecommended') },
      { id: 'nolte', label: t('studioFilterNolte') },
      { id: 'dorya', label: t('studioFilterDorya') },
      { id: 'all', label: t('studioFilterAll') }
    ];
    catalogFiltersEl.innerHTML = filters.map(f => `
      <button type="button" class="studio-cat-filter ${f.id === state.catalogFilter ? 'active' : ''}" data-filter="${f.id}">
        ${f.label}
      </button>
    `).join('');
  }

  function renderCatalogGrid() {
    if (!catalogGridEl) return;
    const isEn = getLanguage() === 'en';
    let items = FURNITURE_CATALOG;
    if (state.catalogFilter === 'recommended') {
      items = FURNITURE_CATALOG.filter(c => c.compatibleRooms.includes(state.roomType));
    } else if (state.catalogFilter === 'nolte') {
      items = FURNITURE_CATALOG.filter(c => c.brandLine === 'nolte');
    } else if (state.catalogFilter === 'dorya') {
      items = FURNITURE_CATALOG.filter(c => c.brandLine === 'dorya');
    }

    catalogGridEl.innerHTML = items.map(cat => {
      const brandLabel = cat.brandLine === 'nolte' ? 'NOLTE' : 'DORYA';
      const title = isEn ? cat.nameEn : cat.nameTr;
      const spec = isEn ? cat.specEn : cat.specTr;
      return `
        <div class="studio-catalog-card" draggable="true" data-catalog-id="${cat.id}">
          <div class="studio-card-top">
            <span class="studio-brand-tag studio-brand-tag--${cat.brandLine}">${brandLabel}</span>
            <span class="studio-add-pill">+ ${t('studioAddLabel')}</span>
          </div>
          <h5 class="studio-card-title">${title}</h5>
          <p class="studio-card-spec tnum">${spec}</p>
        </div>
      `;
    }).join('');
  }

  function renderInspector() {
    if (!inspectorEl) return;
    const selected = state.items.find(i => i.instanceId === state.selectedInstanceId);
    if (!selected) {
      inspectorEl.hidden = true;
      return;
    }

    const cat = getCatalogItemById(selected.catalogId);
    if (!cat) {
      inspectorEl.hidden = true;
      return;
    }

    const isEn = getLanguage() === 'en';
    const colliding = checkCollision(selected, state.items, selected.instanceId);
    inspectorEl.hidden = false;
    if (inspectorTitleEl) inspectorTitleEl.textContent = isEn ? cat.nameEn : cat.nameTr;
    if (inspectorSpecsEl) {
      inspectorSpecsEl.textContent = `${Math.round(cat.width * 100)} × ${Math.round(cat.depth * 100)} cm • ${selected.rotationDeg || 0}°`;
    }
    if (inspectorCollisionEl) {
      inspectorCollisionEl.hidden = !colliding;
    }
  }

  function renderPlacedSummary() {
    const isEn = getLanguage() === 'en';
    if (itemCountBadgeEl) {
      itemCountBadgeEl.textContent = isEn
        ? `${state.items.length} Pieces`
        : `${state.items.length} Parça`;
    }

    if (!placedListEl) return;
    if (state.items.length === 0) {
      placedListEl.innerHTML = `<span class="studio-empty-hint">${t('studioEmptySummary')}</span>`;
      return;
    }

    placedListEl.innerHTML = state.items.map(item => {
      const cat = getCatalogItemById(item.catalogId);
      if (!cat) return '';
      const activeClass = item.instanceId === state.selectedInstanceId ? 'active' : '';
      return `
        <button type="button" class="studio-placed-chip ${activeClass}" data-instance-id="${item.instanceId}">
          <span>${isEn ? cat.nameEn : cat.nameTr}</span>
        </button>
      `;
    }).join('');
  }

  function renderAll() {
    renderRoomTabs();
    renderDimensionControls();
    renderThemes();
    renderCatalogFilters();
    renderCatalogGrid();
    renderInspector();
    renderPlacedSummary();
    syncViewport();
  }

  function addCatalogItem(catalogId, x = null, z = null) {
    const cat = getCatalogItemById(catalogId);
    if (!cat) return;

    let newItem;
    if (x !== null && z !== null) {
      const nx = state.gridSnap ? snapToGrid(x, 0.1) : x;
      const nz = state.gridSnap ? snapToGrid(z, 0.1) : z;
      newItem = createPlacedItem(catalogId, nx, nz, 0, state.dimensions);
    } else {
      newItem = findOpenSpot(cat, state.dimensions, state.items);
    }

    state.items.push(newItem);
    state.selectedInstanceId = newItem.instanceId;
    renderInspector();
    renderPlacedSummary();
    syncViewport();

    logger.telemetry('ROOM_3D_ITEM_ADDED', {
      roomType: state.roomType,
      catalogId,
      brandLine: cat.brandLine,
      totalItems: state.items.length
    });
  }

  function updateDimensions(partial) {
    state.dimensions = clampDimensions({ ...state.dimensions, ...partial });
    state.items = state.items.map(item => clampItemToRoom(item, state.dimensions));
    renderDimensionControls();
    renderInspector();
    syncViewport();
  }

  // Initialize 3D WebGL viewport
  viewport = new Room3DViewport(viewportEl, {
    onSelect: (instanceId) => {
      state.selectedInstanceId = instanceId;
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    },
    onMoveItem: (instanceId, x, z) => {
      const target = state.items.find(i => i.instanceId === instanceId);
      if (target) {
        target.x = x;
        target.z = z;
        renderInspector();
        syncViewport();
      }
    },
    onMoveCommit: (instanceId, x, z) => {
      logger.telemetry('ROOM_3D_ITEM_MOVED', { roomType: state.roomType, instanceId, x, z });
    },
    onDropCatalogItem: (catalogId, x, z) => {
      addCatalogItem(catalogId, x, z);
    },
    onError: () => {
      viewportEl.innerHTML = `<div class="studio-webgl-fallback">${t('studioWebglFallback')}</div>`;
    }
  });

  const webglReady = viewport.init();
  if (webglReady) {
    viewport.setCameraPreset('orbit');
  }
  renderAll();

  // Room Type switching
  if (roomTabsEl) {
    roomTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-room-tab');
      if (!btn) return;
      const roomId = btn.dataset.room;
      const roomMeta = ROOM_TYPES.find(r => r.id === roomId);
      if (!roomMeta) return;

      state.roomType = roomMeta.id;
      state.dimensions = { ...roomMeta.defaultDims };
      state.autoVariant = 0;
      state.items = autoDesignRoom(state.roomType, state.dimensions, 0);
      state.selectedInstanceId = null;
      if (viewport && webglReady) viewport.setCameraPreset('orbit');
      renderAll();

      logger.telemetry('ROOM_3D_TYPE_CHANGED', { roomType: state.roomType });
    });
  }

  // Dimensions inputs
  const bindDimInput = (inputEl, key) => {
    if (!inputEl) return;
    inputEl.addEventListener('input', () => {
      updateDimensions({ [key]: Number(inputEl.value) });
    });
  };
  bindDimInput(widthInput, 'width');
  bindDimInput(depthInput, 'depth');
  bindDimInput(heightInput, 'height');

  // Theme swatches
  if (themeSwatchesEl) {
    themeSwatchesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-theme-btn');
      if (!btn) return;
      state.themeId = btn.dataset.theme;
      renderThemes();
      syncViewport();
      logger.telemetry('ROOM_3D_THEME_CHANGED', { themeId: state.themeId });
    });
  }

  // Catalog filters
  if (catalogFiltersEl) {
    catalogFiltersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-cat-filter');
      if (!btn) return;
      state.catalogFilter = btn.dataset.filter;
      renderCatalogFilters();
      renderCatalogGrid();
    });
  }

  // Catalog click-to-add & dragstart
  if (catalogGridEl) {
    catalogGridEl.addEventListener('click', (e) => {
      const card = e.target.closest('.studio-catalog-card');
      if (!card) return;
      addCatalogItem(card.dataset.catalogId);
    });

    catalogGridEl.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.studio-catalog-card');
      if (!card || !e.dataTransfer) return;
      e.dataTransfer.setData('text/plain', card.dataset.catalogId);
      e.dataTransfer.effectAllowed = 'copy';
    });
  }

  // Auto-Design button
  if (autoDesignBtn) {
    autoDesignBtn.addEventListener('click', () => {
      state.autoVariant += 1;
      state.items = autoDesignRoom(state.roomType, state.dimensions, state.autoVariant);
      state.selectedInstanceId = null;
      renderInspector();
      renderPlacedSummary();
      syncViewport();

      logger.telemetry('ROOM_3D_AUTO_DESIGN', {
        roomType: state.roomType,
        width: state.dimensions.width,
        depth: state.dimensions.depth,
        variant: state.autoVariant,
        itemCount: state.items.length
      });
    });
  }

  // Clear room button
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.items = [];
      state.selectedInstanceId = null;
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    });
  }

  // Grid snap toggle
  if (gridSnapBtn) {
    gridSnapBtn.addEventListener('click', () => {
      state.gridSnap = !state.gridSnap;
      gridSnapBtn.classList.toggle('active', state.gridSnap);
      syncViewport();
    });
  }

  // Camera view presets
  cameraBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      cameraBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.cam;
      if (viewport && webglReady) {
        viewport.setCameraPreset(mode);
      }
    });
  });

  // Inspector actions (Rotate / Duplicate / Delete)
  function rotateSelected() {
    const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
    if (!item) return;
    const rotated = clampItemToRoom(
      { ...item, rotationDeg: ((item.rotationDeg || 0) + 90) % 360 },
      state.dimensions
    );
    item.rotationDeg = rotated.rotationDeg;
    item.x = rotated.x;
    item.z = rotated.z;
    renderInspector();
    syncViewport();
  }

  function deleteSelected() {
    if (!state.selectedInstanceId) return;
    state.items = state.items.filter(i => i.instanceId !== state.selectedInstanceId);
    state.selectedInstanceId = null;
    renderInspector();
    renderPlacedSummary();
    syncViewport();
  }

  if (rotateBtn) rotateBtn.addEventListener('click', rotateSelected);
  if (deleteBtn) deleteBtn.addEventListener('click', deleteSelected);
  if (duplicateBtn) {
    duplicateBtn.addEventListener('click', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item) return;
      addCatalogItem(item.catalogId);
    });
  }

  // Click on placed chip selects item in 3D
  if (placedListEl) {
    placedListEl.addEventListener('click', (e) => {
      const chip = e.target.closest('.studio-placed-chip');
      if (!chip) return;
      state.selectedInstanceId = chip.dataset.instanceId;
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    });
  }

  // Keyboard shortcuts when interacting with studio
  root.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (!state.selectedInstanceId) return;
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      rotateSelected();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteSelected();
    }
  });

  // Send 3D design to Architect via WhatsApp
  if (sendWhatsAppBtn) {
    sendWhatsAppBtn.addEventListener('click', () => {
      const lang = getLanguage();
      const summary = buildRoomDesignSummary(state, lang);
      const url = buildRoomDesignWhatsAppUrl(summary, lang);
      logger.telemetry('ROOM_3D_WHATSAPP_SENT', {
        roomType: state.roomType,
        areaM2: summary.areaM2,
        itemCount: summary.itemCount
      });
      window.open(url, '_blank', 'noopener');
    });
  }

  // Transfer 3D design to Discovery Wizard
  if (sendToWizardBtn) {
    sendToWizardBtn.addEventListener('click', () => {
      const lang = getLanguage();
      const summary = buildRoomDesignSummary(state, lang);
      const areaEl = document.getElementById('areaInput');
      const notesEl = document.getElementById('notesInput');
      const typeEl = document.getElementById('projectTypeSelect');

      if (areaEl) {
        areaEl.value = String(Math.max(20, Math.round(summary.areaM2)));
        areaEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (notesEl) {
        notesEl.value = summary.summaryText;
      }
      if (typeEl && state.roomType === 'kitchen') {
        typeEl.value = 'Nolte Mutfak Renovasyonu';
      }

      document.getElementById('kesif-sihirbazi')?.scrollIntoView({ behavior: 'smooth' });
      logger.telemetry('ROOM_3D_TRANSFERRED_TO_WIZARD', {
        roomType: state.roomType,
        areaM2: summary.areaM2
      });
    });
  }

  window.addEventListener('languageChanged', () => {
    renderAll();
  });

  return { state, viewport };
}
