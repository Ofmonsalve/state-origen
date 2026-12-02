#!/usr/bin/env python3
# Ensambla state-origen-v53.html: v52 + parts/v53 (laboratorio de escenarios)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge52.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v52.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v53', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes53.py'))
rep("</style>", P('v53.css') + "\n</style>")
JS = ['escenarios53.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v53.html'), 'w', encoding='utf-8').write(s)
print('v53 ok', len(s), JS)
