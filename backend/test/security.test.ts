import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture, login } from './helpers.js';

test('permisos de inventario, expiración, cookies seguras y valores desconocidos', async () => {
  const context = await fixture();
  const app = await buildApp(context.db, context.config);
  const password = randomBytes(24).toString('hex');
  try {
    await bootstrap(context.db, {name:'Responsable',email:'owner@example.test',password});
    const owner = await login(app,'owner@example.test',password);
    let result = await app.inject({method:'POST',url:'/api/admin/users',headers:owner,payload:{name:'Empleado',email:'seller@example.test',password,role_id:'seller'}});
    assert.equal(result.statusCode,200,result.body);
    // Emulate the employee's completed first-login password change for this permissions fixture.
    await context.db.query('UPDATE administrators SET must_change_password=false WHERE email=$1',['seller@example.test']);
    const seller = await login(app,'seller@example.test',password);
    assert.equal((await app.inject({url:'/api/admin/dashboard',headers:seller})).statusCode,200);
    for (const endpoint of ['users','roles','audit','contact']) {
      assert.equal((await app.inject({url:'/api/admin/' + endpoint,headers:seller})).statusCode,403);
    }
    const model = {id:'new-model',name:'Modelo verificado',brand_id:'ford'};
    assert.equal((await app.inject({method:'POST',url:'/api/admin/models',headers:seller,payload:model})).statusCode,403);
    assert.equal((await app.inject({method:'POST',url:'/api/admin/models',headers:owner,payload:model})).statusCode,200);
    const vehicle = {id:'new-unit',internal_code:'TEST-NEW',model_id:'new-model',condition:'new'};
    assert.equal((await app.inject({method:'POST',url:'/api/admin/vehicles',headers:seller,payload:vehicle})).statusCode,403);
    assert.equal((await app.inject({method:'POST',url:'/api/admin/vehicles',headers:owner,payload:{...vehicle,price:.00009,currency:'ARS'}})).statusCode,400);
    result = await app.inject({method:'POST',url:'/api/admin/vehicles',headers:owner,payload:vehicle});
    assert.equal(result.statusCode,200,result.body);
    const row = (await app.inject({url:'/api/admin/vehicles/new-unit',headers:seller})).json();
    assert.equal(row.price,null);
    assert.equal(row.mileage,null);
    assert.equal(row.immediate,null);
    assert.equal(row.specifications.power,null);
    await context.db.query("UPDATE sessions SET last_seen_at=now()-interval '31 minutes' WHERE administrator_id=(SELECT id FROM administrators WHERE email=$1)",['seller@example.test']);
    assert.equal((await app.inject({url:'/api/admin/vehicles',headers:seller})).statusCode,401);
    const production = await buildApp(context.db,{...context.config,NODE_ENV:'production',APP_ORIGIN:'https://admin.example.test'});
    try {
      const response = await production.inject({method:'POST',url:'/api/auth/login',headers:{origin:'https://admin.example.test'},payload:{email:'owner@example.test',password}});
      assert.equal(response.statusCode,200);
      const session = response.cookies.find(cookie => cookie.name === 'cm_session')!;
      assert.equal(session.secure,true);
      assert.equal(session.httpOnly,true);
      assert.equal(session.sameSite,'Strict');
      assert.equal(response.headers['strict-transport-security'],'max-age=31536000');
    } finally { await production.close(); }
  } finally { await app.close(); await context.close(); }
});
