#!/usr/bin/env python3
# Ensambla state-origen-v67.html: v66 + parts/v67 (mercado del café)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge66.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v66.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v67', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes67.py'))
rep("</style>", P('v67.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('mercado67.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v67.html'), 'w', encoding='utf-8').write(s)
print('v67 ok', len(s))
