/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  ROOM_TYPES,
  ROOM_THEMES,
  FLOOR_MATERIALS,
  WALL_MATERIALS,
  ITEM_FINISH_PALETTE,
  LIGHTING_MOODS,
  FURNITURE_CATALOG,
  clampDimensions,
  clampItemToRoom,
  createPlacedItem,
  createHistoryStack,
  findOpenSpot,
  getCatalogItemById,
  getRoomPartitions,
  getWallClearancesCm,
  checkCollision,
  autoDesignRoom,
  buildRoomDesignSummary,
  normalizeAngle,
  roundToPrecision,
  snapToGrid
} from './roomPlannerEngine.js';
import { Room3DViewport } from './room3dViewport.js';
import { getLanguage, t } from './i18n.js';
import { buildRoomDesignWhatsAppUrl } from './whatsappConsultant.js';
import { logger } from './telemetry/logger.js';

const STUDIO_STORAGE_KEY = 'dorya_3d_studio_state_v1';

export function initRoomStudio() {
  const root = document.getElementById('tasarim-studyosu');
  if (!root) return null;

  const shellEl = document.getElementById('studioShell');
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
  const floorSelectEl = document.getElementById('studioFloorSelect');
  const wallSelectEl = document.getElementById('studioWallSelect');
  const lightingGroupEl = document.getElementById('studioLightingMoods');
  const catalogFiltersEl = document.getElementById('studioCatalogFilters');
  const catalogGridEl = document.getElementById('studioCatalogGrid');
  const autoDesignBtn = document.getElementById('studioAutoDesignBtn');
  const clearBtn = document.getElementById('studioClearBtn');
  const undoBtn = document.getElementById('studioUndoBtn');
  const redoBtn = document.getElementById('studioRedoBtn');
  const gridSnapBtn = document.getElementById('studioGridSnapBtn');
  const dimensionsBtn = document.getElementById('studioDimensionsBtn');
  const autoTourBtn = document.getElementById('studioAutoTourBtn');
  const fullscreenBtn = document.getElementById('studioFullscreenBtn');
  const snapshotBtn = document.getElementById('studioSnapshotBtn');
  const cameraBtns = document.querySelectorAll('.studio-cam-btn');

  const inspectorEl = document.getElementById('studioInspector');
  const inspectorTitleEl = document.getElementById('studioInspectorTitle');
  const inspectorSpecsEl = document.getElementById('studioInspectorSpecs');
  const inspectorClearanceEl = document.getElementById('studioInspectorClearance');
  const inspectorCollisionEl = document.getElementById('studioInspectorCollision');
  const inspectorFinishesEl = document.getElementById('studioInspectorFinishes');
  const inspectorScaleInput = document.getElementById('studioScaleInput');
  const inspectorScaleVal = document.getElementById('studioScaleVal');
  const rotateNegBtn = document.getElementById('studioRotateNeg15Btn');
  const rotatePosBtn = document.getElementById('studioRotatePos15Btn');
  const rotateBtn = document.getElementById('studioRotateItemBtn');
  const lockBtn = document.getElementById('studioLockItemBtn');
  const duplicateBtn = document.getElementById('studioDuplicateItemBtn');
  const deleteBtn = document.getElementById('studioDeleteItemBtn');

  const placedListEl = document.getElementById('studioPlacedSummary');
  const itemCountBadgeEl = document.getElementById('studioItemCountBadge');
  const bomNolteEl = document.getElementById('studioBomNolte');
  const bomDoryaEl = document.getElementById('studioBomDorya');
  const sendWhatsAppBtn = document.getElementById('studioSendWhatsAppBtn');
  const sendToWizardBtn = document.getElementById('studioToWizardBtn');

  if (!viewportEl) return null;

  const defaultRoom = ROOM_TYPES[0];
  const defaultTheme = ROOM_THEMES[0];

  const state = {
    roomType: defaultRoom.id,
    dimensions: { ...defaultRoom.defaultDims },
    themeId: defaultTheme.id,
    floorId: defaultTheme.floorId,
    wallId: defaultTheme.wallId,
    lightingMood: 'daylight',
    showDimensions: true,
    autoTour: false,
    catalogFilter: 'recommended',
    gridSnap: true,
    selectedInstanceId: null,
    autoVariant: 0,
    items: autoDesignRoom(defaultRoom.id, defaultRoom.defaultDims, 0)
  };

  // Restore saved state from localStorage if valid
  try {
    const raw = window.localStorage?.getItem(STUDIO_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && ROOM_TYPES.some(r => r.id === saved.roomType) && Array.isArray(saved.items)) {
        state.roomType = saved.roomType;
        state.dimensions = clampDimensions(saved.dimensions);
        state.themeId = ROOM_THEMES.some(th => th.id === saved.themeId) ? saved.themeId : defaultTheme.id;
        state.floorId = FLOOR_MATERIALS.some(f => f.id === saved.floorId) ? saved.floorId : defaultTheme.floorId;
        state.wallId = WALL_MATERIALS.some(w => w.id === saved.wallId) ? saved.wallId : defaultTheme.wallId;
        state.lightingMood = LIGHTING_MOODS.some(m => m.id === saved.lightingMood) ? saved.lightingMood : 'daylight';
        state.items = saved.items
          .filter(it => getCatalogItemById(it.catalogId))
          .map(it => clampItemToRoom(it, state.dimensions));
      }
    }
  } catch (_) {}

  const history = createHistoryStack(30);
  let viewport = null;

  function getSnapshot() {
    return {
      roomType: state.roomType,
      dimensions: { ...state.dimensions },
      themeId: state.themeId,
      floorId: state.floorId,
      wallId: state.wallId,
      lightingMood: state.lightingMood,
      items: state.items.map(i => ({ ...i }))
    };
  }

  function applySnapshot(snap) {
    if (!snap) return;
    state.roomType = snap.roomType;
    state.dimensions = clampDimensions(snap.dimensions);
    state.themeId = snap.themeId;
    state.floorId = snap.floorId;
    state.wallId = snap.wallId;
    state.lightingMood = snap.lightingMood;
    state.items = snap.items.map(i => ({ ...i }));
    state.selectedInstanceId = null;
    persistState();
    renderAll();
  }

  function recordHistory() {
    history.push(getSnapshot());
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (undoBtn) undoBtn.disabled = !history.canUndo();
    if (redoBtn) redoBtn.disabled = !history.canRedo();
  }

  function persistState() {
    try {
      window.localStorage?.setItem(STUDIO_STORAGE_KEY, JSON.stringify(getSnapshot()));
    } catch (_) {}
  }

  function syncViewport() {
    if (!viewport) return;
    viewport.syncState({
      roomType: state.roomType,
      roomDims: state.dimensions,
      themeId: state.themeId,
      floorId: state.floorId,
      wallId: state.wallId,
      lightingMood: state.lightingMood,
      showDimensions: state.showDimensions,
      autoTour: state.autoTour,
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
        ${rt.isMultiRoom ? '<span class="studio-pro-dot">PRO</span>' : ''}
        <span>${isEn ? rt.nameEn : rt.nameTr}</span>
      </button>
    `).join('');
  }

  function renderThemesAndMaterials() {
    const isEn = getLanguage() === 'en';
    if (themeSwatchesEl) {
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

    if (floorSelectEl) {
      floorSelectEl.innerHTML = FLOOR_MATERIALS.map(fm => `
        <option value="${fm.id}" ${fm.id === state.floorId ? 'selected' : ''}>
          ${isEn ? fm.nameEn : fm.nameTr}
        </option>
      `).join('');
    }

    if (wallSelectEl) {
      wallSelectEl.innerHTML = WALL_MATERIALS.map(wm => `
        <option value="${wm.id}" ${wm.id === state.wallId ? 'selected' : ''}>
          ${isEn ? wm.nameEn : wm.nameTr}
        </option>
      `).join('');
    }

    if (lightingGroupEl) {
      lightingGroupEl.innerHTML = LIGHTING_MOODS.map(lm => `
        <button type="button" class="studio-mood-btn ${lm.id === state.lightingMood ? 'active' : ''}" data-mood="${lm.id}">
          ${isEn ? lm.nameEn : lm.nameTr}
        </button>
      `).join('');
    }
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
    const { partitions } = getRoomPartitions(state.roomType, state.dimensions);
    const colliding = checkCollision(selected, state.items, selected.instanceId, 0.04, partitions);
    const scale = selected.scale || 1.0;
    const clearances = getWallClearancesCm(selected, state.dimensions);

    inspectorEl.hidden = false;
    if (inspectorTitleEl) inspectorTitleEl.textContent = isEn ? cat.nameEn : cat.nameTr;
    if (inspectorSpecsEl) {
      inspectorSpecsEl.textContent = `${Math.round(cat.width * scale * 100)} × ${Math.round(cat.depth * scale * 100)} cm • ${selected.rotationDeg || 0}°`;
    }
    if (inspectorClearanceEl) {
      inspectorClearanceEl.textContent = isEn
        ? `Wall Clear: L ${clearances.left}cm · T ${clearances.north}cm`
        : `Duvar Mesafesi: Sol ${clearances.left}cm · Üst ${clearances.north}cm`;
    }
    if (inspectorCollisionEl) {
      inspectorCollisionEl.hidden = !colliding;
    }
    if (inspectorScaleInput) {
      inspectorScaleInput.value = String(scale);
    }
    if (inspectorScaleVal) {
      inspectorScaleVal.textContent = `${Math.round(scale * 100)}%`;
    }
    if (lockBtn) {
      lockBtn.classList.toggle('active', Boolean(selected.locked));
      lockBtn.textContent = selected.locked ? t('studioUnlockBtn') : t('studioLockBtn');
    }
    if (inspectorFinishesEl) {
      inspectorFinishesEl.innerHTML = ITEM_FINISH_PALETTE.map(fp => `
        <button
          type="button"
          class="studio-finish-dot ${(selected.finishId || 'default') === fp.id ? 'active' : ''}"
          data-finish="${fp.id}"
          title="${isEn ? fp.nameEn : fp.nameTr}"
          style="background: ${fp.hex || 'linear-gradient(135deg,#c5a880,#252830)'}"
        ></button>
      `).join('');
    }
  }

  function renderPlacedSummary() {
    const isEn = getLanguage() === 'en';
    const nolteCount = state.items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'nolte').length;
    const doryaCount = state.items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'dorya').length;

    if (itemCountBadgeEl) {
      itemCountBadgeEl.textContent = isEn
        ? `${state.items.length} Pieces`
        : `${state.items.length} Parça`;
    }
    if (bomNolteEl) {
      bomNolteEl.textContent = isEn ? `Nolte Systems: ${nolteCount}` : `Nolte Modül: ${nolteCount}`;
    }
    if (bomDoryaEl) {
      bomDoryaEl.textContent = isEn ? `Dorya Bespoke: ${doryaCount}` : `Dorya Mobilya: ${doryaCount}`;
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
          ${item.locked ? '<span class="chip-lock">🔒</span>' : ''}
          <span>${isEn ? cat.nameEn : cat.nameTr}</span>
        </button>
      `;
    }).join('');
  }

  function renderAll() {
    renderRoomTabs();
    renderDimensionControls();
    renderThemesAndMaterials();
    renderCatalogFilters();
    renderCatalogGrid();
    renderInspector();
    renderPlacedSummary();
    updateHistoryButtons();
    syncViewport();
  }

  function addCatalogItem(catalogId, x = null, z = null) {
    const cat = getCatalogItemById(catalogId);
    if (!cat) return;

    recordHistory();
    const { partitions } = getRoomPartitions(state.roomType, state.dimensions);
    let newItem;
    if (x !== null && z !== null) {
      const nx = state.gridSnap ? snapToGrid(x, 0.1) : x;
      const nz = state.gridSnap ? snapToGrid(z, 0.1) : z;
      newItem = createPlacedItem(catalogId, nx, nz, 0, state.dimensions);
    } else {
      newItem = findOpenSpot(cat, state.dimensions, state.items, partitions);
    }

    state.items.push(newItem);
    state.selectedInstanceId = newItem.instanceId;
    persistState();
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
    persistState();
    renderDimensionControls();
    renderInspector();
    syncViewport();
  }

  viewport = new Room3DViewport(viewportEl, {
    onSelect: (instanceId) => {
      state.selectedInstanceId = instanceId;
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    },
    onDragStart: () => {
      recordHistory();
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
      persistState();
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

  if (roomTabsEl) {
    roomTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-room-tab');
      if (!btn) return;
      const roomMeta = ROOM_TYPES.find(r => r.id === btn.dataset.room);
      if (!roomMeta) return;

      recordHistory();
      state.roomType = roomMeta.id;
      state.dimensions = { ...roomMeta.defaultDims };
      state.autoVariant = 0;
      state.items = autoDesignRoom(state.roomType, state.dimensions, 0);
      state.selectedInstanceId = null;
      persistState();
      if (viewport && webglReady) viewport.setCameraPreset('orbit');
      renderAll();

      logger.telemetry('ROOM_3D_TYPE_CHANGED', { roomType: state.roomType });
    });
  }

  const bindDimInput = (inputEl, key) => {
    if (!inputEl) return;
    inputEl.addEventListener('change', () => recordHistory());
    inputEl.addEventListener('input', () => {
      updateDimensions({ [key]: Number(inputEl.value) });
    });
  };
  bindDimInput(widthInput, 'width');
  bindDimInput(depthInput, 'depth');
  bindDimInput(heightInput, 'height');

  if (themeSwatchesEl) {
    themeSwatchesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-theme-btn');
      if (!btn) return;
      const theme = ROOM_THEMES.find(th => th.id === btn.dataset.theme);
      if (!theme) return;
      recordHistory();
      state.themeId = theme.id;
      state.floorId = theme.floorId;
      state.wallId = theme.wallId;
      persistState();
      renderThemesAndMaterials();
      syncViewport();
      logger.telemetry('ROOM_3D_THEME_CHANGED', { themeId: state.themeId });
    });
  }

  if (floorSelectEl) {
    floorSelectEl.addEventListener('change', () => {
      recordHistory();
      state.floorId = floorSelectEl.value;
      persistState();
      syncViewport();
      logger.telemetry('ROOM_3D_FINISH_CHANGED', { target: 'floor', floorId: state.floorId });
    });
  }

  if (wallSelectEl) {
    wallSelectEl.addEventListener('change', () => {
      recordHistory();
      state.wallId = wallSelectEl.value;
      persistState();
      syncViewport();
      logger.telemetry('ROOM_3D_FINISH_CHANGED', { target: 'wall', wallId: state.wallId });
    });
  }

  if (lightingGroupEl) {
    lightingGroupEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-mood-btn');
      if (!btn) return;
      state.lightingMood = btn.dataset.mood;
      persistState();
      renderThemesAndMaterials();
      syncViewport();
      logger.telemetry('ROOM_3D_LIGHTING_CHANGED', { lightingMood: state.lightingMood });
    });
  }

  if (catalogFiltersEl) {
    catalogFiltersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-cat-filter');
      if (!btn) return;
      state.catalogFilter = btn.dataset.filter;
      renderCatalogFilters();
      renderCatalogGrid();
    });
  }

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

  if (autoDesignBtn) {
    autoDesignBtn.addEventListener('click', () => {
      recordHistory();
      state.autoVariant += 1;
      state.items = autoDesignRoom(state.roomType, state.dimensions, state.autoVariant);
      state.selectedInstanceId = null;
      persistState();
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

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      recordHistory();
      state.items = [];
      state.selectedInstanceId = null;
      persistState();
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    });
  }

  function performUndo() {
    const prev = history.undo(getSnapshot());
    if (prev) {
      applySnapshot(prev);
      logger.telemetry('ROOM_3D_UNDO_REDO', { action: 'undo' });
    }
  }

  function performRedo() {
    const next = history.redo(getSnapshot());
    if (next) {
      applySnapshot(next);
      logger.telemetry('ROOM_3D_UNDO_REDO', { action: 'redo' });
    }
  }

  if (undoBtn) undoBtn.addEventListener('click', performUndo);
  if (redoBtn) redoBtn.addEventListener('click', performRedo);

  if (gridSnapBtn) {
    gridSnapBtn.addEventListener('click', () => {
      state.gridSnap = !state.gridSnap;
      gridSnapBtn.classList.toggle('active', state.gridSnap);
      syncViewport();
    });
  }

  if (dimensionsBtn) {
    dimensionsBtn.addEventListener('click', () => {
      state.showDimensions = !state.showDimensions;
      dimensionsBtn.classList.toggle('active', state.showDimensions);
      syncViewport();
    });
  }

  if (autoTourBtn) {
    autoTourBtn.addEventListener('click', () => {
      state.autoTour = !state.autoTour;
      autoTourBtn.classList.toggle('active', state.autoTour);
      syncViewport();
    });
  }

  if (fullscreenBtn && shellEl) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        shellEl.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  if (snapshotBtn) {
    snapshotBtn.addEventListener('click', () => {
      if (!viewport || !webglReady) return;
      const url = viewport.captureSnapshotDataUrl();
      if (!url) return;
      const a = document.createElement('a');
      a.href = url;
      a.download = `dorya-3d-${state.roomType}-${Date.now()}.png`;
      a.click();
      logger.telemetry('ROOM_3D_SNAPSHOT_DOWNLOADED', { roomType: state.roomType, itemCount: state.items.length });
    });
  }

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

  function rotateSelectedBy(deltaDeg) {
    const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
    if (!item || item.locked) return;
    recordHistory();
    const rotated = clampItemToRoom(
      { ...item, rotationDeg: normalizeAngle((item.rotationDeg || 0) + deltaDeg) },
      state.dimensions
    );
    item.rotationDeg = rotated.rotationDeg;
    item.x = rotated.x;
    item.z = rotated.z;
    persistState();
    renderInspector();
    syncViewport();
  }

  function deleteSelected() {
    if (!state.selectedInstanceId) return;
    recordHistory();
    state.items = state.items.filter(i => i.instanceId !== state.selectedInstanceId);
    state.selectedInstanceId = null;
    persistState();
    renderInspector();
    renderPlacedSummary();
    syncViewport();
  }

  if (rotateNegBtn) rotateNegBtn.addEventListener('click', () => rotateSelectedBy(-15));
  if (rotatePosBtn) rotatePosBtn.addEventListener('click', () => rotateSelectedBy(15));
  if (rotateBtn) rotateBtn.addEventListener('click', () => rotateSelectedBy(90));
  if (deleteBtn) deleteBtn.addEventListener('click', deleteSelected);

  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item) return;
      item.locked = !item.locked;
      persistState();
      renderInspector();
      renderPlacedSummary();
      syncViewport();
    });
  }

  if (duplicateBtn) {
    duplicateBtn.addEventListener('click', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item) return;
      addCatalogItem(item.catalogId);
    });
  }

  if (inspectorScaleInput) {
    inspectorScaleInput.addEventListener('change', () => recordHistory());
    inspectorScaleInput.addEventListener('input', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item || item.locked) return;
      const nextScale = Number(inspectorScaleInput.value) || 1.0;
      const updated = clampItemToRoom({ ...item, scale: nextScale }, state.dimensions);
      item.scale = updated.scale;
      item.x = updated.x;
      item.z = updated.z;
      persistState();
      renderInspector();
      syncViewport();
    });
  }

  if (inspectorFinishesEl) {
    inspectorFinishesEl.addEventListener('click', (e) => {
      const dot = e.target.closest('.studio-finish-dot');
      if (!dot) return;
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item) return;
      recordHistory();
      item.finishId = dot.dataset.finish;
      persistState();
      renderInspector();
      syncViewport();
      logger.telemetry('ROOM_3D_ITEM_CUSTOMIZED', { catalogId: item.catalogId, finishId: item.finishId });
    });
  }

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

  root.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) performRedo();
      else performUndo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      performRedo();
      return;
    }

    if (!state.selectedInstanceId) return;
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      rotateSelectedBy(90);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteSelected();
    }
  });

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

  return { state, viewport, history };
}
