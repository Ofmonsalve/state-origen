#!/usr/bin/env python3
# Ensambla state-origen-v56.html: v55 + parts/v56 (identidad Origen)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge55.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v55.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v56', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes56.py'))
R = P('relieve.txt').split('\n')
rep("</style>", P('v56.css').replace('{R1}', R[0]).replace('{R2}', R[1]).replace('{R3}', R[2]) + "\n</style>")
JS = []
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
if JS: rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v56.html'), 'w', encoding='utf-8').write(s)
print('v56 ok', len(s), JS)
