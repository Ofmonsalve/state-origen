#!/usr/bin/env python3
# v159: Procesamiento y trazabilidad rehechos (pedido de Omar, 30 dic). Se aplica sobre la app completa ya armada
# (v155 + mapa 3D + clima + número 158): agrega proceso159.css junto al CSS de la v155 y proceso159.js después de sus partes.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v155', 'renov155.css'), P('v155', 'renov155.css') + '\n' + P('v159', 'proceso159.css'))
rep(P('v155', 'escritorio155.js'), P('v155', 'escritorio155.js') + '\n' + P('v159', 'proceso159.js'))
rep("APP_VERSION = '158';", "APP_VERSION = '159';")
open(p, 'w', encoding='utf-8').write(s)
print('v159 ok', len(s))
