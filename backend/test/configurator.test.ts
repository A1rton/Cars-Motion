import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { bootstrap } from '../src/auth.js';
import { calculateQuote, parseConfigurator, publicDefinition } from '../src/configurator-model.js';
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
    await db.query("INSERT INTO vehicles (id,internal_code,model_id,version_id,\`condition\`,year,branch_id,publication,specifications,price,currency) VALUES ('unit','TEST','model','version','new',2023,'branch','published','{}',10000.13,'USD')");
    const publicUrl = '/api/public/vehicles/unit/configurator';
    const adminUrl = '/api/admin/vehicles/unit/configurator';
    const quote = (selected: string[], extra: Record<string,unknown> = {}) => app.inject({method:'POST',url:publicUrl+'/quote',
      headers:{origin:config.APP_ORIGIN},payload:{revision:1,selected,...extra}});
    const entry = (id: string, standard: boolean, price: number) => ({id,label:id,description:'Opción de ensayo',standard,price,sources:['manual']});
    const definition = {model:'Modelo de ensayo',version:'Prueba',year:2023,market:'Argentina',currency:'USD',estimated:true,basePrice:10000.13,
      sources:[{id:'manual',title:'Fuente de prueba',url:'https://example.test/manual',market:'Argentina',consulted:'2026-12-01'}],
      visuals:{}, stages:[
        {id:'paint',kind:'interior',title:'Color',mode:'single',options:[entry('base',true,0),entry('special',false,200.75)]},
        {id:'parts',kind:'equipment',title:'Equipo',mode:'multiple',options:[entry('standard',true,0),{...entry('sound',false,100.12),facts:['Parlantes de prueba']},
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
    assert.deepEqual((await app.inject({url:adminUrl,headers})).json(),{revision:0,enabled:false,visibility:'Sin publicar',privateVehicle:false,definition:null});
    assert.equal((await put({...body,definition:{...definition,year:2022}})).statusCode,400);
    const photo = {src:'media/missing.webp',alt:'Vista',sourceId:'manual',rights:'Material de prueba'};
    assert.equal((await put({...body,definition:{...definition,visuals:{exterior:[photo]}}})).statusCode,400);
    await db.query("INSERT INTO photos (id,vehicle_id,storage_key,alt,cover,width,height) VALUES (UUID(),'unit',UUID(),'Portada',true,1200,800)");
    const results = await Promise.all([put(body),put(body)]);
    assert.deepEqual(results.map(r => r.statusCode).sort(),[200,409],results.map(r=>r.body).join('\n'));
    assert.equal((await app.inject(publicUrl)).json().revision,1);
    assert.equal(await advertised(),'#autos/ficha/unit/configurar');
    const vehicle = {price:10000.13,currency:'USD',condition:'new',identity:{brand:'Porsche',model:'Modelo de ensayo',version:'Prueba'},year:2023};
    for (const [publication,revision] of [['archived',1],['published',2]]) {
      const response = await app.inject({method:'PUT',url:'/api/admin/vehicles/unit',headers,payload:{...vehicle,publication,revision}});
      assert.equal(response.statusCode,200,response.body);
    }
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
      assert.match(wa.searchParams.get('text')!, /Parlantes de prueba/);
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
    const originalCurrency = (await app.inject({url:adminUrl,headers})).json().definition;
    await db.query("UPDATE vehicles SET currency='ARS',revision=revision+1 WHERE id='unit'");
    const {rows:[commercial]}=await db.query("SELECT revision FROM vehicles WHERE id='unit'");
    const pendingReview={...originalCurrency,pricingReview:{currency:'ARS',vehicleRevision:commercial.revision,amounts:{}}};
    const missing=await put({revision:1,enabled:true,vehicleRevision:commercial.revision,definition:pendingReview});
    assert.equal(missing.statusCode,400);
    assert.match(missing.json().error,/adicional/);
    assert.equal((await quote(['base','standard'])).statusCode,404);
    assert.equal((await app.inject({url:adminUrl,headers})).json().definition.currency,'USD');
    await db.query("UPDATE vehicles SET currency='USD',revision=revision+1 WHERE id='unit'");
    assert.equal((await put({...body,revision:1,enabled:false})).statusCode,200);
    assert.equal((await quote(['base','standard'])).statusCode,404);
    assert.equal(await advertised(),null);
  } finally {
    await app.close();
    await context.close();
  }
});

test('un precio pendiente se guarda en privado y nunca equivale a cero al publicar o cotizar', () => {
  const item = {id:'audio',label:'Audio',description:'',standard:false,price:null,sources:['ficha']};
  const raw = {model:'Modelo',version:'Versión',year:2023,market:'Argentina',currency:'ARS',basePrice:100,estimated:false,
    sources:[{id:'ficha',title:'Ficha de ensayo',market:'Argentina',consulted:'2026-12-09'}],
    visuals:{},stages:[{id:'extras',title:'Equipo',kind:'equipment',mode:'multiple',options:[item,
      {...item,id:'kit',label:'Paquete',price:20,includes:['audio']},{...item,id:'free',label:'Gratuita',price:0}]}]};
  const draft = parseConfigurator(raw,true);
  assert.equal(draft.stages[0].options[0].price,null);
  assert.throws(() => parseConfigurator(raw),/Completá el precio de Audio/);
  assert.throws(() => calculateQuote(draft,['kit']),/Precio pendiente/);
  assert.equal(calculateQuote(draft,['free']).total,100);
  draft.stages[0].options[0].available = false;
  assert.deepEqual(publicDefinition(parseConfigurator(draft)).stages[0].options.map(o=>o.id),['free']);
});

test('paquetes anidados, derechos, encuadre y compatibilidad de la configuración de serie', () => {
  const entry = (id: string, price: number, includes: string[] = []) => ({
    id, label:id, description:'Ensayo', standard:false, price, includes, sources:['ficha'],
  });
  const raw = {model:'Modelo',version:'Versión',year:2023,market:'Argentina',currency:'USD',basePrice:10.35,estimated:true,
    sources:[{id:'ficha',title:'Ficha de ensayo',url:'https://example.test/ficha',market:'Argentina',consulted:'2026-12-09'}],
    visuals:{},stages:[{id:'extras',title:'Equipo',kind:'equipment',mode:'multiple',options:[
      entry('completo',2.12,['audio']),entry('audio',0.25,['parlante']),entry('parlante',0.15)]}]};
  const def = parseConfigurator(raw);
  const bundled = calculateQuote(def,['parlante','completo']);
  assert.equal(bundled.total,12.47);
  assert.equal(bundled.lines.length,3);
  assert.equal(bundled.lines.find(l => l.optionId === 'parlante')!.price,0);
  assert.equal(calculateQuote(def,['parlante']).total,10.5);
  const view = {src:'media/test/example.webp',alt:'Vista de prueba',match:['audio'],rights:'Autorización de prueba',sourceId:'ficha',focus:{x:10,y:90,scale:2}};
  assert.ok(parseConfigurator({...raw,visuals:{interior:[view]}}));
  for (const bad of [{rights:''},{sourceId:'missing'},{match:['desconocida']},{focus:{x:150,y:90,scale:2}}]) {
    assert.throws(() => parseConfigurator({...raw,visuals:{interior:[{...view,...bad}]}}));
  }
  raw.stages[0].options[2].includes = ['completo'];
  assert.throws(() => parseConfigurator(raw),/circular/);
  raw.stages[0].options[2].includes = [];
  const std = {...entry('serie',0),standard:true,requires:['audio']};
  assert.throws(() => parseConfigurator({...raw,stages:[{...raw.stages[0],options:[std,...raw.stages[0].options]}]}),/incompatible/);
});
