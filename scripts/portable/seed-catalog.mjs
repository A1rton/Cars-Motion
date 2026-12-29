import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { transaction } from './dist/db.js';
import { specifications } from './dist/validation.js';
import { isExample, parseConfigurator } from './dist/configurator-model.js';
import { referenceVehicles, referencePhoto, referenceShowcase } from './reference-vehicles.js';

// The catalog owns the vehicle, the dealer owns all its customizations.
function blankDefinition(definition) {
  return JSON.stringify({...definition,stages:[],sources:[],visuals:{}});
}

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
      [id,modelId,versionId,year,blankDefinition(definition)]);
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
        VALUES ($1,$2,$3,$4,true,1,$5)`, [id,row.model_id,row.version_id,year,blankDefinition(definition)]);
    });
  }
}

function referenceSpecs(vehicle) {
  return specifications.parse(Object.fromEntries(Object.keys(specifications.shape)
    .filter(key => vehicle[key] !== undefined).map(key => [key, vehicle[key]])));
}

async function copyReference(root, storage, id, copied, photo = referencePhoto(id)) {
  const key = randomUUID();
  for (const [source,suffix] of [[photo.src,'.webp'],[photo.small,'-thumb.webp']]) {
    const dest = join(storage,key + suffix);
    await copyFile(join(root,'dist/media',source),dest);
    copied.push(dest);
  }
  return {...photo,key};
}

// Upgrade only the original, unedited single-photo demo. Keep the side view
// in the gallery and never promote it or the new cover on later launches.
async function upgradeCover(client, root, storage, copied) {
  const id = 'porsche-911';
  const {rows:[row]} = await client.query(`SELECT p.id,p.storage_key FROM photos p
    JOIN vehicles v ON v.id=p.vehicle_id JOIN versions ver ON ver.id=v.version_id
    WHERE v.id=$1 AND v.internal_code=$2 AND ver.name='GT3 Touring'
      AND p.cover AND NOT p.real_unit AND p.alt='Porsche 911 GT3 Touring, vista lateral.'
      AND NOT EXISTS (SELECT 1 FROM photos other WHERE other.vehicle_id=v.id AND other.id<>p.id)
    FOR UPDATE`,[id,'DEMO-'+id]);
  if (!row) return;
  const file = await readFile(join(storage,row.storage_key+'.webp')).catch(error=>{
    if (error.code!=='ENOENT') throw error;
  });
  if (!file?.equals(await readFile(join(root,'dist/media/hero/porsche-911.webp')))) return;
  const photo = await copyReference(root,storage,id,copied);
  await client.query('UPDATE photos SET cover=false WHERE id=$1',[row.id]);
  await client.query('INSERT INTO photos (id,vehicle_id,storage_key,alt,cover,width,height) VALUES ($1,$2,$3,$4,true,$5,$6)',
    [randomUUID(),id,photo.key,photo.alt,photo.width,photo.height]);
  await client.query('UPDATE vehicles SET revision=revision+1 WHERE id=$1',[id]);
}

async function retireExamples(client) {
  for (const {id,brand} of referenceVehicles) {
    if (brand==='mercedes-benz') continue;
    const {rows:[row]}=await client.query(`SELECT c.definition,v.internal_code FROM vehicle_configurators c
      JOIN vehicles v ON v.id=c.vehicle_id WHERE c.vehicle_id=$1 AND c.enabled AND v.internal_code=$2
      FOR UPDATE`,[id,'DEMO-'+id]);
    if (!row) continue;
    let definition;
    try { definition=parseConfigurator(JSON.parse(row.definition)); }
    catch { continue; } // Unrecognized data belongs to the dealer.
    if (!isExample(id,row.internal_code,definition)) continue;
    await client.query(`INSERT IGNORE INTO configurator_archive (vehicle_id,revision,enabled,definition)
      SELECT vehicle_id,revision,enabled,definition FROM vehicle_configurators WHERE vehicle_id=$1`,[id]);
    // An earlier, different backup must not be overwritten.
    await client.query(`UPDATE vehicle_configurators c JOIN configurator_archive a ON a.vehicle_id=c.vehicle_id
      SET c.definition=$1,c.revision=c.revision+1 WHERE c.vehicle_id=$2 AND a.revision=c.revision
      AND a.enabled=c.enabled AND BINARY a.definition=BINARY c.definition`,[blankDefinition(definition),id]);
  }
}

async function seedShowcase(client, root, storage, copied) {
  const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('showcase-v2')");
  if (!marker.rowCount) return;
  const {rows:[state]} = await client.query('SELECT revision FROM showcase_state WHERE id=1 FOR UPDATE');
  const {rows:old} = await client.query('SELECT vehicle_id,storage_key FROM showcase_entries ORDER BY position FOR UPDATE');
  const upgrade = (await client.query("SELECT 1 FROM portable_seeds WHERE id='showcase-v1'")).rowCount;
  // Version one created revision 1. Any publication (including clearing it)
  // increments the revision and belongs to the dealer.
  if (upgrade) {
    if (state.revision !== 1 || old.map(row=>row.vehicle_id).join(',') !== 'porsche-911,ford-mustang,lexus-ls300h') return;
    const originals = ['porsche-sunset','mustang','lexus'];
    for (const [index,row] of old.entries()) {
      const file = await readFile(join(storage,row.storage_key+'.webp')).catch(()=>null);
      const original = await readFile(join(root,'dist/media',originals[index]+'-1600.webp')).catch(()=>null);
      if (!original || !file?.equals(original)) return;
    }
  } else if (state.revision || old.length) return;
  if ((await client.query("SELECT 1 FROM editor_drafts WHERE scope='showcase' AND payload IS NOT NULL LIMIT 1")).rowCount) return;
  const selection = [];
  for (const ad of referenceShowcase) {
    const {brand,name,version,year} = ad.id === 'mercedes-a200-progressive'
      ? {brand:'mercedes-benz',name:'A 200',version:'Progressive',year:2023}
      : referenceVehicles.find(v => v.id === ad.id);
    const matched = await client.query(`SELECT v.id FROM vehicles v
      JOIN models m ON m.id=v.model_id JOIN brands b ON b.id=m.brand_id LEFT JOIN versions ver ON ver.id=v.version_id
      WHERE v.id=$1 AND v.internal_code=$2 AND b.id=$3 AND m.name=$4 AND ver.name <=> $5 AND v.year=$6
        AND v.publication='published' AND b.active AND m.active AND (v.version_id IS NULL OR ver.active)
        AND v.\`condition\`='new' FOR UPDATE`,[ad.id,'DEMO-'+ad.id,brand,name,version,year]);
    if (matched.rowCount) selection.push(ad);
  }
  if (!selection.length || (upgrade && selection.length !== referenceShowcase.length)) return;
  if (upgrade) {
    await client.query('DELETE FROM showcase_entries');
    for (const row of old) await client.query('INSERT IGNORE INTO storage_garbage(storage_key) VALUES ($1)',[row.storage_key]);
  }
  for (const [position,ad] of selection.entries()) {
    await mkdir(storage,{recursive:true});
    const photo = await copyReference(root,storage,ad.id,copied,ad.photo);
    await client.query(`INSERT INTO showcase_entries(vehicle_id,position,photo_id,storage_key,description,power,drive,transmission)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,[ad.id,position,randomUUID(),photo.key,ad.description,ad.power,ad.drive,ad.transmission]);
  }
  await client.query('UPDATE showcase_state SET revision=revision+1 WHERE id=1');
}

export async function seedPortableCatalog(db, root, storage) {
  await db.query('CREATE TABLE IF NOT EXISTS portable_seeds (id VARCHAR(80) PRIMARY KEY) ENGINE=InnoDB');
  const copied = [];
  try {
    await transaction(db, async client => {
      const marker = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('initial-catalog-v1')");
      const upgrade = await client.query("INSERT IGNORE INTO portable_seeds VALUES ('commercial-cover-and-empty-examples-v1')");
      if (!marker.rowCount) {
        if (upgrade.rowCount) {
          await upgradeCover(client,root,storage,copied);
          await retireExamples(client);
        }
        return;
      }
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
    copied.length = 0;
    await seedDemoConfigurator(db, root);
    await transaction(db, client => seedShowcase(client,root,storage,copied));
  } catch (error) {
    await Promise.all(copied.map(file => rm(file,{force:true})));
    throw error;
  }
  await seedReferenceConfigurators(db, root);
}
