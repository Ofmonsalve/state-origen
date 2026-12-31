#!/usr/bin/env python3
# v165 · sube la versión y agrega la novedad. Corre al final, después de labores164.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
assert s.count("APP_VERSION = '164';") == 1, 'no se encontró la versión 164'
s = s.replace("APP_VERSION = '164';", "APP_VERSION = '165';")
a = 'const NOV162 = ['
assert s.count(a) == 1
s = s.replace(a, a + "\n  { v: '165', t: 'Ventas con el recibo leído y documento de venta', d: 'Tome una foto o suba el PDF del recibo de la cooperativa o la Federación: la app lee cada dato, rehace las cuentas y le muestra qué cuadra antes de guardar la venta, con la humedad, el factor y el puntaje. Para el comprador particular, cada venta tiene su documento de venta con el diseño de los informes.', b: [['Leer un recibo', \"ir('comercial');leerRecibo165()\"]] },")
open(p, 'w', encoding='utf-8').write(s)
print('v165 versión ok')
