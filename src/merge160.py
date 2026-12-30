#!/usr/bin/env python3
# v160: Procesamiento y trazabilidad rehechos (pedido de Omar, 30 dic). Se aplica sobre la app completa ya armada
# (v155 + mapa 3D + clima + v159 de labores y cosecha): agrega proceso160.css junto al CSS de la v155 y proceso160.js
# después de las partes de la v159. No cambia ningún registro guardado: usa los mismos campos del bache.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v155', 'renov155.css'), P('v155', 'renov155.css') + '\n' + P('v160', 'proceso160.css'))
rep(P('v159', 'kilo159.js'), P('v159', 'kilo159.js') + '\n' + P('v160', 'proceso160.js'))
rep("APP_VERSION = '159';", "APP_VERSION = '160';")
open(p, 'w', encoding='utf-8').write(s)
print('v160 ok', len(s))
