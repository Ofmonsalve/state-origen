#!/usr/bin/env python3
# Ensambla state-origen-v153.html: la v152 Mirador con los menús de la barra de abajo al nivel de Hoy (pedido de Omar, 30 dic):
# cada menú abre con su panel de instrumentos y cada destino trae su cifra y una gráfica pequeña con los datos de la finca.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge152.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v152.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v152', 'mirador152.css'), P('v152', 'mirador152.css') + '\n' + P('v153', 'menus153.css'))
rep(P('v152', 'mirador152.js'), P('v152', 'mirador152.js') + '\n' + P('v153', 'menus153.js'))
rep("APP_VERSION = '152';", "APP_VERSION = '153';")
open(os.path.join(B, 'state-origen-v153.html'), 'w', encoding='utf-8').write(s)
print('v153 ok', len(s))
