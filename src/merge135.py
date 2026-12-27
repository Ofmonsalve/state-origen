#!/usr/bin/env python3
# Ensambla state-origen-v135.html: la v134 + parts/v135 (pantallas del modelo de inversión rediseñadas).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge134.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v134.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v135', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v135.css") + s[i:]
# El escenario puede escalar la inversión (pesimista, optimista, punto de equilibrio)
rep("const { p, D } = X; const c = Object.assign({}, cfg134(), o || {});", "const { p, D } = X; const c = Object.assign({}, cfg134(), o || {}); if (c.kCap) p.capex = n0(p.capex) * c.kCap;")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('inversion135.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v135.html'), 'w', encoding='utf-8').write(s)
print('v135 ok', len(s))
