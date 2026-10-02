/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  createDoryaBackup,
  verifyDoryaBackupIntegrity,
  restoreDoryaFromBackup,
  LATEST_BACKUP_PATH,
  CHECKSUM_LOG_PATH
} from '../src/backupService.js';

test('Dorya Dizayn Backup: createDoryaBackup generates verified snapshot and checksums', () => {
  const meta = createDoryaBackup();
  assert.ok(meta.sha256, 'SHA256 must be present');
  assert.ok(meta.projectsCount > 0, 'Projects count must be greater than zero');
  assert.ok(fs.existsSync(LATEST_BACKUP_PATH), 'Latest backup file must exist');
  assert.ok(fs.existsSync(CHECKSUM_LOG_PATH), 'Checksums log must exist');

  const content = fs.readFileSync(LATEST_BACKUP_PATH, 'utf-8');
  const computedHash = crypto.createHash('sha256').update(content).digest('hex');
  assert.strictEqual(computedHash, meta.sha256, 'SHA256 must match file content');
});

test('Dorya Dizayn Backup: verifyDoryaBackupIntegrity validates active backup file', () => {
  const isValid = verifyDoryaBackupIntegrity();
  assert.strictEqual(isValid, true, 'Backup integrity should be valid');
});

test('Dorya Dizayn Backup: restoreDoryaFromBackup parses and returns valid studio data', () => {
  const restored = restoreDoryaFromBackup();
  assert.ok(restored.profile, 'Profile must be present');
  assert.ok(Array.isArray(restored.projects), 'Projects must be an array');
  assert.ok(restored.projects.length > 0, 'Projects must not be empty');
  assert.ok(Array.isArray(restored.portfolioProjects), 'Portfolio projects must be an array');
});
