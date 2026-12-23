import { api, type Row } from './ui';
import './draft.css';

type Pending = { revision:number; base:number; writeId:string; previous?:string; payload:Row; savedAt?:number };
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

export async function openDraft(main:HTMLElement,scope:'new'|'vehicle'|'configurator',target:string,base:number) {
  const owner=main.dataset.userId!;
  const path='admin/drafts/'+scope+'/'+target;
  const prefix='cm:pending:'+owner+':'+path+':';
  await running.get(prefix)?.catch(()=>{});
  let remote:Draft=await api(path);
  const key=prefix+crypto.randomUUID();
  let pending:Pending|undefined;
  let recovered:{key:string;writeId:string}|undefined;
  let conflict=false;
  let local=true;
  // Each editor writes to an independent slot, including duplicated tabs.
  // Recover an interrupted editor without overwriting that tab's pending copy.
  try {
    const previousKey=sessionStorage.getItem(prefix);
    const candidates:{key:string;item:Pending}[]=[];
    for (const saved of Object.keys(localStorage).filter(k=>k.startsWith(prefix))) {
      const item:Pending=JSON.parse(localStorage.getItem(saved)!);
      if(item.writeId===remote.writeId) {localStorage.removeItem(saved);continue;}
      candidates.push({key:saved,item});
    }
    candidates.sort((a,b)=>(b.item.savedAt??0)-(a.item.savedAt??0));
    const candidate=candidates.find(item=>item.key===previousKey) ?? candidates[0];
    if(candidate) {
      pending=candidate.item;
      recovered={key:candidate.key,writeId:pending.writeId};
      if(pending.previous && pending.previous===remote.writeId) pending.revision=remote.revision;
      localStorage.setItem(key,JSON.stringify(pending));
    }
    sessionStorage.setItem(prefix,key);
  } catch {local=false;}
  const data=pending?.payload ?? remote.payload;
  conflict=!!(pending && (pending.revision!==remote.revision || pending.base!==base)
    || remote.payload && remote.base!==base);
  const status=document.createElement('div');
  status.className='draft-status';
  const message=document.createElement('span');
  message.setAttribute('role','status');
  status.append(message);
  let stopped=false, timer=0, active:Promise<void>|undefined, sending:string|undefined;
  let read:()=>Row;
  let onUpload:(fileId:string,src:string)=>void;
  const uploaded=new Map<string,string>();
  const retry=document.createElement('button');
  retry.textContent='Reintentar';
  retry.type='button';
  retry.onclick=()=>void flush().catch(()=>{});
  const discard=document.createElement('button');
  discard.type='button';
  discard.textContent='Descartar borrador';
  function show(text:string,failed=false) {
    message.textContent=text;
    retry.hidden=!failed || conflict;
    discard.hidden=!remote.payload && !pending;
    discard.disabled=!!sending;
    const compact=main.closest('.workspace')?.querySelector<HTMLElement>('.topbar .save-indicator');
    if(compact && !stopped) compact.textContent=conflict?'Revisar':text.startsWith('Cambios pendientes')?'Pendiente':text==='Cambios guardados'?'Guardado':text;
  }
  status.append(retry,discard);
  function showConflict() {
    conflict=true;
    show('Cambios pendientes. Otra edición cambió la ficha o el borrador. Conservamos tu copia.');
    if(status.querySelector('.draft-backup')) return;
    status.classList.add('draft-conflict');
    const backup=document.createElement('button');
    backup.type='button';
    backup.textContent='Descargar mi copia';
    backup.onclick=()=>{
      const link=document.createElement('a');
      const url=URL.createObjectURL(new Blob([JSON.stringify(pending?.payload ?? data,null,2)],{type:'application/json'}));
      link.href=url;
      link.download='borrador.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    backup.className='draft-backup';
    status.append(backup);
    discard.textContent='Revisar versión actual';
  }
  discard.onclick=async()=>{
    const onlyLocal=conflict && !!pending;
    if(!confirm(onlyLocal?'¿Descartar solo los cambios de esta pestaña y abrir la versión del servidor?':'¿Descartar el borrador privado? La publicación se conserva.')) return;
    clearTimeout(timer);
    discard.disabled=true;
    try {
      if(!onlyLocal) {
        await api(path,'PUT',{owner,base,revision:remote.revision,writeId:crypto.randomUUID(),payload:null});
      }
      stopped=true;
      if(local) localStorage.removeItem(key);
      clearRecovered();
      location.reload();
    } catch(error) {
      if((error as Row).status===409) showConflict();
      else show('No pudimos descartar el borrador. Revisá la conexión.');
      discard.disabled=false;
    }
  };
  function clearRecovered() {
    if(!recovered) return;
    try {
      const item=JSON.parse(localStorage.getItem(recovered.key) ?? 'null') as Pending|null;
      if(item?.writeId===recovered.writeId) localStorage.removeItem(recovered.key);
    } catch { /* Another editor or browser has changed its local copy. */ }
    recovered=undefined;
  }
  function remember() {
    try {
      if(pending) localStorage.setItem(key,JSON.stringify(pending));
      else localStorage.removeItem(key);
      local=true;
    } catch {local=false;}
  }
  function change() {
    if(stopped || !read) return;
    const payload=structuredClone(read());
    const before=pending?.payload ?? remote.payload;
    if(JSON.stringify(payload)===JSON.stringify(before)) return;
    pending={revision:pending?.revision ?? remote.revision,base:pending?.base ?? base,
      writeId:crypto.randomUUID(),previous:sending ?? pending?.previous,payload,savedAt:Date.now()};
    remember();
    if(conflict) return;
    show(local?'Cambios pendientes':'Cambios pendientes. No cierres esta pestaña.');
    clearTimeout(timer);
    timer=window.setTimeout(retrySave,480);
  }
  async function persist() {
    while(pending && !stopped) {
      if(conflict) throw Error('Revisá el conflicto antes de publicar.');
      const item=pending;
      sending=item.writeId;
      show('Guardando…');
      const files=pendingFiles(item.payload);
      for(const photo of files) {
        const id=photo.pendingFile;
        let src=uploaded.get(id);
        if(!src) {
          const blob=await fileStore(prefix+id,'get');
          if(!blob) throw Error('Volvé a elegir la fotografía pendiente.');
          const body=new FormData();
          body.append('file',blob,'foto');
          const address=scope==='configurator'?'admin/vehicles/'+target+'/configurator/photos':'admin/draft-photos/'+target+'/'+id;
          const result=await api(address,'POST',body,AbortSignal.timeout(45000),{owner,id});
          src=String(result.src || '/api/admin/draft-photos/'+id);
          uploaded.set(id,src);
        }
        onUpload(id,src);
        for(const entry of [photo,...pendingFiles(pending.payload).filter(p=>p.pendingFile===id)]) {
          if(scope==='configurator') entry.src=src;
          delete entry.pendingFile;
        }
        remember();
      }
      const {revision,base:version,writeId,payload}=item;
      const result=await api(path,'PUT',{owner,revision,base:version,writeId,payload},AbortSignal.timeout(12000));
      remote={revision:result.revision,base:version,writeId,payload};
      if(pending===item) {
        pending=undefined;
        clearRecovered();
      }
      else pending.revision=remote.revision;
      sending=undefined;
      remember();
      for(const id of uploaded.keys()) void fileStore(prefix+id,'delete').catch(()=>{});
      uploaded.clear();
      show(pending?'Cambios pendientes':'Cambios guardados');
    }
  }
  function retrySave(){void flush().catch(()=>{});}
  function flush():Promise<void> {
    clearTimeout(timer);
    if(active) return active;
    if(!pending || stopped || conflict) return Promise.resolve();
    active=persist().catch(error=>{
      sending=undefined;
      if(error.status===409 || conflict) showConflict();
      else show('Cambios pendientes. '+(error.status || error.name==='Error'?error.message:'Revisá la conexión.'),true);
      throw error;
    }).finally(()=>{
      if(running.get(prefix)===active) running.delete(prefix);
      active=undefined;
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
  compact.className='save-indicator';
  compact.setAttribute('aria-hidden','true');
  const bar=main.closest('.workspace')?.querySelector('.topbar');
  if(bar) {
    bar.querySelector('.save-indicator')?.remove();
    bar.querySelector('.secondary')?.before(compact);
  }
  if(conflict) showConflict();
  else show(pending?'Cambios pendientes':remote.payload?'Cambios guardados':'');
  return {
    data:structuredClone(data),status,change,flush,
    bind(root:HTMLElement,snapshot:()=>Row,updated:(fileId:string,src:string)=>void) {
      read=snapshot;
      onUpload=updated;
      root.addEventListener('input',change);
      root.addEventListener('change',change);
      window.addEventListener('online',retrySave);
      window.addEventListener('admin-unmount',dispose,{once:true});
      if(pending && !conflict) retrySave();
    },
    async previewFile(id:string) {return fileStore(prefix+id,'get');},
    async stage(file:Blob) {
      const id=crypto.randomUUID();
      try {await fileStore(prefix+id,'put',file);}
      catch {throw Error('No hay espacio para preparar la foto. Revisá el almacenamiento del navegador.');}
      return id;
    },
    async revision() {
      if(conflict) throw Error('Revisá el conflicto antes de publicar.');
      change();
      await flush();
      if(pending || conflict) throw Error('Hay cambios pendientes. Reintentá antes de publicar.');
      return remote.revision;
    },
    finish() {stopped=true;compact.remove();dispose();}
  };
}
export type EditorDraft=Awaited<ReturnType<typeof openDraft>>;
