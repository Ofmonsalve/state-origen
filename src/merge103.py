#!/usr/bin/env python3
# Ensambla state-origen-v103.html: v102 + parts/v103 (documentos)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge102.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v102.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v103', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes103.py'))
rep("</style>", P('v103.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('documentos103.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v103.html'), 'w', encoding='utf-8').write(s)
print('v103 ok', len(s))
