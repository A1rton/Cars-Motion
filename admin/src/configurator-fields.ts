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
      const missing = keys.filter(id => !known.has(id)).map((id): Choice => [id, id + ' · referencia pendiente']);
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
        if (spec.optional && !box.value.trim()) delete row[key];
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

export function collection<T>(items: T[], noun: string, create: () => T, caption: (item: T) => string, fields: (item: T) => HTMLElement[], writable: boolean, removed?: (item: T) => void) {
  const root = el('div', '', 'config-collection');
  const list = el('div', '', 'config-list');
  root.append(list);
  function show(item: T) {
    const details = el('details', '', 'config-item');
    const summary = el('summary', caption(item) || noun);
    const content = el('div');
    let opened = false;
    function createFields() {
      if (opened) return;
      content.append(...fields(item));
      opened = true;
    }
    const updateCaption = () => { summary.textContent = caption(item) || noun; };
    content.addEventListener('input', updateCaption);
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
        summary.focus();
      };
      actions.append(button('Subir', () => move(-1)), button('Bajar', () => move(1)), button('Quitar', () => {
        if (!confirm('¿Quitar ' + (caption(item) || noun) + ' de esta configuración?')) return;
        items.splice(items.indexOf(item), 1);
        details.remove();
        removed?.(item);
      }));
      details.append(actions);
    }
    list.append(details);
    return {details, createFields};
  }
  items.forEach(show);
  if (writable) root.append(button('Agregar ' + noun, () => {
    const item = create();
    items.push(item);
    const {details, createFields} = show(item);
    createFields();
    details.open = true;
    details.querySelector<HTMLElement>('input,select,textarea')?.focus();
  }));
  return root;
}

export function optionalBlock(parent: Row, key: string, label: string, create: () => Row, fields: (item: Row) => HTMLElement[], writable: boolean) {
  const block = el('div', '', 'config-optional');
  function draw() {
    block.replaceChildren();
    if (parent[key]) {
      const details = el('details', '', 'config-item');
      details.append(el('summary', label), ...fields(parent[key]));
      if (writable) details.append(button('Quitar ' + label.toLowerCase(), () => {
        if (!confirm('¿Quitar ' + label.toLowerCase() + '?')) return;
        delete parent[key];
        draw();
      }));
      block.append(details);
    } else if (writable) block.append(button('Agregar ' + label.toLowerCase(), () => {
      parent[key] = create();
      draw();
      block.querySelector('details')!.open = true;
    }));
  }
  draw();
  return block;
}
