#!/usr/bin/env python3
# Ensambla state-origen-v64.html: v63 + parts/v64 (fichas, precio del día, marca, cinta)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge63.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v63.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v64', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes64.py'))
rep("</style>", P('v64.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('fichas64.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v64.html'), 'w', encoding='utf-8').write(s)
print('v64 ok', len(s))
