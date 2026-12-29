/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema, rowToCollection, sanitizeImagePath, sanitizeSubcategories } from '../../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT * FROM cms_collections ORDER BY sort_order ASC').all();
  return jsonResponse({ ok: true, collections: (res?.results || []).map(rowToCollection) }, 200);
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

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();

  if (body?.action === 'restore' && body?.id) {
    await env.DB.prepare("DELETE FROM cms_collections WHERE id = ? AND is_deleted = 1 AND brand = id AND description = '' AND image = ''")
      .bind(String(body.id)).run();
    await env.DB.prepare('UPDATE cms_collections SET is_deleted = 0, updated_at = ? WHERE id = ?')
      .bind(now, String(body.id)).run();
    return jsonResponse({ ok: true }, 200);
  }

  const brand = String(body?.brand || '').trim().slice(0, 120);
  if (!brand) return jsonResponse({ ok: false, error: 'Koleksiyon marka adı zorunludur.' }, 400);

  const id = slugify(body?.id || brand) || `coll-${Date.now().toString(36)}`;
  const origin = String(body?.origin || 'Almanya').trim().slice(0, 80);
  const tagline = String(body?.tagline || '').trim().slice(0, 220);
  const description = String(body?.description || '').trim().slice(0, 1500);
  const image = sanitizeImagePath(body?.image);
  const subcategories = sanitizeSubcategories(body?.subcategories);
  const sortOrder = Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0;
  const isHidden = body?.isHidden ? 1 : 0;

  await env.DB.prepare(`
    INSERT INTO cms_collections (
      id, brand, origin, tagline, description, image, subcategories_json, sort_order, is_hidden, is_deleted, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    ON CONFLICT(id) DO UPDATE SET
      brand = excluded.brand,
      origin = excluded.origin,
      tagline = excluded.tagline,
      description = excluded.description,
      image = excluded.image,
      subcategories_json = excluded.subcategories_json,
      sort_order = excluded.sort_order,
      is_hidden = excluded.is_hidden,
      is_deleted = 0,
      updated_at = excluded.updated_at
  `).bind(
    id, brand, origin, tagline, description, image, JSON.stringify(subcategories), sortOrder, isHidden, now
  ).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_collection_saved', { id }));
  const saved = await env.DB.prepare('SELECT * FROM cms_collections WHERE id = ?').bind(id).first();
  return jsonResponse({ ok: true, collection: rowToCollection(saved) }, 200);
}

export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return jsonResponse({ ok: false, error: 'Collection ID required.' }, 400);

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();
  await env.DB.prepare(`
    INSERT INTO cms_collections (id, brand, is_deleted, updated_at)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET is_deleted = 1, updated_at = excluded.updated_at
  `).bind(id, id, now).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_collection_deleted', { id }));
  return jsonResponse({ ok: true, id }, 200);
}
