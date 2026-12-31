import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { calculateQuote, parseConfigurator, publicDefinition } from '../src/configurator-model.js';
import { changeSelection, standardSelection, previewQuote } from '../../src/configurator-selection.js';
import { migrate } from '../src/db.js';
import { fixture, login } from './helpers.js';

import { portableSeed, repo } from './portable-fixture.js';
const source = join(repo, 'shared', 'configurators');
const original = 'mercedes-a200-progressive';

test('demo portable: plantillas del inventario, precios, control de revisión y contacto', async () => {
  const context = await fixture();
  const { db, config } = context;
  // Saving a published profile verifies its images against the downloadable site.
  config.PUBLIC_DIST = resolve(process.env.CM_PUBLIC_DIST || join(repo, 'dist'));
  const app = await buildApp(db, config);
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db, repo, config.STORAGE_DIR);
    await install();
    const ids = (await readdir(source)).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5));
    assert.ok(ids.includes(original) && ids.includes('porsche-911'));
    const password = randomBytes(24).toString('hex');
    await bootstrap(db, {name:'Editor',email:'portable@example.test',password});
    const headers = await login(app, 'portable@example.test', password);
    await db.query('UPDATE contact_settings SET whatsapp=$1', ['+5491111111111']);
    const vehicles = (await app.inject('/api/public/vehicles')).json().items;
    assert.equal(vehicles.length,11);
    assert.ok(vehicles.every((v: {configuratorUrl:string|null}) => v.configuratorUrl === null));
    for (const [search, expected] of [
      ['RS3',['audi-rs3']], ['RS 3',['audi-rs3']], ['Audi RS-3',['audi-rs3']],
      ['A200',['mercedes-a200','mercedes-a200-progressive']], ['A 200',['mercedes-a200','mercedes-a200-progressive']],
      ['LS300h',['lexus-ls300h']], ['BMW',['bmw-serie-1','bmw-x2']], ['inexistente',[]],
    ] as const) {
      const results = (await app.inject('/api/public/vehicles?view=catalog&search='+encodeURIComponent(search))).json();
      assert.deepEqual(results.items.map((v:{id:string})=>v.id).sort(),expected,search);
    }
    for (const id of ids) {
      const template = parseConfigurator(JSON.parse(await readFile(join(source, id+'.json'), 'utf8')));
      const definition = {...template,stages:[],sources:[],visuals:{}};
      const path = '/api/public/vehicles/' + id;
      const vehicle = (await app.inject(path)).json();
      assert.equal(vehicle.condition, 'new');
      assert.equal(vehicle.configuratorUrl, null);
      assert.equal(vehicle.price, definition.basePrice);
      const url = path + '/configurator';
      assert.deepEqual((await app.inject(url)).json(), {revision:1,definition:publicDefinition(definition)});
      const admin = '/api/admin/vehicles/' + id + '/configurator';
      const legacy = JSON.stringify(template);
      await db.query('UPDATE vehicle_configurators SET definition=$1 WHERE vehicle_id=$2',[legacy,id]);
      assert.deepEqual((await app.inject({url:admin,headers})).json().definition.stages,[],id);
      assert.deepEqual((await app.inject(url)).json().definition.stages,[],id);
      assert.equal((await db.query('SELECT definition FROM vehicle_configurators WHERE vehicle_id=$1',[id])).rows[0].definition,legacy);
      const selected = standardSelection(definition);
      const result = await app.inject({method:'POST',url:url+'/quote',headers:{origin:config.APP_ORIGIN},payload:{revision:1,selected}});
      assert.equal(result.statusCode, 200, result.body);
      const {whatsappUrl, revision, ...quote} = result.json();
      assert.equal(revision, 1);
      assert.deepEqual(quote, previewQuote(definition, selected));
      const contact = new URL(whatsappUrl);
      assert.equal(contact.pathname, '/5491111111111');
      const message = contact.searchParams.get('text')!;
      for (const label of [definition.model, definition.version, String(definition.year),
        definition.basePrice.toLocaleString('es-AR'), ...quote.lines.map((line: {label:string}) => line.label)]) {
        assert.ok(message.includes(label), id + ' · ' + label);
      }
    }

    const url = '/api/admin/vehicles/porsche-911/configurator';
    const publicUrl = url.replace('/admin/', '/public/');
    const { definition } = (await app.inject({url, headers})).json();
    const catalogPrice = definition.basePrice;
    definition.basePrice = 200001;
    const save = async (revision: number, enabled: boolean) => {
      const update = await app.inject({method:'PUT', url, headers, payload:{revision, enabled, definition}});
      assert.equal(update.statusCode, 200, update.body);
    };
    await save(1, true);
    await install();
    assert.equal((await app.inject(publicUrl)).json().definition.basePrice, catalogPrice);
    definition.basePrice = catalogPrice;
    await save(2, false);
    await db.query('DELETE FROM vehicles WHERE id=$1', [original]);
    await install();
    assert.equal((await app.inject(publicUrl)).statusCode, 404);
    assert.deepEqual((await app.inject({url, headers})).json(), {revision:3, enabled:false, visibility:'Sin publicar',privateVehicle:false, definition});
    assert.equal((await app.inject('/api/public/vehicles/' + original)).statusCode, 404);
  } finally {
    await app.close();
    await context.close();
  }
});

test('actualización de la demo: protege bajas, cambios comerciales, usados y definiciones previas', async () => {
  const context = await fixture();
  const { db, config } = context;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db, repo, config.STORAGE_DIR);
    await install();
    const marker = 'configurator-v1-porsche-911';
    const id = 'porsche-911';
    const forgetUpgrade = () => db.query('DELETE FROM portable_seeds WHERE id=$1', [marker]);
    const remove = () => db.query('DELETE FROM vehicle_configurators WHERE vehicle_id=$1', [id]);
    const configFor = async () => (await db.query('SELECT enabled,revision FROM vehicle_configurators WHERE vehicle_id=$1', [id])).rows;
    await forgetUpgrade();
    await db.query('UPDATE vehicle_configurators SET enabled=false,revision=7 WHERE vehicle_id=$1', [id]);
    await install();
    assert.deepEqual(await configFor(), [{enabled:false,revision:7}]);
    await remove();
    await install();
    assert.deepEqual(await configFor(), []);
    for (const [field, change, restore] of [['condition','used','new'], ['revision',2,1],
      ['price',10,178500], ['year',2021,2022], ['publication','draft','published']]) {
      await forgetUpgrade();
      const set = (value:string|number) => db.query('UPDATE vehicles SET `' + field + '`=$1 WHERE id=$2', [value,id]);
      await set(change);
      await install();
      assert.deepEqual(await configFor(), [], String(field));
      await set(restore);
    }
    await forgetUpgrade();
    await Promise.all([install(), install()]);
    assert.deepEqual(await configFor(), [{enabled:true,revision:1}]);
    await forgetUpgrade();
    await db.query('DELETE FROM vehicles WHERE id=$1', [id]);
    await install();
    assert.equal((await db.query('SELECT 1 FROM vehicles WHERE id=$1', [id])).rowCount, 0);
  } finally {
    await context.close();
  }
});

test('plantillas portables: cada opción disponible se puede elegir y cotizar en ambos motores', async () => {
  for (const file of (await readdir(source)).filter(name => name.endsWith('.json'))) {
    const definition = parseConfigurator(JSON.parse(await readFile(join(source, file), 'utf8')));
    const initial = standardSelection(definition);
    const select = (selected: string[], id: string): string[] => {
      if (previewQuote(definition, selected).lines.some((line: {optionId:string}) => line.optionId === id)) return selected;
      const stage = definition.stages.find(group => group.options.some(option => option.id === id))!;
      const option = stage.options.find(item => item.id === id)!;
      const ready = option.requires.reduce(select, selected);
      return changeSelection(definition, ready, stage, option);
    };
    for (const option of definition.stages.flatMap(stage => stage.options)) {
      if (!option.available) continue;
      const selected = select(initial, option.id);
      const quote = calculateQuote(definition, selected);
      const context = file + ' · ' + option.id;
      assert.ok(quote.lines.some(line => line.optionId === option.id), context);
      assert.deepEqual(quote, previewQuote(definition, selected), context);
    }
  }
});


test('911 GT3 Touring: respeta las fichas y fotos de descargas anteriores', async () => {
  const context = await fixture();
  const {db, config} = context;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db,repo,config.STORAGE_DIR);
    await install();
    const id = 'porsche-911';
    const status = async () => (await db.query(`SELECT v.revision, v.color, ver.name, c.revision AS template,
      c.definition, p.storage_key FROM vehicles v JOIN versions ver ON ver.id=v.version_id
      JOIN photos p ON p.vehicle_id=v.id JOIN vehicle_configurators c ON c.vehicle_id=v.id WHERE v.id=$1`,[id])).rows[0];
    const first = await status();
    const photo = (key:string) => join(config.STORAGE_DIR, key+'.webp');
    const hero = await readFile(join(repo,'dist/media/catalog/studio/porsche-911-gt3-touring-frontal-1600.webp'));
    assert.equal(first.name,'GT3 Touring');
    assert.ok(hero.equals(await readFile(photo(first.storage_key))));
    // Simulate the version of the example in an older download.
    const old = 'old-911-test';
    await db.query('INSERT INTO versions (id,model_id,name) SELECT $1,model_id,$2 FROM vehicles WHERE id=$3',[old,'Carrera',id]);
    await db.query("UPDATE vehicles SET version_id=$1,color='Plateado' WHERE id=$2",[old,id]);
    await db.query("UPDATE photos SET alt='911, imagen de referencia' WHERE vehicle_id=$1",[id]);
    await db.query('UPDATE vehicle_configurators SET version_id=$1,definition=$2,revision=3 WHERE vehicle_id=$3',
      [old,JSON.stringify({version:'Carrera'}),id]);
    const rerun = async () => {
      await db.query("DELETE FROM portable_seeds WHERE id='demo-911-gt3-touring-v1'");
      await install();
    };
    const previous = await readFile(join(repo,'dist/media/catalog/studio/porsche-911-1600.webp'));
    await writeFile(photo(first.storage_key),previous);
    await rerun();
    assert.equal((await status()).template,3);
    await db.query('UPDATE vehicle_configurators SET revision=1 WHERE vehicle_id=$1',[id]);
    await writeFile(photo(first.storage_key),'foto personalizada');
    await rerun();
    assert.equal((await status()).name,'Carrera');
    await writeFile(photo(first.storage_key),previous);
    await rerun();
    const after = await status();
    assert.equal(after.name,'Carrera');
    assert.equal(after.color,'Plateado');
    assert.equal(after.revision,1);
    assert.equal(after.template,1);
    assert.equal(JSON.parse(after.definition).version,'Carrera');
    assert.equal(after.storage_key,first.storage_key);
    assert.ok(previous.equals(await readFile(photo(after.storage_key))));
    await install();
    assert.deepEqual(await status(),after);
  } finally {
    await context.close();
  }
});


test('GT3 Touring: una actualización no sobrescribe los opcionales guardados', async () => {
  const context = await fixture();
  const {db,config} = context;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db,repo,config.STORAGE_DIR);
    await install();
    const id = 'porsche-911';
    const read = async () => (await db.query('SELECT revision,definition FROM vehicle_configurators WHERE vehicle_id=$1',[id])).rows[0];
    const old = parseConfigurator(JSON.parse(await readFile(join(source,id+'.json'),'utf8')));
    delete old.visuals.profile; // This release predates persisted calibration.
    old.sources = old.sources.filter(s => !['gt3-36','basel'].includes(s.id));
    old.stages = old.stages.filter(s => !['exterior','acabados'].includes(s.id));
    for (const stage of old.stages) {
      stage.options = stage.options.filter(o => !['gt3-neodyme','bose','park-assist'].includes(o.id));
      if (stage.id === 'equipo') stage.options[0].description = 'Alerón trasero retráctil, marcos laterales y salidas de escape en plata.';
    }
    for (const edited of [true,false]) {
      await db.query("DELETE FROM portable_seeds WHERE id='demo-911-gt3-options-v1'");
      const definition = JSON.stringify(edited ? {...old,basePrice:199000} : old);
      await db.query('UPDATE vehicle_configurators SET definition=$1,revision=2 WHERE vehicle_id=$2',[definition,id]);
      await install();
      const after = await read();
      assert.equal(after.revision,2);
      assert.equal(after.definition,definition);
      await install();
      assert.deepEqual(await read(),after);
    }
  } finally {
    await context.close();
  }
});

test('migración de perfiles fotográficos sin pérdida de cambios ni restauración de bajas', async () => {
  const context = await fixture();
  const { db, config } = context;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db, repo, config.STORAGE_DIR);
    await install();
    const ids = [original,'porsche-911','audi-rs3','ds-4','bmw-serie-1'];
    const current = async (id:string) => (await db.query('SELECT revision,definition,enabled FROM vehicle_configurators WHERE vehicle_id=$1',[id])).rows[0];
    const previous = new Map();
    for (const id of ids) {
      const definition = JSON.stringify(parseConfigurator(JSON.parse(await readFile(join(source,id+'.json'),'utf8'))));
      previous.set(id,parseConfigurator(JSON.parse(definition)));
      const old = JSON.parse(definition);
      delete old.visuals.profile;
      if (id === 'audi-rs3') old.basePrice += 100;
      await db.query('UPDATE vehicle_configurators SET definition=$1, enabled=$2 WHERE vehicle_id=$3',[JSON.stringify(old),id !== 'ds-4',id]);
    }
    await db.query("DELETE FROM vehicles WHERE id='bmw-serie-1'");
    const rerun = async () => {
      await db.query("DELETE FROM schema_migrations WHERE name='004_demo_profiles.sql'");
      await migrate(db);
      await install();
    };
    await rerun();
    await rerun();
    for (const id of [original,'porsche-911']) {
      const row = await current(id);
      assert.equal(row.revision,2,id);
      assert.deepEqual(parseConfigurator(JSON.parse(row.definition)),previous.get(id),id);
    }
    const edited = await current('audi-rs3');
    assert.equal(edited.revision,1);
    assert.equal(JSON.parse(edited.definition).basePrice,previous.get('audi-rs3').basePrice+100);
    assert.equal((await current('ds-4')).enabled,false);
    assert.equal(await current('bmw-serie-1'),undefined);
  } finally {
    await context.close();
  }
});

test('la migración comercial conserva una copia de la revisión previa incluso si se repite', async () => {
  const ctx = await fixture();
  const {db,config} = ctx;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    await seed(db,repo,config.STORAGE_DIR);
    const snapshot = async () => {
      await db.query("DELETE FROM schema_migrations WHERE name='005_commercial_archive.sql'");
      await migrate(db);
    };
    const {rows:[before]} = await db.query('SELECT revision,enabled,definition FROM vehicle_configurators WHERE vehicle_id=$1',[original]);
    await snapshot();
    await db.query('UPDATE vehicle_configurators SET revision=revision+1,enabled=0 WHERE vehicle_id=$1',[original]);
    await snapshot();
    const {rows:[backup]} = await db.query('SELECT revision,enabled,definition FROM configurator_archive WHERE vehicle_id=$1',[original]);
    assert.deepEqual(backup,before);
    const {rows:[live]} = await db.query('SELECT revision,enabled FROM vehicle_configurators WHERE vehicle_id=$1',[original]);
    assert.equal(live.revision,before.revision+1);
    assert.equal(!!live.enabled,false);
  } finally { await ctx.close(); }
});

test('actualización única del GT3 de ejemplo, sin reemplazar fotos ni opciones propias', async () => {
  const ctx = await fixture();
  const {db,config} = ctx;
  try {
    const seed = await portableSeed(config.STORAGE_DIR);
    const install = () => seed(db,repo,config.STORAGE_DIR);
    await install();
    const id = 'porsche-911';
    const photos = async () => (await db.query('SELECT storage_key FROM photos WHERE vehicle_id=$1 ORDER BY cover DESC',[id])).rows;
    const configRow = async () => (await db.query('SELECT definition,revision FROM vehicle_configurators WHERE vehicle_id=$1',[id])).rows[0];
    const simulateUpgrade = async () => {
      await db.query("DELETE FROM portable_seeds WHERE id='commercial-cover-and-empty-examples-v1'");
      await install();
    };
    const old = (await photos())[0].storage_key;
    const path = join(config.STORAGE_DIR,old+'.webp');
    const demo = JSON.stringify(parseConfigurator(JSON.parse(await readFile(join(source,id+'.json'),'utf8'))));
    await db.query("UPDATE photos SET alt='Porsche 911 GT3 Touring, vista lateral.' WHERE vehicle_id=$1",[id]);
    const own = JSON.stringify({...JSON.parse(demo),market:'Local'});
    await db.query('UPDATE vehicle_configurators SET definition=$1 WHERE vehicle_id=$2',[own,id]);
    await simulateUpgrade();
    assert.equal((await configRow()).definition,own);
    assert.equal((await photos())[0].storage_key,old);

    const lateral = await readFile(join(repo,'dist/media/hero/porsche-911.webp'));
    await writeFile(path,lateral);
    await db.query('UPDATE vehicle_configurators SET definition=$1 WHERE vehicle_id=$2',[demo,id]);
    await simulateUpgrade();
    const upgraded=await photos();
    assert.equal(upgraded.length,2);
    assert.equal(upgraded[1].storage_key,old);
    assert.ok(lateral.equals(await readFile(path)));
    const current=await configRow();
    assert.deepEqual(JSON.parse(current.definition).stages,[]);
    assert.equal((await db.query('SELECT definition FROM configurator_archive WHERE vehicle_id=$1',[id])).rows[0].definition,demo);
    await install();
    assert.deepEqual(await photos(),upgraded);
    assert.deepEqual(await configRow(),current);
  } finally { await ctx.close(); }
});
