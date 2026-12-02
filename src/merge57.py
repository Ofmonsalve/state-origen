#!/usr/bin/env python3
# Ensambla state-origen-v57.html: v56 + parts/v57 (experiencia de uso)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge56.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v56.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v57', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes57.py'))
R = P('relieve57.txt').split('\n')
rep("</style>", P('v57.css') + "\n" + P('paleta57.css').replace('{R1}', R[0]).replace('{R2}', R[1]).replace('{R3}', R[2]) + "\n</style>")
JS = ['experiencia57.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v57.html'), 'w', encoding='utf-8').write(s)
print('v57 ok', len(s), JS)
