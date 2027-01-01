#!/usr/bin/env python3
# v167 · Registro de labores rehecho (pedidos de Omar, 1 ene 2027): la pantalla en el orden en que se llena con un resumen fijo;
# insumos por marca desde un banco con buscador; valor del bulto bajado a kilo, gramo y planta; herramientas, materiales y
# protección propios; fichas técnicas completas; 26 labores más con sus nombres de vereda; revisión, aprobación e informe de
# cada labor; y un aviso cuando hay una versión nueva publicada. Va al final del armado, después de labores166.py.
import os, re, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
R = lambda n: open(os.path.join(B, 'parts', 'v167', n), encoding='utf-8').read()
assert s.count("APP_VERSION = '166';") == 1, 'no se encontró la versión 166'
s = s.replace("APP_VERSION = '166';", "APP_VERSION = '167';")
a = 'const NOV162 = ['
assert s.count(a) == 1 and "v: '167'" not in s
s = s.replace(a, a + "\n  { v: '167', t: 'Registro de labores rehecho, con marcas, bulto y aprobación', d: 'La pantalla va en el orden en que se llena: la labor, dónde, la gente y sus horas, los insumos y el equipo, con el costo siempre a la vista. Los insumos se eligen por marca (Yara, Nutrimon, Colinagro y más) o buscando; con el valor y el peso del bulto salen el costo por kilo, por gramo y por planta. Herramientas, materiales y protección se desmarcan o se escriben. Cada labor trae su ficha técnica, hay 26 labores más (deschupone en producción, árboles caídos, pelar la pata, zanjas, cercas…) y, al guardar, la labor queda por aprobar y tiene su informe impreso.', b: [['Registrar una labor', 'abrirPlanilla166()']] },")
Y = 'body:not(#_):not(#__):not(#___):not(#____)'
css = re.sub(r'(^|[\s,(])Y(?=\s)', lambda m: m.group(1) + Y, R('labores167.css'), flags=re.M)
assert 'id="js-labores167"' not in s
js = '\n'.join(R(n) for n in ['fichas167.js', 'banco167.js', 'labores167.js', 'extra167.js', 'layout167.js'])
s = s.rstrip() + '\n<style id="css-labores167">\n' + css + '\n</style>\n<script id="js-labores167">\n' + js + "\ntry { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '167'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}\n</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v167 registro de labores ok')
