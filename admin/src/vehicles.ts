import { api, action, escape, field, formFooter, bindForm, readFields, notify, table, money, labels, options, type Field, type Row } from './ui';
import { bindFeatures, readFeatures, renderFeatures } from './vehicle-features';

export async function renderInventory(main: HTMLElement, writable: boolean) {
  const brands = await api('admin/brands');
  let page = 1;
  const filters: Field[] = [
    { name:'search',label:'Buscar',type:'search',help:'Marca, modelo o código interno' },
    { name:'brand',label:'Marca',options:[['','Todas'],...brands.map((brand: Row) => [brand.id,brand.name])] },
    { name:'condition',label:'Condición',options:[['','Todas'],...options('new','used')] },
    { name:'availability',label:'Disponibilidad',options:[['','Todas'],...options('available','out_of_stock')] },
    { name:'publication',label:'Publicación',options:[['','Todas'],...options('draft','published','archived')] },
    { name:'currency',label:'Moneda',options:[['','Todas'],['ARS','ARS'],['USD','USD']] },
    { name:'sort',label:'Ordenar por',options:[['recent','Última modificación'],['name','Marca y modelo'],['price_asc','Menor precio'],['price_desc','Mayor precio']] },
  ];
  main.innerHTML = `<header class="page-head"><div><p class="eyebrow">Inventario</p><h1>Vehículos</h1><p>Gestioná cada unidad y su publicación.</p></div>${writable ? '<a href="#new-vehicle" class="primary">Agregar vehículo</a>' : ''}</header><form class="filters">${filters.map(spec => field(spec)).join('')}<button type="submit">Buscar vehículos</button></form><div id="inventory-results"></div>`;
  const form = main.querySelector<HTMLFormElement>('form')!;
  const result = main.querySelector<HTMLElement>('#inventory-results')!;
  async function load() {
    const query = new URLSearchParams({ page: String(page), limit:'15' });
    new FormData(form).forEach((value,key) => { if (value) query.set(key,String(value)); });
    const data = await api('admin/vehicles?' + query);
    result.innerHTML = `<p class="result-count">${data.total === 1 ? '1 vehículo encontrado' : data.total + ' vehículos encontrados'}</p>` + table(['Vehículo','Unidad','Precio','Disponibilidad','Publicación',''],data.items.map((row: Row) => [
      `<div class="vehicle-cell">${row.images[0] ? '<img src="' + escape(row.images[0].small) + '" alt="">' : '<span class="photo-empty">Sin foto</span>'}<div><strong>${escape(row.brand_name)} ${escape(row.name)}</strong><small>${escape(row.version)}</small></div></div>`,
      escape(row.internal_code) + '<small>' + labels[row.condition] + (row.year ? ' · ' + row.year : '') + '</small>',
      escape(money(row.price,row.currency)),
      `<span class="status ${row.availability}">${labels[row.availability]}</span>`,
      `<span class="status ${row.publication}">${labels[row.publication]}</span>`,
      `<a class="table-link" href="#vehicles/${escape(row.id)}">${writable ? 'Editar' : 'Consultar'}</a>`,
    ])) + `<div class="pagination"><button id="previous" ${page === 1 ? 'disabled' : ''}>Anterior</button><span>Página ${page} de ${Math.max(1,Math.ceil(data.total / 15))}</span><button id="next" ${page * 15 >= data.total ? 'disabled' : ''}>Siguiente</button></div>`;
    result.querySelector<HTMLButtonElement>('#previous')!.onclick = () => action(async () => { page--; await load(); });
    result.querySelector<HTMLButtonElement>('#next')!.onclick = () => action(async () => { page++; await load(); });
  }
  bindForm(form, async () => { page = 1; await load(); });
  await load();
}

const nullableBoolean: [string,string][] = [['','Sin confirmar'],['true','Sí'],['false','No']];
const numberField = (name: string, label: string, max?: string): Field => ({name,label,type:'number',min:'0',step:'1',max});

export async function renderEditor(main: HTMLElement, id: string | null, writable: boolean, canManageCatalog: boolean) {
  const creating = id === null;
  const [row,models,versions,categories,branches,brands] = await Promise.all([
    creating ? Promise.resolve({ condition:'new',publication:'draft',availability:'available',specifications:{},images:[] } as Row) : api('admin/vehicles/' + id),
    api('admin/models'),api('admin/versions'),api('admin/categories'),api('admin/branches'),api('admin/brands'),
  ]);
  const brandNames = new Map(brands.map((brand: Row) => [brand.id,brand.name]));
  if (creating && writable && !models.length) {
    main.innerHTML = `<header class="page-head"><div><a href="#vehicles" class="back">Volver al inventario</a><h1>Agregar vehículo</h1></div></header>
      <section class="panel empty"><h2>Todavía no hay modelos</h2><p>${canManageCatalog ? 'Creá un modelo y asociálo a su marca. Después volvé para agregar el vehículo.' : 'Pedile a alguien con permiso para gestionar el catálogo que cargue un modelo para la marca del vehículo.'}</p>
      ${canManageCatalog ? '<a class="primary" href="#catalog/models">Ir a Modelos</a>' : ''}</section>`;
    return;
  }
  const identity: Field[] = [
      { name:'model_id',label:'Marca y modelo',required:true,options:[['','Seleccionar modelo'],...models.map((model: Row) => [model.id,brandNames.get(model.brand_id) + ' · ' + model.name])] },
      { name:'version_id',label:'Versión',options:[['','Sin especificar'],...versions.filter((version: Row) => version.model_id === row.model_id).map((version: Row) => [version.id,version.name])] },
      { name:'internal_code',label:'Código interno',required:true },
      ...(creating ? [{ name:'id',label:'Identificador público',required:true,help:'Permanente. Usá minúsculas y guiones, por ejemplo ford-focus-unidad-12.' }] : []),
  ];
  const details: Field[] = [
      { name:'availability',label:'Disponibilidad',options:options('available','out_of_stock') },
      { name:'condition',label:'Condición',required:true,options:options('new','used') },
      { ...numberField('year','Año',String(new Date().getFullYear()+2)),min:'1900' },
      numberField('mileage','Kilometraje (km)','10000000'),
      { name:'category_id',label:'Carrocería',options:[['','Sin especificar'],...categories.map((category: Row) => [category.id,category.name])] },
      { name:'color',label:'Color' },
  ];
  const commercial: Field[] = [
      {...numberField('price','Precio'),step:'0.01'}, { name:'currency',label:'Moneda',options:[['','Sin precio publicado'],['ARS','ARS'],['USD','USD']] },
      { name:'branch_id',label:'Sucursal',options:[['','Sin asignar'],...branches.map((branch: Row) => [branch.id,branch.name])] },
      {name:'publication',label:'Publicación',options:options('draft','published','archived'),help:creating ? 'Guardá primero un borrador para cargar fotografías.' : undefined},
      {...numberField('previous_price','Precio anterior'),step:'0.01'}, {name:'offer',label:'En oferta',type:'checkbox'},
      {name:'financing',label:'Financiación disponible',type:'boolean',options:nullableBoolean},
      {name:'immediate',label:'Entrega inmediata',type:'boolean',options:nullableBoolean},
      {name:'warranty',label:'Garantía',type:'textarea'}, {name:'description',label:'Descripción pública',type:'textarea'},
      {name:'featured',label:'Destacar vehículo',type:'checkbox'},
  ];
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
  const history: Field[] = [
    {name:'unit_state',label:'Estado de la unidad',type:'textarea'},
    {name:'single_owner',label:'Único dueño',type:'boolean',options:nullableBoolean},
    {name:'maintenance',label:'Historial de mantenimiento',type:'textarea'},
    {name:'service_records',label:'Services registrados',type:'textarea'},
  ];
  const unitFields = [...identity, ...details, ...commercial];
  const specInput = (spec: Field) => ({ ...spec, name:'spec_' + spec.name });
  const unitGrid = (fields: Field[]) => fields.map(spec => field(spec,row[spec.name])).join('');
  const specGrid = (fields: Field[]) => fields.map(spec => field(specInput(spec),row.specifications[spec.name])).join('');
  main.innerHTML = `<div class="vehicle-editor">
    <header class="page-head">
      <div><a href="#vehicles" class="back">Volver al inventario</a>
        <h1>${creating ? 'Agregar vehículo' : escape(row.brand_name + ' ' + row.name)}</h1>
        ${creating ? '' : `<p>${escape(row.internal_code)} <span class="status ${escape(row.publication)}">${escape(labels[row.publication])}</span></p>`}
      </div>
      ${!creating && writable ? '<button id="duplicate">Duplicar como borrador</button>' : ''}
    </header>
    <form id="vehicle-form"><fieldset ${writable ? '' : 'disabled'}>
      <section class="panel editor-section"><h2>Identificación</h2><div class="form-grid">${unitGrid(identity)}</div></section>
      <section class="panel editor-section"><h2>Detalles del auto</h2><div class="form-grid editor-details">${unitGrid(details)}${specGrid(basicSpecs)}</div></section>
      <section data-used class="panel editor-section"><h2>Historial del usado</h2><div class="form-grid">${unitGrid(history)}</div></section>
      <section data-new class="panel editor-section"><h2>Configuración del nuevo</h2>${field({name:'combinations',label:'Combinaciones disponibles',type:'textarea',help:'Una configuración compatible completa por línea.'},(row.specifications.configurations || []).join('\n'))}</section>
      ${renderFeatures(row.specifications,writable)}
      <section class="panel editor-section"><h2>Información comercial</h2><div class="form-grid">${unitGrid(commercial)}</div></section>
      <section class="panel editor-section"><h2>Datos técnicos adicionales</h2><div class="form-grid">${specGrid(advancedSpecs)}</div></section>
      ${writable ? `<div class="editor-save">${formFooter(creating ? 'Guardar borrador' : 'Guardar cambios')}</div>` : ''}
    </fieldset></form>
    <section class="panel editor-section" id="photos"></section>
  </div>`;
  const form = main.querySelector<HTMLFormElement>('#vehicle-form')!;
  const condition = form.querySelector<HTMLSelectElement>('[name=condition]')!;
  function syncCondition() {
    form.querySelector<HTMLElement>('[data-used]')!.hidden = condition.value !== 'used';
    form.querySelector<HTMLElement>('[data-new]')!.hidden = condition.value !== 'new';
  }
  condition.addEventListener('change',syncCondition);
  syncCondition();
  let dirty = false;
  function markDirty() { dirty = true; }
  form.addEventListener('input', markDirty);
  bindFeatures(form, markDirty);
  const modelInput = form.querySelector<HTMLSelectElement>('[name=model_id]')!;
  modelInput.onchange = () => {
    const versionInput = form.querySelector<HTMLSelectElement>('[name=version_id]')!;
    versionInput.replaceChildren(new Option('Sin especificar',''),...versions.filter((version: Row) => version.model_id === modelInput.value).map((version: Row) => new Option(version.name,version.id)));
  };
  if (creating) form.querySelector<HTMLSelectElement>('[name=publication]')!.disabled = true;
  bindForm(form, async () => {
    const features = readFeatures(form);
    if (!features) return;
    const values = readFields(form,unitFields);
    const specs = readFields(form,[...basicSpecs,...advancedSpecs].map(specInput));
    values.specifications = { ...Object.fromEntries(Object.entries(specs).map(([key,value]) => [key.slice(5),value])), ...features };
    values.specifications.configurations = condition.value === 'new'
      ? String(new FormData(form).get('combinations') || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean) : [];
    Object.assign(values, condition.value === 'used' ? readFields(form,history)
      : Object.fromEntries(history.map(spec => [spec.name, row[spec.name] ?? null])));
    if (creating) values.publication = 'draft';
    else Object.assign(values, {
      revision: row.revision,
      observations: row.observations,
    });
    if (!creating && values.publication !== row.publication && !confirm('¿Confirmás cambiar la publicación a ' + labels[values.publication] + '?')) return;
    const result = await api('admin/vehicles' + (creating ? '' : '/' + id),creating ? 'POST' : 'PUT',values);
    dirty = false;
    notify('Vehículo guardado.');
    if (creating) location.hash = '#vehicles/' + result.id;
    else await renderEditor(main,id,writable,canManageCatalog);
  });
  main.querySelector<HTMLButtonElement>('#duplicate')?.addEventListener('click', () => action(async () => {
    if (!confirm('¿Crear un borrador con un nuevo código y sus datos generales? Luego podés cargar las fotos de la nueva unidad.')) return;
    const result = await api('admin/vehicles/' + id + '/duplicate','POST',{revision:row.revision});
    location.hash = '#vehicles/' + result.id;
  }));
  const photos = main.querySelector<HTMLElement>('#photos')!;
  if (creating) { photos.innerHTML = '<h2>Fotografías</h2><p>Guardá el borrador para cargar las imágenes de la unidad.</p>'; return; }
  photos.innerHTML = `<div class="section-head"><h2>Fotografías</h2><span>${row.images.length} de 30</span></div>${writable ? '<p>JPEG, PNG o WebP. Hasta 10 MB por archivo. Se generan imágenes optimizadas y miniaturas.</p><form id="upload-form"><label class="drop-zone" id="drop-zone">Arrastrá tus fotografías o elegí archivos<input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp"></label><div id="previews" class="photo-grid"></div>' + field({name:'real_unit',label:'Confirmo que estas fotografías muestran esta unidad real',type:'checkbox'}) + formFooter('Cargar fotografías') + '</form>' : ''}<div class="photo-grid" id="gallery">${row.images.map((photo: Row,index: number) => `<article class="photo-card"><img src="${escape(photo.small)}" alt="${escape(photo.alt)}"><span class="status">${photo.cover ? 'Portada' : 'Fotografía'}</span>${writable ? `<label>Texto alternativo<input data-alt="${photo.id}" value="${escape(photo.alt)}" maxlength="300" required></label><label class="inline-check"><input type="checkbox" data-real="${photo.id}" ${photo.real_unit ? 'checked' : ''}> Foto real de la unidad</label><div class="photo-actions"><button data-cover="${index}" ${photo.cover ? 'disabled' : ''}>Usar de portada</button><button data-move="${index}" ${index === 0 ? 'disabled' : ''}>Mover antes</button><button data-delete="${photo.id}" class="danger">Eliminar</button></div>` : '<p>' + escape(photo.alt) + '</p>'}</article>`).join('')}</div>${writable && row.images.length ? '<button id="save-photos">Guardar textos y procedencia</button>' : ''}`;
  if (!writable) return;
  function checkSaved() { if (dirty) throw new Error('Guardá los cambios del vehículo antes de modificar fotografías.'); }
  async function savePhotos(images: Row[]) {
    checkSaved();
    const items = images.map(photo => ({ id:photo.id,cover:photo.cover,alt:photos.querySelector<HTMLInputElement>(`[data-alt="${photo.id}"]`)!.value,real_unit:photos.querySelector<HTMLInputElement>(`[data-real="${photo.id}"]`)!.checked }));
    await api('admin/vehicles/' + id + '/photos','PUT',{revision:row.revision,photos:items});
    notify('Galería actualizada.');
    await renderEditor(main,id,writable,canManageCatalog);
  }
  photos.querySelector<HTMLButtonElement>('#save-photos')?.addEventListener('click', () => action(() => savePhotos(row.images)));
  photos.querySelectorAll<HTMLButtonElement>('[data-cover]').forEach(button => { button.onclick = () => action(() => savePhotos(row.images.map((photo: Row,index: number) => ({...photo,cover:index === Number(button.dataset.cover)})))); });
  photos.querySelectorAll<HTMLButtonElement>('[data-move]').forEach(button => { button.onclick = () => action(async () => {
    const images = [...row.images];
    const index = Number(button.dataset.move);
    [images[index-1],images[index]] = [images[index],images[index-1]];
    await savePhotos(images);
  }); });
  photos.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach(button => { button.onclick = () => action(async () => {
    checkSaved();
    if (!confirm('¿Eliminar esta fotografía?')) return;
    await api('admin/photos/' + button.dataset.delete,'DELETE',{revision:row.revision});
    notify('Fotografía eliminada.');
    await renderEditor(main,id,writable,canManageCatalog);
  }); });
  let files: File[] = [];
  let urls: string[] = [];
  const fileInput = photos.querySelector<HTMLInputElement>('#files')!;
  function preview(selected: FileList | null) {
    urls.forEach(URL.revokeObjectURL);
    files = Array.from(selected || []);
    urls = files.map(file => URL.createObjectURL(file));
    photos.querySelector<HTMLElement>('#previews')!.innerHTML = files.map((file,index) => `<article class="photo-card"><img src="${urls[index]}" alt="Vista previa"><label>Descripción de la foto<input data-preview="${index}" value="${escape(row.brand_name + ' ' + row.name + ' · ' + file.name.replace(/\.[^.]+$/, ''))}" required maxlength="300"></label></article>`).join('');
  }
  fileInput.onchange = () => preview(fileInput.files);
  const drop = photos.querySelector<HTMLElement>('#drop-zone')!;
  drop.ondragover = event => { event.preventDefault(); };
  drop.ondrop = event => { event.preventDefault(); preview(event.dataTransfer?.files || null); };
  const upload = photos.querySelector<HTMLFormElement>('#upload-form')!;
  bindForm(upload, async () => {
    checkSaved();
    if (!files.length) throw new Error('Elegí al menos una fotografía.');
    let revision = row.revision;
    let completed = 0;
    try {
      for (const [index,file] of files.entries()) {
        const body = new FormData();
        body.append('file',file);
        const query = new URLSearchParams({revision:String(revision),alt:photos.querySelector<HTMLInputElement>(`[data-preview="${index}"]`)!.value,real_unit:String(new FormData(upload).has('real_unit'))});
        await api('admin/vehicles/' + id + '/photos?' + query,'POST',body);
        completed++;
        revision++;
      }
      notify('Fotografías cargadas.');
    } catch (error) {
      notify(`${completed} fotografías cargadas. ${(error as Error).message}`,true);
    } finally {
      urls.forEach(URL.revokeObjectURL);
      await renderEditor(main,id,writable,canManageCatalog);
    }
  });
}
