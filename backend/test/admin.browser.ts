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
context.config.PUBLIC_DIST = resolve('../dist');
context.config.PUBLIC_SITE_URL = context.config.APP_ORIGIN;
context.config.ADMIN_DIST = resolve('../admin/dist');
const password = randomBytes(24).toString('hex');
await bootstrap(context.db, {name:'Equipo de pruebas',email:'qa@example.test',password});
const app = await buildApp(context.db,context.config);
await app.listen({host:'127.0.0.1',port:3002});
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,headless:true});
const browserSession = await browser.newContext({viewport:{width:1440,height:1000}});
const page = await browserSession.newPage();
const visitor = await browser.newContext({baseURL:context.config.APP_ORIGIN});
const shop = await browserSession.newPage();
shop.setDefaultTimeout(10000);
await shop.emulateMedia({reducedMotion:'reduce'});
const vehicleForm = page.locator('#vehicle-form');
let unitId: string;
const errors: string[] = [];
page.on('pageerror',error => errors.push(error.message));
shop.on('pageerror',error => errors.push(error.message));
page.on('dialog',dialog => dialog.accept());
const screenshots = resolve(process.env.ARTIFACTS_DIR || '../.work/admin-captures');
await mkdir(screenshots,{recursive:true});

async function saveForm(endpoint: string, publication?: 'archived' | 'published') {
  const saveButton = page.getByRole('button',{name:'Publicar cambios',exact:true,disabled:false});
  const submit = publication ? page.getByRole('button',{name:publication === 'published' ? 'Publicar vehículo' : 'Quitar del catálogo',exact:true}) : saveButton;
  const [response] = await Promise.all([
    page.waitForResponse(response => response.url() === context.config.APP_ORIGIN + endpoint + (publication==='archived'?'/withdraw':'') && response.request().method() === (publication==='archived'?'POST':'PUT')),
    submit.click(),
  ]);
  assert.equal(response.status(),200,await response.text());
  if (publication) {
    if(publication==='archived') assert.deepEqual(Object.keys(response.request().postDataJSON()),['revision']);
    else assert.equal(response.request().postDataJSON().publication,publication,'El formulario debe enviar el estado elegido.');
    const savedVehicle = (await context.db.query('SELECT publication FROM vehicles WHERE id=$1',[unitId])).rows[0];
    assert.equal(savedVehicle.publication,publication,'La publicación debe quedar persistida antes de continuar.');
  }
  await page.locator('#vehicle-form fieldset').first().waitFor();
  await page.locator('#vehicle-form .primary:enabled').waitFor();
}

try {
  await page.goto(context.config.APP_ORIGIN + '/admin/');
  await page.getByRole('heading',{name:'Bienvenido de nuevo'}).waitFor();
  await page.screenshot({path:resolve(screenshots,'login-desktop.png'),fullPage:true});
  await page.getByLabel('Correo electrónico',{exact:true}).fill('qa@example.test');
  await page.getByLabel('Contraseña',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.getByRole('heading',{name:'Resumen',exact:true}).waitFor();
  const [publicTab] = await Promise.all([
    browserSession.waitForEvent('page', {timeout:10000}),
    page.getByRole('link',{name:'Ver página',exact:true}).click(),
  ]);
  await publicTab.waitForURL(context.config.APP_ORIGIN + '/');
  await publicTab.close();
  await shop.goto(context.config.APP_ORIGIN + '/#autos');
  await shop.getByText('Todavía no hay vehículos publicados.').waitFor();
  for (const label of ['Marcas y modelos','Contacto y WhatsApp','Auditoría']) {
    assert.equal(await page.getByRole('link',{name:label,exact:true}).count(),0);
  }
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click();
  await vehicleForm.getByLabel('Marca',{exact:true}).fill('Marca de prueba');
  await vehicleForm.getByLabel('Modelo',{exact:true}).fill('Modelo de prueba');
  await vehicleForm.getByLabel('Versión',{exact:true}).fill('Versión de prueba');
  assert.equal(await page.locator('.editor-more').getAttribute('open'),null);
  await page.getByLabel('Condición',{exact:true}).selectOption('used');
  await page.getByLabel('Año',{exact:true}).fill('2022');
  await page.getByLabel('Kilometraje (km)',{exact:true}).fill('12000');
  await page.getByLabel('Precio',{exact:true}).fill('21000');
  await page.getByLabel('Moneda',{exact:true}).selectOption('USD');
  await page.getByText('Especificaciones y equipamiento',{exact:true}).click();
  assert.equal(await page.getByText('Historial del usado',{exact:true}).count(),0);
  await page.getByLabel('Motor',{exact:true}).fill('2.0');
  await page.getByLabel('Aire acondicionado',{exact:true}).check();
  await page.getByLabel('Frenos ABS',{exact:true}).check();
  await page.getByRole('button',{name:'Agregar característica',exact:true}).click();
  const customFeature = vehicleForm.locator('[data-extra-feature]').first();
  await customFeature.getByLabel('Categoría').selectOption('safety');
  await customFeature.getByLabel('Característica',{exact:true}).fill('Cantidad de airbags');
  await customFeature.getByLabel('Valor',{exact:true}).fill('2');
  const [created] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/api/admin/vehicles') && response.request().method() === 'POST'),
    page.getByRole('button',{name:'Publicar vehículo',exact:true}).click(),
  ]);
  assert.equal(created.status(),200,await created.text());
  unitId = (await created.json()).id;
  const publicVehiclePath = '/api/public/vehicles/' + unitId;
  const unitEndpoint = '/api/admin/vehicles/' + unitId;
  await page.waitForURL('**/#vehicles/' + unitId);
  await page.getByLabel('Kilometraje (km)',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Kilometraje (km)',{exact:true}).inputValue(),'12000');
  assert.equal(await vehicleForm.getByLabel('Versión',{exact:true}).inputValue(),'Versión de prueba');
  await page.getByText('Especificaciones y equipamiento',{exact:true}).click();
  assert.ok(await page.getByLabel('Aire acondicionado',{exact:true}).isChecked());
  assert.equal(await customFeature.getByLabel('Valor',{exact:true}).inputValue(),'2');
  await page.screenshot({path:resolve(screenshots,'vehicle-editor-desktop.png'),fullPage:true});
  await context.db.query("UPDATE vehicles SET featured=true,previous_price=25000,offer=true,maintenance='Mantenimiento registrado',service_records='Service de 10.000 km',single_owner=true,observations=$1 WHERE id=$2",['Nota anterior',unitId]);
  await context.db.query('UPDATE contact_settings SET whatsapp=$1',['+5491100000000']);
  await shop.locator('.cm-card-frame').getByText('Sin imagen',{exact:true}).waitFor();
  await shop.locator('.cm-card-link').click();
  await shop.locator('.vd-photo-empty').waitFor();
  await shop.getByRole('link',{name:'Volver a Autos'}).click();
  await page.locator('#files').setInputFiles(resolve('../public/media/catalog/studio/ford-mustang-800.webp'));
  await page.locator('#gallery .photo-card').waitFor();
  await page.getByText('Cambios guardados',{exact:true}).waitFor();
  assert.equal((await (await visitor.request.get(publicVehiclePath)).json()).images.length,0);
  await saveForm(unitEndpoint);
  await shop.getByRole('heading',{name:'Modelos',exact:true}).waitFor();
  assert.equal(await shop.locator('.cm-hero img').count(),0,'Sin anuncios no se reutilizan fotos de la ficha');
  await shop.locator('.cm-unit-price').getByText('USD 21.000').waitFor();
  await shop.locator('.cm-card-link').click();
  await shop.locator('.vd-facts').getByText('Service de 10.000 km').waitFor();
  assert.equal(await shop.getByLabel('Configurar vehículo').count(),0);
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  await page.getByRole('link',{name:/^Editar Marca de prueba Modelo de prueba/}).click();
  await vehicleForm.getByLabel('Precio',{exact:true}).fill('22500');
  assert.equal(await vehicleForm.getByLabel('Precio anterior',{exact:true}).count(),0);
  await vehicleForm.getByLabel('Disponibilidad',{exact:true}).selectOption('out_of_stock');
  await page.getByText('Especificaciones y equipamiento',{exact:true}).click();
  await page.getByLabel('Frenos ABS',{exact:true}).uncheck();
  await saveForm(unitEndpoint);
  await page.getByText('Descripción y procedencia',{exact:true}).first().click();
  await page.getByLabel('Texto alternativo',{exact:true}).fill('Unidad publicada, fotografía actualizada');
  await saveForm(unitEndpoint);
  await shop.getByRole('img',{name:'Unidad publicada, fotografía actualizada',exact:true}).waitFor();
  await shop.locator('.vd-price strong').getByText('USD 22.500').waitFor();
  await shop.locator('.vd-offer').getByText(/10% de descuento/).waitFor();
  await shop.locator('.vd-offer del').getByText('USD 25.000').waitFor();
  await shop.locator('.vd-condition').getByText(/Fuera de stock/).waitFor();
  assert.equal(new URL((await shop.getByRole('link',{name:'Consultar por WhatsApp'}).getAttribute('href'))!).hostname,'wa.me');
  await shop.getByRole('link',{name:'Volver a Autos'}).click();
  await shop.getByLabel('Único dueño',{exact:true}).selectOption('true');
  await shop.getByLabel('En oferta',{exact:true}).selectOption('true');
  await shop.locator('.cm-count').getByText('1 modelo').waitFor();
  await shop.evaluate(() => scrollTo({top:0,behavior:'instant'}));
  await shop.screenshot({path:resolve(screenshots,'catalogo-conectado.png')});
  await shop.setViewportSize({width:390,height:844});
  await shop.getByRole('button',{name:/^Filtrar/}).click();
  await shop.getByRole('dialog').waitFor();
  await shop.screenshot({path:resolve(screenshots,'filtros-movil.png')});
  await shop.getByRole('button',{name:'Cerrar filtros'}).click();
  await shop.locator('.cm-card-link').click();
  await shop.locator('.vd-description').waitFor({state:'attached'});
  assert.ok(await shop.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shop.screenshot({path:resolve(screenshots,'ficha-movil.png'),fullPage:true});
  await shop.goto(context.config.APP_ORIGIN + '/#inicio');
  await shop.locator(`#seleccion .vehicle-tile[href="#autos/ficha/${unitId}"]`).waitFor();
  await shop.evaluate(() => scrollTo({top:0,behavior:'instant'}));
  await shop.screenshot({path:resolve(screenshots,'inicio-conectado.png')});
  const { rows: [previousNotes] } = await context.db.query('SELECT maintenance, observations FROM vehicles WHERE id=$1',[unitId]);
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
  assert.equal(published.version,'Versión de prueba');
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
  await page.getByRole('link',{name:/^Editar Marca de prueba Modelo de prueba/}).click();
  await page.getByRole('heading',{name:'Detalles del auto',exact:true}).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'El formulario desborda el ancho móvil.');
  await page.screenshot({path:resolve(screenshots,'vehicle-editor-mobile.png'),fullPage:true});
  await saveForm(unitEndpoint,'archived');
  await shop.goto(context.config.APP_ORIGIN + '/#autos/ficha/' + unitId);
  await shop.getByText(/Esta publicación ya no está disponible/).waitFor();
  await shop.locator('.inventory-status a').click();
  await shop.getByText('Todavía no hay vehículos publicados.').waitFor();
  // Republish the archived unit as a new vehicle after editing its condition.
  await vehicleForm.getByLabel('Condición',{exact:true}).selectOption('new');
  assert.equal(await vehicleForm.getByLabel('Kilometraje (km)').isVisible(),false);
  assert.equal(await vehicleForm.getByLabel('Combinaciones disponibles').count(),0);
  await vehicleForm.getByLabel('Disponibilidad',{exact:true}).selectOption('available');
  await saveForm(unitEndpoint,'published');
  await shop.goto(context.config.APP_ORIGIN + '/#autos/ficha/' + unitId);
  const link = new URL((await shop.getByRole('link',{name:'Consultar por WhatsApp'}).getAttribute('href'))!);
  assert.equal(link.pathname,'/5491100000000');
  assert.ok(link.searchParams.get('text')?.includes('Modelo de prueba'));
  await saveForm(unitEndpoint,'archived');
  await shop.route('**/api/public/vehicles?**',route => route.fulfill({status:503,body:'Servicio no disponible'}));
  await shop.goto(context.config.APP_ORIGIN + '/#autos');
  await shop.getByRole('button',{name:'Reintentar'}).waitFor();
  assert.equal(await shop.locator('.catalog-card:visible').count(),0);
  await shop.unroute('**/api/public/vehicles?**');
  await shop.getByRole('button',{name:'Reintentar'}).click();
  await shop.getByText('Todavía no hay vehículos publicados.').waitFor();
  const unpublished = await visitor.request.get(publicVehiclePath);
  assert.equal(unpublished.status(),404,await unpublished.text());
  await shop.reload();
  await shop.getByText('Todavía no hay vehículos publicados.').waitFor();
  await saveForm(unitEndpoint,'published');
  await shop.getByRole('link',{name:/Ver ficha de Marca de prueba Modelo de prueba/}).waitFor();
  await shop.locator('.cm-card-link').click();
  await shop.getByRole('link',{name:'Consultar por WhatsApp'}).waitFor();
  await page.getByText('Más acciones',{exact:true}).click();
  await page.getByRole('button',{name:'Eliminar vehículo',exact:true}).click();
  await page.waitForURL('**/#vehicles');
  await shop.getByText(/Esta publicación ya no está disponible/).waitFor();
  await shop.locator('.inventory-status a').click();
  await shop.getByText('Todavía no hay vehículos publicados.').waitFor();
  assert.equal((await visitor.request.get(publicVehiclePath)).status(),404);
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click();
  await vehicleForm.getByLabel('Marca',{exact:true}).fill('BMW');
  await vehicleForm.getByLabel('Modelo',{exact:true}).fill('Con fotos');
  await page.locator('#files').setInputFiles([
    resolve('../public/media/catalog/studio/bmw-x2-800.webp'),
    resolve('../public/media/catalog/studio/bmw-x2-1600.webp'),
  ]);
  await page.locator('#gallery .photo-card').nth(1).waitFor();
  await page.getByRole('button',{name:'Crear ficha privada'}).click();
  await page.waitForURL('**/#vehicles/unidad-*');
  await page.locator('#gallery .photo-card').nth(1).waitFor();
  assert.equal(await page.locator('#gallery .photo-card').count(),2);
  await page.getByText('Más acciones',{exact:true}).click();
  await page.getByRole('button',{name:'Eliminar vehículo',exact:true}).click();
  await page.waitForURL('**/#vehicles');
  await page.getByRole('button',{name:'Abrir menú',exact:true}).click();
  await page.getByRole('button',{name:'Cerrar sesión',exact:true}).click();
  await page.getByRole('heading',{name:'Bienvenido de nuevo'}).waitFor();
  await page.screenshot({path:resolve(screenshots,'login-mobile.png'),fullPage:true});
  assert.equal((await page.request.get(context.config.APP_ORIGIN + '/api/admin/vehicles')).status(),401);
  assert.deepEqual(errors,[]);
  console.log('OK: recorrido administrativo completo en Chrome, escritorio 1440 y móvil 390.');
} catch (error) {
  await page.screenshot({path:resolve(screenshots,'failure.png'),fullPage:true});
  await shop.screenshot({path:resolve(screenshots,'failure-public.png')});
  console.error('Vista pública',shop.url(),await shop.locator('main:visible h1, .inventory-status:visible').allTextContents(),errors);
  console.error('Mensajes del formulario', await page.locator('.form-error').allTextContents());
  throw error;
} finally {
  await browser.close();
  await app.close();
  await context.close();
}
