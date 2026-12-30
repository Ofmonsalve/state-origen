#!/usr/bin/env python3
# Ensambla state-origen-v149.html: la v148 con el lenguaje de mando llevado a toda la app (paneles, cifras, pestañas,
# botones, formularios, tablas, estados vacíos y navegación), como pidió Omar el 29 dic.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge148.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v148.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v148', 'finca148.js'), P('v148', 'finca148.js') + '\n' + P('v149', 'mando149.js') + '\n' + P('v149', 'puente149.js'))
i = s.rfind('</style>'); s = s[:i] + '\n' + P('v149', 'mando149.css') + '\n' + s[i:]
rep("APP_VERSION = '148';", "APP_VERSION = '149';")
open(os.path.join(B, 'state-origen-v149.html'), 'w', encoding='utf-8').write(s)
print('v149 ok', len(s))
