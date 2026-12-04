/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { imageInfo, jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/doryaAdminUtils.js';
import { ensureDoryaCmsSchema } from '../../_lib/doryaCmsUtils.js';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 2200;
const MAX_THUMB_BYTES = 400 * 1024;
const MAX_THUMB_SIDE = 640;

async function readImage(file, maxBytes, maxSide) {
  if (!file || typeof file.arrayBuffer !== 'function') return { error: 'File field is required.' };
  if (file.size <= 0 || file.size > maxBytes) return { error: `Image must be at most ${Math.round(maxBytes / 1024)} KB.` };
  const buffer = await file.arrayBuffer();
  const info = imageInfo(new Uint8Array(buffer));
  if (!info) return { error: 'Only WebP, JPEG, and PNG images are allowed.' };
  if (!info.width || !info.height || info.width > maxSide || info.height > maxSide) {
    return { error: `Image is ${info.width}×${info.height} px; max ${maxSide} px.` };
  }
  return { buffer, info };
}

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { env } = context;
  if (!env?.DB) return jsonResponse({ ok: false, error: 'Database missing.' }, 503);

  await ensureDoryaCmsSchema(env.DB);
  const res = await env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 500').all();
  const assets = (res?.results || []).map((row) => ({
    ...row,
    url: `/api/media/${row.key}`
  }));
  return jsonResponse({ ok: true, assets }, 200);
}

export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.MEDIA_BUCKET || !env?.DB) {
    return jsonResponse({ ok: false, error: 'Storage or database binding missing.' }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'Expected multipart/form-data.' }, 400);
  }

  const file = form.get('file');
  const main = await readImage(file, MAX_UPLOAD_BYTES, MAX_SIDE);
  if (main.error) return jsonResponse({ ok: false, error: main.error }, 400);

  const thumbFile = form.get('thumb');
  const thumb = thumbFile ? await readImage(thumbFile, MAX_THUMB_BYTES, MAX_THUMB_SIDE) : null;
  if (thumb?.error) return jsonResponse({ ok: false, error: `Thumbnail: ${thumb.error}` }, 400);

  await ensureDoryaCmsSchema(env.DB);
  const folder = slugify(form.get('folder') || 'general') || 'general';
  const rand = crypto.randomUUID().slice(0, 8);
  const key = `dorya/${folder}/${Date.now()}-${rand}.${main.info.ext}`;
  const now = new Date().toISOString();
  const origName = String(file.name || `photo.${main.info.ext}`).slice(0, 120);

  await env.MEDIA_BUCKET.put(key, main.buffer, { httpMetadata: { contentType: main.info.type } });
  if (thumb) {
    await env.MEDIA_BUCKET.put(key.replace(/(\.[a-z0-9]+)$/, '-t$1'), thumb.buffer, {
      httpMetadata: { contentType: thumb.info.type }
    });
  }

  await env.DB.prepare(`
    INSERT INTO media_assets (key, filename, content_type, size_bytes, folder, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(key, origName, main.info.type, main.buffer.byteLength, folder, now).run();

  const mediaUrl = `/api/media/${key}`;
  context.waitUntil(logCloudAudit('telemetry_logs', 'admin_media_upload', { key, sizeBytes: main.buffer.byteLength }));
  return jsonResponse({ ok: true, key, url: mediaUrl, filename: origName, sizeBytes: main.buffer.byteLength }, 201);
}

export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;
  if (!env?.MEDIA_BUCKET || !env?.DB) return jsonResponse({ ok: false, error: 'Storage missing.' }, 503);

  const key = new URL(request.url).searchParams.get('key');
  if (!key || !key.startsWith('dorya/')) return jsonResponse({ ok: false, error: 'Invalid key.' }, 400);

  await env.MEDIA_BUCKET.delete(key);
  await env.MEDIA_BUCKET.delete(key.replace(/(\.[a-z0-9]+)$/, '-t$1'));
  await env.DB.prepare('DELETE FROM media_assets WHERE key = ?').bind(key).run();
  return jsonResponse({ ok: true, key }, 200);
}
