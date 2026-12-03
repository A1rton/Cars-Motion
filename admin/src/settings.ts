import { api, action, escape, field, formFooter, bindForm, readFields, notify, table, labels, options, type Row, type Field } from './ui';

async function taxonomy(container: HTMLElement, resource: string) {
  const [items,brands,models] = await Promise.all([api('admin/' + resource),api('admin/brands'),api('admin/models')]);
  const titles: Row = {brands:'Marcas',models:'Modelos',versions:'Versiones',categories:'Carrocerías',branches:'Sucursales'};
  const fields: Field[] = [
    {name:'name',label:'Nombre',required:true},
    ...(resource === 'models' ? [{name:'brand_id',label:'Marca',required:true,options:brands.map((brand: Row) => [brand.id,brand.name])}] : []),
    ...(resource === 'versions' ? [{name:'model_id',label:'Modelo',required:true,options:models.map((model: Row) => [model.id,model.name])}] : []),
    ...(resource === 'branches' ? [
      {name:'address',label:'Dirección'},{name:'whatsapp',label:'WhatsApp',help:'Número internacional con + y código de país.'},{name:'hours',label:'Horarios',type:'textarea'},
    ] : [{name:'sort_order',label:'Orden de presentación',type:'number',min:'0',step:'1',required:true}]),
    {name:'active',label:'Activo',type:'checkbox'},
  ];
  container.innerHTML = `<div class="section-head"><h2>${titles[resource]}</h2><button id="add-record" class="primary">Agregar</button></div>${table(['Nombre','Identificador','Estado',''],items.map((item: Row) => [
    (item.logo ? '<img class="brand-logo" src="' + escape(item.logo) + '" alt="">' : '') + escape(item.name),escape(item.id),item.active ? 'Activo' : 'Inactivo',`<button data-edit="${escape(item.id)}">Editar</button>`,
  ]))}<dialog class="edit-dialog"><div class="dialog-head"><h2></h2><button id="close-dialog" aria-label="Cerrar">Cerrar</button></div><div class="dialog-content"></div></dialog>`;
  const dialog = container.querySelector<HTMLDialogElement>('dialog')!;
  container.querySelector<HTMLButtonElement>('#close-dialog')!.onclick = () => dialog.close();
  function edit(row?: Row) {
    const creating = !row;
    const data = row || {active:true,sort_order:0};
    const formFields: Field[] = [...(creating ? [{name:'id',label:'Identificador',required:true,help:'Permanente. Minúsculas, números y guiones.'}] : []),...fields];
    dialog.querySelector('h2')!.textContent = creating ? 'Agregar registro' : 'Editar ' + data.name;
    dialog.querySelector('.dialog-content')!.innerHTML = `<form id="record-form"><div class="form-grid">${formFields.map(spec => field(spec,data[spec.name])).join('')}</div>${formFooter()}</form>${resource === 'brands' && !creating ? `<section class="logo-upload"><h3>Logotipo</h3><form id="logo-form"><label>Archivo PNG, JPEG o WebP<input name="logo" type="file" accept="image/png,image/jpeg,image/webp" required></label>${formFooter('Guardar logotipo')}</form>${data.photo_id ? '<button id="remove-logo" class="danger">Eliminar logotipo</button>' : ''}</section>` : ''}`;
    const form = dialog.querySelector<HTMLFormElement>('#record-form')!;
    bindForm(form, async () => {
      const values = readFields(form,formFields);
      if (!creating) values.revision = data.revision;
      await api('admin/' + resource + (creating ? '' : '/' + data.id),creating ? 'POST' : 'PUT',values);
      dialog.close();
      notify('Registro guardado.');
      await taxonomy(container,resource);
    });
    const logo = dialog.querySelector<HTMLFormElement>('#logo-form');
    if (logo) bindForm(logo, async () => {
      const file = new FormData(logo).get('logo') as File;
      const body = new FormData();
      body.append('file',file);
      await api('admin/brands/' + data.id + '/photos?' + new URLSearchParams({revision:String(data.revision),alt:'Logotipo de ' + data.name}),'POST',body);
      dialog.close();
      notify('Logotipo actualizado.');
      await taxonomy(container,resource);
    });
    dialog.querySelector<HTMLButtonElement>('#remove-logo')?.addEventListener('click', () => action(async () => {
      if (!confirm('¿Eliminar el logotipo de esta marca?')) return;
      await api('admin/photos/' + data.photo_id,'DELETE',{revision:data.revision});
      dialog.close();
      await taxonomy(container,resource);
    }));
    dialog.showModal();
  }
  container.querySelector<HTMLButtonElement>('#add-record')!.onclick = () => edit();
  container.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach(button => { button.onclick = () => edit(items.find((item: Row) => item.id === button.dataset.edit)); });
}

export async function renderCatalog(main: HTMLElement, section?: string) {
  const initialResource = section === 'models' ? 'models' : 'brands';
  main.innerHTML = `<header class="page-head"><div><p class="eyebrow">Catálogo comercial</p><h1>Marcas y modelos</h1><p>Definí los modelos y versiones a los que pertenece cada unidad.</p></div></header><div class="tabs" role="group" aria-label="Entidades del catálogo">${[['brands','Marcas'],['models','Modelos'],['versions','Versiones'],['categories','Carrocerías']].map(([id,label],index) => `<button data-resource="${id}" aria-pressed="${index === 0}">${label}</button>`).join('')}</div><section class="panel" id="taxonomy"></section>`;
  const container = main.querySelector<HTMLElement>('#taxonomy')!;
  main.querySelectorAll<HTMLButtonElement>('[data-resource]').forEach(button => { button.onclick = () => action(async () => {
    main.querySelectorAll('[data-resource]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    await taxonomy(container,button.dataset.resource!);
  }); });
  main.querySelectorAll<HTMLButtonElement>('[data-resource]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.resource === initialResource));
  });
  await taxonomy(container,initialResource);
}

export async function renderContact(main: HTMLElement) {
  const data = await api('admin/contact');
  const fields: Field[] = [
    {name:'business_name',label:'Nombre comercial',required:true},{name:'whatsapp',label:'WhatsApp principal',help:'Formato internacional. Incluí +, código de país y número completo.'},
    {name:'phone',label:'Teléfono comercial',help:'Formato internacional.'},{name:'email',label:'Correo electrónico',type:'email'},
    {name:'address',label:'Dirección'},{name:'hours',label:'Horarios de atención',type:'textarea'},
    {name:'message_new',label:'Mensaje para vehículos nuevos',type:'textarea',required:true},
    {name:'message_used',label:'Mensaje para vehículos usados',type:'textarea',required:true},
  ];
  main.innerHTML = `<header class="page-head"><div><p class="eyebrow">Atención comercial</p><h1>Contacto y WhatsApp</h1><p>Los datos se publican a través de la API al guardarlos.</p></div></header><section class="panel"><form><div class="form-grid">${fields.map(spec => field(spec,data[spec.name])).join('')}</div><p class="hint">Variables disponibles en los mensajes — {marca}, {modelo}, {version}, {anio}, {kilometraje}, {precio}, {enlace}, {id}.</p>${formFooter()}</form></section><section id="branches" class="panel"></section>`;
  const form = main.querySelector<HTMLFormElement>('form')!;
  bindForm(form, async () => {
    await api('admin/contact','PUT',{...readFields(form,fields),revision:data.revision});
    notify('Contacto actualizado.');
    await renderContact(main);
  });
  await taxonomy(main.querySelector<HTMLElement>('#branches')!,'branches');
}

export async function renderUsers(main: HTMLElement, currentId: string) {
  const [users,roles] = await Promise.all([api('admin/users'),api('admin/roles')]);
  main.innerHTML = `<header class="page-head"><div><p class="eyebrow">Equipo</p><h1>Usuarios y permisos</h1><p>Administrá el acceso de las personas de la concesionaria.</p></div><button class="primary" id="add-user">Agregar empleado</button></header><section class="panel">${table(['Nombre','Correo','Rol','Estado',''],users.map((user: Row) => [escape(user.name),escape(user.email),labels[user.role_id],user.active ? 'Activo' : 'Inactivo',`<button data-user="${user.id}" ${user.id === currentId ? 'disabled' : ''}>Editar</button>`]))}</section><section class="panel"><h2>Permisos por rol</h2><p>Los cambios revocan las sesiones de los empleados de ese rol.</p><div id="roles" class="form-grid"></div></section><dialog class="edit-dialog"><div class="dialog-head"><h2>Cuenta administrativa</h2><button id="close-user">Cerrar</button></div><div class="dialog-content"></div></dialog>`;
  const dialog = main.querySelector<HTMLDialogElement>('dialog')!;
  main.querySelector<HTMLButtonElement>('#close-user')!.onclick = () => dialog.close();
  function edit(user?: Row) {
    const fields: Field[] = [
      {name:'name',label:'Nombre',required:true},
      ...(!user ? [{name:'email',label:'Correo electrónico',type:'email',required:true},{name:'password',label:'Contraseña inicial',type:'password',required:true,help:'Compartila de manera privada. El empleado deberá cambiarla al ingresar.'}] : []),
      {name:'role_id',label:'Rol',options:options('seller','admin','superadmin')},
      ...(user ? [{name:'active',label:'Cuenta activa',type:'checkbox'}] : []),
    ];
    dialog.querySelector('.dialog-content')!.innerHTML = `<form>${fields.map(spec => field(spec,user?.[spec.name])).join('')}${formFooter()}</form>`;
    const form = dialog.querySelector<HTMLFormElement>('form')!;
    bindForm(form, async () => {
      const values = readFields(form,fields);
      if (user) values.revision = user.revision;
      if (user && !confirm('¿Confirmás actualizar la cuenta y cerrar sus sesiones?')) return;
      await api('admin/users' + (user ? '/' + user.id : ''),user ? 'PUT' : 'POST',values);
      dialog.close();
      notify('Cuenta guardada.');
      await renderUsers(main,currentId);
    });
    dialog.showModal();
  }
  main.querySelector<HTMLButtonElement>('#add-user')!.onclick = () => edit();
  main.querySelectorAll<HTMLButtonElement>('[data-user]').forEach(button => { button.onclick = () => edit(users.find((user: Row) => user.id === button.dataset.user)); });
  const permissionNames: Row = { 'inventory:read':'Consultar inventario', 'inventory:write':'Modificar inventario y fotos', 'catalog:write':'Gestionar marcas y modelos', 'contact:write':'Modificar contacto y sucursales', 'audit:read':'Consultar auditoría' };
  const roleContainer = main.querySelector<HTMLElement>('#roles')!;
  for (const role of roles.filter((role: Row) => role.role_id !== 'superadmin')) {
    const form = document.createElement('form');
    form.innerHTML = `<h3>${labels[role.role_id]}</h3>${Object.entries(permissionNames).map(([permission,label]) => `<label class="inline-check"><input name="permission" type="checkbox" value="${permission}" ${role.permissions.includes(permission) ? 'checked' : ''} ${permission === 'inventory:read' ? 'disabled' : ''}>${label}</label>`).join('')}${formFooter('Guardar permisos')}`;
    bindForm(form, async () => {
      if (!confirm('¿Confirmás actualizar los permisos de este rol?')) return;
      await api('admin/roles/' + role.role_id,'PUT',{permissions:['inventory:read',...new FormData(form).getAll('permission')]});
      notify('Permisos actualizados.');
      await renderUsers(main,currentId);
    });
    roleContainer.append(form);
  }
}
