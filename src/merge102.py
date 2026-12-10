#!/usr/bin/env python3
# Ensambla state-origen-v102.html: v101 + parts/v102 (protocolo técnico de beneficio)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge101.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v101.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v102', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes102.py'))
rep("</style>", P('v102.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('beneficio102.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v102.html'), 'w', encoding='utf-8').write(s)
print('v102 ok', len(s))
