#!/usr/bin/env python3
# Ensambla state-origen-v66.html: v65 + parts/v66 (formularios con panel vivo)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge65.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v65.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v66', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes66.py'))
rep("</style>", P('v66.css') + "\n</style>")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, 'const PRECIO_FNC_SEMILLA66 = ' + P('precio_fnc.json').strip() + ';\n' + P('formas66.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v66.html'), 'w', encoding='utf-8').write(s)
print('v66 ok', len(s))
