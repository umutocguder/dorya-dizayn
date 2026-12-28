/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_PROFILE,
  STUDIO_METRICS,
  PROJECTS,
  PROJECT_CATEGORIES,
  PRODUCT_COLLECTIONS,
  CERTIFICATES,
  PRESS_FEATURES,
  REFERENCES,
  BEFORE_AFTER_SHOWCASE
} from '../src/doryaData.js';

test('Studio profile contains accurate Dorya Dizayn and Dorya Mimarlik corporate information', () => {
  assert.equal(STUDIO_PROFILE.projectName, 'Dorya Dizayn');
  assert.equal(STUDIO_PROFILE.brandName, 'Dorya Dizayn');
  assert.equal(STUDIO_PROFILE.originalBrandName, 'Dorya Mimarlık');
  assert.equal(STUDIO_PROFILE.founder, 'Mimar Aysun Özçelik');
  assert.equal(STUDIO_PROFILE.city, 'Konya');
  assert.equal(STUDIO_PROFILE.district, 'Meram');
  assert.equal(STUDIO_PROFILE.phone, '0332 320 00 07');
  assert.equal(STUDIO_PROFILE.email, 'info@doryamimarlik.com.tr');
  assert.ok(STUDIO_PROFILE.address.includes('Meram'));
  assert.ok(STUDIO_PROFILE.dealership.includes('Yetkili Bayi'));
});

test('Studio metrics validate professional standing and project scale', () => {
  assert.ok(STUDIO_METRICS.length >= 4);
  const years = STUDIO_METRICS.find(m => m.label.includes('Yıllık'));
  assert.ok(years);
  assert.equal(years.value, '25+');
});

test('Projects array contains exactly 21 real completed architectural projects', () => {
  assert.equal(PROJECTS.length, 21);
  const yakapark = PROJECTS.find(p => p.id === 'yakapark-konutlari');
  assert.ok(yakapark);
  assert.equal(yakapark.category, 'residential');
  assert.ok(yakapark.images.length >= 6);

  const antalya = PROJECTS.find(p => p.id === 'antalya-villa');
  assert.ok(antalya);
  assert.equal(antalya.category, 'before-after');
  assert.equal(antalya.isBeforeAfter, true);

  const cankaya = PROJECTS.find(p => p.id === 'ankara-cankaya');
  assert.ok(cankaya);
  assert.equal(cankaya.category, 'concept');
});

test('Project categories cover residential, before-after, commercial, and concept', () => {
  const ids = PROJECT_CATEGORIES.map(c => c.id);
  assert.ok(ids.includes('all'));
  assert.ok(ids.includes('residential'));
  assert.ok(ids.includes('before-after'));
  assert.ok(ids.includes('commercial'));
  assert.ok(ids.includes('concept'));
});

test('Product collections include kitchens, wardrobes, Trend and Table-Chairs', () => {
  assert.equal(PRODUCT_COLLECTIONS.length, 4);
  const kuchen = PRODUCT_COLLECTIONS.find(p => p.id === 'nolte-kuchen');
  assert.ok(kuchen);
  assert.equal(kuchen.origin, 'Almanya');
  assert.ok(kuchen.subcategories.some(s => s.models.some(m => m.name === 'Windsor Lack' && m.image)));
  assert.ok(kuchen.subcategories.some(s => s.models.some(m => m.name === 'Portland' && m.image)));

  const mobel = PRODUCT_COLLECTIONS.find(p => p.id === 'nolte-mobel');
  assert.ok(mobel);
  assert.ok(mobel.subcategories.some(s => s.models.some(m => m.includes('Horizont'))));
});

test('Certificates, press features and references are fully populated', () => {
  assert.equal(CERTIFICATES.length, 7);
  assert.equal(PRESS_FEATURES.length, 9);
  assert.ok(REFERENCES.length >= 28);
  assert.ok(REFERENCES.includes('Tepekent Mimarlık'));
  assert.ok(REFERENCES.includes('Özboyacı İnşaat'));
  assert.ok(REFERENCES.includes('Tat Yapı'));
});

test('Before/after showcase contains valid paired transformations', () => {
  assert.equal(BEFORE_AFTER_SHOWCASE.length, 4);
  for (const item of BEFORE_AFTER_SHOWCASE) {
    assert.ok(item.id);
    assert.ok(item.title);
    assert.ok(item.beforeImage);
    assert.ok(item.afterImage);
  }
});

