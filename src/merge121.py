#!/usr/bin/env python3
# Ensambla state-origen-v121.html: la versión anterior + parts/v121 (lámina de la finca en Finca con «Abrir en 3D», hoja de cada lote
# con plantas, kilos y costo por hectárea, y la división entre dos lotes trazada a mano sobre el límite de la finca).
# Uso normal: python3 merge121.py   ·   Sobre una versión ya armada: python3 merge121.py ruta/a/state-origen-vNNN.html
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 121)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v121', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)

exec(P('ajustes121.py'))
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v121.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('finca121.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v121.html'), 'w', encoding='utf-8').write(s)
print('v121 ok', len(s))
