/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getSessionSecret, sha256Hex } from './doryaAdminUtils.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export async function hashClientIp(request, env, scope = '') {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';
  return scope + await sha256Hex(`${ip}:${getSessionSecret(env)}`);
}

export async function getLockSeconds(db, key) {
  try {
    const row = await db.prepare('SELECT locked_until FROM login_attempts WHERE ip_hash = ?').bind(key).first();
    const remainingMs = row?.locked_until ? new Date(row.locked_until).getTime() - Date.now() : 0;
    return Math.max(0, Math.ceil(remainingMs / 1000));
  } catch {
    return 0;
  }
}

/**
 * Counts an attempt and locks the key once `max` is reached; the count restarts after a quiet window.
 */
export async function registerAttempt(db, key, max, windowMinutes) {
  try {
    const now = Date.now();
    await db.prepare('DELETE FROM login_attempts WHERE last_attempt_at < ?').bind(new Date(now - DAY_MS).toISOString()).run();
    const row = await db.prepare('SELECT failed_count, last_attempt_at FROM login_attempts WHERE ip_hash = ?').bind(key).first();
    const isRecent = row && now - new Date(row.last_attempt_at).getTime() < windowMinutes * 60 * 1000;
    const count = (isRecent ? Number(row.failed_count) : 0) + 1;
    const locked = count >= max;
    await db.prepare(`
      INSERT INTO login_attempts (ip_hash, failed_count, locked_until, last_attempt_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(ip_hash) DO UPDATE SET
        failed_count = excluded.failed_count,
        locked_until = excluded.locked_until,
        last_attempt_at = excluded.last_attempt_at
    `).bind(key, count, locked ? new Date(now + windowMinutes * 60 * 1000).toISOString() : '', new Date(now).toISOString()).run();
    return locked;
  } catch {
    return false;
  }
}
