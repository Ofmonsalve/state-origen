#!/usr/bin/env python3
# Ensambla state-origen-v88.html: v88 + parts/v89 (capacidad y podada)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge88.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v88.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v89', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes89.py'))
rep("</style>", P('v89.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('capacidad89.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v89.html'), 'w', encoding='utf-8').write(s)
print('v89 ok', len(s))
