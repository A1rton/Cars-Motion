// Display helpers only. Keep original identities for persistence and compatibility.
export function publicVersion(value?:string | null) {
  const label = value?.trim().replace(/\s+/g,' ') || '';
  return /^(?:no tiene|sin versi[oó]n|no aplica|n\/a|-)$/i.test(label) ? '' : label;
}

export function modelTitle(name:string, version?:string | null) {
  const label = publicVersion(version);
  return label && label.toLowerCase() !== name.trim().toLowerCase() ? name + ' ' + label : name;
}

// Treat short model codes as one term. Never join fragments across fields.
export function searchTerms(input:string) {
  return input.toLowerCase().trim().replace(/[-‐‑–]+/g,' ')
    .replace(/\b([a-z]{1,2})\s+(?=\d)/g,'$1')
    .split(/\s+/).filter(Boolean);
}
