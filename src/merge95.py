#!/usr/bin/env python3
# Ensambla state-origen-v95.html: v94 + parts/v95 (áreas y herramientas de pantalla)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge94.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v94.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v95', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes95.py'))
rep("</style>", P('v95.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('ux95.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v95.html'), 'w', encoding='utf-8').write(s)
print('v95 ok', len(s))
