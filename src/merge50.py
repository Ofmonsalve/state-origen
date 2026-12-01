#!/usr/bin/env python3
# Ensambla state-origen-v50.html: v49 + parts/v50 (Trazabilidad, Taza, Predio)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge49.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v49.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v50', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes50.py'))
rep("</style>", P('v50.css') + "\n</style>")
JS = ['traza50.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v50.html'), 'w', encoding='utf-8').write(s)
print('v50 ok', len(s), JS)
