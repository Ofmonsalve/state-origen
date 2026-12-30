#!/usr/bin/env python3
# Ensambla state-origen-v155.html: la v154 con el análisis de zoqueo común, zoqueo a media altura y renovación total
# por lote o por una parte del lote, con variedades, diseño del cultivo, modelo financiero y riesgo (pedido de Omar, 30 dic).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge154.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v154.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v154', 'ajustes154.css'), P('v154', 'ajustes154.css') + '\n' + P('v155', 'renov155.css'))
rep(P('v154', 'lotes154.js'), P('v154', 'lotes154.js') + '\n' + P('v155', 'renov155.js') + '\n' + P('v155', 'editar155.js') + '\n' + P('v155', 'codigos155.js') + '\n' + P('v155', 'escritorio155.js'))
# las muestras tomadas desde el mapa y desde el recorrido por surcos guardan su punto GPS
rep("muestreos.push({ id:uid('mu'), campanaId, loteId:mapaSt.loteId,", "muestreos.push({ id:uid('mu'), gps:(typeof gpsActual155==='function'?gpsActual155():null), campanaId, loteId:mapaSt.loteId,")
rep("muestreos.push({ id: uid('mu'), campanaId: r.id, loteId: r.loteId, tipo: r.variable,", "muestreos.push({ id: uid('mu'), gps: (x.g && x.g[i]) || null, campanaId: r.id, loteId: r.loteId, tipo: r.variable,")
rep('<b>⌖</b>Medir o corregir un lote</button>', '<b>⌖</b>Medir un lote con el GPS</button>')
rep("APP_VERSION = '154';", "APP_VERSION = '155';")
open(os.path.join(B, 'state-origen-v155.html'), 'w', encoding='utf-8').write(s)
print('v155 ok', len(s))
