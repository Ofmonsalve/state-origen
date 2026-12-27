#!/usr/bin/env python3
# Ensambla state-origen-v133.html: la v132 + parts/v133 (expediente de origen: trazabilidad técnica).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge132.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v132.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v133', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v133.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('traza133.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v133.html'), 'w', encoding='utf-8').write(s)
print('v133 ok', len(s))
