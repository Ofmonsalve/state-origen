#!/usr/bin/env python3
# Ensambla state-origen-v124.html: la versión anterior + parts/v124 (motor de planeación con riesgo: Monte Carlo, programación dinámica
# y plan óptimo de renovación de la finca con zoca, poda, siembra o lote nuevo; diseños de siembra medidos con riesgo).
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 124)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v124', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes124.py'))
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v124.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('motor124.js') + "\n" + P('ren124.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v124.html'), 'w', encoding='utf-8').write(s)
print('v124 ok', len(s))
