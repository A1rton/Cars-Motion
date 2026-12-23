import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { fixture } from './helpers.js';

test('catálogo paginado filtra en servidor sin exponer borradores ni datos privados', async () => {
  const context = await fixture();
  const app = await buildApp(context.db, context.config);
  try {
    const db = context.db;
    await db.query("INSERT INTO brands (id,name) VALUES ('b','Prueba')");
    await db.query("INSERT INTO models (id,brand_id,name) VALUES ('m','b','Coupé'),('n','b','Sedán')");
    await db.query("INSERT INTO versions (id,model_id,name) VALUES ('v','m','Especial')");
    await db.query("INSERT INTO categories (id,name) VALUES ('c','Dos puertas')");
    for (const [id, count] of [['regular',1000],['otro',1]] as const) {
      const rows = Array.from({ length: count }, (_, i) => {
        const slug = id + '-' + i;
        return `('${slug}','${slug}','n','new','published','USD',1000,'{"doors":4}')`;
      });
      await db.query("INSERT INTO vehicles(id,internal_code,model_id,`condition`,publication,currency,price,specifications) VALUES " + rows.join(','));
    }
    await db.query(`INSERT INTO vehicles(id,internal_code,model_id,version_id,category_id,\`condition\`,publication,currency,price,
      single_owner,mileage,year,specifications,observations) VALUES
      ('ultimo','privado','m','v','c','used','published','ARS',20000,FALSE,120,2024,
        '{"fuel":"Nafta","doors":2,"steering":"Eléctrica","transmission":"Manual","tractionControl":false}', 'Privado'),
      ('oculto','oculto','m','v','c','used','draft','USD',1,TRUE,10,2025,'{"fuel":"Diésel"}','Privado')`);
    const list = async (extra = '') => {
      const response = await app.inject('/api/public/vehicles?view=catalog&limit=18' + extra);
      assert.equal(response.statusCode, 200, response.body.slice(0,180));
      return response.json();
    };
    const first = await list('&facets=true');
    assert.equal(first.total, 1002);
    assert.equal(first.items.length, 18);
    assert.equal(first.facets.models.length, 2);
    assert.deepEqual(first.facets.choices.fuel, ['Nafta']);
    assert.deepEqual(first.facets.choices.singleOwner, ['false']);
    assert.deepEqual(first.facets.choices.tractionControl, ['false']);
    assert.equal(first.showcase.length, 0);
    const last = await list('&page=56');
    assert.equal(last.items.length, 12);
    assert.equal(last.facets, undefined);
    const filters = new URLSearchParams({ condition:'used', search:'especial prueba coupe', category:'Dos puertas',
      brand:'b', name:'Coupé', version:'Especial', yearMin:'2024', yearMax:'2024', mileageMin:'120', mileageMax:'120',
      priceMin:'20000', priceMax:'20000', currency:'ARS', transmission:'Manual', fuel:'Nafta', steering:'Eléctrica',
      doors:'2', tractionControl:'false', singleOwner:'false', offer:'false' });
    const match = await list('&' + filters);
    assert.equal(match.total, 1);
    assert.equal(match.items[0].id, 'ultimo');
    assert.equal(match.items[0].observations, undefined);
    assert.equal(match.items[0].internal_code, undefined);
    assert.equal((await list('&order=asc')).items[0].id, 'ultimo');
    assert.notEqual((await list('&order=desc')).items[0].id, 'ultimo');
    assert.equal((await list('&search=%25')).total, 0);
    assert.equal((await list('&singleOwner=true')).total, 0);
    assert.equal((await list('&currency=ARS&priceMax=19999')).total, 0);
  } finally {
    await app.close();
    await context.close();
  }
});
