import { api, action, escape, field, formFooter, bindForm, readFields, notify, table, money, labels, options, type Field, type Row } from './ui';
import { bindFeatures, readFeatures, renderFeatures } from './vehicle-features';

export async function renderInventory(main: HTMLElement, writable: boolean) {
  const brands = await api('admin/brands');
  let page = 1;
  const filters: Field[] = [
    { name:'search',label:'Buscar',type:'search',help:'Marca o modelo' },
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
      `<div class="vehicle-cell">${row.images[0] ? '<img src="' + escape(row.images[0].small) + '" alt="">' : '<span class="photo-empty">Sin imagen</span>'}<div><strong>${escape(row.brand_name)} ${escape(row.name)}</strong><small>${escape(row.version)}</small></div></div>`,
      labels[row.condition] + '<small>' + (row.year || '') + '</small>',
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

export async function renderEditor(main: HTMLElement, id: string | null, writable: boolean, catalogWritable: boolean) {
  const creating = id === null;
  const [row,models,versions,categories,brands] = await Promise.all([
    creating ? Promise.resolve({ condition:'new',publication:'draft',availability:'available',specifications:{},images:[] } as Row) : api('admin/vehicles/' + id),
    api('admin/models'),api('admin/versions'),api('admin/categories'),api('admin/brands'),
  ]);
  const identity: Field[] = [
    { name:'brand',label:'Marca',required:true,maxLength:120,suggestions:brands.map((brand: Row) => brand.name) },
    { name:'model',label:'Modelo',required:true,maxLength:120,suggestions:[] },
    { name:'version',label:'Versión',maxLength:120,suggestions:[] },
  ];
  const details: Field[] = [
      { name:'availability',label:'Disponibilidad',options:options('available','out_of_stock') },
      { name:'condition',label:'Condición',required:true,options:options('new','used') },
      { ...numberField('year','Año',String(new Date().getFullYear()+2)),min:'1900' },
      numberField('mileage','Kilometraje (km)','10000000'),
      { name:'category_id',label:'Carrocería',options:[['','Sin especificar'],...categories.map((category: Row) => [category.id,category.name])] },
      { name:'color',label:'Color' },
      {...numberField('price','Precio'),step:'0.01'},
      { name:'currency',label:'Moneda',options:[['','Sin precio publicado'],['ARS','ARS'],['USD','USD']] },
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
  const names = {brand:row.brand_name,model:row.name,version:row.version};
  const publicationAction = row.publication === 'published'
    ? '<button type="submit" value="archived">Quitar del catálogo</button>'
    : '<button type="submit" value="published">Publicar vehículo</button>';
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
        ${writable ? '<button id="duplicate" type="button">Duplicar como borrador</button><button id="delete-vehicle" type="button">Eliminar vehículo</button>' : ''}
      </div>` : ''}
    </header>
    <form id="vehicle-form"><fieldset ${writable ? '' : 'disabled'}>
      <section class="panel editor-section">
        <h2>Detalles del auto</h2>
        <div class="form-grid editor-details">
          ${identity.map(spec => field(spec,names[spec.name as keyof typeof names])).join('')}
          ${unitGrid(details)}
        </div>
      </section>
      <details class="editor-more">
        <summary>Especificaciones y equipamiento</summary>
        <section class="panel editor-section"><h2>Datos técnicos</h2><div class="form-grid editor-details">${specGrid([...basicSpecs,...advancedSpecs])}</div></section>
        ${renderFeatures(row.specifications,writable)}
      </details>
      <section id="vehicle-configurator" class="panel editor-section" ${row.condition !== 'new' ? 'hidden' : ''}>
        <h2>Configurador del vehículo</h2>
        <p>${row.has_configurator ? 'Configurador habilitado.' : 'Opcional para vehículos nuevos con versión y año. Podés publicar la ficha sin configurador.'}</p>
        ${catalogWritable ? `<button type="button" id="create-configurator" ${creating || row.condition !== 'new' ? '' : 'hidden'}>Guardar y crear configurador</button>` : ''}
        ${!creating && row.condition === 'new' ? `<a id="open-configurator" class="secondary" href="#vehicles/${encodeURIComponent(row.id)}/configurador">Configurar opciones de fábrica</a>` : ''}
      </section>
      ${writable ? `<div class="editor-save">${formFooter(creating ? 'Guardar borrador' : 'Guardar cambios', publicationAction)}</div>` : ''}
    </fieldset></form>
    <section class="panel editor-section" id="photos"></section>
  </div>`;
  const form = main.querySelector<HTMLFormElement>('#vehicle-form')!;
  const condition = form.querySelector<HTMLSelectElement>('[name=condition]')!;
  let dirty = false;
  let busy = false;
  function markDirty() { dirty = true; }
  form.addEventListener('input', markDirty);
  bindFeatures(form, markDirty);
  const brandInput = form.querySelector<HTMLInputElement>('[name=brand]')!;
  const modelInput = form.querySelector<HTMLInputElement>('[name=model]')!;
  const modelSuggestions = form.querySelector<HTMLDataListElement>('#suggestions-model')!;
  const versionSuggestions = form.querySelector<HTMLDataListElement>('#suggestions-version')!;
  const sameName = (name: string, value: string) => name.localeCompare(value.trim(),'es',{sensitivity:'base'}) === 0;
  function updateSuggestions() {
    const brand = brands.find((item: Row) => sameName(item.name,brandInput.value));
    const brandModels = models.filter((item: Row) => item.brand_id === brand?.id);
    const model = brandModels.find((item: Row) => sameName(item.name,modelInput.value));
    modelSuggestions.replaceChildren(...brandModels.map((item: Row) => new Option(item.name)));
    versionSuggestions.replaceChildren(...versions.filter((item: Row) => item.model_id === model?.id).map((item: Row) => new Option(item.name)));
  }
  brandInput.oninput = modelInput.oninput = updateSuggestions;
  updateSuggestions();
  function vehicleValues() {
    const features = readFeatures(form);
    if (!features) return;
    const values = readFields(form,details);
    values.identity = readFields(form,identity);
    const specs = readFields(form,[...basicSpecs,...advancedSpecs].map(specInput));
    values.specifications = { ...Object.fromEntries(Object.entries(specs).map(([key,value]) => [key.slice(5),value])), ...features };
    if (values.condition === 'new' && row.condition==='used') values.mileage=0;
    for (const key of ['unit_state','single_owner','maintenance','service_records']) values[key] = row[key] ?? null;
    return values;
  }
  const configurator = form.querySelector<HTMLElement>('#vehicle-configurator')!;
  const showCondition = () => {
    configurator.hidden = condition.value !== 'new';
    form.querySelector<HTMLElement>('[name=mileage]')!.closest<HTMLElement>('.field')!.hidden = condition.value === 'new';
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
      if (!creating && !confirm('¿Guardar los cambios del vehículo antes de abrir el configurador?')) return;
      await saveVehicle(undefined,true);
    });
  }
  configurator.querySelector('#create-configurator')?.addEventListener('click', openConfigurator);
  configurator.querySelector('#open-configurator')?.addEventListener('click', event => {
    if (busy || dirty) event.preventDefault();
    if (dirty) void openConfigurator();
  });
  bindForm(form, event => saveVehicle((event.submitter as HTMLButtonElement | null)?.value));
  async function saveVehicle(publication?: string, configure = false) {
    if (busy) return;
    const values = vehicleValues();
    if (!values) return;
    if (publication && !confirm(publication === 'published' ? '¿Publicar este vehículo en el catálogo?' : '¿Quitar este vehículo del catálogo?')) return;
    if (!creating) values.revision = row.revision;
    if (publication) values.publication = publication;
    busy = true;
    try {
      const result = await api('admin/vehicles' + (creating ? '' : '/' + id),creating ? 'POST' : 'PUT',values);
      dirty = false;
      notify(publication === 'published' ? 'Vehículo publicado.' : publication === 'archived' ? 'Vehículo retirado del catálogo.' : 'Vehículo guardado.');
      if (configure) location.hash = '#vehicles/' + (id ?? result.id) + '/configurador';
      else if (creating) location.hash = '#vehicles/' + result.id;
      else await renderEditor(main,id,writable,catalogWritable);
    } finally { busy = false; }
  }
  main.querySelector<HTMLButtonElement>('#duplicate')?.addEventListener('click', () => action(async () => {
    if (busy || !confirm('¿Crear un borrador con un nuevo código y sus datos generales? Luego podés cargar las fotos de la nueva unidad.')) return;
    const result = await api('admin/vehicles/' + id + '/duplicate','POST',{revision:row.revision});
    location.hash = '#vehicles/' + result.id;
  }));
  const remove = main.querySelector<HTMLButtonElement>('#delete-vehicle');
  if (remove) remove.onclick = () => action(async () => {
    if (busy || !confirm('¿Eliminar definitivamente el vehículo y sus fotos? También desaparecerá del catálogo.')) return;
    remove.disabled = true;
    try {
      await api('admin/vehicles/' + id, 'DELETE', { revision: row.revision });
      dirty = false;
      location.hash = '#vehicles';
      notify('Vehículo eliminado.');
    } finally { remove.disabled = false; }
  });
  const photos = main.querySelector<HTMLElement>('#photos')!;
  function renderPhotos() {
    photos.innerHTML = `<div class="section-head"><h2>Fotografías</h2><span>${row.images.length} de 30</span></div>
      ${writable ? `<p>${creating ? 'Completá los datos del auto antes de seleccionar fotos. Al elegirlas se guarda un borrador.' : 'Las fotos se suben al seleccionarlas.'} JPEG, PNG o WebP, hasta 10 MB por archivo.</p>
        <p id="used-photo-note" hidden>Al seleccionar fotos de un usado, confirmás que corresponden a esa unidad.</p>
        <label class="drop-zone" id="drop-zone">Elegí o arrastrá fotos<input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-describedby="used-photo-note"></label>
        <p id="photo-progress" role="status"></p>` : ''}
      <div class="photo-grid" id="gallery">${row.images.map((photo: Row,index: number) => `<article class="photo-card"><img src="${escape(photo.small)}" alt="${escape(photo.alt)}"><span class="status">${photo.cover ? 'Portada' : 'Fotografía'}</span>${writable ? `<details><summary>Descripción y procedencia</summary><label>Texto alternativo<input data-alt="${photo.id}" value="${escape(photo.alt)}" maxlength="300" required></label><label class="inline-check"><input type="checkbox" data-real="${photo.id}" ${photo.real_unit ? 'checked' : ''}> Foto real de la unidad</label></details><div class="photo-actions"><button data-cover="${index}" ${photo.cover ? 'disabled' : ''}>Usar de portada</button><button data-move="${index}" ${index === 0 ? 'disabled' : ''}>Mover antes</button><button data-delete="${photo.id}" class="danger">Eliminar</button></div>` : '<p>' + escape(photo.alt) + '</p>'}</article>`).join('')}</div>${writable && row.images.length ? '<button id="save-photos">Guardar textos y procedencia</button>' : ''}`;
    if (!writable) return;
    function checkSaved() { if (busy) throw new Error('Esperá a que termine la operación.'); if (dirty) throw new Error('Guardá los cambios del vehículo antes de modificar fotografías.'); }
    async function savePhotos(images: Row[]) {
      checkSaved();
      const items = images.map(photo => ({ id:photo.id,cover:photo.cover,alt:photos.querySelector<HTMLInputElement>(`[data-alt="${photo.id}"]`)!.value,real_unit:photos.querySelector<HTMLInputElement>(`[data-real="${photo.id}"]`)!.checked }));
      await api('admin/vehicles/' + id + '/photos','PUT',{revision:row.revision,photos:items});
      notify('Galería actualizada.');
      await renderEditor(main,id,writable,catalogWritable);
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
      await renderEditor(main,id,writable,catalogWritable);
    }); });
    const fileInput = photos.querySelector<HTMLInputElement>('#files')!;
    const progress = photos.querySelector<HTMLElement>('#photo-progress')!;
    const note = photos.querySelector<HTMLElement>('#used-photo-note')!;
    const updatePhotoNote = () => { note.hidden = row.condition !== 'used' && condition.value !== 'used'; };
    condition.onchange = updatePhotoNote;
    updatePhotoNote();

    async function uploadSelected(files: File[]) {
      if (!files.length || busy) return;
      if (creating && !form.reportValidity()) return;
      if (files.length + row.images.length > 30) throw new Error('Podés cargar hasta 30 fotos por vehículo.');
      if (files.some(file => file.size > 10 * 1024 * 1024)) throw new Error('Cada foto puede pesar hasta 10 MB.');
      const values = creating ? vehicleValues() : null;
      if (creating && !values) return;
      const realUnit = row.condition === 'used' || condition.value === 'used';
      const fieldset = form.querySelector<HTMLFieldSetElement>('fieldset')!;
      busy = fileInput.disabled = fieldset.disabled = true;
      let vehicleId = id;
      let revision = row.revision;
      let completed = 0;
      try {
        if (creating) {
          const draft = await api('admin/vehicles','POST',values);
          vehicleId = draft.id;
          revision = 1;
        }
        for (const file of files) {
          progress.textContent = `Subiendo foto ${completed + 1} de ${files.length}…`;
          const body = new FormData();
          body.append('file',file);
          const alt = ['brand','model','version'].map(name=>form.querySelector<HTMLInputElement>('[name='+name+']')!.value.trim()).filter(Boolean).join(' ').slice(0,300);
          const query = new URLSearchParams({revision:String(revision),alt,real_unit:String(realUnit)});
          await api('admin/vehicles/' + vehicleId + '/photos?' + query,'POST',body);
          revision++;
          completed++;
        }
        notify(files.length === 1 ? 'Foto cargada.' : 'Fotografías cargadas.');
      } catch (error) {
        notify(`${completed} de ${files.length} fotos cargadas. ${(error as Error).message}`,true);
      } finally {
        busy = fileInput.disabled = fieldset.disabled = false;
        progress.textContent = '';
        if (form.isConnected && vehicleId) {
          if (creating) location.hash = '#vehicles/' + vehicleId;
          else if (completed) {
            const updated = await api('admin/vehicles/' + vehicleId);
            if (updated.revision !== revision) throw new Error('El vehículo cambió en otra sesión. Revisá los cambios antes de continuar.');
            row.revision = revision;
            row.images = updated.images;
            renderPhotos();
          }
        }
      }
    }
    fileInput.onchange = () => {
      const files = Array.from(fileInput.files || []);
      fileInput.value = '';
      void action(() => uploadSelected(files));
    };
    const drop = photos.querySelector<HTMLElement>('#drop-zone')!;
    drop.ondragover = event => event.preventDefault();
    drop.ondrop = event => {
      event.preventDefault();
      void action(() => uploadSelected(Array.from(event.dataTransfer?.files || [])));
    };
  }
  renderPhotos();
}
