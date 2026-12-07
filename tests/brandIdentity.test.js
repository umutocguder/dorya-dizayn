/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();

test('Brand Identity: favicon.svg exists, has 512x512 viewBox, and contains valid architectural monogram', () => {
  const faviconSvgPath = path.join(ROOT_DIR, 'favicon.svg');
  assert.ok(fs.existsSync(faviconSvgPath), 'favicon.svg must exist in root');

  const content = fs.readFileSync(faviconSvgPath, 'utf8');
  assert.ok(content.includes('viewBox="0 0 512 512"'), 'favicon.svg must have 512x512 viewBox');
  assert.ok(content.includes('linearGradient id="doryaGold"'), 'favicon.svg must define doryaGold gradient');
  assert.ok(content.includes('<svg') && content.includes('</svg>'), 'favicon.svg must be valid SVG');
  assert.ok(!content.includes('DORYA DİZAYN</text>'), 'Favicon emblem should be a pure iconic mark without micro-text clutter');
});

test('Brand Identity: All required favicon and social graphic files exist and are populated', () => {
  const expectedFiles = [
    'favicon.svg',
    'favicon.ico',
    'apple-touch-icon.png',
    'og-image.png',
    'assets/icons/logo.svg',
    'assets/images/favicon.png'
  ];

  for (const relPath of expectedFiles) {
    const fullPath = path.join(ROOT_DIR, relPath);
    assert.ok(fs.existsSync(fullPath), `Asset file "${relPath}" must exist`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 200, `Asset file "${relPath}" must not be empty (got ${stat.size} bytes)`);
  }
});

test('Brand Identity: index.html implements Rule 13 strict 1:1 identity between in-site logo and favicon', () => {
  const indexPath = path.join(ROOT_DIR, 'index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');

  // Verify browser head favicons
  assert.ok(indexHtml.includes('<link rel="icon" type="image/svg+xml" href="/favicon.svg">'));
  assert.ok(indexHtml.includes('<link rel="icon" type="image/x-icon" href="/favicon.ico">'));
  assert.ok(indexHtml.includes('<link rel="apple-touch-icon" href="/apple-touch-icon.png">'));

  // Verify in-site brand logo in header, mobile drawer and footer
  assert.ok(indexHtml.includes('<img src="/favicon.svg" alt="Dorya Dizayn" class="brand-logo" width="36" height="36">'));
  assert.ok(indexHtml.includes('<img src="/favicon.svg" alt="Dorya Dizayn" class="mobile-drawer-logo" width="36" height="36">'));
  assert.ok(indexHtml.includes('<img src="/favicon.svg" alt="Dorya Dizayn" style="width: 38px; height: 38px; border-radius: 8px;">'));
  assert.ok(indexHtml.includes('id="themeToggleBtn"'), 'Header must expose Dark/Light theme toggle button');
  assert.ok(indexHtml.includes('href="/kurumsal-kimlik/"'), 'Footer must link to Corporate Identity guide');
});

test('Brand Identity: Logo alternatives (dark & light) and Corporate Identity guide exist', () => {
  const identityFiles = [
    'kurumsal-kimlik/index.html',
    'assets/icons/logo-alt-pylon.svg',
    'assets/icons/logo-alt-pylon-light.svg',
    'assets/icons/logo-alt-colonnade.svg',
    'assets/icons/logo-alt-colonnade-light.svg',
    'assets/icons/logo-alt-vault.svg',
    'assets/icons/logo-alt-vault-light.svg',
    'assets/icons/logo-alt-isopylon.svg',
    'assets/icons/logo-alt-isopylon-light.svg',
    'assets/icons/logo-alt-doric.svg',
    'assets/icons/logo-alt-doric-light.svg',
    'assets/icons/logo-alt-portal.svg',
    'assets/icons/logo-alt-portal-light.svg',
    'assets/icons/logo-alt-grid.svg',
    'assets/icons/logo-alt-grid-light.svg'
  ];

  for (const relPath of identityFiles) {
    const fullPath = path.join(ROOT_DIR, relPath);
    assert.ok(fs.existsSync(fullPath), `Identity asset "${relPath}" must exist`);
    assert.ok(fs.statSync(fullPath).size > 200, `Identity asset "${relPath}" must not be empty`);
  }

  const brandGuide = fs.readFileSync(path.join(ROOT_DIR, 'kurumsal-kimlik/index.html'), 'utf8');
  assert.ok(brandGuide.includes('DORYA MİMARLIK'), 'Brand guide must cover Dorya Mimarlık corporate entity');
  assert.ok(brandGuide.includes('brandThemeToggle'), 'Brand guide must support Dark/Light theme toggle');
  assert.ok(brandGuide.includes('js-brand-lang'), 'Brand guide must support TR/EN language toggle');
  assert.ok(brandGuide.includes('js-select-logo'), 'Brand guide must allow selecting logo alternatives');
});

test('Multi-page Architecture: Minimal homepage links cleanly to dedicated subpages and submenus', () => {
  const pages = [
    '3d-studyo/index.html',
    'projeler/index.html',
    'koleksiyonlar/index.html',
    'hakkimizda/index.html',
    'iletisim/index.html'
  ];
  for (const p of pages) {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, p)), `Dedicated subpage "${p}" must exist`);
  }

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('class="nav-submenu"'), 'Header must contain dropdown submenus');
  assert.ok(indexHtml.includes('id="tasarim-studyosu-ozet"'), 'Homepage must include the 3D Evinizi Duzenleyin invitation block');
  assert.ok(indexHtml.includes('data-limit="4"'), 'Homepage portfolio showcase must stay curated to 4 featured projects');
  assert.ok(!indexHtml.includes('id="studio3dCanvas"'), 'Heavy inline 3D CAD canvas must live on /3d-studyo/ rather than cluttering homepage');
});
