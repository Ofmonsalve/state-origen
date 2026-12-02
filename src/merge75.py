#!/usr/bin/env python3
# Ensambla state-origen-v75.html: v74 + parts/v75 (lectura)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge74.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v74.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v75', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes75.py'))
rep("</style>", P('v75.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('lectura75.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v75.html'), 'w', encoding='utf-8').write(s)
print('v75 ok', len(s))
