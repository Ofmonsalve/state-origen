# v112: documento HTML completo. Sin <!DOCTYPE> el navegador entraba en modo de compatibilidad y sin
# <meta name="viewport"> el celular dibujaba la app como una pantalla de computador de 980 px encogida.
# Dentro de claude.ai el envoltorio del artefacto ponía las dos cosas; en GitHub Pages faltaban.
assert s.lstrip().startswith('<meta charset="utf-8">'), s[:80]
s = s.lstrip()
rep('<meta charset="utf-8">\n<title>State Origen</title>',
    '<!DOCTYPE html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<meta name="theme-color" content="#0E1411">\n<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
    '<meta name="format-detection" content="telephone=no">\n<title>State Origen</title>')
