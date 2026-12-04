#!/usr/bin/env python3
# Ensambla state-origen-v99.html: v98 + parts/v99 (protocolo de proceso por bache)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge98.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v98.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v99', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes99.py'))
rep("</style>", P('v99.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('proceso99.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v99.html'), 'w', encoding='utf-8').write(s)
print('v99 ok', len(s))
