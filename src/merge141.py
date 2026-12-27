#!/usr/bin/env python3
# Ensambla state-origen-v141.html: la v140b + parts/v141 (conciliación bancaria, costo real del crédito, presupuesto del plan).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge140b.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v140b.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v141', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v141.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('conc141.js') + "\n" + P('cred141.js') + "\n" + P('pres141.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v141.html'), 'w', encoding='utf-8').write(s)
print('v141 ok', len(s))
