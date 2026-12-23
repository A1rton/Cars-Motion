import { escape, type Row } from './ui';

const groups = [
  { key:'interior', label:'Confort e interior', choices:['Aire acondicionado','Ventanillas delanteras eléctricas','Ventanillas traseras eléctricas','Portavasos','Desempañador trasero'] },
  { key:'exterior', label:'Exterior', choices:['Espejos eléctricos','Faros antiniebla','Llantas de aleación','Rueda de auxilio'] },
  { key:'safety', label:'Seguridad', choices:['Frenos ABS','Tercera luz de freno LED','Control de estabilidad'] },
  { key:'technology', label:'Tecnología', choices:['Computadora de a bordo','Bluetooth','Apple CarPlay','Android Auto'] },
  { key:'dimensions', label:'Dimensiones', choices:[] },
  { key:'performance', label:'Rendimiento', choices:[] },
];

type Fact = { label: string; value: string };

function extraFeature(group = 'interior', fact: Fact = {label:'',value:''}, writable = true) {
  const options = groups.map(item => `<option value="${item.key}" ${item.key === group ? 'selected' : ''}>${item.label}</option>`).join('');
  return `<div class="extra-feature" data-extra-feature>
    <label>Categoría<select data-feature-group>${options}</select></label>
    <label>Característica<input data-feature-label maxlength="100" placeholder="Ej. Cantidad de airbags" value="${escape(fact.label)}"></label>
    <label>Valor<input data-feature-value maxlength="500" placeholder="Ej. 2" value="${escape(fact.value)}"></label>
    ${writable ? '<button type="button" data-remove-feature>Quitar</button>' : ''}
  </div>`;
}

export function renderFeatures(specifications: Row, writable: boolean) {
  const extraRows: string[] = [];
  const checklists = groups.map(group => {
    const facts: Fact[] = [...(specifications[group.key] ?? [])];
    const choices = group.choices.map(label => {
      const index = facts.findIndex(fact => fact.label === label && fact.value === 'Sí');
      if (index >= 0) facts.splice(index,1);
      return `<label class="feature-choice"><input type="checkbox" data-feature-choice="${group.key}" value="${escape(label)}" ${index >= 0 ? 'checked' : ''}><span>${escape(label)}</span></label>`;
    });
    extraRows.push(...facts.map(fact => extraFeature(group.key,fact,writable)));
    return choices.length ? `<fieldset class="feature-set"><legend>${group.label}</legend><div class="feature-grid">${choices.join('')}</div></fieldset>` : '';
  });
  return `<section class="panel editor-section" aria-labelledby="features-title">
    <h2 id="features-title">Características</h2>
    <p>Marcá el equipamiento confirmado de esta unidad.</p>
    ${checklists.join('')}
    <div class="extra-features">
      <h3>Características adicionales</h3>
      <div id="extra-features">${extraRows.join('')}</div>
      ${writable ? '<button type="button" id="add-feature">Agregar característica</button>' : ''}
    </div>
  </section>`;
}

export function bindFeatures(form: HTMLFormElement, markDirty: () => void) {
  const extras = form.querySelector<HTMLElement>('#extra-features')!;
  form.querySelector('#add-feature')?.addEventListener('click', () => {
    extras.insertAdjacentHTML('beforeend', extraFeature());
    markDirty();
    extras.lastElementChild?.querySelector<HTMLInputElement>('[data-feature-label]')?.focus();
  });
  extras.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest('[data-remove-feature]');
    if (!button) return;
    button.closest('[data-extra-feature]')?.remove();
    form.querySelector<HTMLButtonElement>('#add-feature')?.focus();
    markDirty();
  });
}

export function readFeatures(form: HTMLFormElement, draft = false) {
  const facts: Record<string, Fact[]> = Object.fromEntries(groups.map(({key}) => [key, []]));
  form.querySelectorAll<HTMLInputElement>('[data-feature-choice]:checked').forEach(input => {
    facts[input.dataset.featureChoice!].push({ label:input.value, value:'Sí' });
  });
  for (const row of form.querySelectorAll('[data-extra-feature]')) {
    const group = row.querySelector<HTMLSelectElement>('[data-feature-group]')!.value;
    const labelInput = row.querySelector<HTMLInputElement>('[data-feature-label]')!;
    const valueInput = row.querySelector<HTMLInputElement>('[data-feature-value]')!;
    const label = labelInput.value.trim();
    const value = valueInput.value.trim();
    if (draft) { facts[group].push({label:labelInput.value, value:valueInput.value}); continue; }
    if (!label && !value) continue;
    if (!label || !value) {
      const missing = label ? valueInput : labelInput;
      missing.setCustomValidity(label ? 'Completá el valor.' : 'Completá el nombre de la característica.');
      missing.reportValidity();
      missing.setCustomValidity('');
      return null;
    }
    facts[group].push({label,value});
  }
  return facts;
}
