// Used by check-files.mjs, check-contributors.mjs and check-ways.mjs.
/** A small reader of JSON Schema, for the words that our schemas use. Gives [where, what]. */
export function against(S, v, root = S, at = '') {
  const out = [], say = (t, w = at) => out.push([w || 'the file', t]), kind = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
  if (S.$ref) return against(S.$ref.slice(2).split('/').reduce((o, k) => o[k], root), v, root, at);
  if (S.const !== undefined && v !== S.const) say(`must be ${JSON.stringify(S.const)}, not ${JSON.stringify(v)}`); if (S.enum && !S.enum.includes(v)) say(`must be one of ${S.enum.map((x) => JSON.stringify(x)).join(', ')}, not ${JSON.stringify(v)}. ${S.description || ''}`);
  const want = S.type; if (want && !(want === kind || (want === 'integer' && Number.isInteger(v)))) { say(`must be ${want === 'integer' ? 'a whole number' : 'of the type ' + want}, not ${kind}. ${S.description || ''}`); return out; }
  if (kind === 'string') { if (S.pattern && !new RegExp(S.pattern).test(v)) say(`"${v}" does not have the right form. ${S.description || ''}`); if (S.minLength && v.length < S.minLength) say('is too short'); if (S.maxLength && v.length > S.maxLength) say(`is too long: at most ${S.maxLength} letters`); }
  if (kind === 'number') { if (v < S.minimum) say(`${v} is too small: ${S.minimum} to ${S.maximum ?? 'any'}. ${S.description || ''}`); if (v > S.maximum) say(`${v} is too big: ${S.minimum ?? 'any'} to ${S.maximum}. ${S.description || ''}`); }
  if (kind === 'array') { if (v.length < (S.minItems || 0)) say(`needs at least ${S.minItems} entries. ${S.description || ''}`); if (v.length > (S.maxItems ?? Infinity)) say(`may have at most ${S.maxItems} entries. ${S.description || ''}`); if (S.items) v.forEach((x, i) => out.push(...against(S.items, x, root, `${at}[${i}]`))); }
  if (kind === 'object') { const p = S.properties || {}; for (const k of S.required || []) if (!(k in v)) say(`"${k}" is missing. ${p[k]?.description || ''}`); for (const k in v) if (p[k]) out.push(...against(p[k], v[k], root, at ? `${at}.${k}` : k)); else if (S.additionalProperties === false) say(`"${k}" is not a known field. Known: ${Object.keys(p).join(', ')}`); }
  if (S.anyOf && !S.anyOf.some((q) => !against(q, v, root, at).length)) say(`needs one of these: ${S.anyOf.map((q) => (q.required || []).join(' and ')).join(', or ')}`);
  for (const [k, need] of Object.entries(S.dependentRequired || {})) if (kind === 'object' && k in v) for (const q of need) if (!(q in v)) say(`"${k}" needs "${q}" beside it`);
  for (const q of S.allOf || []) if (q.if && !against({ required: Object.keys(q.if.properties), ...q.if }, v, root, at).length) out.push(...against(q.then, v, root, at));
  if (S['x-by-layer']) { const l = v?.properties?.layer, q = S['x-by-layer'][l]; if (q) out.push(...against({ $ref: q }, v, root, at)); else say(`properties.layer must be one of ${Object.keys(S['x-by-layer']).join(', ')}, not ${JSON.stringify(l)}`); }
  return out;
}
