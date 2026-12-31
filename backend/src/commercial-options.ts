// Pure projection shared by Fastify and the offline catalog. Never mutate templates or stored drafts.
type Choice = {
  id:string; standard:boolean; price:number|null; available?:boolean; image?:{src:string}; swatch?:string;
  requires?:string[]; includes?:string[]; excludes?:string[];
};
type Group = {kind:string; title:string; enabled?:boolean; options:Choice[]};

export function prepareOptions(stages:Group[]) {
  for (const stage of stages) {
    // One older catalog classified brake calipers as wheels.
    if (stage.kind === 'wheels' && stage.title === 'Pinzas de freno') stage.kind = 'equipment';
    for (const option of stage.options) {
      if (stage.kind !== 'colors' && stage.kind !== 'wheels') delete option.image;
      if (option.image) option.image.src = option.image.src.replace(/\/thumb$/, '/full');
      if (!option.standard && ((stage.kind === 'colors' && (!option.image || !option.swatch)) ||
          (stage.kind === 'wheels' && !option.image))) option.available = false;
    }
  }
}

// Evaluate the customer projection, after filtering prices, availability and dependencies.
// Standard items are mandatory even in a multiple-choice group.
export function hasChoices(stages:Group[]) {
  return stages.some(stage => stage.options.some(option => !option.standard));
}

export function customerOptions<T extends Group>(input:T[]) {
  const stages = structuredClone(input.filter(stage => stage.enabled !== false));
  prepareOptions(stages);
  const options = stages.flatMap(stage => stage.options);
  const visible = new Set(options.filter(o => o.available !== false && Number.isFinite(o.price)).map(o => o.id));
  // A package cannot make a pending paint selectable indirectly.
  let changed;
  do {
    changed = false;
    for (const o of options) {
      if (!o.standard && visible.has(o.id) && [...o.requires || [], ...o.includes || []].some(id => !visible.has(id))) {
        visible.delete(o.id);
        changed = true;
      }
    }
  } while (changed);
  for (const stage of stages) {
    stage.options = stage.options.filter(o => visible.has(o.id));
    for (const o of stage.options) if (o.excludes) o.excludes = o.excludes.filter(id => visible.has(id));
  }
  return stages.filter(stage => stage.options.length);
}
