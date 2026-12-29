export type Row = Record<string, any>;
export type Field = { name: string; label: string; type?: string; required?: boolean; options?: [string, string][]; suggestions?: string[]; help?: string; min?: string; max?: string; step?: string; maxLength?: number };
export const escape = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
export const money = (value: unknown, currency: string) => value === null || value === undefined ? 'A consultar' : currency + ' ' + Number(value).toLocaleString('es-AR', { maximumFractionDigits: 2 });
export const labels: Record<string, string> = { new: 'Nuevo', used: 'Usado', available: 'Disponible', out_of_stock: 'Fuera de stock', draft: 'Borrador', published: 'Publicado', archived: 'Archivado', superadmin: 'Superadministrador', admin: 'Administrador', seller: 'Vendedor' };
export const options = (...values: string[]): [string, string][] => values.map(value => [value, labels[value] || value]);
const inventoryUpdates = typeof BroadcastChannel === 'function' ? new BroadcastChannel('carsmotion-inventory') : null;

export function field(spec: Field, value: unknown = '') {
  const name = escape(spec.name);
  const attributes = `name="${name}" id="field-${name}" ${spec.required ? 'required' : ''} ${spec.maxLength ? 'maxlength="' + spec.maxLength + '"' : ''}`;
  const list = spec.suggestions ? `<datalist id="suggestions-${name}">${spec.suggestions.map(item => `<option value="${escape(item)}"></option>`).join('')}</datalist>` : '';
  let input;
  if (spec.type === 'textarea') input = `<textarea ${attributes} rows="3">${escape(value)}</textarea>`;
  else if (spec.type === 'checkbox') input = `<input ${attributes} type="checkbox" ${value ? 'checked' : ''}>`;
  else if (spec.options) input = `<select ${attributes}>${spec.options.map(([key, label]) => `<option value="${escape(key)}" ${String(value ?? '') === key ? 'selected' : ''}>${escape(label)}</option>`).join('')}</select>`;
  else input = `<input ${attributes} type="${spec.type || 'text'}" value="${escape(value)}" ${list ? `list="suggestions-${name}"` : ''} ${spec.min !== undefined ? 'min="' + spec.min + '"' : ''} ${spec.max ? 'max="' + spec.max + '"' : ''} ${spec.step ? 'step="' + spec.step + '"' : ''} ${spec.type === 'password' ? 'autocomplete="new-password" minlength="12" maxlength="128"' : ''}>${list}`;
  return `<div class="field ${spec.type === 'checkbox' ? 'check' : ''}"><label for="field-${name}">${escape(spec.label)}</label>${input}${spec.help ? '<small>' + escape(spec.help) + '</small>' : ''}</div>`;
}

export function readFields(form: HTMLFormElement, fields: Field[]) {
  const data = new FormData(form);
  return Object.fromEntries(fields.map(spec => {
    const raw = String(data.get(spec.name) ?? '');
    if (spec.type === 'password') return [spec.name, raw];
    const value = raw.trim();
    if (spec.type === 'checkbox') return [spec.name, data.has(spec.name)];
    if (spec.type === 'number') return [spec.name, value === '' ? null : Number(value)];
    if (spec.type === 'boolean') return [spec.name, value === '' ? null : value === 'true'];
    return [spec.name, value || null];
  }));
}

export async function api(path: string, method = 'GET', body?: unknown, signal?: AbortSignal, upload?: {owner:string;id:string}) {
  const headers: Record<string, string> = {};
  if (upload) {
    headers['x-draft-upload']=upload.id;
    headers['x-draft-owner']=upload.owner;
  }
  if (method !== 'GET') headers['x-csrf-token'] = document.cookie.split('; ').find(value => value.startsWith('cm_csrf='))?.slice(8) || '';
  if (body !== undefined && !(body instanceof FormData)) headers['content-type'] = 'application/json';
  let response: Response;
  try {
    response = await fetch('/api/' + path, { method, headers, signal, credentials: 'same-origin', body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body) });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('No pudimos conectar con el servidor. Revisá la conexión y reintentá.');
  }
  if (response.status === 401 && !path.startsWith('auth/')) window.dispatchEvent(new Event('session-expired'));
  const content = await response.text();
  let result;
  if (content.trim()) {
    try { result = JSON.parse(content); }
    catch { if (response.ok) throw new Error('El servidor devolvió una respuesta inesperada. Volvé a intentar.'); }
  }
  if (!response.ok) {
    const message = Array.isArray(result?.details) && result.details.length ? result.error + ' ' + result.details.map((item:Row) => {
      const name=String(item.field).split('.').pop()!;
      const label:Row={label:'Nombre',title:'Categoría',description:'Descripción',price:'Precio',year:'Año',rights:'Permiso de uso',email:'Correo electrónico',password:'Contraseña',swatch:'Muestra del color',size:'Medida'};
      return (label[name] || 'Datos del formulario')+' · '+(/^(Invalid|Too |Unrecognized)/.test(item.message)?'Revisá el valor ingresado.':item.message);
    }).join(' / ') : result?.error || (response.status === 401 ? 'Volvé a iniciar sesión.' :
      response.status >= 500 ? 'El servidor no pudo responder. Volvé a intentar.' : 'No se pudo completar la operación.');
    throw Object.assign(new Error(message), { status: response.status, details: result?.details, code: result?.code });
  }
  if (method !== 'GET' && !/\/configurator\/(preview|copy|photos)$/.test(path) && /^admin\/(vehicles|photos|brands|models|versions|categories|branches|contact|showcase\/publish)(\/|$)/.test(path)) {
    inventoryUpdates?.postMessage('updated');
  }
  return result;
}

let timeout: ReturnType<typeof setTimeout>;
export function notify(message: string, error = false) {
  const node = document.querySelector<HTMLDivElement>('#notification')!;
  node.textContent = message;
  node.className = error ? 'error' : '';
  node.hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => { node.hidden = true; }, error ? 12000 : 5000);
}

export function bindForm(form: HTMLFormElement, action: (event: SubmitEvent) => Promise<void>) {
  form.onsubmit = async event => {
    event.preventDefault();
    const buttons = form.querySelectorAll<HTMLButtonElement>('button[type=submit]');
    buttons.forEach(button => { button.disabled = true; });
    const message = form.querySelector<HTMLElement>('.form-error');
    if (message) message.textContent = '';
    try { await action(event); }
    catch (error) {
      const text = (error as Error).message;
      if (message) {
        message.textContent = text;
        if (!(error as Row).fieldFocused) message.focus();
      }
      if (!message) notify(text, true);
    } finally { buttons.forEach(button => { button.disabled = false; }); }
  };
}

export const formFooter = (label = 'Guardar cambios', extraAction = '') => `<p class="form-error" role="alert" tabindex="-1"></p><div class="form-actions"><button class="primary" type="submit">${label}</button>${extraAction}</div>`;
export function table(headers: string[], rows: string[][], kind: 'activity' | 'inventory' | 'users' = 'activity') {
  if (!rows.length) return '<div class="empty"><h2>Todavía no hay registros</h2></div>';
  // Keep row/header semantics when compact tables switch to a grid of cards.
  return `<div class="table-wrap"><table role="table" class="${kind}-table">
    <thead role="rowgroup"><tr role="row">${headers.map(label => `<th role="columnheader" scope="col">${escape(label)}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${rows.map(row => `<tr role="row">${row.map((cell, index) =>
      `<td role="cell"><span class="cell-label" aria-hidden="true">${escape(headers[index])}</span><div>${cell}</div></td>`
    ).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
export async function action(work: () => Promise<void>) { try { await work(); } catch (error) { notify((error as Error).message, true); } }
