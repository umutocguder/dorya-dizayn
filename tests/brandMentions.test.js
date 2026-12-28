/**
 * Created by 11Hopem
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { mergeCmsCollections } from '../src/siteCms.js';

const ROOT = new URL('../', import.meta.url);
const SKIPPED_DIRS = new Set(['node_modules', 'tests', 'graphify-out', 'data', 'functions']);
const TRADEMARK_NOTICE = 'legal/yasal-bilgilendirme.html';
const SUPPLIER_NAME = /(?<![A-Za-z])(Nolte|NOLTE)(?![A-Z])/;

function sourceFiles(dir = '') {
  return readdirSync(new URL(dir || '.', ROOT), { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || SKIPPED_DIRS.has(entry.name)) return [];
    if (entry.isDirectory()) return sourceFiles(`${dir}${entry.name}/`);
    return /\.(html|js)$/.test(entry.name) ? [`${dir}${entry.name}`] : [];
  });
}

test('supplier name is shown only in the legal trademark notice', () => {
  const files = sourceFiles();
  assert.ok(files.includes('index.html') && files.includes('src/i18n.js'));
  const mentions = files.filter(file => SUPPLIER_NAME.test(readFileSync(new URL(file, ROOT), 'utf8')));
  assert.deepEqual(mentions, [TRADEMARK_NOTICE]);
});

test('kitchen request from the 3D studio matches a contact form option', () => {
  const form = readFileSync(new URL('iletisim/index.html', ROOT), 'utf8');
  for (const file of ['src/roomStudioUi.js', 'assets/app.js']) {
    const [, value] = readFileSync(new URL(file, ROOT), 'utf8').match(/typeEl\.value = '([^']+)'/);
    assert.ok(form.includes(`<option value="${value}"`), `${file}: ${value}`);
  }
});

test('renaming a collection in the panel drops its built-in English name', () => {
  const base = () => [{ id: 'a', brand: 'Mutfak', brandEn: 'Kitchen' }];
  assert.equal(mergeCmsCollections(base(), [{ id: 'a', brand: 'Yeni Ad' }])[0].brandEn, undefined);
  assert.equal(mergeCmsCollections(base(), [{ id: 'a', brand: 'Mutfak' }])[0].brandEn, 'Kitchen');
});
