#!/usr/bin/env python3
# Ensambla state-origen-v74.html: v73 + parts/v74 (pdf)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge73.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v73.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v74', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes74.py'))
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('pdf74.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v74.html'), 'w', encoding='utf-8').write(s)
print('v74 ok', len(s))
