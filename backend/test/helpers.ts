import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { database, migrate } from '../src/db.js';
import type { Config } from '../src/config.js';
import type { FastifyInstance } from 'fastify';

export async function fixture() {
  assert.ok(process.env.TEST_DATABASE_URL, 'Configurá TEST_DATABASE_URL.');
  const url = new URL(process.env.TEST_DATABASE_URL!);
  url.pathname = '/';
  const root = database(url.href);
  const schema = 'test_' + randomBytes(8).toString('hex');
  await root.query(`CREATE DATABASE ${schema} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  url.pathname = '/' + schema;
  const db = database(url.href);
  try {
    await migrate(db);
  } catch (error) {
    await db.end();
    try { await root.query(`DROP DATABASE ${schema}`); }
    finally { await root.end(); }
    throw error;
  }
  const directory = await mkdtemp(join(tmpdir(), 'cars-motion-test-'));
  const config: Config = { NODE_ENV: 'test', HOST: '127.0.0.1', PORT: 3001, DATABASE_URL: url.href,
    APP_ORIGIN: 'http://localhost:3001', PUBLIC_SITE_URL: 'https://example.test', STORAGE_DIR: directory, PUBLIC_DIST: join(directory, 'public'), ADMIN_DIST: join(directory, 'admin') };
  return { db, config, async close() {
    await db.end();
    await root.query(`DROP DATABASE ${schema}`);
    await root.end();
    await rm(directory, { recursive: true, force: true });
  } };
}

export async function login(app: FastifyInstance, email: string, password: string) {
  const response = await app.inject({ method: 'POST', url: '/api/auth/login', headers: { origin: 'http://localhost:3001' }, payload: { email, password } });
  assert.equal(response.statusCode, 200, response.body);
  return { origin: 'http://localhost:3001', cookie: response.cookies.map(cookie => cookie.name + '=' + cookie.value).join('; '),
    'x-csrf-token': response.cookies.find(cookie => cookie.name === 'cm_csrf')!.value };
}
