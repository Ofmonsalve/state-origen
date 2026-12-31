#!/usr/bin/env python3
# v164 · Plantillas de labor dentro de Labores: las suyas y 25 de referencia, cada una con tareas, mano de obra, insumos,
# herramientas, protección personal, seguridad y salud en el trabajo y costo, calculados para el lote, la finca u otra medida.
# Va al final del armado (después del modo día), con colores solo de las variables de Mirador, que ya traen su versión de día.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
assert s.count("APP_VERSION = '163';") == 1, 'no se encontró la versión 163'
s = s.replace("APP_VERSION = '163';", "APP_VERSION = '164';")
R = lambda n: open(os.path.join(B, 'parts', 'v164', n), encoding='utf-8').read()
import re
# Las reglas van precedidas de un selector fuerte: muchas capas de la app fijan inputs, botones y títulos con selectores de id
Y = 'body:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e)'
def fuerte(css):
    css = re.sub(r'(^[ \t]*|[,{}][ \t]*)(\.(?:lb164|lf164))', lambda m: m.group(1) + Y + ' ' + m.group(2), css, flags=re.M)
    return css.replace('html[data-dia="1"] .lf', 'html[data-dia="1"] ' + Y + ' .lf')
assert 'id="js-labores164"' not in s
s = s.rstrip() + '\n<style id="css-labores164">\n' + fuerte(R('labores164.css')) + '\n</style>\n<script id="js-labores164">\n' + R('catalogo164.js') + '\n' + R('labores164.js') + '\n</script>\n'
open(p, 'w', encoding='utf-8').write(s)
print('v164 plantillas de labor ok')
