/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  timingSafeEqual,
  hashPasswordPbkdf2,
  verifyPbkdf2Password,
  signSessionToken,
  verifySessionToken,
  verifySameOrigin,
  slugify,
  imageInfo
} from '../functions/_lib/doryaAdminUtils.js';

import {
  DEFAULT_SECTIONS,
  normalizeLayoutConfig,
  sanitizeCustomSection,
  normalizeTextOverrides,
  normalizeBrandTheme,
  normalizeReferences,
  buildPublicCmsPayload
} from '../functions/_lib/doryaCmsUtils.js';

import {
  mergeCatalogItems,
  mergeCmsProjects,
  mergeCmsReferences,
  sanitizePublicUrl
} from '../src/siteCms.js';

test('Admin Security Utils: PBKDF2 hashing and verification', async () => {
  const { salt, hash } = await hashPasswordPbkdf2('DoryaSecure#2026!');
  assert.ok(salt.length === 32);
  assert.ok(hash.length === 64);

  assert.equal(await verifyPbkdf2Password('DoryaSecure#2026!', hash, salt), true);
  assert.equal(await verifyPbkdf2Password('WrongPassword', hash, salt), false);
});

test('Admin Security Utils: HMAC-SHA256 session token signing and tampering protection', async () => {
  const secret = 'test-super-secret-hmac-key-2026';
  const token = await signSessionToken({ role: 'admin', sv: 3 }, secret);
  assert.ok(token.includes('.'));

  const verified = await verifySessionToken(token, secret);
  assert.equal(verified?.role, 'admin');
  assert.equal(verified?.sv, 3);

  const tampered = `${token.slice(0, -4)}aaaa`;
  assert.equal(await verifySessionToken(tampered, secret), null);
  assert.equal(await verifySessionToken(token, 'other-secret'), null);
});

test('Admin Security Utils: CSRF same-origin enforcement and timingSafeEqual', () => {
  assert.equal(timingSafeEqual('abc123', 'abc123'), true);
  assert.equal(timingSafeEqual('abc123', 'abc124'), false);
  assert.equal(timingSafeEqual('short', 'longerstring'), false);

  const sameReq = new Request('https://dorya.11hopem.com/api/admin/projects', {
    method: 'POST',
    headers: { Origin: 'https://dorya.11hopem.com' }
  });
  assert.equal(verifySameOrigin(sameReq), true);

  const evilReq = new Request('https://dorya.11hopem.com/api/admin/projects', {
    method: 'POST',
    headers: { Origin: 'https://evil.example.com' }
  });
  assert.equal(verifySameOrigin(evilReq), false);
});

test('Admin Utils: slugify & imageInfo PNG header detection', () => {
  assert.equal(slugify('Meram Villa & Nolte Şömine!'), 'meram-villa-nolte-somine');
  const pngHeader = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52,
    0, 0, 0x03, 0x20, // width = 800
    0, 0, 0x02, 0x58  // height = 600
  ]);
  const info = imageInfo(pngHeader);
  assert.equal(info?.ext, 'png');
  assert.equal(info?.width, 800);
  assert.equal(info?.height, 600);
});

test('CMS Utils: Layout normalization preserves defaults and custom sections', () => {
  const custom = sanitizeCustomSection({
    title: { tr: 'Nolte Meram Kampanyası', en: 'Nolte Meram Showcase' },
    eyebrow: { tr: 'Özel Vitrin', en: 'Special' },
    body: { tr: 'Satır 1\n\nSatır 2' },
    ctaUrl: 'https://evil.example.com'
  });
  assert.ok(custom?.id.startsWith('custom-'));
  assert.equal(custom?.ctaUrl, 'https://evil.example.com');

  const evilCustom = sanitizeCustomSection({
    title: { tr: 'Test' },
    ctaUrl: 'javascript:alert(1)'
  });
  assert.equal(evilCustom?.ctaUrl, '');

  const normalized = normalizeLayoutConfig({
    sections: [{ id: 'projeler', visible: false }, { id: custom.id, visible: true }],
    customSections: [custom]
  });
  assert.equal(normalized.sections[0].id, 'projeler');
  assert.equal(normalized.sections[0].visible, false);
  assert.ok(normalized.sections.length >= DEFAULT_SECTIONS.length + 1);
});

test('CMS Utils: Text overrides, Brand Theme & Public Payload tombstone masking', () => {
  const texts = normalizeTextOverrides({
    heroTitle: { tr: 'Yeni Başlık', en: 'New Title' },
    'invalid key with spaces': { tr: 'drop' }
  });
  assert.equal(texts.heroTitle.tr, 'Yeni Başlık');
  assert.equal(texts['invalid key with spaces'], undefined);

  const theme = normalizeBrandTheme({ goldPrimary: '#d4af37', bgCanvas: 'invalid' });
  assert.equal(theme.goldPrimary, '#d4af37');
  assert.equal(theme.bgCanvas, '#090a0d');

  const payload = buildPublicCmsPayload({
    settingRows: [{ key: 'texts', value_json: JSON.stringify(texts) }],
    projectRows: [{ id: 'static-proj-1', title: 'Hidden Secret', is_deleted: 1 }]
  });
  assert.equal(payload.projects[0].isDeleted, true);
  assert.equal(payload.projects[0].title, undefined);
});

test('Client SiteCMS helpers: sanitizePublicUrl & catalog/project merging', () => {
  assert.equal(sanitizePublicUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePublicUrl('/api/media/dorya/test.webp'), '/api/media/dorya/test.webp');
  assert.equal(sanitizePublicUrl('#iletisim'), '#iletisim');

  const catalog = [{ id: 'sofa-1', brandLine: 'dorya', width: 2.0, depth: 0.9, height: 0.8 }];
  mergeCatalogItems(catalog, [
    { id: 'sofa-1', isHidden: true },
    { id: 'nolte-custom-island', brandLine: 'nolte', nameTr: 'Özel Ada', width: 2.6, depth: 1.1, height: 0.92 }
  ]);
  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].id, 'nolte-custom-island');

  const projects = [{ id: 'p1', title: 'P1' }, { id: 'p2', title: 'P2' }];
  mergeCmsProjects(projects, [{ id: 'p1', isDeleted: true }]);
  assert.equal(projects.length, 1);
  assert.equal(projects[0].id, 'p2');

  const refs = normalizeReferences([
    { name: 'Tepekent Mimarlık', image: '/assets/images/referanslar/1.webp' },
    { name: 'Bad Ref', image: 'javascript:alert(1)' }
  ]);
  assert.equal(refs.length, 2);
  assert.equal(refs[1].image, '');

  const mergedRefs = mergeCmsReferences(['Fallback Co'], refs);
  assert.equal(mergedRefs[0].name, 'Tepekent Mimarlık');
  assert.equal(mergedRefs[1].image, '/assets/images/referanslar/2.webp');
});
