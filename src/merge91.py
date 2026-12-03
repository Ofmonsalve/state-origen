#!/usr/bin/env python3
# Ensambla state-origen-v88.html: v90 + parts/v91 (informes)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge90.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v90.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v91', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes91.py'))
rep("</style>", P('v91.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('informes91.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v91.html'), 'w', encoding='utf-8').write(s)
print('v91 ok', len(s))
