#!/usr/bin/env python3
# Ensambla state-origen-v151.html: la v150 con el diseño nuevo activo también cuando la app sigue el modo oscuro del
# celular (antes solo con Noche elegida), y el lenguaje de las láminas en Hoy y Registrar.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge150.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v150.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
tef = lambda c: c.replace(':root[data-theme="dark"]', ':root[data-tef="dark"]').replace(':root[data-theme="light"]', ':root[data-tef="light"]')
c149, c150 = P('v149', 'mando149.css'), P('v150', 'puente150.css')
rep(c149, tef(c149)); rep(c150, tef(c150) + '\n' + P('v151', 'hoy151.css'))
rep(P('v150', 'puente150.js'), P('v150', 'puente150.js') + '\n' + P('v151', 'tema151.js') + '\n' + P('v151', 'menu151.js'))
rep("APP_VERSION = '150';", "APP_VERSION = '151';")
open(os.path.join(B, 'state-origen-v151.html'), 'w', encoding='utf-8').write(s)
print('v151 ok', len(s), 'quedan', s.count('data-theme="dark"]'), 'reglas con data-theme oscuro en toda la app')
