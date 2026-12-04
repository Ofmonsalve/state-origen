# v97 · Coherencia: una sola casa para cada cosa, la cadena del café completa y cifras que cuadran
rep("  taza:       { t:'De la finca a la taza', s:'Catación, trilla, tostión, empaque, inventario, pedidos por canal, cafetería y exportación, con costo real y trazabilidad hasta la planta' },",
    "  taza:       { t:'Pedidos y canales', s:'Venta de café tostado: pedidos por canal, cafetería, exportación y rentabilidad de cada canal' },")
rep("  panel:      { t:'Cosecha',        s:'Pesadas con código, pases, productividad, liquidación semanal, baches y lotes comerciales' },",
    "  panel:      { t:'Cosecha',        s:'Pesadas con código, pases, productividad y liquidación semanal de los recolectores' },")
rep("  poscosecha: { t:'Beneficio y calidad', s:'De la cereza al café verde: beneficio y secado, lotes comerciales, catación y trilla en un solo lugar' },",
    "  poscosecha: { t:'Beneficio y transformación', s:'La cadena del café en un solo lugar: de la cereza al pergamino, al verde, al tostado y a la bolsa empacada' },")
rep("  comercial:  { t:'Ventas y trazabilidad', s:'Partidas de café, ventas, compradores y trazabilidad de cada kilo vendido hasta la planta' },",
    "  comercial:  { t:'Venta de pergamino y verde', s:'Lotes comerciales, ventas a cooperativas, compradores y exportadores, cartera y trazabilidad de cada kilo' },")
rep("revise la sección Calidad de los datos antes de decidir.", "revise Análisis › Control y calidad del dato antes de decidir.")
rep("{ l:'Pergamino seco', v: num(redondear(m.cargas, 1)) + ' <small>cargas</small>'", "{ l:'Pergamino seco', v: num(redondear(m.cargas, 2)) + ' <small>cargas</small>'")
# Balance de masa: lo trillado en la finca no es venta
rep("['En lotes comerciales', enLC, 'var(--c2)'], ['Vendido', vend, 'var(--accent)'], ['Disponible en bodega', Math.max(0, cps - vend), 'var(--c4)']]; const fm = Math.max(1, kgReg);",
    "['En lotes comerciales', enLC, 'var(--c2)'], ['Vendido a compradores', vend - tri97, 'var(--accent)'], ['Trillado en la finca', tri97, 'var(--c5)'], ['Disponible en bodega', Math.max(0, cps - vend), 'var(--c4)']].filter(x => x[0] !== 'Trillado en la finca' || x[1] > 0.5); const fm = Math.max(1, kgReg);")
rep("const lcs = partidas.filter(p => (p.beneficioIds || []).some(id => bs.some(b => b.id === id))).sort((a, b) => b.fecha.localeCompare(a.fecha)); const hum = X.filter(o => o.x.hum.c === 'mal').length;",
    "const lcs = partidas.filter(p => (p.beneficioIds || []).some(id => bs.some(b => b.id === id))).sort((a, b) => b.fecha.localeCompare(a.fecha)); const hum = X.filter(o => o.x.hum.c === 'mal').length; const tri97 = Math.min(vend, TZ.trillas.filter(t => lcs.some(p => p.id === t.partidaId)).reduce((s, t) => s + n0(t.kgCPS), 0));")
rep("de la cereza recolectada al pergamino vendido</span>", "de la cereza recolectada al pergamino vendido o trillado</span>")
rep("${kpi19('Ventas ' + an, fmtCorto(neto), num(redondear(kg / CARGA, 1)) + ' cargas · ' + vAn.length + ' ventas', '', 'i-venta')}",
    "${kpi19('Ventas ' + an, fmtCorto(val.reduce((s, x) => s + x.neto + x.ret, 0)), num(redondear(kg / CARGA, 2)) + ' cargas · ' + vAn.length + ' ventas' + (val.some(x => x.ret) ? ' · retención ' + fmtCorto(val.reduce((s, x) => s + x.ret, 0)) : ''), '', 'i-venta')}")
