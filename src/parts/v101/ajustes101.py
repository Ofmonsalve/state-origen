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

# 9. Sin "Confiabilidad 83 %": se dice en palabras qué datos faltan
rep("title=\"Qué tan completos están los datos de este periodo\">Confiabilidad ${cd.nivel.toLowerCase()}${cd.items.length ? ' · ' + num(Math.round(cd.score)) + '%' : ''}</button>`;",
    "title=\"Qué datos faltan para que las cifras de este periodo sean exactas\">${faltanTexto101(cd)}</button>`;")
rep("frases.push(`La confiabilidad de los datos es <b>${cd.nivel.toLowerCase()}</b>; revise Análisis › Control y calidad del dato antes de decidir.`);",
    "frases.push(`Antes de decidir con estas cifras, complete: <b>${faltan101(cd).map(i => corto101(i.t)).join(', ')}</b>.`);")
rep('<div class="tb-big">${num(Math.round(cd.score))}%</div><div class="hint" style="margin:0;">Confiabilidad ${cd.nivel.toLowerCase()} de las cifras de este periodo</div>',
    '<div class="hint" style="margin:0;">${faltan101(cd).length ? \'Para que las cifras de este periodo sean exactas falta completar lo que aparece abajo.\' : \'Los datos de este periodo están completos.\'}</div>')
# 10. Semilla del mercado al día (para la vista previa y la copia en GitHub, que no leen la base en la nube)
import json as _js101, os as _os101
_i = s.find('const PRECIO_FNC_SEMILLA66 = '); _f = s.find('};', _i) + 2
s = s[:_i] + 'const PRECIO_FNC_SEMILLA66 = ' + open(_os101.path.join(_os101.path.dirname(_os101.path.abspath('merge101.py')), 'parts', 'v101', 'mercado_semilla.json')).read().strip() + ';' + s[_f:]
# 11. Bolsa de Nueva York durante el día (la tarea programada anota la cotización del contrato C con su hora)
rep("${delta(dN, v => num(redondear(v, 2)) + ' ¢')}${spark67(HN,", "${delta(dN, v => num(redondear(v, 2)) + ' ¢')}${M.nyVivo ? `<div class=\"m67-l\"><i>Durante el día</i><b>${num(redondear(M.nyVivo, 2))} ¢</b><em>${haceTxt67(M.nyHora)}</em></div>` : ''}${spark67(HN,")
