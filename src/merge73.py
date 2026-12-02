#!/usr/bin/env python3
# Ensambla state-origen-v73.html: v72 + parts/v73 (formularios)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge72.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v72.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v73', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes73.py'))
rep("</style>", P('v73.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('formas73.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v73.html'), 'w', encoding='utf-8').write(s)
print('v73 ok', len(s))
