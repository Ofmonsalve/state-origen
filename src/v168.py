#!/usr/bin/env python3
# v168 · Etapa del cultivo e informe de labor rehecho (pedidos de Omar, 1 ene 2027): cada referencia del banco de insumos con
# la etapa para la que sirve (ficha del fabricante o composición) y cada lote con la etapa en que está; la planilla y el plan de
# fertilización sugieren según esa etapa y el análisis de suelo, con las guías de Cenicafé; y el informe de labor se ve primero
# en la app y se descarga, comparte o imprime con un diseño nuevo. Va al final del armado, después de labores167.py.
import os, re, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
R = lambda n: open(os.path.join(B, 'parts', 'v168', n), encoding='utf-8').read()
assert s.count("APP_VERSION = '167';") == 1, 'no se encontró la versión 167'
s = s.replace("APP_VERSION = '167';", "APP_VERSION = '168';")
a = 'const NOV162 = ['
assert s.count(a) == 1 and "v: '168'" not in s
s = s.replace(a, a + "\n  { v: '168', t: 'Insumos por etapa del cultivo e informe de labor nuevo', d: 'Cada referencia del banco dice para qué etapa sirve (almácigo, siembra, levante, prefloración, floración, llenado, cosecha o poscosecha) y cada lote muestra en qué etapa está, según su siembra o zoqueo, el seguimiento fenológico, la floración o la cosecha; usted la puede cambiar. Al registrar una fertilización salen primero las referencias de esa etapa, con la guía de Cenicafé y su análisis de suelo, y avisa si un producto no es para la etapa del lote. El plan de fertilización muestra la etapa de hoy, el plan de levante y las marcas de cada aplicación. El informe de labor se abre en la app con la cifra, de qué se compone, el mapa de los lotes, la jornada de cada persona en línea de tiempo y los insumos del bulto a la planta, y desde ahí se descarga, se comparte o se imprime.', b: [['Registrar una labor', 'abrirPlanilla166()']] },")
Y = 'body:not(#_):not(#__):not(#___):not(#____)'
css = re.sub(r'(^|[\s,(])Y(?=\s)', lambda m: m.group(1) + Y, R('v168.css'), flags=re.M)
assert 'id="js-v168"' not in s
js = '\n'.join(R(n) for n in ['etapas168.js', 'informe168.js'])
s = s.rstrip() + '\n<style id="css-v168">\n' + css + '\n</style>\n<script id="js-v168">\n' + js + "\ntry { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '168'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}\n</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v168 etapas e informe ok')
