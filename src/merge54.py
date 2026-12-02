#!/usr/bin/env python3
# Ensambla state-origen-v54.html: v53 + parts/v54 (factibilidad de compra de finca)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge53.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v53.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v54', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes54.py'))
rep("</style>", P('v54.css') + "\n</style>")
JS = ['compra54.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v54.html'), 'w', encoding='utf-8').write(s)
print('v54 ok', len(s), JS)
