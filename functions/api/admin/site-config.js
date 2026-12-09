/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin } from '../../_lib/doryaAdminUtils.js';
import {
  buildPublicCmsPayload,
  ensureDoryaCmsSchema,
  normalizeBrandTheme,
  normalizeLayoutConfig,
  normalizeReferences,
  normalizeTextOverrides
} from '../../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT key, value_json FROM site_settings WHERE key != ?').bind('admin_auth').all();
  return jsonResponse({ ok: true, ...buildPublicCmsPayload({ settingRows: res?.results || [] }) }, 200);
}

export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();

  if (body?.action === 'reset_layout') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('layout').run();
  } else if (body?.action === 'reset_texts') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('texts').run();
  } else if (body?.action === 'reset_theme') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('brand_theme').run();
  } else if (body?.action === 'reset_references') {
    await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind('references').run();
  } else {
    const upsertSetting = async (key, value) => {
      await env.DB.prepare(`
        INSERT INTO site_settings (key, value_json, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          value_json = excluded.value_json,
          updated_at = excluded.updated_at
      `).bind(key, JSON.stringify(value), now).run();
    };

    if (body?.layout && typeof body.layout === 'object') {
      const cleanLayout = normalizeLayoutConfig(body.layout);
      await upsertSetting('layout', cleanLayout);
    }
    if (body?.texts && typeof body.texts === 'object') {
      const cleanTexts = normalizeTextOverrides(body.texts);
      await upsertSetting('texts', cleanTexts);
    }
    if (body?.brandTheme && typeof body.brandTheme === 'object') {
      const cleanTheme = normalizeBrandTheme(body.brandTheme);
      await upsertSetting('brand_theme', cleanTheme);
    }
    if (Array.isArray(body?.references)) {
      const cleanRefs = normalizeReferences(body.references);
      await upsertSetting('references', cleanRefs);
    }
  }

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_site_config_updated', { action: body?.action || 'save' }));
  const res = await env.DB.prepare('SELECT key, value_json FROM site_settings WHERE key != ?').bind('admin_auth').all();
  return jsonResponse({ ok: true, ...buildPublicCmsPayload({ settingRows: res?.results || [] }), updatedAt: now }, 200);
}
