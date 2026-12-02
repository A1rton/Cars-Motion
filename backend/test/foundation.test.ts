import test from 'node:test';
import assert from 'node:assert/strict';
import { database, migrate } from '../src/db.js';
import { randomBytes } from 'node:crypto';

test('migraciones repetibles, datos iniciales y restricciones reales de PostgreSQL', async () => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Configurá TEST_DATABASE_URL con una base exclusiva de pruebas.');
  const db = database(process.env.TEST_DATABASE_URL!);
  const schema = 'test_' + randomBytes(8).toString('hex');
  await db.query(`CREATE SCHEMA ${schema}`);
  const url = new URL(process.env.TEST_DATABASE_URL!);
  url.searchParams.set('options', `-c search_path=${schema}`);
  const isolated = database(url.href);
  try {
    await migrate(isolated);
    await migrate(isolated);
    assert.equal((await isolated.query('SELECT count(*) FROM brands')).rows[0].count, '11');
    assert.equal((await isolated.query('SELECT count(*) FROM vehicles')).rows[0].count, '0');
    assert.equal((await isolated.query('SELECT count(*) FROM administrators')).rows[0].count, '0');
    await assert.rejects(isolated.query("INSERT INTO branches(id,name,whatsapp) VALUES ('bad','Bad','123')"));
    assert.equal((await isolated.query('SELECT count(*) FROM schema_migrations')).rows[0].count, '1');
  } finally {
    await isolated.end();
    await db.query(`DROP SCHEMA ${schema} CASCADE`);
    await db.end();
  }
});
