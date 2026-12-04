#!/usr/bin/env python3
# Ensambla state-origen-v97.html: v96 + parts/v97 (cadena completa y cifras conciliadas)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge96.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v96.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v97', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes97.py'))
rep("</style>", P('v97.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('cadena97.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v97.html'), 'w', encoding='utf-8').write(s)
print('v97 ok', len(s))
