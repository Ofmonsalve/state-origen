#!/usr/bin/env python3
# v164 · Pagar: un solo lugar para pagar la recolección y las labores, en pocos toques (pedido de Omar, 31 dic).
# Corre después de tema163.py: sube la versión, agrega la novedad y pega la parte pago164 (su CSS trae el modo día escrito a mano).
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'pago164', n), encoding='utf-8').read()
# Si otra parte ya subió la versión a 164 (plantillas de labores), esta queda como 164.1
# Pagar entró como 164.1 encima de las plantillas (164). La comida en los jornales de labores (en esta misma parte) la anuncia comida1651.py
assert s.count("APP_VERSION = '164';") == 1, 'no se encontró la versión 164 (plantillas de labores)'; V = '164.1'; s = s.replace("APP_VERSION = '164';", "APP_VERSION = '164.1';")
a = 'const NOV162 = ['
assert s.count(a) == 1, 'no se encontró la lista de novedades'
s = s.replace(a, a + "\n  { v: '" + V + "', t: 'Pagar en pocos toques', d: 'Un solo botón Pagar para la recolección y las labores: todo lo pendiente de cada persona ya viene sumado, con la comida descontada según su acuerdo, los anticipos y la cuota del préstamo. Se paga a todos de una vez y cada uno recibe su comprobante por WhatsApp con un enlace para aceptarlo.', b: [['Abrir Pagar', 'abrirPagar164()']] },")
assert 'id="js-pago164"' not in s
s = s.rstrip() + '\n<style id="css-pago164">\n' + P('pago164.css') + '\n</style>\n<script id="js-pago164">\n' + P('pago164.js') + '\n</script>\n'
open(p, 'w', encoding='utf-8').write(s)
print('v164 pagar ok')
