#!/usr/bin/env python3
# v166 · Registro de labores directo (pedido de Omar, 1 ene 2027): «Labor realizada» abre la planilla de una vez; el procedimiento
# llena insumos, herramientas, protección y jornal; uno o varios lotes o toda la finca, con quién trabajó en cada uno; el jornal
# se paga según las horas (proporcional con menos de la jornada) y la comida lo sigue. Va al final del armado, después de comida1651.py.
import os, re, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
R = lambda n: open(os.path.join(B, 'parts', 'v166', n), encoding='utf-8').read()
assert s.count("APP_VERSION = '165.1';") == 1, 'no se encontró la versión 165.1'
s = s.replace("APP_VERSION = '165.1';", "APP_VERSION = '166';")
a = 'const NOV162 = ['
assert s.count(a) == 1 and "v: '166'" not in s
s = s.replace(a, a + "\n  { v: '166', t: 'Registrar una labor, directo y por lotes', d: 'Labor realizada abre el registro de una vez. Elija la labor (por ejemplo, fertilización edáfica) y se llenan los insumos con su dosis, las herramientas, la protección y el valor del jornal. Puede elegir uno o varios lotes o toda la finca, y en cada persona dónde trabajó. El jornal se paga según las horas: con menos de la jornada se paga proporcional, y la comida también.', b: [['Registrar una labor', 'abrirPlanilla166()']] },")
# Pagar y el comprobante muestran los jornales con tres decimales: 3 h de 8 son 0,375 jornal (con dos decimales saldría 0,38 y la cuenta no cuadraría a la vista)
for x, y, n in [("num(redondear(o.c, 2)) + ' '", "num(redondear(o.c, 3)) + ' '", 1), ("num(redondear(n0(l.cantidad), 2))", "num(redondear(n0(l.cantidad), 3))", 4)]:
    assert s.count(x) == n, (x, s.count(x)); s = s.replace(x, y)
Y = 'body:not(#_):not(#__):not(#___):not(#____)'
css = re.sub(r'(^|[\s,(])Y(?=\s)', lambda m: m.group(1) + Y, R('labores166.css'), flags=re.M)
assert 'id="js-labores166"' not in s
s = s.rstrip() + '\n<style id="css-labores166">\n' + css + '\n</style>\n<script id="js-labores166">\n' + R('labores166.js') + "\ntry { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '166'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}\n</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v166 registro de labores ok')
