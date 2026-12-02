#!/usr/bin/env python3
# Ensambla state-origen-v79.html: v78 + parts/v79 (cosecha)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge78.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v78.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v79', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes79.py'))
rep("</style>", P('v79.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('cosecha79.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v79.html'), 'w', encoding='utf-8').write(s)
print('v79 ok', len(s))
