export function standardSelection(definition) {
  return definition.stages.flatMap(stage => stage.options.filter(o => o.standard).map(o => o.id))
}

function packageContents(options, selected) {
  const included = new Set()
  const effective = new Set(selected)
  for (const id of effective) {
    for (const part of options.get(id)?.includes || []) {
      included.add(part)
      effective.add(part)
    }
  }
  return { effective, included }
}

export function previewQuote(definition, selected) {
  const options = new Map(definition.stages.flatMap(s => s.options.map(o => [o.id, o])))
  if (new Set(selected).size !== selected.length || selected.some(id => !options.has(id))) throw Error('Revisá las opciones seleccionadas.')
  const { effective, included } = packageContents(options, selected)
  const lines = []
  let cents = 0
  for (const stage of definition.stages) {
    const choices = stage.options.filter(o => effective.has(o.id))
    if (stage.mode === 'single' && choices.length !== 1) throw Error('Revisá ' + stage.title + '.')
    if (stage.mode === 'multiple' && stage.options.some(o => o.standard && !effective.has(o.id))) {
      throw Error('Conservá el equipamiento de serie de ' + stage.title + '.')
    }
    for (const o of choices) {
      if (o.available === false) throw Error(o.label + ' está fuera de disponibilidad.')
      if (!Number.isFinite(o.price)) throw Error('Precio pendiente.')
      const missing = o.requires?.find(id => !effective.has(id))
      if (missing) throw Error(o.label + ' requiere ' + options.get(missing).label + '.')
      const conflict = o.excludes?.find(id => effective.has(id))
      if (conflict) throw Error(o.label + ' es incompatible con ' + options.get(conflict).label + '.')
      const price = included.has(o.id) ? 0 : o.price
      cents += Math.round(price * 100)
      lines.push({stageId: stage.id, optionId: o.id, label: o.label, price, included: included.has(o.id) || o.standard})
    }
  }
  const total = Math.round(definition.basePrice * 100) + cents
  if (!Number.isSafeInteger(total)) throw Error('El total excede el importe admitido.')
  return { basePrice: definition.basePrice, currency: definition.currency, estimated: definition.estimated,
    extras: cents / 100, total: total / 100, lines }
}

// Preserve independent choices. A package can replace the series part in a
// single-choice group. When removed, the group recovers its original part.
export function changeSelection(definition, selected, stage, option) {
  const next = new Set(selected)
  if (stage.mode === 'multiple' && next.has(option.id)) {
    if (option.standard) throw Error('Incluido de serie.')
    next.delete(option.id)
  } else {
    if (stage.mode === 'single') stage.options.forEach(o => next.delete(o.id))
    next.add(option.id)
  }
  const options = new Map(definition.stages.flatMap(s => s.options.map(o => [o.id, o])))
  const { included } = packageContents(options, next)
  for (const group of definition.stages.filter(s => s.mode === 'single')) {
    const bundled = group.options.filter(o => included.has(o.id))
    if (bundled.length) {
      if (group === stage && !included.has(option.id)) throw Error('Otra opción seleccionada determina este componente.')
      group.options.forEach(o => next.delete(o.id))
    } else if (!group.options.some(o => next.has(o.id))) {
      next.add(group.options.find(o => o.standard).id)
    }
  }
  const result = [...next]
  previewQuote(definition, result)
  return result
}
