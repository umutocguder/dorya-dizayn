/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema, rowToStudioItem } from '../../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT * FROM cms_studio_items ORDER BY sort_order ASC').all();
  return jsonResponse({ ok: true, studioItems: (res?.results || []).map(rowToStudioItem) }, 200);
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
    await env.DB.prepare("DELETE FROM cms_studio_items WHERE id = ? AND is_deleted = 1 AND name_tr = id AND name_en = '' AND spec_tr = ''")
      .bind(String(body.id)).run();
    await env.DB.prepare('UPDATE cms_studio_items SET is_deleted = 0, updated_at = ? WHERE id = ?')
      .bind(now, String(body.id)).run();
    return jsonResponse({ ok: true }, 200);
  }

  const nameTr = String(body?.nameTr || '').trim().slice(0, 120);
  if (!nameTr) return jsonResponse({ ok: false, error: 'Modül adı (TR) zorunludur.' }, 400);

  const id = slugify(body?.id || nameTr) || `mod-${Date.now().toString(36)}`;
  const brandLine = body?.brandLine === 'nolte' ? 'nolte' : 'dorya';
  const category = ['kitchen', 'living', 'dining', 'bedroom'].includes(body?.category) ? body.category : 'living';
  const modelType = String(body?.modelType || 'sofa-3seat').slice(0, 40);
  const nameEn = String(body?.nameEn || nameTr).trim().slice(0, 120);
  const specTr = String(body?.specTr || '').trim().slice(0, 160);
  const specEn = String(body?.specEn || specTr).trim().slice(0, 160);
  const width = Math.min(6, Math.max(0.35, Number(body?.width) || 1.5));
  const depth = Math.min(5, Math.max(0.35, Number(body?.depth) || 0.8));
  const height = Math.min(3.5, Math.max(0.02, Number(body?.height) || 0.9));
  const compatibleRooms = Array.isArray(body?.compatibleRooms) && body.compatibleRooms.length
    ? body.compatibleRooms.map(r => String(r))
    : ['living', 'open-plan', 'residence-1plus1', 'villa-floor'];
  const isFloorCover = body?.isFloorCover ? 1 : 0;
  const isHidden = body?.isHidden ? 1 : 0;
  const sortOrder = Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0;

  await env.DB.prepare(`
    INSERT INTO cms_studio_items (
      id, brand_line, category, model_type, name_tr, name_en, spec_tr, spec_en,
      width, depth, height, compatible_rooms_json, is_floor_cover, is_hidden, is_deleted, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      brand_line = excluded.brand_line,
      category = excluded.category,
      model_type = excluded.model_type,
      name_tr = excluded.name_tr,
      name_en = excluded.name_en,
      spec_tr = excluded.spec_tr,
      spec_en = excluded.spec_en,
      width = excluded.width,
      depth = excluded.depth,
      height = excluded.height,
      compatible_rooms_json = excluded.compatible_rooms_json,
      is_floor_cover = excluded.is_floor_cover,
      is_hidden = excluded.is_hidden,
      is_deleted = 0,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `).bind(
    id, brandLine, category, modelType, nameTr, nameEn, specTr, specEn,
    width, depth, height, JSON.stringify(compatibleRooms), isFloorCover, isHidden, sortOrder, now
  ).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_studio_item_saved', { id, brandLine }));
  const saved = await env.DB.prepare('SELECT * FROM cms_studio_items WHERE id = ?').bind(id).first();
  return jsonResponse({ ok: true, studioItem: rowToStudioItem(saved) }, 200);
}

export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return jsonResponse({ ok: false, error: 'Item ID required.' }, 400);

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();
  await env.DB.prepare(`
    INSERT INTO cms_studio_items (id, name_tr, is_deleted, updated_at)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET is_deleted = 1, updated_at = excluded.updated_at
  `).bind(id, id, now).run();

  return jsonResponse({ ok: true, id }, 200);
}
