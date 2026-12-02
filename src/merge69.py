#!/usr/bin/env python3
# Ensambla state-origen-v69.html: v68 + parts/v69 (plan agronómico)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge68.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v68.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v69', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes69.py'))
rep("</style>", P('v69.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('plan69.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v69.html'), 'w', encoding='utf-8').write(s)
print('v69 ok', len(s))
