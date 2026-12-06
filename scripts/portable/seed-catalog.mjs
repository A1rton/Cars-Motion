import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { transaction } from './dist/db.js';
import { specifications } from './dist/validation.js';
import { referenceVehicles } from './reference-vehicles.js';

// Only the Windows demo calls this initializer. The marker survives inventory deletions.
export async function seedPortableCatalog(db, root, storage) {
  await db.query('CREATE TABLE IF NOT EXISTS portable_seeds (id VARCHAR(80) PRIMARY KEY) ENGINE=InnoDB');
  const copied = [];
  try {
    await transaction(db, async client => {
      const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('initial-catalog-v1')");
      if (!marker.rowCount) return;
      await mkdir(storage, { recursive: true });
      for (const vehicle of referenceVehicles) {
        const { id, brand, name, version, category, color, year, price, description } = vehicle;
        const code = 'DEMO-' + id;
        if ((await client.query('SELECT id FROM vehicles WHERE id=$1 OR internal_code=$2', [id, code])).rowCount) continue;

        const model = (await client.query('SELECT id FROM models WHERE brand_id=$1 AND name=$2', [brand,name])).rows[0];
        const modelId = model?.id ?? randomUUID();
        if (!model) await client.query('INSERT INTO models (id,brand_id,name) VALUES ($1,$2,$3)', [modelId,brand,name]);
        let versionId = null;
        if (version) {
          const found = (await client.query('SELECT id FROM versions WHERE model_id=$1 AND name=$2', [modelId,version])).rows[0];
          versionId = found?.id ?? randomUUID();
          if (!found) await client.query('INSERT INTO versions (id,model_id,name) VALUES ($1,$2,$3)', [versionId,modelId,version]);
        }
        const specs = specifications.parse(Object.fromEntries(Object.keys(specifications.shape)
          .filter(key => vehicle[key] !== undefined).map(key => [key, vehicle[key]])));
        const categoryId = (await client.query('SELECT id FROM categories WHERE name=$1',[category])).rows[0]?.id ?? null;
        // Studio images illustrate a model; never certify them as photos of a real used unit.
        await client.query("INSERT INTO vehicles (id,internal_code,model_id,version_id,`condition`,year,category_id,color,price,currency,description,publication,featured,specifications) VALUES ($1,$2,$3,$4,'new',$5,$6,$7,$8,'USD',$9,'published',$10,$11)",
          [id,code,modelId,versionId,year,categoryId,color,price,'Modelo de ejemplo. ' + description,
           ['mercedes-a200','porsche-911','ford-mustang'].includes(id),JSON.stringify(specs)]);
        const key = randomUUID();
        for (const [size, suffix] of [[1600,'.webp'],[800,'-thumb.webp']]) {
          const dest = join(storage,key + suffix);
          await copyFile(join(root,'dist/media/catalog/studio',id + '-' + size + '.webp'),dest);
          copied.push(dest);
        }
        await client.query('INSERT INTO photos (id,vehicle_id,storage_key,alt,cover,width,height) VALUES ($1,$2,$3,$4,true,1600,800)',
          [randomUUID(),id,key,name + ', imagen de referencia']);
      }
    });
  } catch (error) {
    await Promise.all(copied.map(file => rm(file,{force:true})));
    throw error;
  }
}
