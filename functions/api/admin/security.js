/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  buildSessionCookie,
  getAuthRecord,
  getSessionSecret,
  hashPasswordPbkdf2,
  jsonResponse,
  logCloudAudit,
  requireAdmin,
  signSessionToken,
  timingSafeEqual,
  verifyPbkdf2Password
} from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../../_lib/doryaCmsUtils.js';

export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();
  const currentRecord = await getAuthRecord(env.DB);
  const nextSv = Number(currentRecord?.sessionVersion || 1) + 1;
  const secret = getSessionSecret(env);

  if (body?.action === 'invalidate_sessions') {
    const updated = {
      ...(currentRecord || {}),
      sessionVersion: nextSv,
      updatedAt: now
    };
    await env.DB.prepare(`
      INSERT INTO site_settings (key, value_json, updated_at)
      VALUES ('admin_auth', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `).bind(JSON.stringify(updated), now).run();

    const newToken = await signSessionToken({ role: 'admin', sv: nextSv }, secret);
    context.waitUntil(logCloudAudit('security_audit_logs', 'admin_sessions_rotated', { sessionVersion: nextSv }));
    return jsonResponse(
      { ok: true, sessionVersion: nextSv },
      200,
      { 'Set-Cookie': buildSessionCookie(newToken, request) }
    );
  }

  if (body?.action === 'change_password') {
    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '');
    if (newPassword.length < 8) {
      return jsonResponse({ ok: false, error: 'Yeni parola en az 8 karakter olmalıdır.' }, 400);
    }

    let curValid = false;
    if (currentRecord?.hash && currentRecord?.salt) {
      curValid = await verifyPbkdf2Password(currentPassword, currentRecord.hash, currentRecord.salt);
    } else {
      curValid = timingSafeEqual(currentPassword, String(env.ADMIN_PASSWORD || ''));
    }

    if (!curValid) {
      context.waitUntil(logCloudAudit('security_audit_logs', 'admin_password_change_denied', {}));
      return jsonResponse({ ok: false, error: 'Mevcut parola hatalı.' }, 401);
    }

    const { hash, salt } = await hashPasswordPbkdf2(newPassword);
    const updated = {
      hash,
      salt,
      sessionVersion: nextSv,
      updatedAt: now
    };

    await env.DB.prepare(`
      INSERT INTO site_settings (key, value_json, updated_at)
      VALUES ('admin_auth', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `).bind(JSON.stringify(updated), now).run();

    const newToken = await signSessionToken({ role: 'admin', sv: nextSv }, secret);
    context.waitUntil(logCloudAudit('security_audit_logs', 'admin_password_rotated', { sessionVersion: nextSv }));

    return jsonResponse(
      { ok: true, hasCustomPassword: true, sessionVersion: nextSv },
      200,
      { 'Set-Cookie': buildSessionCookie(newToken, request) }
    );
  }

  return jsonResponse({ ok: false, error: 'Unknown security action.' }, 400);
}
