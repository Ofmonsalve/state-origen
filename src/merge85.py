#!/usr/bin/env python3
# Ensambla state-origen-v85.html: v84 + parts/v85 (órdenes de trabajo)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge84.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v84.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v85', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes85.py'))
rep("</style>", P('v85.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('ot85.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v85.html'), 'w', encoding='utf-8').write(s)
print('v85 ok', len(s))
