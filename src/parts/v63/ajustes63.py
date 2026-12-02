# v63 · Identidad Noche en todos los PDF del motor de informes (InformePDF): Geist y Geist Mono incrustadas,
# portada grafito con acento verde pergamino, cifras en mono, paleta nueva en tablas, notas y gráficas.
import re as _re
rep("const APP_VERSION = '62.0';", "const APP_VERSION = '63.0';")
# 1 · Fuentes: Geist (texto) en los mismos nombres internos + Geist Mono (cifras)
_i = s.index("const FUENTES_PDF = "); _j = s.index("\n", _i)
s = s[:_i] + "const FUENTES_PDF = " + P('fuentes63.json') + ";" + s[_j:]
rep("d.addFont('Figtree-ExtraBold.ttf', 'Figtree', 'black');",
    "d.addFont('Figtree-ExtraBold.ttf', 'Figtree', 'black'); if (FUENTES_PDF['GeistMono-Regular']) { d.addFont('GeistMono-Regular.ttf', 'GeistMono', 'normal'); d.addFont('GeistMono-Medium.ttf', 'GeistMono', 'medium'); this.monoOk = true; }")
rep("  f(estilo, tam, color) {", "  fm(estilo, tam, color) { if (!this.monoOk) return this.f(estilo === 'black' || estilo === 'bold' ? 'bold' : estilo, tam, color); this.doc.setFont('GeistMono', estilo === 'normal' || !estilo ? 'normal' : 'medium'); this.doc.setFontSize(tam || 9); this.doc.setTextColor(...(color || PDFC.tinta)); return this; }\n  f(estilo, tam, color) {")
# 2 · Paleta de papel
_i = s.index("const PDFC = {"); _j = s.index("};", _i) + 2
s = s[:_i] + """const PDFC = {
  tinta: [21, 26, 23], tinta2: [72, 82, 76], tenue: [128, 137, 131], linea: [225, 229, 226], lavado: [246, 247, 244], lavado2: [237, 240, 233],
  marca: [86, 104, 52], marcaOsc: [14, 18, 16], marcaMed: [26, 32, 29], oro: [104, 124, 62], oroClaro: [226, 233, 206], cereza: [190, 74, 58],
  ok: [30, 128, 92], alerta: [190, 122, 20], mal: [190, 62, 48], info: [52, 104, 156], blanco: [255, 255, 255],
  okClaro: [224, 242, 234], alertaClaro: [250, 239, 218], malClaro: [249, 229, 225], infoClaro: [227, 237, 247],
  acento: [201, 215, 168], crema: [233, 238, 234], grisOsc: [150, 162, 155], grafito2: [29, 35, 32],
  serie: [[86, 104, 52], [200, 140, 40], [44, 138, 120], [70, 110, 160], [184, 80, 62], [150, 160, 120]]
};""" + s[_j:]
# 3 · Portada grafito
_i = s.index("  /* ---------- Portada (franja superior de la primera página) ---------- */"); _j = s.index("  sello(x, y) {", _i)
s = s[:_i] + """  /* ---------- Portada: franja grafito con acento verde pergamino (identidad Noche) ---------- */
  portada(o) {
    o = Object.assign({}, this.o, o || {}); const d = this.doc, W = this.W, M = this.M; const a5 = o.formato === 'a5'; const alto = Math.max(o.alto || 54, a5 ? 46 : 54);
    this.fill(PDFC.marcaOsc); d.rect(0, 0, W, alto, 'F'); this.relieveDecorativo(W * 0.46, 0, W * 0.54, alto);
    this.fill(PDFC.acento); d.rect(0, alto, W, 0.7, 'F');
    this.sello(M, 10.5); this.espaciado(1.1); this.f('bold', 7, PDFC.acento); this.texto('STATE ORIGEN', M + 10.5, 13.9); this.espaciado(0);
    this.f('normal', 6.6, PDFC.grisOsc); this.texto('Gestión integral de finca cafetera', M + 10.5, 17.4);
    const der = a5 ? 44 : 70; const anchoTit = W - 2 * M - der; this.f('bold', 22); const tamT = this.ajustar(o.titulo, anchoTit, 22, 14);
    this.f('normal', 8.8); const sub = this.partir(o.subtitulo || '', anchoTit).slice(0, 2); const yT = alto - 11 - sub.length * 4.2;
    this.f('bold', tamT, PDFC.crema); this.texto(o.titulo, M, yT); this.f('normal', 8.8, PDFC.grisOsc); this.texto(sub, M, yT + 6.2);
    /* columna derecha: ficha del documento */
    const xr = this.x1, xl = xr - der + 6; this.draw(PDFC.grafito2, 0.3); d.line(xl - 6, 11, xl - 6, alto - 9);
    this.f('bold', 9, PDFC.crema); this.texto(this.finca.nombre || 'Finca', xr, 14, { align: 'right' });
    this.f('normal', 6.8, PDFC.grisOsc); this.texto([this.finca.vereda && 'Vereda ' + this.finca.vereda, this.finca.municipio, this.finca.departamento].filter(Boolean).join(' · ') || ' ', xr, 17.8, { align: 'right' });
    if (this.finca.altitud) { this.fm('normal', 6.6, PDFC.grisOsc); this.texto(num(this.finca.altitud) + ' msnm' + (this.finca.areaTotal ? ' · ' + num(this.finca.areaTotal) + ' ha' : ''), xr, 21.3, { align: 'right' }); }
    let yy = Math.max(alto - 22, 27);
    if (o.periodo) { this.espaciado(0.7); this.f('bold', 5.8, PDFC.acento); this.texto('PERIODO', xr, yy, { align: 'right' }); this.espaciado(0); this.f('medium', 8.8, PDFC.crema); this.ajustar(o.periodo, der - 6, 8.8, 6.5); this.texto(o.periodo, xr, yy + 4.4, { align: 'right' }); yy += 10; }
    this.espaciado(0.7); this.f('bold', 5.8, PDFC.acento); this.texto('EMITIDO', xr, yy, { align: 'right' }); this.espaciado(0); this.fm('normal', 7, PDFC.grisOsc); this.texto(fechaPDF(this.emitido) + ' · ' + this.ref, xr, yy + 4, { align: 'right' });
    this.y = alto + 11; this.pag1 = true; return this;
  }
""" + s[_j:]
rep("  sello(x, y) { const d = this.doc; this.draw(PDFC.oro, 0.45);", "  sello(x, y) { const d = this.doc; this.draw(PDFC.acento, 0.45);")
rep("const c = [24 + i * 2.2, 70 + i * 1.6, 49 + i * 1.2];", "const c = [24 + i * 2.4, 31 + i * 2.6, 27 + i * 2.2];")
# 4 · Cabecera de páginas siguientes y pie
rep("const d = this.doc; this.espaciado(0.8); this.f('bold', 6.4, PDFC.oro); this.texto('STATE ORIGEN', this.M, 11); this.espaciado(0);",
    "const d = this.doc; this.fill(PDFC.marcaOsc); d.rect(0, 0, this.W, 1.6, 'F'); this.espaciado(0.8); this.f('bold', 6.4, PDFC.oro); this.texto('STATE ORIGEN', this.M, 11); this.espaciado(0);")
rep("this.f('bold', 7, PDFC.tinta); this.texto(i + ' / ' + n, this.W - this.M, y, { align: 'right' }); }",
    "this.fm('medium', 7, PDFC.tinta); this.texto(String(i).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'), this.W - this.M, y, { align: 'right' }); this.fill(PDFC.oro); d.rect(this.W - this.M - 14, y - 3.5, 14, 0.5, 'F'); }")
# 5 · Secciones: número en mono
rep("if (n) { this.espaciado(0.6); this.f('black', 7.5, PDFC.oro); this.texto(String(n).padStart(2, '0'), this.x0, this.y); this.espaciado(0); }",
    "if (n) { this.fm('medium', 8, PDFC.oro); this.texto(String(n).padStart(2, '0'), this.x0, this.y); }")
rep("this.f('bold', 13, PDFC.tinta); this.texto(titulo, this.x0 + (n ? 8 : 0), this.y + 0.2);", "this.f('bold', 13.5, PDFC.tinta); this.texto(titulo, this.x0 + (n ? 8.5 : 0), this.y + 0.2);")
rep("this.y += 3; this.draw(PDFC.tinta, 0.35); d.line(this.x0, this.y, this.x0 + 14, this.y);", "this.y += 3; this.draw(PDFC.oro, 0.5); d.line(this.x0, this.y, this.x0 + 14, this.y);")
# 6 · Indicadores: tarjeta blanca con filete, cifra en mono
rep("this.fill(PDFC.lavado); d.roundedRect(x, y, w, h, 1.8, 1.8, 'F'); this.fill(tono); d.rect(x, y + 4, 0.9, h - 8, 'F');",
    "this.fill(PDFC.lavado); d.roundedRect(x, y, w, h, 2, 2, 'F'); this.draw(PDFC.linea, 0.2); d.roundedRect(x, y, w, h, 2, 2, 'S'); this.fill(tono); d.rect(x + 4.5, y + 3, 6, 0.6, 'F');")
rep("this.espaciado(0.3); this.f('bold', 6.3, PDFC.tenue); this.ajustar(String(k.t).toUpperCase(), w - 12, 6.3, 5); this.texto(String(k.t).toUpperCase(), x + 4.5, y + 6.2); this.espaciado(0);",
    "this.f('medium', 7, PDFC.tenue); this.ajustar(String(k.t), w - 9, 7, 5.5); this.texto(String(k.t), x + 4.5, y + 7.6);")
rep("this.f('black', 14, PDFC.tinta); this.ajustar(k.v, w - 8, 14, 9); this.texto(k.v, x + 4.5, y + 14.2);",
    "this.fm('normal', 14.5, PDFC.tinta); this.ajustar(k.v, w - 8, 14.5, 9); this.texto(k.v, x + 4.5, y + 15);")
# 7 · Tablas: cifras alineadas a la derecha en mono; cabecera con filete fino
rep("this.f(c.b || total ? 'bold' : (i === 0 && o.primeraFuerte ? 'medium' : 'normal'), c.tam || fs, c.color ? PDFC[c.color] : (c.suave ? PDFC.tenue : PDFC.tinta)); this.texto(ls[i], x, this.y + pad + fs * 0.33, { align: a }); });",
    "const fx = (a === 'right' && /^[\\s$−\\-+0-9.,%]+(\\s?(kg|h|M|mil|ha|d|%))?$/.test(String(c.t == null ? '' : c.t))) ? 'fm' : 'f'; this[fx](c.b || total ? (fx === 'fm' ? 'medium' : 'bold') : (i === 0 && o.primeraFuerte ? 'medium' : 'normal'), (c.tam || fs) - (fx === 'fm' ? 0.4 : 0), c.color ? PDFC[c.color] : (c.suave ? PDFC.tenue : PDFC.tinta)); this.texto(ls[i], x, this.y + pad + fs * 0.33, { align: a }); });")
rep("this.espaciado(0); this.y += 3.4 + (hh - 1) * 2.6 + 2; this.draw(PDFC.tinta2, 0.3); d.line(this.x0, this.y, this.x1, this.y); this.y += 0.6; };",
    "this.espaciado(0); this.y += 3.4 + (hh - 1) * 2.6 + 2; this.draw(PDFC.tinta, 0.35); d.line(this.x0, this.y, this.x1, this.y); this.y += 0.6; };")
# 8 · Gráficas: rejilla punteada y números de eje en mono
rep("E.t.forEach(t => { const yy = yv(t); this.draw(t === 0 ? PDFC.tinta2 : PDFC.linea, t === 0 ? 0.3 : 0.15); d.line(x0, yy, x1, yy); this.f('normal', 6.2, PDFC.tenue);",
    "E.t.forEach(t => { const yy = yv(t); this.draw(t === 0 ? PDFC.tinta2 : PDFC.linea, t === 0 ? 0.3 : 0.18); if (t !== 0) d.setLineDashPattern([0.6, 0.9], 0); d.line(x0, yy, x1, yy); d.setLineDashPattern([], 0); this.fm('normal', 5.9, PDFC.tenue);")
rep("this.f('bold', 8, PDFC.tinta); this.texto(it.vt != null ? it.vt : num(it.v), this.x1, y + 3.4, { align: 'right' }); this.y += fila + (it.s ? 2.4 : 0); });",
    "this.fm('medium', 7.8, PDFC.tinta); this.texto(it.vt != null ? it.vt : num(it.v), this.x1, y + 3.4, { align: 'right' }); this.y += fila + (it.s ? 2.4 : 0); });")
rep("if (o.centro) { this.f('black', 11, PDFC.tinta);", "if (o.centro) { this.fm('medium', 11, PDFC.tinta);")
# 9 · Portada a página completa y sus añadidos (v25+): de verde monte a grafito; dorado → verde pergamino sobre lo oscuro
_a = s.index("const FONDO_A = [12, 44, 30], FONDO_B = [6, 26, 18];"); _b = s.index("P.agregarGlosario = function ()", _a)
_seg = s[_a:_b]
for _x, _y in [('[12, 44, 30]', '[17, 21, 19]'), ('[6, 26, 18]', '[8, 11, 10]'), ('[22, 66, 46]', '[26, 32, 29]'), ('[21, 74, 45]', '[26, 32, 29]'), ('[60, 96, 76]', '[52, 62, 56]'), ('[52, 86, 68]', '[44, 52, 48]'),
               ('[196, 222, 207]', '[169, 180, 173]'), ('[205, 226, 213]', '[180, 190, 184]'), ('[214, 232, 221]', '[200, 208, 203]'), ('[36, 110, 66]', '[86, 104, 52]'), ('[30, 132, 73]', '[30, 128, 92]'),
               ('[36, 138, 61]', '[30, 128, 92]'), ('[232, 246, 236]', '[237, 240, 233]'), ('[238, 220, 182]', '[226, 233, 206]'), ('[178, 205, 189]', '[150, 162, 155]')]:
    _seg = _seg.replace(_x, _y)
def _oscuro(seg, inicio):
    i = seg.find(inicio)
    if i < 0: raise Exception('no ' + inicio[:40])
    j = seg.find("\n  P.", i + 10); j = len(seg) if j < 0 else j
    return seg[:i] + seg[i:j].replace('PDFC.oro', 'PDFC.acento') + seg[j:]
_seg = _oscuro(_seg, "  P.portada = function (o) {\n    o = Object.assign({}, this.o, o || {}); if (o.alto")
s = s[:_a] + _seg + s[_b:]
_i = s.index("if (this.portadaCompleta) { d.setPage(1); const secs"); _j = s.index("\n", _i); s = s[:_i] + s[_i:_j].replace('PDFC.oro', 'PDFC.acento') + s[_j:]
_i = s.index("  P.portada = function (o) { this._txt = [];"); _j = s.index("\n  P.", _i + 10); s = s[:_i] + s[_i:_j].replace('PDFC.oro', 'PDFC.acento') + s[_j:]
_i = s.index("  P.pie = function () { const d = this.doc; if (this.portadaCompleta && this._kpisPortada"); _j = s.index("\n  P.", _i + 10); s = s[:_i] + s[_i:_j].replace('PDFC.oro', 'PDFC.acento') + s[_j:]
# 10 · La paleta «Apple» de la v28 pisaba la del motor: se reemplaza por la Noche de papel
_i = s.index("Object.assign(PDFC, { tinta: [29, 29, 31]"); _j = s.index("});", _i) + 3
s = s[:_i] + """Object.assign(PDFC, { tinta: [21, 26, 23], tinta2: [72, 82, 76], tenue: [128, 137, 131], linea: [225, 229, 226], lavado: [247, 248, 245], lavado2: [239, 242, 235],
  marca: [86, 104, 52], marcaOsc: [21, 26, 23], marcaMed: [52, 62, 56], oro: [104, 124, 62], oroClaro: [226, 233, 206], acentoClaro: [190, 204, 160],
  ok: [30, 128, 92], alerta: [190, 122, 20], mal: [190, 62, 48], info: [52, 104, 156], okClaro: [228, 243, 236], alertaClaro: [250, 239, 218], malClaro: [249, 229, 225], infoClaro: [227, 237, 247],
  serie: [[86, 104, 52], [200, 140, 40], [44, 138, 120], [70, 110, 160], [184, 80, 62], [150, 160, 120]] });""" + s[_j:]
