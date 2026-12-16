import { createHash, randomUUID } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { transaction } from './dist/db.js';
import { specifications } from './dist/validation.js';
import { parseConfigurator } from './dist/configurator-model.js';
import { referenceVehicles, referencePhoto } from './reference-vehicles.js';

async function catalogIdentity(client, brand, name, version) {
  const model = (await client.query('SELECT id FROM models WHERE brand_id=$1 AND name=$2', [brand,name])).rows[0];
  const modelId = model?.id ?? randomUUID();
  if (!model) await client.query('INSERT INTO models (id,brand_id,name) VALUES ($1,$2,$3)', [modelId,brand,name]);
  let versionId = null;
  if (version) {
    const found = (await client.query('SELECT id FROM versions WHERE model_id=$1 AND name=$2', [modelId,version])).rows[0];
    versionId = found?.id ?? randomUUID();
    if (!found) await client.query('INSERT INTO versions (id,model_id,name) VALUES ($1,$2,$3)', [versionId,modelId,version]);
  }
  return { modelId, versionId };
}

async function seedDemoConfigurator(db, root) {
  await transaction(db, async client => {
    const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('a200-progressive-fl-example-v1')");
    if (!marker.rowCount) return;
    const id = 'mercedes-a200-progressive';
    const code = 'DEMO-' + id;
    const existing = await client.query('SELECT id FROM vehicles WHERE id=$1 OR internal_code=$2', [id,code]);
    if (existing.rowCount) return;

    const brand = 'mercedes-benz';
    const activeBrand = await client.query('SELECT id FROM brands WHERE id=$1 AND active=true', [brand]);
    if (!activeBrand.rowCount) return;
    const source = join(root, 'shared', 'configurators', id + '.json');
    const definition = parseConfigurator(JSON.parse(await readFile(source, 'utf8')));
    const { model, version, year, currency, basePrice } = definition;
    const { modelId, versionId } = await catalogIdentity(client, brand, model, version);
    const category = (await client.query("SELECT id FROM categories WHERE name='Compacto' AND active=true")).rows[0];
    const baseColor = definition.stages.find(stage => stage.kind === 'colors').options.find(option => option.standard);
    const specs = specifications.parse({ engine: '1.332 cm³, cuatro cilindros', power: 163, torque: '270 Nm', fuel: 'Nafta', doors: 5 });
    await client.query("INSERT INTO vehicles (id,internal_code,model_id,version_id,`condition`,year,category_id,color,price,currency,description,publication,featured,specifications) VALUES ($1,$2,$3,$4,'new',$5,$6,$7,$8,$9,$10,'published',true,$11)",
      [id,code,modelId,versionId,year,category?.id ?? null,baseColor.label,basePrice,currency,
        'Demostración del Clase A Hatchback W177 actualizado en 2023 para Argentina. Importes de ejemplo.', JSON.stringify(specs)]);
    await client.query('INSERT INTO vehicle_configurators (vehicle_id,model_id,version_id,model_year,enabled,revision,definition) VALUES ($1,$2,$3,$4,true,1,$5)',
      [id,modelId,versionId,year,JSON.stringify(definition)]);
  });
}

// Only match untouched examples from initial-catalog-v1. A template arriving
// in a later ZIP may fill a gap, but must never republish or replace an edit.
async function seedReferenceConfigurators(db, root) {
  const directory = join(root, 'shared', 'configurators');
  const files = new Set(await readdir(directory));
  for (const vehicle of referenceVehicles) {
    const {id, brand, name, version, category, year, price, currency, description} = vehicle;
    const filename = id + '.json';
    if (!version || !files.has(filename)) continue;
    await transaction(db, async client => {
      const marker = await client.query('INSERT IGNORE INTO portable_seeds VALUES ($1)', ['configurator-v1-' + id]);
      if (!marker.rowCount) return;
      const {rows:[row]} = await client.query(`SELECT v.model_id, v.version_id
        FROM vehicles v JOIN models m ON m.id=v.model_id
        JOIN versions ver ON ver.id=v.version_id JOIN brands b ON b.id=m.brand_id
        JOIN categories cat ON cat.id=v.category_id
        WHERE v.id=$1 AND v.internal_code=$2 AND v.revision=1 AND v.\`condition\`='new'
          AND v.publication='published' AND v.availability='available'
          AND b.active AND m.active AND ver.active AND cat.active
          AND b.id=$3 AND m.name=$4 AND ver.name=$5 AND cat.name=$6
          AND v.year=$7 AND v.price=$8 AND v.currency=$9 AND v.description=$10
          AND NOT EXISTS (SELECT 1 FROM vehicle_configurators WHERE vehicle_id=v.id)
        FOR UPDATE`, [id,'DEMO-' + id,brand,name,version,category,year,price,currency,'Modelo de ejemplo. ' + description]);
      if (!row) return;
      const definition = parseConfigurator(JSON.parse(await readFile(join(directory,filename),'utf8')));
      if (definition.model !== name || definition.version !== version || definition.year !== year ||
          definition.currency !== currency || definition.basePrice !== price) {
        throw new Error('La plantilla de demostración no coincide con la publicación ' + id + '.');
      }
      await client.query(`INSERT INTO vehicle_configurators
        (vehicle_id,model_id,version_id,model_year,enabled,revision,definition)
        VALUES ($1,$2,$3,$4,true,1,$5)`, [id,row.model_id,row.version_id,year,JSON.stringify(definition)]);
    });
  }
}

function referenceSpecs(vehicle) {
  return specifications.parse(Object.fromEntries(Object.keys(specifications.shape)
    .filter(key => vehicle[key] !== undefined).map(key => [key, vehicle[key]])));
}

async function copyReference(root, storage, id, copied) {
  const photo = referencePhoto(id);
  const key = randomUUID();
  for (const [source,suffix] of [[photo.src,'.webp'],[photo.small,'-thumb.webp']]) {
    const dest = join(storage,key + suffix);
    await copyFile(join(root,'dist/media',source),dest);
    copied.push(dest);
  }
  return {...photo,key};
}

// Refresh only the untouched, bundled Carrera. A changed listing, edited or
// disabled configurator, replaced photo or deletion always wins over the demo.
async function upgradeTouring(client,root,storage,copied) {
  const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('demo-911-gt3-touring-v1')");
  if (!marker.rowCount) return;
  const id = 'porsche-911';
  const {rows:[old]} = await client.query(`SELECT v.model_id, c.vehicle_id AS configured, p.id AS photo_id, p.storage_key
    FROM vehicles v JOIN models m ON m.id=v.model_id JOIN versions ver ON ver.id=v.version_id
    LEFT JOIN vehicle_configurators c ON c.vehicle_id=v.id
    JOIN photos p ON p.vehicle_id=v.id
    WHERE v.id=$1 AND v.internal_code='DEMO-porsche-911' AND v.revision=1 AND v.year=2022
      AND v.publication='published' AND v.availability='available' AND v.\`condition\`='new'
      AND v.price=178500 AND v.currency='USD' AND v.color='Plateado'
      AND m.brand_id='porsche' AND m.name='911' AND m.active AND ver.name='Carrera' AND ver.active
      AND ((c.enabled AND c.revision=1 AND c.version_id=v.version_id AND c.model_id=v.model_id
        AND JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.version'))='Carrera')
        OR (c.vehicle_id IS NULL AND NOT EXISTS
          (SELECT 1 FROM portable_seeds WHERE id='configurator-v1-porsche-911')))
      AND p.alt='911, imagen de referencia' AND p.cover AND NOT p.real_unit
      AND (SELECT count(*) FROM photos WHERE vehicle_id=v.id)=1 FOR UPDATE`,[id]);
  if (!old) return;
  // The photo may have been replaced without changing the listing revision.
  const original = await readFile(join(root,'dist/media/catalog/studio/porsche-911-1600.webp'));
  const current = await readFile(join(storage,old.storage_key+'.webp')).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (!current?.equals(original)) return;
  const vehicle = referenceVehicles.find(v => v.id === id);
  const config = parseConfigurator(JSON.parse(await readFile(join(root,'shared/configurators',id+'.json'),'utf8')));
  if (vehicle.version !== 'GT3 Touring' || config.version !== vehicle.version || config.year !== vehicle.year ||
      config.model !== vehicle.name || config.basePrice !== vehicle.price || config.currency !== vehicle.currency) {
    throw new Error('El GT3 Touring de demostración no coincide con su configuración.');
  }
  const {versionId} = await catalogIdentity(client,vehicle.brand,vehicle.name,vehicle.version);
  const photo = await copyReference(root,storage,id,copied);
  await client.query(`UPDATE vehicles SET version_id=$1,color=$2,description=$3,specifications=$4,
    revision=revision+1,updated_at=now() WHERE id=$5`,
    [versionId,vehicle.color,'Modelo de ejemplo. '+vehicle.description,JSON.stringify(referenceSpecs(vehicle)),id]);
  if (old.configured) {
    await client.query(`UPDATE vehicle_configurators SET version_id=$1,definition=$2,revision=revision+1 WHERE vehicle_id=$3`,
      [versionId,JSON.stringify(config),id]);
  } else {
    await client.query(`INSERT INTO vehicle_configurators
      (vehicle_id,model_id,version_id,model_year,enabled,revision,definition)
      VALUES ($1,$2,$3,$4,true,1,$5)`, [id,old.model_id,versionId,vehicle.year,JSON.stringify(config)]);
  }
  await client.query('UPDATE photos SET id=$1,storage_key=$2,alt=$3,width=$4,height=$5 WHERE id=$6',
    [randomUUID(),photo.key,photo.alt,photo.width,photo.height,old.photo_id]);
  await client.query('INSERT IGNORE INTO storage_garbage (storage_key) VALUES ($1)',[old.storage_key]);
}

// Only the Windows demo calls this initializer. The marker survives inventory deletions.
// Only replace the original GT3 demo, including the variant upgraded from Carrera.
async function updateTouringOptions(client, root) {
  const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('demo-911-gt3-options-v1')")
  if (!marker.rowCount) return
  const {rows:[row]} = await client.query(`SELECT c.definition FROM vehicle_configurators c
    JOIN vehicles v ON v.id=c.vehicle_id JOIN versions ver ON ver.id=v.version_id
    WHERE v.id='porsche-911' AND v.internal_code='DEMO-porsche-911' AND ver.name='GT3 Touring'
      AND v.publication='published' AND v.availability='available' AND v.\`condition\`='new'
      AND c.enabled AND c.revision IN (1,2) AND v.revision IN (1,2)
      AND c.version_id=v.version_id AND c.model_id=v.model_id AND c.model_year=v.year
      AND v.year=2022 AND v.price=178500 AND v.currency='USD' FOR UPDATE`)
  if (!row) return
  const hash = createHash('sha256').update(row.definition).digest('hex')
  if (hash !== '9b88792c1fbe4b4fb6cd06dda16109137889e8a22c6af2e6e8d2168be13aa352') return
  const config = parseConfigurator(JSON.parse(await readFile(join(root,'shared/configurators/porsche-911.json'),'utf8')))
  await client.query("UPDATE vehicle_configurators SET definition=$1,revision=revision+1 WHERE vehicle_id='porsche-911'",
    [JSON.stringify(config)])
}

export async function seedPortableCatalog(db, root, storage) {
  await db.query('CREATE TABLE IF NOT EXISTS portable_seeds (id VARCHAR(80) PRIMARY KEY) ENGINE=InnoDB');
  const copied = [];
  try {
    await transaction(db, async client => {
      const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('initial-catalog-v1')");
      if (!marker.rowCount) return upgradeTouring(client,root,storage,copied);
      await client.query("INSERT IGNORE INTO portable_seeds VALUES ('demo-911-gt3-touring-v1')");
      await mkdir(storage, { recursive: true });
      for (const vehicle of referenceVehicles) {
        const { id, brand, name, version, category, color, year, price, description } = vehicle;
        const code = 'DEMO-' + id;
        if ((await client.query('SELECT id FROM vehicles WHERE id=$1 OR internal_code=$2', [id, code])).rowCount) continue;

        const { modelId, versionId } = await catalogIdentity(client, brand, name, version);
        const specs = referenceSpecs(vehicle);
        const categoryId = (await client.query('SELECT id FROM categories WHERE name=$1',[category])).rows[0]?.id ?? null;
        // Studio images illustrate a model; never certify them as photos of a real used unit.
        await client.query("INSERT INTO vehicles (id,internal_code,model_id,version_id,`condition`,year,category_id,color,price,currency,description,publication,featured,specifications) VALUES ($1,$2,$3,$4,'new',$5,$6,$7,$8,'USD',$9,'published',$10,$11)",
          [id,code,modelId,versionId,year,categoryId,color,price,'Modelo de ejemplo. ' + description,
           ['mercedes-a200','porsche-911','ford-mustang'].includes(id),JSON.stringify(specs)]);
        const photo = await copyReference(root,storage,id,copied);
        await client.query('INSERT INTO photos (id,vehicle_id,storage_key,alt,cover,width,height) VALUES ($1,$2,$3,$4,true,$5,$6)',
          [randomUUID(),id,photo.key,photo.alt || name + ', imagen de referencia',photo.width,photo.height]);
      }
    });
  } catch (error) {
    await Promise.all(copied.map(file => rm(file,{force:true})));
    throw error;
  }
  await seedDemoConfigurator(db, root);
  await seedReferenceConfigurators(db, root);
  await transaction(db, client => updateTouringOptions(client,root));
}
