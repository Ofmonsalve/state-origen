#!/usr/bin/env python3
# Ensambla state-origen-v98.html: v97 + parts/v98 (fácil de usar)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge97.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v97.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v98', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes98.py'))
rep("</style>", P('v98.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('simple98.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v98.html'), 'w', encoding='utf-8').write(s)
print('v98 ok', len(s))
