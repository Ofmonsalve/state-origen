#!/usr/bin/env python3
# v163 · Modo día. Omar (31 dic): «es hora de que el modo día deje de verse como un borrador barato… y se vuelva algo sofisticado,
# de altísimo nivel profesional». Mirador nació oscuro y muchas capas fijaron sus colores a mano, así que el tema claro quedaba a
# medias: fondo oscuro con tarjetas claras sueltas y títulos invisibles. Este paso lee toda la hoja de estilos de la app y, para
# cada regla que fija un color oscuro de fondo o un color claro de letra, escribe su versión de día bajo :root[data-theme="light"].
# Los fondos oscuros pasan a papel cálido, las letras claras a tinta, los velos blancos a velos de tinta y los dorados y verdes a
# su tono de día, más profundo. Las fotos (mapa, satélite, 3D) conservan sus velos oscuros. Después van la paleta y los ajustes a
# mano de parts/v163 (dia163.src.css). No cambia nada del modo oscuro.
import os, re, sys, math
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()

# ---------- color ----------
NOMBRES = {'white': (255, 255, 255), 'black': (0, 0, 0)}
def srgb2lin(c): c /= 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def lin2srgb(c): c = max(0, min(1, c)); return round(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055))
def a_oklab(r, g, b):
    r, g, b = srgb2lin(r), srgb2lin(g), srgb2lin(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b; m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b; s_ = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s_ = l ** (1 / 3), m ** (1 / 3), s_ ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s_, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s_, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s_)
def de_oklab(L, A, Bb):
    l = (L + 0.3963377774 * A + 0.2158037573 * Bb) ** 3; m = (L - 0.1055613458 * A - 0.0638541728 * Bb) ** 3; s_ = (L - 0.0894841775 * A - 1.2914855480 * Bb) ** 3
    return (lin2srgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s_), lin2srgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s_), lin2srgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s_))
def leer(tok):
    t = tok.strip().lower()
    if t in NOMBRES: return NOMBRES[t] + (1.0,)
    if t.startswith('#'):
        h = t[1:]
        if len(h) in (3, 4): h = ''.join(c * 2 for c in h)
        if len(h) == 6: return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 1.0)
        if len(h) == 8: return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(h[6:8], 16) / 255)
        return None
    m = re.match(r'rgba?\(\s*([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?(?:[\s,/]+([\d.]+)(%?))?\s*\)', t)
    if m:
        a = float(m.group(4)) if m.group(4) else 1.0
        if m.group(5) == '%': a /= 100
        return (float(m.group(1)), float(m.group(2)), float(m.group(3)), a)
    return None
def escribir(r, g, b, a):
    if a >= 0.999: return '#%02X%02X%02X' % (r, g, b)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%.3f' % a).rstrip('0').rstrip('.'))
PAPEL = a_oklab(246, 242, 233)   # papel cálido
TINTA = a_oklab(20, 27, 23)      # tinta verde casi negra
def croma(A, Bb): return math.hypot(A, Bb)
def tono_dia(L, A, Bb, objetivo):
    # mismo matiz con la luz que pide el día; el croma se sube un poco para que el dorado y el verde no se laven
    c = croma(A, Bb); k = min(1.6, 1.25) if c > 0.04 else 0.6
    return de_oklab(objetivo, A * k, Bb * k)
def map_color(rgba, uso):
    r, g, b, a = rgba; L, A, Bb = a_oklab(r, g, b); c = croma(A, Bb)
    claro = L > 0.62; oscuro = L < 0.42
    if uso == 'sombra':
        if oscuro: return escribir(int(r * .6 + 40 * .4), int(g * .6 + 34 * .4), int(b * .6 + 20 * .4), a * 0.38)
        if claro and a < 0.5: return escribir(*de_oklab(TINTA[0], TINTA[1], TINTA[2]), a * 0.7)
        return None
    if a < 0.55:  # velos y líneas
        if claro:
            if c > 0.05: rr = tono_dia(L, A, Bb, 0.52); return escribir(*rr, min(1, a * 1.15))
            return escribir(*de_oklab(*TINTA), min(1, a * (0.55 if a < 0.06 else 0.95)))
        if oscuro and uso == 'fondo':  # velos oscuros de fondo (cortinas): más suaves
            return escribir(int(r * .5 + 60 * .5), int(g * .5 + 52 * .5), int(b * .5 + 38 * .5), a * 0.45)
        return None
    if uso == 'fondo' or uso == 'borde':
        if not oscuro: return None
        if uso == 'borde': nL = 0.80 + L * 0.3
        else: nL = 0.995 - L * 0.36
        if c > 0.05:
            rr = de_oklab(nL, A * 0.55, Bb * 0.55)
        else:
            mix = 0.9; rr = de_oklab(nL, PAPEL[1] * 1.6 * mix + A * (1 - mix), PAPEL[2] * 1.6 * mix + Bb * (1 - mix))
        return escribir(*rr, a)
    if uso == 'texto':
        if not claro: return None
        if c > 0.05: rr = tono_dia(L, A, Bb, 0.47 + (L - 0.62) * 0.12)
        else:
            nL = 0.19 + (1 - L) * 0.85; rr = de_oklab(nL, TINTA[1] * 0.8, TINTA[2] * 0.8)
        return escribir(*rr, a)
    if uso == 'var':
        if oscuro: return map_color(rgba, 'fondo')
        if claro: return map_color(rgba, 'texto')
    return None

RE_COL = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b')
def uso_de(prop):
    p = prop.strip().lower()
    if p in ('color', 'fill', 'stroke', 'caret-color', 'accent-color', 'text-decoration-color', '-webkit-text-fill-color', 'column-rule-color', 'stop-color'): return 'texto'
    if p.startswith('background') or p == 'backdrop-filter': return 'fondo'
    if p.startswith('border') or p.startswith('outline'): return 'borde'
    if p in ('box-shadow', 'text-shadow', 'filter'): return 'sombra'
    if p.startswith('--'): return 'var'
    return None
def map_valor(val, uso):
    cambio = [False]
    def f(m):
        tok = m.group(0)
        if tok.lower() in ('white', 'black') and uso not in ('texto', 'fondo', 'borde'): return tok
        c = leer(tok)
        if not c: return tok
        u = uso
        if uso == 'fondo' and 'gradient' not in val and c[3] >= .55 and tok.lower() == 'white': return tok
        n = map_color(c, u)
        if n is None: return tok
        cambio[0] = True; return n
    nv = RE_COL.sub(f, val)
    return nv if cambio[0] else None

# ---------- CSS ----------
EXCLUIR = re.compile(r'vv-map|vv-layer|vv-plane|vv-hud|vv-mapwrap|hero|foto|sat\b|satel|mapa|map3|neblina|n3d|leaflet|maplibre|ol-|vivo-map|fv-map|fv145|v145|aereo|aérea|cielo|clima-cielo|\bv57\b|qr|splash|marca-agua|tour', re.I)
def partir(css):
    """Devuelve lista de (prelude, cuerpo) de primer nivel; cuerpo es texto entre llaves."""
    out = []; i = 0; n = len(css)
    while i < n:
        # saltar comentarios y espacios
        if css.startswith('/*', i):
            j = css.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        j = i; prof = 0; q = None
        while j < n:
            ch = css[j]
            if q:
                if ch == '\\': j += 2; continue
                if ch == q: q = None
            elif ch in '"\'': q = ch
            elif css.startswith('/*', j): k = css.find('*/', j + 2); j = n if k < 0 else k + 2; continue
            elif ch == '{': break
            elif ch == ';' and prof == 0: break
            j += 1
        if j >= n: break
        pre = css[i:j]
        if css[j] == ';': i = j + 1; continue
        # buscar cierre
        k = j + 1; prof = 1; q = None
        while k < n and prof:
            ch = css[k]
            if q:
                if ch == '\\': k += 2; continue
                if ch == q: q = None
            elif ch in '"\'': q = ch
            elif css.startswith('/*', k): e = css.find('*/', k + 2); k = n if e < 0 else e + 2; continue
            elif ch == '{': prof += 1
            elif ch == '}': prof -= 1
            k += 1
        out.append((pre.strip(), css[j + 1:k - 1])); i = k
    return out
def decls(cuerpo):
    res = []; buf = ''; q = None; par = 0
    for ch in cuerpo:
        if q:
            buf += ch
            if ch == q: q = None
            continue
        if ch in '"\'': q = ch
        elif ch == '(': par += 1
        elif ch == ')': par -= 1
        if ch == ';' and par == 0: res.append(buf); buf = ''; continue
        buf += ch
    if buf.strip(): res.append(buf)
    return res
PFX = ':root[data-dia="1"]'
def prefijar(sel):
    partes = []; buf = ''; par = 0
    for ch in sel:
        if ch == '(': par += 1
        elif ch == ')': par -= 1
        if ch == ',' and par == 0: partes.append(buf); buf = ''; continue
        buf += ch
    partes.append(buf); out = []
    for x in partes:
        x = x.strip()
        if not x: continue
        if re.match(r'^(:root|html)\b', x):
            x2 = re.sub(r'^(:root|html)((?:\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?)*)', lambda m: m.group(0) + '[data-dia="1"]', x, count=1)
            out.append(x2)
        else: out.append(PFX + ' ' + x)
    return ', '.join(out)
def procesar(css, contexto=''):
    salida = []
    for pre, cuerpo in partir(css):
        pre = re.sub(r'/\*.*?\*/', '', pre, flags=re.S).strip()
        if pre.startswith('@'):
            at = pre.lower()
            if at.startswith('@media') or at.startswith('@supports') or at.startswith('@layer') or at.startswith('@container'):
                if 'prefers-color-scheme' in at or 'print' in at: continue
                dentro = procesar(cuerpo, pre)
                if dentro: salida.append(pre + ' { ' + dentro + ' }')
            continue
        if 'data-dia' in pre: continue
        if EXCLUIR.search(pre):  # v163: se descartan solo los selectores de fotos y mapas, no toda la regla
            partes = []; buf = ''; par = 0
            for ch in pre:
                if ch == '(': par += 1
                elif ch == ')': par -= 1
                if ch == ',' and par == 0: partes.append(buf); buf = ''; continue
                buf += ch
            partes.append(buf)
            partes = [x for x in partes if not EXCLUIR.search(x)]
            if not partes: continue
            pre = ','.join(partes)
        if 'data-theme' in pre or 'data-tef' in pre or 'data-sol95' in pre:
            partes = []; buf = ''; par = 0
            for ch in pre:
                if ch == '(': par += 1
                elif ch == ')': par -= 1
                if ch == ',' and par == 0: partes.append(buf); buf = ''; continue
                buf += ch
            partes.append(buf)
            partes = [x for x in partes if not re.search(r'data-theme="?dark|data-tef="?light|data-sol95="?1', x)]
            if not partes: continue
            pre = ','.join(partes)
        nuevas = []
        ds = decls(cuerpo)
        cuerpo_l = cuerpo.replace(' ', '').lower()
        es_cortina = 'position:fixed' in cuerpo_l and ('inset:0' in cuerpo_l or ('top:0' in cuerpo_l and 'bottom:0' in cuerpo_l))
        es_activo = re.search(r'\.(on|active|activo|sel|selected)\b|:checked|aria-(selected|pressed|current)', pre) is not None
        for d in ds:
            if ':' not in d: continue
            prop, val = d.split(':', 1)
            u = uso_de(prop)
            if not u: continue
            if u == 'var':
                if re.match(r'^(:root|html)\b', pre.strip()): continue  # la paleta raíz va a mano
                n = prop.strip().lower()
                if re.search(r'bg|fondo|surface|panel|card|papel|paper|-p\d?$|cielo|glass|sh\d?$|shadow|sombra', n): u = 'fondo'
                elif re.search(r'tx|text|fg|ink|letra|crema|marfil|color|-c$', n): u = 'texto'
                elif re.search(r'ln|line|border|borde|hair|sep', n): u = 'borde'
            if u != 'var' and not RE_COL.search(val): continue
            if u == 'var' and not RE_COL.search(val): continue
            if es_cortina and u == 'fondo':
                c0 = [leer(t.group(0)) for t in RE_COL.finditer(val)]
                if c0 and all(x and x[3] < 0.98 and a_oklab(*x[:3])[0] < 0.42 for x in c0):
                    # v163: la cortina guarda su transparencia (cerrada queda en 0 y no deja un velo gris encima)
                    imp = ' !important' if '!important' in val else ''
                    aa = max(x[3] for x in c0); a2 = 0 if aa < 0.01 else min(0.34, max(0.12, aa * 0.62))
                    nuevas.append(prop.strip() + ':rgba(44,38,26,' + ('%.3f' % a2).rstrip('0').rstrip('.') + ')' + imp); continue
            if es_activo and u == 'fondo':
                c0 = [leer(t.group(0)) for t in RE_COL.finditer(val)]
                if len(c0) == 1 and c0[0] and c0[0][3] < 0.55 and a_oklab(*c0[0][:3])[0] > 0.62 and croma(*a_oklab(*c0[0][:3])[1:]) < 0.05:
                    imp = ' !important' if '!important' in val else ''
                    nuevas.append(prop.strip() + ':#FFFFFF' + imp); nuevas.append('box-shadow:0 1px 1px rgba(60,48,24,.06), 0 6px 16px -8px rgba(60,48,24,.28)' + imp); continue
            nv = map_valor(val, u)
            if nv is not None: nuevas.append(prop.strip() + ':' + nv.strip())
        if nuevas:
            salida.append(prefijar(pre) + ' { ' + '; '.join(nuevas) + ' }')
    return '\n'.join(salida)

estilos = list(re.finditer(r'(<style[^>]*>)(.*?)(</style>)', s, re.S))
dia = []
for m in estilos:
    dia.append(procesar(m.group(2)))
css_dia = '\n'.join(x for x in dia if x)
manual = open(os.path.join(B, 'parts', 'v163', 'dia163.src.css'), encoding='utf-8').read()
Y = 'body:not(#_):not(#__):not(#___):not(#____)'
manual = re.sub(r'(^|[\s,(])Y(?=[\s{])', lambda m: m.group(1) + Y, manual, flags=re.M)
bloque = '\n<style id="dia163">\n/* v163 · modo día: generado a partir de la hoja de estilos de la app */\n' + css_dia + '\n/* v163 · paleta y ajustes a mano */\n' + manual + '\n</style>\n'
PRE = '<script>/* v163: el modo día se marca antes de pintar; Mirador conserva su estructura (data-tef oscuro) y el día la viste de papel */(function(){try{var r=document.documentElement,t=localStorage.getItem("so-tema"),a=JSON.parse(localStorage.getItem("so-ap95")||"{}");var claro=t==="light"||(!t&&window.matchMedia&&!matchMedia("(prefers-color-scheme: dark)").matches);if(a.sol){r.setAttribute("data-theme","light");}if(claro||a.sol)r.setAttribute("data-dia","1");r.setAttribute("data-tef","dark");}catch(e){}})();</script>'
k = s.find('<meta charset="utf-8">')
if 0 <= k < 400: s = s[:k + 22] + PRE + s[k + 22:]
else: s = PRE + s
s = s + bloque
js = os.path.join(B, 'parts', 'v163', 'dia163.js')
if os.path.exists(js):
    s = s + '<script>\n' + open(js, encoding='utf-8').read() + '\n</script>\n'
assert s.count("APP_VERSION = '162.4';") == 1, 'no se encontró la versión 162.4'
s = s.replace("APP_VERSION = '162.4';", "APP_VERSION = '163';")
open(p, 'w', encoding='utf-8').write(s)
print('modo día ok', len(css_dia), 'bytes generados')
