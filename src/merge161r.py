#!/usr/bin/env python3
# v161 · Folio de origen (pedido de Omar, 30 dic): sistema editorial nuevo para todos los informes y documentos PDF.
# Se aplica sobre la app ya armada (después de merge160). Agrega la tipografía Instrument Serif para los PDF, el motor
# informes161.js al final de las partes y conecta las tablas al dibujo nuevo. No cambia ningún dato guardado.
import os, sys, json
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
serif = json.load(open(os.path.join(B, 'parts', 'v161r', 'serif161.json')))
# las tablas de todos los informes pasan por el dibujo nuevo (los envoltorios de conteo y lectura siguen igual)
rep("P.tabla = function (o) { o = Object.assign({}, o); let cols = o.cols.slice();",
    "P.tabla = function (o) { if (this.tabla161) return this.tabla161(o); o = Object.assign({}, o); let cols = o.cols.slice();")
# los códigos de lote y finca (TES - L01 - CAS) se dejan como están, sin pasarlos a minúsculas
rep("function suav(s) { if (typeof s !== 'string' || s.length < 4 || MIN.test(s) || !/[A-ZÁÉÍÓÚÑÜ]{3}/.test(s)) return s;",
    "function suav(s) { if (typeof s !== 'string' || s.length < 4 || MIN.test(s) || !/[A-ZÁÉÍÓÚÑÜ]{3}/.test(s) || /\\b[A-Z]{1,4}\\d{1,4}\\b/.test(s)) return s;")
ancla = P('v160', 'proceso160.js')
rep(ancla, ancla + '\n/* Instrument Serif (SIL Open Font License) para los títulos de los informes PDF */\nconst SERIF161 = ' + json.dumps(serif) + ';\n' + P('v161r', 'informes161.js') + '\n' + P('v161r', 'alavista161.js'))
rep("APP_VERSION = '160';", "APP_VERSION = '161';")
open(p, 'w', encoding='utf-8').write(s)
print('v161 informes ok', len(s))

# ---------- Contenido: la conclusión de cada informe principal (aparece en la lectura ejecutiva) y la metodología ----------
s = open(p, encoding='utf-8').read()
def antes(ancla, codigo, cnt=1):
    global s
    assert s.count(ancla) == cnt, (ancla[:90], s.count(ancla)); s = s.replace(ancla, codigo + '\n  ' + ancla)
antes("R.guardar(nombreArchivo('informe-ejecutivo-' + (R.finca.nombre || 'finca')));",
  "try { const mg = m.costoCarga && ref.v ? ref.v - m.costoCarga : null; R.veredicto((m.resultadoEco >= 0 ? 'El periodo deja un resultado de gestión positivo de ' : 'El periodo cierra con un resultado de gestión negativo de ') + pdfPesos(Math.abs(m.resultadoEco)) + (m.cargas ? ' sobre ' + num(redondear(m.cargas, 1)) + ' cargas de pergamino seco.' : '.'), (m.costoCarga && ref.v ? 'Cada carga costó ' + pdfPesos(m.costoCarga) + ' frente a ' + pdfPesos(ref.v) + ' de referencia: ' + (mg >= 0 ? 'quedan ' + pdfPesos(mg) + ' por carga. ' : 'se produce por encima del precio. ') : '') + (MT.metaKgH && m.kgh ? 'La cuadrilla rindió ' + num(redondear(m.kgh, 1)) + ' kg por hora frente a una meta de ' + num(MT.metaKgH) + '.' : ''), m.resultadoEco >= 0 ? 'ok' : 'mal'); } catch (e) {}")
antes("R.guardar(nombreArchivo('informe-cosecha'));",
  "try { const kgh = horas ? kg / horas : 0; R.veredicto('Se recolectaron ' + pdfKg(kg) + ' de cereza en ' + num(dias.size) + ' días con ' + num(recs.size) + ' recolectores' + (pe ? ', que dieron ' + pdfKg(pe, 1) + ' de pergamino seco.' : '.'), (kg ? 'Recoger cada kilo costó ' + pdfPesos(pago / kg) + '. ' : '') + (MT.metaKgH && kgh ? 'La productividad fue de ' + num(redondear(kgh, 1)) + ' kg por hora, ' + (kgh >= MT.metaKgH ? 'en la meta o por encima.' : num(Math.round((1 - kgh / MT.metaKgH) * 100)) + ' % por debajo de la meta de ' + num(MT.metaKgH) + '.') : '') + (pe && ce ? ' El factor de conversión fue ' + num(redondear(ce / pe, 2)) + '.' : ''), MT.metaKgH && kgh && kgh < MT.metaKgH * 0.8 ? 'alerta' : 'ok');\n"
  "    R.metodo([{ t: 'Cereza y jornadas', d: 'Suma las pesadas registradas en el periodo; una jornada es una persona trabajando un día, aunque haya pesado varias veces.' }, { t: 'Productividad', d: 'Kilos de cereza divididos entre las horas trabajadas, descontando las pausas registradas.' }, { t: 'Costo de recolección', d: 'Kilos por la tarifa vigente el día de cada pesada, más la alimentación cuando el acuerdo la reconoce.' }, { t: 'Factor de conversión', d: 'Kilos de cereza que entraron al beneficio divididos entre los kilos de pergamino seco que salieron.' }], { titulo: 'Cómo se calculó', fuentes: 'Pesadas, pausas, tarifas, beneficios y partidas registrados en State Origen.' }); } catch (e) {}")
antes("R.guardar(nombreArchivo('productividad-recolectores'));",
  "try { if (D.length) { const ord = D.slice().sort((a, b) => b.kh - a.kh); const sobre = D.filter(x => x.kh >= MT.metaKgH).length; const ul = ord[ord.length - 1]; R.veredicto(ord[0].t.nombre + ' lidera con ' + num(redondear(ord[0].kh, 1)) + ' kg por hora; ' + num(sobre) + ' de ' + num(D.length) + ' recolectores alcanzan la meta de ' + num(MT.metaKgH) + ' kg/h.', 'El menor rendimiento fue el de ' + ul.t.nombre + ' (' + num(redondear(ul.kh, 1)) + ' kg/h). La constancia mide cuánto cambia el rendimiento de un día a otro: por debajo de 15 % la persona es estable.', sobre >= D.length / 2 ? 'ok' : 'alerta'); } } catch (e) {}")
antes("R.guardar('trazabilidad-' + trazaCodigo(v).toLowerCase() + '.pdf');",
  "try { const L0 = t.lotes.map(li => li.l.nombre).join(', '); const alt = t.lotes.filter(li => li.g).map(li => Math.round(li.g.zmin)); R.veredicto(pdfKg(v.kg, 1) + ' de pergamino de ' + (R.finca.nombre || 'la finca') + ' con origen verificado en ' + (t.lotes.length === 1 ? 'el lote ' : 'los lotes ') + L0 + '.', 'Cada kilo se sigue desde ' + num(lista.length) + (lista.length === 1 ? ' beneficio' : ' beneficios') + ' hasta la venta a ' + terceroNombre(v.terceroId, v.comprador).replace(' (ejemplo)', '') + (alt.length ? ', con café cultivado desde ' + num(Math.min(...alt)) + ' msnm' : '') + '. El código ' + trazaCodigo(v) + ' identifica este café en todos los registros.', 'ok'); } catch (e) {}")
antes("R.guardar(nombreArchivo('estados-financieros-' + an));",
  "try { const crec = ep && ep.ingresos ? (er.ingresos / ep.ingresos - 1) * 100 : null; R.veredicto((er.antes >= 0 ? 'La finca cierra con un resultado antes de impuestos de ' : 'La finca cierra con una pérdida antes de impuestos de ') + pdfPesos(Math.abs(er.antes)) + ' sobre ' + pdfPesos(er.ingresos) + ' de ingresos.', (I.margenBruto != null ? 'El margen bruto es ' + pdfPct(I.margenBruto) + ' y el EBITDA ' + pdfPesos(I.ebitda) + '. ' : '') + (crec != null && isFinite(crec) ? 'Los ingresos ' + (crec >= 0 ? 'crecen ' : 'caen ') + num(Math.abs(Math.round(crec))) + ' % frente a ' + (an - 1) + '.' : ''), er.antes >= 0 ? 'ok' : 'mal'); } catch (e) {}")
antes("R.guardar(nombreArchivo('ventas-' + an));",
  "try { if (vs.length && kg) R.veredicto('Se vendieron ' + num(redondear(kg / CARGA, 2)) + ' cargas de pergamino por ' + pdfPesos(neto) + ' netos, a ' + pdfPesos(bruto / kg * CARGA) + ' por carga en promedio.', (sal > 0 ? 'Quedan ' + pdfPesos(sal) + ' por cobrar. ' : 'Todas las ventas están cobradas. ') + num(vs.length) + (vs.length === 1 ? ' venta' : ' ventas') + ' en el año.', sal > 0 ? 'alerta' : 'ok'); } catch (e) {}")
antes("R.guardar(nombreArchivo('costo-produccion-' + an)); }",
  "try { const pr = precioRefCarga(); R.veredicto('Producir cada carga cuesta ' + pdfPesos(cc) + (pr && pr.v ? ', frente a un precio de referencia de ' + pdfPesos(pr.v) + ': ' + (pr.v >= cc ? 'quedan ' + pdfPesos(pr.v - cc) + ' por carga.' : 'el precio no cubre el costo.') : '.'), 'El costo del año suma ' + pdfPesos(tot) + ', repartido en ' + num(redondear(cargas, 1)) + ' cargas ' + (act ? 'esperadas' : 'producidas') + ' y ' + num(redondear(ha, 2)) + ' ha (' + pdfPesos(tot / ha) + ' por hectárea).', pr && pr.v && pr.v < cc ? 'mal' : 'ok');\n"
  "    R.metodo([{ t: 'Costo del año', d: 'Suma la recolección, las labores, los insumos, la nómina fija y la depreciación del año, asignados a cada lote.' }, { t: 'Cargas', d: 'Con la cosecha en curso usa la producción esperada del año completo; con el año cerrado, la producción real. Una carga son 125 kg de pergamino seco.' }, { t: 'Costo por carga', d: 'Costo del año dividido entre las cargas, para que la recolección que falta no infle las cargas ya producidas.' }, { t: 'Inventario', d: 'El pergamino en bodega se valora a costo promedio ponderado.' }], { titulo: 'Cómo se calculó', fuentes: 'Cosecha, labores, insumos, nómina, activos y ventas registrados en State Origen; precio de referencia FNC registrado en la app.' }); } catch (e) {}")
antes("R.guardar(nombreArchivo('clima-' + an));",
  "try { const nA = norm.length ? norm.reduce((a, v, i) => a + (llM[i] != null ? n0(v) : 0), 0) : 0; R.veredicto('En ' + an + ' llovieron ' + num(Math.round(lluvia)) + ' mm' + (nA ? ', ' + (lluvia >= nA ? num(Math.round((lluvia / nA - 1) * 100)) + ' % por encima' : num(Math.round((1 - lluvia / nA) * 100)) + ' % por debajo') + ' de la normal de los mismos meses (' + num(Math.round(nA)) + ' mm).' : '.'), 'La temperatura media fue de ' + num(redondear(tmed, 1)) + ' °C. Hoy el suelo guarda ' + num(Math.round(res.humedad || 0)) + ' % de su agua disponible' + ((res.humedad || 0) < 40 ? ', por debajo del 40 % en que el cafeto empieza a sufrir.' : '.'), (res.humedad || 0) < 40 ? 'alerta' : 'ok'); } catch (e) {}")
antes("I.guardar(('renovacion-' + st.nombre + '-' + R.fecha + '.pdf').replace(/[^\\w.-]+/g, '-')); }",
  "try { I.veredicto(b.t + ' deja el mayor valor esperado en ' + st.nombre + ': ' + m(b.R.media) + ' a ' + RZ155.H + ' años, con ' + m(b.M.inv0) + ' de inversión inicial.', (R.por || []).slice(0, 2).join(' '), 'ok'); } catch (e) {}")
antes("I.guardar('guia-codigos-' + s + '.pdf'); }",
  "try { I.veredicto('Todos los códigos empiezan por ' + s + ', dicen qué son con una o dos letras, llevan la cosecha o el año y terminan en un dígito que detecta errores de copia.', 'Con esta guía, cualquier persona de la finca puede leer un código y saber de qué lote, cosecha, bache o venta se trata.', 'oro'); } catch (e) {}")
open(p, 'w', encoding='utf-8').write(s)
print('v161 contenido ok')
