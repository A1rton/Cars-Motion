import { resolve } from 'node:path';
import { z } from 'zod';

export function config() {
  const env = z.object({
    NODE_ENV: z.enum(['development','test','production']).default('development'),
    HOST: z.string().default('127.0.0.1'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    DATABASE_URL: z.url({ protocol: /^mysql$/ }).refine(value => new URL(value).pathname.length > 1, 'Indicá la base de XAMPP en DATABASE_URL.'),
    APP_ORIGIN: z.string().url().default('http://localhost:3001'),
    PUBLIC_SITE_URL: z.string().url().optional(),
    STORAGE_DIR: z.string().default('./storage'),
    PUBLIC_DIST: z.string().default('../dist'),
    ADMIN_DIST: z.string().default('../admin/dist'),
  }).parse(process.env);
  if (new URL(env.APP_ORIGIN).origin !== env.APP_ORIGIN) throw new Error('APP_ORIGIN debe ser un origen sin ruta ni barra final.');
  if (env.NODE_ENV === 'production' && !env.APP_ORIGIN.startsWith('https://')) throw new Error('Producción requiere HTTPS.');
  for (const value of [env.APP_ORIGIN, env.PUBLIC_SITE_URL || env.APP_ORIGIN]) {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('URL pública inválida.');
  }
  return { ...env, PUBLIC_SITE_URL: env.PUBLIC_SITE_URL || env.APP_ORIGIN, STORAGE_DIR: resolve(env.STORAGE_DIR), ADMIN_DIST: resolve(env.ADMIN_DIST), PUBLIC_DIST: resolve(env.PUBLIC_DIST) };
}
export type Config = ReturnType<typeof config>;
