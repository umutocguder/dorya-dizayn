/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { createDoryaBackup, verifyDoryaBackupIntegrity } from '../src/backupService.js';

try {
  const meta = createDoryaBackup();
  const isValid = verifyDoryaBackupIntegrity();
  console.log(`[Dorya Dizayn Backup Success] File: ${meta.backupFile}, Studio: ${meta.studioName}, Projects: ${meta.projectsCount}, Size: ${meta.fileSize} bytes, Verified: ${isValid}`);
} catch (err) {
  console.error('[Dorya Dizayn Backup Error]:', err.message);
  process.exit(1);
}
