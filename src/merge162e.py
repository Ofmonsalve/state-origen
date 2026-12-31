#!/usr/bin/env python3
# v162 · que lo nuevo se vea: versión visible y aviso de actualización, «Lo nuevo», entradas al Mapa 3D, forma, zoqueo
# y códigos en el menú del computador y en la Maqueta, la Lámina con el Mapa 3D nuevo, ficha de lote sin diseño y área en café.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
assert s.count("APP_VERSION = '161';") == 1, 'no se encontró la versión 161'
s = s.replace("APP_VERSION = '161';", "APP_VERSION = '162.1';")
css = open(os.path.join(B, 'parts', 'v162e', 'entradas162.css'), encoding='utf-8').read()
js = open(os.path.join(B, 'parts', 'v162e', 'entradas162.js'), encoding='utf-8').read()
assert 'id="js-entradas162"' not in s
s = s.rstrip() + '\n<style id="css-entradas162">\n' + css + '\n</style>\n<script id="js-entradas162">\n' + js + '\n</script>\n'
open(p, 'w', encoding='utf-8').write(s)
print('v162 entradas ok')
