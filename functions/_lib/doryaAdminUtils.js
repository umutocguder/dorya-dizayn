/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const FIREBASE_PROJECT_ID = 'hopem-software-cloud';
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
export const COOKIE_NAME = 'dorya_admin';
export const SESSION_TTL_SECONDS = 30 * 60;
export const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

/**
 * Builds a JSON HTTP response with strict no-store security headers.
 */
export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      ...extraHeaders
    }
  });
}

export function parseCookies(request) {
  const header = request.headers.get('Cookie') || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(String(a || ''));
  const bb = enc.encode(String(b || ''));
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (ba[i] || 0) ^ (bb[i] || 0);
  }
  return diff === 0;
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function toHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(input || '')));
  return toHex(new Uint8Array(digest));
}

export async function hashPasswordPbkdf2(password, saltHex = null) {
  const saltBytes = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMat = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(password || '')),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMat,
    256
  );
  return {
    salt: toHex(saltBytes),
    hash: toHex(new Uint8Array(bits))
  };
}

export async function verifyPbkdf2Password(password, storedHash, saltHex) {
  if (!password || !storedHash || !saltHex) return false;
  const derived = await hashPasswordPbkdf2(password, saltHex);
  return timingSafeEqual(derived.hash, storedHash);
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(payload, secret, ttlSeconds = SESSION_TTL_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(body)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return null;
  const [data, sigStr] = token.split('.');
  if (!data || !sigStr) return null;
  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigStr);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(data));
    if (!valid) return null;
    const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(data)));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function buildSessionCookie(token, request, maxAge = SESSION_TTL_SECONDS) {
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAge}`
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

/**
 * Extends an active session, never past SESSION_MAX_AGE_SECONDS after the original sign-in.
 */
export async function renewSessionCookie(session, request, secret) {
  const startedAt = Number(session.startedAt || session.iat);
  const remaining = startedAt + SESSION_MAX_AGE_SECONDS - Math.floor(Date.now() / 1000);
  const ttl = Math.min(SESSION_TTL_SECONDS, remaining);
  if (!(ttl > 0)) return null;
  const token = await signSessionToken({ role: 'admin', sv: Number(session.sv || 1), startedAt }, secret, ttl);
  return buildSessionCookie(token, request, ttl);
}

export function getSessionSecret(env) {
  return String(env?.SESSION_SECRET || env?.ADMIN_PASSWORD || '');
}

/**
 * Validates same-origin CSRF protections on mutating requests.
 */
export function verifySameOrigin(request) {
  const method = (request.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const secFetchSite = request.headers.get('Sec-Fetch-Site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }
  const reqOrigin = new URL(request.url).origin;
  const origin = request.headers.get('Origin');
  if (origin) {
    return origin === reqOrigin;
  }
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return new URL(referer).origin === reqOrigin;
    } catch {
      return false;
    }
  }
  return true;
}

export async function getAuthRecord(db) {
  if (!db) return null;
  try {
    const row = await db.prepare('SELECT value_json FROM site_settings WHERE key = ?').bind('admin_auth').first();
    if (!row?.value_json) return null;
    return JSON.parse(row.value_json);
  } catch {
    return null;
  }
}

export async function requireAdmin(context) {
  const { request, env } = context;
  const password = String(env?.ADMIN_PASSWORD || '');
  const secret = getSessionSecret(env);
  if (!password || !secret) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Admin authentication is not configured.' }, 503)
    };
  }
  if (!verifySameOrigin(request)) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Cross-origin request blocked.' }, 403)
    };
  }
  const cookies = parseCookies(request);
  const session = await verifySessionToken(cookies[COOKIE_NAME] || '', secret);
  if (!session) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Unauthorized' }, 401)
    };
  }
  const authRecord = await getAuthRecord(env?.DB);
  const currentSv = Number(authRecord?.sessionVersion || 1);
  if (Number(session.sv || 1) !== currentSv) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Session invalidated. Please sign in again.' }, 401)
    };
  }
  return { ok: true, session };
}

export async function logCloudAudit(collection, eventName, data = {}) {
  try {
    const fields = {
      appId: { stringValue: 'dorya-dizayn' },
      appName: { stringValue: 'Dorya Dizayn CMS & Admin' },
      eventName: { stringValue: String(eventName).slice(0, 100) },
      timestamp: { stringValue: new Date().toISOString() }
    };
    for (const [key, val] of Object.entries(data)) {
      if (val === null || val === undefined) continue;
      if (typeof val === 'number') {
        fields[key] = Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
      } else if (typeof val === 'boolean') {
        fields[key] = { booleanValue: val };
      } else {
        fields[key] = { stringValue: String(val).slice(0, 500) };
      }
    }
    await fetch(`${FIRESTORE_BASE_URL}/${collection}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields })
    });
  } catch {
    // Non-blocking audit logging
  }
}

export function slugify(raw) {
  const trMap = {
    ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
    Ç: 'c', Ğ: 'g', İ: 'i', I: 'i', Ö: 'o', Ş: 's', Ü: 'u'
  };
  return String(raw || '')
    .replace(/[çğıöşüÇĞİIÖŞÜ]/g, (c) => trMap[c] || c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Inspects image magic bytes and extracts dimensions for PNG, JPEG, and WebP.
 */
export function imageInfo(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 24) return null;

  // PNG
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
    const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
    return { type: 'image/png', ext: 'png', width: width >>> 0, height: height >>> 0 };
  }

  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) break;
      const marker = bytes[i + 1];
      const len = (bytes[i + 2] << 8) | bytes[i + 3];
      if (marker >= 0xc0 && marker <= 0xc3) {
        const height = (bytes[i + 5] << 8) | bytes[i + 6];
        const width = (bytes[i + 7] << 8) | bytes[i + 8];
        return { type: 'image/jpeg', ext: 'jpg', width, height };
      }
      if (len < 2) break;
      i += 2 + len;
    }
    return { type: 'image/jpeg', ext: 'jpg', width: 1000, height: 1000 };
  }

  // WebP (RIFF....WEBP)
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    let width = 1000;
    let height = 1000;
    if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x58 && bytes.length >= 30) {
      width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
    } else if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x20 && bytes.length >= 30) {
      width = (bytes[26] | (bytes[27] << 8)) & 0x3fff;
      height = (bytes[28] | (bytes[29] << 8)) & 0x3fff;
    }
    return { type: 'image/webp', ext: 'webp', width, height };
  }

  return null;
}
