/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  PROJECTS,
  PRODUCT_COLLECTIONS,
  CERTIFICATES,
  PRESS_FEATURES,
  BEFORE_AFTER_SHOWCASE,
  REFERENCES
} from '../src/doryaData.js';

const ROOT = process.cwd();

function readWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid RIFF header: ${filePath}`);
  assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `Invalid WEBP signature: ${filePath}`);
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff
    };
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1
    };
  }
  return { width: 0, height: 0 };
}

test('Portfolio, collection, and showcase photos use uniform 1600x1000 HD WebP format', () => {
  const showcasePaths = new Set([
    'assets/images/hero-showcase.webp',
    'assets/images/hakkimizda.webp',
    'assets/images/projeler/ankara-cankaya/1.webp'
  ]);

  for (const p of PROJECTS) {
    assert.ok(p.coverImage.endsWith('.webp'), `Cover must be .webp: ${p.id}`);
    showcasePaths.add(p.coverImage);
    assert.ok(p.images.length > 0, `Project gallery empty: ${p.id}`);
    for (const img of p.images) {
      assert.ok(img.endsWith('.webp'), `Gallery image must be .webp: ${img}`);
      showcasePaths.add(img);
    }
  }

  for (const col of PRODUCT_COLLECTIONS) {
    assert.ok(col.image.endsWith('.webp'), `Collection image must be .webp: ${col.id}`);
    showcasePaths.add(col.image);
  }

  for (const ba of BEFORE_AFTER_SHOWCASE) {
    assert.ok(ba.beforeImage.endsWith('.webp'), `BA before must be .webp: ${ba.id}`);
    assert.ok(ba.afterImage.endsWith('.webp'), `BA after must be .webp: ${ba.id}`);
    showcasePaths.add(ba.beforeImage);
    showcasePaths.add(ba.afterImage);
  }

  for (const rel of showcasePaths) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing HD asset: ${rel}`);
    const dim = readWebpDimensions(abs);
    assert.equal(dim.width, 1600, `Expected 1600px width on ${rel}, got ${dim.width}`);
    assert.equal(dim.height, 1000, `Expected 1000px height on ${rel}, got ${dim.height}`);
  }
});

test('Press (3:2), certificates (3:4), and reference logos (1:1) conform to HD WebP dimensions', () => {
  for (const item of PRESS_FEATURES) {
    assert.ok(item.image.endsWith('.webp'));
    const dim = readWebpDimensions(path.join(ROOT, item.image));
    assert.deepEqual(dim, { width: 1440, height: 960 }, `Press dim mismatch: ${item.image}`);
  }

  for (const cert of CERTIFICATES) {
    assert.ok(cert.image.endsWith('.webp'));
    const dim = readWebpDimensions(path.join(ROOT, cert.image));
    assert.deepEqual(dim, { width: 900, height: 1200 }, `Certificate dim mismatch: ${cert.image}`);
  }

  for (let i = 1; i <= REFERENCES.length; i++) {
    const dim = readWebpDimensions(path.join(ROOT, `assets/images/referanslar/${i}.webp`));
    assert.deepEqual(dim, { width: 600, height: 600 }, `Reference logo dim mismatch: ${i}.webp`);
  }
});

test('All site pages expose secure /yonetim/ Admin Panel entry links and Admin has HD presets', () => {
  const pages = [
    'index.html',
    '3d-studyo/index.html',
    'projeler/index.html',
    'koleksiyonlar/index.html',
    'hakkimizda/index.html',
    'iletisim/index.html'
  ];

  for (const page of pages) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    assert.ok(html.includes('href="/yonetim/"'), `Missing /yonetim/ link on ${page}`);
    assert.ok(html.includes('<script type="importmap">'), `Missing importmap cache-buster on ${page}`);
    assert.ok(html.includes('/src/doryaData.js?v='), `Importmap must version doryaData.js on ${page}`);
  }

  const headers = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  assert.ok(headers.includes('Cache-Control: no-cache, must-revalidate'), 'Root _headers must enforce immediate revalidation');
  assert.ok(!headers.includes('/*.html'), 'Cloudflare _headers must not contain invalid middle-splat /*.html');
  assert.ok(!headers.includes('/assets/*.js'), 'Cloudflare _headers must not contain invalid middle-splat /assets/*.js');

  const adminHtml = fs.readFileSync(path.join(ROOT, 'yonetim/index.html'), 'utf8');
  assert.ok(adminHtml.includes('id="loginForm"'), 'Admin login gate must be present');
  assert.ok(adminHtml.includes('id="mediaFormatSelect"'), 'Admin HD format selector must be present');
  assert.ok(adminHtml.includes('noindex, nofollow'), 'Admin panel must remain non-indexable');
});
