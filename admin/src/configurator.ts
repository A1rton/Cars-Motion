import { openDraft } from './draft';
import { action, api, bindForm, formFooter, notify, type Row } from './ui';
import { button, el, grid, input, revealItem, section } from './configurator-fields';
import { photoPreview, stagesSection } from './configurator-options';
import { preview } from './configurator-preview';
import { prepareOptions } from '../../backend/src/commercial-options';
import './configurator.css';

const normalize = (value: unknown) => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export async function renderConfigurator(main: HTMLElement, id: string, writable: boolean, canUpload: boolean) {
  const path = 'admin/vehicles/' + encodeURIComponent(id);
  const [vehicle, saved] = await Promise.all([api(path), api(path + '/configurator')]);
  const draft=writable ? await openDraft(main,'configurator',id,saved.revision) : null;
  if(!main.isConnected) return;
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
  let definition: Row = draft?.data ?? saved.definition ?? {
    model:vehicle.name,version:vehicle.version ?? '',year:vehicle.year ?? '',market:'Local',
    currency:vehicle.currency ?? 'USD',basePrice:vehicle.price == null ? '' : Number(vehicle.price),estimated:false,
    sources:[],stages:[],visuals:{},
  };
  const endpoint = path + '/configurator';
  definition.commercialRevision ??= vehicle.revision;

  const form = el('form','','config-editor');
  // Hidden private stages may be unfinished. Only submitted stages need validation.
  form.noValidate=true;
  main.append(form);
  form.addEventListener('invalid', event => {
    if (!(event.target instanceof HTMLElement)) return;
    for (let parent = event.target.parentElement; parent && parent !== form; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
  },true);
  form.addEventListener('input',()=>{
    const error=form.querySelector('.form-error');
    if(error?.textContent) error.textContent='';
  });
  const compatible: Row[] = saved.templates || [];
  function templatesBlock(identity: HTMLElement) {
    if (!writable || !compatible.length) return;
    const choices: [string,string][] = [
      ...compatible.map(({id,title}): [string,string] => ['unit:' + id,'Inventario · ' + title]),
    ];
    const choice = {id:choices[0][0]};
    const select = input(choice,'id','Plantilla compatible',{choices,required:true});
    const load = button('Cargar plantilla',() => action(async () => {
      const title = choices.find(([key]) => key === choice.id)![1];
      if (!confirm('¿Confirmás que coinciden el mercado, la generación y la carrocería de esta unidad?\n\n' +
          title + '\n\nSe reemplazarán las opciones. Revisá precios, fotos y permisos antes de publicar.')) return;
      const fields = form.querySelector('fieldset')!;
      fields.disabled = true;
      try {
        const copy = (await api(endpoint + '/copy','POST',{id:choice.id.slice(5)})).definition;
        copy.model = vehicle.name;
        copy.version = vehicle.version;
        if (vehicle.currency && vehicle.currency !== copy.currency) throw Error('Elegí una plantilla en la moneda del vehículo.');
        prepareOptions(copy.stages);
        copy.visuals = {};
        definition = copy;
        draw();
        draft?.change();
        notify('Plantilla cargada. Revisá la configuración antes de publicarla.');
      } finally { fields.disabled = false; }
    }));
    const templates=el('details','','config-more');
    templates.append(el('summary','Usar opciones de otra unidad'),grid(select,load));
    identity.append(templates);
  }
  function draw() {
    const fields = el('fieldset');
    fields.disabled = !writable;
    const cover = vehicle.images[0]?.src;
    const status = el('div','','config-overview');
    if (cover) status.append(photoPreview(cover));
    const details = el('div');
    const price = vehicle.price==null ? 'Completá el precio en la ficha.' :
      vehicle.currency+' '+Number(vehicle.price).toLocaleString('es-AR');
    details.append(el('strong',price),el('p',saved.visibility));
    if(saved.privateVehicle) details.append(el('p','La ficha tiene cambios privados. Acá se usan su último precio y su última portada aplicados.'));
    if (!cover) details.append(el('p','Falta la portada. Agregá la foto en la ficha para mostrar el auto.'));
    if (canUpload && writable && !vehicle.images.length && vehicle.publication!=='published') {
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
    if (definition.currency!==vehicle.currency && vehicle.currency) {
      const review=el('section','','panel config-currency-review');
      review.append(el('h2','Revisá los adicionales'),el('p','La ficha pasó de '+definition.currency+' a '+vehicle.currency+'. Ingresá el nuevo importe de cada adicional. Los valores anteriores se conservan para comparar.'));
      if(definition.pricingReview?.currency!==vehicle.currency || definition.pricingReview.vehicleRevision!==vehicle.revision)
        definition.pricingReview={currency:vehicle.currency,vehicleRevision:vehicle.revision,amounts:{}};
      for(const stage of definition.stages) for(const o of stage.options){
        if(o.standard || o.price==null) continue;
        const field=input(definition.pricingReview.amounts,o.id,(o.label || stage.title)+' · '+vehicle.currency,{
          type:'number', min:0,step:0.01,required:true,help:'Anterior: '+definition.currency+' '+Number(o.price).toLocaleString('es-AR')});
        review.append(field);
      }
      details.append(review);
    }
    const overview=el('section','','config-vehicle');
    overview.setAttribute('aria-label','Ficha del vehículo');
    overview.append(status);
    templatesBlock(overview);
    fields.append(overview,stagesSection(definition,vehicle,writable,draft,form));
    if (definition.estimated) fields.append(input(definition,'estimated','Importes de demostración',{type:'checkbox'}));
    form.replaceChildren(fields);
    if (writable) {
      const footer=el('div','','editor-save');
      footer.innerHTML=formFooter(saved.enabled?'Publicar cambios':'Publicar configurador',
        '<button type="submit" value="preview">Vista previa</button>'+
        (saved.enabled?'<button type="submit" value="draft">Pasar a borrador</button>':''));
      if(draft) footer.prepend(draft.status);
      footer.querySelector('button.primary')!.setAttribute('value','publish');
      const actions=footer.querySelector('.form-actions')!;
      actions.append(actions.querySelector('.primary')!);
      form.append(footer);
    }
  }
  draw();
  draft?.bind(form,()=>definition,(fileId,src)=>{
    for(const stage of definition.stages) for(const option of stage.options) {
      if(option.image?.pendingFile!==fileId) continue;
      option.image.src=src;
      delete option.image.pendingFile;
      form.dispatchEvent(new CustomEvent('photo-ready',{detail:option}));
    }
  });
  if (draft) bindForm(form,async event => {
    const fields = form.querySelector('fieldset')!;
    if (fields.disabled || form.querySelector('[aria-busy=true]')) throw Error('Esperá a que se termine de cargar la foto.');
    const intent=(event.submitter as HTMLButtonElement | null)?.value;
    const enabled=intent==='publish';
    if (!intent) return;
    if (intent==='draft'){
      if(!confirm('¿Retirar el configurador del catálogo? Las opciones en edición se conservan en tu borrador privado.')) return;
      fields.disabled=true;
      try{
        await draft.flush().catch(()=>{});
        const result=await api(endpoint,'PUT',{revision:saved.revision,enabled:false});
        draft.rebaseAfterWithdrawal(result.revision);
        await draft.reloadAfterApply(form,'Retirado. Falta actualizar el configurador.',()=>renderConfigurator(main,id,writable,canUpload));
      } catch(error){ if(!draft.handleConflict(error)) throw error; }
      finally{if(!draft.finished) fields.disabled=false;}
      return;
    }
    if (!vehicle.version || !vehicle.year) throw Error('Completá versión y año en la ficha del vehículo.');
    if(definition.currency!==vehicle.currency && vehicle.currency){
      for(const stage of definition.stages) for(const option of stage.options){
        const value=definition.pricingReview?.amounts?.[option.id];
        if(!option.standard && option.price!=null && (typeof value!=='number' || !Number.isFinite(value) || value<0)){
          form.querySelector<HTMLElement>('.config-currency-review [data-key="'+CSS.escape(option.id)+'"]')?.focus();
          throw Object.assign(Error('Confirmá el adicional de '+(option.label || stage.title)+' en '+vehicle.currency+'.'),{fieldFocused:true});
        }
      }
    }
    for (const s of definition.stages) {
      if(s.enabled===false) continue;
      const invalid=(message:string,o?:Row,key='title'):never=>{
        const stage=revealItem(form,s.id,o?undefined:key);
        if(stage && o) revealItem(stage,o.id,key);
        throw Object.assign(Error(message),{fieldFocused:!!stage});
      };
      if(!s.title) invalid('Completá el nombre de cada categoría.');
      if(!s.options.length) invalid('Agregá una opción en '+s.title+'.');
      if(s.mode==='single' && s.options.filter((o:Row)=>o.standard).length!==1) invalid('Elegí una opción de serie en '+s.title+'.',s.options[0],'standard');
      for(const o of s.options) {
        if(!o.label) invalid('Completá el nombre en '+s.title+'.',o,'label');
        if(o.available && o.price==null) invalid('Completá el precio de '+o.label+' o desactivá la opción. Usá 0 solo si es gratuita.',o,'price');
        if(s.kind==='colors' && o.available && !o.swatch) invalid('Elegí o confirmá la muestra de '+o.label+'.',o,'swatch');
        if(o.image) o.image.alt=o.label;
      }
    }
    fields.disabled = true;
    try {
      const draftRevision=await draft.revision();
      if (intent === 'preview') {
        const result = await api(endpoint + '/preview','POST',{definition,vehicleRevision:vehicle.revision});
        if (form.isConnected) preview(form,vehicle,result.definition);
        return;
      }
      const result = await api(endpoint,'PUT',{revision:saved.revision,enabled,definition,draftRevision,vehicleRevision:vehicle.revision});
      if(!form.isConnected) return;
      notify(result.visible ? 'Configurador visible en el catálogo.' : vehicle.publication==='published'
        ? 'Opciones guardadas. Revisá el estado del configurador.' : 'Opciones guardadas. Publicá el vehículo para mostrarlas.');
      if (result.enabled && vehicle.publication!=='published') { draft.finish();location.hash=back.hash; return; }
      await draft.reloadAfterApply(form,'Publicado. Falta actualizar el configurador.',()=>renderConfigurator(main,id,writable,canUpload));
    } catch(error){
      if(!draft.handleConflict(error)) throw error;
    } finally { if(!draft.finished) fields.disabled = false; }
  });
}
