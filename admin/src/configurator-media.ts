import { api, notify, type Row } from './ui';
import { button, el, grid, input, section } from './configurator-fields';
import { calibration } from './calibration';

type Choices = () => [string,string][];
const required = {required:true};
const url = (path: string) => '/' + path.replace(/^\//,'');

function framing(asset: Row, writable: boolean) {
  const panel = el('div','','config-framing');
  if (!/^\/?media\/(?:[a-zA-Z0-9_-]+\/)*(?:[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg|avif)|full|thumb)$/.test(asset.src)) return panel;
  const frame = el('div','','config-frame');
  const photo = el('img');
  photo.src = url(asset.src);
  photo.alt = asset.alt || 'Imagen de referencia';
  photo.draggable = false;
  photo.onerror = () => { panel.replaceChildren(el('p','La imagen no está disponible. Elegí otra foto.','form-error')); };
  const point = el('span');
  frame.append(photo,point);
  const zoom = el('input');
  zoom.type = 'range';
  zoom.min = '1';
  zoom.max = '5';
  zoom.step = '0.01';
  const label = el('label','Aumento');
  const result = el('output');
  label.append(zoom,result);
  const initial = () => ({x:50,y:50,scale:1});
  function draw() {
    const {x,y,scale} = asset.focus ?? initial();
    zoom.value = String(scale);
    result.value = String(Number(scale.toFixed(2))) + '×';
    point.style.left = x + '%';
    point.style.top = y + '%';
    photo.style.transformOrigin = x + '% ' + y + '%';
    photo.style.transform = 'scale(' + scale + ')';
  }
  panel.append(frame);
  if (writable) {
    const hint = el('small','Marcá el punto de interés en la foto o usá las flechas. El encuadre final se comprueba en Vista previa.');
    panel.append(label,button('Restablecer encuadre',() => { delete asset.focus; draw(); }),hint);
    zoom.oninput = () => { (asset.focus ??= initial()).scale = zoom.valueAsNumber; draw(); };
    frame.tabIndex = 0;
    frame.setAttribute('aria-label','Punto de interés de la foto. Ajustá con las flechas.');
    frame.setAttribute('role','group');
    const clamp = (n: number) => Math.max(0, Math.min(100,n));
    function setPoint(x: number, y: number) {
      asset.focus = {x:clamp(x),y:clamp(y),scale:asset.focus?.scale ?? 1};
      draw();
    }
    frame.onpointerdown = event => {
      const rect = photo.getBoundingClientRect();
      setPoint((event.clientX-rect.left)/rect.width*100,(event.clientY-rect.top)/rect.height*100);
    };
    frame.onkeydown = event => {
      const {x,y} = asset.focus ?? initial();
      const delta: Record<string,number[]> = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const step = delta[event.key];
      if (!step) return;
      event.preventDefault();
      setPoint(x + step[0],y + step[1]);
    };
  }
  draw();
  return panel;
}

export function mediaEditor(vehicle: Row, definition: Row, endpoint: string, writable: boolean, sources: Choices, options: Choices, refresh: () => void) {
  const {visuals} = definition;
  const sourceId = () => sources().length === 1 ? sources()[0][0] : '';
  const blank = () => ({src:'',alt:'',sourceId:sourceId(),rights:'',match:[]});
  function picker(title: string, selected: (photo: Row) => void, profile = false) {
    const block = el('div','','config-picker');
    if (!writable) return block;
    const upload = el('label',title);
    const file = el('input');
    file.type = 'file';
    if (profile) file.id = 'profile-file';
    file.accept = 'image/jpeg,image/png,image/webp';
    upload.append(file);
    const gallery = el('label','Reutilizar foto de la ficha');
    const select = el('select');
    if (profile) select.id = 'profile-gallery';
    select.append(new Option('Elegí una foto',''));
    for (const [i,photo] of vehicle.images.entries()) select.append(new Option((i + 1) + ' · ' + photo.alt,photo.src));
    select.onchange = () => {
      const photo = vehicle.images.find((p: Row) => p.src === select.value);
      if (photo) selected(photo);
      select.value = '';
    };
    gallery.append(select);
    gallery.hidden = vehicle.images.length === 0;
    const status = el('small');
    status.setAttribute('role','status');
    file.onchange = async () => {
      const image = file.files?.[0];
      file.value = '';
      const form = file.form;
      const fields = form?.querySelector('fieldset');
      if (!image || !form || !fields || fields.disabled) return;
      try {
        if (image.size > 10*1024*1024) throw new Error('La imagen supera los 10 MB.');
        const body = new FormData();
        body.append('file',image);
        block.setAttribute('aria-busy','true');
        // A redraw can detach the picker and lose the association to the uploaded file.
        fields.disabled = true;
        status.textContent = 'Preparando la imagen…';
        const result = await api(endpoint + '/photos','POST',body);
        if (form.isConnected && file.isConnected) {
          selected({...result,alt:image.name.replace(/\.[^.]+$/,'').trim() || title});
          form.dispatchEvent(new Event('change'));
        }
        status.textContent = '';
      } catch (error) {
        status.textContent = (error as Error).message;
        notify(status.textContent,true);
      } finally {
        block.removeAttribute('aria-busy');
        fields.disabled = false;
      }
    };
    block.append(upload,gallery,status);
    return block;
  }

  function permission(asset: Row) {
    return grid(input(asset,'sourceId','Fuente del recurso',{references:sources,required:true}),
      input(asset,'rights','Licencia o permiso comercial',{type:'textarea',required:true}));
  }

  function describe(asset: Row) {
    const details = el('div');
    details.append(input(asset,'alt','Descripción de la imagen',asset.alt === undefined ? {optional:true} : required),permission(asset));
    return details;
  }

  // An option owns one exact image. General views may describe a combination instead.
  function imageFields(asset: Row, matches = true) {
    const block = el('div');
    function draw() {
      block.replaceChildren(picker(asset.src ? 'Reemplazar fotografía' : 'Cargar fotografía', photo => {
        Object.assign(asset,{src:photo.src,alt:photo.alt,rights:'',sourceId:sourceId()});
        for (const key of ['focus','credits','caption','adaptation']) delete asset[key];
        draw();
      }),framing(asset,writable),describe(asset));
      if (matches) {
        block.append(input(asset,'match','Representa estas opciones',{multiple:true,references:options}));
        const local = el('details','','config-more');
        local.append(el('summary','Archivo instalado'),
          input(asset,'src','Archivo o foto de la unidad',{required:true,help:'Ruta local bajo media/. Guardá para verificar el recurso.'}));
        block.append(local);
      }
      if (asset.credits) block.append(el('small',asset.credits.map(([name]: string[]) => name).join(' · ')));
      if (asset.caption) block.append(input(asset,'caption','Aclaración de la foto',{optional:true}));
    }
    draw();
    return [block];
  }

  function optionImage(option: Row, kind: string) {
    const block = el('div','','config-option-photo');
    function draw() {
      block.replaceChildren();
      if (kind === 'wheels') block.append(el('small','Para superponer la llanta, usá dos ruedas calibradas y una foto frontal cuadrada de al menos 128 × 128 px con el buje en el centro y la cara de la llanta al ras del borde. Elegí Descriptiva si la toma no coincide.'));
      if (!option.image) {
        block.append(picker(kind === 'wheels' ? 'Foto de la llanta' : 'Foto exacta de la opción', photo => {
          option.image = {...blank(),src:photo.src,alt:option.label || photo.alt};
          draw();
        }));
        return;
      }
      block.append(...imageFields(option.image,false));
      if (writable) block.append(button('Quitar foto de la opción',() => { delete option.image; draw(); }));
    }
    draw();
    return block;
  }

  function linkedView(profile: Row, key: string, title: string) {
    const block = el('details','','config-item');
    function draw() {
      const asset = profile[key];
      block.replaceChildren(el('summary',title));
      if (key === 'overhead' && !asset) {
        block.append(el('p','Opcional para la llegada en el resumen. Si querés aplicar la pintura, cargá también una máscara del mismo tamaño, con la chapa en blanco y el resto en negro.'),
          picker('Cargar foto cenital', photo => {
            profile[key] = {src:photo.src,alt:photo.alt,sourceId:sourceId(),rights:''};
            profile.geometry.overhead = {width:photo.width,height:photo.height};
            draw();
          }));
        return;
      }
      if (key !== 'overhead') {
        block.append(...imageFields(asset,false));
      } else {
        block.append(picker('Reemplazar foto cenital', photo => {
          profile[key] = {src:photo.src,alt:photo.alt,sourceId:sourceId(),rights:''};
          profile.geometry.overhead = {width:photo.width,height:photo.height};
          draw();
        }),framing(asset,writable),describe(asset));
        if (asset.mask) {
          const thumb = el('img','','config-mask');
          thumb.alt = 'Máscara de pintura cenital';
          thumb.src = url(asset.mask);
          block.append(thumb);
          if (writable) block.append(button('Quitar máscara',() => { delete asset.mask; draw(); }));
        }
        block.append(picker('Máscara cenital en blanco y negro', photo => {
          const {width,height} = profile.geometry.overhead;
          if (photo.width !== width || photo.height !== height) return notify('La máscara debe tener el mismo tamaño que la foto cenital.',true);
          asset.mask = photo.src;
          draw();
        }));
      }
      if (writable) block.append(button('Quitar esta vista',() => {
        if (!confirm('¿Quitar esta vista del configurador?')) return;
        delete profile[key];
        if (key === 'overhead') {
          delete profile.geometry.overhead;
          draw();
        } else block.remove();
      }));
    }
    draw();
    return block;
  }

  function profileSection() {
    const area = section('Fotografía lateral',el('p','Usá una toma de perfil con las dos ruedas completas. Las fotos del estudio se guardan aparte de la galería del catálogo. JPEG, PNG o WebP de hasta 10 MB.'));
    const body = el('div');
    area.append(body);
    function draw() {
      const profile = visuals.profile;
      body.replaceChildren(picker(profile ? 'Reemplazar foto lateral' : 'Cargar foto lateral', photo => {
        if (profile && !confirm('¿Reemplazar la foto y reiniciar las ruedas, las máscaras y la cámara lateral?')) return;
        const next: Row = {
          src:photo.src,sourceId:sourceId(),rights:'',label:[vehicle.brand_name,vehicle.name,vehicle.version].filter(Boolean).join(' '),
          geometry:{width:photo.width,height:photo.height,hubs:[]},rotation:false,
        };
        if (profile) {
          for (const key of ['interior','equipment','overhead']) if (profile[key]) next[key] = profile[key];
          if (profile.geometry.overhead) next.geometry.overhead = profile.geometry.overhead;
          visuals.exterior = visuals.exterior?.filter((a: Row) => a.src !== profile.src);
        }
        visuals.profile = next;
        if (profile) refresh();
        else draw();
      },true));
      if (!profile) return;
      body.append(grid(input(profile,'label','Nombre de la vista lateral',required),
        input(profile,'reference','Indicación de referencia',{optional:true,help:'Indicá si el acabado o el equipamiento de esta foto es ilustrativo.'})),
        permission(profile),calibration(profile,writable,() => definition.stages
          .filter((s: Row) => s.kind === 'exterior')
          .flatMap((s: Row) => s.options.map((o: Row): [string,string] => [o.id,o.label]))));
      if (writable) {
        const play = el('button','Probar animación');
        play.type = 'submit';
        play.value = 'preview';
        body.append(play);
      }
      for (const [key, name] of [['interior','Asientos de referencia'],['equipment','Tablero de referencia'],['overhead','Vista cenital calibrada']]) {
        if (profile[key] || (key === 'overhead' && writable)) body.append(linkedView(profile,key,name));
      }
      if (writable) body.append(button('Quitar foto lateral',() => {
        if (!confirm('¿Quitar esta foto, su calibración y las vistas de referencia vinculadas?')) return;
        visuals.exterior = visuals.exterior?.filter((a: Row) => a.src !== profile.src);
        delete visuals.profile;
        refresh();
      }));
    }
    draw();
    return area;
  }

  return {profileSection,imageFields,optionImage,blank};
}
