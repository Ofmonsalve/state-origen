#!/usr/bin/env python3
# Ensambla state-origen-v88.html: v87 + parts/v88 (escena realista)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge87.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v87.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v88', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes88.py'))
rep("</style>", P('v88.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('escena88.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v88.html'), 'w', encoding='utf-8').write(s)
print('v88 ok', len(s))
