import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { chromium, type Page } from 'playwright';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture } from './helpers.js';
import { portableSeed, repo } from './portable-fixture.js';

const screens = [[320,568],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1366,768],[1440,900],[1920,1080]];
const snapshots = resolve(process.env.ARTIFACTS_DIR || resolve(repo,'.work/admin-captures'));
const origin = 'http://127.0.0.1:49621';
const {db, config, close} = await fixture();
Object.assign(config, { PORT:49621, APP_ORIGIN:origin, ADMIN_DIST:resolve(process.env.CM_ADMIN_DIST || resolve(repo,'admin/dist')) });
const email = 'equipo@example.test', password = randomBytes(24).toString('hex');
const errors: string[] = [];
let app, browser;

async function checkTable(page: Page, label: string) {
  const first = page.locator('tbody tr').first();
  await first.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.vehicle-cell img').evaluateAll(async nodes => {
    await Promise.all(nodes.filter(img => img.getBoundingClientRect().top < innerHeight)
      .map(img => (img as HTMLImageElement).decode()));
  });
  const failures = await page.evaluate(() => {
    const failed: string[] = [];
    // A narrow action can break at every letter without overflowing its cell.
    for (const element of document.querySelectorAll('.table-link, [data-user], .inventory-table td:nth-child(3) strong')) {
      const range = document.createRange();
      range.selectNodeContents(element);
      if (new Set(Array.from(range.getClientRects(), r => Math.round(r.top))).size > 1) {
        failed.push('Se parte en varias líneas: ' + element.textContent);
      }
    }
    for (const node of document.querySelectorAll<HTMLElement>('.table-wrap, tbody, tbody tr, td, td div, td small, .status, .table-link, .pagination, .filters, .page-head, .metric, #roles, button')) {
      if (!node.getClientRects().length || !node.clientWidth) continue;
      const bounds = node.getBoundingClientRect();
      const row = node.closest('tr')?.getBoundingClientRect();
      if (bounds.x < -1 || bounds.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 1 ||
          node.scrollHeight > node.clientHeight + 1 || (row && (bounds.top < row.top - 1 || bounds.bottom > row.bottom + 1)) ||
          parseFloat(getComputedStyle(node).fontSize) < 14 || (node.matches('button,.table-link') && bounds.height < 44)) {
        failed.push(node.tagName + '.' + node.className + ' ' + node.textContent?.trim().slice(0,32));
      }
    }
    return failed;
  });
  assert.deepEqual(failures, [], label);
  await page.screenshot({path: resolve(snapshots,label+'.png')});
}

async function exercise(page: Page, label: string) {
  page.setDefaultTimeout(10000);
  if (!page.listenerCount('pageerror')) page.on('pageerror', error => errors.push(error.message));
  const open = (hash: string) => page.goto(origin + '/admin/#' + hash);
  await open('vehicles');
  await checkTable(page, 'inventario-' + label);
  const row = page.locator('.inventory-table tbody tr').first();
  assert.equal(await row.locator('td:visible').count(), 6);
  assert.equal(await page.locator('#advanced-filters').isVisible(), false);
  await page.locator('.vehicle-cell img').first().evaluate((img: HTMLImageElement) => img.decode());
  assert.ok(await page.locator('.photo-empty').count());
  const columns = await row.evaluate(el => getComputedStyle(el).display);
  const width = await page.evaluate(() => window.innerWidth);
  if (width <= 768) assert.equal(columns, 'flex');
  if (width >= 1366) assert.equal(columns, 'table-row');
  await page.locator('#filter-toggle').click();
  await page.locator('#field-condition').selectOption('used');
  await page.getByText('18 vehículos encontrados').waitFor();
  await checkTable(page, 'filtros-' + label);
  await page.getByText(/^ARS 999\.999\.999\.\d{3},99$/).first().waitFor();
  await page.locator('#clear-filters').click();
  await page.locator('.vehicle-cell img').first().waitFor();
  await page.locator('#filter-toggle').click();
  await open('users');
  await checkTable(page, 'usuarios-' + label);
  await page.locator('[data-user]').first().click();
  await page.getByRole('dialog').waitFor();
  assert.ok(await page.locator('.edit-dialog').evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('[data-user]:focus').count());
  await open('summary');
  await checkTable(page, 'resumen-' + label);
}

async function navigation(page: Page) {
  await page.goto(origin + '/admin/#vehicles');
  await page.locator('.inventory-table').waitFor();
  const skip = page.getByRole('link',{name:'Saltar al contenido'});
  await skip.focus();
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#vehicles');
  assert.ok(await page.locator('#workspace:focus').count());
  await skip.focus();
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('#menu-toggle:focus').count());
  assert.ok(await page.locator('#side-menu[inert]').count());
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('#menu-close:focus').count());
  assert.ok(await page.locator('.workspace[inert]').count());
  await page.keyboard.press('Shift+Tab');
  assert.ok(await page.locator('#logout:focus').count());
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#menu-toggle:focus[aria-expanded=false]').count());
  await page.locator('#menu-toggle').click();
  await page.getByRole('link',{name:'Vehículos',exact:true}).click();
  assert.equal(await page.locator('#side-menu').isVisible(), false);
  await page.locator('#menu-toggle').click();
  await page.setViewportSize({width:844,height:390});
  await page.keyboard.press('Shift+Tab');
  assert.ok(await page.locator('#logout:focus').count());
  assert.ok(await page.locator('#logout').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('#menu-close:focus').count());
  await page.screenshot({path:resolve(snapshots,'menu-horizontal.png')});
  await page.setViewportSize({width:1366,height:768});
  await page.locator('.workspace:not([inert])').waitFor();
  await page.setViewportSize({width:390,height:844});
  await page.locator('#side-menu[inert]').waitFor({state:'attached'});
}

async function filterAndReturn(page: Page) {
  const query = page.getByRole('searchbox');
  const searches: string[] = [];
  const route = '**/api/admin/vehicles?**';
  await page.route(route, async intercepted => {
    const search = new URL(intercepted.request().url()).searchParams.get('search') || '';
    searches.push(search);
    if (search === 'anterior') {
      await new Promise(resolve => setTimeout(resolve,900));
      return intercepted.fulfill({json:{ items:[], total:0 }});
    }
    if (search === 'error') return intercepted.abort();
    return intercepted.continue();
  });
  await Promise.all([page.waitForRequest(route),query.pressSequentially('anterior')]);
  await query.fill('edición');
  await page.getByText('18 vehículos encontrados').waitFor();
  await page.waitForTimeout(800);
  assert.deepEqual(searches, ['anterior','edición']);
  assert.equal(await page.locator('tbody tr').count(), 15);
  await query.fill('error');
  await page.getByRole('button',{name:'Reintentar'}).waitFor();
  await query.fill('sin coincidencias');
  await page.getByText('0 vehículos encontrados').waitFor();
  await query.fill('edición');
  await page.getByText('18 vehículos encontrados').waitFor();
  await page.locator('#filter-toggle').click();
  await page.locator('#field-condition').selectOption('used');
  await page.locator('#field-currency').selectOption('ARS');
  await page.locator('#field-sort').selectOption('price_desc');
  await page.locator('#inventory-results[aria-busy=false]').waitFor();
  await page.locator('#filter-toggle').click();
  await page.locator('#next').click();
  await page.getByText('Página 2 de 2').waitFor();
  const link = page.locator('.table-link').last();
  await link.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  assert.ok(y > 0);
  await link.click();
  await page.getByRole('link',{name:'Volver al inventario'}).click();
  await page.getByText('Página 2 de 2').waitFor();
  assert.equal(await query.inputValue(),'edición');
  assert.equal(await page.locator('#field-condition').inputValue(),'used');
  assert.equal(await page.locator('#field-currency').inputValue(),'ARS');
  assert.equal(await page.locator('#field-sort').inputValue(),'price_desc');
  assert.ok(Math.abs(await page.evaluate(() => window.scrollY) - y) < 4);
  await page.locator('#clear-filters').click();
  await page.locator('.vehicle-cell img').first().waitFor();
  assert.equal(await page.locator('#field-sort').inputValue(),'recent');
}

try {
  await mkdir(snapshots, {recursive:true});
  await bootstrap(db,{name:'Equipo de pruebas',email,password});
  app = await buildApp(db, config);
  await app.listen({host:'127.0.0.1',port:config.PORT});
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,headless:true});
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const auth = await context.request.post(origin + '/api/auth/login',{headers:{origin}, data:{email,password}});
  assert.equal(auth.status(),200);
  const empty = await context.newPage();
  await empty.goto(origin+'/admin/#vehicles');
  await empty.getByText('Todavía no hay registros').waitFor();
  assert.equal(await empty.locator('tbody tr').count(),0);
  await empty.close();
  const headers = {origin, 'x-csrf-token':(await context.cookies()).find(c => c.name === 'cm_csrf')!.value};
  const create = async (path: string, data: object) => {
    const response = await context.request.post(origin + '/api/admin/' + path,{headers,data});
    assert.equal(response.status(),200,await response.text());
  };
  const sellerEmail = 'ventas.'+'n'.repeat(45)+'@example.test';
  await create('users',{name:'Personal de ventas de la sucursal del centro',email:sellerEmail,password,role_id:'seller'});
  for (let i=0;i<18;i++) {
    await create('vehicles', {
      identity:{brand:'Marca de prueba',model:'Edición especial '+i,version:i===17 ? 'Deportiva '+ 'X'.repeat(100) : 'Deportiva'},
      condition:'used',year:2022,mileage:14000,price:999999999999.99 - i,currency:'ARS',availability:'out_of_stock',
    });
  }
  const seed = await portableSeed(config.STORAGE_DIR);
  await seed(db, repo, config.STORAGE_DIR);
  // Keep the first page deterministic even with second-resolution timestamps.
  await db.query("UPDATE vehicles SET updated_at=DATE_ADD(updated_at, INTERVAL 1 DAY) WHERE id='porsche-911' OR price BETWEEN 999999999982 AND 999999999983");
  const page = await context.newPage();
  for (const [width,height] of screens) {
    await page.setViewportSize({width,height});
    await exercise(page, width+'x'+height);
  }
  await page.goto(origin+'/admin/#vehicles');
  const wrap=page.locator('.table-wrap');
  await wrap.waitFor();
  for (const target of [819,820,821]) {
    // Determine the viewport from the actual inventory container, including the sidebar.
    let width=1200;
    for (let i=0;i<6;i++) {
      await page.setViewportSize({width,height:768});
      const actual=await wrap.evaluate(el=>el.clientWidth);
      if(actual===target) break;
      width+=target-actual;
    }
    assert.equal(await wrap.evaluate(el=>el.clientWidth),target);
    await checkTable(page,'inventario-contenedor-'+target);
    assert.equal(await page.locator('tbody tr').first().evaluate(el=>getComputedStyle(el).display),target<820?'flex':'table-row');
  }
  // Use the real Chromium zoom setting in an isolated, disposable profile.
  for (const zoom of [1.25,1.5,2]) {
    const profile = await mkdtemp(resolve(tmpdir(),'cm-admin-zoom-'));
    try {
      await mkdir(resolve(profile,'Default'));
      await writeFile(resolve(profile,'Default','Preferences'),JSON.stringify({
        partition:{default_zoom_level:{x:Math.log(zoom)/Math.log(1.2)}},
      }));
      const enlarged = await chromium.launchPersistentContext(profile,{
        viewport:{width:1366,height:768}, channel:process.env.BROWSER_CHANNEL || 'chromium',
      });
      try {
        await enlarged.addCookies(await context.cookies());
        const zoomPage = await enlarged.newPage();
        await exercise(zoomPage, 'escala-'+zoom*100);
        const dpr=await zoomPage.evaluate(()=>devicePixelRatio);
        assert.ok(Math.abs(dpr-zoom)<.01,'Zoom aplicado en el navegador: '+dpr);
      } finally { await enlarged.close(); }
    } finally {
      assert.equal(dirname(profile), resolve(tmpdir()));
      assert.ok(basename(profile).startsWith('cm-admin-zoom-'));
      await rm(profile,{recursive:true,force:true,maxRetries:3});
    }
  }
  await page.setViewportSize({width:390,height:844});
  await navigation(page);
  await filterAndReturn(page);
  // Simulate the remaining layout viewport while a keyboard is open.
  await page.setViewportSize({width:320,height:300});
  await page.getByRole('searchbox').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  for(const field of ['brand','condition','availability','publication','currency','sort']) {
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'field-'+field);
    assert.ok(await page.locator('#field-'+field).evaluate(el=>{
      const box=el.getBoundingClientRect();
      return box.top>=0 && box.bottom<=innerHeight+1 &&
        el===document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
    }),field+' accesible con baja altura');
    await page.keyboard.press('Tab');
  }
  // Test a read-only employee at the narrowest table width.
  await db.query('UPDATE administrators SET must_change_password=false WHERE email=$1',[sellerEmail]);
  const seller = await browser.newContext({viewport:{width:1088,height:768}});
  const login = await seller.request.post(origin + '/api/auth/login',{headers:{origin},data:{email:sellerEmail,password}});
  assert.equal(login.status(),200);
  const viewer=await seller.newPage();
  await viewer.goto(origin+'/admin/#vehicles');
  await checkTable(viewer,'consulta-1088x768');
  await viewer.setViewportSize({width:320,height:568});
  await checkTable(viewer,'consulta-320x568');
  await viewer.getByRole('link',{name:/^Consultar /}).first().click();
  await viewer.locator('#vehicle-form > fieldset:disabled').waitFor();
  assert.equal(await viewer.getByRole('link',{name:'Agregar vehículo'}).count(),0);
  await seller.close();
  assert.deepEqual(errors, []);
  console.log('OK: panel, inventario y cuentas en 9 tamaños y 3 escalas, teclado, filtros, edición y respuestas fuera de orden.');
} finally {
  await browser?.close();
  await app?.close();
  await close();
}
