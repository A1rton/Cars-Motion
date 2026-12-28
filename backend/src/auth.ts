import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import argon2 from 'argon2';
import '@fastify/cookie';
import { z } from 'zod';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Config } from './config.js';
import { audit, transaction, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';

export const password = z.string().min(12, 'Usá al menos 12 caracteres.').max(128);
export const email = z.email().max(254).transform(value => value.toLowerCase());
const credentials = z.object({ email, password: z.string().min(1).max(128) }).strict();
const userFields = 'id,email,name,role_id,active,must_change_password,revision';
const hashOptions = { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 };
export const hashPassword = (value: string) => argon2.hash(password.parse(value), hashOptions);
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export type User = { id: string; email: string; name: string; role_id: string; active: boolean; must_change_password: boolean; revision: number; permissions: string[]; tokenHash: string; csrfHash: string };

declare module 'fastify' {
  interface FastifyRequest { user: User | null }
}

export async function authenticate(request: FastifyRequest, db: Database) {
  const token = request.cookies.cm_session;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, 'Iniciá sesión para continuar.');
  const result = await db.query(`SELECT a.*, s.csrf_hash FROM sessions s
    JOIN administrators a ON a.id=s.administrator_id
    WHERE s.token_hash=$1 AND s.expires_at>now() AND s.last_seen_at>now()-INTERVAL 30 MINUTE AND a.active`, [digest(token)]);
  if (!result.rowCount) throw new HttpError(401, 'La sesión venció. Volvé a ingresar.');
  const row = result.rows[0];
  const grants = await db.query('SELECT permission_id FROM role_permissions WHERE role_id=$1', [row.role_id]);
  request.user = { id: row.id, email: row.email, name: row.name, role_id: row.role_id, active: row.active,
    must_change_password: row.must_change_password, revision: row.revision,
    permissions: grants.rows.map(value => value.permission_id), tokenHash: digest(token), csrfHash: row.csrf_hash };
  await db.query('UPDATE sessions SET last_seen_at=now() WHERE token_hash=$1', [digest(token)]);
}

export function permit(request: FastifyRequest, permission: string) {
  if (!request.user?.permissions.includes(permission)) throw new HttpError(403, 'Tu cuenta no tiene permiso para esta operación.');
}

// Recheck authorization inside the transaction that writes the protected data.
export async function requireWritePermission(client: Transaction, request: FastifyRequest, permission: string) {
  permit(request, permission);
  const check = await client.query(`SELECT a.id FROM administrators a
      JOIN sessions s ON s.administrator_id=a.id
      JOIN role_permissions p ON p.role_id=a.role_id AND p.permission_id=$2
      WHERE s.token_hash=$1 AND a.active AND NOT a.must_change_password AND s.expires_at>now()
      AND s.last_seen_at>now()-INTERVAL 30 MINUTE LOCK IN SHARE MODE`, [request.user!.tokenHash, permission]);
  if (!check.rowCount) throw new HttpError(403, 'La sesión o los permisos cambiaron. Volvé a ingresar.');
}

export async function authorized<T>(db: Database, request: FastifyRequest, permission: string, work: (client: Transaction) => Promise<T>) {
  permit(request, permission);
  return transaction(db, async client => {
    await requireWritePermission(client, request, permission);
    return work(client);
  });
}

export async function bootstrap(db: Database, input: { name: string; email: string; password: string }) {
  const data = z.object({ name: z.string().trim().min(1).max(120), email, password }).parse(input);
  const hash = await hashPassword(data.password);
  return transaction(db, async client => {
    await client.query("SELECT id FROM roles WHERE id='superadmin' FOR UPDATE");
    if ((await client.query('SELECT 1 FROM administrators LIMIT 1')).rowCount) throw new HttpError(409, 'La primera cuenta ya existe.');
    const id = randomUUID();
    await client.query('INSERT INTO administrators (id,name,email,password_hash,role_id) VALUES ($1,$2,$3,$4,$5)', [id, data.name, data.email, hash, 'superadmin']);
    await audit(client, id, 'account.bootstrap', id);
    return id;
  });
}

export async function resetPassword(db: Database, address: string, value: string) {
  const hash = await hashPassword(value);
  await transaction(db, async client => {
    const { rows: [account] } = await client.query('SELECT id FROM administrators WHERE email=$1 FOR UPDATE', [email.parse(address)]);
    if (!account) throw new HttpError(404, 'Cuenta inexistente.');
    const id = account.id;
    await client.query('UPDATE administrators SET password_hash=$1,must_change_password=true,revision=revision+1 WHERE id=$2', [hash, id]);
    await client.query('DELETE FROM sessions WHERE administrator_id=$1', [id]);
    await audit(client, null, 'account.recovery.cli', id);
  });
}

export async function registerAuth(app: FastifyInstance, db: Database, settings: Config) {
  const cookieOptions = { path: '/', sameSite: 'strict' as const, secure: settings.NODE_ENV === 'production', maxAge: 28800 };
  const clearCookies = (reply: FastifyReply) => reply.clearCookie('cm_session', cookieOptions).clearCookie('cm_csrf', cookieOptions);
  const dummyHash = await hashPassword(randomBytes(24).toString('hex'));
  app.decorateRequest('user', null);
  app.addHook('onRequest', async (request, reply) => {
    const path = request.url.split('?')[0];
    if (path.startsWith('/api/')) reply.header('Cache-Control', 'no-store');
    if (!['GET','HEAD','OPTIONS'].includes(request.method) && request.headers.origin !== settings.APP_ORIGIN) {
      throw new HttpError(403, 'Origen de solicitud inválido.');
    }
    if (!path.startsWith('/api/admin/')) return;
    await authenticate(request, db);
    if (request.user!.must_change_password && !['/api/admin/session','/api/admin/password','/api/admin/logout'].includes(path)) {
      throw new HttpError(403, 'Cambiá tu contraseña inicial para continuar.');
    }
    const owner=request.headers['x-draft-owner'];
    if (owner!==undefined && owner!==request.user!.id) throw new HttpError(403,'Cambió la cuenta activa. Volvé a ingresar.');
    if (['GET','HEAD'].includes(request.method)) return;
    const token = request.headers['x-csrf-token'];
    if (typeof token !== 'string' || token.length > 128 || !timingSafeEqual(Buffer.from(digest(token)), Buffer.from(request.user!.csrfHash))) {
      throw new HttpError(403, 'Token de seguridad inválido. Actualizá la página.');
    }
  });

  app.post('/api/auth/login', async (request, reply) => {
    const data = credentials.parse(request.body);
    const buckets = [[digest('email:' + data.email), 5], [digest('ip:' + request.ip), 30]] as const;
    const blocked = await transaction(db, async client => {
      let limited = false;
      await client.query('DELETE FROM login_limits WHERE reset_at < now()');
      for (const [key, limit] of buckets) {
        await client.query(`INSERT INTO login_limits VALUES ($1,1,now()+INTERVAL 15 MINUTE)
          ON DUPLICATE KEY UPDATE attempts=attempts+1`, [key]);
        const row = await client.query('SELECT attempts FROM login_limits WHERE bucket=$1', [key]);
        limited ||= row.rows[0].attempts > limit;
      }
      return limited;
    });
    if (blocked) {
      reply.header('Retry-After', '900');
      throw new HttpError(429, 'Demasiados intentos. Esperá 15 minutos.');
    }
    const row = (await db.query('SELECT * FROM administrators WHERE email=$1', [data.email])).rows[0];
    const valid = await argon2.verify(row?.password_hash || dummyHash, data.password);
    if (!valid || !row?.active) throw new HttpError(401, 'Correo o contraseña incorrectos.');
    const token = randomBytes(32).toString('hex');
    const csrf = randomBytes(32).toString('hex');
    await transaction(db, async client => {
      const current = (await client.query('SELECT * FROM administrators WHERE id=$1 LOCK IN SHARE MODE', [row.id])).rows[0];
      if (!current.active || current.password_hash !== row.password_hash) throw new HttpError(401, 'Volvé a iniciar sesión.');
      await client.query('DELETE FROM sessions WHERE expires_at<now() OR last_seen_at<now()-INTERVAL 30 MINUTE OR token_hash=$1', [digest(request.cookies.cm_session || '')]);
      await client.query('INSERT INTO sessions (token_hash,administrator_id,csrf_hash,expires_at) VALUES ($1,$2,$3,now()+INTERVAL 8 HOUR)', [digest(token), row.id, digest(csrf)]);
      await client.query('DELETE FROM login_limits WHERE bucket=$1', [buckets[0][0]]);
      await audit(client, row.id, 'session.login', row.id);
    });
    reply.setCookie('cm_session', token, { ...cookieOptions, httpOnly: true });
    reply.setCookie('cm_csrf', csrf, { ...cookieOptions, httpOnly: false });
    return { ok: true };
  });
  app.get('/api/admin/session', async request => {
    const { tokenHash, csrfHash, ...user } = request.user!;
    return user;
  });
  app.post('/api/admin/logout', async (request, reply) => {
    await db.query('DELETE FROM sessions WHERE token_hash=$1', [request.user!.tokenHash]);
    clearCookies(reply);
    return { ok: true };
  });
  app.post('/api/admin/password', async (request, reply) => {
    const data = z.object({ current_password: z.string().max(128), password }).strict().parse(request.body);
    const hash = await hashPassword(data.password);
    await transaction(db, async client => {
      const row = (await client.query('SELECT * FROM administrators WHERE id=$1 FOR UPDATE', [request.user!.id])).rows[0];
      if (!await argon2.verify(row.password_hash, data.current_password)) throw new HttpError(400, 'La contraseña actual es incorrecta.');
      if (await argon2.verify(row.password_hash, data.password)) throw new HttpError(400, 'Elegí una contraseña diferente.');
      await client.query('UPDATE administrators SET password_hash=$1,must_change_password=false,revision=revision+1 WHERE id=$2', [hash, row.id]);
      await client.query('DELETE FROM sessions WHERE administrator_id=$1', [row.id]);
      await audit(client, row.id, 'account.password', row.id);
    });
    clearCookies(reply);
    return { ok: true };
  });

  app.get('/api/admin/users', async request => {
    permit(request, 'users:write');
    return (await db.query(`SELECT ${userFields} FROM administrators ORDER BY name`)).rows;
  });
  app.post('/api/admin/users', async request => {
    const data = z.object({ email, name: z.string().trim().min(1).max(120), password, role_id: z.enum(['superadmin','admin','seller']) }).strict().parse(request.body);
    permit(request, 'users:write');
    const hash = await hashPassword(data.password);
    return authorized(db, request, 'users:write', async client => {
      const id = randomUUID();
      await client.query('INSERT INTO administrators (id,email,name,password_hash,role_id,must_change_password) VALUES ($1,$2,$3,$4,$5,true)', [id, data.email, data.name, hash, data.role_id]);
      await audit(client, request.user!.id, 'account.create', id, { email: data.email, role: data.role_id });
      return { id };
    });
  });
  app.put('/api/admin/users/:id', async request => {
    permit(request, 'users:write');
    const { id } = z.object({ id: z.uuid() }).parse(request.params);
    const data = z.object({ name: z.string().trim().min(1).max(120), role_id: z.enum(['superadmin','admin','seller']), active: z.boolean(), revision: z.number().int() }).strict().parse(request.body);
    if (id === request.user!.id) throw new HttpError(400, 'Pedile a otro superadministrador que cambie tu cuenta.');
    // Serialize employee changes before acquiring account locks.
    return transaction(db, async client => {
      await client.query("SELECT id FROM roles WHERE id='superadmin' FOR UPDATE");
      const actor = (await client.query('SELECT * FROM administrators WHERE id=$1 FOR UPDATE', [request.user!.id])).rows[0];
      if (!actor.active || actor.role_id !== 'superadmin') throw new HttpError(403, 'Se requiere un superadministrador activo.');
      const session = await client.query('SELECT 1 FROM sessions WHERE token_hash=$1 AND expires_at>now() AND last_seen_at>now()-INTERVAL 30 MINUTE', [request.user!.tokenHash]);
      if (!session.rowCount || actor.must_change_password) throw new HttpError(401, 'Volvé a iniciar sesión.');
      const row = (await client.query('SELECT * FROM administrators WHERE id=$1 FOR UPDATE', [id])).rows[0];
      if (!row) throw new HttpError(404, 'Cuenta inexistente.');
      requireRevision(row.revision, data.revision);
      await client.query('UPDATE administrators SET name=$1,role_id=$2,active=$3,revision=revision+1 WHERE id=$4', [data.name, data.role_id, data.active, id]);
      await client.query('DELETE FROM sessions WHERE administrator_id=$1', [id]);
      await audit(client, actor.id, 'account.update', id, { before: { role: row.role_id, active: row.active }, after: data });
      return { ok: true };
    });
  });
  app.get('/api/admin/roles', async request => {
    permit(request, 'users:write');
    const { rows } = await db.query('SELECT role_id,permission_id FROM role_permissions ORDER BY role_id,permission_id');
    const groups = new Map<string, string[]>();
    for (const row of rows) {
      if (!groups.has(row.role_id)) groups.set(row.role_id, []);
      groups.get(row.role_id)!.push(row.permission_id);
    }
    return [...groups].map(([role_id, permissions]) => ({ role_id, permissions }));
  });
  app.put('/api/admin/roles/:id', async request => {
    permit(request, 'users:write');
    const { id } = z.object({ id: z.enum(['admin','seller']) }).parse(request.params);
    const permissions = z.array(z.enum(['inventory:read','inventory:write','catalog:write','contact:write','audit:read'])).max(5);
    const data = z.object({ permissions, expected: permissions }).strict().parse(request.body);
    if (!data.permissions.includes('inventory:read')) throw new HttpError(400, 'El rol necesita permiso de consulta de inventario.');
    return authorized(db, request, 'users:write', async client => {
      await client.query('SELECT id FROM roles WHERE id=$1 FOR UPDATE', [id]);
      const {rows} = await client.query('SELECT permission_id FROM role_permissions WHERE role_id=$1 ORDER BY permission_id FOR UPDATE', [id]);
      const current = rows.map(row => row.permission_id).sort().join(',');
      const key = (values: string[]) => [...new Set(values)].sort().join(',');
      if (current === key(data.permissions)) return { ok: true, changed: false };
      if (current !== key(data.expected)) throw new HttpError(409, 'Otra persona actualizó este rol. Revisá los permisos vigentes antes de guardar.');
      await client.query('DELETE FROM role_permissions WHERE role_id=$1', [id]);
      for (const permission of new Set(data.permissions)) await client.query('INSERT INTO role_permissions VALUES ($1,$2)', [id, permission]);
      await client.query('DELETE FROM sessions WHERE administrator_id IN (SELECT id FROM administrators WHERE role_id=$1)', [id]);
      await audit(client, request.user!.id, 'role.update', id, data);
      return { ok: true, changed: true };
    });
  });
}
