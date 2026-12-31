#!/usr/bin/env python3
# v162.5 · Informes a la vista (pedido de Omar, 31 dic): sube la versión y agrega la novedad. Corre después de merge162e.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
if "APP_VERSION = '162.4';" in s: s = s.replace("APP_VERSION = '162.4';", "APP_VERSION = '162.5';")
else: print('versión ya distinta de 162.4: no se cambia')
a = 'const NOV162 = ['
assert s.count(a) == 1, 'no se encontró la lista de novedades'
s = s.replace(a, a + "\n  { v: '162.5', t: 'Todos los informes en Reportes', d: 'Reportes reúne 52 informes y documentos, con la pantalla donde nace cada uno y su botón PDF. La tarjeta de origen y las etiquetas de bolsa ahora salen también desde un lote de la finca, sin bolsas empacadas.', b: [['Ver los informes', \"ir('reportes')\"]] },")
open(p, 'w', encoding='utf-8').write(s)
print('v162.5 informes a la vista ok')
