#!/usr/bin/env python3
# Ensambla state-origen-v59.html: v55 + experiencia (v57) + componentes (v58) + aspecto Noche (v59)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge55.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v55.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('v59', 'ajustes59.py'))
rep("</style>", P('v57', 'v57.css') + "\n" + P('v58', 'v58.css') + "\n" + P('v59', 'noche59.css') + "\n</style>")
JS = [('v57', 'experiencia57.js'), ('v58', 'componentes58.js')]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, '\n'.join(P(v, n) for v, n in JS) + "\n" + M)
open(os.path.join(B, 'state-origen-v59.html'), 'w', encoding='utf-8').write(s)
print('v59 ok', len(s))
