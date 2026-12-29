/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { detectGeoCountryAsync } from '../src/i18n.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('security headers cover every page', () => {
  const siteRules = read('_headers').split('\n\n').find((block) => block.startsWith('/*\n'));
  for (const header of ['Content-Security-Policy:', 'Strict-Transport-Security:', 'X-Frame-Options:', 'X-Content-Type-Options: nosniff']) {
    assert.ok(siteRules.includes(header), header);
  }
});

test('visitor analytics runs on public pages, not in the admin panel, and is disclosed', () => {
  const [siteRules, adminRules] = read('_headers').split('/yonetim/*');
  const scriptSources = (rules) => rules.match(/script-src ([^;]*)/)[1];
  assert.match(scriptSources(siteRules), /https:\/\/static\.cloudflareinsights\.com/);
  assert.doesNotMatch(scriptSources(adminRules), /cloudflareinsights/);
  for (const page of ['legal/gizlilik.html', 'legal/kvkk.html']) assert.match(read(page), /Cloudflare Web Analytics/);
});

test('each contact form links to the privacy notice', () => {
  const forms = read('iletisim/index.html').match(/<form[\s\S]*?<\/form>/g);
  assert.equal(forms.length, 2);
  for (const form of forms) assert.match(form, /href="\/legal\/kvkk\.html"/);
});

test('country lookup stays on the same origin', async (t) => {
  let requested;
  t.mock.method(globalThis, 'fetch', async (url) => {
    requested = url;
    return new Response('ip=192.0.2.1\nloc=DE\ntls=TLSv1.3\n');
  });
  assert.equal(await detectGeoCountryAsync(), 'DE');
  assert.equal(requested, '/cdn-cgi/trace');
});
