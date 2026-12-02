#!/usr/bin/env python3
# Ensambla state-origen-v61.html: v60 (Noche) + parts/v61 (diálogos propios y formularios)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge60.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v60.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v61', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes61.py'))
rep("</style>", P('v61.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('formularios61.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v61.html'), 'w', encoding='utf-8').write(s)
print('v61 ok', len(s))
