#!/usr/bin/env python3
# Ensambla state-origen-v84.html: v83 + parts/v84 (fertilización)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge83.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v83.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v84', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes84.py'))
rep("</style>", P('v84.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('fert84.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v84.html'), 'w', encoding='utf-8').write(s)
print('v84 ok', len(s))
