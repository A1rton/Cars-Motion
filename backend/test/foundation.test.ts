import test from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from '../src/db.js';
import { readdir } from 'node:fs/promises';
import { fixture } from './helpers.js';

test('migraciones repetibles, datos iniciales y restricciones reales de MariaDB', async () => {
  const context = await fixture();
  try {
    await migrate(context.db);
    const migrations = await readdir(new URL('../migrations/', import.meta.url));
    for (const [table, expected] of [['brands', 12], ['vehicles', 0], ['administrators', 0], ['schema_migrations', migrations.filter(file => file.endsWith('.sql')).length], ['configurator_photos', 0]] as const) {
      assert.equal((await context.db.query('SELECT count(*) AS count FROM ' + table)).rows[0].count, expected);
    }
    await assert.rejects(context.db.query("INSERT INTO branches(id,name,whatsapp) VALUES ('bad','Bad','123')"));
    await assert.rejects(context.db.query("INSERT INTO models(id,brand_id,name) VALUES ('bad','unknown','Bad')"));
    // DDL survives an interruption before the migration is recorded.
    await context.db.query("UPDATE brands SET name='Nombre propio' WHERE id='porsche'");
    await context.db.query("UPDATE brands SET id='toyota-local', active=false WHERE id='toyota'");
    await context.db.query('DELETE FROM schema_migrations');
    await migrate(context.db);
    const toyota = await context.db.query("SELECT id,active FROM brands WHERE name='Toyota'");
    assert.deepEqual(toyota.rows.map(row => [row.id, Boolean(row.active)]), [['toyota-local', false]]);
    assert.equal((await context.db.query("SELECT name FROM brands WHERE id='porsche'")).rows[0].name, 'Nombre propio');
  } finally {
    await context.close();
  }
});
