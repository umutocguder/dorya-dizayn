/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { sceneProgress, stageBlend, copyOpacity } from '../src/scrollScene.js';
import { normalizeProduct, thumbnailUrl } from '../src/siteCms.js';
import { sanitizeSubcategories } from '../functions/_lib/doryaCmsUtils.js';
import { TRANSLATIONS } from '../src/i18n.js';
import { PROJECTS, PRODUCT_COLLECTIONS } from '../src/doryaData.js';
import { seededRandom, logoShape, planShape, villaShape, kitchenShape } from '../src/heroShapes.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('scroll progress and stages stay within bounds', () => {
  assert.equal(sceneProgress(100, 3000, 1000), 0);
  assert.equal(sceneProgress(-1000, 3000, 1000), 0.5);
  assert.equal(sceneProgress(-9000, 3000, 1000), 1);
  assert.deepEqual(stageBlend(0, 4), { index: 0, blend: 0 });
  assert.deepEqual(stageBlend(1, 4), { index: 2, blend: 1 });
  assert.equal(copyOpacity(1, 1), 1);
  assert.equal(copyOpacity(1.5, 1), 0);
});

test('particle shapes fill every point with finite coordinates', () => {
  for (const shape of [logoShape, planShape, villaShape, kitchenShape]) {
    const points = shape(3000, seededRandom(11));
    assert.equal(points.length, 9000);
    assert.ok(points.every(Number.isFinite));
  }
});

test('product models accept plain names and photo objects', () => {
  assert.equal(normalizeProduct('Venta').name, 'Venta');
  const [series] = sanitizeSubcategories([{ name: 'Seri', models: ['Venta', { name: 'Nova', image: 'javascript:alert(1)', note: 'x' }] }]);
  assert.equal(series.models.length, 2);
  assert.ok(!JSON.stringify(series).includes('javascript:'));
});

test('every default cover and product photo has a thumbnail file', () => {
  const images = [
    ...PROJECTS.map(p => p.coverImage),
    ...PRODUCT_COLLECTIONS.flatMap(c => c.subcategories.flatMap(s => s.models.map(m => normalizeProduct(m).image)))
  ].filter(Boolean);
  for (const image of images) assert.ok(existsSync(new URL(`..${thumbnailUrl(image)}`, import.meta.url)), image);
});

test('home opening ends in a kitchen photo and stays editable from the panel', () => {
  const home = read('index.html');
  const photo = home.match(/<img id="heroShowcaseImage"[^>]*>/)[0];
  assert.match(photo, /nolte/);
  for (const [, file] of photo.matchAll(/(\/assets[^ ",]+)/g)) assert.ok(existsSync(new URL(`..${file}`, import.meta.url)), file);
  assert.equal(home.match(/data-copy/g).length, 5);
  const fields = read('yonetim/cmsFields.js');
  for (const [, key] of home.matchAll(/data-i18n="(dust\w+)"/g)) {
    assert.ok(TRANSLATIONS.tr[key] && TRANSLATIONS.en[key], key);
    assert.ok(fields.includes(`'${key}'`), key);
  }
});

test('private folders are redirected', () => {
  assert.match(read('_redirects'), /\/data\/\*/);
  assert.match(read('_redirects'), /\/migrations\/\*/);
});
