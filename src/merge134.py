#!/usr/bin/env python3
# Ensambla state-origen-v134.html: la v133 + parts/v134 (proyectos de inversión: maquinaria, tecnología y obras).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge133.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v133.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v134', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v134.css") + s[i:]
rep("es53.tab === 'terreno' ? ''", "(es53.tab === 'terreno' || es53.tab === 'inversion') ? ''")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('inversion134.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v134.html'), 'w', encoding='utf-8').write(s)
print('v134 ok', len(s))
