#!/usr/bin/env python3
# Ensambla state-origen-v144.html: la v143 + parts/v144 (la foto satelital de El Tesoro cuadrada con el plano).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge143.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v143.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v144', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
js = P('foto144.js').replace('__FOTO144__', P('foto144.b64').strip())
rep(M, js + "\n" + M)
rep("APP_VERSION = '143';", "APP_VERSION = '144';")
open(os.path.join(B, 'state-origen-v144.html'), 'w', encoding='utf-8').write(s)
print('v144 ok', len(s))
