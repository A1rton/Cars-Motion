import { config } from './config.js';
import { database } from './db.js';
import { buildApp } from './app.js';
const settings = config();
const db = database(settings.DATABASE_URL);
await db.query('SELECT name FROM schema_migrations LIMIT 1');
const app = await buildApp(db, settings);
await app.listen({ port: settings.PORT, host: settings.HOST });
console.log(`Cars Motion disponible en ${settings.APP_ORIGIN}/admin/`);
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await app.close();
  await db.end();
}
process.on('SIGINT', close);
process.on('SIGTERM', close);
