#!/usr/bin/env python3
# Ensambla state-origen-v60.html: v59 (Noche) + parts/v60 (cinta, pulso de la cosecha, ficha de la finca, iniciales)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge59.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v59.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v60', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes60.py'))
rep("</style>", P('v60.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('detalle60.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v60.html'), 'w', encoding='utf-8').write(s)
print('v60 ok', len(s))
