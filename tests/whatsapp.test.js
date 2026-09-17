/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppConsultationUrl,
  buildDirectCallUrl
} from '../src/whatsappConsultant.js';

test('Builds formatted WhatsApp consultation deep link with inquiry specs', () => {
  const inquiry = {
    clientName: 'Selin Yılmaz',
    city: 'Konya, Meram',
    projectType: 'Müstakil Villa',
    areaM2: 280,
    scopeId: 'turnkey',
    styleId: 'minimalist-modern',
    timeline: { estimatedWeeks: 12 },
    notes: 'Geniş ada mutfakta Nolte lake kapak ve doğal mermer tezgah istiyoruz.'
  };

  const url = buildWhatsAppConsultationUrl(inquiry);
  assert.ok(url.startsWith('https://wa.me/905354031363?text='));
  
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('DORYA MİMARLIK — PROJE & KEŞİF TALEBİ'));
  assert.ok(decoded.includes('Selin Yılmaz'));
  assert.ok(decoded.includes('Müstakil Villa'));
  assert.ok(decoded.includes('280 m²'));
  assert.ok(decoded.includes('Minimalist Modern'));
  assert.ok(decoded.includes('Anahtar Teslim'));
  assert.ok(decoded.includes('Geniş ada mutfakta Nolte'));
});

test('Direct call link correctly targets studio hotline', () => {
  const callUrl = buildDirectCallUrl();
  assert.equal(callUrl, 'tel:03323200007');
});
