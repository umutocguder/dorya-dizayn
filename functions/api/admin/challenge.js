/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getSessionSecret, jsonResponse } from '../../_lib/doryaAdminUtils.js';
import { issueLoginChallenge } from '../../_lib/loginChallenge.js';

export async function onRequestGet({ env }) {
  if (!getSessionSecret(env)) {
    return jsonResponse({ ok: false, error: 'Admin authentication is not configured.' }, 503);
  }
  return jsonResponse({ ok: true, ...(await issueLoginChallenge(env)) });
}
