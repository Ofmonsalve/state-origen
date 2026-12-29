#!/usr/bin/env python3
# Ensambla state-origen-v147.html: la v146 con Finca en vivo rediseñada como tablero de mando (tarjetas translúcidas
# alrededor de la vista aérea, como la referencia que compartió Omar) y tarjetas con datos que su finca sí tiene.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge146.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v146.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v146', 'vivo146.js'), P('v147', 'vivo147.js') + '\n' + P('v147', 'inversion147.js'))
rep(P('v146', 'vivo146.css'), P('v147', 'vivo147.css'))
rep("APP_VERSION = '146';", "APP_VERSION = '147';")
open(os.path.join(B, 'state-origen-v147.html'), 'w', encoding='utf-8').write(s)
print('v147 ok', len(s))
