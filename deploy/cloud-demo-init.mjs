import { randomUUID } from 'node:crypto';
import { config } from './dist/config.js';
import { database, migrate, transaction, audit } from './dist/db.js';
import { bootstrap, hashPassword, password } from './dist/auth.js';
import { seedPortableCatalog } from './seed-catalog.mjs';

const ownerPassword = password.parse(process.env.DEMO_OWNER_PASSWORD);
const evaluatorPassword = password.parse(process.env.DEMO_ADMIN_PASSWORD);
if (ownerPassword === evaluatorPassword) throw new Error('Credenciales demo iguales.');
const settings = config();
if (new URL(settings.DATABASE_URL).pathname !== '/carsmotion_demo') throw new Error('Base no autorizada para sembrado.');
const db = database(settings.DATABASE_URL);
try {
  await migrate(db);
  await seedPortableCatalog(db, '/app', settings.STORAGE_DIR);
  const ownerId = await bootstrap(db, { name: 'Propietario de la demo', email: 'owner@demo.example', password: ownerPassword });
  const hash = await hashPassword(evaluatorPassword);
  await transaction(db, async client => {
    const id = randomUUID();
    await client.query('INSERT INTO administrators (id,name,email,password_hash,role_id) VALUES ($1,$2,$3,$4,$5)',
      [id,'Evaluador de la demo','evaluador@demo.example',hash,'admin']);
    // No account/role administration for evaluator; commercial contacts remain disabled.
    await client.query("DELETE FROM role_permissions WHERE role_id='admin' AND permission_id='contact:write'");
    await audit(client,ownerId,'demo.evaluator.create',id);
  });
  console.log('Inventario de ejemplo y accesos demo preparados.');
} finally { await db.end(); }
