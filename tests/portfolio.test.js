/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_METRICS,
  PROJECT_CATEGORIES,
  DESIGN_STYLES,
  PORTFOLIO_PROJECTS,
  PROJECTS,
  SERVICE_PACKAGES,
  MATERIAL_EXCELLENCE
} from '../src/portfolioData.js';

test('Studio metrics and German engineering standards are defined', () => {
  assert.equal(typeof STUDIO_METRICS.yearsExperience, 'number');
  assert.ok(STUDIO_METRICS.yearsExperience >= 15);
  assert.ok(STUDIO_METRICS.completedProjects >= 20);
  assert.ok(STUDIO_METRICS.studioPhone.includes('0332 320 00 07'));
  assert.ok(STUDIO_METRICS.studioAddress.includes('Meram'));
});

test('Project categories contain all essential architectural filters', () => {
  assert.ok(Array.isArray(PROJECT_CATEGORIES));
  const ids = PROJECT_CATEGORIES.map(c => c.id);
  assert.ok(ids.includes('all'));
  assert.ok(ids.includes('residential'));
  assert.ok(ids.includes('before-after'));
  assert.ok(ids.includes('commercial'));
});

test('Design styles offer rich architectural variety', () => {
  assert.ok(DESIGN_STYLES.length >= 4);
  const modern = DESIGN_STYLES.find(s => s.id === 'minimalist-modern');
  assert.ok(modern);
  assert.ok(modern.name.includes('Minimalist Modern'));
});

test('Portfolio projects contain valid metadata, materials and areas', () => {
  assert.equal(PORTFOLIO_PROJECTS.length, 21);
  assert.equal(PROJECTS.length, 21);
  assert.strictEqual(PROJECTS, PORTFOLIO_PROJECTS);
  for (const project of PORTFOLIO_PROJECTS) {
    assert.ok(project.id);
    assert.ok(project.title);
    assert.ok(project.area > 50);
    assert.ok(Array.isArray(project.materials) && project.materials.length > 0);
    assert.ok(project.coverImage);
  }
});

test('Service packages and material excellence standards', () => {
  assert.ok(SERVICE_PACKAGES.length >= 4);
  const turnkey = SERVICE_PACKAGES.find(p => p.id === 'turnkey');
  assert.ok(turnkey);
  assert.ok(turnkey.name.includes('Anahtar Teslim'));
  assert.ok(MATERIAL_EXCELLENCE.length >= 3);
});
