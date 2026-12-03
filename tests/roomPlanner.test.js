/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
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
  clampOpeningToWall,
  computeProductionSpecs,
  computeSmartSnap,
  decodeDesignFromToken,
  encodeDesignToToken,
  getCatalogItemById,
  getDefaultOpeningsForRoom,
  getEffectiveItemSize,
  getRotatedFootprint,
  getRoomCameraZones,
  getRoomPartitions,
  getWallClearancesCm,
  clampItemToRoom,
  checkCollision,
  createPlacedItem,
  createHistoryStack,
  findOpenSpot,
  autoDesignRoom,
  buildRoomDesignSummary,
  snapToGrid
} from '../src/roomPlannerEngine.js';
import { buildRoomDesignWhatsAppUrl } from '../src/whatsappConsultant.js';

test('ROOM_TYPES, material libraries, and FURNITURE_CATALOG cover full PRO studio scope', () => {
  const roomIds = ROOM_TYPES.map(r => r.id);
  assert.deepEqual(roomIds, ['villa-floor', 'residence-1plus1', 'open-plan', 'kitchen', 'living', 'bedroom']);
  assert.ok(ROOM_THEMES.length >= 4);
  assert.ok(FLOOR_MATERIALS.length >= 5);
  assert.ok(WALL_MATERIALS.length >= 4);
  assert.ok(ITEM_FINISH_PALETTE.length >= 6);
  assert.equal(LIGHTING_MOODS.length, 3);

  const nolteItems = FURNITURE_CATALOG.filter(c => c.brandLine === 'nolte');
  const doryaItems = FURNITURE_CATALOG.filter(c => c.brandLine === 'dorya');
  assert.ok(nolteItems.length >= 6, 'Should include expanded Nolte kitchen and wardrobe systems');
  assert.ok(doryaItems.length >= 14, 'Should include expanded Dorya bespoke furniture pieces');
});

test('clampDimensions enforces safe min/max architectural bounds', () => {
  const tooSmall = clampDimensions({ width: 0.5, depth: 1.0, height: 1.2 });
  assert.deepEqual(tooSmall, { width: 2.5, depth: 2.5, height: 2.4 });

  const tooLarge = clampDimensions({ width: 30, depth: 25, height: 8 });
  assert.deepEqual(tooLarge, { width: 14.0, depth: 14.0, height: 4.4 });

  const valid = clampDimensions({ width: 5.45, depth: 4.14, height: 2.95 });
  assert.deepEqual(valid, { width: 5.5, depth: 4.1, height: 3.0 });
});

test('getRotatedFootprint computes bounding boxes for 90-degree, arbitrary angles, and scale', () => {
  const sofa = getCatalogItemById('dorya-3seat-sofa');
  assert.ok(sofa);

  const fp0 = getRotatedFootprint(sofa, 0, 1);
  assert.equal(fp0.width, sofa.width);
  assert.equal(fp0.depth, sofa.depth);

  const fp90 = getRotatedFootprint(sofa, 90, 1);
  assert.equal(fp90.width, sofa.depth);
  assert.equal(fp90.depth, sofa.width);

  const fp45 = getRotatedFootprint(sofa, 45, 1.2);
  assert.ok(fp45.width > sofa.width);
  assert.ok(fp45.depth > sofa.depth);
  assert.equal(fp45.scale, 1.2);
});

test('clampItemToRoom keeps furniture strictly inside room walls', () => {
  const roomDims = { width: 4.0, depth: 4.0, height: 2.8 };
  const placed = createPlacedItem('nolte-straight-kitchen', 10, -10, 0, roomDims);
  const cat = getCatalogItemById('nolte-straight-kitchen');

  assert.ok(placed.x + cat.width / 2 <= roomDims.width / 2);
  assert.ok(placed.z - cat.depth / 2 >= -roomDims.depth / 2);
});

test('getWallClearancesCm computes accurate centimeter distances from walls', () => {
  const roomDims = { width: 4.0, depth: 4.0, height: 2.8 };
  const table = createPlacedItem('dorya-coffee-table', 0, 0, 0, roomDims);
  const clear = getWallClearancesCm(table, roomDims);
  assert.equal(clear.left, 135);
  assert.equal(clear.right, 135);
  assert.equal(clear.north, 163);
});

test('checkCollision detects furniture overlaps, partition wall collisions, and ignores rugs', () => {
  const roomDims = { width: 8.8, depth: 5.8, height: 2.9 };
  const sofa = createPlacedItem('dorya-3seat-sofa', 0, 0, 0, roomDims);
  const collidingTable = createPlacedItem('dorya-coffee-table', 0.2, 0.1, 0, roomDims);
  const clearTable = createPlacedItem('dorya-coffee-table', 0, -1.3, 0, roomDims);
  const rugUnderSofa = createPlacedItem('dorya-rug', 0, 0, 0, roomDims);

  assert.equal(checkCollision(collidingTable, [sofa]), true);
  assert.equal(checkCollision(clearTable, [sofa]), false);
  assert.equal(checkCollision(rugUnderSofa, [sofa]), false);

  const { partitions } = getRoomPartitions('residence-1plus1', roomDims);
  assert.ok(partitions.length >= 2);
  const splitX = partitions[0].x;
  const hittingWall = createPlacedItem('dorya-armchair', splitX, -1.5, 0, roomDims);
  assert.equal(checkCollision(hittingWall, [], null, 0.04, partitions), true);
});

test('findOpenSpot locates collision-free placement for additional pieces', () => {
  const roomDims = { width: 5.5, depth: 4.5, height: 2.8 };
  const existing = [createPlacedItem('dorya-coffee-table', 0, 0, 0, roomDims)];
  const armchair = getCatalogItemById('dorya-armchair');
  const spot = findOpenSpot(armchair, roomDims, existing);

  assert.equal(checkCollision(spot, existing), false);
  const clamped = clampItemToRoom(spot, roomDims);
  assert.equal(spot.x, clamped.x);
  assert.equal(spot.z, clamped.z);
});

test('autoDesignRoom generates collision-free layouts across single rooms and multi-room home plans', () => {
  const cases = [
    { type: 'villa-floor', dims: { width: 11.4, depth: 7.6, height: 3.1 }, expectBoth: true },
    { type: 'residence-1plus1', dims: { width: 8.8, depth: 5.8, height: 2.9 }, expectBoth: true },
    { type: 'open-plan', dims: { width: 8.2, depth: 5.4, height: 3.0 }, expectBoth: true },
    { type: 'kitchen', dims: { width: 3.2, depth: 3.2, height: 2.8 }, expectBrand: 'nolte' },
    { type: 'kitchen', dims: { width: 6.0, depth: 5.2, height: 3.0 }, expectBrand: 'nolte' },
    { type: 'living', dims: { width: 3.5, depth: 3.4, height: 2.8 }, expectBrand: 'dorya' },
    { type: 'living', dims: { width: 7.0, depth: 5.5, height: 3.0 }, expectBrand: 'dorya' },
    { type: 'bedroom', dims: { width: 4.8, depth: 4.2, height: 2.8 }, expectBrand: 'nolte' }
  ];

  for (const tc of cases) {
    const items = autoDesignRoom(tc.type, tc.dims, 0);
    const { partitions } = getRoomPartitions(tc.type, tc.dims);
    assert.ok(items.length >= 2, `Expected at least 2 items for ${tc.type}`);

    for (const item of items) {
      const cat = getCatalogItemById(item.catalogId);
      assert.ok(cat);
      const fp = getRotatedFootprint(cat, item.rotationDeg, item.scale);
      assert.ok(Math.abs(item.x) + fp.width / 2 <= tc.dims.width / 2 + 0.02);
      assert.ok(Math.abs(item.z) + fp.depth / 2 <= tc.dims.depth / 2 + 0.02);
      assert.equal(
        checkCollision(item, items, item.instanceId, 0.04, partitions),
        false,
        `Collision in ${tc.type} for ${item.catalogId}`
      );
    }

    if (tc.expectBoth) {
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === 'nolte'), `${tc.type} should include Nolte`);
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === 'dorya'), `${tc.type} should include Dorya`);
    } else if (tc.expectBrand) {
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === tc.expectBrand));
    }
  }
});

test('createHistoryStack supports undo, redo, and clears redo branch on new edits', () => {
  const stack = createHistoryStack(5);
  assert.equal(stack.canUndo(), false);
  assert.equal(stack.canRedo(), false);

  stack.push({ count: 1 });
  stack.push({ count: 2 });
  assert.equal(stack.canUndo(), true);

  const u1 = stack.undo({ count: 3 });
  assert.deepEqual(u1, { count: 2 });
  assert.equal(stack.canRedo(), true);

  const r1 = stack.redo({ count: 2 });
  assert.deepEqual(r1, { count: 3 });

  stack.undo({ count: 3 });
  stack.push({ count: 99 });
  assert.equal(stack.canRedo(), false);
});

test('snapToGrid rounds values cleanly to 10cm steps', () => {
  assert.equal(snapToGrid(1.24, 0.1), 1.2);
  assert.equal(snapToGrid(-0.87, 0.1), -0.9);
});

test('buildRoomDesignSummary and buildRoomDesignWhatsAppUrl include PRO finishes and lighting mood', () => {
  const dims = { width: 11.4, depth: 7.6, height: 3.1 };
  const items = autoDesignRoom('villa-floor', dims, 0);
  items[0].finishId = 'sage-olive';

  const summaryTr = buildRoomDesignSummary({
    roomType: 'villa-floor',
    dimensions: dims,
    themeId: 'obsidian-walnut',
    floorId: 'calacatta-marble',
    wallId: 'warm-alabaster',
    lightingMood: 'evening',
    items
  }, 'tr');

  assert.equal(summaryTr.areaM2, 86.6);
  assert.ok(summaryTr.summaryText.includes('Calacatta Gold Mermer'));
  assert.ok(summaryTr.summaryText.includes('Akşam LED Ambiyansı'));
  assert.ok(summaryTr.summaryText.includes('Adaçayı Yeşili'));

  const waTr = buildRoomDesignWhatsAppUrl(summaryTr, 'tr');
  assert.ok(decodeURIComponent(waTr).includes('3D STÜDYO ODA TASARIMIM'));

  const summaryEn = buildRoomDesignSummary({
    roomType: 'residence-1plus1',
    dimensions: { width: 8.8, depth: 5.8, height: 2.9 },
    themeId: 'calacatta-oak',
    floorId: 'herringbone-oak',
    wallId: 'warm-alabaster',
    lightingMood: 'golden-hour',
    items: autoDesignRoom('residence-1plus1', { width: 8.8, depth: 5.8, height: 2.9 }, 0)
  }, 'en');

  assert.ok(summaryEn.summaryText.includes('Golden Hour'));
  const waEn = buildRoomDesignWhatsAppUrl(summaryEn, 'en');
  assert.ok(decodeURIComponent(waEn).includes('3D STUDIO ROOM CONFIGURATION'));
});

test('v2.0.0 PRO: custom item dimensions, openings clamping, smart snap, and camera zones', () => {
  assert.ok(CABINET_FINISHES.length >= 6);
  assert.ok(COUNTER_FINISHES.length >= 4);

  const sofa = getCatalogItemById('dorya-3seat-sofa');
  const customSofa = createPlacedItem('dorya-3seat-sofa', 0, 0, 0, { width: 6, depth: 5, height: 3 }, {
    customWidth: 3.1,
    customDepth: 1.15
  });
  const eff = getEffectiveItemSize(sofa, customSofa);
  assert.equal(eff.baseWidth, 3.1);
  assert.equal(eff.baseDepth, 1.15);

  const op = clampOpeningToWall({ wall: 'north', type: 'balcony', offset: 15, width: 2.4 }, { width: 5, depth: 4, height: 3 });
  assert.ok(op.offset <= 1.2);

  const snapRes = computeSmartSnap(
    { instanceId: 'a', catalogId: 'dorya-coffee-table', x: 0.08, z: 1.54 },
    [{ instanceId: 'b', catalogId: 'dorya-3seat-sofa', x: 0.0, z: 1.5 }],
    { width: 6, depth: 5, height: 3 },
    0.14
  );
  assert.equal(snapRes.x, 0);
  assert.equal(snapRes.z, 1.5);
  assert.ok(snapRes.guides.length >= 1);

  const villaZones = getRoomCameraZones('villa-floor', { width: 11.4, depth: 7.6, height: 3.1 });
  assert.equal(villaZones.length, 3);
});

test('v2.0.0 PRO: computeProductionSpecs and URL share token roundtrip', () => {
  const dims = { width: 11.4, depth: 7.6, height: 3.1 };
  const state = {
    roomType: 'villa-floor',
    dimensions: dims,
    themeId: 'obsidian-walnut',
    floorId: 'herringbone-walnut',
    wallId: 'obsidian-plaster',
    cabinetFinishId: 'nolte-anthracite',
    counterFinishId: 'calacatta-gold',
    lightingMood: 'evening',
    openings: getDefaultOpeningsForRoom('villa-floor'),
    items: autoDesignRoom('villa-floor', dims, 0)
  };

  const specs = computeProductionSpecs(state);
  assert.ok(specs.nolteLinearMeters > 3);
  assert.ok(specs.estimatedWeeks >= 6);

  const token = encodeDesignToToken(state);
  assert.ok(token.length > 20);
  const decoded = decodeDesignFromToken(token);
  assert.ok(decoded);
  assert.equal(decoded.roomType, 'villa-floor');
  assert.equal(decoded.cabinetFinishId, 'nolte-anthracite');
  assert.equal(decoded.items.length, state.items.length);
  assert.equal(decoded.openings.length, state.openings.length);
});
