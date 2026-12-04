import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import { bootstrap, registerAuth } from '../src/auth.js';
import { fixture, login } from './helpers.js';

test('bootstrap, sesiones, CSRF, roles, revocación y límites persistentes', async () => {
  const context = await fixture();
  const app = Fastify();
  const password = randomBytes(24).toString('hex');
  try {
    await app.register(cookie);
    await registerAuth(app, context.db, context.config);
    await bootstrap(context.db, { name: 'Responsable', email: 'owner@example.test', password });
    await assert.rejects(bootstrap(context.db, { name: 'Duplicado', email: 'two@example.test', password }));
    assert.equal((await app.inject('/api/admin/session')).statusCode, 401);
    assert.equal((await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'owner@example.test', password } })).statusCode, 403);
    const headers = await login(app, 'owner@example.test', password);
    const session = (await app.inject({ url: '/api/admin/session', headers })).json();
    assert.equal(session.role_id, 'superadmin');
    assert.equal(session.password_hash, undefined);
    assert.equal(session.tokenHash, undefined);
    const account = { name: 'Vendedor', email: 'seller@example.test', password, role_id: 'seller' };
    assert.equal((await app.inject({ method: 'POST', url: '/api/admin/users', headers: { ...headers, 'x-csrf-token': '' }, payload: account })).statusCode, 403);
    const created = await app.inject({ method: 'POST', url: '/api/admin/users', headers, payload: account });
    assert.equal(created.statusCode, 200, created.body);
    const seller = await login(app, account.email, password);
    assert.equal((await app.inject({ url: '/api/admin/users', headers: seller })).statusCode, 403);
    const changed = randomBytes(24).toString('hex');
    assert.equal((await app.inject({ method: 'POST', url: '/api/admin/password', headers: seller, payload: { current_password: password, password: changed } })).statusCode, 200);
    assert.equal((await app.inject({ url: '/api/admin/session', headers: seller })).statusCode, 401);
    const renewed = await login(app, account.email, changed);
    assert.equal((await app.inject({ url: '/api/admin/users', headers: renewed })).statusCode, 403);
    const users = (await app.inject({ url: '/api/admin/users', headers })).json();
    const user = users.find((user: { email: string }) => user.email === account.email);
    assert.equal((await app.inject({ method: 'PUT', url: '/api/admin/users/' + user.id, headers, payload: { name: user.name, active: false, role_id: 'seller', revision: user.revision } })).statusCode, 200);
    assert.equal((await app.inject({ url: '/api/admin/session', headers: renewed })).statusCode, 401);
    for (let index = 0; index < 5; index++) {
      assert.equal((await app.inject({ method: 'POST', url: '/api/auth/login', headers: { origin: context.config.APP_ORIGIN }, payload: { email: 'unknown@example.test', password } })).statusCode, 401);
    }
    assert.equal((await app.inject({ method: 'POST', url: '/api/auth/login', headers: { origin: context.config.APP_ORIGIN }, payload: { email: 'unknown@example.test', password } })).statusCode, 429);
    assert.equal((await app.inject({ method: 'POST', url: '/api/admin/logout', headers })).statusCode, 200);
    assert.equal((await app.inject({ url: '/api/admin/session', headers })).statusCode, 401);
  } finally {
    await app.close();
    await context.close();
  }
});
