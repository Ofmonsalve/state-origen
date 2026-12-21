#!/usr/bin/env python3
# Ensambla state-origen-v114.html: la versión anterior + parts/v114 (la identidad visual Origen: pergamino, tinta de café y oro viejo)
# Uso normal: python3 merge114.py   ·   Sobre una versión ya armada: python3 merge114.py ruta/a/state-origen-vNNN.html
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 114)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v114', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes114.py'))
rep("\n</style>", "\n" + P("v114.css") + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('identidad114.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v114.html'), 'w', encoding='utf-8').write(s)
print('v114 ok', len(s))
