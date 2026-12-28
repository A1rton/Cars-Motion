import { api, type Row } from './ui';

const labels:Record<string,string> = {
  brand:'Marca', model:'Modelo', version:'Versión', year:'Año', price:'Precio', currency:'Moneda',
  basePrice:'Precio base', availability:'Disponibilidad', mileage:'Kilometraje', condition:'Condición',
  category_id:'Carrocería',color:'Color',branch_id:'Sucursal', engine:'Motor', fuel:'Combustible',
  transmission:'Transmisión', drive:'Tracción', doors:'Puertas', seats:'Plazas', power:'Potencia',
  torque:'Torque', consumption:'Consumo', steering:'Dirección',tractionControl:'Control de tracción',
  labels:'Nombres', label:'Nombre', description:'Descripción', available:'Disponible', standard:'De serie',
  enabled:'Mostrar al cliente', mode:'Selección', swatch:'Muestra', size:'Medida', title:'Categoría',
  alt:'Descripción de foto',cover:'Portada',real_unit:'Foto de la unidad',requires:'Requiere',excludes:'Excluye',
  includes:'Incluye',rights:'Procedencia',market:'Mercado',estimated:'Importes de demostración'
};
const values:Record<string,string>={new:'Nuevo',used:'Usado',available:'Disponible',out_of_stock:'Sin stock',single:'Única',multiple:'Múltiple'};
function readable(payload:Row) {
  const result=new Map<string,string>();
  const optionNames=new Map<string,string>((payload.stages??[]).flatMap((s:Row)=>s.options.map((o:Row)=>[o.id,o.label])));
  function add(prefix:string,row:Row) {
    for(const [key,value] of Object.entries(row)) {
      const name=labels[key.replace(/^spec_/,'')];
      if (!name || value==null || value==='') continue;
      if (Array.isArray(value)) {
        if (['requires','includes','excludes'].includes(key) && value.length)
          result.set(prefix+name,value.map(id=>optionNames.get(id) || 'Opción retirada').sort().join(', '));
        continue;
      }
      if(typeof value==='object' || key==='mileage' && row.condition==='new') continue;
      const text=['price','basePrice','mileage'].includes(key) && Number.isFinite(Number(value))
        ? Number(value).toLocaleString('es-AR',{maximumFractionDigits:2})
        : typeof value==='boolean'?(value?'Sí':'No'):String(value);
      result.set(prefix+name,values[text] || text);
    }
  }
  if(payload.images && !payload.fields) {
    payload.images.forEach((image:Row,i:number)=>add('Posición '+(i+1)+' · ',image));
  } else if(payload.fields) {
    add('',payload.fields);
    for(const rows of Object.values(payload.features??{}) as Row[][])
      for(const item of rows) result.set('Característica · '+(item.label || 'Sin nombre'),item.value || 'Sin completar');
    (payload.images as Row[]).forEach((image,i)=>add('Foto '+(i+1)+' · ',image));
  } else {
    add('',payload);
    for(const [index,stage] of (payload.stages??[]).entries()) {
      const prefix='Categoría '+(index+1)+' · ';
      add(prefix,stage);
      for(const [i,option] of stage.options.entries()) {
        const path=(stage.title || 'Categoría '+(index+1))+' · Opción '+(i+1)+' · ';
        add(path,option);
        if(option.image) add(path,option.image);
      }
    }
  }
  return result;
}
export async function currentEdition(scope:string,target:string,path:string) {
  if(scope==='showcase') {
    const [draft,record]=await Promise.all([api(path),api('admin/showcase')]);
    return {draft,base:record.revision,applied:record.applied,vehicles:record.vehicles};
  }
  const endpoint='admin/vehicles/'+encodeURIComponent(target);
  const [draft,record]=await Promise.all([api(path),scope==='new'?null:api(endpoint+(scope==='configurator'?'/configurator':''))]);
  const base=record?.revision??0;
  let applied:Row={};
  if(scope==='vehicle') {
    const fields={...record,brand:record.brand_name,model:record.name};
    for(const [k,v] of Object.entries(record.specifications??{})) fields['spec_'+k]=v;
    applied={fields,features:Object.fromEntries(Object.entries(record.specifications??{}).filter(([,v])=>Array.isArray(v))),images:record.images};
  } else if(scope==='configurator') applied=record.definition??{stages:[]};
  return {draft,base,applied};
}

export function compareEditions(local:Row,current:Row,allowContinue:()=>Promise<void>) {
  const dialog=document.createElement('dialog');
  const heading=document.createElement('h2');
  heading.id='draft-review-heading'; heading.textContent='Comparar ediciones';
  dialog.setAttribute('aria-labelledby',heading.id);
  dialog.className='draft-review';
  const description=document.createElement('p');
  description.textContent='Revisá los datos de tu copia y la versión vigente antes de continuar.';
  const list=document.createElement('ul');
  const mine=readable(local), theirs=readable(current);
  for(const name of new Set([...mine.keys(),...theirs.keys()])) {
    if(mine.get(name)===theirs.get(name)) continue;
    const item=document.createElement('li');
    for(const text of [name,'Mi edición: '+(mine.get(name)??'Sin cargar'),'Vigente: '+(theirs.get(name)??'Sin cargar')]) {
      const line=document.createElement(item.childElementCount?'span':'strong');
      line.textContent=text; item.append(line);
    }
    list.append(item);
  }
  if(!list.childElementCount) list.textContent='Los campos comerciales comparados coinciden. Revisá también las fotos y la compatibilidad.';
  const back=document.createElement('button');
  back.type='button'; back.textContent='Volver a mi copia'; back.onclick=()=>dialog.close();
  const resume=document.createElement('button');
  resume.type='button'; resume.textContent='Conservar mi edición como borrador';
  const error=document.createElement('p'); error.setAttribute('role','alert');
  resume.onclick=async()=>{
    if(!confirm('¿Guardar tu edición completa como borrador privado sobre la revisión que acabás de ver? La ficha publicada se conserva.')) return;
    resume.disabled=true;
    try { await allowContinue(); }
    catch(e){error.textContent=(e as Error).message;resume.disabled=false;}
  };
  dialog.append(heading,description,list,error,back,resume);
  document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
}
