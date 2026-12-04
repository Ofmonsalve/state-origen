#!/usr/bin/env python3
# Ensambla state-origen-v100.html: v99 + parts/v100 (más intuitiva)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge99.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v99.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v100', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes100.py'))
rep("</style>", P('v100.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('intuitivo100.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v100.html'), 'w', encoding='utf-8').write(s)
print('v100 ok', len(s))
