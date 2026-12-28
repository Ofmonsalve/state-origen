#!/usr/bin/env python3
# Ensambla state-origen-v143.html: la v142 + parts/v143 (orden de trabajo por pasos, desde la ficha de la plantilla).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge142.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v142.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v143', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v143.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('ot143.js') + "\n" + M)
rep("APP_VERSION = '94.0';", "APP_VERSION = '143';")
open(os.path.join(B, 'state-origen-v143.html'), 'w', encoding='utf-8').write(s)
print('v143 ok', len(s))
