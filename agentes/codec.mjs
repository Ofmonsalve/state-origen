// Firestore no acepta listas dentro de listas (por ejemplo los puntos [[x, y], ...] de la forma de un lote).
// La app v107 guarda cada lista interna envuelta como { __lista: [...] } y la desenvuelve al leer.
// Los datos guardados antes, sin listas internas, se leen igual que siempre.
// Objeto simple de cualquier origen (no Timestamp, FieldValue ni otras clases de Firestore)
function plano(v) { if (!v || typeof v !== 'object') return false; const p = Object.getPrototypeOf(v); return p === null || Object.getPrototypeOf(p) === null; }
export function codificar(v) {
  if (Array.isArray(v)) return v.map(x => (Array.isArray(x) ? { __lista: codificar(x) } : codificar(x)));
  if (plano(v)) {
    const o = {}; for (const k of Object.keys(v)) o[k] = codificar(v[k]); return o;
  }
  return v;
}
export function decodificar(v) {
  if (Array.isArray(v)) return v.map(decodificar);
  if (plano(v)) {
    const k = Object.keys(v);
    if (k.length === 1 && k[0] === '__lista' && Array.isArray(v.__lista)) return decodificar(v.__lista);
    const o = {}; for (const c of k) o[c] = decodificar(v[c]); return o;
  }
  return v;
}
