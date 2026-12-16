import { referenceVehicles } from '../../src/reference-vehicles.js';
import { api, bindForm, formFooter, notify, type Row } from './ui';
import { button, collection, el, grid, input, optionalBlock, section } from './configurator-fields';
import './configurator.css';

const kinds: [string,string][] = [
  ['model','Modelo y versión'], ['exterior','Exterior'], ['colors','Pintura'], ['wheels','Llantas y neumáticos'],
  ['lighting','Iluminación'], ['interior','Interior'], ['equipment','Equipamiento'], ['packages','Paquetes'],
];
const views = [['exterior','Exterior'],['wheels','Ruedas'],['lighting','Iluminación'],['interior','Habitáculo'],['equipment','Equipamiento'],['overhead','Vista cenital del resumen']];
const required = {required:true};
const amount = {type:'number',step:0.01,min:0,required:true};
const coordinate = {type:'number',min:0,max:16384,step:0.01,required:true};
const identifier = {required:true,help:'Código único en minúsculas, con números o guiones.'};
const asset = () => ({src:'',alt:'',sourceId:'',rights:'',match:[]});
const wheel = () => ({asset:asset(),x:'',y:'',radius:''});
const newStage = () => ({id:'',title:'',kind:'model',mode:'single',options:[]});
const newOption = () => ({id:'',label:'',description:'',price:0,available:true,standard:false,sources:[]});

const templates = import.meta.glob<Row>('../../shared/configurators/*.json', {eager:true,import:'default'});
const normalize = (value: unknown) => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const bodyType = (value: unknown) => normalize(value).replace(/^sedan$/, 'berlina').replace(/^hatchback$/, 'compacto');

function matchingTemplates(vehicle: Row) {
  if (vehicle.condition !== 'new' || !vehicle.version) return [];
  return Object.entries(templates).flatMap(([path, template]) => {
    const id = path.split('/').pop()!.slice(0, -5);
    const reference = id === 'mercedes-a200-progressive'
      ? {brand:'mercedes-benz',category:'Compacto',reference:'Clase A Hatchback W177 actualizado, 163 CV, ficha 04.23'}
      : referenceVehicles.find(item => item.id === id);
    if (!reference || vehicle.brand !== reference.brand ||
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
  intro.append(back,el('h1','Configurador de fábrica'),el('p',[vehicle.brand_name,vehicle.name,vehicle.version,vehicle.year].filter(Boolean).join(' · ')));
  header.append(intro);
  main.replaceChildren(header);
  if (!saved.definition && !writable) {
    main.append(section('Configuración pendiente',el('p','Todavía no se cargaron opciones de fábrica para esta unidad.')));
    return;
  }
  let definition: Row = saved.definition ?? {
    model:vehicle.name,version:vehicle.version ?? '',year:vehicle.year ?? '',market:'Argentina',
    currency:vehicle.currency ?? 'USD',basePrice:vehicle.price == null ? '' : Number(vehicle.price),estimated:true,
    sources:[],stages:[],visuals:{},
  };
  const availability = {enabled:saved.enabled};
  const form = el('form','','config-editor');
  main.append(form);
  form.addEventListener('invalid', event => {
    if (!(event.target instanceof HTMLElement)) return;
    for (let parent = event.target.parentElement; parent && parent !== form; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
  },true);
  function sourceChoices(): [string,string][] {
    return definition.sources.filter((s: Row) => s.id).map((s: Row) => [s.id,s.title || s.id]);
  }
  function optionChoices(except?: Row): [string,string][] {
    return definition.stages.flatMap((s: Row) => s.options.filter((o: Row) => o.id && o !== except)
      .map((o: Row) => [o.id,[s.title,o.label || o.id].filter(Boolean).join(' · ')]));
  }
  function optionFields(o: Row) {
    o.available ??= true;
    const related = {references:() => optionChoices(o),multiple:true};
    return [
      grid(input(o,'label','Nombre comercial',required),input(o,'id','Código de opción',identifier),
        input(o,'price','Precio adicional',amount),input(o,'swatch','Muestra de color',{optional:true,help:'Hexadecimal de seis cifras, por ejemplo #AABBCC.'})),
      grid(input(o,'standard','De serie',{type:'checkbox'}),input(o,'available','Disponible',{type:'checkbox'})),
      grid(input(o,'description','Descripción',{type:'textarea'}),input(o,'facts','Características incluidas',{type:'lines',help:'Una por línea.'})),
      grid(input(o,'sources','Fuentes de la opción',{references:sourceChoices,multiple:true,required:true}),
        input(o,'requires','Requiere estas opciones',related),input(o,'excludes','Incompatible con',related),input(o,'includes','Incluye sin cargo adicional',related)),
    ];
  }
  function assetFields(a: Row) {
    return [grid(input(a,'src','Archivo o foto de la unidad',{required:true,list:'config-photos',help:'Elegí una foto cargada en la ficha o escribí su ruta local bajo media/.'}),
      input(a,'alt','Descripción de la imagen',required),input(a,'sourceId','Fuente del recurso',{references:sourceChoices,required:true}),
      input(a,'rights','Licencia o permiso comercial',{type:'textarea',required:true}),
      input(a,'match','Representa estas opciones',{multiple:true,references:optionChoices})),
      optionalBlock(a,'focus','Encuadre de cámara',() => ({x:50,y:50,scale:1}),focus => [grid(
        input(focus,'x','Foco horizontal (%)',{...coordinate,max:100}),input(focus,'y','Foco vertical (%)',{...coordinate,max:100}),
        input(focus,'scale','Aumento',{...coordinate,min:1,max:5}))],writable)];
  }
  function rigFields(rig: Row) {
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
  function draw() {
    const fields = el('fieldset');
    fields.disabled = !writable;
    const mediaPaths = el('datalist');
    mediaPaths.id = 'config-photos';
    for (const photo of vehicle.images) mediaPaths.append(new Option(photo.alt,photo.src));
    const identity = section('Modelo y mercado',grid(input(definition,'model','Modelo de la unidad',required),input(definition,'version','Versión exacta',required),
      input(definition,'year','Año modelo',{type:'number',min:1900,max:2200,required:true}),input(definition,'market','Mercado',required)));
    const matches = writable && !saved.definition ? matchingTemplates(vehicle) : [];
    if (matches.length) {
      const choice = {id:matches[0].id};
      const select = input(choice,'id','Plantilla compatible',{choices:matches.map(item => [item.id,item.title])});
      const load = button('Cargar plantilla',() => {
        const selected = matches.find(item => item.id === choice.id);
        if (!selected) return;
        const {template,title,edition} = selected;
        const keepBase = vehicle.price != null && vehicle.currency === template.currency;
        const prices = keepBase
          ? 'Se conserva el precio base de la unidad. Los adicionales son de demostración.'
          : 'La plantilla usa importes de demostración en ' + template.currency + '.';
        if (!confirm('¿Confirmás que coinciden el mercado, la generación y la carrocería de esta unidad?\n\n' +
            title + '\n' + edition + '\n\nSe reemplazará el contenido del formulario. ' + prices)) return;
        definition = structuredClone(template);
        definition.model = vehicle.name;
        definition.version = vehicle.version;
        if (keepBase) definition.basePrice = Number(vehicle.price);
        draw();
        notify('Plantilla cargada. Revisá la configuración antes de guardarla.');
      });
      identity.append(grid(select,load));
    }
    const sources = collection<Row>(definition.sources,'fuente',() => ({id:'',title:'',url:'',market:definition.market,consulted:''}),s => s.title,
      s => [grid(input(s,'title','Título de la fuente',required),input(s,'id','Código de fuente',identifier),
        input(s,'url','URL de origen',{type:'url',required:true}),input(s,'market','Mercado de la fuente',required),input(s,'consulted','Fecha de consulta',{type:'date',required:true}))],writable);
    const stages = collection<Row>(definition.stages,'etapa',newStage,s => s.title,s => [
      grid(input(s,'title','Nombre de la etapa',required),input(s,'id','Código de etapa',identifier),input(s,'kind','Categoría',{choices:kinds,required:true}),
        input(s,'mode','Selección',{choices:[['single','Una opción'],['multiple','Varias opciones']],required:true})),
      collection<Row>(s.options,'opción',newOption,o => o.label,optionFields,writable),
    ],writable);
    const visuals = section('Recursos visuales',el('p','Vinculá cada imagen a la versión y las opciones que representa.'));
    for (const [key,name] of views) {
      const area = el('details','','config-item');
      area.append(el('summary',name),collection<Row>(definition.visuals[key] ??= [],'imagen',asset,a => a.alt,assetFields,writable));
      visuals.append(area);
    }
    visuals.append(optionalBlock(definition.visuals,'rig','Entrada con ruedas sincronizadas',() => ({width:'',height:'',body:asset(),wheels:[wheel(),wheel()]}),rigFields,writable));
    fields.append(identity,section('Fuentes',sources),section('Etapas y opciones',stages),visuals,
      section('Precio y publicación',grid(input(definition,'basePrice','Precio base',amount),input(definition,'currency','Moneda',{choices:[['ARS','Pesos argentinos'],['USD','Dólares estadounidenses']],required:true}),
        input(definition,'estimated','Precios estimados de demostración',{type:'checkbox'}),input(availability,'enabled','Habilitar configurador público',{type:'checkbox'}))));
    form.replaceChildren(mediaPaths,fields);
    if (writable) {
      const footer = el('div','','editor-save');
      footer.innerHTML = formFooter('Guardar configuración');
      form.append(footer);
    }
  }
  draw();
  if (writable) bindForm(form,async () => {
    const fields = form.querySelector('fieldset')!;
    fields.disabled = true;
    let result;
    try { result = await api(path + '/configurator','PUT',{revision:saved.revision,enabled:availability.enabled,definition}); }
    finally { fields.disabled = false; }
    saved.revision = result.revision;
    saved.definition = result.definition;
    definition = result.definition;
    notify('Configuración guardada.');
    draw();
  });
}
