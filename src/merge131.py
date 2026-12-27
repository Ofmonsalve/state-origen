#!/usr/bin/env python3
# Ensambla state-origen-v131.html: la v130 + parts/v131 (plantas reales, inventario e historial de cada planta, muestreo siempre aleatorio).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge130.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v130.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v131', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v131.css") + s[i:]
# Plantas reales en el mapa de la finca: cada planta sobre su surco
rep("ctx.lineWidth = 0.8; g.surcos.forEach(s => { trazarLinea(ctx, s.linea, V); ctx.stroke(); }); ctx.restore(); }",
    "ctx.lineWidth = 0.8; g.surcos.forEach(s => { trazarLinea(ctx, s.linea, V); ctx.stroke(); }); ctx.restore(); try { plantasFinca131(ctx, l, g, V, pal, opts); } catch (e) {} }")
# Muestreos siempre aleatorios
rep("codigos:puntosMuestreo(g, n, Math.floor(Math.random()*1e9))", "codigos:puntosMuestreo(g, n, (sem131 = Math.floor(Math.random()*1e9))), semilla:sem131, azar:1")
rep("La app elige plantas repartidas en todo el lote en un recorrido en zigzag, evitando los bordes, y las numera en el mapa en el orden de recorrido.",
    "La app sortea al azar las plantas, repartidas en todo el lote y lejos de los bordes, y las numera en el mapa en el orden de recorrido. El sorteo queda guardado con su semilla.")
rep("' · 1 de cada ' + r.cada + ' plantas'", "' · ' + (r.azar131 ? 'plantas al azar, en promedio 1 de cada ' : '1 de cada ') + r.cada + ' plantas'")
rep("en zigzag por todo el lote", "sorteadas al azar en todo el lote")
rep("'Recorra en zigzag y muestree las plantas indicadas.'", "'Vaya a las plantas que salieron en el sorteo al azar, en el orden numerado, y muestree solo esas.'")
rep('<option value="aleatorio">Aleatorio</option><option value="zigzag">Zigzag (recorrido en W)</option>', '<option value="aleatorio">Aleatorio, con semilla guardada</option>')
rep("La app sortea los puntos en zigzag dentro del lindero real", "La app sortea los puntos al azar dentro del lindero real")
rep("muestra55(r, i)", "muestra55(r, i, x)", 5)
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('plantas131.js') + "\n" + P('inventario131.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v131.html'), 'w', encoding='utf-8').write(s)
print('v131 ok', len(s))
