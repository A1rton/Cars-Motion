import assert from 'node:assert/strict';
const password = process.env.DEMO_ADMIN_PASSWORD;
assert.ok(password);
const origin = 'https://portfolio.example';
const base = 'http://127.0.0.1:18081';
let cookie = '', csrf = '';
async function req(path, status = 200, method = 'GET', data, auth = false, customOrigin = origin) {
  const headers = { origin: customOrigin };
  if (data !== undefined) headers['content-type'] = 'application/json';
  if (auth) { headers.cookie = cookie; headers['x-csrf-token'] = csrf; }
  const r = await fetch(base + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
  assert.equal(r.status, status, method + ' ' + path + ' -> ' + r.status);
  return r;
}
assert.match(await (await req('/')).text(), /carsmotion-inventory.*connected/);
const panel = await (await req('/admin/')).text();
assert.match(panel, /\/admin\/assets\//);
const assets = [...panel.matchAll(/(?:src|href)="(\/admin\/assets\/[^"]+)"/g)];
assert.ok(assets.length);
for (const [,url] of assets) await req(url);
const { items } = await (await req('/api/public/vehicles?limit=100')).json();
assert.ok(items.length >= 10);
for (const id of ['porsche-911','mercedes-a200','mercedes-a200-progressive']) {
  const path = '/api/public/vehicles/' + id;
  const v = await (await req(path)).json();
  assert.equal(v.configuratorUrl, null, id);
  if(v.images[0]) await req(v.images[0].src);
  const def = await (await req(path + '/configurator')).json();
  assert.deepEqual(def.definition.stages, []);
  assert.equal(def.definition.basePrice, v.price);
  const selected = def.definition.stages.flatMap(s => s.options.filter(o => o.standard && o.available !== false).map(o => o.id));
  const quote = await (await req(path + '/configurator/quote',200,'POST',{revision:def.revision,selected})).json();
  assert.equal(quote.total, def.definition.basePrice);
  assert.equal(quote.whatsappUrl,null);
}
await req('/api/admin/vehicles',401);
await req('/api/auth/login',403,'POST',{email:'evaluador@demo.example',password},false,'https://unrelated.example');
const login = await req('/api/auth/login',200,'POST',{email:'evaluador@demo.example',password});
const issued = login.headers.getSetCookie();
assert.equal(issued.length,2);
assert.ok(issued.every(c => /; Secure/i.test(c)));
cookie = issued.map(c => c.split(';')[0]).join('; ');
csrf = issued.find(c => c.startsWith('cm_csrf=')).split(';')[0].slice('cm_csrf='.length);
const session = await (await req('/api/admin/session',200,'GET',undefined,true)).json();
assert.equal(session.role_id,'admin');
await req('/api/admin/users',403,'GET',undefined,true);
await req('/api/admin/contact',403,'GET',undefined,true);
const cfg = '/api/admin/vehicles/porsche-911/configurator';
const current = await (await req(cfg,200,'GET',undefined,true)).json();
assert.ok(current.enabled);
const next = await (await req(cfg,200,'PUT',{revision:current.revision,enabled:false,definition:current.definition},true)).json();
await req('/api/public/vehicles/porsche-911/configurator',404);
await req(cfg,200,'PUT',{revision:next.revision,enabled:true,definition:current.definition},true);
await req('/api/public/vehicles/porsche-911/configurator');
await req('/api/admin/logout',200,'POST',undefined,true);
await req('/api/admin/session',401,'GET',undefined,true);
console.log('OK: sitio, panel, catálogo, imágenes, cotización, HTTPS/cookies, aislamiento de permisos y publicación.');
