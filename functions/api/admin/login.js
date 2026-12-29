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
  signSessionToken,
  timingSafeEqual,
  verifyPbkdf2Password,
  verifySameOrigin
} from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../../_lib/doryaCmsUtils.js';
import { consumeLoginChallenge } from '../../_lib/loginChallenge.js';
import { getLockSeconds, hashClientIp, registerAttempt } from '../../_lib/rateLimit.js';

const ACCOUNT_KEY = 'account:admin';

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

  const lockKeys = [await hashClientIp(request, env), ACCOUNT_KEY];
  const retrySec = db ? Math.max(...await Promise.all(lockKeys.map((key) => getLockSeconds(db, key)))) : 0;
  if (retrySec > 0) {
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
    for (const key of db ? lockKeys : []) {
      locked = await registerAttempt(db, key, MAX_FAILED_ATTEMPTS, LOCKOUT_MINUTES) || locked;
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
      await db.prepare('DELETE FROM login_attempts WHERE ip_hash IN (?, ?)').bind(...lockKeys).run();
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
