#!/usr/bin/env python3
# Ensambla state-origen-v48.html: v47 + parts/v48 (Finanzas y Cultivo)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge47.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v47.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v48', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes48.py'))
rep("</style>", P('v48.css') + "\n</style>")
JS = ['finanzas48.js', 'cultivo48.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v48.html'), 'w', encoding='utf-8').write(s)
print('v48 ok', len(s), JS)
