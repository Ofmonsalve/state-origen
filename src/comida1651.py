#!/usr/bin/env python3
# v165.1 · la comida del acuerdo de cada persona también en los jornales de labores (el código va en la parte pago164).
# Corre al final, después de version165.py: sube la versión y deja su novedad de primera en «Lo nuevo».
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
assert s.count("APP_VERSION = '165';") == 1, 'no se encontró la versión 165'
s = s.replace("APP_VERSION = '165';", "APP_VERSION = '165.1';")
a = 'const NOV162 = ['
assert s.count(a) == 1 and "t: 'La comida también en las labores'" not in s
s = s.replace(a, a + "\n  { v: '165.1', t: 'La comida también en las labores', d: 'El acuerdo de comida de cada persona ahora vale también para los jornales de labores: si se le descuenta o se le paga en dinero, Pagar lo aplica, sin cobrar dos veces el día que también recogió. Se ve al registrar la labor, en el detalle de Pagar y en el comprobante.', b: [['Abrir Pagar', 'abrirPagar164()']] },")
s = s.rstrip() + "\n<script id=\"js-nov1651\">try { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '165.1'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v165.1 comida en labores ok')
