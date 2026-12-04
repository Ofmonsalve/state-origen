#!/usr/bin/env python3
# Ensambla state-origen-v96.html: v95 + parts/v96 (sin señal, GPS de precisión y tarjeta de origen)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge95.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v95.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v96', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes96.py'))
rep("</style>", P('v96.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('campo96.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v96.html'), 'w', encoding='utf-8').write(s)
print('v96 ok', len(s))
