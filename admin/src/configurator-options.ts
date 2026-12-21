import type { Row } from './ui';
import { button, collection, el, grid, input, section } from './configurator-fields';

const kinds: [string,string][] = [
  ['model','Modelo y versión'], ['exterior','Exterior'], ['colors','Pintura'], ['wheels','Llantas y neumáticos'],
  ['lighting','Iluminación'], ['interior','Interior'], ['equipment','Equipamiento'], ['packages','Paquetes'],
];
const categoryModes: [string,string][] = [['auto','Según los recursos'],['descriptive','Solo descripción']];
const required = {required:true};
export const amount = {type:'number',step:0.01,min:0,required:true};

function more(title: string, ...children: HTMLElement[]) {
  const area = el('details','','config-more');
  area.append(el('summary',title),...children);
  return area;
}

// IDs remain stable while the employee renames or reorders entries.
function code(prefix: string, items: Row[]) {
  const ids = new Set(items.map(item => item.id));
  let index = 1;
  while (ids.has(prefix + '-' + index)) index++;
  return prefix + '-' + index;
}

function identifier(row: Row, label: string) {
  return more('Código interno',input(row,'id',label,{required:true,help:'Se genera automáticamente. Si lo modificás, revisá los vínculos existentes.'}));
}

const today = () => new Date().toLocaleDateString('sv-SE');
export function ownSource() {
  return {id:'concesionaria',title:'Información de la concesionaria',market:'Argentina',consulted:today()};
}

export function sourcesSection(definition: Row, writable: boolean) {
  const sources = collection<Row>(definition.sources,'fuente',() => ({
    id:code('fuente',definition.sources),title:'',market:definition.market,consulted:today(),
  }),s => s.title,s => [
    grid(input(s,'title','Título de la fuente',required),input(s,'url','URL de origen',{type:'url',optional:true,help:'Opcional para documentación de la concesionaria.'}),
      input(s,'market','Mercado de la fuente',required),input(s,'consulted','Fecha de consulta',{type:'date',required:true})),
    identifier(s,'Código de fuente'),
  ],writable);
  return section('Fuentes',el('p','Registrá de dónde provienen los datos y las fotos. Revisá el mercado, la fecha y los permisos antes de publicar.'),sources);
}

function paintField(option: Row) {
  const area = el('div','','config-swatch');
  const picker = input(option,'swatch','Muestra de color',{type:'color'});
  const box = picker.querySelector('input')!;
  const hex = input(option,'swatch','Color hexadecimal',{optional:true});
  const value = hex.querySelector('input')!;
  value.placeholder = 'Sin muestra';
  value.pattern = '#[A-Fa-f0-9]{6}';
  box.addEventListener('input', () => { value.value = box.value; });
  value.addEventListener('input', () => { if (value.validity.valid) box.value = value.value; });
  area.append(picker,hex);
  return area;
}

function wheelFinish(finish: Row) {
  const controls = grid(input(finish,'brightness','Luminosidad de la llanta',{type:'range',min:0,max:3,step:0.01}));
  if (finish.lip) controls.append(input(finish,'lip','Color del aro',{type:'color'}));
  if (finish.tone) {
    const [sepia,saturation] = finish.tone.match(/[\d.]+/g).map(Number);
    const params = {sepia,saturation};
    controls.append(input(params,'sepia','Tono sepia',{type:'range',min:0,max:1,step:0.01}),
      input(params,'saturation','Saturación',{type:'range',min:0,max:3,step:0.01}));
    controls.addEventListener('input',() => { finish.tone = 'sepia(' + params.sepia + ') saturate(' + params.saturation + ')'; });
  }
  return more('Acabado sobre la rueda original',controls);
}

// Drop links to a deleted option. Never turn a matched photo into a general reference.
function unlink(definition: Row, deleted: Row[]) {
  const removed = new Set(deleted.map(o => o.id));
  const keep = (id: string) => !removed.has(id);
  const usable = (asset: Row) => !asset.match || asset.match.every(keep);
  for (const s of definition.stages) for (const o of s.options) {
    for (const field of ['requires','includes','excludes']) if (o[field]) o[field] = o[field].filter(keep);
    if (o.image && !usable(o.image)) delete o.image;
  }
  const {visuals} = definition;
  for (const key of ['exterior','wheels','lighting','interior','equipment','overhead']) {
    if (visuals[key]) visuals[key] = visuals[key].filter(usable);
  }
  const {profile,rig} = visuals;
  if (rig && ![rig.body,...rig.wheels.map((w: Row) => w.asset)].every(usable)) delete visuals.rig;
  if (profile) {
    if (profile.details) profile.details = profile.details.filter(keep);
    for (const id of removed) { delete profile.wheelFinishes?.[id]; delete profile.exteriorDetails?.[id]; }
    for (const view of ['interior','equipment']) if (profile[view] && !usable(profile[view])) delete profile[view];
  }
}

type Choices = () => [string,string][];
export function stagesSection(definition: Row, writable: boolean, sourceChoices: Choices, optionChoices: (except?: Row) => [string,string][],
                              optionImage: (option: Row, kind: string) => HTMLElement, refresh: () => void) {
  const stageList: Row[] = definition.stages;
  function remove(options: Row[]) {
    unlink(definition,options);
    refresh();
  }
  function optionFields(stage: Row, o: Row) {
    o.available ??= true;
    o.representation ??= 'auto';
    const related = {references:() => optionChoices(o),multiple:true};
    const details = grid(input(o,'label','Nombre comercial',required),input(o,'price','Precio adicional',amount),
      input(o,'standard','De serie',{type:'checkbox'}),input(o,'available','Disponible',{type:'checkbox'}));
    if (stage.kind === 'colors' || o.swatch) details.append(paintField(o));
    if (stage.kind === 'wheels' || o.size) details.append(input(o,'size','Tamaño',{optional:true}));
    if (['interior','equipment','packages'].includes(stage.kind) || o.material || o.color) {
      details.append(input(o,'material','Material',{optional:true}),input(o,'color','Color o combinación de colores',{optional:true}));
    }
    details.append(input(o,'description','Descripción',{type:'textarea'}),
      input(o,'representation','Representación de la opción',{
        choices:[...categoryModes,['visual',stage.kind === 'wheels' ? 'Superponer llanta calibrada' : 'Foto exacta']],required:true,
        help:stage.kind === 'wheels' ? 'Según los recursos conserva la foto de la llanta en la tarjeta. Superponé solo tomas preparadas.' : 'La foto exacta tiene prioridad. Sin ella se indica si falta la vista.',
      }));
    const finish = definition.visuals.profile?.wheelFinishes?.[o.id];
    return [
      details,optionImage(o,stage.kind),...(finish ? [wheelFinish(finish)] : []),
      more('Compatibilidades y características',grid(input(o,'requires','Requiere estas opciones',related),
        input(o,'excludes','Incompatible con',related),input(o,'includes','Incluye sin cargo adicional',related),
        input(o,'facts','Características incluidas',{type:'lines',help:'Una por línea.'}))),
      input(o,'sources','Fuentes de la opción',{references:sourceChoices,multiple:true}),
      identifier(o,'Código de opción'),
    ];
  }
  function stageFields(s: Row) {
    s.enabled ??= true;
    s.representation ??= 'auto';
    const category = input(s,'kind','Categoría',{choices:kinds,required:true});
    const title = input(s,'title','Nombre de la etapa',required);
    const options = el('div');
    function drawOptions() {
      options.replaceChildren(collection<Row>(s.options,'opción',() => ({
        id:code('opcion',stageList.flatMap(stage => stage.options)),label:'',description:'',price:0,available:true,
        standard:s.mode === 'single' && !s.options.length,sources:sourceChoices().length === 1 ? [sourceChoices()[0][0]] : [],
      }),o => o.label,o => optionFields(s,o),writable,o => remove([o])));
    }
    category.addEventListener('change',() => {
      if (!s.title || kinds.some(([,label]) => s.title === label)) {
        title.querySelector('input')!.value = s.title = kinds.find(([key]) => key === s.kind)![1];
      }
      drawOptions();
    });
    drawOptions();
    return [
      grid(title,category,input(s,'mode','Selección',{choices:[['single','Una opción'],['multiple','Varias opciones']],required:true}),
        input(s,'representation','Representación de la etapa',{choices:categoryModes,required:true}),
        input(s,'enabled','Etapa habilitada',{type:'checkbox'})),
      options,identifier(s,'Código de etapa'),
    ];
  }
  const stages = collection<Row>(stageList,'etapa',() => ({
    id:code('etapa',stageList),title:'Pintura',kind:'colors',mode:'single',options:[],
  }),s => s.title,s => stageFields(s),writable,s => remove(s.options));
  return section('Etapas y opciones',el('p','Podés dar a cada etapa el nombre que quieras. Para selección única, marcá una sola opción de serie sin recargo. Si quitás una opción, también se quitan sus vínculos y vistas específicas.'),stages);
}
