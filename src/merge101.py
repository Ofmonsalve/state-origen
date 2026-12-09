#!/usr/bin/env python3
# Ensambla state-origen-v101.html: v100 + parts/v101 (rápida y con aspecto propio)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge100.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v100.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v101', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes101.py'))
rep("</style>", P('v101.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('rapido101.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v101.html'), 'w', encoding='utf-8').write(s)
print('v101 ok', len(s))
