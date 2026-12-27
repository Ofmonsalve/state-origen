#!/usr/bin/env python3
# Ensambla state-origen-v140.html: la v139 + parts/v140 (lotes sobre la finca y vista Mapa | 3D).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge139.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v139.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v140', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v140.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('lotes140.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v140.html'), 'w', encoding='utf-8').write(s)
print('v140 ok', len(s))
