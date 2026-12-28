import { type Row } from './ui';

type Choice = [string, string];
type Spec = {
  type?: string; required?: boolean; min?: number; max?: number; step?: number; help?: string;
  choices?: Choice[]; references?: () => Choice[]; multiple?: boolean; list?: string; optional?: boolean;
};

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function button(text: string, click: () => void) {
  const node = el('button', text);
  node.type = 'button';
  node.addEventListener('click', click);
  return node;
}

export function grid(...children: HTMLElement[]) {
  const node = el('div', '', 'form-grid config-fields');
  node.append(...children);
  return node;
}

export function section(title: string, ...children: HTMLElement[]) {
  const node = el('section', '', 'panel editor-section config-section');
  node.append(el('h2', title), ...children);
  return node;
}

export function input(row: Row, key: string, title: string, spec: Spec = {}) {
  const wrapper = el('div', '', 'field');
  const label = el('label', title);
  const value = row[key];
  let control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  if (spec.choices || spec.references) {
    const select = el('select');
    select.multiple = !!spec.multiple;
    function refresh() {
      const choices = spec.references?.() ?? spec.choices ?? [];
      const current = row[key];
      const keys: string[] = Array.isArray(current) ? current : current ? [current] : [];
      const known = new Set(choices.map(([id]) => id));
      const missing = keys.filter(id => !known.has(id)).map((id): Choice => [id, 'Opción retirada']);
      select.replaceChildren();
      if (!spec.multiple && (!spec.required || !keys.length)) select.append(new Option('Seleccionar', ''));
      for (const [id, text] of [...choices, ...missing]) select.append(new Option(text, id, false, keys.includes(id)));
    }
    refresh();
    if (spec.references) select.addEventListener('focus', refresh);
    select.onchange = () => { row[key] = select.multiple ? Array.from(select.selectedOptions, option => option.value) : select.value; };
    control = select;
  } else if (spec.type === 'lines' || spec.type === 'textarea') {
    const area = el('textarea');
    area.rows = 3;
    area.value = Array.isArray(value) ? value.join('\n') : value ?? '';
    area.oninput = () => { row[key] = spec.type === 'lines' ? area.value.split('\n').map(line => line.trim()).filter(Boolean) : area.value.trim(); };
    control = area;
  } else {
    const box = el('input');
    box.type = spec.type ?? 'text';
    if (box.type === 'checkbox') {
      wrapper.classList.add('check');
      box.checked = Boolean(value);
      box.onchange = () => { row[key] = box.checked; };
    } else {
      box.value = value ?? '';
      if (spec.min !== undefined) box.min = String(spec.min);
      if (spec.max !== undefined) box.max = String(spec.max);
      if (spec.step !== undefined) box.step = String(spec.step);
      if (spec.list) box.setAttribute('list', spec.list);
      box.oninput = () => {
        if (key==='price' && box.value==='') row[key]=null;
        else if (spec.optional && !box.value.trim()) delete row[key];
        else row[key] = ['number','range'].includes(box.type) && box.value !== '' ? box.valueAsNumber : box.value.trim();
      };
    }
    control = box;
  }
  control.required = !!spec.required;
  control.dataset.key = key;
  label.append(control);
  wrapper.append(label);
  if (spec.help) wrapper.append(el('small', spec.help));
  return wrapper;
}

export function revealItem(root:Element,id:string,key?:string) {
  const item=root.querySelector<HTMLDetailsElement>('[data-item="'+CSS.escape(id)+'"]');
  if(!item) return;
  item.dispatchEvent(new Event('reveal-item'));
  (key && item.querySelector<HTMLElement>('[data-key="'+CSS.escape(key)+'"]') || item.querySelector('summary'))?.focus();
  return item;
}

export function collection<T extends {id?:string}>(items: T[], noun: string, create: () => T|null, caption: (item: T) => string, fields: (item: T) => HTMLElement[], writable: boolean, removed?: (item: T) => void, changed?: () => void, limit=50) {
  const root = el('div', '', 'config-collection');
  const list = el('div', '', 'config-list');
  const accordion = crypto.randomUUID();
  root.append(list);
  const add=button('Agregar '+noun,addItem);
  const note=el('small');
  function checkLimit() {
    add.disabled=items.length>=limit;
    note.textContent=add.disabled?'Llegaste al máximo de '+limit+' '+(noun==='opción'?'opciones.':'categorías.'):'';
  }
  function show(item: T) {
    const details = el('details', '', 'config-item');
    details.dataset.item=item.id;
    details.name = accordion;
    const summary = el('summary', caption(item) || noun);
    const content = el('div');
    let opened = false;
    function createFields() {
      if (opened) return;
      content.append(...fields(item));
      opened = true;
    }
    const updateCaption = () => { summary.textContent = caption(item) || noun; };
    details.addEventListener('refresh-caption',updateCaption);
    details.addEventListener('reveal-item',()=>{createFields();details.open=true;});
    content.addEventListener('input', updateCaption);
    content.addEventListener('change', updateCaption);
    details.ontoggle = () => {
      updateCaption();
      if (details.open) createFields();
    };
    details.append(summary, content);
    if (writable) {
      const actions = el('div', '', 'config-row-actions');
      const move = (step: number) => {
        const at = items.indexOf(item), target = at + step;
        if (target < 0 || target >= items.length) return;
        [items[at], items[target]] = [items[target], items[at]];
        const other = list.children[target];
        if (step < 0) other.before(details);
        else other.after(details);
        changed?.();
        summary.focus();
      };
      if (noun === 'categoría') actions.append(button('Subir', () => move(-1)), button('Bajar', () => move(1)));
      actions.append(button('Quitar', () => {
        if (!confirm('¿Quitar ' + (caption(item) || noun) + ' de esta configuración?')) return;
        items.splice(items.indexOf(item), 1);
        details.remove();
        removed?.(item);
        checkLimit();
        changed?.();
      }));
      details.append(actions);
    }
    list.append(details);
    return {details, createFields};
  }
  items.forEach(show);
  function addItem() {
    if(items.length>=limit) return;
    const item = create();
    if(!item) return;
    items.push(item);
    checkLimit();
    changed?.();
    const {details, createFields} = show(item);
    createFields();
    details.open = true;
    details.querySelector<HTMLElement>('input,select,textarea')?.focus();
  }
  if(writable) { checkLimit(); root.append(note,add); }
  return root;
}
