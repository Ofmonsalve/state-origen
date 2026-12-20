# v109: pestaña Liquidaciones en Personal y labores de personas por pagar en la contabilidad
rep('<button id="per-empleados" onclick="showPer(\'empleados\')">Registro rápido de empleados</button>',
    '<button id="per-empleados" onclick="showPer(\'empleados\')">Registro rápido de empleados</button>\n      <button id="per-liquidaciones" onclick="showPer(\'liquidaciones\')">Liquidaciones</button>')
rep('<div class="subview" id="perview-prestaciones"></div>', '<div class="subview" id="perview-prestaciones"></div><div class="subview" id="perview-liquidaciones"></div>')
rep("[[lb.insumo ? '7230' : '7210', n0(lb.costo), 0, lb.loteId], ['1105', 0, n0(lb.costo)]]",
    "[[lb.insumo ? '7230' : '7210', n0(lb.costo), 0, lb.loteId], [lb.trabajadorId ? '2505' : '1105', 0, n0(lb.costo)]]")
