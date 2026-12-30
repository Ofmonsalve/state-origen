#!/usr/bin/env python3
# Suma a la app ya ensamblada el clima automático (parts/clima): la estación virtual de cada finca que llena el proceso
# programado agentes/clima.mjs. No depende del número de versión: build.sh lo corre sobre el html final de cualquier versión.
# Uso: python3 inyectar_clima.py state-origen-vNNN.html   (lo cambia en el sitio; si ya lo tiene, no hace nada)
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
ruta = os.path.join(B, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1]
s = open(ruta, encoding='utf-8').read()
MARCA = '/* ================= Clima automático'
if MARCA in s:
    print('clima automático: ya estaba'); sys.exit(0)
css = open(os.path.join(B, 'parts', 'clima', 'clima-auto.css'), encoding='utf-8').read()
js = open(os.path.join(B, 'parts', 'clima', 'clima-auto.js'), encoding='utf-8').read()
assert '</script>' not in js and '</style>' not in css
# Hoja y código propios al final: no dependen de cuántos bloques <style> o <script> traiga la versión
s = s.rstrip('\n') + '\n<style id="css-clima-auto">\n' + css + '\n</style>\n<script>\n' + js + '\n</script>\n'
open(ruta, 'w', encoding='utf-8').write(s)
print('clima automático ok', len(s))
