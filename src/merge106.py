#!/usr/bin/env python3
# Ensambla state-origen-v106.html: v105 + parts/v106 (lenguaje visual inspirado en Fogline)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge105.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v105.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v106', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep('family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@500;600;700&display=swap',
    'family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@500;600;700&family=Barlow:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Barlow+Condensed:wght@500;600;700&family=Barlow+Semi+Condensed:wght@500;600&display=swap')
exec(P('ajustes106.py'))
rep("</style>", P('v106.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('diseno106.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v106.html'), 'w', encoding='utf-8').write(s)
print('v106 ok', len(s))
