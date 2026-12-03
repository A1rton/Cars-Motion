import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture } from './helpers.js';

const context = await fixture();
context.config.PORT = 3002;
context.config.APP_ORIGIN = 'http://127.0.0.1:3002';
context.config.ADMIN_DIST = resolve('../admin/dist');
const password = randomBytes(24).toString('hex');
await bootstrap(context.db, {name:'Equipo de pruebas',email:'qa@example.test',password});
const app = await buildApp(context.db,context.config);
await app.listen({host:'127.0.0.1',port:3002});
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,headless:true});
const page = await browser.newPage({viewport:{width:1440,height:1000}});
const visitor = await browser.newContext({baseURL:context.config.APP_ORIGIN});
const vehicleForm = page.locator('#vehicle-form');
const publicationField = vehicleForm.getByLabel('Publicación',{exact:true});
const publicVehiclePath = '/api/public/vehicles/qa-unidad';
const errors: string[] = [];
page.on('pageerror',error => errors.push(error.message));
page.on('dialog',dialog => dialog.accept());
const screenshots = resolve(process.env.ARTIFACTS_DIR || '../.work/admin-captures');
await mkdir(screenshots,{recursive:true});

async function saveForm(endpoint: string, publication?: 'draft' | 'published') {
  const saveButton = page.getByRole('button',{name:'Guardar cambios',exact:true,disabled:false});
  const [response] = await Promise.all([
    page.waitForResponse(response => response.url() === context.config.APP_ORIGIN + endpoint && response.request().method() === 'PUT'),
    saveButton.click(),
  ]);
  assert.equal(response.status(),200,await response.text());
  if (publication) {
    assert.equal(response.request().postDataJSON().publication,publication,'El formulario debe enviar el estado elegido.');
    const savedVehicle = (await context.db.query('SELECT publication FROM vehicles WHERE id=$1',['qa-unidad'])).rows[0];
    assert.equal(savedVehicle.publication,publication,'La publicación debe quedar persistida antes de continuar.');
  }
  await saveButton.waitFor();
}

try {
  await page.goto(context.config.APP_ORIGIN + '/admin/');
  await page.getByRole('heading',{name:'Bienvenido de nuevo'}).waitFor();
  await page.screenshot({path:resolve(screenshots,'login-desktop.png'),fullPage:true});
  await page.getByLabel('Correo electrónico',{exact:true}).fill('qa@example.test');
  await page.getByLabel('Contraseña',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.getByRole('heading',{name:'Resumen',exact:true}).waitFor();
  await page.getByRole('link',{name:'Marcas y modelos',exact:true}).click();
  await page.getByRole('button',{name:'Agregar',exact:true}).click();
  await page.getByLabel('Identificador',{exact:true}).fill('qa-marca');
  await page.getByLabel('Nombre',{exact:true}).fill('Marca de prueba');
  await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();
  await page.getByRole('dialog').waitFor({state:'hidden'});
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click();
  await page.getByRole('heading',{name:'Todavía no hay modelos',exact:true}).waitFor();
  await page.getByRole('link',{name:'Ir a Modelos',exact:true}).click();
  await page.getByRole('heading',{name:'Modelos',exact:true}).waitFor();
  await page.getByRole('button',{name:'Agregar',exact:true}).click();
  await page.getByLabel('Identificador',{exact:true}).fill('qa-modelo');
  await page.getByLabel('Nombre',{exact:true}).fill('Modelo de prueba');
  await page.getByLabel('Marca',{exact:true}).selectOption('qa-marca');
  await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();
  await page.getByRole('dialog').waitFor({state:'hidden'});
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click();
  await page.getByLabel('Identificador público',{exact:true}).fill('qa-unidad');
  await page.getByLabel('Código interno',{exact:true}).fill('QA-001');
  await page.getByLabel('Marca y modelo',{exact:true}).selectOption('qa-modelo');
  assert.equal(await page.getByRole('heading',{name:'Historial y notas de la unidad',exact:true}).count(),0);
  await page.getByLabel('Condición',{exact:true}).selectOption('used');
  await page.getByLabel('Año',{exact:true}).fill('2022');
  await page.getByLabel('Kilometraje (km)',{exact:true}).fill('12000');
  await page.getByLabel('Precio',{exact:true}).fill('21000');
  await page.getByLabel('Moneda',{exact:true}).selectOption('USD');
  await page.getByLabel('Motor',{exact:true}).fill('2.0');
  await page.getByLabel('Aire acondicionado',{exact:true}).check();
  await page.getByLabel('Frenos ABS',{exact:true}).check();
  await page.getByRole('button',{name:'Agregar característica',exact:true}).click();
  const customFeature = vehicleForm.locator('[data-extra-feature]').first();
  await customFeature.getByLabel('Categoría').selectOption('safety');
  await customFeature.getByLabel('Característica',{exact:true}).fill('Cantidad de airbags');
  await customFeature.getByLabel('Valor',{exact:true}).fill('2');
  await page.getByRole('button',{name:'Guardar borrador',exact:true}).click();
  await page.waitForURL('**/#vehicles/qa-unidad');
  await page.getByLabel('Kilometraje (km)',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Kilometraje (km)',{exact:true}).inputValue(),'12000');
  assert.ok(await page.getByLabel('Aire acondicionado',{exact:true}).isChecked());
  assert.equal(await customFeature.getByLabel('Valor',{exact:true}).inputValue(),'2');
  await page.screenshot({path:resolve(screenshots,'vehicle-editor-desktop.png'),fullPage:true});
  await page.locator('#files').setInputFiles(resolve('../public/media/catalog/studio/ford-mustang-800.webp'));
  await page.getByLabel('Confirmo que estas fotografías muestran esta unidad real').check();
  await page.getByRole('button',{name:'Cargar fotografías',exact:true}).click();
  await page.locator('#gallery .photo-card').waitFor();
  await publicationField.selectOption('published');
  await saveForm('/api/admin/vehicles/qa-unidad','published');
  await page.getByRole('link',{name:'Contacto y WhatsApp',exact:true}).click();
  await page.getByLabel('Nombre comercial',{exact:true}).fill('Concesionaria de prueba QA');
  await page.getByLabel('WhatsApp principal',{exact:true}).fill('+5491100000000');
  await saveForm('/api/admin/contact');
  await context.db.query("UPDATE vehicles SET maintenance=$1, observations=$2 WHERE id=$3",['Mantenimiento registrado','Nota anterior','qa-unidad']);
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:'Editar',exact:true}).click();
  await vehicleForm.getByLabel('Precio',{exact:true}).fill('22500');
  await vehicleForm.getByLabel('Disponibilidad',{exact:true}).selectOption('out_of_stock');
  await page.getByLabel('Frenos ABS',{exact:true}).uncheck();
  await saveForm('/api/admin/vehicles/qa-unidad','published');
  const { rows: [previousNotes] } = await context.db.query('SELECT maintenance, observations FROM vehicles WHERE id=$1',['qa-unidad']);
  assert.deepEqual(previousNotes,{maintenance:'Mantenimiento registrado',observations:'Nota anterior'});
  await page.getByRole('link',{name:'Volver al inventario',exact:true}).click();
  await page.getByText('Fuera de stock',{exact:true}).last().waitFor();
  await page.screenshot({path:resolve(screenshots,'inventory-desktop.png'),fullPage:true});
  const publicResponse = await visitor.request.get(publicVehiclePath);
  assert.equal(publicResponse.status(),200,await publicResponse.text());
  const published = await publicResponse.json();
  assert.equal(published.price,22500);
  assert.equal(published.availability,'out_of_stock');
  assert.equal(published.mileage,12000);
  assert.equal(published.engine,'2.0');
  assert.deepEqual(published.interior,[{label:'Aire acondicionado',value:'Sí'}]);
  assert.deepEqual(published.safety,[{label:'Cantidad de airbags',value:'2'}]);
  assert.ok(published.actions.consult.startsWith('https://wa.me/'));
  await page.getByRole('link',{name:'Resumen',exact:true}).click();
  await page.getByRole('heading',{name:'Actividad reciente',exact:true}).waitFor();
  await page.screenshot({path:resolve(screenshots,'dashboard-desktop.png'),fullPage:true});
  for (const width of [1024,768,390]) {
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `El panel desborda el ancho de ${width}px.`);
  }
  await page.screenshot({path:resolve(screenshots,'dashboard-mobile.png'),fullPage:true});
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'El panel desborda el ancho móvil.');
  await page.getByRole('button',{name:'Abrir menú',exact:true}).click();
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:'Editar',exact:true}).click();
  await page.getByRole('heading',{name:'Detalles del auto',exact:true}).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'El formulario desborda el ancho móvil.');
  await page.screenshot({path:resolve(screenshots,'vehicle-editor-mobile.png'),fullPage:true});
  await publicationField.selectOption('draft');
  await saveForm('/api/admin/vehicles/qa-unidad','draft');
  const unpublished = await visitor.request.get(publicVehiclePath);
  assert.equal(unpublished.status(),404,await unpublished.text());
  await page.getByRole('button',{name:'Abrir menú',exact:true}).click();
  await page.getByRole('button',{name:'Cerrar sesión',exact:true}).click();
  await page.getByRole('heading',{name:'Bienvenido de nuevo'}).waitFor();
  await page.screenshot({path:resolve(screenshots,'login-mobile.png'),fullPage:true});
  assert.equal((await page.request.get(context.config.APP_ORIGIN + '/api/admin/vehicles')).status(),401);
  assert.deepEqual(errors,[]);
  console.log('OK: recorrido administrativo completo en Chrome, escritorio 1440 y móvil 390.');
} catch (error) {
  await page.screenshot({path:resolve(screenshots,'failure.png'),fullPage:true});
  console.error('Mensajes del formulario', await page.locator('.form-error').allTextContents());
  throw error;
} finally {
  await browser.close();
  await app.close();
  await context.close();
}
