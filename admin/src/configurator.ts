import { vehicles, demoDefinition } from '../../src/catalog-data.js';
import { action, api, bindForm, formFooter, notify, type Row } from './ui';
import { button, collection, el, grid, input, optionalBlock, section } from './configurator-fields';
import { amount, ownSource, sourcesSection, stagesSection } from './configurator-options';
import { mediaEditor } from './configurator-media';
import { notices, preview } from './configurator-preview';
import './configurator.css';

const views = [['exterior','Exterior'],['wheels','Ruedas'],['lighting','Ópticas'],['interior','Habitáculo y asientos'],['equipment','Tablero y equipamiento'],['overhead','Vista cenital del resumen']];
const required = {required:true};
const coordinate = {type:'number',min:0,max:16384,step:0.01,required:true};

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
    const model = template.stages.find((stage: Row) => stage.kind === 'model')?.options[0];
    const edition = [reference.reference, model?.description].filter(Boolean).join(' · ');
    const title = [vehicle.brand_name,template.model,template.version].join(' ') + ' · ' + template.year + ' · ' + template.market;
    return [{id,template,title,edition}];
  });
}

export async function renderConfigurator(main: HTMLElement, id: string, writable: boolean) {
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
    model:vehicle.name,version:vehicle.version ?? '',year:vehicle.year ?? '',market:'Argentina',
    currency:vehicle.currency ?? 'USD',basePrice:vehicle.price == null ? '' : Number(vehicle.price),estimated:true,
    sources:[ownSource()],stages:[],visuals:{},
  };
  const endpoint = path + '/configurator';
  const availability = {enabled:saved.enabled};
  const form = el('form','','config-editor');
  main.append(form);
  form.addEventListener('invalid', event => {
    if (!(event.target instanceof HTMLElement)) return;
    for (let parent = event.target.parentElement; parent && parent !== form; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
  },true);
  function updateNotices() {
    const current = form.querySelector<HTMLDetailsElement>('.config-section .config-notices');
    if (!current) return;
    const next = notices(definition);
    next.open = current.open;
    current.replaceWith(next);
  }
  form.addEventListener('change',updateNotices);
  form.addEventListener('click',event => {
    if (event.target instanceof HTMLButtonElement) requestAnimationFrame(updateNotices);
  });
  function sourceChoices(): [string,string][] {
    return definition.sources.filter((s: Row) => s.id).map((s: Row) => [s.id,s.title || s.id]);
  }
  function optionChoices(except?: Row): [string,string][] {
    return definition.stages.flatMap((s: Row) => s.options.filter((o: Row) => o.id && o !== except)
      .map((o: Row) => [o.id,[s.title,o.label || o.id].filter(Boolean).join(' · ')]));
  }
  function rigFields(rig: Row, assetFields: (asset: Row) => HTMLElement[]) {
    rig.direction ??= 'left';
    const dimensions = grid(input(rig,'width','Ancho del plano (px)',{...coordinate,min:1,step:1}),
      input(rig,'height','Alto del plano (px)',{...coordinate,min:1,step:1}),
      input(rig,'direction','Dirección de la marcha',{choices:[['left','Hacia la izquierda'],['right','Hacia la derecha']]}));
    const body = el('div','','config-part');
    body.append(el('h3','Carrocería sin ruedas'),...assetFields(rig.body));
    const wheels = rig.wheels.map((w: Row,i: number) => {
      const part = el('div','','config-part');
      part.append(el('h3','Rueda ' + (i + 1)),grid(input(w,'x','Centro horizontal (px)',coordinate),
        input(w,'y','Centro vertical (px)',coordinate),input(w,'radius','Radio vertical (px)',{...coordinate,min:.01}),
        input(w,'radiusX','Radio horizontal (px)',{...coordinate,min:.01,optional:true,required:false})),...assetFields(w.asset));
      return part;
    });
    return [dimensions,body,...wheels];
  }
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
          title + '\n' + (selected?.edition ?? '') + '\n\nSe reemplazará el contenido del formulario. Si la moneda coincide se conservará el precio base de la ficha. Revisá precios, fotos y permisos antes de publicar.')) return;
      const fields = form.querySelector('fieldset')!;
      fields.disabled = true;
      try {
        const copy = selected ? structuredClone(selected.template) : (await api(endpoint + '/copy','POST',{id:choice.id.slice(5)})).definition;
        copy.model = vehicle.name;
        copy.version = vehicle.version;
        if (vehicle.price != null && vehicle.currency === copy.currency) copy.basePrice = Number(vehicle.price);
        definition = copy;
        draw();
        notify('Plantilla cargada. Revisá la configuración antes de guardarla.');
      } finally { fields.disabled = false; }
    }));
    identity.append(grid(select,load));
  }
  function draw() {
    const fields = el('fieldset');
    fields.disabled = !writable;
    const media = mediaEditor(vehicle,definition,endpoint,writable,sourceChoices,optionChoices,draw);
    const identity = section('Modelo y mercado',grid(input(definition,'model','Modelo de la unidad',required),input(definition,'version','Versión exacta',required),
      input(definition,'year','Año modelo',{type:'number',min:1900,max:2200,required:true}),input(definition,'market','Mercado',required)));
    templatesBlock(identity);
    const visuals = section('Otras vistas',el('p','Agregá una vista de referencia o vinculala con la combinación de opciones que muestra. Para una sola opción, también podés cargarla en su etapa.'));
    for (const [key,name] of views) {
      const area = el('details','','config-item');
      area.append(el('summary',name),collection<Row>(definition.visuals[key] ??= [],'imagen',media.blank,a => a.alt,media.imageFields,writable));
      visuals.append(area);
    }
    const rig = el('details','','config-more');
    rig.append(el('summary','Avanzado · Capas independientes'),
      el('p','Solo para recursos ya separados en carrocería y dos ruedas. Para una foto completa usá Fotografía lateral.'),
      optionalBlock(definition.visuals,'rig','Entrada con ruedas sincronizadas',() => ({
        width:'',height:'',body:media.blank(),wheels:[0,1].map(() => ({asset:media.blank(),x:'',y:'',radius:''})),
      }),item => rigFields(item,media.imageFields),writable));
    visuals.append(rig);
    const status = saved.enabled ? 'Configurador habilitado' : saved.definition ? 'Borrador guardado' : 'Sin publicar';
    const subtitle = vehicle.publication === 'published'
      ? 'La ficha está publicada. Al deshabilitar el configurador y guardar se retira el botón Configurar.'
      : 'El botón Configurar aparecerá cuando publiques la ficha y habilites el configurador.';
    const enable = input(availability,'enabled','Habilitar configurador público',{type:'checkbox'});
    const price = section('Precio y publicación',el('p',status + ' · ' + subtitle),
      grid(input(definition,'basePrice','Precio base',amount),input(definition,'currency','Moneda',{choices:[['ARS','Pesos argentinos'],['USD','Dólares estadounidenses']],required:true}),
        input(definition,'estimated','Precios estimados de demostración',{type:'checkbox'}),enable));
    const checks = notices(definition);
    checks.open = true;
    price.append(checks);
    fields.append(identity,sourcesSection(definition,writable),media.profileSection(),
      stagesSection(definition,writable,sourceChoices,optionChoices,media.optionImage,draw),visuals,price);
    form.replaceChildren(fields);
    if (writable) {
      const footer = el('div','','editor-save');
      footer.innerHTML = formFooter(saved.enabled ? 'Guardar configuración' : 'Guardar borrador',
        '<button type="submit" value="preview">Vista previa</button>');
      if (!saved.enabled) {
        const save = footer.querySelector<HTMLButtonElement>('button.primary')!;
        save.classList.remove('primary');
        save.value = 'draft';
        const publish = el('button','Publicar configurador','primary');
        publish.type = 'submit';
        publish.value = 'publish';
        footer.querySelector('.form-actions')!.append(publish);
        const update = () => { save.hidden = availability.enabled; };
        enable.addEventListener('change',update);
        update();
      }
      form.append(footer);
    }
  }
  draw();
  if (writable) bindForm(form,async event => {
    if (form.querySelector('[aria-busy=true]')) throw new Error('Esperá a que terminen de cargarse las fotografías.');
    const fields = form.querySelector('fieldset')!;
    if (fields.disabled) throw new Error('Esperá a que termine la operación.');
    const intent = (event.submitter as HTMLButtonElement | null)?.value;
    const enabled = intent === 'publish' || (intent !== 'draft' && availability.enabled);
    fields.disabled = true;
    try {
      if (intent === 'preview') {
        const result = await api(endpoint + '/preview','POST',{definition});
        if (form.isConnected) preview(form,vehicle,result.definition);
        return;
      }
      const result = await api(endpoint,'PUT',{revision:saved.revision,enabled,definition});
      Object.assign(saved,result);
      availability.enabled = result.enabled;
      definition = result.definition;
      notify(result.enabled ? 'Configuración habilitada y guardada.' : 'Borrador guardado. Configurador deshabilitado.');
      draw();
    } finally { fields.disabled = false; }
  });
}
