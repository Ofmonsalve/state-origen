#!/usr/bin/env python3
# Ensambla state-origen-v78.html: v77 + parts/v78 (libros)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge77.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v77.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v78', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes78.py'))
rep("</style>", P('v78.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('libros78.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v78.html'), 'w', encoding='utf-8').write(s)
print('v78 ok', len(s))
