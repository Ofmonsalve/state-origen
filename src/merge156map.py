#!/usr/bin/env python3
# Ensambla state-origen-v156map.html: la v155 con el Mapa 3D en cuatro escalas (Colombia, Santander, entorno, finca).
# Independiente de merge155.py: toma el HTML ya armado de la v155, pone el CSS antes de </head> y el JS antes de </body>.
# Necesita neblina3d/motor156.js junto al HTML publicado (el motor viejo neblina3d/motor.js queda igual).
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(B, 'state-origen-v155.html')
if '--build' in sys.argv:
    import subprocess; subprocess.run(['python3', os.path.join(B, 'merge155.py')], check=True, stdout=subprocess.DEVNULL)
s = open(src, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v156', n), encoding='utf-8').read()
css, js = P('mapa156.css'), P('mapa156.js')
# el HTML de la v155 no cierra </head> ni </body>: el CSS va justo después del último </style> y el JS al final
k = s.rfind('</style>'); assert k > 0
s = s[:k + 8] + '\n<style id="css-mapa156">\n' + css + '\n</style>' + s[k + 8:]
i = s.rfind('</body>')
tag = '\n<script id="js-mapa156">\n' + js + '\n</script>\n'
s = s[:i] + tag + s[i:] if i > 0 else s + tag
open(os.path.join(B, 'state-origen-v156map.html'), 'w', encoding='utf-8').write(s)
print('v156map ok', len(s))
