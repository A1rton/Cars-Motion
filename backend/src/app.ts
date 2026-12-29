import { registerDrafts } from './editor-drafts.js';
import { registerShowcase } from './showcase.js';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { ZodError } from 'zod';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { Database } from './db.js';
import type { Config } from './config.js';
import { registerAuth } from './auth.js';
import { registerInventory } from './inventory.js';
import { registerConfigurators } from './configurator.js';
import { registerPublic } from './public.js';
import { cleanStorage, registerStorage } from './storage.js';

export async function buildApp(db: Database, config: Config) {
  const app = Fastify({ bodyLimit: 1024 * 1024, trustProxy: false, logger: false, requestTimeout: 30000 });
  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0, parts: 1 } });
  app.addHook('onSend', async (request, reply, payload) => {
    // Only the public preview shell can be embedded by the same-origin editor.
    const preview = request.url === '/?cfg-preview=1' || request.url === '/?showcase-preview=1';
    const publicPage = request.routeOptions.url === '/' || request.routeOptions.url === '/index.html';
    const fontSource = publicPage && request.url !== '/?cfg-preview=1' ? ' https://cdn.fontshare.com/wf/' : '';
    reply.header('X-Content-Type-Options', 'nosniff').header('Referrer-Policy', 'no-referrer')
      .header('X-Frame-Options', preview ? 'SAMEORIGIN' : 'DENY')
      .header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; font-src 'self'" + fontSource + "; connect-src 'self'; frame-ancestors " + (preview ? "'self'" : "'none'") + "; base-uri 'none'; form-action 'self'");
    if (config.NODE_ENV === 'production') reply.header('Strict-Transport-Security', 'max-age=31536000');
    return payload;
  });
  app.setErrorHandler((error: Error & { statusCode?: number; code?: string }, _request, reply) => {
    if (error instanceof ZodError) return reply.code(400).send({ error: 'Revisá los campos indicados.', details: error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })) });
    if (error.code === 'ER_DUP_ENTRY') return reply.code(409).send({ error: 'El identificador, código o nombre ya está en uso.' });
    if (['ER_NO_REFERENCED_ROW_2','ER_ROW_IS_REFERENCED_2','ER_CHECK_CONSTRAINT_VIOLATED','ER_CONSTRAINT_FAILED','ER_DATA_TOO_LONG','ER_TRUNCATED_WRONG_VALUE_FOR_FIELD'].includes(error.code || '')) return reply.code(400).send({ error: 'Los datos o sus relaciones son inválidos.' });
    const status = error.statusCode && error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 500;
    if (status === 500) console.error('Error interno', error.code || error.name);
    return reply.code(status).send({ error: status === 500 ? 'No se pudo completar la operación.' : error.message,
      ...(error.code === 'REVISION_CONFLICT' ? {code:error.code} : {}) });
  });
  await registerAuth(app, db, config);
  registerDrafts(app, db, config.STORAGE_DIR);
  registerShowcase(app, db, config.STORAGE_DIR);
  await registerInventory(app, db, () => cleanStorage(db, config.STORAGE_DIR));
  await registerStorage(app, db, config);
  await registerPublic(app, db, config);
  registerConfigurators(app, db, config);
  app.get('/api/health', async () => { await db.query('SELECT 1'); return { ok: true }; });

  // Only exact paths discovered in the compiled admin directory are served.
  const assets = new Map<string, { path: string; type: string }>();
  const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.avif':'image/avif', '.svg': 'image/svg+xml' };
  async function scan(directory: string, prefix: string, target = assets) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) await scan(join(directory, entry.name), prefix + entry.name + '/', target);
      else if (entry.isFile() && types[extname(entry.name)]) target.set(prefix + entry.name, { path: join(directory, entry.name), type: types[extname(entry.name)] });
    }
  }
  try { await scan(config.ADMIN_DIST, '/admin/'); } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  app.get('/admin', async (_request, reply) => reply.redirect('/admin/'));
  app.get('/admin/*', async (request, reply) => {
    const path = request.url.split('?')[0];
    const asset = assets.get(path === '/admin/' ? '/admin/index.html' : path);
    if (!asset) return reply.code(404).send({ error: 'Compilá el panel siguiendo backend/README.md.' });
    return reply.type(asset.type).header('Cache-Control','no-store').send(await readFile(asset.path));
  });
  const publicAssets = new Map<string, { path: string; type: string }>();
  try { await scan(config.PUBLIC_DIST, '/', publicAssets); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  for (const [url, asset] of publicAssets) {
    if (url === '/index.html') {
      const index = (await readFile(asset.path, 'utf8')).replace('<head>', '<head><meta name="carsmotion-inventory" content="connected">');
      for (const route of ['/', '/index.html']) app.get(route, async (_, reply) =>
        reply.type(asset.type).header('Cache-Control','no-store').send(index));
    } else {
      app.get(url, async (_, reply) => reply.type(asset.type).send(await readFile(asset.path)));
    }
  }
  return app;
}
