#!/usr/bin/env python3
# Ensambla state-origen-v107.html: v106 + parts/v107 (Firestore sin listas anidadas y propuestas del equipo de agentes)
# Uso normal: python3 merge107.py   ·   Sobre un v106 ya armado: python3 merge107.py ruta/a/state-origen-v106.html
import os, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    subprocess.run(['python3', os.path.join(B, 'merge106.py')], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v106.html')
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v107', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes107.py'))
rep("\n</style>", "\n" + P("v107.css") + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('equipo107.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v107.html'), 'w', encoding='utf-8').write(s)
print('v107 ok', len(s))
