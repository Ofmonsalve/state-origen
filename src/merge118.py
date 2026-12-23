#!/usr/bin/env python3
# Ensambla state-origen-v118.html: la versión anterior + parts/v118 (el propietario se registra una sola vez con dos papeles,
# propietario y director, y trabajador; la mano de obra familiar entra al costo y a las liquidaciones sin pago en efectivo).
# Uso normal: python3 merge118.py   ·   Sobre una versión ya armada: python3 merge118.py ruta/a/state-origen-vNNN.html
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 118)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v118', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes118.py'))
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v118.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('familia118.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v118.html'), 'w', encoding='utf-8').write(s)
print('v118 ok', len(s))
