#!/usr/bin/env python3
# Ensambla state-origen-v105.html: v104 + parts/v105 (mapa: imagen satelital, perfil del terreno, capas Kg/ha y Costo/ha)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge104.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v104.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v105', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes105.py'))
rep("</style>", P('v105.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('mapa105.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v105.html'), 'w', encoding='utf-8').write(s)
print('v105 ok', len(s))
