#!/usr/bin/env python3
# Ensambla state-origen-v130.html: la v129 + parts/v130 (estados financieros NIIF para las Pymes y costeo por cosecha y pase).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge129.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v129.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v130', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v130.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('niif130.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v130.html'), 'w', encoding='utf-8').write(s)
print('v130 ok', len(s))
