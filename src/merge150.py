#!/usr/bin/env python3
# Ensambla state-origen-v150.html: la v149 con el panel de mando también en Finca y lotes, Beneficio, Seguimiento,
# Plan agronómico, Suelo, Diseño y Tablero, y el mismo acabado en fichas y ventanas (pedido de Omar, 29 dic).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge149.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v149.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v149', 'puente149.js'), P('v149', 'puente149.js') + '\n' + P('v150', 'puente150.js'))
rep(P('v149', 'mando149.css'), P('v149', 'mando149.css') + '\n' + P('v150', 'puente150.css'))
rep("APP_VERSION = '149';", "APP_VERSION = '150';")
open(os.path.join(B, 'state-origen-v150.html'), 'w', encoding='utf-8').write(s)
print('v150 ok', len(s))
