#!/usr/bin/env python3
# Ensambla state-origen-v146.html: la v145 con Finca en vivo reemplazada por la v146 (foto siempre, nombres de lote,
# panel por lote, vista 3D y clima en vivo).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge145.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v145.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v145', 'vivo145.js'), P('v146', 'vivo146.js'))
rep(P('v145', 'vivo145.css'), P('v146', 'vivo146.css'))
rep("APP_VERSION = '145';", "APP_VERSION = '146';")
open(os.path.join(B, 'state-origen-v146.html'), 'w', encoding='utf-8').write(s)
print('v146 ok', len(s))
