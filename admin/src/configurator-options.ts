import type { EditorDraft } from './draft';
import { action, notify, type Row } from './ui';
import { button, collection, el, grid, input, revealItem, section } from './configurator-fields';
import { wheelPhoto } from './wheel-photo';

const kinds:[string,string][] = [
  ['colors','Pintura'],['wheels','Llantas'],['interior','Interior'],['lighting','Luces'],
  ['equipment','Equipo'],['exterior','Exterior'],['packages','Paquetes'],
];
const key = () => crypto.randomUUID();
const amount = {type:'number',step:.01,min:0};
const required = {required:true};
const photoKind = (s:Row) => ['colors','wheels'].includes(s.kind);

export function photoPreview(src:string, wheel=false) {
  const box=el('div','','option-preview');
  const img=el('img');
  img.alt=wheel?'Llanta':'Vista del vehículo';
  img.src=src.startsWith('/') ? src : '/'+src;
  img.onload=()=>{
    // An opaque run inside a transparent bottom edge can indicate a clipped cutout.
    if (!wheel && new URL(img.src).origin === location.origin) {
      const strip = document.createElement('canvas');
      strip.width = 256;
      strip.height = 1;
      const ctx = strip.getContext('2d');
      if (ctx) {
        ctx.drawImage(img,0,img.naturalHeight-1,img.naturalWidth,1,0,0,strip.width,1);
        const pixels = ctx.getImageData(0,0,strip.width,1).data;
        const solid = pixels.filter((alpha,i) => i%4 === 3 && alpha > 200).length;
        if (solid >= 5 && solid < 240 && pixels[3] < 20 && pixels.at(-1)! < 20) {
          box.append(el('small','La foto llega al borde inferior. Revisá si se ven las ruedas completas en el archivo original.'));
        }
      }
    }
    if(Math.max(img.naturalWidth,img.naturalHeight)<(wheel?300:1000)) {
      box.append(el('small','Esta foto puede verse poco nítida. Podés reemplazarla por el original.'));
    }
  };
  img.onerror=()=>box.replaceChildren(el('small','No se pudo mostrar la foto. Elegí otra.'));
  box.append(img);
  return box;
}

export function stagesSection(def:Row, vehicle:Row, writable:boolean, draft:EditorDraft|null, form:HTMLFormElement) {
  // A fixed model is already in the vehicle form. Retain its sources and rules.
  const groups:Row[]=def.stages;
  const fixed=groups.filter(s=>s.kind==='model' && s.options.every((o:Row)=>o.standard));
  const editable=groups.filter(s=>!fixed.includes(s));
  const changed=()=>form.dispatchEvent(new Event('input'));
  const syncOrder=()=>{ def.stages=[...fixed,...editable]; changed(); };
  const all=():Row[]=>(def.stages as Row[]).flatMap(s=>s.options);
  const source=()=>{
    const own=def.sources.find((s:Row)=>s.title==='Información de la concesionaria');
    if (own) return own.id;
    const id=key();
    def.sources.push({id,title:'Información de la concesionaria',market:def.market,consulted:new Date().toISOString().slice(0,10)});
    return id;
  };
  const unlink=(removed:Row)=>{
    for(const o of all()) for(const relation of ['requires','excludes','includes']) {
      if(o[relation]) o[relation]=o[relation].filter((id:string)=>id!==removed.id);
    }
  };
  function photo(s:Row,o:Row) {
    const box=el('div','','config-option-photo');
    const wheel=s.kind==='wheels';
    const label=el('label',wheel?'Foto de la llanta':'Foto del auto en este color');
    const file=el('input');
    file.type='file';
    file.accept='image/jpeg,image/webp,image/png';
    const status=el('small');
    status.setAttribute('role','status');
    label.className='photo-picker';
    label.append(el('span','Elegir foto'),file);
    const image=el('div');
    const rights=el('details','','config-more');
    const heading=el('summary','Procedencia de la foto');
    const own='Foto propia de la concesionaria';
    const authorized=o.image?.rights && o.image.rights!==own;
    const permission={kind:authorized?'authorized':'own',detail:authorized?o.image.rights:''};
    const origin=input(permission,'kind','Procedencia',{required:true,choices:[['own','Foto propia'],['authorized','Foto autorizada']]});
    const detail=input(permission,'detail','Autor y permiso de uso');
    origin.addEventListener('change',()=>{detail.hidden=permission.kind==='own';});
    const syncRights=()=>{
      detail.hidden=permission.kind==='own';
      detail.querySelector('input')!.required=!detail.hidden;
      if (o.image) o.image.rights=detail.hidden?own:permission.detail;
    };
    rights.oninput=rights.onchange=syncRights;
    if(o.image) {
      rights.open=!!authorized;
      rights.append(heading,grid(origin,detail));
      syncRights();
    }
    const update=()=>{
      const original=!wheel && o.standard && !o.image;
      const src=o.image?.src || (original && vehicle.images[0]?.src);
      image.replaceChildren(...(src?[photoPreview(src,wheel)]:[]));
      if(original && src) image.append(el('small','Se usa la portada de la ficha.'));
      if(o.image?.pendingFile && draft) {
        const pendingId=o.image.pendingFile;
        image.append(el('small','Foto pendiente de cargar.'));
        void draft.previewFile(pendingId).then(blob=>{
          if(!blob || o.image?.pendingFile!==pendingId || !image.isConnected) return;
          const url=URL.createObjectURL(blob);
          const thumb=el('img');
          thumb.alt='Foto pendiente';
          thumb.onload=thumb.onerror=()=>URL.revokeObjectURL(url);
          thumb.src=url;
          const box=el('div','','option-preview');
          box.append(thumb);
          image.prepend(box);
        }).catch(()=>{});
      }
      else if(!src) image.append(el('small',wheel && o.standard?'Foto opcional para la llanta de serie.':'Falta la foto.'));
      if(o.image && writable) image.append(button('Quitar foto',()=>{
        if(!confirm('¿Quitar la foto de esta opción?')) return;
        delete o.image;
        rights.replaceChildren();
        permission.kind='own';
        permission.detail='';
        origin.querySelector('select')!.value='own';
        detail.querySelector('input')!.value='';
        update();
        box.dispatchEvent(new Event('input',{bubbles:true}));
      }));
    };
    form.addEventListener('photo-ready',event=>{
      if((event as CustomEvent).detail===o) update();
    });
    file.onchange=()=>action(async()=>{
      const selected=file.files?.[0];
      file.value='';
      if(!selected) return;
      if(!['image/jpeg','image/png','image/webp'].includes(selected.type) || selected.size>10*1024*1024) {
        throw Error('Elegí una foto JPG, PNG o WebP de hasta 10 MB.');
      }
      const fields=form.querySelector('fieldset')!;
      fields.disabled=true;
      box.setAttribute('aria-busy','true');
      status.textContent='Preparando foto…';
      try {
        const upload=wheel?await wheelPhoto(selected,form):selected;
        if(!upload || !form.isConnected) return;
        status.textContent='Subiendo foto…';
        if(!draft) return;
        const pendingFile=await draft.stage(upload);
        o.image={pendingFile,alt:o.label || s.title,sourceId:source(),rights:'Foto propia de la concesionaria'};
        rights.replaceChildren(heading,grid(origin,detail));
        syncRights();
        update();
        box.dispatchEvent(new Event('input',{bubbles:true}));
        await draft.flush();
      } catch(e) {
        throw Error(e instanceof DOMException?'No pudimos leer la foto. Probá con otra.':(e as Error).message);
      } finally {
        fields.disabled=!writable;
        box.removeAttribute('aria-busy');
        status.textContent='';
      }
    });
    box.append(image,label,status,rights);
    update();
    return {box,update};
  }
  function fields(s:Row,o:Row) {
    const price=input(o,'price','Adicional ('+def.currency+')',amount);
    price.querySelector('input')!.placeholder='Precio pendiente';
    const standard=input(o,'standard','De serie',{type:'checkbox'});
    const available=input(o,'available','Disponible',{type:'checkbox'});
    const picture=photoKind(s)?photo(s,o):null;
    function sync(){
      const amount=price.querySelector('input')!;
      const active=available.querySelector('input')!;
      standard.querySelector('input')!.checked=o.standard;
      if(o.standard){ o.price=0; amount.value='0'; active.checked=o.available=true; }
      if(o.price==null) amount.value='';
      amount.disabled=active.disabled=o.standard;
      picture?.update();
    }
    const part=el('div','','option-fields');
    part.addEventListener('series',sync);
    standard.addEventListener('change',()=>{
      if(o.standard && o.price>0 && !confirm('Al pasar '+o.label+' a serie, su adicional se reemplaza por 0. ¿Continuar?')){
        o.standard=false;
        sync();
        return;
      }
      if(o.standard && s.mode==='single') for(const other of s.options) {
        if(other!==o && other.standard) { other.standard=false; other.price=null; }
      }
      if(!o.standard) o.price=null;
      const list=part.closest('.config-list');
      list?.querySelectorAll('.option-fields').forEach(node=>node.dispatchEvent(new Event('series')));
      list?.querySelectorAll('.config-item').forEach(node=>node.dispatchEvent(new Event('refresh-caption')));
    });
    sync();
    const extra:HTMLElement[]=[];
    if(s.kind==='colors'){
      const picker=input(o,'swatch','Muestra',{type:'color'});
      const control=picker.querySelector('input')!;
      const choose=button('Confirmar muestra',()=>{
        o.swatch=control.value;
        display();
        changed();
      });
      const state=el('small');
      const display=()=>{state.textContent=o.swatch?'Muestra confirmada':'Muestra pendiente. Elegí el tono o confirmá el que ves.';choose.hidden=!!o.swatch;};
      control.addEventListener('input',display);
      control.addEventListener('change',()=>{o.swatch=control.value;display();});
      picker.append(state,choose);
      display();
      extra.push(picker);
    }
    if(s.kind==='wheels') extra.push(input(o,'size','Medida',{optional:true}));
    part.append(grid(input(o,'label','Nombre',required),...extra,price),
      grid(standard,available));
    if(s.kind!=='colors') part.append(input(o,'description','Descripción'));
    if(picture) part.append(picture.box);
    const choices=():[string,string][]=>(def.stages as Row[]).flatMap(g=>g.options.filter((item:Row)=>item!==o).map((item:Row)=>[item.id,g.title+' · '+(item.label || 'Sin nombre')]));
    const rules=el('details','','config-more');
    rules.append(el('summary','Compatibilidad'),grid(...[['requires','Requiere'],['excludes','Incompatible con'],['includes','Incluye']].map(([id,title])=>
      input(o,id,title,{multiple:true,references:choices}))));
    part.append(rules);
    return [part];
  }
  const category=(s:Row)=>{
    s.enabled??=true;
    const settings=grid(input(s,'title','Nombre de la categoría',required),input(s,'enabled','Mostrar al cliente',{type:'checkbox'}));
    const visibility=settings.querySelector<HTMLInputElement>('[data-key=enabled]')!;
    visibility.addEventListener('change',()=>{
      if(s.enabled && s.kind==='colors' && editable.some(other=>other!==s && other.enabled!==false && other.kind==='colors')){
        s.enabled=visibility.checked=false;
        notify('Ya hay una categoría Pintura visible. Reuní ahí los colores.',true);
      }
      if(!editable.some(other=>other.enabled!==false)) notify('El cliente verá el auto y el total, sin categorías.');
    });
    if(!photoKind(s)){
      const mode=input(s,'mode','El cliente puede elegir',{required:true,choices:[['single','Una opción'],['multiple','Varias opciones']]});
      mode.addEventListener('change',()=>{
        if(s.mode==='single' && s.options.filter((o:Row)=>o.standard).length>1){
          s.mode='multiple'; mode.querySelector('select')!.value='multiple';
          notify('Dejá una sola opción de serie antes de elegir «Una opción».',true);
        }
      });
      settings.append(mode);
    }
    const add=()=>{
      const standard=s.mode==='single' && !s.options.some((o:Row)=>o.standard);
      return {id:key(),label:standard && s.kind==='colors'?vehicle.color || '':'',standard,available:true,
        description:'',price:standard?0:null,sources:[source()]};
    };
    const options=collection<Row>(s.options,'opción',add,o=>(o.label || 'Nueva opción')+
      (o.standard?' · De serie':o.price==null?' · Precio pendiente':o.price===0?' · Sin adicional':'')+(photoKind(s) && !o.standard && !o.image?' · Foto pendiente':!o.available?' · No disponible':''),
      o=>fields(s,o),writable,unlink,changed);
    return [settings,options];
  };
  const choice={kind:'colors'};
  const type=input(choice,'kind','Tipo de categoría',{choices:kinds,required:true});
  const list:HTMLElement=collection<Row>(editable,'categoría',()=>{
    const paint=editable.find(s=>s.kind==='colors' && s.enabled!==false);
    if(choice.kind==='colors' && paint) {
      revealItem(list,paint.id);
      notify('Agregá el nuevo color en esta categoría Pintura.');
      return null;
    }
    return {
    id:key(),kind:choice.kind,title:kinds.find(([id])=>id===choice.kind)![1],
    mode:['colors','wheels','interior'].includes(choice.kind)?'single':'multiple',enabled:true,options:[],
    };
  },s=>s.title,s=>category(s),writable,s=>s.options.forEach(unlink),syncOrder,20-fixed.length);
  if(writable) {
    const controls=grid(type,list.lastElementChild as HTMLElement);
    controls.classList.add('category-picker');
    list.append(controls);
  }
  return section('Opciones de personalización',list);
}
