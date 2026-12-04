/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin } from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT * FROM cms_inquiries ORDER BY created_at DESC LIMIT 300').all();
  return jsonResponse({ ok: true, inquiries: res?.results || [] }, 200);
}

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

  const id = String(body?.id || '').trim();
  if (!id) return jsonResponse({ ok: false, error: 'Inquiry ID required.' }, 400);

  await ensureDoryaCmsSchema(env.DB);
  const status = ['new', 'contacted', 'quoted', 'archived'].includes(body?.status) ? body.status : 'new';
  const adminNote = String(body?.adminNote || '').trim().slice(0, 1000);
  const now = new Date().toISOString();

  await env.DB.prepare('UPDATE cms_inquiries SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?')
    .bind(status, adminNote, now, id).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_inquiry_updated', { id, status }));
  return jsonResponse({ ok: true, id, status }, 200);
}

export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return jsonResponse({ ok: false, error: 'Inquiry ID required.' }, 400);

  await ensureDoryaCmsSchema(env.DB);
  await env.DB.prepare('DELETE FROM cms_inquiries WHERE id = ?').bind(id).run();
  return jsonResponse({ ok: true, id }, 200);
}
