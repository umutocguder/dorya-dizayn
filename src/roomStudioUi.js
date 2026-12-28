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
  CABINET_FINISHES,
  COUNTER_FINISHES,
  ITEM_FINISH_PALETTE,
  LIGHTING_MOODS,
  FURNITURE_CATALOG,
  clampDimensions,
  clampItemToRoom,
  clampOpeningToWall,
  createPlacedItem,
  createHistoryStack,
  computeProductionSpecs,
  decodeDesignFromToken,
  encodeDesignToToken,
  findOpenSpot,
  getCatalogItemById,
  getDefaultOpeningsForRoom,
  getEffectiveItemSize,
  getRoomCameraZones,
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
import { Room2DBlueprint } from './room2dBlueprint.js';
import { getLanguage, t } from './i18n.js';
import { buildRoomDesignWhatsAppUrl } from './whatsappConsultant.js';
import { logger } from './telemetry/logger.js';
import { submitInquiryRecord } from './siteCms.js';

const STUDIO_STORAGE_KEY = 'dorya_3d_studio_state_v2';
const STUDIO_SAVED_DESIGNS_KEY = 'dorya_3d_saved_designs_v1';

export function initRoomStudio() {
  const root = document.getElementById('tasarim-studyosu');
  if (!root) return null;

  const shellEl = document.getElementById('studioShell');
  const workspaceStageEl = document.getElementById('studioStageGrid');
  const viewportEl = document.getElementById('studio3dCanvas');
  const blueprintCanvasEl = document.getElementById('studio2dCanvas');
  const blueprintPaneEl = document.getElementById('studio2dPane');
  const viewportPaneEl = document.getElementById('studio3dPane');

  const roomTabsEl = document.getElementById('studioRoomTabs');
  const sidebarTabsEl = document.getElementById('studioSidebarTabs');
  const sidebarPanels = document.querySelectorAll('.studio-sidebar-pane');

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
  const cabinetSelectEl = document.getElementById('studioCabinetSelect');
  const counterSelectEl = document.getElementById('studioCounterSelect');
  const lightingGroupEl = document.getElementById('studioLightingMoods');

  const openingWallSelect = document.getElementById('studioOpeningWallSelect');
  const openingTypeSelect = document.getElementById('studioOpeningTypeSelect');
  const addOpeningBtn = document.getElementById('studioAddOpeningBtn');
  const openingsListEl = document.getElementById('studioOpeningsList');

  const catalogFiltersEl = document.getElementById('studioCatalogFilters');
  const catalogGridEl = document.getElementById('studioCatalogGrid');

  const saveNameInput = document.getElementById('studioSaveNameInput');
  const saveDesignBtn = document.getElementById('studioSaveDesignBtn');
  const savedListEl = document.getElementById('studioSavedList');
  const copyShareBtn = document.getElementById('studioCopyShareBtn');

  const autoDesignBtn = document.getElementById('studioAutoDesignBtn');
  const clearBtn = document.getElementById('studioClearBtn');
  const undoBtn = document.getElementById('studioUndoBtn');
  const redoBtn = document.getElementById('studioRedoBtn');

  const viewModeBtns = document.querySelectorAll('.studio-view-btn');
  const camPresetRowEl = document.getElementById('studioCamPresets');
  const gridSnapBtn = document.getElementById('studioGridSnapBtn');
  const dimensionsBtn = document.getElementById('studioDimensionsBtn');
  const autoTourBtn = document.getElementById('studioAutoTourBtn');
  const fullscreenBtn = document.getElementById('studioFullscreenBtn');
  const snapshotBtn = document.getElementById('studioSnapshotBtn');

  const inspectorEl = document.getElementById('studioInspector');
  const inspectorTitleEl = document.getElementById('studioInspectorTitle');
  const inspectorSpecsEl = document.getElementById('studioInspectorSpecs');
  const inspectorClearanceEl = document.getElementById('studioInspectorClearance');
  const inspectorCollisionEl = document.getElementById('studioInspectorCollision');
  const inspectorFinishesEl = document.getElementById('studioInspectorFinishes');
  const itemWidthInput = document.getElementById('studioItemWidthInput');
  const itemWidthVal = document.getElementById('studioItemWidthVal');
  const itemDepthInput = document.getElementById('studioItemDepthInput');
  const itemDepthVal = document.getElementById('studioItemDepthVal');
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
  const bomTimelineEl = document.getElementById('studioBomTimeline');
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
    cabinetFinishId: defaultTheme.cabinetFinishId,
    counterFinishId: defaultTheme.counterFinishId,
    lightingMood: 'daylight',
    openings: getDefaultOpeningsForRoom(defaultRoom.id),
    viewMode: 'split',
    sidebarTab: 'catalog',
    showDimensions: true,
    autoTour: false,
    catalogFilter: 'recommended',
    gridSnap: true,
    selectedInstanceId: null,
    autoVariant: 0,
    activeCameraId: 'orbit',
    items: autoDesignRoom(defaultRoom.id, defaultRoom.defaultDims, 0)
  };

  // Priority 1: Check URL ?design=, ?room=, or #design= token
  let loadedFromShare = false;
  let requestedRoomId = null;
  let requestedAuto = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const hashMatch = window.location.hash.match(/design=([A-Za-z0-9_-]+)/);
    const token = params.get('design') || (hashMatch ? hashMatch[1] : null);
    if (token) {
      const decoded = decodeDesignFromToken(token);
      if (decoded) {
        Object.assign(state, decoded);
        loadedFromShare = true;
      }
    }
    if (!loadedFromShare) {
      const roomParam = params.get('room');
      if (roomParam && ROOM_TYPES.some(r => r.id === roomParam)) {
        requestedRoomId = roomParam;
      }
      if (params.get('auto') === '1') {
        requestedAuto = true;
      }
    }
  } catch (_) {}

  // Priority 2: Restore saved draft from localStorage (unless ?room= or ?auto= requested)
  if (!loadedFromShare && !requestedRoomId && !requestedAuto) {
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
          state.cabinetFinishId = CABINET_FINISHES.some(c => c.id === saved.cabinetFinishId) ? saved.cabinetFinishId : defaultTheme.cabinetFinishId;
          state.counterFinishId = COUNTER_FINISHES.some(c => c.id === saved.counterFinishId) ? saved.counterFinishId : defaultTheme.counterFinishId;
          state.lightingMood = LIGHTING_MOODS.some(m => m.id === saved.lightingMood) ? saved.lightingMood : 'daylight';
          state.openings = Array.isArray(saved.openings)
            ? saved.openings.map(o => clampOpeningToWall(o, state.dimensions))
            : getDefaultOpeningsForRoom(state.roomType);
          state.items = saved.items
            .filter(it => getCatalogItemById(it.catalogId))
            .map(it => clampItemToRoom(it, state.dimensions));
        }
      }
    } catch (_) {}
  }

  if (requestedRoomId || requestedAuto) {
    const targetRoom = ROOM_TYPES.find(r => r.id === (requestedRoomId || state.roomType)) || defaultRoom;
    state.roomType = targetRoom.id;
    state.dimensions = { ...targetRoom.defaultDims };
    state.openings = getDefaultOpeningsForRoom(targetRoom.id);
    if (requestedAuto) state.autoVariant += 1;
    state.items = autoDesignRoom(targetRoom.id, state.dimensions, state.autoVariant);
  }

  const history = createHistoryStack(30);
  let viewport = null;
  let blueprint = null;

  function getSnapshot() {
    return {
      roomType: state.roomType,
      dimensions: { ...state.dimensions },
      themeId: state.themeId,
      floorId: state.floorId,
      wallId: state.wallId,
      cabinetFinishId: state.cabinetFinishId,
      counterFinishId: state.counterFinishId,
      lightingMood: state.lightingMood,
      openings: state.openings.map(o => ({ ...o })),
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
    state.cabinetFinishId = snap.cabinetFinishId || defaultTheme.cabinetFinishId;
    state.counterFinishId = snap.counterFinishId || defaultTheme.counterFinishId;
    state.lightingMood = snap.lightingMood;
    state.openings = Array.isArray(snap.openings) ? snap.openings.map(o => ({ ...o })) : getDefaultOpeningsForRoom(state.roomType);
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

  if (requestedRoomId || requestedAuto) {
    const targetRoom = ROOM_TYPES.find(r => r.id === (requestedRoomId || state.roomType)) || defaultRoom;
    state.roomType = targetRoom.id;
    state.dimensions = { ...targetRoom.defaultDims };
    state.openings = getDefaultOpeningsForRoom(targetRoom.id);
    if (requestedAuto) state.autoVariant += 1;
    state.items = autoDesignRoom(targetRoom.id, state.dimensions, state.autoVariant);
  }

  function syncViews() {
    if (viewport) {
      viewport.syncState({
        roomType: state.roomType,
        roomDims: state.dimensions,
        themeId: state.themeId,
        floorId: state.floorId,
        wallId: state.wallId,
        cabinetFinishId: state.cabinetFinishId,
        counterFinishId: state.counterFinishId,
        lightingMood: state.lightingMood,
        openings: state.openings,
        showDimensions: state.showDimensions,
        autoTour: state.autoTour,
        items: state.items,
        selectedInstanceId: state.selectedInstanceId,
        gridSnap: state.gridSnap
      });
    }
    if (blueprint && state.viewMode !== '3d') {
      blueprint.syncState({
        roomType: state.roomType,
        roomDims: state.dimensions,
        openings: state.openings,
        items: state.items,
        selectedInstanceId: state.selectedInstanceId,
        gridSnap: state.gridSnap,
        lang: getLanguage()
      });
    }
  }

  function applyViewModeLayout() {
    if (!workspaceStageEl || !viewportPaneEl || !blueprintPaneEl) return;
    workspaceStageEl.dataset.viewMode = state.viewMode;
    viewModeBtns.forEach(b => b.classList.toggle('active', b.dataset.view === state.viewMode));

    if (state.viewMode === '3d') {
      viewportPaneEl.hidden = false;
      blueprintPaneEl.hidden = true;
    } else if (state.viewMode === '2d') {
      viewportPaneEl.hidden = true;
      blueprintPaneEl.hidden = false;
    } else {
      viewportPaneEl.hidden = false;
      blueprintPaneEl.hidden = false;
    }

    // Trigger resize so WebGL and 2D canvas fit cleanly
    window.dispatchEvent(new Event('resize'));
    syncViews();
  }

  function renderCameraPresets() {
    if (!camPresetRowEl) return;
    const isEn = getLanguage() === 'en';
    const zones = getRoomCameraZones(state.roomType, state.dimensions);
    const presets = [
      { id: 'orbit', label: t('studioCamOrbit'), kind: 'preset' },
      ...zones.map(z => ({ id: z.id, label: isEn ? z.labelEn : z.labelTr, kind: 'zone', pos: z.pos, target: z.target })),
      { id: 'top', label: t('studioCamTop'), kind: 'preset' },
      { id: 'isometric', label: t('studioCamIso'), kind: 'preset' }
    ];

    camPresetRowEl.innerHTML = presets.map(p => `
      <button
        type="button"
        class="studio-cam-btn ${state.activeCameraId === p.id ? 'active' : ''}"
        data-cam-id="${p.id}"
        data-cam-kind="${p.kind}"
      >${p.label}</button>
    `).join('');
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
      areaBadgeEl.textContent = `${roundToPrecision(width * depth, 1).toFixed(1)} m²`;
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
        <option value="${fm.id}" ${fm.id === state.floorId ? 'selected' : ''}>${isEn ? fm.nameEn : fm.nameTr}</option>
      `).join('');
    }
    if (wallSelectEl) {
      wallSelectEl.innerHTML = WALL_MATERIALS.map(wm => `
        <option value="${wm.id}" ${wm.id === state.wallId ? 'selected' : ''}>${isEn ? wm.nameEn : wm.nameTr}</option>
      `).join('');
    }
    if (cabinetSelectEl) {
      cabinetSelectEl.innerHTML = CABINET_FINISHES.map(cf => `
        <option value="${cf.id}" ${cf.id === state.cabinetFinishId ? 'selected' : ''}>${isEn ? cf.nameEn : cf.nameTr}</option>
      `).join('');
    }
    if (counterSelectEl) {
      counterSelectEl.innerHTML = COUNTER_FINISHES.map(ct => `
        <option value="${ct.id}" ${ct.id === state.counterFinishId ? 'selected' : ''}>${isEn ? ct.nameEn : ct.nameTr}</option>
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

  function renderOpeningsList() {
    if (!openingsListEl) return;
    const isEn = getLanguage() === 'en';
    const wallLabels = isEn
      ? { north: 'North Wall', south: 'South Wall', west: 'West Wall', east: 'East Wall' }
      : { north: 'Kuzey Duvar', south: 'Güney Duvar', west: 'Batı Duvar', east: 'Doğu Duvar' };
    const typeLabels = isEn
      ? { window: 'Window', balcony: 'Balcony Glass', door: 'Door' }
      : { window: 'Pencere', balcony: 'Balkon Cam', door: 'Kapı' };

    if (state.openings.length === 0) {
      openingsListEl.innerHTML = `<span class="studio-empty-hint">${t('studioNoOpenings')}</span>`;
      return;
    }

    openingsListEl.innerHTML = state.openings.map(op => `
      <div class="studio-opening-row" data-op-id="${op.id}">
        <div class="studio-opening-meta">
          <strong>${typeLabels[op.type] || op.type}</strong>
          <span>${wallLabels[op.wall] || op.wall} • ${Math.round(op.width * 100)} cm</span>
        </div>
        <div class="studio-opening-actions">
          <button type="button" class="studio-mini-btn" data-op-shift="-0.5" title="←">◀</button>
          <button type="button" class="studio-mini-btn" data-op-shift="0.5" title="→">▶</button>
          <button type="button" class="studio-mini-btn studio-mini-btn--danger" data-op-remove="1">×</button>
        </div>
      </div>
    `).join('');
  }

  function renderSavedDesigns() {
    if (!savedListEl) return;
    const isEn = getLanguage() === 'en';
    let list = [];
    try {
      list = JSON.parse(window.localStorage?.getItem(STUDIO_SAVED_DESIGNS_KEY) || '[]');
    } catch (_) {}

    if (!Array.isArray(list) || list.length === 0) {
      savedListEl.innerHTML = `<span class="studio-empty-hint">${t('studioNoSavedDesigns')}</span>`;
      return;
    }

    savedListEl.innerHTML = list.map(entry => `
      <div class="studio-saved-card" data-save-id="${entry.id}">
        <div class="studio-saved-meta">
          <strong>${entry.name}</strong>
          <span>${entry.summary}</span>
        </div>
        <div class="studio-saved-actions">
          <button type="button" class="studio-mini-btn" data-save-load="1">${isEn ? 'Load' : 'Yükle'}</button>
          <button type="button" class="studio-mini-btn studio-mini-btn--danger" data-save-del="1">×</button>
        </div>
      </div>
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
      const brandLabel = cat.brandLine === 'nolte' ? (isEn ? 'MODULAR' : 'MODÜLER') : 'DORYA';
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
    const size = getEffectiveItemSize(cat, selected);
    const wCm = Math.round(size.baseWidth * 100);
    const dCm = Math.round(size.baseDepth * 100);
    const clearances = getWallClearancesCm(selected, state.dimensions);

    inspectorEl.hidden = false;
    if (inspectorTitleEl) inspectorTitleEl.textContent = isEn ? cat.nameEn : cat.nameTr;
    if (inspectorSpecsEl) {
      inspectorSpecsEl.textContent = `${wCm} × ${dCm} cm • ${selected.rotationDeg || 0}°`;
    }
    if (inspectorClearanceEl) {
      inspectorClearanceEl.textContent = isEn
        ? `Clear: L ${clearances.left}cm · T ${clearances.north}cm`
        : `Mesafe: Sol ${clearances.left}cm · Üst ${clearances.north}cm`;
    }
    if (inspectorCollisionEl) {
      inspectorCollisionEl.hidden = !colliding;
    }
    if (itemWidthInput) {
      itemWidthInput.min = String(Math.max(40, Math.round(cat.width * 60)));
      itemWidthInput.max = String(Math.min(500, Math.round(cat.width * 200)));
      itemWidthInput.value = String(wCm);
    }
    if (itemWidthVal) itemWidthVal.textContent = `${wCm} cm`;

    if (itemDepthInput) {
      itemDepthInput.min = String(Math.max(35, Math.round(cat.depth * 60)));
      itemDepthInput.max = String(Math.min(400, Math.round(cat.depth * 200)));
      itemDepthInput.value = String(dCm);
    }
    if (itemDepthVal) itemDepthVal.textContent = `${dCm} cm`;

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
    const specs = computeProductionSpecs(state);

    if (itemCountBadgeEl) {
      itemCountBadgeEl.textContent = isEn ? `${specs.totalItems} Pieces` : `${specs.totalItems} Parça`;
    }
    if (bomNolteEl) {
      bomNolteEl.textContent = isEn
        ? `Cabinetry: ${specs.nolteLinearMeters} lm (${specs.nolteCount})`
        : `Dolap: ${specs.nolteLinearMeters} mtül (${specs.nolteCount})`;
    }
    if (bomDoryaEl) {
      bomDoryaEl.textContent = isEn ? `Dorya Bespoke: ${specs.doryaCount}` : `Dorya Mobilya: ${specs.doryaCount}`;
    }
    if (bomTimelineEl) {
      bomTimelineEl.textContent = isEn ? `Est: ~${specs.estimatedWeeks} Wks` : `Termin: ~${specs.estimatedWeeks} Hafta`;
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
    renderOpeningsList();
    renderSavedDesigns();
    renderCatalogFilters();
    renderCatalogGrid();
    renderCameraPresets();
    renderInspector();
    renderPlacedSummary();
    updateHistoryButtons();
    syncViews();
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
    syncViews();

    logger.telemetry('ROOM_3D_ITEM_ADDED', {
      roomType: state.roomType,
      catalogId,
      brandLine: cat.brandLine,
      totalItems: state.items.length
    });
  }

  function updateDimensions(partial) {
    state.dimensions = clampDimensions({ ...state.dimensions, ...partial });
    state.openings = state.openings.map(o => clampOpeningToWall(o, state.dimensions));
    state.items = state.items.map(item => clampItemToRoom(item, state.dimensions));
    persistState();
    renderDimensionControls();
    renderOpeningsList();
    renderInspector();
    syncViews();
  }

  const sharedCallbacks = {
    onSelect: (instanceId) => {
      state.selectedInstanceId = instanceId;
      renderInspector();
      renderPlacedSummary();
      syncViews();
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
        syncViews();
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
  };

  viewport = new Room3DViewport(viewportEl, sharedCallbacks);
  const webglReady = viewport.init();
  if (webglReady) {
    viewport.setCameraPreset('orbit');
  }

  if (blueprintCanvasEl) {
    blueprint = new Room2DBlueprint(blueprintCanvasEl, sharedCallbacks);
  }

  applyViewModeLayout();
  renderAll();

  // Sidebar Tab switching
  if (sidebarTabsEl) {
    sidebarTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-side-tab');
      if (!btn) return;
      state.sidebarTab = btn.dataset.tab;
      sidebarTabsEl.querySelectorAll('.studio-side-tab').forEach(b => b.classList.toggle('active', b === btn));
      sidebarPanels.forEach(p => {
        p.hidden = p.dataset.tabPanel !== state.sidebarTab;
      });
    });
  }

  // View Mode Switcher (3D / Split / 2D)
  viewModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.dataset.view;
      applyViewModeLayout();
      logger.telemetry('ROOM_3D_VIEW_MODE', { viewMode: state.viewMode });
    });
  });

  // Room Type switching
  if (roomTabsEl) {
    roomTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-room-tab');
      if (!btn) return;
      const roomMeta = ROOM_TYPES.find(r => r.id === btn.dataset.room);
      if (!roomMeta) return;

      recordHistory();
      state.roomType = roomMeta.id;
      state.dimensions = { ...roomMeta.defaultDims };
      state.openings = getDefaultOpeningsForRoom(roomMeta.id);
      state.autoVariant = 0;
      state.activeCameraId = 'orbit';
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
    inputEl.addEventListener('input', () => updateDimensions({ [key]: Number(inputEl.value) }));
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
      state.cabinetFinishId = theme.cabinetFinishId;
      state.counterFinishId = theme.counterFinishId;
      persistState();
      renderThemesAndMaterials();
      syncViews();
      logger.telemetry('ROOM_3D_THEME_CHANGED', { themeId: state.themeId });
    });
  }

  const bindSelectFinish = (el, key) => {
    if (!el) return;
    el.addEventListener('change', () => {
      recordHistory();
      state[key] = el.value;
      persistState();
      syncViews();
      logger.telemetry('ROOM_3D_FINISH_CHANGED', { target: key, value: el.value });
    });
  };
  bindSelectFinish(floorSelectEl, 'floorId');
  bindSelectFinish(wallSelectEl, 'wallId');
  bindSelectFinish(cabinetSelectEl, 'cabinetFinishId');
  bindSelectFinish(counterSelectEl, 'counterFinishId');

  if (lightingGroupEl) {
    lightingGroupEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-mood-btn');
      if (!btn) return;
      state.lightingMood = btn.dataset.mood;
      persistState();
      renderThemesAndMaterials();
      syncViews();
      logger.telemetry('ROOM_3D_LIGHTING_CHANGED', { lightingMood: state.lightingMood });
    });
  }

  // Wall Openings Controls
  if (addOpeningBtn) {
    addOpeningBtn.addEventListener('click', () => {
      recordHistory();
      const wall = openingWallSelect?.value || 'west';
      const type = openingTypeSelect?.value || 'window';
      const defaultW = type === 'door' ? 0.95 : (type === 'balcony' ? 2.2 : 1.6);
      const op = clampOpeningToWall({ wall, type, offset: 0, width: defaultW }, state.dimensions);
      state.openings.push(op);
      persistState();
      renderOpeningsList();
      syncViews();
      logger.telemetry('ROOM_3D_OPENING_ADDED', { wall, type });
    });
  }

  if (openingsListEl) {
    openingsListEl.addEventListener('click', (e) => {
      const row = e.target.closest('.studio-opening-row');
      if (!row) return;
      const opId = row.dataset.opId;
      const op = state.openings.find(o => o.id === opId);
      if (!op) return;

      if (e.target.closest('[data-op-remove]')) {
        recordHistory();
        state.openings = state.openings.filter(o => o.id !== opId);
        persistState();
        renderOpeningsList();
        syncViews();
        return;
      }

      const shiftBtn = e.target.closest('[data-op-shift]');
      if (shiftBtn) {
        recordHistory();
        const delta = Number(shiftBtn.dataset.opShift) || 0;
        const updated = clampOpeningToWall({ ...op, offset: op.offset + delta }, state.dimensions);
        Object.assign(op, updated);
        persistState();
        renderOpeningsList();
        syncViews();
      }
    });
  }

  // Save / Load Named Designs & Share Link
  if (saveDesignBtn) {
    saveDesignBtn.addEventListener('click', () => {
      const isEn = getLanguage() === 'en';
      const rawName = (saveNameInput?.value || '').trim();
      const roomMeta = ROOM_TYPES.find(r => r.id === state.roomType) || ROOM_TYPES[0];
      const name = rawName || `${isEn ? roomMeta.nameEn : roomMeta.nameTr} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
      const specs = computeProductionSpecs(state);
      const summary = `${state.dimensions.width}×${state.dimensions.depth}m • ${specs.areaM2}m² • ${specs.totalItems} ${isEn ? 'pcs' : 'parça'}`;

      try {
        const list = JSON.parse(window.localStorage?.getItem(STUDIO_SAVED_DESIGNS_KEY) || '[]');
        list.unshift({
          id: `save_${Date.now().toString(36)}`,
          name,
          summary,
          snapshot: getSnapshot()
        });
        window.localStorage?.setItem(STUDIO_SAVED_DESIGNS_KEY, JSON.stringify(list.slice(0, 12)));
        if (saveNameInput) saveNameInput.value = '';
        renderSavedDesigns();
        logger.telemetry('ROOM_3D_DESIGN_SAVED', { name });
      } catch (_) {}
    });
  }

  if (savedListEl) {
    savedListEl.addEventListener('click', (e) => {
      const card = e.target.closest('.studio-saved-card');
      if (!card) return;
      const saveId = card.dataset.saveId;
      try {
        const list = JSON.parse(window.localStorage?.getItem(STUDIO_SAVED_DESIGNS_KEY) || '[]');
        if (e.target.closest('[data-save-del]')) {
          const next = list.filter(item => item.id !== saveId);
          window.localStorage?.setItem(STUDIO_SAVED_DESIGNS_KEY, JSON.stringify(next));
          renderSavedDesigns();
        } else if (e.target.closest('[data-save-load]')) {
          const found = list.find(item => item.id === saveId);
          if (found?.snapshot) {
            recordHistory();
            applySnapshot(found.snapshot);
          }
        }
      } catch (_) {}
    });
  }

  if (copyShareBtn) {
    copyShareBtn.addEventListener('click', async () => {
      const token = encodeDesignToToken(state);
      if (!token) return;
      const shareUrl = `${window.location.origin}/3d-studyo/?design=${token}`;
      try {
        await navigator.clipboard?.writeText(shareUrl);
        const orig = copyShareBtn.textContent;
        copyShareBtn.textContent = t('studioShareCopied');
        setTimeout(() => { copyShareBtn.textContent = orig; }, 2200);
        logger.telemetry('ROOM_3D_SHARE_LINK_COPIED', { roomType: state.roomType });
      } catch (_) {
        window.prompt('Share URL:', shareUrl);
      }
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
      syncViews();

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
      syncViews();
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
      syncViews();
    });
  }

  if (dimensionsBtn) {
    dimensionsBtn.addEventListener('click', () => {
      state.showDimensions = !state.showDimensions;
      dimensionsBtn.classList.toggle('active', state.showDimensions);
      syncViews();
    });
  }

  if (autoTourBtn) {
    autoTourBtn.addEventListener('click', () => {
      state.autoTour = !state.autoTour;
      autoTourBtn.classList.toggle('active', state.autoTour);
      syncViews();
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
      const summary = buildRoomDesignSummary(state, getLanguage());
      const url = viewport.captureProRender({
        roomName: summary.roomName,
        dimensionsText: `${state.dimensions.width}m × ${state.dimensions.depth}m × ${state.dimensions.height}m`,
        areaM2: summary.areaM2
      });
      if (!url) return;
      const a = document.createElement('a');
      a.href = url;
      a.download = `dorya-3d-${state.roomType}-${Date.now()}.png`;
      a.click();
      logger.telemetry('ROOM_3D_SNAPSHOT_DOWNLOADED', { roomType: state.roomType, itemCount: state.items.length });
    });
  }

  if (camPresetRowEl) {
    camPresetRowEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.studio-cam-btn');
      if (!btn || !viewport || !webglReady) return;
      const camId = btn.dataset.camId;
      const kind = btn.dataset.camKind;
      state.activeCameraId = camId;
      renderCameraPresets();

      if (kind === 'zone') {
        const zone = getRoomCameraZones(state.roomType, state.dimensions).find(z => z.id === camId);
        if (zone) viewport.setCameraTarget(zone.pos, zone.target, 'inside');
      } else {
        viewport.setCameraPreset(camId);
      }
    });
  }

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
    syncViews();
  }

  function deleteSelected() {
    if (!state.selectedInstanceId) return;
    recordHistory();
    state.items = state.items.filter(i => i.instanceId !== state.selectedInstanceId);
    state.selectedInstanceId = null;
    persistState();
    renderInspector();
    renderPlacedSummary();
    syncViews();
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
      syncViews();
    });
  }

  if (duplicateBtn) {
    duplicateBtn.addEventListener('click', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item) return;
      addCatalogItem(item.catalogId);
    });
  }

  const bindCustomSizeInput = (el, prop) => {
    if (!el) return;
    el.addEventListener('change', () => recordHistory());
    el.addEventListener('input', () => {
      const item = state.items.find(i => i.instanceId === state.selectedInstanceId);
      if (!item || item.locked) return;
      const meters = roundToPrecision((Number(el.value) || 100) / 100, 2);
      const updated = clampItemToRoom({ ...item, [prop]: meters }, state.dimensions);
      item[prop] = updated[prop];
      item.x = updated.x;
      item.z = updated.z;
      persistState();
      renderInspector();
      renderPlacedSummary();
      syncViews();
    });
  };
  bindCustomSizeInput(itemWidthInput, 'customWidth');
  bindCustomSizeInput(itemDepthInput, 'customDepth');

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
      syncViews();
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
      syncViews();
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
      const token = encodeDesignToToken(state);
      const shareUrl = token ? `${window.location.origin}/3d-studyo/?design=${token}` : '';
      const enriched = shareUrl
        ? { ...summary, summaryText: `${summary.summaryText}\n\n3D Link: ${shareUrl}` }
        : summary;
      const url = buildRoomDesignWhatsAppUrl(enriched, lang);
      logger.telemetry('ROOM_3D_WHATSAPP_SENT', {
        roomType: state.roomType,
        areaM2: summary.areaM2,
        itemCount: summary.itemCount
      });
      submitInquiryRecord({
        source: '3d_studio',
        clientName: lang === 'en' ? '3D Studio Client' : '3D Stüdyo Müşterisi',
        phone: '',
        city: 'Konya',
        projectType: state.roomType,
        areaM2: summary.areaM2,
        scopeId: 'concept-3d',
        styleId: state.themeId || 'obsidian-walnut',
        notes: summary.summaryText,
        designToken: token || ''
      });
      window.open(url, '_blank', 'noopener');
    });
  }

  if (sendToWizardBtn) {
    sendToWizardBtn.addEventListener('click', () => {
      const lang = getLanguage();
      const summary = buildRoomDesignSummary(state, lang);
      const wizardTarget = document.getElementById('kesif-sihirbazi');
      const areaEl = document.getElementById('areaInput');
      const notesEl = document.getElementById('notesInput');
      const typeEl = document.getElementById('projectTypeSelect');

      logger.telemetry('ROOM_3D_TRANSFERRED_TO_WIZARD', {
        roomType: state.roomType,
        areaM2: summary.areaM2
      });

      if (!wizardTarget) {
        try {
          window.sessionStorage?.setItem('dorya_wizard_prefill', JSON.stringify({
            areaM2: Math.max(20, Math.round(summary.areaM2)),
            notes: summary.summaryText,
            roomType: state.roomType
          }));
        } catch (_) {}
        window.location.href = '/iletisim/#kesif-sihirbazi';
        return;
      }

      if (areaEl) {
        areaEl.value = String(Math.max(20, Math.round(summary.areaM2)));
        areaEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (notesEl) {
        notesEl.value = summary.summaryText;
      }
      if (typeEl && state.roomType === 'kitchen') {
        typeEl.value = 'Mutfak Renovasyonu';
      }

      wizardTarget.scrollIntoView({ behavior: 'smooth' });
    });
  }

  window.addEventListener('languageChanged', () => {
    renderAll();
  });

  function refreshCatalog() {
    renderCatalogGrid();
    renderInspector();
    renderPlacedSummary();
    syncViews();
  }

  return { state, viewport, blueprint, history, refreshCatalog };
}
