#!/usr/bin/env python3
# Ensambla state-origen-v88.html: v93 + parts/v94 (avatares y revisión)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge93.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v93.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v94', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes94.py'))
rep("</style>", P('v94.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('avatar94.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v94.html'), 'w', encoding='utf-8').write(s)
print('v94 ok', len(s))
