#!/usr/bin/env python3
# Ensambla state-origen-v104.html: v103 + parts/v104 (base de datos en Firebase fuera de Claude)
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge103.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v103.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v104', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
exec(P('ajustes104.py'))
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('firebase104.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v104.html'), 'w', encoding='utf-8').write(s)
print('v104 ok', len(s))
