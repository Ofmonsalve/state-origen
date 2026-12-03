/* ================= v91 · Informes: por finca en foco, y sin hojas en blanco ================= */
/* Cada informe del catálogo se genera con los datos de la finca en foco (o de todas) */
REPORTES.forEach(r => { if (r.fn && !r.fn._f91) { const f = r.fn; r.fn = function () { return conFoco90(f, this, arguments); }; r.fn._f91 = true; } });
VIEWS90.reportes = 'Reportes';
(function () { const _b = banda90; banda90 = function () { _b.apply(this, arguments); try { if (vistaActual === 'reportes') { const s = document.querySelector('#view-reportes .fo90 > span'); if (s) s.insertAdjacentText('beforeend', ' · Los informes salen solo con los datos de esta finca.'); } } catch (e) {} }; })();
/* Comprobantes sin pagos en el periodo: en vez de una hoja casi vacía, lo que queda por pagar */
function pendientesPago91(hasta) { const cub = r => pagos.some(p => (p.registroIds && p.registroIds.length) ? p.registroIds.includes(r.id) : (p.trabajadorId === r.trabajadorId && r.fecha >= (p.periodoInicio || '0000') && r.fecha <= (p.periodoFin || '9999')));
  const M = new Map(); registros.filter(r => r.fecha <= hasta && !cub(r)).forEach(r => { const o = M.get(r.trabajadorId) || { id: r.trabajadorId, kg: 0, v: 0, dias: new Set(), desde: r.fecha, hasta: r.fecha }; o.kg += n0(r.kg); o.v += pagoRegistro(r); o.dias.add(r.fecha); if (r.fecha < o.desde) o.desde = r.fecha; if (r.fecha > o.hasta) o.hasta = r.fecha; M.set(r.trabajadorId, o); });
  return [...M.values()].sort((a, b) => b.v - a.v); }
function vacioComprobantes91(R, rg) { R.portada({ alto: 34 }); const P = pendientesPago91(rg.hasta); const ult = pagos.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
  R.nota('No hay pagos registrados entre el ' + fechaPDF(rg.desde) + ' y el ' + fechaPDF(rg.hasta) + '.' + (ult ? ' El último pago fue el ' + fechaPDF(ult.fecha) + '.' : '') + ' Los comprobantes salen al liquidar en Cosecha › Liquidación semanal.', 'info', 'Sin pagos en el periodo');
  if (P.length) { const tot = P.reduce((s, x) => s + x.v, 0);
    R.seccion(1, 'Lo que está pendiente por pagar', 'Recolección registrada que todavía no tiene comprobante, por persona.');
    R.kpis([{ t: 'Personas con saldo', v: num(P.length) }, { t: 'Kilos sin liquidar', v: num(Math.round(P.reduce((s, x) => s + x.kg, 0))) + ' kg' }, { t: 'Valor por pagar', v: pdfPesos(tot), tono: 'alerta' }], 3);
    R.tabla({ cols: [{ t: 'Recolector', w: 2.2 }, { t: 'Código', w: 0.8 }, { t: 'Desde', w: 1 }, { t: 'Hasta', w: 1 }, { t: 'Días', a: 'right', w: 0.6 }, { t: 'Kilos', a: 'right' }, { t: 'Por pagar', a: 'right', w: 1.2 }],
      filas: P.map(x => { const t = trabajadores.find(y => y.id === x.id); return [nombreTrabajador(x.id), t ? codPersona(t) : '—', fechaPDF(x.desde), fechaPDF(x.hasta), String(x.dias.size), num(redondear(x.kg, 1)), pdfPesos(x.v)]; }), total: ['Total', '', '', '', '', num(redondear(P.reduce((s, x) => s + x.kg, 0), 1)), pdfPesos(tot)], primeraFuerte: true });
  } else R.nota('Tampoco hay recolección pendiente por pagar: todo lo registrado ya tiene su comprobante.', 'ok'); }
