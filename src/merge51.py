#!/usr/bin/env python3
# Ensambla state-origen-v51.html: v50 + parts/v51 (ventanas, plantillas y formatos)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge50.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v50.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v51', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes51.py'))
rep("</style>", P('v51.css') + "\n</style>")
JS = ['formatos51.js']
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(n) for n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v51.html'), 'w', encoding='utf-8').write(s)
print('v51 ok', len(s), JS)
