#!/usr/bin/env python3
# Ensambla state-origen-v140b.html: la v140 + parts/v140b (El Tesoro con sus lotes sobre el plano, se llamen como se llamen).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge140.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v140.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v140b', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('tesoro140b.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v140b.html'), 'w', encoding='utf-8').write(s)
print('v140b ok', len(s))
