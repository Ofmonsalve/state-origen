#!/usr/bin/env python3
# Ensambla state-origen-v77.html: v76 + parts/v77 (finanzas)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge76.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v76.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v77', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes77.py'))
rep("</style>", P('v77.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('finanzas77.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v77.html'), 'w', encoding='utf-8').write(s)
print('v77 ok', len(s))
