/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema, rowToProject, sanitizeImagePath } from '../../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT * FROM cms_projects ORDER BY sort_order ASC, created_at DESC').all();
  return jsonResponse({ ok: true, projects: (res?.results || []).map(rowToProject) }, 200);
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
    await env.DB.prepare("DELETE FROM cms_projects WHERE id = ? AND is_deleted = 1 AND title = id AND summary = '' AND cover_image = ''")
      .bind(String(body.id)).run();
    await env.DB.prepare('UPDATE cms_projects SET is_deleted = 0, updated_at = ? WHERE id = ?')
      .bind(now, String(body.id)).run();
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_project_restored', { id: body.id }));
    return jsonResponse({ ok: true }, 200);
  }

  const title = String(body?.title || '').trim().slice(0, 160);
  if (!title) return jsonResponse({ ok: false, error: 'Proje başlığı zorunludur.' }, 400);

  const id = slugify(body?.id || title) || `proj-${Date.now().toString(36)}`;
  const category = ['residential', 'before-after', 'commercial', 'concept'].includes(body?.category)
    ? body.category
    : 'residential';
  const categoryLabel = String(body?.categoryLabel || '').trim().slice(0, 80);
  const location = String(body?.location || '').trim().slice(0, 120);
  const year = String(body?.year || '2026').trim().slice(0, 16);
  const areaM2 = String(body?.areaM2 || '').trim().slice(0, 40);
  const summary = String(body?.summary || '').trim().slice(0, 1500);
  const scope = String(body?.scope || '').trim().slice(0, 300);
  const materials = Array.isArray(body?.materials)
    ? body.materials.map(m => String(m || '').trim().slice(0, 120)).filter(Boolean)
    : [];
  const images = Array.isArray(body?.images)
    ? body.images.map(sanitizeImagePath).filter(Boolean)
    : [];
  const coverImage = sanitizeImagePath(body?.coverImage) || images[0] || '';
  const sortOrder = Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0;
  const isHidden = body?.isHidden ? 1 : 0;

  await env.DB.prepare(`
    INSERT INTO cms_projects (
      id, title, category, category_label, location, year, area_m2, summary, scope,
      materials_json, cover_image, images_json, sort_order, is_hidden, is_deleted, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      category_label = excluded.category_label,
      location = excluded.location,
      year = excluded.year,
      area_m2 = excluded.area_m2,
      summary = excluded.summary,
      scope = excluded.scope,
      materials_json = excluded.materials_json,
      cover_image = excluded.cover_image,
      images_json = excluded.images_json,
      sort_order = excluded.sort_order,
      is_hidden = excluded.is_hidden,
      is_deleted = 0,
      updated_at = excluded.updated_at
  `).bind(
    id, title, category, categoryLabel, location, year, areaM2, summary, scope,
    JSON.stringify(materials), coverImage, JSON.stringify(images), sortOrder, isHidden, now, now
  ).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_project_saved', { id, category }));
  const saved = await env.DB.prepare('SELECT * FROM cms_projects WHERE id = ?').bind(id).first();
  return jsonResponse({ ok: true, project: rowToProject(saved) }, 200);
}

export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return jsonResponse({ ok: false, error: 'Project ID required.' }, 400);

  await ensureDoryaCmsSchema(env.DB);
  const now = new Date().toISOString();
  await env.DB.prepare(`
    INSERT INTO cms_projects (id, title, is_deleted, created_at, updated_at)
    VALUES (?, ?, 1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET is_deleted = 1, updated_at = excluded.updated_at
  `).bind(id, id, now, now).run();

  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_project_deleted', { id }));
  return jsonResponse({ ok: true, id }, 200);
}
