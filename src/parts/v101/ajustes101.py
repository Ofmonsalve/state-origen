# v101: más rápida y con aspecto propio
# 1. Al guardar ya no se redibujan las 14 pantallas: solo la que está abierta (las demás se dibujan al abrirlas)
rep("[render, renderGestionTablas, renderTrabajadores, renderOperacion, renderFinanzas, renderAnalisis, renderPlaneacion, renderHoy, renderMapa, renderTablero, renderSueloClima, renderDisenos, renderAgronomia, renderComercial].forEach(",
    "rendersActivos101().forEach(")
# 2. Textura del terreno: generador que se puede calcular por partes, con resolución variable
rep("function texturaReal(fincaId) {", "function* texGen101(fincaId, resol, soloClave) {")
rep("  if (TEX_REAL.has(key)) return TEX_REAL.get(key);\n  const caja = cajaRealFinca(fincaId);", "  if (soloClave) return key;\n  const caja = cajaRealFinca(fincaId);")
rep("const mpp = Math.max(0.14, Math.max(ancho, alto) / 2200);", "const mpp = Math.max(0.14, Math.max(ancho, alto) / (resol || 2200));")
rep("for (let j = 0; j < h; j++) { const y = caja.y1 - (j + 0.5) * mpp;", "for (let j = 0; j < h; j++) { if ((j & 7) === 7) yield 0; const y = caja.y1 - (j + 0.5) * mpp;")
rep("const res = { cv, caja, mpp }; TEX_REAL.set(key, res); if (TEX_REAL.size > 4) TEX_REAL.delete(TEX_REAL.keys().next().value); return res;", "return { cv, caja, mpp };")
# 3. Los ajustes visuales posteriores al dibujo recorren solo la pantalla abierta
rep("pase27(document.getElementById('content')); actualizarInsignias27();", "pase27(raizPase101()); actualizarInsignias27();")
# 4. Sin animación de cambio de pantalla (se sentía lenta)
rep("if (!document.startViewTransition || RED58() || document.hidden) return _sv58.apply(self, args);", "return _sv58.apply(self, args);")
# 5. Dos familias tipográficas en lugar de siete
rep('<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700;800&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,400&display=swap" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@500;600;700&display=swap" rel="stylesheet">')
# 6. Al abrir, la cosecha no se dibuja si no es la pantalla abierta
rep("  try { render(); } catch(e) { console.warn('render inicial falló:', e); }", "  try { codigosAlDia(); if (location.hash.slice(1) === 'panel') render(); } catch(e) { console.warn('render inicial falló:', e); }")
# 7. Sin cifras que "cuentan" ni efectos de entrada: los números aparecen de una vez
rep("const RED58 = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };", "const RED58 = () => true;")
# 8. Sin pastillas: los rótulos y botones redondeados al máximo pasan a esquinas moderadas (puntos, interruptores y avatares quedan redondos)
import re as _re101
def _pill101(m):
    sel, body = m.group(1), m.group(2)
    if _re101.search(r'dot|punto|knob|sw|toggle|interr|avatar|av\d|sl100|circ|bola|thumb|::-webkit|range', sel, _re101.I): return m.group(0)
    return sel + '{' + _re101.sub(r'border-radius:\s*999px', 'border-radius:7px', body) + '}'
_ini, _fin = s.find('<style'), s.rfind('</style>')
s = s[:_ini] + _re101.sub(r'([^{}]+)\{([^{}]*)\}', _pill101, s[_ini:_fin]) + s[_fin:]
