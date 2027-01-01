#!/usr/bin/env python3
# v169 · «Origen»: rediseño completo de State Origen (pedido de Omar, 1 ene 2027: que la app deje de verse hecha por una IA y
# llegue al nivel de las apps premium de hoy, en todas las pantallas, formularios, plantillas, PDF e informes).
# 1. Recolor: la app acumuló 1.400 colores de 60 versiones. Este paso lee cada color escrito en el archivo (CSS, estilos en
#    línea y dibujos) y lo lleva a la paleta 60·30·10 de Origen: Tostado (fondo), Cafetal (superficies y tinta), Cereza (el
#    único acento), con Hoja, Miel y Vino solo para estados. Se conserva la luz de cada color, así que el modo día y el
#    modo noche siguen leyéndose igual; lo que cambia es el tono. Las fotos y los datos guardados no se tocan.
# 2. Letras: Funnel Display reemplaza a Instrument Serif en títulos y cifras grandes; Geist queda para leer (sin mayúsculas
#    espaciadas). En los PDF, Funnel Display entra en el lugar de la serif.
# 3. Capa de diseño (parts/v169): tokens, componentes, portada de Hoy con la finca por delante del titular, cabeceras con una
#    cifra protagonista, pestañas en una fila, hojas y formularios, y el sistema impreso de los informes.
import os, re, sys, math, json, base64
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
R = lambda n: open(os.path.join(B, 'parts', 'v169', n), encoding='utf-8').read()

# ---------- color (OKLab / OKLCH) ----------
def s2l(c): c /= 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def l2s(c): c = max(0, min(1, c)); return round(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055))
def lab(r, g, b):
    r, g, b = s2l(r), s2l(g), s2l(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b; m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b; q = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, q = l ** (1 / 3), m ** (1 / 3), q ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * q, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * q, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * q)
def rgb(L, A, Bb):
    l = (L + 0.3963377774 * A + 0.2158037573 * Bb) ** 3; m = (L - 0.1055613458 * A - 0.0638541728 * Bb) ** 3; q = (L - 0.0894841775 * A - 1.2914855480 * Bb) ** 3
    return (l2s(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q), l2s(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q), l2s(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * q))
def lch(L, C, h): return rgb(L, C * math.cos(math.radians(h)), C * math.sin(math.radians(h)))
# Tonos de Origen (matiz OKLCH, croma de referencia)
TOSTADO_H, CAFETAL_H, PERG_H = 62, 152, 78
CEREZA = (34, 0.175)     # cereza madura
HOJA = (150, 0.115); MIEL = (75, 0.12); VINO = (12, 0.15); CIELO = (240, 0.07)
def mapear(r, g, b):
    L, A, Bb = lab(r, g, b); C = math.hypot(A, Bb); h = (math.degrees(math.atan2(Bb, A)) + 360) % 360
    if C < 0.035:  # neutros: fondo tostado, superficies y tinta cafetal, grises pergamino
        if L < 0.17: return lch(L, 0.008, TOSTADO_H)
        if L < 0.34: return lch(L, 0.020, CAFETAL_H)
        return lch(L, 0.004 + 0.018 * max(0, (L - 0.34) / 0.66), PERG_H)
    k = min(1.0, C / 0.13)   # qué tan vivo era: los tonos apagados siguen apagados
    if 45 <= h < 110:  # dorados y ámbar del Mirador: eran el acento -> Cereza; los muy oscuros o muy claros, miel neutra
        if C > 0.07 and 0.42 < L < 0.9: return lch(min(max(L - 0.08, 0.5), 0.68), CEREZA[1] * max(0.6, k), CEREZA[0])
        return lch(L, min(C, 0.05), PERG_H)
    if 110 <= h < 205:  # verdes y menta: estados buenos (Hoja) o superficies cafetal si son oscuros
        if L < 0.36: return lch(L, min(C, 0.03), CAFETAL_H)
        return lch(L, HOJA[1] * max(0.45, k), HOJA[0])
    if 205 <= h < 300: return lch(L, min(C, CIELO[1]), CIELO[0])   # azules: información, sobrios
    if h >= 300 or h < 20:  # rojos y rosas: alerta (Vino)
        return lch(L, min(C, VINO[1]), VINO[0])
    return lch(L, min(C, CEREZA[1]), CEREZA[0])  # 20-45: naranjas/coral -> cereza
def hexf(t):
    r, g, b = t; return '#%02X%02X%02X' % (r, g, b)
cache = {}
def rep_hex(m):
    t = m.group(0); h = t[1:]
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    if h.upper() in ('FFFFFF', '000000'): return t
    k = h.upper()
    if k not in cache: cache[k] = hexf(mapear(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)))
    return cache[k]
def rep_rgb(m):
    r, g, b = float(m.group(2)), float(m.group(3)), float(m.group(4))
    if (r, g, b) in ((255, 255, 255), (0, 0, 0)): return m.group(0)
    nr, ng, nb = mapear(r, g, b)
    return '%s(%d,%d,%d%s)' % (m.group(1), nr, ng, nb, m.group(5) or '')
# fuera de datos incrustados (fotos, fuentes) y fuera de los PDF (tienen su propio sistema más abajo)
partes = re.split(r'(data:[a-z/+.-]+;base64,[A-Za-z0-9+/=]+)', s)
n_hex = n_rgb = 0
for i in range(0, len(partes), 2):
    t = partes[i]
    t, a = re.subn(r'#[0-9A-Fa-f]{6}(?![0-9A-Fa-f])|#[0-9A-Fa-f]{3}(?![0-9A-Za-z_-])', rep_hex, t); n_hex += a
    t, a = re.subn(r'\b(rgba?)\(\s*(\d{1,3}(?:\.\d+)?)\s*,\s*(\d{1,3}(?:\.\d+)?)\s*,\s*(\d{1,3}(?:\.\d+)?)\s*((?:,\s*[\d.]+%?)?)\s*\)', rep_rgb, t); n_rgb += a
    partes[i] = t
s = ''.join(partes)
print('recolor', n_hex, 'hex', n_rgb, 'rgb', len(cache), 'colores')

# ---------- PDF: la paleta impresa (listas [r, g, b]) a Origen ----------
def rep_trip(m):
    r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if max(r, g, b) > 255 or (r, g, b) in ((255, 255, 255), (0, 0, 0)): return m.group(0)
    nr, ng, nb = mapear(r, g, b); return '[%d, %d, %d]' % (nr, ng, nb)
TRIP = r'\[(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\]'
n_pdf = 0
for pat in [r'Object\.assign\(PDFC, \{.*?\}\);', r'const PDFC = \{.*?\};', r'const N = \{ fondo: \[.*?\};', r'const NOCHE168 = \{.*?\};', r'const TONO_N = \{.*?\};', r'const COL = \{ mo: .*?\};']:
    def blk(m):
        global n_pdf
        t, k = re.subn(TRIP, rep_trip, m.group(0)); n_pdf += k; return t
    s = re.sub(pat, blk, s, flags=re.S)
def rep_call(m):
    nr, ng, nb = mapear(int(m.group(2)), int(m.group(3)), int(m.group(4))) if max(int(m.group(2)), int(m.group(3)), int(m.group(4))) <= 255 else (int(m.group(2)), int(m.group(3)), int(m.group(4)))
    return '%s(%d, %d, %d' % (m.group(1), nr, ng, nb)
s, k = re.subn(r'(set(?:Fill|Draw|Text)Color)\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})(?=\s*\))', rep_call, s); n_pdf += k
print('pdf', n_pdf, 'colores')

# ---------- letras: Funnel Display en lugar de la serif ----------
a = 'family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap'
assert s.count(a) == 1, 'no se encontró el enlace de letras'
s = s.replace(a, 'family=Geist:wght@300..700&family=Funnel+Display:wght@500..800&display=swap')

# ---------- versión ----------
assert s.count("APP_VERSION = '168';") == 1, 'no se encontró la versión 168'
s = s.replace("APP_VERSION = '168';", "APP_VERSION = '169';")
a = 'const NOV162 = ['
assert s.count(a) == 1 and "v: '169'" not in s
s = s.replace(a, a + "\n  { v: '169', t: 'Origen: State Origen rediseñado de punta a punta', d: 'Toda la app tiene ahora un solo lenguaje visual. La paleta tiene tres tonos del café: Tostado de fondo, Cafetal en las superficies y Cereza como único color para lo que se toca o lo que importa. Los títulos van en Funnel Display y todo lo demás en Geist, sin rótulos en mayúsculas. Hoy abre con la foto de El Tesoro a todo el ancho y el nombre de la finca pasa por detrás de la finca; abajo están sus lotes para abrirlos de un toque. Cada sección abre con su cifra grande, las pestañas van en una sola fila y los formularios, hojas, avisos y botones siguen las mismas medidas. Los informes y documentos PDF usan la misma paleta y la misma letra.', b: [['Ver Hoy', \"ir('hoy')\"]] },")

# ---------- capa de diseño ----------
Z = 'html.or169:not(#o1):not(#o2):not(#o3):not(#o4):not(#o5)'
ZD = 'html.or169[data-dia="1"]:not(#o1):not(#o2):not(#o3):not(#o4):not(#o5)'
css = R('origen169.css')
css = re.sub(r'(^|[\s,(}])ZD(?=[\s{.:#\[])', lambda m: m.group(1) + ZD, css, flags=re.M)
css = re.sub(r'(^|[\s,(}])Z(?=[\s{.:#\[,])', lambda m: m.group(1) + Z, css, flags=re.M)
assert 'id="js-v169"' not in s
js = '\n'.join(R(n) for n in ['origen169.js'] + [n for n in ['estructura169.js', 'informes169.js'] if os.path.exists(os.path.join(B, 'parts', 'v169', n))])
fj = os.path.join(B, 'parts', 'v169', 'funnel169.json')
fuentes = ('const FUNNEL169 = ' + open(fj, encoding='utf-8').read().strip() + ';\n') if os.path.exists(fj) else ''
# ---- Origen III: la interfaz nueva, en su propia capa ----
O3 = os.path.join(B, 'parts', 'v169', 'o3')
if os.path.isdir(O3):
    O_ = 'html.o3:not(#a1):not(#a2):not(#a3):not(#a4):not(#a5):not(#a6)'
    OD_ = 'html.o3[data-dia="1"]:not(#a1):not(#a2):not(#a3):not(#a4):not(#a5):not(#a6)'
    c3 = open(os.path.join(O3, 'app3.css'), encoding='utf-8').read() + '\n' + open(os.path.join(O3, 'inmersivo3.css'), encoding='utf-8').read() + '\n' + open(os.path.join(O3, 'forma3.css'), encoding='utf-8').read() + '\n' + open(os.path.join(O3, 'pantallas3.css'), encoding='utf-8').read() + '\n' + open(os.path.join(O3, 'reglas3.css'), encoding='utf-8').read()
    c3 = re.sub(r'(^|[\s,(}])OD(?=[\s{.:#\[])', lambda m: m.group(1) + OD_, c3, flags=re.M)
    c3 = re.sub(r'(^|[\s,(}])O(?=[\s{.:#\[,])', lambda m: m.group(1) + O_, c3, flags=re.M)
    j3 = '\n'.join(open(os.path.join(O3, n), encoding='utf-8').read() for n in ['app3.js', 'maqueta3.js', 'hoy3.js', 'cosecha3.js', 'finca3.js', 'negocio3.js', 'registrar3.js', 'bascula3.js', 'pdf3.js', 'forma3.js', 'pantallas3.js', 'paleta3.js'] if os.path.exists(os.path.join(O3, n)))
    # regla de espacios: todo relleno, margen y separación de la app en la escala de 8 (líneas de 1 a 3 px quedan igual)
    def r8(n):
        v = float(n); sg = -1 if v < 0 else 1; a = abs(v)
        return n if a < 1.5 else '0' if a < 4 else str(int(sg * max(8, round(a / 8) * 8)))
    def espacios8(txt):
        def decl(m):
            return m.group(1) + ':' + re.sub(r'(?<![\w.#-])(-?\d+(?:\.\d+)?)px', lambda q: r8(q.group(1)) + 'px', m.group(2))
        return re.sub(r'(?<![\w-])(padding(?:-top|-right|-bottom|-left|-inline|-block)?|margin(?:-top|-right|-bottom|-left|-inline|-block)?|gap|row-gap|column-gap)\s*:\s*([^;{}"]+)', decl, txt)
    n0 = len(s)
    s = re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + espacios8(m.group(2)) + m.group(3), s, flags=re.S)
    # también los estilos escritos dentro de las plantillas de cada pantalla
    s = re.sub(r'style=(\\?["\'])(.*?)\1', lambda m: 'style=' + m.group(1) + espacios8(m.group(2)) + m.group(1), s)
    css = espacios8(css + '\n' + c3)
    js = js + '\n' + j3
s = s.rstrip() + '\n<style id="css-v169">\n' + css + '\n</style>\n<script id="js-v169">\n' + fuentes + js + "\ntry { if (typeof NOV162 !== 'undefined') { const i = NOV162.findIndex(n => n.v === '169'); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); } } catch (e) {}\n</script>\n"
open(p, 'w', encoding='utf-8').write(s)
print('v169 Origen ok')
