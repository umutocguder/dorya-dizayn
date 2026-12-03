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
  FURNITURE_CATALOG,
  clampDimensions,
  getCatalogItemById,
  getRotatedFootprint,
  clampItemToRoom,
  checkCollision,
  createPlacedItem,
  findOpenSpot,
  autoDesignRoom,
  buildRoomDesignSummary,
  snapToGrid
} from '../src/roomPlannerEngine.js';
import { buildRoomDesignWhatsAppUrl } from '../src/whatsappConsultant.js';

test('ROOM_TYPES and FURNITURE_CATALOG cover both Nolte kitchens and Dorya custom furniture', () => {
  const roomIds = ROOM_TYPES.map(r => r.id);
  assert.deepEqual(roomIds, ['kitchen', 'living', 'bedroom', 'open-plan']);
  assert.ok(ROOM_THEMES.length >= 3);

  const nolteItems = FURNITURE_CATALOG.filter(c => c.brandLine === 'nolte');
  const doryaItems = FURNITURE_CATALOG.filter(c => c.brandLine === 'dorya');
  assert.ok(nolteItems.length >= 5, 'Should include Nolte kitchen and wardrobe systems');
  assert.ok(doryaItems.length >= 10, 'Should include Dorya bespoke furniture pieces');
});

test('clampDimensions enforces safe min/max architectural bounds', () => {
  const tooSmall = clampDimensions({ width: 0.5, depth: 1.0, height: 1.2 });
  assert.deepEqual(tooSmall, { width: 2.5, depth: 2.5, height: 2.4 });

  const tooLarge = clampDimensions({ width: 30, depth: 25, height: 8 });
  assert.deepEqual(tooLarge, { width: 12.0, depth: 12.0, height: 4.2 });

  const valid = clampDimensions({ width: 5.45, depth: 4.14, height: 2.95 });
  assert.deepEqual(valid, { width: 5.5, depth: 4.1, height: 3.0 });
});

test('getRotatedFootprint swaps width and depth at 90 and 270 degrees', () => {
  const sofa = getCatalogItemById('dorya-3seat-sofa');
  assert.ok(sofa);

  const fp0 = getRotatedFootprint(sofa, 0);
  assert.equal(fp0.width, sofa.width);
  assert.equal(fp0.depth, sofa.depth);

  const fp90 = getRotatedFootprint(sofa, 90);
  assert.equal(fp90.width, sofa.depth);
  assert.equal(fp90.depth, sofa.width);

  const fp270 = getRotatedFootprint(sofa, 270);
  assert.equal(fp270.width, sofa.depth);
  assert.equal(fp270.depth, sofa.width);
});

test('clampItemToRoom keeps furniture strictly inside room walls', () => {
  const roomDims = { width: 4.0, depth: 4.0, height: 2.8 };
  const placed = createPlacedItem('nolte-straight-kitchen', 10, -10, 0, roomDims);
  const cat = getCatalogItemById('nolte-straight-kitchen');

  assert.ok(placed.x + cat.width / 2 <= roomDims.width / 2);
  assert.ok(placed.z - cat.depth / 2 >= -roomDims.depth / 2);
});

test('checkCollision detects overlapping solid furniture and ignores rugs', () => {
  const roomDims = { width: 6.0, depth: 5.0, height: 2.9 };
  const sofa = createPlacedItem('dorya-3seat-sofa', 0, 0, 0, roomDims);
  const collidingTable = createPlacedItem('dorya-coffee-table', 0.2, 0.1, 0, roomDims);
  const clearTable = createPlacedItem('dorya-coffee-table', 0, -1.3, 0, roomDims);
  const rugUnderSofa = createPlacedItem('dorya-rug', 0, 0, 0, roomDims);

  assert.equal(checkCollision(collidingTable, [sofa]), true);
  assert.equal(checkCollision(clearTable, [sofa]), false);
  assert.equal(checkCollision(rugUnderSofa, [sofa]), false);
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

test('autoDesignRoom generates collision-free, dimension-adapted layouts for every room type', () => {
  const cases = [
    { type: 'kitchen', dims: { width: 3.2, depth: 3.2, height: 2.8 }, expectBrand: 'nolte' },
    { type: 'kitchen', dims: { width: 6.0, depth: 5.2, height: 3.0 }, expectBrand: 'nolte' },
    { type: 'living', dims: { width: 3.5, depth: 3.4, height: 2.8 }, expectBrand: 'dorya' },
    { type: 'living', dims: { width: 7.0, depth: 5.5, height: 3.0 }, expectBrand: 'dorya' },
    { type: 'bedroom', dims: { width: 4.5, depth: 4.2, height: 2.8 }, expectBrand: 'nolte' },
    { type: 'open-plan', dims: { width: 8.2, depth: 5.4, height: 3.0 }, expectBoth: true }
  ];

  for (const tc of cases) {
    const items = autoDesignRoom(tc.type, tc.dims, 0);
    assert.ok(items.length >= 2, `Expected at least 2 items for ${tc.type} (${tc.dims.width}x${tc.dims.depth})`);

    for (const item of items) {
      const cat = getCatalogItemById(item.catalogId);
      assert.ok(cat);
      // Verify within room walls
      const fp = getRotatedFootprint(cat, item.rotationDeg);
      assert.ok(Math.abs(item.x) + fp.width / 2 <= tc.dims.width / 2 + 0.02);
      assert.ok(Math.abs(item.z) + fp.depth / 2 <= tc.dims.depth / 2 + 0.02);
      // Verify no collisions between placed items
      assert.equal(checkCollision(item, items, item.instanceId), false, `Collision in ${tc.type} for ${item.catalogId}`);
    }

    if (tc.expectBoth) {
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === 'nolte'), 'Open-plan should include Nolte kitchen');
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === 'dorya'), 'Open-plan should include Dorya furniture');
    } else if (tc.expectBrand) {
      assert.ok(items.some(i => getCatalogItemById(i.catalogId).brandLine === tc.expectBrand));
    }
  }
});

test('snapToGrid rounds values cleanly to 10cm steps', () => {
  assert.equal(snapToGrid(1.24, 0.1), 1.2);
  assert.equal(snapToGrid(-0.87, 0.1), -0.9);
});

test('buildRoomDesignSummary and buildRoomDesignWhatsAppUrl format TR and EN consultation payloads', () => {
  const dims = { width: 6.0, depth: 5.0, height: 3.0 };
  const items = autoDesignRoom('open-plan', dims, 0);

  const summaryTr = buildRoomDesignSummary({
    roomType: 'open-plan',
    dimensions: dims,
    themeId: 'obsidian-walnut',
    items
  }, 'tr');

  assert.equal(summaryTr.areaM2, 30);
  assert.ok(summaryTr.summaryText.includes('6m × 5m × 3m'));
  assert.ok(summaryTr.nolteCount >= 1);
  assert.ok(summaryTr.doryaCount >= 1);

  const waTr = buildRoomDesignWhatsAppUrl(summaryTr, 'tr');
  assert.ok(waTr.startsWith('https://wa.me/905354031363?text='));
  assert.ok(decodeURIComponent(waTr).includes('3D STÜDYO ODA TASARIMIM'));

  const summaryEn = buildRoomDesignSummary({
    roomType: 'kitchen',
    dimensions: { width: 4.8, depth: 4.2, height: 2.8 },
    themeId: 'calacatta-oak',
    items: autoDesignRoom('kitchen', { width: 4.8, depth: 4.2, height: 2.8 }, 0)
  }, 'en');

  const waEn = buildRoomDesignWhatsAppUrl(summaryEn, 'en');
  assert.ok(decodeURIComponent(waEn).includes('3D STUDIO ROOM CONFIGURATION'));
});
