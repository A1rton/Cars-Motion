import { api, type Row } from './ui';
import { compareEditions, currentEdition } from './draft-review';
import './draft.css';

type Pending = { revision:number; base:number; writeId:string; previous?:string; recovered?:string[]; payload:Row; savedAt?:number };
type Draft = {revision:number; base:number; writeId:string|null; payload:Row|null};
const running = new Map<string,Promise<void>>();

// Keep files outside localStorage. Keys also include the account and vehicle.
function fileStore(key:string, action:'get'|'put'|'delete', file?:Blob) {
  return new Promise<Blob|undefined>((resolve,reject)=>{
    const open=indexedDB.open('carsmotion-editor',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('files');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const tx=db.transaction('files',action==='get'?'readonly':'readwrite');
      const store=tx.objectStore('files');
      const request=action==='put'?store.put(file,key):action==='get'?store.get(key):store.delete(key);
      tx.oncomplete=()=>{db.close();resolve(request.result as Blob|undefined);};
      tx.onabort=()=>{db.close();reject(tx.error);};
    };
  });
}

function pendingFiles(payload:Row) {
  const entries:Row[]=payload.images ?? payload.stages.flatMap((stage:Row)=>stage.options.map((option:Row)=>option.image));
  return entries.filter(item=>item?.pendingFile);
}

export async function openDraft(main:HTMLElement,scope:'new'|'vehicle'|'configurator'|'showcase',target:string,base:number) {
  const owner=main.dataset.userId!;
  const path='admin/drafts/'+scope+'/'+target;
  const prefix='cm:pending:'+owner+':'+path+':';
  await running.get(prefix)?.catch(()=>{});
  let remote:Draft=await api(path);
  const key=prefix+crypto.randomUUID();
  let pending:Pending|undefined;
  let local=true, stopped=false, conflict=false, discardFailed=false, discarding=false;
  let active:Promise<void>|undefined,sending:string|undefined,timer=0;
  let read:(()=>Row)|undefined;
  let onUpload:(fileId:string,src:string)=>void;
  const staged=new Set<string>();
  const slots=()=>Object.keys(localStorage).filter(k=>k.startsWith(prefix))
    .map(key=>({key,item:JSON.parse(localStorage.getItem(key)!) as Pending}));
  function clearWrites(ids:Set<string>) {
    for(const slot of slots()) if(ids.has(slot.item.writeId)) localStorage.removeItem(slot.key);
  }
  try {
    if(remote.writeId) clearWrites(new Set([remote.writeId]));
    const entries=slots().sort((a,b)=>(b.item.savedAt??0)-(a.item.savedAt??0));
    const previous=sessionStorage.getItem(prefix);
    const candidate=entries.find(slot=>slot.key===previous) ?? entries[0];
    if(candidate) {
      pending=candidate.item;
      if(pending.previous===remote.writeId) pending.revision=remote.revision;
      // Keep independently edited tabs, but retire every identical recovered write on acknowledgement.
      pending.recovered=[...new Set([...(pending.recovered??[]),pending.writeId])];
      localStorage.setItem(key,JSON.stringify(pending));
    }
    sessionStorage.setItem(prefix,key);
  } catch {local=false;}
  const data=pending?.payload ?? remote.payload;
  const photoIds=(snapshot:Row|null|undefined)=>snapshot?pendingFiles(snapshot).map(p=>String(p.pendingFile)):[];
  photoIds(data).forEach(id=>staged.add(id));
  function cleanupFiles() {
    try {
      const referenced=new Set([...photoIds(remote.payload),...slots().flatMap(s=>photoIds(s.item.payload))]);
      for(const id of staged) if(!referenced.has(id)) {
        staged.delete(id);
        void fileStore(prefix+id,'delete').catch(()=>{});
      }
    } catch { /* Preserve the files if another copy cannot be inspected. */ }
  }
  const status=document.createElement('div');
  status.className='draft-status';
  const message=document.createElement('span'); message.setAttribute('role','status');
  function control(title:string,callback:()=>void) {
    const button=document.createElement('button');
    button.type='button'; button.textContent=title; button.onclick=callback;
    return button;
  }
  const retry=control('Reintentar',()=>discardFailed?void discardNow():retrySave());
  const discard=control('Descartar borrador',()=>{
    if(confirm('¿Descartar el borrador privado? La publicación se conserva.')) void discardNow();
  });
  const keep=control('Conservar edición',()=>{
    discardFailed=false;
    show('Conservamos tu edición.');
    retrySave();
  });
  const review=control('Revisar versión actual',async()=>{
    review.disabled=true;
    try {
      const latest=await currentEdition(scope,target,path);
      if(!status.isConnected) return;
      function comparable(copy:Row) {
        if(scope!=='showcase') return copy;
        return {images:copy.images.map((item:Row)=>{
          const vehicle=latest.vehicles.find((v:Row)=>v.id===item.vehicleId);
          return {...item,model:vehicle?[vehicle.brandName,vehicle.name,vehicle.version,vehicle.year].filter(Boolean).join(' '):'Fuera del catálogo'};
        })};
      }
      compareEditions(comparable(read!()),comparable(latest.draft.payload && latest.draft.base===latest.base ? latest.draft.payload : latest.applied),async()=>{
        // Only this explicit choice replaces the remote private draft. Verify both revisions again in the PUT.
        const writeId=crypto.randomUUID(),payload=structuredClone(read!());
        await api(path,'PUT',{owner,base:latest.base,revision:latest.draft.revision,writeId,payload});
        if(local) clearWrites(new Set([...(pending?.recovered??[]),pending?.writeId??'']));
        stopped=true;
        location.reload();
      });
    } catch(e) { show('No se pudo leer la versión vigente. '+(e as Error).message); }
    finally {review.disabled=false;}
  });
  const backup=control('Descargar mi copia (datos sin fotos)',()=>{
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([JSON.stringify(read?.()??data,null,2)],{type:'application/json'}));
    link.href=url;link.download='borrador.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  backup.className='draft-backup';
  status.append(message,retry,keep,review,backup,discard);
  function show(text:string,failed=false) {
    message.textContent=text;
    review.hidden=backup.hidden=!conflict; keep.hidden=!discardFailed;
    retry.hidden=(!failed && !discardFailed) || conflict;
    retry.textContent=discardFailed?'Reintentar descarte':'Reintentar';
    discard.hidden=conflict || discardFailed || (!remote.payload && !pending);
    discard.disabled=!!active || discarding || !!sending;
    const compact=main.closest('.workspace')?.querySelector<HTMLElement>('.topbar .save-indicator');
    if(compact && !stopped) compact.textContent=conflict?'Revisar':discardFailed || text.startsWith('Cambios pendientes')?'Pendiente':
      text==='Cambios guardados'?'Guardado':text.startsWith('Cargando ')?'Cargando foto…':text;
  }
  function remember() {
    try {
      if(pending) localStorage.setItem(key,JSON.stringify(pending));
      else localStorage.removeItem(key);
      local=true;
    } catch {local=false;}
  }
  function handleConflict(error:unknown) {
    if((error as Row)?.code!=='REVISION_CONFLICT') return false;
    conflict=true; discardFailed=false;
    if(!pending && read) {
      pending={revision:remote.revision,base,writeId:crypto.randomUUID(),payload:structuredClone(read()),savedAt:Date.now()};
      remember();
    }
    status.classList.add('draft-conflict');
    show('Cambios pendientes. Otra edición cambió la ficha o el borrador. Conservamos tu copia.');
    return true;
  }
  async function discardNow() {
    if(discarding || conflict || stopped) return;
    clearTimeout(timer); discarding=true;
    const form=status.closest('form');
    if(form) form.inert=true;
    try {
      if(active) await active;
      await api(path,'PUT',{owner,base,revision:remote.revision,writeId:crypto.randomUUID(),payload:null});
      stopped=true;
      try { clearWrites(new Set([...(pending?.recovered??[]),pending?.writeId??''])); } catch { /* Local storage unavailable. */ }
      pending=undefined; remote.payload=null; remember(); cleanupFiles();
      location.reload();
    } catch(error) {
      if(!handleConflict(error)) {
        discardFailed=true;
        show('No pudimos descartar el borrador. Podés reintentar o conservar tu edición.');
      }
    } finally {discarding=false;if(form) form.inert=false;}
  }
  function change() {
    if(stopped || !read || discarding) return;
    const payload=structuredClone(read());
    if(JSON.stringify(payload)===JSON.stringify(pending?.payload??remote.payload)) return;
    pending={revision:pending?.revision??remote.revision,base:pending?.base??base,writeId:crypto.randomUUID(),
      previous:sending??pending?.previous,recovered:pending?.recovered,payload,savedAt:Date.now()};
    remember();
    if(conflict || discardFailed) return;
    show(local?'Cambios pendientes':'Cambios pendientes. No cierres esta pestaña.');
    clearTimeout(timer);
    timer=window.setTimeout(retrySave,480);
  }
  async function saveSnapshot() {
    while(pending && !stopped) {
      const item=pending;
      sending=item.writeId;
      show('Guardando…');
      const {revision,base:version,writeId,payload}=item;
      const result=await api(path,'PUT',{owner,revision,base:version,writeId,payload},AbortSignal.timeout(12000));
      remote={revision:result.revision,base:version,writeId,payload};
      try { clearWrites(new Set([writeId,...(item.recovered??[])])); } catch {local=false;}
      if(pending===item) pending=undefined;
      else pending.revision=remote.revision;
      sending=undefined;
      remember();
    }
  }
  async function persist() {
    // A broken image must not prevent private persistence of text or the rest of the gallery.
    const attempted=new Set<string>();
    const failures:string[]=[];
    for(;;) {
      await saveSnapshot();
      if(stopped) return;
      const files=remote.payload?pendingFiles(remote.payload):[];
      const photo=files.find(p=>!attempted.has(p.pendingFile));
      if(!photo) break;
      const id=String(photo.pendingFile);
      attempted.add(id);
      let label='Foto '+((remote.payload?.images?.findIndex((p:Row)=>p.pendingFile===id)??0)+1);
      try {
        const blob=await fileStore(prefix+id,'get');
        if(!blob) throw Error('Volvé a elegir esta foto en el dispositivo donde la preparaste.');
        if(blob instanceof File) label=blob.name;
        show('Cargando '+label+'…');
        const body=new FormData(); body.append('file',blob,'foto');
        const address=scope==='configurator'?'admin/vehicles/'+target+'/configurator/photos':'admin/draft-photos/'+target+'/'+id;
        const result=await api(address,'POST',body,AbortSignal.timeout(45000),{owner,id});
        onUpload(id,String(result.src || '/api/admin/draft-photos/'+id));
        change();
      } catch(e) {failures.push(label+' · '+(e as Error).message);}
    }
    cleanupFiles();
    if(failures.length) throw Error('Los datos se guardaron. Revisá '+failures.join(' / '));
    show('Cambios guardados');
  }
  function retrySave(){void flush().catch(()=>{});}
  function flush():Promise<void> {
    clearTimeout(timer);
    if(active) return active;
    if(stopped || conflict || discardFailed || discarding || !pending && !photoIds(remote.payload).length) return Promise.resolve();
    active=persist().catch(error=>{
      sending=undefined;
      if(!handleConflict(error)) show('Cambios pendientes. '+(error.message||'Revisá la conexión.'),true);
      throw error;
    }).finally(()=>{
      if(running.get(prefix)===active) running.delete(prefix);
      active=undefined;
      discard.disabled=false;
    });
    running.set(prefix,active);
    return active;
  }
  function dispose() {
    window.removeEventListener('online',retrySave);
    window.removeEventListener('admin-unmount',dispose);
    if(!stopped) retrySave();
  }
  const compact=document.createElement('small');
  compact.className='save-indicator'; compact.setAttribute('aria-hidden','true');
  const bar=main.closest('.workspace')?.querySelector('.topbar');
  if(bar){bar.querySelector('.save-indicator')?.remove();bar.querySelector('.secondary')?.before(compact);}
  function finish(){stopped=true;clearTimeout(timer);compact.remove();dispose();}
  if(pending && (pending.revision!==remote.revision || pending.base!==base) || remote.payload && remote.base!==base)
    handleConflict({code:'REVISION_CONFLICT'});
  else show(pending?'Cambios pendientes':remote.payload?'Cambios guardados':'');
  return {
    data:structuredClone(data),status,change,flush,finish,handleConflict,
    get finished(){return stopped;},
    rebaseAfterWithdrawal(next:number) {
      const previous=base; base=next;
      if(remote.base===previous) remote.base=next;
      if(pending?.base===previous) pending.base=next;
      try {
        for(const slot of slots()) if(slot.item.base===previous) {
          slot.item.base=next;localStorage.setItem(slot.key,JSON.stringify(slot.item));
        }
      } catch { /* Keep copies for manual review on reload. */ }
    },
    async reloadAfterApply(form:HTMLFormElement,notice:string,reload:()=>Promise<void>) {
      finish();
      if(!form.isConnected) return;
      const region=document.createElement('section');
      region.className='panel editor-section'; region.setAttribute('role','status');
      const info=document.createElement('p'); info.textContent='Actualizando…';
      const again=control('Volver a cargar',()=>void readAgain());
      const back=document.createElement('a');back.href='#vehicles';back.textContent='Volver al inventario';back.className='back';
      const actions=document.createElement('div');actions.className='form-actions';
      actions.append(again,back);region.append(info,actions);
      // Replace the expired editor as a whole, including duplicate/delete and controls outside the fieldset.
      main.replaceChildren(region);
      async function readAgain() {
        again.disabled=true;again.hidden=true;
        try { await reload(); }
        catch {if(region.isConnected){info.textContent=notice;again.hidden=false;again.disabled=false;again.focus();}}
      }
      await readAgain();
    },
    bind(root:HTMLElement,snapshot:()=>Row,updated:(fileId:string,src:string)=>void) {
      read=snapshot; onUpload=updated;
      root.addEventListener('input',change);root.addEventListener('change',change);
      window.addEventListener('online',retrySave);window.addEventListener('admin-unmount',dispose,{once:true});
      if(!conflict && (pending || photoIds(remote.payload).length)) retrySave();
    },
    async previewFile(id:string){return fileStore(prefix+id,'get');},
    async stage(file:Blob) {
      const id=crypto.randomUUID();
      try {await fileStore(prefix+id,'put',file);staged.add(id);}
      catch {throw Error('No hay espacio para preparar la foto. Revisá el almacenamiento del navegador.');}
      return id;
    },
    async revision() {
      if(conflict) throw Error('Revisá el conflicto antes de publicar.');
      if(discardFailed) throw Error('Elegí conservar o descartar tu borrador antes de publicar.');
      change();
      await flush();
      if(pending || conflict || photoIds(remote.payload).length) throw Error('Hay cambios pendientes. Reintentá antes de publicar.');
      return remote.revision;
    }
  };
}
export type EditorDraft=Awaited<ReturnType<typeof openDraft>>;
