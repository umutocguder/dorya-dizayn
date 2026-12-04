/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getAuthRecord, jsonResponse, requireAdmin } from '../../_lib/doryaAdminUtils.js';

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) {
    return jsonResponse({ ok: true, authenticated: false }, 200);
  }
  const authRecord = await getAuthRecord(context.env?.DB);
  return jsonResponse({
    ok: true,
    authenticated: true,
    hasCustomPassword: Boolean(authRecord?.hash),
    sessionVersion: Number(authRecord?.sessionVersion || 1)
  }, 200);
}
