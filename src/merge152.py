#!/usr/bin/env python3
# Ensambla state-origen-v152.html: la v151 con el diseño Mirador (Cabina e Instrumento juntos, elegido por Omar el 30 dic):
# Hoy abre con la finca vista desde arriba y un tablero de instrumentos, y toda la app toma la misma paleta y letras.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge151.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v151.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v151', 'hoy151.css'), P('v151', 'hoy151.css') + '\n' + P('v152', 'mirador152.css'))
rep(P('v151', 'menu151.js'), P('v151', 'menu151.js') + '\n' + P('v152', 'mirador152.js'))
rep('family=Geist:wght@300..700&family=Instrument+Serif', 'family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&family=Instrument+Serif')
rep("APP_VERSION = '151';", "APP_VERSION = '152';")
open(os.path.join(B, 'state-origen-v152.html'), 'w', encoding='utf-8').write(s)
print('v152 ok', len(s))
