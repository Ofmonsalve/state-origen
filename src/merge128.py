#!/usr/bin/env python3
# Ensambla state-origen-v128.html: la versión anterior + parts/v128 (Trazar la finca: un solo flujo para el lindero, los lotes, el terreno
# y la maqueta, con El Tesoro precargada desde su plano georreferenciado y seis maneras de trazar).
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 128)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v128', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v128.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('traza128.js') + "\n" + P('curvas128.js') + "\n" + P('entorno128.js') + "\n" + M)
rep("new URL('neblina3d/motor.js', document.baseURI)", "new URL('neblina3d/motor.js?v=128', document.baseURI)")
open(os.path.join(B, 'state-origen-v128.html'), 'w', encoding='utf-8').write(s)
print('v128 ok', len(s))
