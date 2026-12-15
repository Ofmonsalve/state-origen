// Agente de personal y pagos: avisa de quién tiene pesadas sin liquidar hace más de una semana.
// Usa los cálculos de la propia app (pendientesPago, pagoRegistro), así que el valor es el mismo que se ve en Liquidación.
export const agente = { clave: 'personal', nombre: 'Personal y pagos' };

export function revisar(app, hoy) {
  const datos = JSON.parse(app.ev(`JSON.stringify(trabajadores.map(t => {
    const pend = pendientesPago(t.id);
    return { id: t.id, nombre: t.nombre || t.id, pend: pend.map(r => ({ id: r.id, fecha: r.fecha, kg: Number(r.kg) || 0, valor: pagoRegistro(r) })) };
  }).filter(t => t.pend.length))`));
  const limite = new Date(hoy.getTime() - 7 * 864e5).toISOString().slice(0, 10);
  const propuestas = [], faltantes = [];
  for (const t of datos) {
    const viejo = t.pend[0].fecha; if (viejo > limite) continue;
    const kg = t.pend.reduce((s, r) => s + r.kg, 0), valor = t.pend.reduce((s, r) => s + (r.valor || 0), 0);
    const sinValor = t.pend.filter(r => !r.valor).length;
    if (sinValor) faltantes.push({ dato: `Tarifa de ${t.nombre} para ${sinValor} pesada(s)`, quien: 'Propietario, en Personal' });
    const meses = [...new Set(t.pend.map(r => String(r.fecha).slice(0, 7)))];
    propuestas.push({
      clave: 'liquidar:' + t.id, nivel: 'rojo',
      titulo: `Liquidar a ${t.nombre}`,
      motivo: `${t.pend.length} pesada(s) sin pagar desde el ${viejo}: ${kg.toLocaleString('es-CO', { maximumFractionDigits: 1 })} kg` +
        (valor ? `, $${Math.round(valor).toLocaleString('es-CO')} según sus tarifas` : '') + (sinValor ? `. Falta la tarifa de ${sinValor} pesada(s).` : '.'),
      fuentes: meses.map(m => ({ ruta: 'registros/' + m, ids: t.pend.filter(r => String(r.fecha).startsWith(m)).map(r => r.id) })),
      accion: { vista: 'liquidacion', trabajadorId: t.id },
    });
  }
  return { propuestas, faltantes, resumen: propuestas.length ? `${propuestas.length} persona(s) con pesadas sin liquidar hace más de 7 días.` : 'Nadie con pesadas atrasadas de pago.' };
}
