#!/usr/bin/env python3
# Ensambla state-origen-v139.html: la v138 + parts/v139 (revisión de diseño: menos repetición, más coherencia).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge138.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v138.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v139', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v139.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('pulir139.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v139.html'), 'w', encoding='utf-8').write(s)
print('v139 ok', len(s))
