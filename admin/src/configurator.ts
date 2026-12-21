import { vehicles, demoDefinition } from '../../src/catalog-data.js';
import { action, api, bindForm, formFooter, notify, type Row } from './ui';
import { button, el, grid, input, section } from './configurator-fields';
import { photoPreview, stagesSection } from './configurator-options';
import { preview } from './configurator-preview';
import { prepareOptions } from '../../backend/src/commercial-options';
import './configurator.css';

const normalize = (value: unknown) => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const bodyType = (value: unknown) => normalize(value).replace(/^sedan$/, 'berlina').replace(/^hatchback$/, 'compacto');

function matchingTemplates(vehicle: Row) {
  if (vehicle.condition !== 'new' || !vehicle.version) return [];
  return vehicles.flatMap((reference: Row) => {
    const id = reference.id;
    const template = demoDefinition(id);
    if (!template || vehicle.brand !== reference.brand ||
        normalize(vehicle.name) !== normalize(template.model) ||
        normalize(vehicle.version) !== normalize(template.version) ||
        Number(vehicle.year) !== template.year ||
        (vehicle.category && bodyType(vehicle.category) !== bodyType(reference.category))) return [];
    const title = [vehicle.brand_name,template.model,template.version].join(' ') + ' · ' + template.year + ' · ' + template.market;
    return [{id,template,title}];
  });
}

export async function renderConfigurator(main: HTMLElement, id: string, writable: boolean, canUpload: boolean) {
  const path = 'admin/vehicles/' + encodeURIComponent(id);
  const [vehicle, saved] = await Promise.all([api(path), api(path + '/configurator')]);
  const back = el('a', 'Volver al vehículo', 'back');
  back.href = '#vehicles/' + encodeURIComponent(id);
  const header = el('header', '', 'page-head');
  const intro = el('div');
  intro.append(back,el('h1','Configurador del vehículo'),el('p',[vehicle.brand_name,vehicle.name,vehicle.version,vehicle.year].filter(Boolean).join(' · ')));
  header.append(intro);
  main.replaceChildren(header);
  if (!saved.definition && !writable) {
    main.append(section('Configuración pendiente',el('p','Todavía no se cargaron opciones de fábrica para esta unidad.')));
    return;
  }
  let definition: Row = saved.definition ?? {
    model:vehicle.name,version:vehicle.version ?? '',year:vehicle.year ?? '',market:'Local',
    currency:vehicle.currency ?? 'USD',basePrice:vehicle.price == null ? '' : Number(vehicle.price),estimated:false,
    sources:[],stages:[],visuals:{},
  };
  const endpoint = path + '/configurator';

  const form = el('form','','config-editor');
  main.append(form);
  form.addEventListener('invalid', event => {
    if (!(event.target instanceof HTMLElement)) return;
    for (let parent = event.target.parentElement; parent && parent !== form; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
  },true);
  let dirty=false;
  form.addEventListener('input',()=>{
    dirty=true;
    const error=form.querySelector('.form-error');
    if(error?.textContent) error.textContent='';
  });
  const matches = matchingTemplates(vehicle);
  const compatible: Row[] = saved.templates || [];
  function templatesBlock(identity: HTMLElement) {
    if (!writable || (!matches.length && !compatible.length)) return;
    const choices: [string,string][] = [
      ...matches.map(({id,title}): [string,string] => [id,title]),
      ...compatible.map(({id,title}): [string,string] => ['unit:' + id,'Inventario · ' + title]),
    ];
    const choice = {id:choices[0][0]};
    const select = input(choice,'id','Plantilla compatible',{choices,required:true});
    const load = button('Cargar plantilla',() => action(async () => {
      const selected = matches.find(item => item.id === choice.id);
      const title = choices.find(([key]) => key === choice.id)![1];
      if (!confirm('¿Confirmás que coinciden el mercado, la generación y la carrocería de esta unidad?\n\n' +
          title + '\n\nSe reemplazarán las opciones. Revisá precios, fotos y permisos antes de publicar.')) return;
      const fields = form.querySelector('fieldset')!;
      fields.disabled = true;
      try {
        const copy = selected ? structuredClone(selected.template) : (await api(endpoint + '/copy','POST',{id:choice.id.slice(5)})).definition;
        copy.model = vehicle.name;
        copy.version = vehicle.version;
        if (vehicle.currency && vehicle.currency !== copy.currency) throw Error('Elegí una plantilla en la moneda del vehículo.');
        prepareOptions(copy.stages);
        copy.visuals = {};
        definition = copy;
        draw();
        notify('Plantilla cargada. Revisá la configuración antes de guardarla.');
      } finally { fields.disabled = false; }
    }));
    const templates=el('details','','config-more');
    templates.append(el('summary','Usar opciones de otra unidad'),grid(select,load));
    identity.append(templates);
  }
  function draw() {
    const fields = el('fieldset');
    fields.disabled = !writable;
    const cover = vehicle.images[0]?.src || definition.visuals.exterior?.[0]?.src;
    const status = el('div','','config-overview');
    if (cover) status.append(photoPreview(cover));
    const details = el('div');
    const price = vehicle.price==null ? 'Completá el precio en la ficha.' :
      vehicle.currency+' '+Number(vehicle.price).toLocaleString('es-AR');
    details.append(el('strong',price),el('p',saved.enabled?'Configurador publicado':saved.definition?'Borrador':'Sin publicar'));
    if (!cover) details.append(el('p','Agregá una portada en la ficha para ver el auto.'));
    if (canUpload && writable && !vehicle.images.length) {
      const picker=el('label','','photo-picker');
      const file=el('input');
      file.type='file';
      file.accept='image/jpeg,image/png,image/webp';
      picker.append(el('span','Agregar portada a la ficha'),file);
      details.append(picker);
      file.onchange=()=>action(async()=>{
        const selected=file.files?.[0];
        file.value='';
        if(!selected) return;
        const data=new FormData();
        data.append('file',selected);
        const alt=[vehicle.brand_name,vehicle.name,vehicle.version].filter(Boolean).join(' ').slice(0,300);
        const query=new URLSearchParams({revision:String(vehicle.revision),alt,real_unit:'false'});
        fields.disabled=true;
        try {
          await api(path+'/photos?'+query,'POST',data);
          Object.assign(vehicle,await api(path));
          draw();
          notify('Portada guardada en la ficha.');
        } finally { fields.disabled=false; }
      });
    } else if (canUpload) {
      const replace=el('a',cover?'Cambiar portada':'Agregar portada','back');
      replace.href=back.href;
      replace.onclick=()=>!dirty || confirm('¿Volver a la ficha sin guardar los cambios de las opciones?');
      details.append(replace);
    }
    status.append(details);
    const previousModel=normalize(definition.model);
    const changed=previousModel!==normalize(vehicle.name) && previousModel!==normalize(vehicle.brand_name+' '+vehicle.name)
      || normalize(definition.version)!==normalize(vehicle.version) || Number(definition.year)!==Number(vehicle.year);
    if(changed) details.append(el('p','Cambió el modelo, la versión o el año. Revisá si las opciones corresponden a esta unidad antes de publicar.'));
    definition.model=vehicle.name;
    definition.version=vehicle.version;
    definition.year=vehicle.year;
    definition.basePrice=Number(vehicle.price);
    if (definition.currency!==vehicle.currency && vehicle.currency && saved.definition) {
      details.append(el('p','Cambió la moneda. Revisá los adicionales antes de publicar.'));
    }
    definition.currency=vehicle.currency || definition.currency;
    const overview=section('Ficha del vehículo',status);
    templatesBlock(overview);
    fields.append(overview,stagesSection(definition,vehicle,writable,endpoint,form));
    if (definition.estimated) fields.append(input(definition,'estimated','Importes de demostración',{type:'checkbox'}));
    form.replaceChildren(fields);
    if (writable) {
      const footer=el('div','','editor-save');
      footer.innerHTML=formFooter(saved.enabled?'Guardar y publicar':'Publicar configurador',
        '<button type="submit" value="preview">Vista previa</button><button type="submit" value="draft">'+
        (saved.enabled?'Pasar a borrador':'Guardar borrador')+'</button>');
      footer.querySelector('button.primary')!.setAttribute('value','publish');
      const actions=footer.querySelector('.form-actions')!;
      actions.append(actions.querySelector('.primary')!);
      form.append(footer);
    }
  }
  draw();
  if (writable) bindForm(form,async event => {
    const fields = form.querySelector('fieldset')!;
    if (fields.disabled || form.querySelector('[aria-busy=true]')) throw Error('Esperá a que se termine de cargar la foto.');
    const intent=(event.submitter as HTMLButtonElement | null)?.value;
    const enabled=intent==='publish';
    if (!intent) return;
    if (intent==='draft' && saved.enabled && !confirm('¿Retirar el configurador del catálogo y guardar como borrador?')) return;
    if (!vehicle.version || !vehicle.year) throw Error('Completá versión y año en la ficha del vehículo.');
    for (const s of definition.stages) {
      if(!s.title) throw Error('Completá el nombre de cada categoría.');
      for(const o of s.options) {
        if(!o.label || typeof o.price!=='number') throw Error('Completá nombre y adicional en '+s.title+'.');
        if(o.image) o.image.alt=o.label;
      }
    }
    fields.disabled = true;
    try {
      if (intent === 'preview') {
        const result = await api(endpoint + '/preview','POST',{definition});
        if (form.isConnected) preview(form,vehicle,result.definition);
        return;
      }
      const result = await api(endpoint,'PUT',{revision:saved.revision,enabled,definition});
      Object.assign(saved,result);

      definition = result.definition;
      dirty=false;
      notify(!result.enabled ? 'Borrador guardado.' : vehicle.publication==='published' ? 'Configurador publicado.' : 'Opciones guardadas. Publicá el vehículo para mostrarlas.');
      if (result.enabled && vehicle.publication!=='published') { location.hash=back.hash; return; }
      draw();
    } finally { fields.disabled = false; }
  });
}
