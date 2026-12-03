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
  const root = database(process.env.TEST_DATABASE_URL!);
  const schema = 'test_' + randomBytes(8).toString('hex');
  await root.query(`CREATE SCHEMA ${schema}`);
  const url = new URL(process.env.TEST_DATABASE_URL!);
  url.searchParams.set('options', `-c search_path=${schema}`);
  const db = database(url.href);
  await migrate(db);
  const directory = await mkdtemp(join(tmpdir(), 'cars-motion-test-'));
  const config: Config = { NODE_ENV: 'test', HOST: '127.0.0.1', PORT: 3001, DATABASE_URL: url.href,
    APP_ORIGIN: 'http://localhost:3001', PUBLIC_SITE_URL: 'https://example.test', STORAGE_DIR: directory, PUBLIC_DIST: join(directory, 'public'), ADMIN_DIST: join(directory, 'admin') };
  return { db, config, async close() {
    await db.end();
    await root.query(`DROP SCHEMA ${schema} CASCADE`);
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
