#!/usr/bin/env python3
# Ensambla state-origen-v157map.html: el mapa 3D en cuatro escalas de la v156 (merge156map.py) con Santander y el entorno
# al nivel de Neblina (parts/v157/mapa157.js, que va después de mapa156.js y cambia cómo se arman esas dos escalas).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge156map.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v156map.html'), encoding='utf-8').read()
js = open(os.path.join(B, 'parts', 'v157', 'mapa157.js'), encoding='utf-8').read()
css = open(os.path.join(B, 'parts', 'v157', 'mapa157.css'), encoding='utf-8').read()
kc = s.find('<style id="css-mapa156">'); assert kc > 0
ec = s.find('</style>', kc) + len('</style>')
s = s[:ec] + '\n<style id="css-mapa157">\n' + css + '\n</style>' + s[ec:]
k = s.find('<script id="js-mapa156">'); assert k > 0
e = s.find('</script>', k) + len('</script>')
s = s[:e] + '\n<script id="js-mapa157">\n' + js + '\n</script>' + s[e:]
open(os.path.join(B, 'state-origen-v157map.html'), 'w', encoding='utf-8').write(s)
print('v157map ok', len(s))
