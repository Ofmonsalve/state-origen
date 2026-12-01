#!/usr/bin/env python3
# Ensambla state-origen-v44.html: v43 + parts/v44 (planilla de jornada de recolección)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge43.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v43.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v44', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes44.py'))
rep("</style>", P('v44.css') + "\n</style>")
JS = ['jornada44.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v44.html'), 'w', encoding='utf-8').write(s)
print('v44 ok', len(s), JS)
