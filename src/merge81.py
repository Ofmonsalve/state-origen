#!/usr/bin/env python3
# Ensambla state-origen-v81.html: v80 + parts/v81 (personal)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge80.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v80.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v81', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes81.py'))
rep("</style>", P('v81.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('nomina81.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v81.html'), 'w', encoding='utf-8').write(s)
print('v81 ok', len(s))
