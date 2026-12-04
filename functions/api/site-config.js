/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse } from '../_lib/doryaAdminUtils.js';
import { buildPublicCmsPayload, ensureDoryaCmsSchema } from '../_lib/doryaCmsUtils.js';

export async function onRequestGet(context) {
  const { env } = context;
  if (!env?.DB) {
    return jsonResponse({
      ok: true,
      layout: { sections: [], customSections: [] },
      texts: {},
      brandTheme: {},
      projects: [],
      collections: [],
      studioItems: []
    }, 200);
  }

  await ensureDoryaCmsSchema(env.DB);
  const [settingsRes, projRes, collRes, studioRes] = await Promise.all([
    env.DB.prepare('SELECT key, value_json FROM site_settings WHERE key != ?').bind('admin_auth').all(),
    env.DB.prepare('SELECT * FROM cms_projects ORDER BY sort_order ASC, created_at DESC').all(),
    env.DB.prepare('SELECT * FROM cms_collections ORDER BY sort_order ASC').all(),
    env.DB.prepare('SELECT * FROM cms_studio_items ORDER BY sort_order ASC').all()
  ]);

  const payload = buildPublicCmsPayload({
    settingRows: settingsRes?.results || [],
    projectRows: projRes?.results || [],
    collectionRows: collRes?.results || [],
    studioRows: studioRes?.results || []
  });

  return jsonResponse({ ok: true, ...payload }, 200);
}
