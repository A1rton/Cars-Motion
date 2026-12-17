import { el, button } from './configurator-fields';
import { notify, type Row } from './ui';

export function notices(definition: Row) {
  const {visuals} = definition;
  const p = visuals.profile;
  const notes: string[] = [];
  const active: Row[] = definition.stages.filter((s: Row) => s.enabled !== false);
  if (!active.length) notes.push('Agregá y habilitá una etapa para poder previsualizar y publicar.');
  if (!visuals.rig && !p) notes.push('Sin foto lateral calibrada no hay entrada con giro de ruedas.');
  if (p && (p.rotation === false || !p.geometry.hubs.length)) notes.push('La entrada usa una transición sin giro. Revisá los dos bujes y activá la rotación.');
  if (p && !p.overhead && !visuals.overhead?.length) notes.push('Sin foto cenital, el resumen conserva la toma lateral.');
  for (const s of active) {
    if (s.representation === 'descriptive') continue;
    const options = s.options.filter((o: Row) => o.available !== false && o.representation !== 'descriptive');
    if (!options.length) continue;
    const key = s.kind === 'colors' ? 'exterior' : s.kind;
    const needsView = options.some((o: Row) => !o.image && !visuals[key]?.some((a: Row) => a.match?.includes(o.id)));
    if (!needsView) continue;
    if (s.kind === 'colors' && p && !(p.paintMask ?? p.exclusions?.length)) {
      notes.push('Falta la máscara de pintura. Solo se verán los acabados con una foto exacta.');
    }
    if (s.kind === 'wheels' && !p?.geometry.hubs.length && !visuals.rig) {
      notes.push('Faltan fotos de llantas o bujes calibrados. Revisá la vista de cada opción.');
    }
    if (s.kind === 'lighting' && !p?.geometry.headlight && !visuals.lighting?.length) {
      notes.push('Marcá la óptica o agregá su foto para mostrar el acercamiento.');
    }
    if (['interior','equipment'].includes(s.kind) && !p?.[s.kind] && !visuals[s.kind]?.length) {
      notes.push(s.title + ' tiene opciones sin foto. El estudio indicará la falta de representación.');
    }
  }
  const area = el('details','','config-notices');
  area.hidden = !notes.length;
  const list = el('ul');
  list.append(...notes.map(text => el('li',text)));
  area.append(el('summary',notes.length === 1 ? '1 aviso' : notes.length + ' avisos'),list);
  return area;
}

// The authenticated server validated this exact copy. Keep it in memory only.
export function preview(form: HTMLFormElement, vehicle: Row, definition: Row) {
  const dialog = el('dialog','','config-preview');
  dialog.setAttribute('aria-label','Vista previa privada del configurador');
  const frame = el('iframe');
  frame.title = 'Vista previa del configurador';
  const bar = el('div');
  const close = () => dialog.close();
  bar.append(el('strong','Vista previa privada'),notices(definition),button('Cerrar vista previa',close));
  const timeout = window.setTimeout(() => {
    close();
    notify('No se pudo abrir el estudio. Revisá que el sitio público esté instalado.',true);
  },20000);
  function receive(event: MessageEvent) {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'cfg-close') close();
    if (event.data?.type !== 'cfg-ready') return;
    clearTimeout(timeout);
    frame.contentWindow?.postMessage({type:'cfg-preview',vehicle,definition},location.origin);
    frame.focus();
  }
  window.addEventListener('message',receive);
  window.addEventListener('hashchange',close);
  dialog.onclose = () => {
    window.removeEventListener('message',receive);
    window.removeEventListener('hashchange',close);
    clearTimeout(timeout);
    dialog.remove();
  };
  frame.src = '/?cfg-preview=1#autos/preview';
  dialog.append(bar,frame);
  form.append(dialog);
  dialog.showModal();
}
