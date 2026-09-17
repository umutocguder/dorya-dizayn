/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeText,
  normalizePhone,
  calculateProjectTimeline,
  validateInquiry
} from '../src/projectEstimator.js';

test('Sanitizes HTML tags and malicious scripting vectors', () => {
  const dirty = '<script>alert("hack")</script>Bodrum Villa <b style="color:red">Tasarımı</b>';
  const clean = sanitizeText(dirty);
  assert.ok(!clean.includes('<script>'));
  assert.ok(!clean.includes('<b>'));
  assert.ok(clean.includes('Bodrum Villa Tasarımı'));
});

test('Normalizes various Turkish phone number formats to E.164 without plus', () => {
  assert.equal(normalizePhone('0535 403 13 63'), '905354031363');
  assert.equal(normalizePhone('+90 (535) 403 13 63'), '905354031363');
  assert.equal(normalizePhone('5354031363'), '905354031363');
});

test('Calculates realistic project timelines based on area and service scope', () => {
  const small3d = calculateProjectTimeline(80, 'concept-3d');
  assert.equal(small3d.estimatedWeeks, 2);
  assert.equal(small3d.totalPhases, 4);

  const largeTurnkey = calculateProjectTimeline(450, 'turnkey');
  assert.equal(largeTurnkey.estimatedWeeks, 16);
  assert.ok(largeTurnkey.phases.some(p => p.title.includes('Nolte Montajı')));
});

test('Validates a complete architectural inquiry successfully', () => {
  const input = {
    clientName: 'Mert Aksoy',
    phone: '0535 403 13 63',
    projectType: 'Müstakil Villa',
    areaM2: 320,
    scopeId: 'turnkey',
    styleId: 'minimalist-modern',
    city: 'Bodrum',
    notes: 'Açık mutfakta Nolte monolitik ada mutfak istiyoruz.'
  };

  const res = validateInquiry(input);
  assert.equal(res.isValid, true);
  assert.equal(res.errors.length, 0);
  assert.equal(res.sanitized.clientName, 'Mert Aksoy');
  assert.equal(res.sanitized.phone, '905354031363');
  assert.equal(res.sanitized.timeline.estimatedWeeks, 16);
});

test('Rejects inquiry on missing client name or invalid phone', () => {
  const invalid = {
    clientName: '',
    phone: '123',
    scopeId: 'invalid-scope'
  };

  const res = validateInquiry(invalid);
  assert.equal(res.isValid, false);
  assert.ok(res.errors.length >= 2);
});
