import { openDraft } from './draft';
import { api, action, escape, field, formFooter, bindForm, readFields, notify, table, money, labels, options, type Field, type Row } from './ui';
import { bindFeatures, readFeatures, renderFeatures } from './vehicle-features';

const pageSize = 15;

function inventoryRows(items: Row[], writable: boolean) {
  return table(['Vehículo','Unidad','Precio','Disponibilidad','Publicación','Acción'], items.map(row => [
    `<div class="vehicle-cell">
      ${row.images[0] ? '<img loading="lazy" src="' + escape(row.images[0].small) + '" alt="">' : '<span class="photo-empty">Sin imagen</span>'}
      <div><strong>${escape(row.brand_name)} ${escape(row.name)}</strong><small>${escape(row.version)}</small></div>
    </div>`,
    labels[row.condition] + (row.year ? ' · ' + escape(row.year) : ''),
    `<strong>${escape(money(row.price,row.currency))}</strong>`,
    `<span class="status ${escape(row.availability)}">${labels[row.availability]}</span>`,
    `<span class="status ${escape(row.publication)}">${labels[row.publication]}</span>`,
    `<a class="table-link" href="#vehicles/${escape(row.id)}" aria-label="${writable ? 'Editar' : 'Consultar'} ${escape([row.brand_name,row.name,row.version,row.internal_code].filter(Boolean).join(' '))}">${writable ? 'Editar' : 'Consultar'}</a>`,
  ]), 'inventory');
}

export async function renderInventory(main: HTMLElement, writable: boolean) {
  const brands = await api('admin/brands');
  if (!main.isConnected) return;
  const filters: Field[] = [
    { name:'brand',label:'Marca',options:[['','Todas'],...brands.map((brand: Row) => [brand.id,brand.name])] },
    { name:'condition',label:'Condición',options:[['','Todas'],...options('new','used')] },
    { name:'availability',label:'Disponibilidad',options:[['','Todas'],...options('available','out_of_stock')] },
    { name:'publication',label:'Publicación',options:[['','Todas'],...options('draft','published','archived')] },
    { name:'currency',label:'Moneda',options:[['','Todas'],['ARS','ARS'],['USD','USD']] },
    { name:'sort',label:'Ordenar por',options:[['recent','Última modificación'],['name','Marca y modelo'],['price_asc','Menor precio'],['price_desc','Mayor precio']] },
  ];
  main.innerHTML = `<header class="page-head inventory-head"><h1>Vehículos</h1>${writable ? '<a href="#new-vehicle" class="primary">Agregar vehículo</a>' : ''}</header>
    <form class="filters" role="search">
      <div class="filter-bar">
        <input type="search" name="search" maxlength="150" id="field-search" aria-label="Buscar vehículos" placeholder="Marca o modelo" autocomplete="off">
        <button type="button" id="filter-toggle" aria-controls="advanced-filters" aria-expanded="false">Filtros</button>
      </div>
      <div id="advanced-filters" hidden>${filters.map(spec => field(spec)).join('')}</div>
      <div class="filter-summary" hidden><span id="active-filters"></span><button type="button" id="clear-filters">Limpiar</button></div>
    </form>
    <p role="status" class="result-count" tabindex="-1"></p><div id="inventory-results"></div>`;
  const form = main.querySelector<HTMLFormElement>('.filters')!;
  const search = form.querySelector<HTMLInputElement>('input[type=search]')!;
  const controls = Array.from(form.querySelectorAll('select'));
  const sort = form.querySelector<HTMLSelectElement>('[name=sort]')!;
  const currency = form.querySelector<HTMLSelectElement>('[name=currency]')!;
  const toggle = form.querySelector<HTMLButtonElement>('#filter-toggle')!;
  const advanced = form.querySelector<HTMLElement>('#advanced-filters')!;
  const summary = form.querySelector<HTMLElement>('.filter-summary')!;
  const status = main.querySelector<HTMLElement>('.result-count')!;
  const result = main.querySelector<HTMLElement>('#inventory-results')!;

  const key = 'carsmotion:inventory:' + main.dataset.userId;
  let previous = new URLSearchParams();
  try { previous = new URLSearchParams(sessionStorage.getItem(key) || ''); } catch { /* Storage may be disabled. */ }
  let page = Math.min(100000, Math.max(1, Number(previous.get('page')) || 1));
  search.value = (previous.get('search') || '').slice(0, search.maxLength);
  for (const select of controls) {
    const value = previous.get(select.name);
    if (value && Array.from(select.options).some(option => option.value === value)) select.value = value;
  }
  function setExpanded(expanded: boolean) {
    advanced.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
  }
  setExpanded(previous.has('expanded'));
  toggle.onclick = () => setExpanded(advanced.hidden);
  function query() {
    const params = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    new FormData(form).forEach((value,name) => { if (value) params.set(name, String(value)); });
    return params;
  }
  function remember() {
    const state = query();
    if (!advanced.hidden) state.set('expanded','1');
    state.set('scroll', String(window.scrollY));
    try { sessionStorage.setItem(key,state.toString()); } catch { /* Private browsing. */ }
  }
  let request: AbortController | undefined;
  let debounce: ReturnType<typeof setTimeout>;
  function cancel() {
    clearTimeout(debounce);
    request?.abort();
  }
  window.addEventListener('pagehide', remember);
  window.addEventListener('admin-unmount', () => {
    remember();
    cancel();
    window.removeEventListener('pagehide', remember);
  }, { once: true });

  function describeFilters() {
    // Price ordering is meaningful only within one currency.
    if (!currency.value && sort.value.startsWith('price')) sort.value = 'recent';
    for (const option of sort.options) {
      if (option.value.startsWith('price')) {
        option.disabled = !currency.value;
        option.label = option.text + (!currency.value ? ' (elegí moneda)' : '');
      }
    }
    const active = controls.filter(select => select.selectedIndex > 0);
    toggle.textContent = active.length ? `Filtros (${active.length})` : 'Filtros';
    summary.hidden = !active.length && !search.value;
    summary.querySelector('#active-filters')!.textContent = active.map(select => select.selectedOptions[0].text).join(' · ');
  }

  async function load(mode: 'restore' | 'page' | 'filter'): Promise<void> {
    cancel();
    describeFilters();
    request = new AbortController();
    const { signal } = request;
    result.setAttribute('aria-busy', 'true');
    status.textContent = 'Buscando…';
    try {
      const data = await api('admin/vehicles?' + query(), 'GET', undefined, signal);
      if (signal.aborted || !main.isConnected) return;
      const pages = Math.max(1, Math.ceil(data.total / pageSize));
      if (page > pages) {
        page = pages;
        return load(mode);
      }
      status.textContent = data.total === 1 ? '1 vehículo encontrado' : data.total + ' vehículos encontrados';
      result.innerHTML = !data.total && !summary.hidden
        ? '<div class="empty">Probá con otra búsqueda o quitá algún filtro.</div>'
        : inventoryRows(data.items, writable) + (pages > 1 ? `<nav class="pagination" aria-label="Páginas del inventario">
          <button id="previous" ${page === 1 ? 'disabled' : ''}>Anterior</button>
          <span>Página ${page} de ${pages}</span>
          <button id="next" ${page >= pages ? 'disabled' : ''}>Siguiente</button>
        </nav>` : '');
      if (mode === 'restore') window.scrollTo(0, Number(previous.get('scroll')) || 0);
      if (mode === 'page') {
        status.focus({ preventScroll: true });
        status.scrollIntoView({ block: 'start' });
      }
    } catch {
      if (signal.aborted) return;
      status.textContent = 'No se pudo consultar el inventario.';
      result.innerHTML = '<button id="retry-inventory">Reintentar</button>';
    } finally {
      if (!signal.aborted) result.setAttribute('aria-busy', 'false');
    }
  }
  result.onclick = event => {
    const id = (event.target as Element).closest('button')?.id;
    if (id && result.getAttribute('aria-busy') !== 'true') {
      if (id === 'previous') page--;
      if (id === 'next') page++;
      void load('page');
    }
  };
  function filter(delay: number) {
    cancel();
    page = 1;
    describeFilters();
    result.setAttribute('aria-busy', 'true');
    debounce = setTimeout(() => load('filter'), delay);
  }
  search.oninput = () => filter(300);
  controls.forEach(select => { select.onchange = () => filter(0); });
  form.onsubmit = event => { event.preventDefault(); filter(0); };
  form.querySelector<HTMLButtonElement>('#clear-filters')!.onclick = () => {
    form.reset();
    search.focus();
    filter(0);
  };
  await load('restore');
}

const nullableBoolean: [string,string][] = [['','Sin confirmar'],['true','Sí'],['false','No']];
const numberField = (name: string, label: string, max?: string): Field => ({name,label,type:'number',min:'0',step:'1',max});

export async function renderEditor(main: HTMLElement, id: string | null, writable: boolean, catalogWritable: boolean) {
  const creating = id === null;
  const [row,models,versions,categories,brands,branches] = await Promise.all([
    creating ? Promise.resolve({ condition:'new',publication:'draft',availability:'available',specifications:{},images:[] } as Row) : api('admin/vehicles/' + id),
    api('admin/models'),api('admin/versions'),api('admin/categories'),api('admin/brands'),api('admin/branches'),
  ]);
  const draft=writable ? await openDraft(main,creating?'new':'vehicle',id ?? 'new',row.revision ?? 0) : null;
  if(!main.isConnected) return;
  const restored=draft?.data;
  const removed:string[]=restored?.removed ?? [];
  const originals:Row[]=row.images;
  const images:Row[]=restored?.images ?? originals.map(({id,alt,real_unit,cover})=>({id,alt,real_unit,cover}));
  const identity: Field[] = [
    { name:'brand',label:'Marca',required:true,maxLength:120,suggestions:brands.filter((brand:Row)=>brand.active).map((brand: Row) => brand.name) },
    { name:'model',label:'Modelo',required:true,maxLength:120,suggestions:[] },
    { name:'version',label:'Versión',maxLength:120,suggestions:[] },
  ];
  const details: Field[] = [
      { name:'availability',label:'Disponibilidad',options:options('available','out_of_stock') },
      { name:'condition',label:'Condición',required:true,options:options('new','used') },
      { ...numberField('year','Año',String(new Date().getFullYear()+2)),min:'1900' },
      numberField('mileage','Kilometraje (km)','10000000'),
      { name:'category_id',label:'Carrocería',options:[['','Sin especificar'],...categories.filter((c:Row)=>c.active || c.id===row.category_id).map((c:Row) => [c.id,c.name+(c.active?'':' (inactiva)')])] },
      { name:'color',label:'Color' },
      {...numberField('price','Precio'),step:'0.01'},
      { name:'currency',label:'Moneda',options:[['','Sin precio publicado'],['ARS','ARS'],['USD','USD']] },
  ];
  const activeBranches:Row[]=branches.filter((b:Row)=>b.active);
  const chooseBranch=activeBranches.length>1 || !!row.branch_id || (!creating && activeBranches.length===1);
  if(chooseBranch) {
    const selectable:Row[]=branches.filter((b:Row)=>b.active || b.id===row.branch_id);
    details.push({name:'branch_id',label:'Sucursal',options:[['','Contacto principal'],...selectable.map((b:Row):[string,string]=>[b.id,b.name+(b.active?'':' (inactiva)')])]});
  }
  const basicSpecs: Field[] = [
    {name:'engine',label:'Motor'},
    {name:'fuel',label:'Combustible',suggestions:['Nafta','Diésel','GNC','Híbrido','Eléctrico']},
    {name:'transmission',label:'Transmisión',suggestions:['Manual','Automática','CVT']},
    {name:'drive',label:'Tracción',suggestions:['Delantera','Trasera','Integral','4x4']},
    {...numberField('doors','Puertas','10'),min:'1'},
    {...numberField('seats','Capacidad (plazas)','100'),min:'1'},
  ];
  const advancedSpecs: Field[] = [
    numberField('power','Potencia (CV)','5000'),{name:'torque',label:'Torque (con unidad)'},{name:'consumption',label:'Consumo (con unidad)'},
    {name:'steering',label:'Dirección'},{name:'tractionControl',label:'Control de tracción',type:'boolean',options:nullableBoolean},
  ];
  const names = {brand:row.brand_name,model:row.name,version:row.version};
  const published=row.publication==='published';
  const publicationAction = published
    ? '<button type="button" id="withdraw-vehicle">Quitar del catálogo</button>'
    : '<button type="submit" value="create">'+(creating?'Crear ficha privada':'Actualizar ficha privada')+'</button>';
  const specInput = (spec: Field) => ({ ...spec, name:'spec_' + spec.name });
  const unitGrid = (fields: Field[]) => fields.map(spec => field(spec,row[spec.name])).join('');
  const specGrid = (fields: Field[]) => fields.map(spec => field(specInput(spec),row.specifications[spec.name])).join('');
  main.innerHTML = `<div class="vehicle-editor">
    <header class="page-head">
      <div><a href="#vehicles" class="back">Volver al inventario</a>
        <h1>${creating ? 'Agregar vehículo' : escape(row.brand_name + ' ' + row.name)}</h1>
        ${creating ? '' : `<p><span class="status ${escape(row.publication)}">${escape(labels[row.publication])}</span></p>`}
      </div>
      ${!creating ? `<div class="editor-actions">
        ${row.publication === 'published' ? `<a class="secondary" href="/#autos/ficha/${encodeURIComponent(row.id)}" target="_blank" rel="noopener">Ver ficha pública</a>` : ''}
        ${writable ? '<details><summary>Más acciones</summary><button id="duplicate" type="button">Duplicar como borrador</button><button id="delete-vehicle" type="button">Eliminar vehículo</button></details>' : ''}
      </div>` : ''}
    </header>
    <form id="vehicle-form"><fieldset ${writable ? '' : 'disabled'}>
      <section class="panel editor-section">
        <h2>Detalles del auto</h2>
        <div class="form-grid editor-details">
          ${identity.map(spec => field(spec,names[spec.name as keyof typeof names])).join('')}
          ${unitGrid(details)}
        </div>
        <input type="hidden" name="modelBrand" value="${escape(names.brand)}"><input type="hidden" name="versionBrand" value="${escape(names.brand)}"><input type="hidden" name="versionModel" value="${escape(names.model)}">
        <small id="identity-note" role="status"></small>
        <button type="button" id="confirm-identity" hidden>Confirmar combinación</button>
        <p id="branch-note"></p>
      </section>
      <details class="editor-more">
        <summary>Especificaciones y equipamiento</summary>
        <section class="panel editor-section"><h2>Datos técnicos</h2><div class="form-grid editor-details">${specGrid([...basicSpecs,...advancedSpecs])}</div></section>
        ${renderFeatures(restored?.features ?? row.specifications,writable)}
      </details>
      <section id="vehicle-configurator" class="panel editor-section" ${row.condition !== 'new' ? 'hidden' : ''}>
        <h2>Configurador del vehículo</h2>
        <p>${row.has_configurator ? 'Configurador habilitado.' : 'Opcional para vehículos nuevos con versión y año. Podés publicar la ficha sin configurador.'}</p>
        <small id="applied-info" hidden>El configurador usa el precio y la portada de la última ficha aplicada. Tus cambios siguen en el borrador.</small>
        ${catalogWritable ? `<button type="button" id="create-configurator" ${creating || row.condition !== 'new' ? '' : 'hidden'}>Crear ficha y configurar</button>` : ''}
        ${!creating && row.condition === 'new' ? `<a id="open-configurator" class="secondary" href="#vehicles/${encodeURIComponent(row.id)}/configurador">Configurar opciones de fábrica</a>` : ''}
      </section>
      <section class="panel editor-section" id="photos"></section>
      ${writable ? `<div class="editor-save">${formFooter(published?'Publicar cambios':'Publicar vehículo', publicationAction)}</div>` : ''}
    </fieldset></form>
  </div>`;
  const form = main.querySelector<HTMLFormElement>('#vehicle-form')!;
  const condition = form.querySelector<HTMLSelectElement>('[name=condition]')!;
  if (restored) for (const input of form.querySelectorAll<HTMLInputElement|HTMLSelectElement>('[name]')) {
    if(Object.hasOwn(restored.fields,input.name)) input.value=restored.fields[input.name];
  }
  let dirty = !!restored;
  let busy = false;
  const appliedInfo=form.querySelector<HTMLElement>('#applied-info')!;
  appliedInfo.hidden=creating || !dirty;
  function showPrivateEdit() { dirty=true; appliedInfo.hidden=creating; }
  function markDirty() { showPrivateEdit(); draft?.change(); }
  form.addEventListener('input',showPrivateEdit);
  bindFeatures(form, markDirty);
  const brandInput = form.querySelector<HTMLInputElement>('[name=brand]')!;
  const modelInput = form.querySelector<HTMLInputElement>('[name=model]')!;
  const versionInput = form.querySelector<HTMLInputElement>('[name=version]')!;
  const modelBrand=form.querySelector<HTMLInputElement>('[name=modelBrand]')!;
  const versionBrand=form.querySelector<HTMLInputElement>('[name=versionBrand]')!;
  const versionModel=form.querySelector<HTMLInputElement>('[name=versionModel]')!;
  if(restored && !Object.hasOwn(restored.fields,'modelBrand') && creating) {
    modelBrand.value=versionBrand.value=brandInput.value;
    versionModel.value=modelInput.value;
  }
  const confirmIdentity=form.querySelector<HTMLButtonElement>('#confirm-identity')!;
  const modelSuggestions = form.querySelector<HTMLDataListElement>('#suggestions-model')!;
  const versionSuggestions = form.querySelector<HTMLDataListElement>('#suggestions-version')!;
  const sameName = (name: string, value: string) => name.localeCompare(value.trim(),'es',{sensitivity:'base'}) === 0;
  function updateSuggestions() {
    const brand = brands.find((item: Row) => sameName(item.name,brandInput.value));
    const brandModels = models.filter((item: Row) => item.brand_id === brand?.id);
    const model = brandModels.find((item: Row) => sameName(item.name,modelInput.value));
    const modelVersions=versions.filter((item:Row)=>item.model_id===model?.id);
    const version=modelVersions.find((item:Row)=>sameName(item.name,versionInput.value));
    modelSuggestions.replaceChildren(...brandModels.filter((i:Row)=>i.active).map((item: Row) => new Option(item.name)));
    versionSuggestions.replaceChildren(...modelVersions.filter((i:Row)=>i.active).map((item: Row) => new Option(item.name)));
    const modelChanged=!!modelInput.value && !sameName(modelBrand.value,brandInput.value);
    const versionChanged=!!versionInput.value && (!sameName(versionBrand.value,brandInput.value) || !sameName(versionModel.value,modelInput.value));
    const review='Revisá el modelo y la versión después de cambiar la marca o el modelo. Corregilos o confirmá la combinación.';
    modelInput.setCustomValidity(modelChanged?review:'');
    versionInput.setCustomValidity(versionChanged?review:'');
    confirmIdentity.hidden=!(modelChanged || versionChanged);
    const typed=[[brandInput,brand],[modelInput,model],[versionInput,version]] as [HTMLInputElement,Row|undefined][];
    const inactive=typed.find(([input,item])=>input.value && item && !item.active);
    const newNames=typed.filter(([input,item])=>input.value.trim() && !item).map(([input])=>input.value.trim());
    form.querySelector('#identity-note')!.textContent=!confirmIdentity.hidden?review:inactive?'El dato «'+inactive[0].value+'» figura inactivo. Para publicar elegí un dato activo.'
      :newNames.length?(catalogWritable?'Al aplicar la ficha se agregarán al catálogo: ':'Elegí datos existentes del catálogo: ')+newNames.join(' · '):'';
  }
  brandInput.oninput=updateSuggestions;
  modelInput.oninput=()=>{modelBrand.value=brandInput.value; updateSuggestions();};
  versionInput.oninput=()=>{versionBrand.value=brandInput.value; versionModel.value=modelInput.value; updateSuggestions();};
  confirmIdentity.onclick=()=>{modelBrand.value=versionBrand.value=brandInput.value; versionModel.value=modelInput.value; updateSuggestions(); markDirty();};
  updateSuggestions();
  const branchSelect=form.querySelector<HTMLSelectElement>('[name=branch_id]');
  const defaultBranch=creating && activeBranches.length===1?activeBranches[0]:undefined;
  function describeBranch() {
    const selected=branchSelect?branches.find((b:Row)=>b.id===branchSelect.value):defaultBranch;
    const note=form.querySelector<HTMLElement>('#branch-note')!;
    note.textContent=selected?.active && selected.whatsapp?'Las consultas irán al WhatsApp de '+selected.name+'.':'Las consultas usarán el contacto principal de la concesionaria.';
  }
  branchSelect?.addEventListener('change',describeBranch);
  describeBranch();
  function vehicleValues() {
    const features = readFeatures(form);
    if (!features) return;
    const values = readFields(form,details);
    values.identity = readFields(form,identity);
    const specs = readFields(form,[...basicSpecs,...advancedSpecs].map(specInput));
    values.specifications = { ...Object.fromEntries(Object.entries(specs).map(([key,value]) => [key.slice(5),value])), ...features };
    if (defaultBranch) values.branch_id=defaultBranch.id;
    if (values.condition === 'new') values.mileage=0;
    return values;
  }
  const configurator = form.querySelector<HTMLElement>('#vehicle-configurator')!;
  const showCondition = () => {
    configurator.hidden = condition.value !== 'new';
    const mileage=form.querySelector<HTMLInputElement>('[name=mileage]')!;
    mileage.disabled=condition.value==='new';
    mileage.closest<HTMLElement>('.field')!.hidden = mileage.disabled;
  };
  condition.addEventListener('change',showCondition);
  showCondition();
  function openConfigurator() {
    return action(async () => {
      if (busy || !form.reportValidity()) return;
      for (const [key, title] of [['version','la versión'],['year','el año']]) {
        const field = form.querySelector<HTMLInputElement>('[name=' + key + ']')!;
        if (!field.value.trim()) {
          field.focus();
          throw new Error('Completá ' + title + ' del vehículo antes de configurar sus opciones.');
        }
      }
      if (!creating && published && !confirm('¿Publicar los cambios de la ficha antes de configurar? Para mantenerlos privados, cancelá.')) return;
      await saveVehicle(undefined,true);
    });
  }
  configurator.querySelector('#create-configurator')?.addEventListener('click', openConfigurator);
  configurator.querySelector('#open-configurator')?.addEventListener('click', event => {
    // The draft remains private. The configurator uses the last applied commercial identity.
    if (busy) { event.preventDefault(); return; }
    if (dirty && !published) {event.preventDefault(); void openConfigurator();}
  });
  form.addEventListener('invalid',event=>{
    const field=event.target as HTMLElement;
    field.closest('details')?.setAttribute('open','');
  },true);
  const primary=form.querySelector<HTMLButtonElement>('.form-actions .primary');
  if(primary) primary.value='published';
  bindForm(form, async event => {
    const intent=(event.submitter as HTMLButtonElement|null)?.value;
    if(intent) await saveVehicle(intent==='create'?undefined:intent);
  });
  async function saveVehicle(publication?: string, configure = false) {
    if (busy || !draft) return;
    const values = vehicleValues();
    if (!values) return;
    if (publication && !confirm('¿Publicar este vehículo en el catálogo?')) return;
    if (!creating) values.revision = row.revision;
    if (publication) values.publication = publication;
    busy = true;
    const fieldset=form.querySelector('fieldset')!;
    try {
      const revision=draft.revision();
      fieldset.disabled=true;
      values.draftRevision=await revision;
      const result = await api('admin/vehicles' + (creating ? '' : '/' + id),creating ? 'POST' : 'PUT',values);
      dirty = false;
      if(!form.isConnected) return;
      notify(publication === 'published' ? 'Vehículo publicado.' : 'Vehículo guardado.');
      if (configure || creating) {
        draft.finish();
        location.hash='#vehicles/'+(id ?? result.id)+(configure?'/configurador':'');
      } else {
        await draft.reloadAfterApply(form, publication==='published'?'Publicado. Falta actualizar la ficha.':'Guardado. Falta actualizar la ficha.',()=>renderEditor(main,id,writable,catalogWritable));
      }
    } catch(error) {
      if(!draft.handleConflict(error)) throw error;
    } finally { busy = false; if(!draft.finished) fieldset.disabled=false; }
  }
  const unitName=[row.brand_name,row.name,row.internal_code].filter(Boolean).join(' · ');
  form.querySelector('#withdraw-vehicle')?.addEventListener('click',()=>action(async()=>{
    if(busy || !draft || !confirm('¿Quitar '+unitName+' del catálogo? Tu edición y tus fotos pendientes seguirán en el borrador.')) return;
    busy=true;
    const fieldset=form.querySelector('fieldset')!;
    fieldset.disabled=true;
    try {
      await draft.flush().catch(()=>{}); // Local edits can still be recovered when their upload failed.
      const result=await api('admin/vehicles/'+id+'/withdraw','POST',{revision:row.revision});
      draft.rebaseAfterWithdrawal(result.revision);
      if(form.isConnected) await draft.reloadAfterApply(form,'Vehículo retirado. Falta actualizar la ficha.',()=>renderEditor(main,id,writable,catalogWritable));
    } catch(error) {
      if(!draft.handleConflict(error)) throw error;
    } finally {busy=false; if(!draft.finished) fieldset.disabled=false;}
  }));
  const duplicate=main.querySelector<HTMLButtonElement>('#duplicate');
  const duplicateKey='cm:duplicate:'+main.dataset.userId+':'+id;
  let duplicateId:string|null=null;
  try {duplicateId=sessionStorage.getItem(duplicateKey);} catch { /* Keep an in-memory receipt in private browsing. */ }
  if(duplicate) duplicate.onclick=()=>action(async()=>{
    if(busy || draft?.finished || !confirm('¿Duplicar los datos generales de la última ficha aplicada de '+unitName+'? La copia empezará como borrador, sin tus cambios privados ni fotografías.')) return;
    busy=duplicate.disabled=true;
    duplicateId??=crypto.randomUUID();
    try {
      try {sessionStorage.setItem(duplicateKey,duplicateId);} catch { /* The current tab can still retry. */ }
      const result=await api('admin/vehicles/'+id+'/duplicate','POST',{revision:row.revision,operationId:duplicateId});
      duplicateId=null;
      try {sessionStorage.removeItem(duplicateKey);} catch { /* Storage unavailable. */ }
      location.hash='#vehicles/'+result.id;
    } catch(error) {
      if((error as Row).status===410) {duplicateId=null; try{sessionStorage.removeItem(duplicateKey);}catch{}}
      throw error;
    } finally {busy=duplicate.disabled=false;}
  });
  const remove = main.querySelector<HTMLButtonElement>('#delete-vehicle');
  if (remove) remove.onclick = () => action(async () => {
    if (busy || draft?.finished || !confirm('¿Eliminar definitivamente '+unitName+' y sus fotos? También desaparecerá del catálogo.')) return;
    busy = remove.disabled = true;
    try {
      await api('admin/vehicles/' + id, 'DELETE', { revision: row.revision });
      draft?.finish();
      dirty = false;
      location.hash = '#vehicles';
      notify('Vehículo eliminado.');
    } finally { busy = remove.disabled = false; }
  });
  const photos = main.querySelector<HTMLElement>('#photos')!;
  const previews=new Map<string,string>();
  let photoMessage='';
  function renderPhotos() {
    photos.innerHTML=`<div class="section-head"><h2>Fotografías</h2><span>${images.length} de 30</span></div>
      ${writable?`<label class="drop-zone" id="drop-zone">Elegí o arrastrá fotos · JPG, PNG o WebP hasta 10 MB y 24 megapíxeles<input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-describedby="used-photo-note"></label>
      <p id="used-photo-note" hidden>Al elegir fotos de un usado confirmás que corresponden a esta unidad.</p>
      <p id="photo-progress" role="status">${escape(photoMessage)}</p>`:''}
      <div class="photo-grid" id="gallery"></div>`;
    const gallery=photos.querySelector('#gallery')!;
    images.forEach((photo,index)=>{
      const original=originals.find(p=>p.id===photo.id);
      const src=original?.small ?? previews.get(photo.id) ?? (photo.pendingFile?'':'/api/admin/draft-photos/'+encodeURIComponent(photo.id));
      const card=document.createElement('article');
      card.dataset.photo=photo.id;
      card.className='photo-card';
      card.innerHTML=`<img src="${escape(src)}" loading="lazy" alt="${escape(photo.alt)}">
        <span class="status">${photo.cover?'Portada':'Fotografía'}</span>`;
      gallery.append(card);
      if(!draft) return;
      if(photo.pendingFile && !src) {
        void draft.previewFile(photo.pendingFile).then(blob=>{
          if(!blob || !card.isConnected || !photo.pendingFile) return;
          const url=URL.createObjectURL(blob);
          previews.set(photo.id,url);
          card.querySelector('img')!.src=url;
        }).catch(()=>{});
      }
      card.insertAdjacentHTML('beforeend',`<details><summary>Descripción y procedencia</summary>
        <label>Texto alternativo<input data-alt value="${escape(photo.alt)}" maxlength="300"></label>
        <label class="inline-check"><input type="checkbox" data-real ${photo.real_unit?'checked':''}> Foto real de la unidad</label></details>
        <div class="photo-actions"><button type="button" data-cover ${photo.cover?'disabled':''}>Usar de portada</button>
        <button type="button" data-move ${index===0?'disabled':''}>${index===1?'Mover al inicio y usar de portada':'Mover antes'}</button>
        <button type="button" data-delete class="danger">Eliminar</button></div>`);
      const alt=card.querySelector<HTMLInputElement>('[data-alt]')!;
      const real=card.querySelector<HTMLInputElement>('[data-real]')!;
      alt.oninput=()=>{photo.alt=alt.value;};
      real.oninput=()=>{photo.real_unit=real.checked;};
      const refresh=(id?:string)=>{
        markDirty();
        renderPhotos();
        const next=id && photos.querySelector<HTMLElement>('[data-photo="'+CSS.escape(id)+'"] summary');
        (next || photos.querySelector<HTMLInputElement>('#files'))?.focus();
      };
      card.querySelector<HTMLButtonElement>('[data-cover]')!.onclick=()=>{
        images.forEach(item=>item.cover=item===photo);
        images.unshift(...images.splice(index,1));
        refresh(photo.id);
      };
      card.querySelector<HTMLButtonElement>('[data-move]')!.onclick=()=>{
        [images[index-1],images[index]]=[images[index],images[index-1]];
        images.forEach((item,i)=>item.cover=i===0);
        refresh(photo.id);
      };
      card.querySelector<HTMLButtonElement>('[data-delete]')!.onclick=()=>{
        if(!confirm('¿Quitar esta fotografía de la ficha?')) return;
        if(original) removed.push(photo.id);
        images.splice(index,1);
        if(photo.cover && images.length) images[0].cover=true;
        const url=previews.get(photo.id);
        if(url) {URL.revokeObjectURL(url);previews.delete(photo.id);}
        refresh(images[Math.min(index,images.length-1)]?.id);
      };
    });
    if(!draft) return;
    const fileInput=photos.querySelector<HTMLInputElement>('#files')!;
    const note=photos.querySelector<HTMLElement>('#used-photo-note')!;
    condition.onchange=()=>{note.hidden=condition.value!=='used';};
    note.hidden=condition.value!=='used';
    async function upload(files:File[]) {
      if(!files.length || busy || !draft) return;
      busy=true;
      const errors:string[]=[];
      let accepted=0;
      try {
        const alt=['brand','model','version'].map(name=>form.querySelector<HTMLInputElement>('[name='+name+']')!.value.trim()).filter(Boolean).join(' ').slice(0,300);
        for(const [index,file] of files.entries()) {
          photos.querySelector('#photo-progress')!.textContent=`Preparando foto ${index+1} de ${files.length}…`;
          try {
            if(images.length>=30) throw Error('Se alcanzó el máximo de 30 fotos.');
            if(!['image/jpeg','image/webp','image/png'].includes(file.type)) throw Error('Elegí un JPG, PNG o WebP.');
            if(file.size>10*1024*1024) throw Error('Supera los 10 MB.');
            const image=await createImageBitmap(file).catch(()=>{throw Error('No se pudo leer la imagen.');});
            const pixels=image.width*image.height;
            image.close();
            if(pixels>24000000) throw Error('Supera los 24 megapíxeles. Elegí una copia de menor resolución.');
            const id=await draft.stage(file);
            previews.set(id,URL.createObjectURL(file));
            images.push({id,pendingFile:id,alt:alt || 'Vehículo',real_unit:condition.value==='used',cover:images.length===0});
            markDirty();
            accepted++;
          } catch(error) { errors.push(file.name+' · '+(error as Error).message); }
        }
        photoMessage=[`Fotos agregadas: ${accepted} de ${files.length}.`,...errors].join(' ');
        renderPhotos();
      } finally {busy=false;}
      // File validation stays in the gallery. The draft indicator names failed uploads and offers retry.
      await draft.flush().catch(()=>{});
    }
    fileInput.onchange=()=>{
      const files=Array.from(fileInput.files ?? []);
      fileInput.value='';
      void action(()=>upload(files));
    };
    const drop=photos.querySelector<HTMLElement>('#drop-zone')!;
    drop.ondragover=e=>e.preventDefault();
    drop.ondrop=e=>{e.preventDefault();void action(()=>upload(Array.from(e.dataTransfer?.files ?? [])));};
  }
  renderPhotos();
  if(draft) {
    form.querySelector('.editor-save')!.prepend(draft.status);
    draft.bind(form,()=>({
      fields:Object.fromEntries([...form.querySelectorAll<HTMLInputElement|HTMLSelectElement>('[name]')].map(input=>[input.name,input.value])),
      features:readFeatures(form,true),images,removed
    }),(id,src)=>{
      const photo=images.find(item=>item.id===id);
      if(!photo) return;
      delete photo.pendingFile;
      const img=photos.querySelectorAll('img')[images.indexOf(photo)];
      if(img && !previews.has(id)) img.src=src;
    });
    window.addEventListener('admin-unmount',()=>previews.forEach(url=>URL.revokeObjectURL(url)),{once:true});
  }
}
