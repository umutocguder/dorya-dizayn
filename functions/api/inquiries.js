/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, verifySameOrigin } from '../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../_lib/doryaCmsUtils.js';
import { getLockSeconds, hashClientIp, registerAttempt } from '../_lib/rateLimit.js';

const MAX_INQUIRIES = 5;
const INQUIRY_WINDOW_MINUTES = 15;

function cleanStr(val, max = 500) {
  return String(val ?? '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, max);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!verifySameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Honeypot anti-bot field
  if (body?.website && String(body.website).trim().length > 0) {
    context.waitUntil(
      logCloudAudit('security_audit_logs', 'inquiry_honeypot_blocked', {
        country: request.cf?.country || 'unknown'
      })
    );
    return jsonResponse({ ok: false, error: 'Submission rejected.' }, 400);
  }

  const clientName = cleanStr(body?.clientName, 120);
  const phone = cleanStr(body?.phone, 40);
  if (clientName.length < 2) {
    return jsonResponse({ ok: false, error: 'Client name is required.' }, 400);
  }

  const id = `inq_${Date.now().toString(36)}_${crypto.randomUUID().slice(0, 6)}`;
  const now = new Date().toISOString();
  const source = ['wizard', 'contact', 'studio3d'].includes(body?.source) ? body.source : 'wizard';
  const city = cleanStr(body?.city, 120);
  const projectType = cleanStr(body?.projectType, 120);
  const areaM2 = cleanStr(body?.areaM2, 40);
  const scopeId = cleanStr(body?.scopeId, 80);
  const styleId = cleanStr(body?.styleId, 80);
  const notes = cleanStr(body?.notes, 3000);
  const designToken = String(body?.designToken || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 4000);

  if (env?.DB) {
    await ensureDoryaCmsSchema(env.DB);
    const limitKey = await hashClientIp(request, env, 'inquiry:');
    const retrySec = await getLockSeconds(env.DB, limitKey);
    if (retrySec > 0) {
      return jsonResponse({ ok: false, error: 'Too many requests.' }, 429, { 'Retry-After': String(retrySec) });
    }
    await registerAttempt(env.DB, limitKey, MAX_INQUIRIES, INQUIRY_WINDOW_MINUTES);
    await env.DB.prepare(`
      INSERT INTO cms_inquiries (
        id, source, client_name, phone, city, project_type, area_m2,
        scope_id, style_id, notes, design_token, status, admin_note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)
    `).bind(
      id, source, clientName, phone, city, projectType, areaM2,
      scopeId, styleId, notes, designToken, now, now
    ).run();
  }

  context.waitUntil(
    logCloudAudit('telemetry_logs', 'inquiry_received', {
      id,
      source,
      projectType,
      areaM2,
      hasDesignToken: Boolean(designToken)
    })
  );

  return jsonResponse({ ok: true, id, createdAt: now }, 201);
}
