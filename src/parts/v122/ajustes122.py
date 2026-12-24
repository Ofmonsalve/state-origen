# v116 · Ajustes puntuales sobre la versión anterior: los lugares que armaban o leían el código de planta a mano
# 1 · El lector de QR reconoce también el código de trazabilidad (lleva guiones dentro: TESO-L01-S03-P037)
rep("cands.find(c => /^[A-Z0-9]+-S\\d+-P\\d+$/i.test(c))", "cands.find(c => /^[A-Z0-9-]+-S\\d+-P\\d+$/i.test(c))")
# 2 · El mapa de calor ubica el lote por su código vigente
rep("const l = lotes.find(x => x.fincaId === g.fincaId && codigoLote(x) === g.cod) || null;", "const l = lotes.find(x => x.fincaId === g.fincaId && (codTraza116(x) === g.cod || codigoLote(x) === g.cod)) || null;")
# 3 · Un recorrido nuevo sin trazo guarda el código vigente del lote
rep("cod: d ? d.cod : codigoLote(l)", "cod: d ? d.cod : codTraza116(l)")
# 4 · Cambiar el código de un lote ya no deja registros con el código viejo: se actualizan solos
rep("if (tipo === 'lote' && cambios.some(c => c.campo === 'codigo') && muestreos.some(m => m.loteId === id)) {", "if (false && tipo === 'lote' && cambios.some(c => c.campo === 'codigo') && muestreos.some(m => m.loteId === id)) {")
# 5 · Texto de la búsqueda de plantas
rep("Cada planta tiene un código único: lote, surco y posición dentro del surco", "Cada planta tiene un código de trazabilidad único: finca, lote, surco y posición dentro del surco")
