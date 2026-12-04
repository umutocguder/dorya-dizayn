/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { buildSessionCookie, jsonResponse, verifySameOrigin } from '../../_lib/doryaAdminUtils.js';

export async function onRequestPost(context) {
  const { request } = context;
  if (!verifySameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403);
  }
  return jsonResponse(
    { ok: true, authenticated: false },
    200,
    { 'Set-Cookie': buildSessionCookie('', request, 0) }
  );
}
