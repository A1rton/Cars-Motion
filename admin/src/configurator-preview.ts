import { el, button } from './configurator-fields';
import { notify, type Row } from './ui';

// The authenticated server validated this exact copy. Keep it in memory only.
export function preview(form: HTMLFormElement, vehicle: Row, definition: Row) {
  const dialog = el('dialog','','config-preview');
  dialog.setAttribute('aria-label','Vista previa privada del configurador');
  const frame = el('iframe');
  frame.title = 'Vista previa del configurador';
  const bar = el('div');
  const close = () => dialog.close();
  bar.append(el('strong','Vista previa privada'),button('Cerrar vista previa',close));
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
