/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

import {
  COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  SESSION_TTL_SECONDS,
  renewSessionCookie,
  requireAdmin,
  signSessionToken,
  verifySessionToken
} from '../functions/_lib/doryaAdminUtils.js';
import { onRequestGet as getChallenge } from '../functions/api/admin/challenge.js';
import { onRequestPost as login } from '../functions/api/admin/login.js';
import { onRequestGet as getSession } from '../functions/api/admin/session.js';
import { onRequestPost as sendInquiry } from '../functions/api/inquiries.js';
import { solveLoginChallenge } from '../yonetim/loginChallenge.js';

const ORIGIN = 'https://panel.test';
const nowSeconds = () => Math.floor(Date.now() / 1000);

globalThis.fetch = async () => new Response('{}');

function createEnv() {
  const sqlite = new DatabaseSync(':memory:');
  const statement = (sql, args = []) => ({
    bind: (...next) => statement(sql, next),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } })
  });
  return { ADMIN_PASSWORD: randomUUID(), SESSION_SECRET: randomUUID(), DB: { prepare: (sql) => statement(sql) } };
}

async function solve(env) {
  const { challenge, difficulty } = await (await getChallenge({ env })).json();
  return { challenge, nonce: await solveLoginChallenge(challenge, difficulty) };
}

function postLogin(env, body, ip = '192.0.2.1') {
  const request = new Request(`${ORIGIN}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip },
    body: JSON.stringify(body)
  });
  return login({ request, env, waitUntil: () => {} });
}

const withCookie = (token) => new Request(`${ORIGIN}/api/admin/session`, { headers: { Cookie: `${COOKIE_NAME}=${token}` } });
const tokenFrom = (setCookie) => decodeURIComponent(setCookie.split(';')[0].split('=')[1]);

test('login needs a solved challenge even with the right password', async () => {
  const env = createEnv();
  const password = env.ADMIN_PASSWORD;
  assert.equal((await postLogin(env, { password })).status, 400);

  const solved = await solve(env);
  assert.equal((await postLogin(env, { password, ...solved, nonce: 'x' })).status, 400);
  assert.equal((await postLogin(env, { password, ...solved, challenge: `${solved.challenge}a` })).status, 400);

  const ok = await postLogin(env, { password, ...solved });
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('Set-Cookie'), new RegExp(`HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}; Secure`));
});

test('a solved challenge works once, also after a wrong password', async () => {
  const env = createEnv();
  const solved = await solve(env);
  assert.equal((await postLogin(env, { password: 'wrong', ...solved })).status, 401);
  assert.equal((await postLogin(env, { password: env.ADMIN_PASSWORD, ...solved })).status, 400);
});

test('an unsolved or expired challenge and a missing database are rejected', async (t) => {
  const env = createEnv();
  const password = env.ADMIN_PASSWORD;
  const solved = await solve(env);
  const wrongNonces = await Promise.all([1, 2, 3].map((step) =>
    postLogin(env, { password, challenge: solved.challenge, nonce: String(Number(solved.nonce) + step) })));
  assert.deepEqual(wrongNonces.map((res) => res.status), [400, 400, 400]);
  assert.equal((await postLogin({ ...env, DB: undefined }, { password, ...solved })).status, 400);

  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 6 * 60 * 1000 });
  assert.equal((await postLogin(env, { password, ...solved })).status, 400);
});

test('a challenge token is not accepted as an admin session', async () => {
  const env = createEnv();
  const { challenge } = await (await getChallenge({ env })).json();
  assert.equal((await requireAdmin({ request: withCookie(challenge), env })).ok, false);
});

test('five wrong passwords lock the account for every address, for 15 minutes', async (t) => {
  const env = createEnv();
  const statuses = [];
  for (let i = 1; i <= 5; i += 1) {
    statuses.push((await postLogin(env, { password: 'wrong', ...(await solve(env)) }, `192.0.2.${i}`)).status);
  }
  assert.deepEqual(statuses, [401, 401, 401, 401, 429]);
  assert.equal((await postLogin(env, { password: env.ADMIN_PASSWORD, ...(await solve(env)) }, '192.0.2.99')).status, 429);

  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 16 * 60 * 1000 });
  assert.equal((await postLogin(env, { password: 'wrong', ...(await solve(env)) })).status, 401);
  assert.equal((await postLogin(env, { password: env.ADMIN_PASSWORD, ...(await solve(env)) })).status, 200);
});

test('inquiries are limited per address and refused from other sites', async () => {
  const env = createEnv();
  const send = (ip, origin = ORIGIN) => sendInquiry({
    env,
    waitUntil: () => {},
    request: new Request(`${ORIGIN}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': ip },
      body: JSON.stringify({ source: 'contact', clientName: 'Test' })
    })
  });
  const statuses = [];
  for (let i = 0; i < 6; i += 1) statuses.push((await send('192.0.2.1')).status);
  assert.deepEqual(statuses, [201, 201, 201, 201, 201, 429]);
  assert.equal((await send('192.0.2.2')).status, 201);
  assert.equal((await send('192.0.2.3', 'https://other.test')).status, 403);
});

test('sessions last 30 minutes and are extended while the panel is used', async (t) => {
  assert.equal(SESSION_TTL_SECONDS, 30 * 60);
  const env = createEnv();
  const start = nowSeconds();
  const token = await signSessionToken({ role: 'admin', sv: 1 }, env.SESSION_SECRET);

  t.mock.timers.enable({ apis: ['Date'], now: (start + 20 * 60) * 1000 });
  const renewed = await getSession({ request: withCookie(token), env });
  assert.equal((await renewed.json()).authenticated, true);
  const renewedToken = tokenFrom(renewed.headers.get('Set-Cookie'));

  t.mock.timers.setTime((start + 40 * 60) * 1000);
  assert.equal(await verifySessionToken(token, env.SESSION_SECRET), null);
  const payload = await verifySessionToken(renewedToken, env.SESSION_SECRET);
  assert.ok(Math.abs(payload.startedAt - start) <= 1);
});

test('renewal stops 12 hours after sign-in', async () => {
  const request = new Request(ORIGIN);
  const startedAt = nowSeconds() - SESSION_MAX_AGE_SECONDS;
  assert.equal(await renewSessionCookie({ sv: 1, startedAt: startedAt - 1 }, request, 'k'), null);
  const cookie = await renewSessionCookie({ sv: 1, startedAt: startedAt + 60 }, request, 'k');
  assert.ok(Number(cookie.match(/Max-Age=(\d+)/)[1]) <= 60);
});
