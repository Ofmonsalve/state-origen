// Agente auditor: revisa que los registros de cosecha estén completos y sean creíbles antes de que otros agentes los usen.
export const agente = { clave: 'auditor', nombre: 'Auditor de datos' };

export function revisar(app, hoy) {
  const d = JSON.parse(app.ev(`JSON.stringify({
    registros: registros.map(r => ({ id: r.id, fecha: r.fecha, kg: r.kg, trabajadorId: r.trabajadorId, loteId: r.loteId })),
    trabajadores: trabajadores.map(t => t.id), lotes: lotes.map(l => ({ id: l.id, nombre: l.nombre || l.codigo || l.id, hectareas: l.hectareas, variedadId: l.variedadId }))
  })`));
  const hoyTxt = hoy.toISOString().slice(0, 10);
  const T = new Set(d.trabajadores), L = new Set(d.lotes.map(l => l.id));
  const kgs = d.registros.map(r => Number(r.kg)).filter(k => k > 0).sort((a, b) => a - b);
  const p95 = kgs.length ? kgs[Math.floor(kgs.length * 0.95)] : 0;
  const vistos = new Map(); d.registros.forEach(r => vistos.set(r.id, (vistos.get(r.id) || 0) + 1));
  const reglas = [
    ['kg', 'Pesadas sin kilos o con kilos negativos', r => !(Number(r.kg) > 0)],
    ['atipico', `Pesadas por encima de tres veces lo habitual (más de ${Math.round(3 * p95)} kg)`, r => p95 && Number(r.kg) > 3 * p95],
    ['futuro', 'Pesadas con fecha posterior a hoy', r => r.fecha && r.fecha > hoyTxt],
    ['sinfecha', 'Pesadas sin fecha', r => !r.fecha],
    ['trabajador', 'Pesadas de un recolector que no está en Personal', r => r.trabajadorId && !T.has(r.trabajadorId)],
    ['lote', 'Pesadas de un lote que no existe', r => r.loteId && !L.has(r.loteId)],
    ['duplicado', 'Pesadas con el mismo identificador repetido', r => vistos.get(r.id) > 1],
  ];
  const propuestas = [];
  for (const [clave, titulo, falla] of reglas) {
    const malos = d.registros.filter(falla); if (!malos.length) continue;
    const meses = [...new Set(malos.map(r => String(r.fecha || 'sin-fecha').slice(0, 7)))];
    propuestas.push({ clave: 'registros:' + clave, nivel: 'ambar', titulo: `Revisar ${malos.length} pesada(s)`, motivo: titulo + '.',
      fuentes: meses.map(m => ({ ruta: 'registros/' + m, ids: [...new Set(malos.filter(r => String(r.fecha || 'sin-fecha').startsWith(m)).map(r => r.id))].slice(0, 50) })),
      accion: { vista: 'registros' } });
  }
  const faltantes = d.lotes.filter(l => !(Number(l.hectareas) > 0)).map(l => ({ dato: `Hectáreas del ${l.nombre}`, quien: 'Propietario, en Lotes' }));
  return { propuestas, faltantes, resumen: propuestas.length ? `${propuestas.length} tipo(s) de problema en ${d.registros.length} pesadas.` : `${d.registros.length} pesadas revisadas, sin problemas.` };
}
