#!/usr/bin/env python3
# Marca la app completa (v155 + mapa 3D v156/v157 + clima automático) como v158, para que el diagnóstico diga qué está publicado.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
assert s.count("APP_VERSION = '155';") == 1, 'no se encontró la versión 155'
s = s.replace("APP_VERSION = '155';", "APP_VERSION = '158';")
open(p, 'w', encoding='utf-8').write(s)
print('versión 158 ok')
