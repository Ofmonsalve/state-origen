#!/usr/bin/env python3
# v165 · sube la versión y agrega la novedad. Corre al final, después de labores164 y merge_pago164.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
import re
m = re.findall(r"APP_VERSION = '([\d.]+)';", s)
assert len(m) == 1 and float(m[0].split('.')[0]) < 165, 'versión inesperada: ' + str(m)
s = s.replace("APP_VERSION = '" + m[0] + "';", "APP_VERSION = '165';")
a = 'const NOV162 = ['
assert s.count(a) == 1
s = s.replace(a, a + "\n  { v: '165', t: 'Ventas con el recibo leído y documento de venta', d: 'Tome una foto o suba el PDF del recibo de la cooperativa o la Federación: la app lee cada dato, rehace las cuentas y le muestra qué cuadra antes de guardar la venta, con la humedad, el factor y el puntaje. Para el comprador particular, cada venta tiene su documento de venta con el diseño de los informes.', b: [['Leer un recibo', \"ir('comercial');leerRecibo165()\"]] },")
# las capas de la v163, v164 y v164.1 reordenan «Lo nuevo» al cargar; la v165 queda de primera
s = s.rstrip() + "\n<script id=\"js-nov165\">try { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '165'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v165 versión ok')
