#!/usr/bin/env python3
# Ensambla state-origen-v109.html: v108 + parts/v109 (liquidaciones de personas por pase, semana, cosecha y definitiva)
# Uso normal: python3 merge109.py   ·   Sobre un v108 ya armado: python3 merge109.py ruta/a/state-origen-v108.html
import os, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    subprocess.run(['python3', os.path.join(B, 'merge108.py')], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v108.html')
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v109', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes109.py'))
rep("\n</style>", "\n" + P("v109.css") + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('liquidacion109.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v109.html'), 'w', encoding='utf-8').write(s)
print('v109 ok', len(s))
