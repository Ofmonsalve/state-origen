#!/usr/bin/env python3
# Ensambla state-origen-v110.html: v109 + parts/v110 (lotes nuevos desde el mapa: dibujo, GPS, coordenadas o archivo)
# Uso normal: python3 merge110.py   ·   Sobre un v109 ya armado: python3 merge110.py ruta/a/state-origen-v109.html
import os, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    subprocess.run(['python3', os.path.join(B, 'merge109.py')], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v109.html')
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v110', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes110.py'))
rep("\n</style>", "\n" + P("v110.css") + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('lotes110.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v110.html'), 'w', encoding='utf-8').write(s)
print('v110 ok', len(s))
