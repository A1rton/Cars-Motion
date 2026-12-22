import { spawn, spawnSync } from 'node:child_process';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import mysql from 'mysql2/promise';
import { z } from 'zod';
import { buildApp } from './dist/app.js';
import { bootstrap, email, password } from './dist/auth.js';
import { config } from './dist/config.js';
import { database, migrate } from './dist/db.js';
import { seedPortableCatalog } from './seed-catalog.mjs';
import { HttpError } from './dist/errors.js';

const root = resolve(import.meta.dirname, '..');
const state = join(process.env.LOCALAPPDATA, 'CarsMotion-Demo');
// Don't silently reopen another download whose UI or startup migrations differ.
const build = createHash('sha256')
  .update(readFileSync(join(root,'admin/dist/index.html')))
  .update(readFileSync(join(root,'dist/index.html')))
  .update(readFileSync(join(root,'backend/seed-catalog.mjs')))
  .digest('hex');
const mariaBin = join(root, 'mariadb', 'bin');
const data = join(state, 'base');
const secrets = join(state, 'conexion.json');
const url = 'http://localhost:43101';
const loopback = '127.0.0.1';
const options = { host: loopback, port: 43316, user: 'root', connectTimeout: 5000 };
let maria, admin, app, db;

async function portFree(port) {
  const probe = createServer().listen(port, loopback);
  await once(probe, 'listening');
  await new Promise(done => probe.close(done));
}

function setupToken(keys) {
  return createHmac('sha256', keys.app).update('carsmotion-portable-setup').digest('hex');
}

function openPage(token, needsSetup) {
  if (process.argv.includes('--sin-navegador') || process.env.CARSMOTION_NO_BROWSER === '1') return;
  const path = process.argv.includes('--admin')
    ? '/admin/' + (needsSetup ? '#configurar/' + token : '')
    : '/';
  spawn('explorer.exe', [url + path], {windowsHide:true}).unref();
}

async function openExistingDemo() {
  if (!existsSync(secrets)) return false;
  try {
    const token = setupToken(JSON.parse(readFileSync(secrets,'utf8')));
    const response = await fetch('http://' + loopback + ':43101/api/portable/status', {
      headers:{'x-carsmotion-setup':token}, signal:AbortSignal.timeout(1500),
    });
    if (!response.ok) return false;
    const { needsSetup, build: runningBuild } = await response.json();
    if (typeof needsSetup !== 'boolean') return false;
    if (runningBuild !== build) {
      console.error('Hay otra versión de Cars Motion abierta. Presioná Enter en su ventana para cerrarla y volvé a abrir este acceso.');
      process.exitCode = 1;
      return true;
    }
    openPage(token, needsSetup);
    return true;
  } catch { return false; }
}

async function run() {
  if (existsSync(secrets) && await openExistingDemo()) return;
  // Serialize the two shortcuts during first-time database initialization.
  const startup = createServer().listen(43102, loopback);
  try {
    await once(startup, 'listening');
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    console.log('El otro acceso ya está iniciando Cars Motion. Esperando al servidor…');
    const deadline = Date.now() + 180000;
    while (Date.now() < deadline) {
      if (await openExistingDemo()) return;
      await delay(750);
    }
    throw new Error('No se pudo contactar con el servidor local de Cars Motion.');
  }
  try {
    await startDemo();
  } finally {
    startup.close();
  }
}

async function startDemo() {
  try {
    await portFree(43101);
    await portFree(options.port);
  } catch (error) {
    if (error.code === 'EADDRINUSE' && await openExistingDemo()) return;
    throw error;
  }
  mkdirSync(state, { recursive:true });
  if (!existsSync(secrets)) writeFileSync(secrets, JSON.stringify({
    root:randomBytes(32).toString('hex'), app:randomBytes(32).toString('hex'),
  }), {flag:'wx'});
  const keys = JSON.parse(readFileSync(secrets,'utf8'));
  if (!existsSync(data)) {
    console.log('Creando la base local por primera vez. Puede tardar unos minutos…');
    const fresh = join(state, 'inicial-' + randomBytes(6).toString('hex'));
    const init = spawnSync(join(mariaBin,'mysql_install_db.exe'),
      ['--datadir='+fresh,'--password='+keys.root,'--silent'], {windowsHide:true});
    if (init.status !== 0) throw new Error('No se pudo inicializar la base portable. ' + (init.error ?? init.stderr ?? ''));
    renameSync(fresh, data);
  }

  console.log('Iniciando la base de datos de Cars Motion…');
  maria = spawn(join(mariaBin,'mysqld.exe'), [
    '--no-defaults','--basedir='+join(root,'mariadb'),'--datadir='+data,
    '--bind-address='+loopback,'--port='+options.port,'--console',
  ], {stdio:['ignore','ignore','pipe'],windowsHide:true});
  let mariaError, connectionError, lastError;
  maria.stderr.on('data', chunk => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line.includes('[ERROR]') && !line.includes('Aborting')) lastError = line;
    }
  });
  maria.on('error', error => { mariaError = error; });
  const started = Date.now();
  let nextNotice = started + 10000;
  while (Date.now() - started < 120000 && maria.exitCode === null && !mariaError) {
    try { admin = await mysql.createConnection({...options,password:keys.root}); break; }
    catch (error) {
      connectionError = error.code;
      if (error.code === 'ER_ACCESS_DENIED_ERROR') break;
      if (Date.now() >= nextNotice) {
        console.log('Esperando la base local (%d s). Mantené esta ventana abierta.', Math.floor((Date.now()-started)/1000));
        nextNotice = Date.now() + 15000;
      }
      await delay(350);
    }
  }
  if (!admin) throw new Error('La base portable no pudo iniciarse. ' +
    (mariaError?.message || lastError || connectionError || 'Se agotó el tiempo de espera.'));
  console.log('Comprobando el inventario y preparando el sitio…');
  await admin.query('CREATE DATABASE IF NOT EXISTS carsmotion CHARACTER SET utf8mb4');
  await admin.query("CREATE USER IF NOT EXISTS 'carsmotion'@'127.0.0.1' IDENTIFIED BY ?", [keys.app]);
  await admin.query("GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES, INDEX ON carsmotion.* TO 'carsmotion'@'127.0.0.1'");
  Object.assign(process.env, {
    DATABASE_URL:'mysql://carsmotion:'+keys.app+'@'+loopback+':'+options.port+'/carsmotion',
    HOST:loopback, PORT:'43101', APP_ORIGIN:url, PUBLIC_SITE_URL:url, STORAGE_DIR:join(state,'fotos'),
    ADMIN_DIST:join(root,'admin/dist'), PUBLIC_DIST:join(root,'dist'), NODE_ENV:'development',
  });

  db = database(process.env.DATABASE_URL);
  await migrate(db);
  await seedPortableCatalog(db, root, process.env.STORAGE_DIR);
  app = await buildApp(db, config());
  const token = setupToken(keys);
  const form = z.object({token:z.string(),name:z.string(),email,password}).strict();
  async function needsSetup() { return !(await db.query('SELECT 1 FROM administrators LIMIT 1')).rowCount; }
  function verifyToken(value) {
    if (typeof value !== 'string' || !/^[0-9a-f]{64}$/.test(value) ||
        !timingSafeEqual(Buffer.from(value,'hex'),Buffer.from(token,'hex'))) {
      throw new HttpError(403,'Abrí el acceso de administración incluido en el ZIP.');
    }
  }
  app.get('/api/portable/status', async request => {
    verifyToken(request.headers['x-carsmotion-setup']);
    return {needsSetup:await needsSetup(),build};
  });
  app.post('/api/portable/setup', async request => {
    verifyToken(request.body?.token);
    if (!await needsSetup()) throw new HttpError(409,'La cuenta ya existe. Cerrá esta pestaña y volvé a abrir el panel desde el lanzador.');
    const {name,email:address,password:secret} = form.parse(request.body);
    await bootstrap(db, {name,email:address,password:secret});
    return {ok:true};
  });
  await app.listen({port:43101,host:loopback});
  console.log('Cars Motion: ' + url + '/');
  console.log('Cars Motion está abierto. Volvé a esta ventana y presioná Enter para cerrar.');
  openPage(token, await needsSetup());
  process.stdin.resume();
  await once(process.stdin,'data');
  process.stdin.pause();
}

try {
  await run();
} catch (error) {
  console.error(error.code === 'EADDRINUSE' ? 'Hay otro programa usando un puerto de Cars Motion.' : error.message);
  process.exitCode = 1;
} finally {
  try { if (app) await app.close(); }
  finally {
    try { if (db) await db.end(); }
    finally {
      if (admin) await admin.query('SHUTDOWN').catch(() => {});
      else if (maria && maria.exitCode === null) maria.kill();
    }
  }
}
