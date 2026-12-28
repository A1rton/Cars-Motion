import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/stix-two-text';
import './style.css';
import { api, escape, field, bindForm, formFooter, notify, table, labels, action, type Row } from './ui';
import { renderInventory, renderEditor } from './vehicles';
import { renderUsers, renderWhatsApp } from './settings';

const app = document.querySelector<HTMLDivElement>('#app')!;
let user: Row | null = null;
let renderVersion = 0;
const allowed = (permission: string) => user?.permissions.includes(permission);
const navigation = [
  ['summary','Resumen','inventory:read'], ['vehicles','Vehículos','inventory:read'],
  ['mas-vendidos','Más vendidos','inventory:write'],
  ['contact','WhatsApp comercial','contact:write'], ['users','Usuarios y permisos','users:write'], ['settings','Mi cuenta',''],
];

function showLogin() {
  unmount();
  user = null;
  renderVersion++;
  app.innerHTML = `<main class="login"><section class="login-brand"><a class="wordmark" href="#">CARS MOTION</a><div><p class="eyebrow">Administración</p><h1>Tu concesionaria,<br>en un solo lugar.</h1><p>Inventario, publicaciones y contacto comercial.</p></div><span>Gestión de vehículos nuevos y usados</span></section><section class="login-form"><div><p class="eyebrow">Acceso del equipo</p><h2>Bienvenido de nuevo</h2><p>Ingresá con tu cuenta administrativa.</p><form id="login-form">${field({ name:'email',label:'Correo electrónico',type:'email',required:true })}${field({ name:'password',label:'Contraseña',type:'password',required:true })}${formFooter('Ingresar')}</form><p class="hint">Si necesitás recuperar el acceso, contactá al responsable del servidor.</p></div></section></main>`;
  const form = app.querySelector<HTMLFormElement>('form')!;
  form.querySelector<HTMLInputElement>('[name=password]')!.autocomplete = 'current-password';
  bindForm(form, async () => {
    const data = new FormData(form);
    await api('auth/login','POST',{ email: data.get('email'), password: data.get('password') });
    await loadSession();
  });
}

function showPortableSetup(token: string) {
  app.innerHTML = `<main class="login"><section class="login-brand"><span class="wordmark">CARS MOTION</span><div><p class="eyebrow">Administración</p><h1>Configurá tu panel.</h1><p>Creá tu cuenta para cargar vehículos y publicarlos en el catálogo.</p></div></section><section class="login-form"><div><h2>Crear cuenta de administrador</h2><form id="setup-form">${field({name:'name',label:'Nombre',required:true,maxLength:120})}${field({name:'email',label:'Correo electrónico',type:'email',required:true,maxLength:254})}${field({name:'password',label:'Contraseña',type:'password',required:true,help:'Usá al menos 12 caracteres.'})}${field({name:'confirm',label:'Repetir contraseña',type:'password',required:true})}${formFooter('Crear cuenta')}</form></div></section></main>`;
  const form = app.querySelector<HTMLFormElement>('#setup-form')!;
  bindForm(form, async () => {
    const values = new FormData(form);
    if (values.get('password') !== values.get('confirm')) throw new Error('Las contraseñas deben coincidir.');
    const email = values.get('email');
    const password = values.get('password');
    await api('portable/setup','POST',{token,name:values.get('name'),email,password});
    history.replaceState(null,'',location.pathname);
    showLogin();
    try {
      await api('auth/login','POST',{email,password});
      await loadSession();
    } catch {
      notify('Cuenta creada. Ingresá con tu correo y contraseña.');
    }
  });
}

function passwordForm(main: HTMLElement) {
  main.innerHTML = `<header class="page-head"><div><p class="eyebrow">Mi cuenta</p><h1>Seguridad de acceso</h1></div></header><section class="panel narrow"><h2>Cambiar contraseña</h2><p>${user?.must_change_password ? 'Elegí una contraseña propia para habilitar el acceso al panel.' : 'Al guardar, se cerrarán todas tus sesiones.'}</p><form>${field({name:'current_password',label:'Contraseña actual',type:'password',required:true})}${field({name:'password',label:'Nueva contraseña',type:'password',required:true,help:'Usá al menos 12 caracteres.'})}${field({name:'confirm',label:'Repetir nueva contraseña',type:'password',required:true})}${formFooter('Actualizar contraseña')}</form></section>`;
  const form = main.querySelector<HTMLFormElement>('form')!;
  form.querySelector<HTMLInputElement>('[name=current_password]')!.autocomplete = 'current-password';
  bindForm(form, async () => {
    const data = new FormData(form);
    if (data.get('password') !== data.get('confirm')) throw new Error('Las contraseñas nuevas deben coincidir.');
    await api('admin/password','POST',{ current_password:data.get('current_password'),password:data.get('password') });
    showLogin();
    notify('Contraseña actualizada. Ingresá nuevamente.');
  });
}

function unmount() {
  window.dispatchEvent(new Event('admin-unmount'));
  app.classList.remove('menu-open');
  window.scrollTo(0, 0);
}

function bindNavigation(main: HTMLElement) {
  const sidebar = app.querySelector<HTMLElement>('#side-menu')!;
  const toggle = app.querySelector<HTMLButtonElement>('#menu-toggle')!;
  const close = app.querySelector<HTMLButtonElement>('#menu-close')!;
  const workspace = app.querySelector<HTMLElement>('.workspace')!;
  const skip = app.querySelector<HTMLAnchorElement>('.skip')!;
  const mobile = matchMedia('(max-width: 900px)');

  function setOpen(open: boolean) {
    sidebar.inert = mobile.matches && !open;
    workspace.inert = skip.inert = open;
    app.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    sidebar.setAttribute('role', open ? 'dialog' : 'complementary');
    if (open) {
      sidebar.setAttribute('aria-modal', 'true');
      close.focus();
    } else {
      sidebar.removeAttribute('aria-modal');
      if (mobile.matches) toggle.focus({ preventScroll: true });
    }
  }
  function resize() {
    const restore = sidebar.contains(document.activeElement);
    sidebar.inert = mobile.matches;
    if (app.classList.contains('menu-open')) setOpen(false);
    if (restore && mobile.matches) toggle.focus({ preventScroll: true });
  }
  resize();
  mobile.addEventListener('change', resize);
  window.addEventListener('admin-unmount', () => mobile.removeEventListener('change', resize), { once: true });
  skip.onclick = event => {
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  };
  toggle.onclick = () => setOpen(true);
  close.onclick = () => setOpen(false);
  app.querySelector<HTMLElement>('.menu-shade')!.onclick = () => setOpen(false);
  sidebar.onclick = event => {
    if (mobile.matches && (event.target as Element).closest('a')) setOpen(false);
  };
  sidebar.onkeydown = event => {
    if (!mobile.matches) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Tab') {
      const last = sidebar.querySelector<HTMLButtonElement>('#logout')!;
      if (event.shiftKey && document.activeElement === close || !event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : close).focus();
      }
    }
  };
}

async function render() {
  if (!user) return;
  const version = ++renderVersion;
  unmount();
  const [page, id, section] = (location.hash.slice(1) || 'summary').split('/');
  app.innerHTML = `<a class="skip" href="#workspace">Saltar al contenido</a>
    <div class="menu-shade" aria-hidden="true"></div>
    <aside class="sidebar" id="side-menu" aria-label="Menú administrativo">
      <button id="menu-close" type="button" aria-label="Cerrar menú">Cerrar</button>
      <a class="wordmark" href="#summary">CARS MOTION</a>
      <span class="sidebar-caption">Administración</span>
      <nav aria-label="Menú administrativo">${navigation.filter(([, , permission]) => !permission || allowed(permission)).map(([key,title]) => `<a href="#${key}" ${page === key ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav>
      <div class="account"><strong>${escape(user.name)}</strong><small>${labels[user.role_id]}</small><button id="logout" type="button">Cerrar sesión</button></div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <button type="button" id="menu-toggle" aria-expanded="false" aria-controls="side-menu" aria-label="Abrir menú">Menú</button>
        <span>Panel de la concesionaria</span><a class="secondary" href="/" target="_blank" rel="noopener">Ver página</a>
      </header>
      <main id="workspace" tabindex="-1" data-user-id="${escape(user.id)}"><p role="status">Cargando…</p></main>
    </div>`;
  app.querySelector<HTMLButtonElement>('#logout')!.onclick = () => action(async () => { await api('admin/logout','POST'); showLogin(); });
  const main = app.querySelector<HTMLElement>('main#workspace')!;
  bindNavigation(main);
  if (version > 1) main.focus({ preventScroll: true });
  try {
    if (user.must_change_password || page === 'settings') return passwordForm(main);
    if (page === 'new-vehicle') await renderEditor(main, null, !!allowed('inventory:write'), !!allowed('catalog:write'));
    else if (page === 'vehicles') {
      if (id && section === 'configurador') {
        const { renderConfigurator } = await import('./configurator');
        if (version !== renderVersion) return;
        await renderConfigurator(main, id, !!allowed('catalog:write'), !!allowed('inventory:write'));
      } else if (id) await renderEditor(main, id, !!allowed('inventory:write'), !!allowed('catalog:write'));
      else await renderInventory(main, !!allowed('inventory:write'));
    } else if (page === 'mas-vendidos' && allowed('inventory:write')) {
      const { renderShowcase } = await import('./showcase');
      if (version === renderVersion) await renderShowcase(main);
    } else if (page === 'contact') await renderWhatsApp(main);
    else if (page === 'users') await renderUsers(main, user.id);
    else {
      const { counts, recent } = await api('admin/dashboard');
      if (version !== renderVersion) return;
      const names: Record<string, string> = { total:'Total de vehículos',published:'Publicados',new:'Nuevos',used:'Usados',available:'Disponibles',out_of_stock:'Fuera de stock',featured:'Destacados' };
      main.innerHTML = `<header class="page-head"><div><h1>Resumen</h1></div>${allowed('inventory:write') ? '<a class="primary" href="#new-vehicle">Agregar vehículo</a>' : ''}</header><div class="metrics">${Object.entries(names).map(([key,label]) => `<article class="metric"><span>${label}</span><strong>${counts[key]}</strong></article>`).join('')}</div><section class="panel"><div class="section-head"><h2>Actividad reciente</h2><a href="#vehicles">Ver inventario</a></div>${table(['Fecha','Operación','Vehículo'],recent.map((item: Row) => [escape(new Date(item.created_at).toLocaleString('es-AR')),escape(({ 'vehicle.create':'Vehículo agregado','vehicle.update':'Vehículo actualizado','vehicle.duplicate':'Borrador duplicado','vehicle.delete':'Vehículo eliminado','photo.create':'Fotografía agregada','photo.update':'Galería actualizada','photo.delete':'Fotografía eliminada' } as Row)[item.action] || 'Actualización del inventario'),item.vehicle ? `<a href="#vehicles/${escape(item.entity_id)}">${escape(item.vehicle || 'Ver vehículo')}</a>` : 'Unidad eliminada']))}</section>`;
    }
  } catch (error) {
    if (version === renderVersion && user) main.innerHTML = `<div class="empty"><h1>No se pudo cargar esta sección</h1><p>${escape((error as Error).message)}</p><button id="retry">Volver a intentar</button></div>`;
    main.querySelector<HTMLButtonElement>('#retry')?.addEventListener('click', () => render());
  }
}

async function loadSession() {
  try { user = await api('admin/session'); await render(); }
  catch (error) {
    if ((error as Row).status === 401) return; // api already displayed the sign-in form.
    unmount();
    app.innerHTML = '<main class="panel narrow"><h1>No se pudo abrir el panel</h1><p>Revisá la conexión y volvé a intentar.</p><button type="button">Volver a intentar</button></main>';
    const retry = app.querySelector('button')!;
    retry.onclick = () => { retry.disabled = true; void loadSession(); };
    retry.focus();
  }
}
history.scrollRestoration = 'manual';
window.addEventListener('hashchange', () => render());
window.addEventListener('session-expired', showLogin);
const setup = /^#configurar\/([0-9a-f]{64})$/.exec(location.hash);
if (setup) showPortableSetup(setup[1]);
else await loadSession();
