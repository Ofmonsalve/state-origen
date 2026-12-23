# v118: contabilidad, liquidaciones y avisos con la mano de obra familiar y la administración del propietario
# Cuenta nueva para la administración del propietario y director (costo de producción, se reparte por lotes)
rep("['7395', 'Otros costos de producción', 'Q'],", "['7395', 'Otros costos de producción', 'Q'], ['7335', 'Administración de la finca (propietario y director)', 'Q'],")
# Cada mes: valor de la administración del propietario contra su capital, sin salida de caja
rep("  // Activos: alta (si no vienen de un movimiento) y depreciación mensual",
    "  // v118: administración del propietario y director (valor mensual opcional, sin salida de caja)\n"
    "  try { trabajadores.forEach(t => { const P = t.propietario118; if (!P || !P.director || !n0(P.valorMes)) return; const desde = P.desde || hoyS.slice(0, 7); meses.forEach(m => { if (m < desde) return; const fm = finDeMes(m); if (fm > hoyS && m !== hoyS.slice(0, 7)) return; const f = fm > hoyS ? hoyS : fm;\n"
    "    asiento(f, 'Administración', 'Administración de la finca · ' + t.nombre + ' (propietario y director) · ' + mesCorto(m), [['7335', n0(P.valorMes), 0], ['3105', 0, n0(P.valorMes)]], { tercero: t.id, ref: 'adm118-' + t.id + '-' + m }); }); }); } catch (e) {}\n"
    "  // Activos: alta (si no vienen de un movimiento) y depreciación mensual")
# El pago de la mano de obra familiar no sale de caja
rep("const medio = (silencioso ? null : g('lq-medio')) || 'Caja';", "const medio = esFam118(tid) ? MEDIO_FAM118 : ((silencioso ? null : g('lq-medio')) || 'Caja');")
rep("medio = (!silencioso && g('lq109-medio')) || 'Caja';", "medio = esFam118(tid) ? MEDIO_FAM118 : ((!silencioso && g('lq109-medio')) || 'Caja');")
rep("pago.codigo = codigoLiquidacion(pago); pagos.push(pago);", "if (esFam118(tid)) pago.familiar = true; pago.codigo = codigoLiquidacion(pago); pagos.push(pago);")
rep("pago.codigo = codigoLiquidacion(pago).replace(", "if (esFam118(tid)) pago.familiar = true; pago.codigo = codigoLiquidacion(pago).replace(")
rep("R.texto('NETO A PAGAR', R.x0 + 5, R.y + 7)", "R.texto(typeof pago !== 'undefined' && pago && pago.familiar ? 'MANO DE OBRA FAMILIAR · SIN PAGO EN EFECTIVO' : 'NETO A PAGAR', R.x0 + 5, R.y + 7)", 3)
# Liquidaciones de Personal (v109): el neto por pagar es solo efectivo; la persona de la familia se registra
rep("<div class=\"lq109-neto\"><span>Neto por pagar</span><b>${fmtCorto(L.filter(x => x.bruto > 0).reduce((s, x) => s + Math.max(0, x.neto), 0))}</b>",
    "<div class=\"lq109-neto\"><span>Neto por pagar</span><b>${fmtCorto(L.filter(x => x.bruto > 0 && !x.fam118).reduce((s, x) => s + Math.max(0, x.neto), 0))}</b>")
rep("onclick=\"detalle109('${x.tid}')\">${x.bruto ? 'Liquidar' : 'Ver'}</button>", "onclick=\"detalle109('${x.tid}')\">${x.bruto ? (x.fam118 ? 'Registrar' : 'Liquidar') : 'Ver'}</button>")
rep("<td><b>${esc(t.nombre || '—')}</b><br><span class=\"mono lq109-cod\">${esc(codPersona(t))}</span></td>",
    "<td><b>${esc(t.nombre || '—')}</b><br><span class=\"mono lq109-cod\">${esc(codPersona(t))}</span>${x.fam118 ? '<br><span class=\"pill fam118\">Familiar · sin efectivo</span>' : ''}</td>")
# Liquidación semanal de Cosecha (v22)
rep("kpi19('Neto por pagar', fmtCorto(L.filter(x => x.pend.length).reduce(", "kpi19('Neto por pagar', fmtCorto(L.filter(x => x.pend.length && !x.fam118).reduce(")
rep("kpi19('Pagado en la semana', fmtCorto(T('pagado'))", "kpi19('Pagado en la semana', fmtCorto(L.filter(x => !x.fam118).reduce((s, x) => s + n0(x.pagado), 0))")
rep("onclick=\"abrirLiquidar22('${x.tid}','${C}')\">Liquidar</button>", "onclick=\"abrirLiquidar22('${x.tid}','${C}')\">${x.fam118 ? 'Registrar' : 'Liquidar'}</button>")
rep("<td>${pagado ? '<span class=\"pill cerrada\">Pagado</span>'", "<td>${x.fam118 ? '<span class=\"pill fam118\">Familiar · sin efectivo</span><br>' : ''}${pagado ? '<span class=\"pill cerrada\">' + (x.fam118 ? 'Registrado' : 'Pagado') + '</span>'")
rep("host.innerHTML = `<div class=\"cs-bar\"><div class=\"chip-row\" style=\"margin:0\"><label class=\"f\" style=\"flex-direction:row;align-items:center;gap:8px;margin:0\">Semana que cierra el",
    "host.innerHTML = `<div class=\"lq118-link\"><span>¿Por pase, por cosecha principal o mitaca, o definitiva? Ahí también entran las demás labores.</span><button class=\"btn ghost small\" onclick=\"ir('personal');setTimeout(()=>showPer('liquidaciones'),60)\">Abrir todas las liquidaciones</button></div><div class=\"cs-bar\"><div class=\"chip-row\" style=\"margin:0\"><label class=\"f\" style=\"flex-direction:row;align-items:center;gap:8px;margin:0\">Semana que cierra el")
# Avisos: sin comprobante por WhatsApp para la mano de obra familiar; el indicador de pagos atrasados no la cuenta
rep("pagos.filter(p => !p.anulado && p.fecha && p.fecha >= sumarDias(hoy, -14) && persona32(p.trabajadorId))", "pagos.filter(p => !p.anulado && !p.familiar && p.fecha && p.fecha >= sumarDias(hoy, -14) && persona32(p.trabajadorId))")
rep("const kgPag = regA.filter(r => modalidadDe(r) !== 'nomina');", "const kgPag = regA.filter(r => modalidadDe(r) !== 'nomina' && !(typeof esFam118 === 'function' && esFam118(r.trabajadorId)));")
# Avisos por WhatsApp: el reporte del día y la tarjeta automática no van a la mano de obra familiar (es la misma familia)
rep("[...new Set(registros.filter(r => r.fecha === f).map(r => r.trabajadorId))].forEach(id => { const x = persona32(id); if (x) { const R = resumenDia32(id, f);",
    "[...new Set(registros.filter(r => r.fecha === f).map(r => r.trabajadorId))].filter(id => !esFam118(id)).forEach(id => { const x = persona32(id); if (x) { const R = resumenDia32(id, f);")
rep("const ids = [...new Set(nuevos.filter(x => x.fecha === f).map(x => x.trabajadorId))];",
    "const ids = [...new Set(nuevos.filter(x => x.fecha === f).map(x => x.trabajadorId))].filter(id => !(typeof esFam118 === 'function' && esFam118(id))); if (!ids.length) return r;")
