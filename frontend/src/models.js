// Identidad visual de cada miembro del consejo: nombre corto y color estable.
// El color se deriva del identificador, así que un modelo nuevo se pinta solo.

const PALETA = [
  { nombre: 'indigo', fuerte: '#4f46e5', suave: '#eef2ff', borde: '#c7d2fe' },
  { nombre: 'ambar',  fuerte: '#b45309', suave: '#fffbeb', borde: '#fde68a' },
  { nombre: 'teal',   fuerte: '#0f766e', suave: '#f0fdfa', borde: '#99f6e4' },
  { nombre: 'rosa',   fuerte: '#be185d', suave: '#fdf2f8', borde: '#fbcfe8' },
  { nombre: 'violeta',fuerte: '#7c3aed', suave: '#f5f3ff', borde: '#ddd6fe' },
  { nombre: 'verde',  fuerte: '#15803d', suave: '#f0fdf4', borde: '#bbf7d0' },
];

/** "cli/opus:high" -> "opus · high" · "anthropic/claude-opus-5" -> "claude-opus-5" */
export function nombreCorto(id = '') {
  if (id.startsWith('cli/')) {
    const [modelo, esfuerzo] = id.slice(4).split(':');
    return esfuerzo ? `${modelo} · ${esfuerzo}` : modelo;
  }
  return id.split('/')[1] || id;
}

/** Proveedor legible, para la etiqueta pequeña. */
export function proveedor(id = '') {
  if (id.startsWith('cli/')) return 'Claude Code · local';
  const p = id.split('/')[0];
  return { openai: 'OpenAI', google: 'Google', anthropic: 'Anthropic', 'x-ai': 'xAI' }[p] || p;
}

/** Color estable a partir del identificador. */
export function colorDe(id = '') {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETA[h % PALETA.length];
}

/** Variables CSS listas para aplicar en el style de un elemento. */
export function estiloDe(id = '') {
  const c = colorDe(id);
  return { '--m-fuerte': c.fuerte, '--m-suave': c.suave, '--m-borde': c.borde };
}
