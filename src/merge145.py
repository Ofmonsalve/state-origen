#!/usr/bin/env python3
# Ensambla state-origen-v145.html: la v144 + parts/v145 (Finca en vivo: tablero de agricultura de precisión con datos reales).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge144.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v144.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v145', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('vivo145.js') + "\n" + M)
i = s.rfind('</style>'); s = s[:i] + P('vivo145.css') + "\n" + s[i:]
rep("  hoy:        { t:'Hoy',            s:'Lo que pasa hoy en la finca' },", "  hoy:        { t:'Hoy',            s:'Lo que pasa hoy en la finca' },\n  vivo:       { t:'Finca en vivo',  s:'Mapa aéreo, sanidad, clima, cosecha y órdenes de la finca en una sola vista' },")
rep('<section class="view" id="view-mando">', '<section class="view" id="view-vivo"><div id="vv145-root"></div></section>\n  <section class="view" id="view-mando">')
rep("APP_VERSION = '144';", "APP_VERSION = '145';")
open(os.path.join(B, 'state-origen-v145.html'), 'w', encoding='utf-8').write(s)
print('v145 ok', len(s))
