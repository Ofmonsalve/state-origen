#!/usr/bin/env python3
# Ensambla state-origen-v108.html: v107 + parts/v108 (mercado del café con la hora de cada dato)
# Uso normal: python3 merge108.py   ·   Sobre un v107 ya armado: python3 merge108.py ruta/a/state-origen-v107.html
import os, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    subprocess.run(['python3', os.path.join(B, 'merge107.py')], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v107.html')
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v108', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes108.py'))
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('mercado108.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v108.html'), 'w', encoding='utf-8').write(s)
print('v108 ok', len(s))
