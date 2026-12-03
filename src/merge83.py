#!/usr/bin/env python3
# Ensambla state-origen-v83.html: v82 + parts/v83 (planta)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge82.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v82.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v83', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes83.py'))
rep("</style>", P('v83.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('planta83.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v83.html'), 'w', encoding='utf-8').write(s)
print('v83 ok', len(s))
