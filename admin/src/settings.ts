import { api, escape, field, formFooter, bindForm, readFields, notify, table, labels, options, type Row, type Field } from './ui';

export async function renderUsers(main: HTMLElement, currentId: string) {
  const [users,roles] = await Promise.all([api('admin/users'),api('admin/roles')]);
  main.innerHTML = `<header class="page-head"><h1>Usuarios y permisos</h1><button class="primary" id="add-user">Agregar empleado</button></header>
    ${table(['Nombre','Correo','Rol','Estado','Acción'], users.map((user: Row) => [
      `<strong>${escape(user.name)}</strong>`,
      escape(user.email),
      labels[user.role_id],
      user.active ? 'Activo' : 'Inactivo',
      user.id === currentId ? 'Tu cuenta' : `<button data-user="${escape(user.id)}">Editar</button>`,
    ]), 'users')}
    <section class="panel"><h2>Permisos por rol</h2><p>Los cambios revocan las sesiones de los empleados de ese rol.</p><div id="roles" class="form-grid"></div></section>
    <dialog class="edit-dialog" aria-labelledby="account-title">
      <div class="dialog-head"><h2 id="account-title">Cuenta administrativa</h2><button id="close-user">Cerrar</button></div>
      <div class="dialog-content"></div>
    </dialog>`;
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
      const opener = user ? `[data-user="${CSS.escape(user.id)}"]` : '#add-user';
      main.querySelector<HTMLButtonElement>(opener)?.focus();
    });
    dialog.showModal();
  }
  main.querySelector<HTMLButtonElement>('#add-user')!.onclick = () => edit();
  main.querySelectorAll<HTMLButtonElement>('[data-user]').forEach(button => { button.onclick = () => edit(users.find((user: Row) => user.id === button.dataset.user)); });
  const permissionNames: Row = { 'inventory:read':'Consultar inventario', 'inventory:write':'Modificar inventario y fotos', 'catalog:write':'Gestionar marcas, modelos y configuradores', 'contact:write':'Modificar contacto y sucursales', 'audit:read':'Consultar auditoría' };
  const roleContainer = main.querySelector<HTMLElement>('#roles')!;
  for (const role of roles.filter((role: Row) => role.role_id !== 'superadmin')) {
    const form = document.createElement('form');
    form.dataset.role = role.role_id;
    form.innerHTML = `<h3>${labels[role.role_id]}</h3>${Object.entries(permissionNames).map(([permission,label]) => `<label class="inline-check"><input name="permission" type="checkbox" value="${permission}" ${role.permissions.includes(permission) ? 'checked' : ''} ${permission === 'inventory:read' ? 'disabled' : ''}>${label}</label>`).join('')}${formFooter('Guardar permisos')}`;
    bindForm(form, async () => {
      const permissions = ['inventory:read', ...new FormData(form).getAll('permission').map(String)];
      if (!confirm('¿Guardar los permisos de ' + labels[role.role_id] + '? Si cambiaron, sus empleados deberán volver a ingresar.')) return;
      try {
        const result = await api('admin/roles/' + role.role_id,'PUT',{permissions,expected:role.permissions});
        role.permissions = permissions;
        notify(result.changed ? 'Permisos actualizados.' : 'Los permisos ya estaban guardados.');
      } catch (error) {
        if ((error as Row).status !== 409) throw error;
        const fresh = (await api('admin/roles')).find((item:Row) => item.role_id === role.role_id);
        if (!fresh) throw error;
        role.permissions = fresh.permissions;
        const names = fresh.permissions.map((key:string) => permissionNames[key]).join(', ');
        throw Error('El rol cambió en otra sesión. Permisos vigentes: ' + names + '. Revisá tu selección antes de volver a guardar.');
      }
    });
    roleContainer.append(form);
  }
}

export async function renderWhatsApp(main: HTMLElement) {
  const [contact, branches] = await Promise.all([api('admin/contact'), api('admin/branches')]);
  main.innerHTML = '<header class="page-head"><div><h1>WhatsApp comercial</h1><p>Las consultas de una unidad se dirigen a su sucursal. Si la sucursal no tiene número, se usa el principal.</p></div></header>';
  function numberForm(title: string, value: string | null, save: (phone: string | null) => Promise<void>) {
    const section = document.createElement('section');
    section.className = 'panel narrow';
    section.innerHTML = `<h2>${escape(title)}</h2><form><label>Número de WhatsApp<input name="whatsapp" type="tel" autocomplete="tel" placeholder="+549…" pattern="\\+[1-9][0-9]{7,14}" value="${escape(value)}"></label><p class="hint">Incluí el signo +, el código del país y el número completo.</p>${formFooter('Guardar número')}</form>`;
    const form = section.querySelector('form')!;
    bindForm(form, async () => {
      await save(String(new FormData(form).get('whatsapp') ?? '').trim() || null);
      notify('Número de WhatsApp actualizado.');
    });
    main.append(section);
  }
  numberForm('Número principal', contact.whatsapp, async whatsapp => {
    const {business_name, phone, email, address, hours, message_new, message_used, revision} = contact;
    await api('admin/contact', 'PUT', {business_name, phone, email, address, hours, message_new, message_used, revision, whatsapp});
    contact.revision++;
  });
  for (const branch of branches.filter((item: Row) => item.active)) {
    numberForm(branch.name, branch.whatsapp, async whatsapp => {
      const {name, active, address, hours, revision} = branch;
      await api('admin/branches/' + encodeURIComponent(branch.id), 'PUT', {name, active, address, hours, revision, whatsapp});
      branch.revision++;
    });
  }
}
