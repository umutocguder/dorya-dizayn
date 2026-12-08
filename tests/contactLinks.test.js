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

test('Homepage contact and address elements are clickable links', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  assert.ok(html.includes('<a href="https://maps.google.com/?q='), 'index.html must include Google Maps links');
  assert.ok(html.includes('class="hero-geo-tag js-address-link"'), 'Hero geo tag must be clickable');
  assert.ok(html.includes('class="hero-floating-card js-address-link"'), 'Hero floating showroom card must be clickable');
  assert.ok(html.includes('class="about-badge js-address-link"'), 'About showroom badge must be clickable');
  assert.ok(html.includes('class="js-address-link footer-contact-link"'), 'Footer address must be clickable');
  assert.ok(html.includes('href="tel:03323200007" class="js-phone-link js-phone-text tnum footer-contact-link footer-phone-link"'), 'Footer phone must be clickable');
  assert.ok(html.includes('href="mailto:info@doryamimarlik.com.tr" class="js-email-link footer-contact-link"'), 'Footer email must be clickable');
  assert.ok(html.includes('href="https://wa.me/905354031363" target="_blank" rel="noopener noreferrer" class="footer-contact-link"'), 'Footer WhatsApp must be clickable');
  assert.ok(!html.includes('<p class="js-phone-text tnum"'), 'Footer phone must not be a plain non-clickable paragraph');
});

test('Contact, About and KVKK pages expose clickable address and email links', () => {
  const contactHtml = fs.readFileSync(path.join(ROOT_DIR, 'iletisim/index.html'), 'utf8');
  assert.ok(contactHtml.includes('<p><a href="https://maps.google.com/?q='), 'Contact page address text must be clickable');
  assert.ok(contactHtml.includes('href="tel:03323200007"'), 'Contact page phone must be clickable');
  assert.ok(contactHtml.includes('href="mailto:info@doryamimarlik.com.tr"'), 'Contact page email must be clickable');

  const aboutHtml = fs.readFileSync(path.join(ROOT_DIR, 'hakkimizda/index.html'), 'utf8');
  assert.ok(aboutHtml.includes('class="about-badge js-address-link"'), 'About page showroom badge must be clickable');

  const kvkkHtml = fs.readFileSync(path.join(ROOT_DIR, 'legal/kvkk.html'), 'utf8');
  assert.ok(kvkkHtml.includes('href="mailto:info@doryamimarlik.com.tr"'), 'KVKK email address must be clickable');
});
