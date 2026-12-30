#!/usr/bin/env python3
# v159 (pedido de Omar, 30 dic): planilla de labores al nivel de la de cosecha, con lote, cuadrilla, hora de entrada y salida
# y pausas marcadas; planilla de cosecha con varias personas de una vez, persona nueva y pausas con su hora; fechas y horas en
# una hoja propia que no deja datos a medias; lotes con dos variedades; ventas y pagos leídos por valor del kilo.
# Se aplica sobre la app completa ya armada (después de version158.py). No cambia ningún registro guardado.
import os, re, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v159', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
Y = 'body:not(#_):not(#__):not(#___):not(#____)'
css = re.sub(r'(^|[\s,(])Y(?=[\s{])', lambda m: m.group(1) + Y, P('campo159.src.css'), flags=re.M)
anc_css = open(os.path.join(B, 'parts', 'v155', 'renov155.css'), encoding='utf-8').read()
rep(anc_css, anc_css + '\n' + css)
anc_js = open(os.path.join(B, 'parts', 'v155', 'escritorio155.js'), encoding='utf-8').read()
rep(anc_js, anc_js + '\n' + '\n'.join(P(n) for n in ['fechas159.js', 'variedades159.js', 'labor159.js', 'cosecha159.js', 'kilo159.js']))
# el lote muestra sus dos variedades donde se ve la variedad
rep("esc(nombreVariedad(l.variedadId) || 'Sin variedad')", "esc((typeof variedadesTxt159 === 'function' ? variedadesTxt159(l) : nombreVariedad(l.variedadId)) || 'Sin variedad')")
rep("['Variedad', nombreVariedad(l.variedadId) || '—']", "['Variedad', (typeof variedadesTxt159 === 'function' ? variedadesTxt159(l) : nombreVariedad(l.variedadId)) || '—']", 2)
rep("' ha, variedad ' + nombreVariedad(l.variedadId)", "' ha, variedad ' + (typeof variedadesTxt159 === 'function' ? variedadesTxt159(l) : nombreVariedad(l.variedadId))")
# ventas: el precio se lee por kilo, con la carga al lado
rep("kpi19('Precio promedio', kg ? fmtCorto(bruto / kg * CARGA) : '—', 'por carga de ' + CARGA + ' kg' + (ref && kg ? ' · ref. ' + fmtCorto(ref) : ''), '', 'i-finanzas')",
    "kpi19('Valor del kilo', kg ? fmt(Math.round(bruto / kg)) : '—', kg ? fmtCorto(bruto / kg * CARGA) + ' la carga de ' + CARGA + ' kg' + (ref ? ' · ref. ' + fmtCorto(ref) : '') : 'sin ventas en el periodo', '', 'i-finanzas')")
# liquidación: la recolección dice kilos × valor del kilo
rep("<td class=\"num\">${x.recol ? fmt(x.recol) : '—'}</td>", "<td class=\"num\">${x.recol ? fmt(x.recol) : '—'}${x.recol && x.kg ? '<small class=\"lq-kg159\">' + num(redondear(x.kg, 1)) + ' kg × ' + fmt(Math.round(x.recol / x.kg)) + '</small>' : ''}</td>")
rep("APP_VERSION = '158';", "APP_VERSION = '159';")
open(p, 'w', encoding='utf-8').write(s)
print('v159 ok', len(s))
