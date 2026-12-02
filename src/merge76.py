#!/usr/bin/env python3
# Ensambla state-origen-v76.html: v75 + parts/v76 (pantallas)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge75.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v75.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v76', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes76.py'))
rep("</style>", P('v76.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('pantallas76.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v76.html'), 'w', encoding='utf-8').write(s)
print('v76 ok', len(s))
