import { button, el } from './configurator-fields';
import type { Row } from './ui';
import { analyzeProfile } from './analyze-profile';
import { contours } from './contours';
import './calibration.css';

const tools = {
  wheels: 'Ruedas', light: 'Óptica', paintMask: 'Pintura', outline: 'Recorte',
  staticMask: 'Pinzas', focus: 'Encuadre', detail: 'Exterior',
};
type Choices = () => [string,string][];
type Tool = keyof typeof tools;
type Point = {x:number,y:number};
type Handle = Point & {index:number, kind:'hub' | 'face' | 'radius' | 'width'};
const limit = (value:number, min:number, max:number) => Math.max(min,Math.min(max,value));
const round = (value:number) => Math.round(value*100)/100;
const keys = ['direction','duration','rotation','standardPaint','focus','outline','paintMask','staticMask','exteriorDetails','inclusions','exclusions'];
const circle = Math.PI*2;

function surface(width:number,height:number) {
  const canvas = el('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d',{willReadFrequently:true})!;
}

function choice(values:Record<string,string>, current:string, change:(id:string)=>void) {
  const group = el('div','','cal-tools');
  for (const [id,title] of Object.entries(values)) {
    const node = button(title,() => change(id));
    node.setAttribute('aria-pressed', String(id === current));
    group.append(node);
  }
  return group;
}

function slider(title:string, value:number, min:number, max:number, step:number, change:(next:number)=>void) {
  const label = el('label',title);
  const input = el('input');
  Object.assign(input,{type:'range',min,max,step,value});
  input.oninput = () => change(input.valueAsNumber);
  label.append(input);
  return label;
}

// Only the calibrated fields are changed. Metadata, other views and their
// live bindings in the parent form are never replaced by undo or preparation.
export function calibration(profile: Row, writable: boolean, options:Choices = () => []): HTMLElement {
  const root = el('fieldset','','calibration');
  const note = el('p','Cargando la fotografía lateral…','cal-note');
  note.setAttribute('role','status');
  root.append(note);
  const image = new Image();
  image.onload = () => {
    if (!root.isConnected) return;
    const geometry = profile.geometry;
    const {width,height} = geometry;
    if (!width || !height || Math.abs(image.naturalWidth/image.naturalHeight/(width/height)-1) > .02) {
      note.textContent = 'El plano no coincide con la foto. Volvé a elegir la vista lateral.';
      return;
    }
    editor(root,note,image,profile,writable,options);
  };
  image.onerror = () => { note.textContent = 'No se pudo abrir la vista lateral. Revisá el archivo.'; };
  image.src = '/' + profile.src.replace(/^\//,'');
  return root;
}

function editor(root:HTMLFieldSetElement, note:HTMLElement, image:HTMLImageElement, profile:Row, writable:boolean, options:Choices) {
  const geometry = profile.geometry;
  const {width:w,height:h} = geometry;
  const scale = Math.min(1,2000/Math.max(w,h));
  const ctx = surface(Math.max(1,Math.round(w*scale)), Math.max(1,Math.round(h*scale)));
  const canvas = ctx.canvas;
  const mask = surface(canvas.width,canvas.height);
  for (const c of [ctx,mask]) c.scale(canvas.width/w,canvas.height/h);
  const top = el('div','','cal-tools'), bar = el('div'), controls = el('div','','cal-controls');
  const view = el('div','','cal-view');
  canvas.setAttribute('aria-label','Vista lateral para calibrar el vehículo');
  canvas.tabIndex = 0;
  const cursor = el('span','','cal-cursor');
  cursor.hidden = true;
  view.append(canvas,cursor);
  root.disabled = !writable;
  root.replaceChildren(top,note,bar,view,controls);
  let mode:Tool = 'wheels', selected = 0, detailId = '';
  let panning = false;
  const pan = button('Mover vista',() => {
    panning = !panning;
    pan.setAttribute('aria-pressed',String(panning));
    canvas.classList.toggle('cal-panning',panning);
  });
  pan.setAttribute('aria-pressed','false');
  let action = 'add', brush = Math.max(2,w*.018);
  let placing:Point | undefined;
  let handles:Handle[] = [];
  const history:Row[] = [];
  const undo = button('Deshacer',() => {
    const state = history.pop();
    if (!state) return;
    for (const key of keys) {
      if (state[key] === undefined) delete profile[key];
      else profile[key] = state[key];
    }
    geometry.hubs = state.hubs;
    if (state.headlight) geometry.headlight = state.headlight;
    else delete geometry.headlight;
    placing = undefined;
    note.textContent = 'Se recuperó el ajuste anterior.';
    refresh();
  });
  function snapshot() {
    const data:Row = {hubs:geometry.hubs,headlight:geometry.headlight};
    for (const key of keys) data[key] = profile[key];
    history.push(structuredClone(data));
    if (history.length > 20) history.shift();
    undo.disabled = false;
  }

  function prepare() {
    if ((geometry.hubs.length || geometry.headlight || profile.outline || profile.paintMask || profile.exclusions?.length) &&
      !confirm('¿Volver a analizar la foto? Se reemplazarán ruedas, óptica y máscaras. Podés deshacer el cambio antes de guardar.')) return;
    const ratio = Math.min(1,800/Math.max(w,h));
    const sample = surface(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)));
    const {width,height} = sample.canvas;
    sample.drawImage(image,0,0,width,height);
    try {
      const result = analyzeProfile(sample.getImageData(0,0,width,height));
      const outline = result.outline && contours(result.outline,width,height,w,h);
      const paint = result.paint && contours(result.paint,width,height,w,h);
      const map = ({x,y}:Point) => ({x:round((x+.5)*w/width),y:round((y+.5)*h/height)});
      snapshot();
      geometry.hubs = result.wheels.map(t => ({...map(t),face:round(t.face*w/width),radius:round(t.radius*w/width)}));
      profile.rotation = !!geometry.hubs.length;
      if (result.direction) profile.direction = result.direction;
      if (result.headlight) geometry.headlight = {...map(result.headlight),span:round(result.headlight.span*w/width)};
      else delete geometry.headlight;
      for (const key of ['outline','paintMask','staticMask','inclusions','exclusions']) delete profile[key];
      if (outline) profile.outline = outline;
      if (paint) profile.paintMask = paint;
      const feedback = [
        profile.rotation ? 'Se sugieren dos ruedas.' : 'No se encontraron dos ruedas fiables. Marcá los bujes o dejá la entrada sin giro.',
        result.direction ? 'Revisá la dirección.' : 'Elegí la dirección de marcha.',
        result.headlight ? 'Verificá la óptica.' : 'Marcá la óptica si se ve.',
        outline ? 'Revisá el recorte.' : result.transparent ? 'Se conserva la transparencia.' : 'No se aisló el fondo.',
        paint ? 'En Pintura, corregí la selección antes de publicar.' : 'Delimitá la pintura a mano.',
      ];
      note.textContent = feedback.join(' ');
      placing = undefined;
      selected = 0;
      mode = 'wheels';
      refresh();
    } catch (error) {
      note.textContent = error instanceof Error ? error.message : 'No pudimos analizar esta imagen.';
    }
  }
  const run = button('Preparar vehículo',prepare);
  run.className = 'primary';
  const zoom = el('select');
  for (const x of [1,1.5,2,3,4,6]) zoom.append(new Option(x+'×',String(x)));
  zoom.onchange = () => {
    canvas.style.width = (Number(zoom.value)*100)+'%';
    const center = mode === 'wheels' ? geometry.hubs[selected] : mode === 'light' ? geometry.headlight : null;
    view.scrollLeft = (center?.x/w || .5)*canvas.clientWidth-view.clientWidth/2;
    view.scrollTop = (center?.y/h || .5)*canvas.clientHeight-view.clientHeight/2;
    render();
  };
  const zoomLabel = el('label','Lupa del editor');
  zoomLabel.append(zoom);
  top.append(run,undo,zoomLabel,pan);
  note.textContent = 'El análisis local propone ajustes para fotos laterales completas con fondo liso. Revisá cada zona y probá la animación antes de publicar.';

  const isMask = () => mode === 'outline' || mode === 'paintMask' || mode === 'staticMask' || mode === 'detail';
  function savePath(path:string) {
    if (mode === 'detail') {
      if (!detailId) return;
      const details = profile.exteriorDetails ??= {};
      if (path) details[detailId] = {...(Object.hasOwn(details,detailId) ? details[detailId] : {light:.6}),path};
      else delete details[detailId];
      if (!Object.keys(details).length) delete profile.exteriorDetails;
    } else if (path) profile[mode] = path;
    else delete profile[mode];
    if (mode === 'paintMask') { delete profile.exclusions; delete profile.inclusions; }
  }
  const face = (hub:Row) => hub.face ?? profile.wheelFace;
  const focus = () => profile.focus || {x:50,y:(profile.centerY ?? h/2)/h*100,scale:1};
  const unit = () => w/(canvas.clientWidth || 800);
  function loadMask() {
    mask.clearRect(0,0,w,h);
    mask.fillStyle = '#00b590';
    const path = mode === 'detail' ? profile.exteriorDetails?.[detailId]?.path : profile[mode];
    if (path) mask.fill(new Path2D(path));
    else if (mode === 'outline') mask.fillRect(0,0,w,h);
    else if (mode === 'paintMask' && (profile.exclusions?.length || profile.inclusions)) {
      mask.drawImage(image,0,0,w,h);
      mask.globalCompositeOperation = 'destination-out';
      mask.fill(new Path2D((profile.exclusions ?? []).join(' ')));
      mask.globalCompositeOperation = 'source-atop';
      mask.fillRect(0,0,w,h);
      mask.globalCompositeOperation = 'source-over';
      if (profile.inclusions) mask.fill(new Path2D(profile.inclusions));
    }
  }
  function commitMask() {
    const {width,height} = mask.canvas;
    const data = mask.getImageData(0,0,width,height).data;
    const pixels = new Uint8Array(width*height);
    for (let i=0;i<pixels.length;i++) pixels[i] = Number(data[i*4+3] >= 128);
    try {
      const path = contours(pixels,width,height,w,h);
      if (mode === 'outline' && !path) throw new Error('El recorte debe conservar una parte de la imagen.');
      savePath(path);
      if (mode === 'detail') menu();
    } catch (error) {
      note.textContent = error instanceof Error ? error.message : 'No se pudo conservar la selección.';
    }
    loadMask();
    render();
  }

  function render() {
    const u = unit();
    ctx.clearRect(0,0,w,h);
    ctx.save();
    if (mode === 'outline') {
      ctx.drawImage(image,0,0,w,h);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask.canvas,0,0,w,h);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.globalAlpha = .16;
      ctx.drawImage(image,0,0,w,h);
    } else {
      if (profile.outline) ctx.clip(new Path2D(profile.outline));
      ctx.drawImage(image,0,0,w,h);
      if (isMask()) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = .58;
        ctx.drawImage(mask.canvas,0,0,w,h);
      }
    }
    ctx.restore();
    handles = [];
    const marker = (x:number,y:number,color:string,size=5) => {
      ctx.beginPath();
      ctx.arc(x,y,size*u,0,circle);
      ctx.lineWidth = 1.5*u;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.stroke();
    };
    const target = (x:number,y:number,r:number,ratio=1,angle=0) => {
      ctx.beginPath();
      ctx.ellipse(x,y,r*ratio,r,angle,0,circle);
      ctx.lineWidth = 3*u;
      ctx.strokeStyle = '#071912b0';
      ctx.stroke();
      ctx.lineWidth = 1.5*u;
      ctx.strokeStyle = '#59f7cf';
      ctx.stroke();
    };
    if (mode === 'wheels') {
      geometry.hubs.forEach((hub:Row,index:number) => {
        const {x,y,radius,ratio=1,tilt=0} = hub;
        const angle = tilt*Math.PI/180;
        const r = face(hub);
        target(x,y,radius,ratio,angle);
        ctx.setLineDash([4*u,3*u]);
        target(x,y,r,ratio,angle);
        ctx.setLineDash([]);
        const add = (kind:Handle['kind'],dx:number,dy:number) => {
          const px = x + dx*Math.cos(angle) - dy*Math.sin(angle);
          const py = y + dx*Math.sin(angle) + dy*Math.cos(angle);
          handles.push({x:px,y:py,index,kind});
          marker(px,py,index === selected ? '#09624e' : '#161918',kind === 'hub' ? 6 : 4);
        };
        add('hub',0,0); add('radius',0,radius); add('face',0,-r); add('width',ratio*r,0);
      });
      if (placing) marker(placing.x,placing.y,'#09624e');
    }
    if (mode === 'light' && geometry.headlight) {
      const {x,y,span=180} = geometry.headlight;
      target(x,y,span/2);
      marker(x,y,'#09624e');
    }
    if (mode === 'focus') {
      const {x,y,scale} = focus();
      const px = w*x/100, py = h*y/100;
      ctx.fillStyle = '#0a0d0e66';
      ctx.beginPath();
      ctx.rect(0,0,w,h);
      const bw = w/scale, bh = h/scale;
      ctx.rect(limit(px-bw/2,0,w-bw),limit(py-bh/2,0,h-bh),bw,bh);
      ctx.fill('evenodd');
      target(px,py,13*u);
      marker(px,py,'#09624e',4);
    }
  }

  function menu() {
    controls.replaceChildren();
    const hint = (text:string) => controls.append(el('small',text));
    const sliders = el('div','','cal-sliders');
    const range = (title:string,value:number,min:number,max:number,step:number,change:(v:number)=>void) => {
      const label = slider(title,value,min,max,step,v => { change(v); render(); });
      label.onpointerdown = snapshot;
      label.onkeydown = ev => { if (!ev.repeat && ev.key.startsWith('Arrow')) snapshot(); };
      sliders.append(label);
    };
    if (mode === 'wheels') {
      const hub = geometry.hubs[selected];
      if (hub) {
        hint('Arrastrá el centro de cada buje. Abajo ajustás el neumático, arriba la cara que gira y al costado la perspectiva. Usá las flechas para ajustes finos.');
        const turn = el('label','Girar las ruedas en la entrada');
        const checkbox = el('input');
        checkbox.type = 'checkbox';
        checkbox.checked = profile.rotation !== false;
        checkbox.onchange = () => { snapshot(); profile.rotation = checkbox.checked; };
        turn.prepend(checkbox);
        controls.append(choice({'0':'Delantera','1':'Trasera'},String(selected),id => {
          selected = Number(id); refresh(); canvas.focus({preventScroll:true});
        }),turn);
        range('Radio de rodadura',hub.radius,1,Math.max(w,h)/2,.25,v => {
          hub.face = round(face(hub)/hub.radius*v); hub.radius = v;
        });
        range('Cara de la llanta',face(hub)/hub.radius,.1,1,.005,v => { hub.face = round(v*hub.radius); });
        range('Perspectiva',hub.ratio ?? 1,.2,1,.005,v => { hub.ratio = v; });
        range('Inclinación',hub.tilt ?? 0,-45,45,.5,v => { hub.tilt = v; hub.ratio ??= 1; });
        controls.append(button('Volver a marcar los bujes',() => {
          snapshot(); geometry.hubs = []; profile.rotation = false; refresh();
        }));
      } else hint(placing ? 'Ahora tocá el buje de la rueda trasera.' :
        'Tocá el centro de la rueda delantera y después el de la trasera. Si la toma no lo permite, dejá la entrada sin giro.');
      controls.append(choice({left:'Hacia la izquierda',right:'Hacia la derecha'},profile.direction ?? 'left',direction => {
        snapshot(); profile.direction = direction; refresh();
      }));
      range('Duración de la entrada (s)',profile.duration ?? 1.35,.5,3,.05,v => { profile.duration = v; });
    } else if (mode === 'light') {
      hint('Tocá el faro delantero para centrar el acercamiento. Movelo con el dedo o las flechas.');
      if (geometry.headlight) {
        range('Ancho de la óptica',geometry.headlight.span ?? 180,1,w,1,v => { geometry.headlight.span = v; });
        controls.append(button('Quitar acercamiento',() => { snapshot(); delete geometry.headlight; refresh(); }));
      }
    } else if (mode === 'focus') {
      hint('Marcá el centro de interés en la vista lateral. Comprobá el encuadre final en la vista previa.');
      range('Aumento',focus().scale,1,5,.01,v => { profile.focus = {...focus(),scale:v}; });
      controls.append(button('Restablecer encuadre',() => { snapshot(); delete profile.focus; refresh(); }));
    } else {
      if (mode === 'paintMask') {
        hint('La zona verde recibe la pintura. Excluí cristales, faros, rejillas y ruedas. Elegí el color original de la foto para que esa opción conserve la imagen sin retoque.');
        const label = el('label','Color original');
        const color = el('input');
        color.type = 'color';
        color.value = profile.standardPaint ?? '#ffffff';
        color.onchange = () => { snapshot(); profile.standardPaint = color.value; };
        label.append(color);
        controls.append(label);
        if (profile.standardPaint) controls.append(button('Quitar color original',() => { snapshot(); delete profile.standardPaint; refresh(); }));
      } else if (mode === 'detail') {
        const entries = options();
        if (!entries.length) { hint('Primero agregá una opción en una etapa de Exterior.'); return; }
        const label = el('label','Opción de exterior');
        label.className = 'cal-detail';
        const select = el('select');
        for (const [id,name] of entries) select.append(new Option(name,id,false,id === detailId));
        select.onchange = () => { detailId = select.value; refresh(); };
        label.append(select);
        controls.append(label);
        const part = profile.exteriorDetails?.[detailId];
        hint('Delimitá una superficie visible, como la carcasa del espejo. La simulación se aplica cuando se elige esta opción.');
        if (part && typeof part === 'object') {
          const paint = el('label','Usar el tono de carrocería');
          const check = el('input');
          check.type = 'checkbox';
          check.checked = !!part.paint;
          check.onchange = () => { snapshot(); part.paint = check.checked; };
          paint.prepend(check);
          controls.append(paint);
          range('Luminosidad',part.light ?? 1,.01,3,.01,v => { part.light = v; });
        }
      } else if (mode === 'outline') hint('Borrá el fondo o usá Delimitar auto para rodear lo que querés conservar. La zona atenuada se oculta en el estudio.');
      else hint('Solo si la pinza de freno está bien separada, pintala en verde para dejarla quieta. Evitá cubrir los radios.');
      const brushes:Record<string,string> = {add:'Agregar',erase:'Borrar',select:'Rodear zona',subtract:'Excluir zona'};
      if (mode === 'outline') brushes.crop = 'Delimitar auto';
      controls.append(choice(brushes,action,id => {
        action = id; menu();
      }));
      if (['select','subtract','crop'].includes(action)) hint('Dibujá el contorno de la zona con un solo trazo. Se cierra al soltar.');
      else sliders.append(slider('Tamaño del pincel',brush,1,Math.max(1,w*.13),1,v => { brush = v; }));
      controls.append(button(mode === 'outline' ? 'Recuperar foto completa' : 'Limpiar selección',() => {
        snapshot();
        savePath('');
        refresh();
      }));
    }
    if (sliders.children.length) controls.append(sliders);
  }
  function refresh() {
    undo.disabled = !history.length;
    if (mode === 'detail' && !options().some(([id]) => id === detailId)) {
      detailId = options()[0]?.[0] ?? '';
    }
    bar.replaceChildren(choice(tools,mode,id => {
      mode = id as Tool;
      action = mode === 'outline' ? 'erase' : 'add';
      if (panning) pan.click();
      placing = undefined;
      refresh();
    }));
    if (isMask()) loadMask();
    menu();
    render();
  }

  let drag: {pointer:number,start:Point,last:Point,handle?:Handle,polygon?:Point[]} | undefined;
  let scroll: {pointer:number,x:number,y:number} | undefined;
  function point(e:PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return {x:round(limit((e.clientX-rect.left)/rect.width*w,0,w)),
      y:round(limit((e.clientY-rect.top)/rect.height*h,0,h))};
  }
  function moveCenter(p:Point) {
    if (mode === 'wheels') Object.assign(geometry.hubs[selected],p);
    else if (mode === 'light') geometry.headlight = {...geometry.headlight,...p};
    else if (mode === 'focus') profile.focus = {...focus(),x:round(p.x/w*100),y:round(p.y/h*100)};
  }
  function mark(p:Point) {
    if (!drag) return;
    const {handle,start,last,polygon} = drag;
    if (polygon) {
      polygon.push(p);
      render();
      ctx.beginPath();
      for (const v of polygon) ctx.lineTo(v.x,v.y);
      ctx.closePath();
      ctx.lineWidth = 2*unit(); ctx.strokeStyle = '#00ae85'; ctx.stroke();
      return;
    }
    if (isMask()) {
      mask.save();
      mask.globalCompositeOperation = action === 'erase' ? 'destination-out' : 'source-over';
      mask.lineWidth = brush;
      mask.lineCap = 'round';
      mask.strokeStyle = mask.fillStyle;
      mask.beginPath(); mask.moveTo(last.x,last.y); mask.lineTo(p.x,p.y); mask.stroke();
      mask.beginPath(); mask.arc(p.x,p.y,brush/2,0,circle); mask.fill();
      mask.restore();
    } else if (handle) {
      const hub = geometry.hubs[handle.index];
      const x = handle.x+p.x-start.x, y = handle.y+p.y-start.y;
      const d = round(Math.hypot(x-hub.x,y-hub.y));
      switch (handle.kind) {
        case 'hub': moveCenter({x:round(limit(x,0,w)),y:round(limit(y,0,h))}); break;
        case 'width': hub.ratio = round(limit(d/face(hub),.2,1)); break;
        case 'face': hub.face = limit(d,1,hub.radius); break;
        case 'radius': hub.radius = limit(d,face(hub),Math.max(w,h)/2); break;
      }
    } else moveCenter(p);
    drag.last = p;
    render();
  }
  canvas.onpointerdown = e => {
    if (drag || scroll || !writable || e.button !== 0 || root.matches(':disabled')) return;
    if (panning) {
      scroll = {pointer:e.pointerId,x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop};
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    if (mode === 'detail' && !detailId) return;
    const p = point(e);
    let handle:Handle | undefined;
    if (mode === 'wheels') {
      if (!geometry.hubs.length) {
        if (!placing) { placing = p; menu(); render(); return; }
        if (Math.abs(placing.x-p.x) < w*.1) {
          note.textContent = 'Separá las marcas para indicar ambos ejes.'; return;
        }
        snapshot();
        const radius = Math.max(1,round(Math.min(w*.085,h*.22)));
        geometry.hubs = [placing,p].map(center => ({...center,radius,face:round(radius*.78)}));
        profile.direction = placing.x < p.x ? 'left' : 'right';
        profile.rotation = true;
        placing = undefined;
        selected = 0;
        note.textContent = 'Estos tamaños son guías iniciales. Ajustá los dos círculos al neumático y la llanta reales.';
        refresh();
        return;
      }
      const distance = (pt:Point) => Math.hypot(pt.x-p.x,pt.y-p.y);
      handle = handles.sort((a,b) => distance(a)-distance(b))[0];
      if (!handle || distance(handle) > 20*unit()) return;
      selected = handle.index;
    }
    snapshot();
    drag = {pointer:e.pointerId,start:p,last:p,handle};
    if (isMask() && ['select','subtract','crop'].includes(action)) drag.polygon = [];
    canvas.setPointerCapture(e.pointerId);
    mark(p);
  };
  canvas.onpointerleave = () => { cursor.hidden = true; };
  canvas.onpointermove = e => {
    cursor.hidden = !isMask() || panning || !['add','erase'].includes(action);
    if (!cursor.hidden) {
      const p = point(e);
      cursor.style.left = p.x/unit()+'px';
      cursor.style.top = p.y/unit()+'px';
      cursor.style.width = cursor.style.height = brush/unit()+'px';
    }
    if (scroll?.pointer === e.pointerId) {
      view.scrollLeft = scroll.x-e.clientX;
      view.scrollTop = scroll.y-e.clientY;
    }
    if (drag?.pointer === e.pointerId) mark(point(e));
  };
  canvas.onpointerup = e => {
    if (drag?.pointer !== e.pointerId) return;
    mark(point(e));
    const {polygon} = drag;
    drag = undefined;
    if (polygon) {
      if (action === 'crop') mask.clearRect(0,0,w,h);
      mask.save();
      mask.globalCompositeOperation = action === 'subtract' ? 'destination-out' : 'source-over';
      mask.beginPath();
      for (const p of polygon) mask.lineTo(p.x,p.y);
      mask.closePath(); mask.fill(); mask.restore();
    }
    if (isMask()) commitMask();
    else refresh();
  };
  canvas.onlostpointercapture = e => {
    scroll = undefined;
    if (drag?.pointer === e.pointerId) { drag = undefined; undo.click(); }
  };
  canvas.onkeydown = e => {
    if (!writable || !e.key.startsWith('Arrow') || drag) return;
    const p = mode === 'wheels' ? geometry.hubs[selected] : mode === 'light' ? geometry.headlight :
      mode === 'focus' ? {x:focus().x*w/100,y:focus().y*h/100} : null;
    if (!p) return;
    e.preventDefault();
    if (!e.repeat) snapshot();
    const step = e.shiftKey ? 5 : 1;
    const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
    const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
    moveCenter({x:limit(p.x+dx,0,w),y:limit(p.y+dy,0,h)});
    render();
  };
  refresh();
}
