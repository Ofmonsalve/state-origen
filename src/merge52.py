#!/usr/bin/env python3
# Ensambla state-origen-v52.html: v51 + parts/v52 (suelo desde PDF, fertilización por marca, control por producto)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge51.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v51.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v52', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes52.py'))
rep("</style>", P('v52.css') + "\n</style>")
JS = ['suelo52.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v52.html'), 'w', encoding='utf-8').write(s)
print('v52 ok', len(s), JS)
