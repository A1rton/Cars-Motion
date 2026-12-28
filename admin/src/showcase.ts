import { api, bindForm, escape, field, notify, type Row } from './ui';
import { openDraft } from './draft';
import './showcase.css';

type Ad = {
  vehicleId:string; id:string|null; pendingFile?:string;
  description:string; power:string; drive:string; transmission:string;
};
const title = (v?:Row) => v ? [v.brandName,v.name,v.version].filter(Boolean).join(' ') : 'Fuera del catálogo';
const identity = (v:Row) => [title(v),v.year,v.color,v.mileage ? Number(v.mileage).toLocaleString('es-AR')+' km' : ''].filter(Boolean).join(' · ');

function preview(form:HTMLFormElement, slides:Row[], index:number) {
  const dialog=document.createElement('dialog');
  dialog.className='ad-preview';
  dialog.setAttribute('aria-label','Vista previa privada de Más vendidos');
  dialog.innerHTML='<div><strong>Vista previa privada</strong><button type="button">Cerrar vista previa</button></div><iframe title="Más vendidos"></iframe>';
  const frame=dialog.querySelector('iframe')!;
  const close=()=>dialog.close();
  dialog.querySelector('button')!.onclick=close;
  const timeout=setTimeout(()=>{
    close();
    notify('No pudimos abrir la vista previa. Volvé a intentar.',true);
  },15000);
  function receive(event:MessageEvent) {
    if(event.origin!==location.origin || event.source!==frame.contentWindow) return;
    if(event.data?.type==='showcase-close') close();
    if(event.data?.type!=='showcase-ready') return;
    clearTimeout(timeout);
    frame.contentWindow?.postMessage({type:'showcase-preview',slides,index},location.origin);
  }
  window.addEventListener('message',receive);
  window.addEventListener('admin-unmount',close,{once:true});
  dialog.onclose=()=>{
    clearTimeout(timeout);
    window.removeEventListener('message',receive);
    window.removeEventListener('admin-unmount',close);
    dialog.remove();
  };
  frame.src='/?showcase-preview=1#autos/preview';
  form.append(dialog);
  dialog.showModal();
  frame.onload=()=>{
    const catalog=frame.contentDocument?.querySelector('#autos-catalogo');
    if(!catalog) return;
    const observer=new ResizeObserver(()=>{
      frame.style.height=Math.ceil(catalog.getBoundingClientRect().height)+'px';
    });
    observer.observe(catalog);
    dialog.addEventListener('close',()=>observer.disconnect(),{once:true});
  };
}

export async function renderShowcase(main:HTMLElement) {
  const record=await api('admin/showcase');
  if(!main.isConnected) return;
  const draft=await openDraft(main,'showcase','@showcase',record.revision);
  if(!main.isConnected) return draft.finish();
  const vehicles:Row[]=record.vehicles;
  const byId=new Map(vehicles.map(v=>[v.id,v]));
  const items:Ad[]=(draft.data??record.applied).images;
  let current=0;
  const urls=new Map<string,string>();
  function forget(id?:string) {
    if(id && urls.has(id)) {
      URL.revokeObjectURL(urls.get(id)!);
      urls.delete(id);
    }
  }
  const release=()=>urls.forEach((_,id)=>forget(id));
  window.addEventListener('admin-unmount',release,{once:true});

  main.innerHTML=`<header class="page-head"><div><h1>Más vendidos</h1>
    <p>Prepará la portada de Autos. Los cambios son privados hasta que publiques.</p></div></header>
    <form class="ad-form">
      <div class="ad-layout">
        <section class="panel ad-list">
          <h2>Selección</h2>
          <label for="ad-picker">Vehículos publicados</label>
          <select id="ad-picker"></select>
          <button type="button" data-add>Agregar a la selección</button>
          <ol aria-label="Orden de aparición"></ol>
        </section>
        <section class="panel ad-editor"></section>
      </div>
      <p class="form-error" tabindex="-1" role="alert"></p>
      <div class="ad-save">
        <div class="form-actions">
          <button type="submit" value="preview">Vista previa</button>
          <button type="submit" class="primary" value="publish">Publicar cambios</button>
        </div>
      </div>
    </form>`;
  const form=main.querySelector('form')!;
  const picker=form.querySelector('select')!;
  const list=form.querySelector('ol')!;
  const editor=form.querySelector<HTMLElement>('.ad-editor')!;
  const add=form.querySelector<HTMLButtonElement>('[data-add]')!;
  const error=form.querySelector<HTMLElement>('.form-error')!;
  const save=form.querySelector<HTMLElement>('.ad-save')!;
  save.prepend(draft.status);

  function photo(ad:Ad) {
    return ad.pendingFile ? urls.get(ad.pendingFile) : ad.id ? '/api/admin/showcase/photos/'+ad.id+'/thumb' : '';
  }
  function refreshPhoto(ad:Ad) {
    if(!form.isConnected) return;
    const i=items.indexOf(ad);
    if(i===-1) return;
    const targets=[list.children[i]?.querySelector('img'),i===current?editor.querySelector('img'):null];
    for(const img of targets) {
      if(!img) continue;
      const src=photo(ad);
      img.hidden=!src;
      if(src) img.src=src;
      else img.removeAttribute('src');
      img.onerror=()=>{
        img.hidden=true;
        if(items[current]===ad) error.textContent='No pudimos mostrar esta foto. Probá reemplazarla.';
      };
    }
  }

  function draw(focus=false) {
    error.textContent='';
    const available=vehicles.filter(v=>!items.some(item=>item.vehicleId===v.id));
    picker.replaceChildren(new Option(available.length?'Elegí un vehículo':vehicles.length?'Ya agregaste todos los vehículos':'Todavía no hay publicaciones',''),
      ...available.map(v=>new Option(identity(v),v.id)));
    picker.disabled=!available.length || items.length>=30;
    if(items.length>=30) picker.options[0].text='Selección completa (30)';
    add.disabled=true;
    list.innerHTML=items.map((item,i)=>`<li><button type="button" data-item="${i}" aria-current="${i===current}">
      <span>${i+1}</span><img hidden alt=""><span>${escape(title(byId.get(item.vehicleId)))}</span></button></li>`).join('');
    const ad=items[current];
    if(!ad) {
      editor.innerHTML='<h2>Sin vehículos seleccionados</h2><p>Elegí un vehículo publicado para preparar su anuncio. Si publicás la selección vacía, Autos mostrará directamente el catálogo.</p>';
      return;
    }
    const vehicle=byId.get(ad.vehicleId);
    editor.innerHTML=`<h2 tabindex="-1">${escape(title(vehicle))}</h2>
      <div class="ad-tools">
        <button type="button" data-move="-1" ${current===0?'disabled':''}>Subir</button>
        <button type="button" data-move="1" ${current===items.length-1?'disabled':''}>Bajar</button>
        <button type="button" data-remove>Retirar</button>
      </div>
      ${!vehicle?'<p>La unidad ya no está publicada. Retirala de la selección para continuar.</p>':`
      <div class="ad-picture">
        <img hidden alt="Fotografía publicitaria de ${escape(title(vehicle))}">
        <div><input type="file" accept="image/jpeg,image/png,image/webp" hidden>
        <button type="button" data-photo>${ad.id?'Reemplazar foto':'Subir foto publicitaria'}</button>
        <small>JPG, PNG o WebP · Hasta 10 MB</small></div>
      </div>
      ${field({name:'description',label:'Descripción comercial',type:'textarea',maxLength:180},ad.description)}
      <div class="ad-specs">
        ${field({name:'power',label:'Potencia',maxLength:32},ad.power)}
        ${field({name:'drive',label:'Tracción',maxLength:48},ad.drive)}
        ${field({name:'transmission',label:'Transmisión',maxLength:64},ad.transmission)}
      </div>
      <small>Solo se muestran los datos que completes. La ficha del vehículo se conserva.</small>`}`;
    items.forEach(refreshPhoto);
    if(focus) {
      editor.querySelector('h2')!.focus({preventScroll:true});
      if(matchMedia('(max-width:1060px)').matches) editor.scrollIntoView({block:'start'});
      list.children[current]?.scrollIntoView({block:'nearest',container:'nearest'} as ScrollIntoViewOptions);
    }
    if(!vehicle) return;
    for(const key of ['description','power','drive','transmission'] as const) {
      const input=editor.querySelector<HTMLInputElement>('[name="'+key+'"]')!;
      if(key==='power') input.placeholder='Ej. 150 CV';
      input.oninput=input.onchange=()=>{ad[key]=input.value;};
    }
    const file=editor.querySelector<HTMLInputElement>('input[type=file]')!;
    const upload=editor.querySelector<HTMLButtonElement>('[data-photo]')!;
    upload.onclick=()=>file.click();
    file.onchange=async()=>{
      const selected=file.files?.[0];
      if(!selected) return;
      file.value='';
      error.textContent='';
      form.inert=true;
      try {
        if(!['image/jpeg','image/png','image/webp'].includes(selected.type) || selected.size>10*1024*1024)
          throw Error('Elegí una foto JPG, PNG o WebP de hasta 10 MB.');
        const id=await draft.stage(selected);
        forget(ad.pendingFile);
        urls.set(id,URL.createObjectURL(selected));
        ad.id=ad.pendingFile=id;
        refreshPhoto(ad);
        upload.textContent='Reemplazar foto';
        draft.change();
      } catch(e) {error.textContent=(e as Error).message;error.scrollIntoView({block:'nearest'});}
      finally {form.inert=false;}
    };
  }
  picker.onchange=()=>{add.disabled=!picker.value;};
  add.onclick=()=>{
    if(!picker.value || !byId.has(picker.value) || items.length>=30) return;
    items.push({vehicleId:picker.value,id:null,description:'',power:'',drive:'',transmission:''});
    current=items.length-1;
    draw(true);
    draft.change();
  };
  list.onclick=event=>{
    const button=(event.target as HTMLElement).closest<HTMLButtonElement>('button[data-item]');
    if(!button) return;
    current=Number(button.dataset.item);
    draw(true);
  };
  editor.onclick=event=>{
    const button=(event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if(!button) return;
    if(button.hasAttribute('data-remove')) {
      if(!confirm('¿Retirar este anuncio de Más vendidos? El vehículo seguirá en el inventario.')) return;
      forget(items[current].pendingFile);
      items.splice(current,1);
      current=Math.max(0,Math.min(current,items.length-1));
    } else if(button.dataset.move) {
      const next=current+Number(button.dataset.move);
      if(!items[next]) return;
      [items[current],items[next]]=[items[next],items[current]];
      current=next;
    } else return;
    draw(true);
    draft.change();
  };
  draw();
  for(const item of items) {
    const id=item.pendingFile;
    if(id) void draft.previewFile(id).then(file=>{
      if(file && item.pendingFile===id && form.isConnected) {
        urls.set(id,URL.createObjectURL(file));
        refreshPhoto(item);
      }
    }).catch(()=>{ /* The draft status provides a recovery action. */ });
  }
  draft.bind(editor,()=>({images:items}),id=>{
    const item=items.find(ad=>ad.pendingFile===id);
    if(!item) return;
    delete item.pendingFile;
    refreshPhoto(item);
    forget(id);
  });
  bindForm(form,async event=>{
    const publish=(event.submitter as HTMLButtonElement)?.value==='publish';
    const invalid=items.findIndex(item=>!byId.has(item.vehicleId) || !item.id || !item.description.trim());
    if(invalid>=0) {
      current=invalid;
      draw(true);
      const item=items[current];
      const message=!byId.has(item.vehicleId)?'Retirá el vehículo que ya no está publicado.':
        !item.id?'Subí una foto publicitaria.':'Completá la descripción comercial.';
      throw Error('Anuncio '+(current+1)+'. '+message);
    }
    if(!publish && !items.length) {
      notify('Sin anuncios, Autos empieza directamente en el catálogo.');
      return;
    }
    if(publish && !items.length && !confirm('¿Publicar sin Más vendidos? Se conservarán todos los vehículos del catálogo.')) return;
    form.inert=true;
    try {
      const revision=await draft.revision();
      const result=await api('admin/showcase/'+(publish?'publish':'preview'),'POST',{revision,base:record.revision,owner:main.dataset.userId});
      if(!form.isConnected) return;
      if(publish) {
        release();
        window.removeEventListener('admin-unmount',release);
        notify('Más vendidos se publicó en Autos.');
        await draft.reloadAfterApply(form,'Publicado. Volvé a cargar para editar.',()=>renderShowcase(main));
      } else {
        form.inert=false;
        preview(form,result.slides,current);
      }
    } catch(e) {
      if(!draft.handleConflict(e)) throw e;
    } finally {form.inert=false;}
  });
}
