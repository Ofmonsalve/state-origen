#!/usr/bin/env python3
# Ensambla state-origen-v71.html: v70 + parts/v71 (cultivo)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge70.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v70.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v71', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes71.py'))
rep("</style>", P('v71.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('cultivo71.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v71.html'), 'w', encoding='utf-8').write(s)
print('v71 ok', len(s))
