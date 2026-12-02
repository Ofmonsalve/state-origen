#!/usr/bin/env python3
# Ensambla state-origen-v63.html: v62 (Noche) + parts/v63 (identidad de los PDF)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge62.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v62.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v63', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes63.py'))
rep("</style>", P('v63.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('pdf63.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v63.html'), 'w', encoding='utf-8').write(s)
print('v63 ok', len(s))
