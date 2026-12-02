#!/usr/bin/env python3
# Ensambla state-origen-v55.html: v54 + parts/v55 (recorrido surco a surco)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge54.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v54.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v55', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes55.py'))
rep("</style>", P('v55.css') + "\n</style>")
JS = ['recorrido55.js', 'vista55.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v55.html'), 'w', encoding='utf-8').write(s)
print('v55 ok', len(s), JS)
