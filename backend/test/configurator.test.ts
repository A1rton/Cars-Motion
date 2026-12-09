import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { bootstrap } from '../src/auth.js';
import { buildApp } from '../src/app.js';
import { fixture, login } from './helpers.js';

test('configurador publicado, revisión, precio efectivo, restricciones y contacto',async () => {
  const context = await fixture();
  const {db,config} = context;
  const app = await buildApp(db,config);
  try {
    const password = randomBytes(24).toString('hex');
    await bootstrap(db,{name:'Editor',email:'config@example.test',password});
    const headers = await login(app,'config@example.test',password);
    await db.query("INSERT INTO models (id,brand_id,name) VALUES ('model','porsche','Modelo de ensayo')");
    await db.query("INSERT INTO versions (id,model_id,name) VALUES ('version','model','Prueba')");
    await db.query("INSERT INTO branches (id,name,whatsapp) VALUES ('branch','Local de prueba','+5491111111111')");
    await db.query("INSERT INTO vehicles (id,internal_code,model_id,version_id,\`condition\`,year,branch_id,publication,specifications) VALUES ('unit','TEST','model','version','new',2023,'branch','published','{}')");
    const publicUrl = '/api/public/vehicles/unit/configurator';
    const adminUrl = '/api/admin/vehicles/unit/configurator';
    const quote = (selected: string[], extra: Record<string,unknown> = {}) => app.inject({method:'POST',url:publicUrl+'/quote',
      headers:{origin:config.APP_ORIGIN},payload:{revision:1,selected,...extra}});
    const entry = (id: string, standard: boolean, price: number) => ({id,label:id,description:'Opción de ensayo',standard,price,sources:['manual']});
    const definition = {model:'Modelo de ensayo',version:'Prueba',year:2023,market:'Argentina',currency:'USD',estimated:true,basePrice:10000.13,
      sources:[{id:'manual',title:'Fuente de prueba',url:'https://example.test/manual',market:'Argentina',consulted:'2026-12-01'}],
      visuals:{}, stages:[
        {id:'paint',kind:'colors',title:'Color',mode:'single',options:[entry('base',true,0),entry('special',false,200.75)]},
        {id:'parts',kind:'equipment',title:'Equipo',mode:'multiple',options:[entry('standard',true,0),entry('sound',false,100.12),
          {...entry('unavailable',false,50),available:false}]},
        {id:'kits',kind:'packages',title:'Paquetes',mode:'multiple',options:[{...entry('kit',false,400.42),includes:['sound'],requires:['special']},
          {...entry('other',false,90),excludes:['kit']}]},
      ]};
    const body = {revision:0,enabled:true,definition};
    const put = (payload: object) => app.inject({method:'PUT',url:adminUrl,headers,payload});
    const advertised = async () => (await app.inject('/api/public/vehicles/unit')).json().configuratorUrl;
    assert.equal((await app.inject(publicUrl)).statusCode,404);
    assert.equal(await advertised(),null);
    assert.equal((await app.inject({url:adminUrl})).statusCode,401);
    assert.deepEqual((await app.inject({url:adminUrl,headers})).json(),{revision:0,enabled:false,definition:null});
    assert.equal((await put({...body,definition:{...definition,year:2022}})).statusCode,400);
    const photo = {src:'media/missing.webp',alt:'Vista',sourceId:'manual',rights:'Material de prueba'};
    assert.equal((await put({...body,definition:{...definition,visuals:{exterior:[photo]}}})).statusCode,400);
    const results = await Promise.all([put(body),put(body)]);
    assert.deepEqual(results.map(r => r.statusCode).sort(),[200,409],results.map(r=>r.body).join('\n'));
    assert.equal((await app.inject(publicUrl)).json().revision,1);
    assert.equal(await advertised(),'#autos/ficha/unit/configurar');
    const base = await quote(['base','standard']);
    assert.equal(base.statusCode,200,base.body);
    assert.equal(base.json().total,10000.13);
    assert.equal((await quote(['base','standard'],{total:0})).statusCode,400);
    assert.equal((await quote(['base','standard'],{revision:2})).statusCode,409);
    for (const incompatible of [['base','special','standard'],['base','kit','standard'],['special','kit','other','standard'],
      ['base'],['standard','unknown'],['base','standard','unavailable']]) {
      assert.equal((await quote(incompatible)).statusCode,400,incompatible.join(', '));
    }
    for (const selected of [['special','standard','kit'],['special','standard','kit','sound']]) {
      const res = await quote(selected);
      assert.equal(res.statusCode,200,res.body);
      const q = res.json();
      assert.equal(q.total,10601.3);
      assert.equal(q.extras,601.17);
      assert.equal(q.lines.filter((l: {optionId:string}) => l.optionId === 'sound').length,1);
      assert.deepEqual(q.lines.find((l: {optionId:string}) => l.optionId === 'sound'),{stageId:'parts',optionId:'sound',label:'sound',price:0,included:true});
      const wa = new URL(q.whatsappUrl);
      assert.equal(wa.pathname,'/5491111111111');
      assert.match(wa.searchParams.get('text')!, /Total estimado de demostración/);
      assert.match(wa.searchParams.get('text')!, /sound/);
    }
    const withoutKit = await quote(['special','standard','sound']);
    assert.equal(withoutKit.json().total,10301);
    await db.query('UPDATE contact_settings SET whatsapp=$1',['+5492222222222']);
    await db.query('UPDATE branches SET active=false');
    assert.match((await quote(['base','standard'])).json().whatsappUrl,/wa.me\/5492222222222/);
    await db.query('UPDATE contact_settings SET whatsapp=NULL');
    assert.equal((await quote(['base','standard'])).json().whatsappUrl,null);
    await db.query("UPDATE vehicles SET year=2024 WHERE id='unit'");
    assert.equal((await app.inject(publicUrl)).statusCode,404);
    assert.equal(await advertised(),null);
    await db.query("UPDATE vehicles SET year=2023,\`condition\`='used' WHERE id='unit'");
    assert.equal((await app.inject(publicUrl)).statusCode,404);
    assert.equal((await put({...body,revision:1})).statusCode,404);
    await db.query("UPDATE vehicles SET \`condition\`='new',publication='draft' WHERE id='unit'");
    assert.equal((await app.inject(publicUrl)).statusCode,404);
    await db.query("UPDATE vehicles SET publication='published' WHERE id='unit'");
    assert.equal((await put({...body,revision:1,enabled:false})).statusCode,200);
    assert.equal((await quote(['base','standard'])).statusCode,404);
    assert.equal(await advertised(),null);
  } finally {
    await app.close();
    await context.close();
  }
});
