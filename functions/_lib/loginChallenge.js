/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getSessionSecret, sha256Hex, signSessionToken, verifySessionToken } from './doryaAdminUtils.js';

export const CHALLENGE_TTL_SECONDS = 5 * 60;
export const CHALLENGE_DIFFICULTY_BITS = 15;

// Separate key: a challenge token must never be accepted as an admin session.
const challengeKey = (env) => `${getSessionSecret(env)}:login-challenge`;

export async function issueLoginChallenge(env) {
  const challenge = await signSessionToken({ id: crypto.randomUUID() }, challengeKey(env), CHALLENGE_TTL_SECONDS);
  return { challenge, difficulty: CHALLENGE_DIFFICULTY_BITS };
}

/**
 * Accepts a solved challenge exactly once; any storage failure counts as a rejection.
 */
export async function consumeLoginChallenge(env, challenge, nonce) {
  if (!env?.DB || typeof challenge !== 'string' || !/^\d{1,12}$/.test(String(nonce ?? ''))) return false;
  const payload = await verifySessionToken(challenge, challengeKey(env));
  if (!payload?.id) return false;

  const digest = await sha256Hex(`${challenge}:${nonce}`);
  if (parseInt(digest.slice(0, 8), 16) >= 2 ** (32 - CHALLENGE_DIFFICULTY_BITS)) return false;

  try {
    await env.DB.prepare('DELETE FROM login_challenges WHERE expires_at < ?').bind(Math.floor(Date.now() / 1000)).run();
    const result = await env.DB.prepare('INSERT INTO login_challenges (id, expires_at) VALUES (?, ?) ON CONFLICT(id) DO NOTHING')
      .bind(payload.id, payload.exp).run();
    return result?.meta?.changes === 1;
  } catch {
    return false;
  }
}
