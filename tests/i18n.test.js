/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRANSLATIONS,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  detectUserLanguage,
  t
} from '../src/i18n.js';
import { buildWhatsAppConsultationUrl } from '../src/whatsappConsultant.js';
import { calculateProjectTimeline } from '../src/projectEstimator.js';

test('i18n dictionary supports TR and EN with complete parity', () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ['tr', 'en']);
  assert.equal(DEFAULT_LANGUAGE, 'tr');

  const trKeys = Object.keys(TRANSLATIONS.tr);
  const enKeys = Object.keys(TRANSLATIONS.en);

  assert.ok(trKeys.length >= 50);
  assert.ok(enKeys.length >= 50);

  trKeys.forEach(key => {
    assert.ok(
      TRANSLATIONS.en[key] !== undefined,
      `Key "${key}" is missing in English translations dictionary`
    );
  });
});

test('t() helper function translates accurately with fallback', () => {
  const trTitle = t('brandTitle', 'tr');
  const enTitle = t('brandTitle', 'en');

  assert.equal(trTitle, 'Dorya Dizayn');
  assert.equal(enTitle, 'Dorya Design');

  const trNav = t('navAbout', 'tr');
  const enNav = t('navAbout', 'en');
  assert.equal(trNav, 'Hakkımızda');
  assert.equal(enNav, 'About Us');

  assert.equal(t('non_existing_key_xyz', 'tr'), 'non_existing_key_xyz');
});

test('footerDevBy complies with Rule 9 linking directly to https://11hopem.com', () => {
  const trFooter = t('footerDevBy', 'tr');
  const enFooter = t('footerDevBy', 'en');

  assert.ok(trFooter.includes('href="https://11hopem.com"'));
  assert.ok(trFooter.includes('target="_blank"'));
  assert.ok(trFooter.includes('rel="noopener noreferrer"'));
  assert.ok(trFooter.includes('11Hopem'));

  assert.ok(enFooter.includes('href="https://11hopem.com"'));
  assert.ok(enFooter.includes('target="_blank"'));
  assert.ok(enFooter.includes('rel="noopener noreferrer"'));
  assert.ok(enFooter.includes('11Hopem'));
});

test('detectUserLanguage prioritizes URL parameter ?lang=', () => {
  const resultEn = detectUserLanguage({
    urlSearch: '?lang=en',
    savedLang: 'tr',
    timeZone: 'Europe/Istanbul',
    navLangs: ['tr-TR', 'tr']
  });
  assert.equal(resultEn, 'en');

  const resultTr = detectUserLanguage({
    urlSearch: '?lang=tr',
    savedLang: 'en',
    timeZone: 'America/New_York',
    navLangs: ['en-US', 'en']
  });
  assert.equal(resultTr, 'tr');
});

test('detectUserLanguage honors saved user preference when no URL parameter is provided', () => {
  const resultEn = detectUserLanguage({
    urlSearch: '',
    savedLang: 'en',
    timeZone: 'Europe/Istanbul',
    navLangs: ['tr-TR']
  });
  assert.equal(resultEn, 'en');

  const resultTr = detectUserLanguage({
    urlSearch: '',
    savedLang: 'tr',
    timeZone: 'Europe/London',
    navLangs: ['en-GB']
  });
  assert.equal(resultTr, 'tr');
});

test('detectUserLanguage infers TR for Turkish timezone and Turkish browser locales', () => {
  const trByTimezone = detectUserLanguage({
    urlSearch: '',
    savedLang: null,
    timeZone: 'Europe/Istanbul',
    navLangs: ['en-US']
  });
  assert.equal(trByTimezone, 'tr');

  const trByLocale = detectUserLanguage({
    urlSearch: '',
    savedLang: null,
    timeZone: 'UTC',
    navLangs: ['tr-TR', 'tr']
  });
  assert.equal(trByLocale, 'tr');
});

test('detectUserLanguage defaults international visitors to EN', () => {
  const abroadVisitor = detectUserLanguage({
    urlSearch: '',
    savedLang: null,
    timeZone: 'America/New_York',
    navLangs: ['en-US', 'en']
  });
  assert.equal(abroadVisitor, 'en');

  const germanVisitor = detectUserLanguage({
    urlSearch: '',
    savedLang: null,
    timeZone: 'Europe/Berlin',
    navLangs: ['de-DE', 'de']
  });
  assert.equal(germanVisitor, 'en');

  const frenchVisitor = detectUserLanguage({
    urlSearch: '',
    savedLang: null,
    timeZone: 'Europe/Paris',
    navLangs: ['fr-FR']
  });
  assert.equal(frenchVisitor, 'en');
});

test('buildWhatsAppConsultationUrl formats consultation request in English when lang is en', () => {
  const inquiryEn = {
    clientName: 'Alexander Vance',
    city: 'London / Meram Project',
    projectType: 'Private Villa',
    areaM2: 350,
    scopeId: 'turnkey',
    styleId: 'minimalist-modern',
    timeline: { estimatedWeeks: 16 },
    notes: 'Looking for Nolte kitchen and interior turnkey execution.',
    lang: 'en'
  };

  const url = buildWhatsAppConsultationUrl(inquiryEn);
  const decoded = decodeURIComponent(url);

  assert.ok(decoded.includes('DORYA DESIGN — PROJECT & CONSULTATION REQUEST'));
  assert.ok(decoded.includes('*Client:* Alexander Vance'));
  assert.ok(decoded.includes('*Location / City:* London / Meram Project'));
  assert.ok(decoded.includes('*Space Type & Area:* Private Villa (~350 m²)'));
  assert.ok(decoded.includes('*Preferred Design Style:* Minimalist Modern & Monolithic'));
  assert.ok(decoded.includes('*Requested Service Scope:* Turnkey Contracting, Execution & Nolte Assembly'));
  assert.ok(decoded.includes('Specific Requests / Notes:'));
  assert.ok(decoded.includes('Looking for Nolte kitchen and interior turnkey execution.'));
  assert.ok(decoded.includes('German Nolte kitchen & living space integration'));
});

test('calculateProjectTimeline generates localized project phases', () => {
  const trTimeline = calculateProjectTimeline(200, 'turnkey', 'tr');
  assert.equal(trTimeline.estimatedWeeks, 12);
  assert.equal(trTimeline.phases[0].title, 'Rölöve & İhtiyaç Programı');
  assert.ok(trTimeline.phases[3].title.includes('Şantiye'));

  const enTimeline = calculateProjectTimeline(200, 'turnkey', 'en');
  assert.equal(enTimeline.estimatedWeeks, 12);
  assert.equal(enTimeline.phases[0].title, 'Laser Survey & Needs Analysis');
  assert.ok(enTimeline.phases[3].title.includes('Construction & Nolte Assembly'));
});
