/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  LOCKOUT_MINUTES,
  MAX_FAILED_ATTEMPTS,
  buildSessionCookie,
  getAuthRecord,
  getSessionSecret,
  jsonResponse,
  logCloudAudit,
  sha256Hex,
  signSessionToken,
  timingSafeEqual,
  verifyPbkdf2Password,
  verifySameOrigin
} from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../../_lib/doryaCmsUtils.js';
import { consumeLoginChallenge } from '../../_lib/loginChallenge.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const expected = String(env?.ADMIN_PASSWORD || '');
  const secret = getSessionSecret(env);

  if (!expected || !secret) {
    return jsonResponse({ ok: false, error: 'Admin password is not configured on server.' }, 503);
  }
  if (!verifySameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Honeypot field check
  if (body?.website && String(body.website).trim().length > 0) {
    context.waitUntil(
      logCloudAudit('security_audit_logs', 'admin_login_honeypot', {
        country: request.cf?.country || 'unknown'
      })
    );
    return jsonResponse({ ok: false, error: 'Invalid request.' }, 400);
  }

  const db = env?.DB;
  if (db) {
    await ensureDoryaCmsSchema(db);
  }

  const rawIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';
  const ipHash = await sha256Hex(`${rawIp}:${secret}`);
  const now = new Date();
  const nowIso = now.toISOString();

  // Check rate-limit lockout in D1
  if (db) {
    try {
      const attempt = await db.prepare('SELECT failed_count, locked_until FROM login_attempts WHERE ip_hash = ?').bind(ipHash).first();
      if (attempt?.locked_until) {
        const lockDate = new Date(attempt.locked_until);
        if (lockDate.getTime() > now.getTime()) {
          const retrySec = Math.ceil((lockDate.getTime() - now.getTime()) / 1000);
          context.waitUntil(
            logCloudAudit('security_audit_logs', 'admin_login_locked_attempt', {
              retrySec,
              country: request.cf?.country || 'unknown'
            })
          );
          return jsonResponse(
            { ok: false, error: `Çok fazla hatalı deneme. ${Math.ceil(retrySec / 60)} dakika sonra tekrar deneyin.` },
            429,
            { 'Retry-After': String(retrySec) }
          );
        }
      }
    } catch {}
  }

  if (!(await consumeLoginChallenge(env, body?.challenge, body?.nonce))) {
    return jsonResponse({ ok: false, error: 'Güvenlik doğrulaması geçersiz. Tekrar deneyin.' }, 400);
  }

  const candidate = String(body?.password || '');
  const authRecord = await getAuthRecord(db);
  let authenticated = false;

  if (authRecord?.hash && authRecord?.salt) {
    authenticated = await verifyPbkdf2Password(candidate, authRecord.hash, authRecord.salt);
  } else {
    authenticated = Boolean(candidate && timingSafeEqual(candidate, expected));
  }

  if (!authenticated) {
    let locked = false;
    if (db) {
      try {
        const cur = await db.prepare('SELECT failed_count FROM login_attempts WHERE ip_hash = ?').bind(ipHash).first();
        const nextCount = Number(cur?.failed_count || 0) + 1;
        const lockUntil = nextCount >= MAX_FAILED_ATTEMPTS
          ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
          : '';
        locked = Boolean(lockUntil);
        await db.prepare(`
          INSERT INTO login_attempts (ip_hash, failed_count, locked_until, last_attempt_at)
          VALUES (?, ?, ?, ?)
          ON CONFLICT(ip_hash) DO UPDATE SET
            failed_count = excluded.failed_count,
            locked_until = excluded.locked_until,
            last_attempt_at = excluded.last_attempt_at
        `).bind(ipHash, nextCount, lockUntil, nowIso).run();
      } catch {}
    }

    context.waitUntil(
      logCloudAudit('security_audit_logs', locked ? 'admin_login_lockout' : 'admin_login_failed', {
        path: '/api/admin/login',
        country: request.cf?.country || 'unknown'
      })
    );

    return jsonResponse(
      { ok: false, error: locked ? `Hesap güvenliği için ${LOCKOUT_MINUTES} dakika kilitlendi.` : 'Parola hatalı.' },
      locked ? 429 : 401
    );
  }

  // Clear failed attempt counter on success
  if (db) {
    try {
      await db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').bind(ipHash).run();
    } catch {}
  }

  const sv = Number(authRecord?.sessionVersion || 1);
  const token = await signSessionToken({ role: 'admin', sv }, secret);
  context.waitUntil(
    logCloudAudit('security_audit_logs', 'admin_login_success', {
      path: '/api/admin/login',
      country: request.cf?.country || 'unknown'
    })
  );

  return jsonResponse(
    { ok: true, authenticated: true, sessionVersion: sv },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) }
  );
}
