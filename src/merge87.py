#!/usr/bin/env python3
# Ensambla state-origen-v87.html: v86 + parts/v87 (planta realista)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge86.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v86.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v87', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes87.py'))
rep("</style>", P('v87.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('planta87.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v87.html'), 'w', encoding='utf-8').write(s)
print('v87 ok', len(s))
