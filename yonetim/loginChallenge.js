/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const BATCH_SIZE = 256;

export async function solveLoginChallenge(challenge, difficulty) {
  const encoder = new TextEncoder();
  const limit = 2 ** (32 - difficulty);
  for (let start = 0; ; start += BATCH_SIZE) {
    const digests = await Promise.all(Array.from({ length: BATCH_SIZE }, (_, i) =>
      crypto.subtle.digest('SHA-256', encoder.encode(`${challenge}:${start + i}`))));
    const hit = digests.findIndex((digest) => new DataView(digest).getUint32(0) < limit);
    if (hit >= 0) return String(start + hit);
  }
}
