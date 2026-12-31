/* ================= v161 · Folio de origen: el sistema editorial de todos los informes y documentos =================
   Cada informe es un folio del atlas de la finca, construido como un instrumento de medición, con el mismo lenguaje del Mirador:
   la tierra en oro, lo vivo en menta, lo urgente en coral; nombres en Instrument Serif, cifras en Geist Mono, rótulos pequeños
   en mayúsculas. Portada en grafito con curvas de nivel y la finca en un visor; páginas internas en papel blanco con regla de
   medición al margen; lectura ejecutiva con la conclusión del informe; tablas, notas y gráficas con el mismo trazo.
   Solo cambia cómo se dibujan los informes: ningún dato guardado cambia. */
(function () {
  if (typeof InformePDF === 'undefined') return;
  try { if (typeof FUENTES_PDF !== 'undefined' && typeof SERIF161 !== 'undefined') Object.assign(FUENTES_PDF, SERIF161); } catch (e) {}
  /* Paleta impresa del Mirador (papel claro) */
  Object.assign(PDFC, {
    tinta: [16, 22, 28], tinta2: [70, 82, 93], tenue: [126, 137, 147], linea: [222, 226, 230], lavado: [246, 247, 248], lavado2: [237, 240, 242],
    marca: [18, 118, 101], marcaOsc: [11, 15, 19], marcaMed: [30, 38, 47], oro: [166, 114, 30], oroClaro: [246, 237, 218], cereza: [176, 92, 62],
    menta: [12, 140, 119], mentaClaro: [222, 242, 236], coral: [196, 70, 58], ambar: [176, 116, 14], acero: [62, 92, 120],
    ok: [14, 130, 108], alerta: [176, 116, 14], mal: [196, 70, 58], info: [56, 94, 132], blanco: [255, 255, 255],
    okClaro: [224, 242, 236], alertaClaro: [249, 239, 216], malClaro: [250, 230, 226], infoClaro: [230, 237, 245],
    acento: [166, 114, 30], acentoClaro: [233, 214, 172], crema: [236, 240, 242], grisOsc: [150, 162, 172], grafito2: [30, 38, 47],
    serie: [[166, 114, 30], [12, 140, 119], [58, 80, 104], [196, 70, 58], [128, 156, 178], [206, 170, 108]]
  });
  Object.assign(TONO_PDF, { menta: ['menta', 'mentaClaro'], coral: ['coral', 'malClaro'] });
  const C = PDFC;
  /* Noche (portada y bandas) */
  const N = { fondo: [10, 14, 18], panel: [17, 23, 29], linea: [36, 46, 56], linea2: [52, 64, 76], tx: [234, 240, 243], tx2: [158, 170, 180], tx3: [104, 116, 126],
    oro: [233, 199, 126], menta: [92, 225, 198], coral: [242, 118, 107], ambar: [242, 180, 80] };
  const TONO_N = { ok: N.menta, menta: N.menta, mal: N.coral, coral: N.coral, alerta: N.ambar, info: [150, 190, 230], oro: N.oro, marca: N.menta };
  const P = InformePDF.prototype;
  const n0_ = v => (typeof n0 === 'function' ? n0(v) : (+v || 0));
  const ubic = f => [f.vereda && 'Vereda ' + f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');

  /* ---------- Tipografía ---------- */
  P.serif = function (estilo, tam, color) {
    if (!this._serif) { try { if (typeof FUENTES_PDF !== 'undefined' && FUENTES_PDF['InstrumentSerif-Regular'] && this.uni) {
      const vfs = this.doc.existsFileInVFS ? this.doc.existsFileInVFS('InstrumentSerif-Regular.ttf') : false;
      if (!vfs) { this.doc.addFileToVFS('InstrumentSerif-Regular.ttf', FUENTES_PDF['InstrumentSerif-Regular']); this.doc.addFileToVFS('InstrumentSerif-Italic.ttf', FUENTES_PDF['InstrumentSerif-Italic']); }
      this.doc.addFont('InstrumentSerif-Regular.ttf', 'InstrumentSerif', 'normal'); this.doc.addFont('InstrumentSerif-Italic.ttf', 'InstrumentSerif', 'italic'); this._serif = 1; } else this._serif = -1; } catch (e) { this._serif = -1; } }
    if (this._serif === 1) { this.doc.setFont('InstrumentSerif', estilo === 'italic' ? 'italic' : 'normal'); this.doc.setFontSize(tam || 12); this.doc.setTextColor(...(color || C.tinta)); return this; }
    return this.f(estilo === 'italic' ? 'normal' : 'bold', tam, color);
  };
  /* Rótulo pequeño en mayúsculas con espaciado (no pasa por el suavizado de mayúsculas) */
  P.rot = function (s, x, y, o) { o = o || {}; const t = this.t(String(s == null ? '' : s).toLocaleUpperCase('es-CO')); const cs = o.cs == null ? 0.32 : o.cs;
    const w = this.doc.getTextWidth(t) + cs * Math.max(0, t.length - 1); let xx = x; if (o.align === 'right') xx = x - w; else if (o.align === 'center') xx = x - w / 2;
    try { this.doc.text(t, xx, y, { charSpace: cs }); } catch (e) { this.doc.text(t, xx, y); } return w; };
  P.anchoRot = function (s, cs) { const t = this.t(String(s == null ? '' : s).toLocaleUpperCase('es-CO')); cs = cs == null ? 0.32 : cs; return this.doc.getTextWidth(t) + cs * Math.max(0, t.length - 1); };
  P.op161 = function (a) { try { this.doc.setGState(new this.doc.GState({ opacity: a, 'stroke-opacity': a })); } catch (e) {} return this; };
  P.sello = function (x, y, color) { const d = this.doc; this.draw(color || C.oro, 0.42); d.roundedRect(x, y - 0.5, 7.2, 7.2, 1.7, 1.7, 'S'); d.ellipse(x + 3.6, y + 3.1, 1.85, 2.6, 'S'); d.lines([[0.9, 1.1, 0.9, 2.3, 0, 3.4]], x + 3.6, y + 1.4, [1, 1], 'S'); };

  /* ---------- Curvas de nivel generadas a partir del nombre de la finca (siempre las mismas para la misma finca) ---------- */
  function semilla(s) { let h = 2166136261; String(s || 'finca').split('').forEach(ch => { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }); return (h >>> 0) % 2147483646 + 1; }
  function campo(seed) { let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const G = Array.from({ length: 8 }, () => ({ x: rnd() * 1.2 - 0.1, y: rnd() * 0.8 - 0.1, a: (rnd() < 0.25 ? -0.5 : 0.6) + rnd() * 0.8, r: 0.1 + rnd() * 0.22 }));
    const fx = 3 + rnd() * 4, fy = 2 + rnd() * 3; return (x, y) => G.reduce((t, g) => t + g.a * Math.exp(-((x - g.x) ** 2 + (y - g.y) ** 2) / (2 * g.r * g.r)), 0) + 0.12 * Math.sin(x * fx + y * fy); }
  P.curvasNivel = function (x, y, w, h, o) { o = o || {}; const d = this.doc; const f = campo(semilla(o.semilla)); const nx = o.nx || 70, ny = Math.max(8, Math.round(nx * h / w)); const V = []; let mn = Infinity, mx = -Infinity;
    for (let j = 0; j <= ny; j++) { const fila = []; for (let i = 0; i <= nx; i++) { const v = f(i / nx, (j / ny) * (h / w)); fila.push(v); if (v < mn) mn = v; if (v > mx) mx = v; } V.push(fila); }
    const nl = o.niveles || 14; const dx = w / nx, dy = h / ny; this.op161(o.opacidad == null ? 0.5 : o.opacidad);
    for (let k = 0; k < nl; k++) { const L = mn + (mx - mn) * (k + 0.5) / nl; const fuerte = o.cada && k % o.cada === 0; this.draw(fuerte ? (o.colorFuerte || o.color || N.oro) : (o.color || N.oro), fuerte ? (o.grosorFuerte || 0.32) : (o.grosor || 0.16));
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], e = V[j + 1][i]; const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (e > L ? 1 : 0); if (idx === 0 || idx === 15) continue;
        const X = x + i * dx, Y = y + j * dy; const t = (p, q) => (L - p) / ((q - p) || 1e-9);
        const top = [X + dx * t(a, b), Y], der = [X + dx, Y + dy * t(b, c)], abj = [X + dx * t(e, c), Y + dy], izq = [X, Y + dy * t(a, e)];
        const S = { 1: [[izq, abj]], 2: [[abj, der]], 3: [[izq, der]], 4: [[top, der]], 5: [[izq, top], [abj, der]], 6: [[top, abj]], 7: [[izq, top]], 8: [[izq, top]], 9: [[top, abj]], 10: [[izq, abj], [top, der]], 11: [[top, der]], 12: [[izq, der]], 13: [[abj, der]], 14: [[izq, abj]] }[idx];
        (S || []).forEach(sg => d.line(sg[0][0], sg[0][1], sg[1][0], sg[1][1])); } }
    this.op161(1); return this; };
  P.cuadricula161 = function (x, y, w, h, paso, color, op) { const d = this.doc; this.op161(op == null ? 0.18 : op); this.draw(color || N.linea, 0.12);
    for (let xx = x; xx <= x + w + 0.01; xx += paso) d.line(xx, y, xx, y + h); for (let yy = y; yy <= y + h + 0.01; yy += paso) d.line(x, yy, x + w, yy); this.op161(1); return this; };
  function esquinas(R, x, y, w, h, color, l) { const d = R.doc; l = l || 4; R.draw(color, 0.45); [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([a, b, sx, sy]) => { d.line(a, b, a + l * sx, b); d.line(a, b, a, b + l * sy); }); }

  /* ---------- Portada: folio de origen ---------- */
  function franja(o) { const d = this.doc, W = this.W, M = this.M; const chico = W < 160; const h = chico ? 30 : 34;
    this.fill(N.fondo); d.rect(0, 0, W, h, 'F'); this.curvasNivel(W * 0.42, 0, W * 0.58, h, { semilla: this.finca.nombre, opacidad: 0.35, niveles: 10, nx: 40 });
    this.fill(C.oro); d.rect(0, h, W, 0.55, 'F');
    this.sello(M, 7, N.oro); this.fm('medium', 5.6, N.oro); this.rot('State Origen', M + 9.6, 10.8, { cs: 0.6 });
    this.serif('normal', chico ? 9.5 : 11, N.tx); this.texto(this.finca.nombre || '', W - M, 10.8, { align: 'right' }); this.fm('normal', 5.4, N.tx2); this.texto(this.ref, W - M, 14.6, { align: 'right' });
    const tw = W - 2 * M; this.serif('normal', chico ? 17 : 21, N.tx); const tam = this.ajustar(o.titulo, tw, chico ? 17 : 21, 11); this.texto(this.partir(o.titulo, tw)[0], M, h - (chico ? 9.4 : 11));
    const sub = [o.subtitulo, o.periodo].filter(Boolean).join(' · '); if (sub) { this.f('normal', chico ? 6.8 : 7.6, N.tx2); this.texto(this.partir(sub, tw)[0], M, h - (chico ? 4.4 : 5.2)); }
    this.y = h + (chico ? 8 : 10); this.pag1 = true; this.degradadoFranja = true; this._franja161 = true; return this; }
  P.portada = function (o) { this._txt = []; o = Object.assign({}, this.o, o || {}); const d = this.doc, W = this.W, H = this.H, M = this.M;
    if (o.alto || o.formato === 'a5' || W < 200 || o.compacta) return franja.call(this, o);
    this.portadaCompleta = true; const hz = !!this.o.horizontal; const F = this.finca || {};
    this.fill(N.fondo); d.rect(0, 0, W, H, 'F');
    this.cuadricula161(0, 0, W, H, 7, N.menta, 0.035);
    this.curvasNivel(-10, -6, W + 20, H * (hz ? 0.9 : 0.66), { semilla: F.nombre, opacidad: 0.16, niveles: 22, cada: 5, nx: 90, color: N.oro, colorFuerte: N.oro });
    /* barra superior */
    this.sello(M, 10, N.oro); this.fm('medium', 6.4, N.oro); this.rot('State Origen', M + 10.4, 13.4, { cs: 0.8 }); this.f('normal', 6.6, N.tx2); this.texto('Gestión de la finca cafetera, de la cereza a la taza', M + 10.4, 17.4);
    this.serif('normal', 13, N.tx); this.texto(F.nombre || '', W - M, 13.8, { align: 'right' }); this.fm('normal', 5.8, N.tx2); this.texto(ubic(F) || ' ', W - M, 17.6, { align: 'right' });
    this.draw(N.linea2, 0.25); d.line(M, 23, W - M, 23); this.fill(N.oro); d.rect(M, 22.75, 22, 0.5, 'F');
    /* visor con la finca */
    let img = null; if (o.imagen !== false) { try { img = o.imagen || (F.id && typeof imagenMaquetaFinca === 'function' ? imagenMaquetaFinca(F.id, o.capaPortada || 'estructura', 1700, 1050) : null); } catch (e) { img = null; } }
    const vx = hz ? W * 0.5 : M, vy = 31, vw = hz ? W - M - W * 0.5 : W - 2 * M, vh = hz ? H - 31 - 82 : 104;
    this.fill(N.panel); d.rect(vx, vy, vw, vh, 'F');
    if (img) { let iw = vw, ih = vw * 1050 / 1700; if (ih > vh) { ih = vh; iw = vh * 1700 / 1050; } try { d.addImage(img, 'JPEG', vx + (vw - iw) / 2, vy + (vh - ih) / 2, iw, ih, undefined, 'FAST'); } catch (e) {} }
    else { this.curvasNivel(vx, vy, vw, vh, { semilla: (F.nombre || '') + 'v', opacidad: 0.7, niveles: 16, cada: 4, nx: 60, color: N.linea2, colorFuerte: N.oro, grosorFuerte: 0.28 }); }
    this.draw(N.linea2, 0.25); d.rect(vx, vy, vw, vh, 'S'); esquinas(this, vx - 1.6, vy - 1.6, vw + 3.2, vh + 3.2, N.oro, 4.5);
    this.fm('normal', 5.2, N.tx2); this.rot('Visor · ' + (img ? 'la finca sobre su forma real' : 'relieve de referencia'), vx + 2.6, vy + vh + 5.2, { cs: 0.4 });
    const pos = [F.altitud && num(F.altitud) + ' msnm', F.areaTotal && num(F.areaTotal) + ' ha'].filter(Boolean).join('  ·  '); if (pos) this.rot(pos, vx + vw - 2.6, vy + vh + 5.2, { align: 'right', cs: 0.4 });
    /* título */
    const tx = M, tw = hz ? W * 0.5 - M - 10 : W - 2 * M; let y = hz ? 46 : vy + vh + 20;
    this.fm('medium', 6.2, N.oro); this.rot('Folio de origen  ·  ' + this.ref, tx, y, { cs: 0.7 }); y += 12;
    const tMax = hz ? 30 : 38; this.serif('normal', tMax, N.tx); const tamT = this.ajustar(o.titulo, tw, tMax, 22); const lt = this.partir(o.titulo, tw).slice(0, hz ? 3 : 2);
    lt.forEach((l, i) => { this.serif('normal', tamT, N.tx); this.texto(l, tx, y); y += i < lt.length - 1 ? tamT * 0.42 : tamT * 0.24; });
    y += 2.5; this.serif('italic', hz ? 12 : 13.5, N.tx2); const ls = this.partir(o.subtitulo || '', tw * 0.94).slice(0, 2); ls.forEach(l => { this.texto(l, tx, y); y += 5.6; });
    this.fill(N.oro); d.rect(tx, y + 1.2, 24, 0.6, 'F'); this._yLibre = y + 4;
    /* posiciones para terminar la portada al final (cifras e índice) */
    this._cov161 = { kY: H - (hz ? 74 : 96), fY: H - (hz ? 44 : 60), hz };
    this.f('normal', 6.1, N.tx3); this.texto('Documento generado con los datos registrados en State Origen. Las referencias técnicas y tributarias son orientativas: confírmelas con su agrónomo o contador.', M, H - 9);
    this.fm('normal', 5.4, N.tx3); this.rot(this.ref, W - M, H - 9, { align: 'right', cs: 0.4 });
    this.secciones = []; d.addPage(); this.cabeceraContinua(); this.pag1 = false; return this; };

  function finPortada() { const d = this.doc, W = this.W, M = this.M; const cv = this._cov161; if (!cv) return; const cw = W - 2 * M; const F = this.finca || {};
    /* franja de cifras */
    const K = (this._kpisPortada && this._kpisPortada.length ? this._kpisPortada : (this._k33 || [])).filter(k => k && k.v).slice(0, 4);
    let kY = Math.max(cv.kY, (this._yLibre || 0) + 6);
    if (K.length) { const w = cw / K.length; this.draw(N.linea2, 0.25); d.line(M, kY, W - M, kY);
      K.forEach((k, j) => { const x = M + j * w, px = x + (j ? 4 : 0), aw = w - (j ? 6 : 2); if (j) { this.draw(N.linea, 0.25); d.line(x, kY + 3, x, kY + 21); }
        const tc = TONO_N[k.tono] || N.oro; this.fill(tc); d.circle(px + 0.9, kY + 5.4, 0.85, 'F');
        this.fm('normal', 5.2, N.tx2); const lab = String(k.t || ''); let lt = lab; while (lt.length > 4 && this.anchoRot(lt, 0.35) > aw - 4) lt = lt.slice(0, -2); if (lt !== lab) lt = lt.replace(/\s+\S*$/, '') + '…'; this.rot(lt, px + 3.2, kY + 6.2, { cs: 0.35 });
        const v = String(k.v); this.fm('medium', 15, k.tono === 'mal' ? N.coral : k.tono === 'alerta' ? N.ambar : N.tx); this.ajustar(v, aw, 15, 8.5); this.texto(v, px, kY + 14.6);
        if (k.s) { this.f('normal', 6.2, N.tx2); this.texto(this.partir(String(k.s), aw)[0], px, kY + 19.6); } }); }
    /* ficha e índice */
    const fY = Math.max(cv.fY, kY + 30); const S = (this.secciones || []).filter(x => x.titulo); const conIdx = S.length >= 3; const fw = conIdx ? cw * 0.5 - 6 : cw; const ix = M + cw * 0.5 + 6, iw = cw * 0.5 - 6;
    const info = [['Finca', F.nombre || '—'], ['Ubicación', ubic(F) || '—'], ['Periodo', this.o.periodo || 'Datos a la fecha de emisión'], ['Emitido', fechaLarga(this.emitido)],
      ['Altitud y área', [F.altitud && num(F.altitud) + ' msnm', F.areaTotal && num(F.areaTotal) + ' ha'].filter(Boolean).join(', ') || '—'], ['Referencia', this.ref]];
    const nc = conIdx ? 2 : 3, cwI = fw / nc; this.draw(N.linea2, 0.25); d.line(M, fY - 5, M + fw, fY - 5);
    info.forEach((p, i) => { const x = M + (i % nc) * cwI, yy = fY + Math.floor(i / nc) * 11.5; this.fm('normal', 5, N.tx3); this.rot(p[0], x, yy, { cs: 0.35 }); this.f('medium', 7.6, N.tx); this.texto(this.partir(p[1], cwI - 3).slice(0, 2), x, yy + 4.2); });
    if (conIdx) { this.draw(N.linea2, 0.25); d.line(ix, fY - 5, ix + iw, fY - 5); this.fm('medium', 5.4, N.oro); this.rot('Contenido', ix, fY, { cs: 0.5 });
      const lh = 4.5, maxR = Math.max(2, Math.floor((this.H - 15 - (fY + 4.5)) / lh)); const L = S.slice(0, maxR);
      L.forEach((s0, i) => { const y = fY + 5.4 + i * lh; this.fm('normal', 5.8, N.oro); this.texto(String(s0.n || i + 1).padStart(2, '0'), ix, y); const t = this.partir(s0.titulo, iw - 22)[0]; this.f('normal', 7, N.tx); this.texto(t, ix + 6.4, y);
        const wt = this.ancho(t); this.fm('normal', 6, N.tx2); const pg = String(this.portadaCompleta ? s0.pag - 1 : s0.pag).padStart(2, '0'); this.texto(pg, ix + iw, y, { align: 'right' });
        this.draw(N.linea, 0.2); d.setLineDashPattern([0.3, 1.1], 0); d.line(ix + 6.4 + wt + 2, y - 0.5, ix + iw - 6, y - 0.5); d.setLineDashPattern([], 0); }); } }

  /* ---------- Páginas internas: cabecera, regla de medición y pie ---------- */
  P.cabeceraContinua = function () { const d = this.doc, M = this.M; this.regla161();
    this.sello(M, 7.4); this.fm('medium', 5.6, C.oro); const w0 = this.rot('State Origen', M + 9.6, 11, { cs: 0.6 });
    const xa = M + 9.6 + w0 + 3.4; const der = String(this.seccionActual || ''); this.fm('normal', 5.2, C.tenue); const wd = der ? this.anchoRot(der.slice(0, 48), 0.35) : 0;
    this.f('normal', 7.2, C.tinta2); this.texto(this.partir(this.o.titulo || '', Math.max(30, this.x1 - xa - wd - 8))[0], xa, 11);
    if (der) { this.fm('normal', 5.2, C.tenue); this.rot(der.slice(0, 48), this.x1, 11, { align: 'right', cs: 0.35 }); }
    this.draw(C.linea, 0.25); d.line(M, 14.4, this.x1, 14.4); this.fill(C.oro); d.rect(M, 14.15, 18, 0.5, 'F'); this.y = 24; };
  P.regla161 = function () { const d = this.doc; const x = Math.max(4.2, this.M * 0.36); this.draw(C.linea, 0.18); let k = 0;
    for (let y = 24; y <= this.H - 22; y += 5, k++) d.line(x, y, x + (k % 5 === 0 ? 2.4 : 1.2), y); };
  P.pie = function () { const d = this.doc; const n = d.getNumberOfPages();
    if (this.portadaCompleta) { d.setPage(1); try { finPortada.call(this); } catch (e) { if (typeof dlog === 'function') dlog('✗ portada: ' + e.message, 'err'); } }
    const tot = this.portadaCompleta ? n - 1 : n;
    for (let i = this.portadaCompleta ? 2 : 1; i <= n; i++) { d.setPage(i); const y = this.H - 9.2, M = this.M, W = this.W;
      this.draw(C.linea, 0.2); d.line(M, y - 4.2, W - M, y - 4.2); this.fill(C.oro); d.rect(W - M - 16, y - 4.45, 16, 0.5, 'F');
      this.f('medium', 6.6, C.tinta2); this.texto(this.partir([this.finca.nombre, this.o.titulo].filter(Boolean).join('  ·  '), W - 2 * M - 34)[0], M, y);
      this.f('normal', 5.9, C.tenue); this.texto(this.partir(this.o.pieNota || ('Generado el ' + fechaLarga(this.emitido) + ' con los datos de State Origen · referencia ' + this.ref), W - 2 * M - 34)[0], M, y + 3.2);
      const k = this.portadaCompleta ? i - 1 : i; this.fm('medium', 7, C.tinta); this.texto(String(k).padStart(2, '0') + ' / ' + String(tot).padStart(2, '0'), W - M, y, { align: 'right' }); }
    d.setPage(n); };

  /* ---------- Secciones y subtítulos ---------- */
  P.seccion = function (n, titulo, desc) { this.asegPortada161(); const d = this.doc; if (this.y > this.H * 0.72) this.nuevaPagina(); else this.asegurar(desc ? 42 : 32); if (this.y > 30) this.y += 5;
    this.seccionActual = titulo; (this.secciones = this.secciones || []).push({ n, titulo, desc, pag: d.getCurrentPageInfo().pageNumber });
    const y0 = this.y; const chico = this.W < 160;
    if (n) { this.fm('medium', 7, C.oro); const w = this.rot(String(n).padStart(2, '0'), this.x0, y0, { cs: 0.4 }); this.draw(C.oro, 0.45); d.line(this.x0 + w + 2.4, y0 - 1.15, this.x0 + w + 14, y0 - 1.15); }
    let y = y0 + (n ? 9.2 : 4); const ts = chico ? 17 : 23; this.serif('normal', ts, C.tinta); const lt = this.partir(titulo, this.cw).slice(0, 2); lt.forEach((l, i) => { this.serif('normal', ts, C.tinta); this.texto(l, this.x0, y + i * ts * 0.4); }); y += (lt.length - 1) * ts * 0.4 + 5;
    if (desc) { this.f('normal', 8.6, C.tinta2); const dl = this.partir(desc, this.cw * 0.86).slice(0, 4); this.texto(dl, this.x0, y + 1.2); y += dl.length * 4 + 2.4; }
    this.draw(C.tinta, 0.35); d.line(this.x0, y, this.x1, y); this.y = y + 6.5;
    this._sec28 = { pag: d.getCurrentPageInfo().pageNumber, y0: y0 - 6.5, y1: this.y, n, titulo, desc }; return this; };
  P.subtitulo = function (s, der) { this.asegurar(13); this.f('bold', 9.4, C.tinta); const w = this.ancho(s); this.texto(s, this.x0, this.y);
    if (der) { this.fm('normal', 5.4, C.tenue); this.rot(this.partir(der, Math.max(20, this.cw - w - 8))[0], this.x1, this.y, { align: 'right', cs: 0.3 }); } this.y += 5.4; return this; };

  P.asegPortada161 = function () { if (this.pag1 || this.portadaCompleta || this._franja161 || this._sinPortada161) return; try { if (this.doc.getNumberOfPages() === 1 && this.y <= this.M + 0.01) franja.call(this, Object.assign({}, this.o)); else this._sinPortada161 = true; } catch (e) { this._sinPortada161 = true; } };
  /* ---------- Instrumentos (cifras clave) ---------- */
  function chispa(R, x, y, w, h, vals, color) { const v = (vals || []).map(n0_).filter(a => isFinite(a)); if (v.length < 2) return; const mn = Math.min(...v), mx = Math.max(...v), rg = (mx - mn) || 1; const d = R.doc;
    R.draw(color, 0.45); for (let i = 1; i < v.length; i++) d.line(x + (i - 1) / (v.length - 1) * w, y + h - (v[i - 1] - mn) / rg * h, x + i / (v.length - 1) * w, y + h - (v[i] - mn) / rg * h);
    R.fill(color); d.circle(x + w, y + h - (v[v.length - 1] - mn) / rg * h, 0.6, 'F'); }
  function kpisDraw(items, cols) { items = (items || []).filter(Boolean); if (!items.length) return this; cols = cols || Math.min(4, items.length); const w = this.cw / cols, h = 22.5, d = this.doc;
    for (let i = 0; i < items.length; i += cols) { this.asegurar(h + 4); const y = this.y; this.draw(C.tinta, 0.4); d.line(this.x0, y, this.x1, y);
      items.slice(i, i + cols).forEach((k, j) => { const x = this.x0 + j * w; if (j > 0) { this.draw(C.linea, 0.22); d.line(x, y + 3, x, y + h - 2.4); } const px = x + (j > 0 ? 3.6 : 0), aw = w - (j > 0 ? 5.6 : 2.4);
        const tc = k.tono === 'mal' ? C.coral : k.tono === 'alerta' ? C.ambar : k.tono === 'ok' ? C.menta : k.tono === 'info' ? C.acero : C.oro;
        this.fill(tc); d.circle(px + 0.8, y + 4.6, 0.75, 'F'); this.fm('normal', 5.2, C.tenue); const lab = String(k.t || ''); let lt = lab; while (lt.length > 4 && this.anchoRot(lt, 0.3) > aw - 4) lt = lt.slice(0, -2); if (lt !== lab) lt = lt.replace(/\s+\S*$/, '') + '…'; this.rot(lt, px + 3, y + 5.4, { cs: 0.3 });
        const col = k.tono === 'mal' ? C.coral : k.tono === 'alerta' ? C.ambar : C.tinta; const v = String(k.v == null ? '—' : k.v); const conChispa = Array.isArray(k.serie) && k.serie.length > 1; const awv = conChispa ? aw - 15 : aw;
        this.fm('medium', 15.5, col); this.ajustar(v, awv, 15.5, 8.5); if (this.ancho(v) > awv) { this.f('bold', 8.2, col); this.texto(this.partir(v, awv).slice(0, 2), px, y + 11.4); } else this.texto(v, px, y + 14);
        if (conChispa) chispa(this, px + aw - 13, y + 8.6, 12, 5.6, k.serie, tc);
        if (k.s) { const sc = k.stono ? (C[{ ok: 'ok', mal: 'mal', alerta: 'alerta' }[k.stono] || 'info']) : C.tinta2; this.f(k.stono ? 'medium' : 'normal', 6.6, sc); this.texto(this.partir(String(k.s), aw)[0], px, y + 19.2); } });
      this.y += h + 2; }
    this.y += 2; return this; }
  P.kpis = function (items, cols) { this.asegPortada161(); if (!this._kpisPortada && this.portadaCompleta) this._kpisPortada = (items || []).filter(k => k && k.v).slice(0, 4);
    if (!this._res33 && this.portadaCompleta) { this._k33 = this._k33 || []; (items || []).forEach(k => { if (k && k.v && k.t && !this._k33.some(z => z.t === k.t)) this._k33.push(Object.assign({ sec: this.seccionActual }, k)); }); }
    return kpisDraw.call(this, items, cols); };

  /* ---------- Notas: la palabra dice la prioridad ---------- */
  const PRIO = { mal: ['coral', 'Urgente'], alerta: ['ambar', 'Revisar'], ok: ['menta', 'Bien'], info: ['acero', 'Nota'], marca: ['menta', 'Nota'], oro: ['oro', 'Nota'] };
  function notaDraw(s, tono, titulo, lado) { const [ck, palabra] = PRIO[tono] || PRIO.info; const col = C[ck]; const ind = 23; const anchoT = this.cw - ind - 4 - (lado ? 34 : 0);
    this.f('bold', 8.8); const lt = titulo ? this.partir(titulo, anchoT).slice(0, 2) : []; this.f('normal', 8.4); const ls = this.partir(String(s || ''), anchoT); const h = ls.length * 3.9 + lt.length * 4.4 + (lt.length ? 0.5 : 0) + 7;
    this.asegurar(h + 3); const d = this.doc, y = this.y; this.fill(mezclarPDF(col, C.blanco, 0.93)); d.rect(this.x0, y, this.cw, h, 'F'); this.fill(col); d.rect(this.x0, y, 0.9, h, 'F');
    this.fm('medium', 5.4, col); this.rot(palabra, this.x0 + 4.2, y + 5.6, { cs: 0.45 }); let yy = y + 5.6;
    if (lt.length) { this.f('bold', 8.8, C.tinta); this.texto(lt, this.x0 + ind, yy); yy += lt.length * 4.4 + 0.5; }
    this.f('normal', 8.4, C.tinta2); this.texto(ls, this.x0 + ind, yy); if (lado) { this.fm('normal', 5.2, C.tenue); this.rot(this.partir(lado, 40)[0], this.x1 - 3, y + 5.6, { align: 'right', cs: 0.3 }); }
    this.y = y + h + 5; return this; }
  P.nota = function (s, tono, titulo) { if (!this._res33 && this.portadaCompleta && (tono === 'mal' || tono === 'alerta') && s) (this._n33 = this._n33 || []).push({ s: String(s), tono, titulo, sec: this.seccionActual }); return notaDraw.call(this, s, tono, titulo); };
  P.destacados = function (items, titulo) { if (!items || !items.length) return this; if (titulo) { this.asegurar(16); this.subtitulo(titulo); } items.forEach(it => notaDraw.call(this, it.d || '', it.tono || 'info', it.t)); this.y += 2; return this; };
  P.pastilla = function (txt, x, y, tono, alinear) { const d = this.doc; const [c] = TONO_PDF[tono] || TONO_PDF.marca; this.fm('medium', 5.6); const w = this.anchoRot(txt, 0.3) + 4.4; const xx = alinear === 'right' ? x - w : x;
    this.draw(PDFC[c], 0.3); d.roundedRect(xx, y - 3.3, w, 4.6, 2.3, 2.3, 'S'); this.fm('medium', 5.6, PDFC[c]); this.rot(txt, xx + 2.2, y, { cs: 0.3 }); return w; };

  /* ---------- Pares dato-valor ---------- */
  P.kv = function (pares, cols) { this.asegPortada161(); cols = cols || 2; const gw = (this.cw - (cols - 1) * 9) / cols; const filas = Math.ceil(pares.length / cols);
    for (let r = 0; r < filas; r++) { this.asegurar(8); for (let c = 0; c < cols; c++) { const p = pares[r * cols + c]; if (!p) continue; const x = this.x0 + c * (gw + 9); const val = String(p[1] == null ? '—' : p[1]);
      const mono = /^[\s$−\-+0-9.,%:/]+(\s?(kg|h|M|mil|ha|d|%|msnm|m|cm|plantas|años?))?$/.test(val); const fv = mono ? 'fm' : 'f';
      this[fv](p[2] ? (mono ? 'medium' : 'bold') : 'medium', 8.2); let tam = 8.2; while (tam > 6.2 && this.ancho(val) > gw * 0.66) { tam -= 0.4; this.doc.setFontSize(tam); } const v = this.ancho(val) <= gw * 0.66 ? val : this.partir(val, gw * 0.66)[0];
      this.f('normal', 7.8, C.tenue); this.texto(this.partir(p[0], gw * 0.34)[0], x, this.y); this[fv](p[2] ? (mono ? 'medium' : 'bold') : 'medium', tam, p[3] ? C[p[3]] : C.tinta); this.texto(v, x + gw, this.y, { align: 'right' });
      this.draw(C.linea, 0.18); this.doc.line(x, this.y + 2.3, x + gw, this.y + 2.3); }
      this.y += 6.5; }
    this.y += 2; return this; };

  /* ---------- Tablas ---------- */
  const vacio = v => { const t = (v && typeof v === 'object') ? v.t : v; return t == null || /^\s*(\$\s?0|0|—|-|0 %|0,0 %|)\s*$/.test(String(t)); };
  const NUM = /^[\s$−\-+0-9.,%]+(\s?(kg|h|M|mil|ha|d|%|cargas?|@|g|t|kg\/h|\/kg|\/ha|pl\/ha|\/carga|\/h|kg\/ha))?$/;
  P.tabla161 = function (o) { this.asegPortada161(); o = Object.assign({}, o); let cols = o.cols.slice(); let filas = (o.filas || []).map(f => f.slice()); let total = o.total ? o.total.slice() : null;
    if (filas.length && o.comparar !== false) { const anio = cols.map((c, i) => i > 0 && /^\d{4}$/.test(String(c.t)) && filas.every(f => vacio(f[i])) && (!total || vacio(total[i]))); if (anio.some(Boolean)) { const quitar = cols.map((c, i) => anio[i] || /^variaci/i.test(String(c.t))); cols = cols.filter((c, i) => !quitar[i]); filas = filas.map(f => f.filter((x, i) => !quitar[i])); if (total) total = total.filter((x, i) => !quitar[i]); } }
    const d = this.doc; const fs = o.fs || 8; const tot = cols.reduce((s, c) => s + (c.w || 1), 0); const ws = cols.map(c => (c.w || 1) / tot * this.cw);
    const xs = []; let acc = this.x0; ws.forEach(w => { xs.push(acc); acc += w; }); const pad = 2;
    const cab = () => { this.asegurar(16); let hh = 0; this.fm('normal', 5.2); const ls = cols.map((c, i) => { const t = String(c.t || ''); const l = []; let cur = ''; t.split(/\s+/).forEach(p => { const cand = cur ? cur + ' ' + p : p; if (this.anchoRot(cand, 0.28) <= ws[i] - 2 * pad || !cur) cur = cand; else { l.push(cur); cur = p; } }); l.push(cur); hh = Math.max(hh, l.length); return l; });
      this.draw(C.tinta, 0.45); d.line(this.x0, this.y, this.x1, this.y); const hc = 3.6 + (hh - 1) * 2.5 + 2.6;
      cols.forEach((c, i) => { const a = c.a || 'left'; const x = a === 'right' ? xs[i] + ws[i] - pad : a === 'center' ? xs[i] + ws[i] / 2 : xs[i] + pad; this.fm('normal', 5.2, C.tenue); ls[i].forEach((l, k) => { const wl = this.anchoRot(l, 0.28), av = ws[i] - 2 * pad + (a === 'right' ? pad * 0.6 : 0); const sc = wl > av ? Math.max(0.62, av / wl) : 1; this.doc.setFontSize(5.2 * sc); this.rot(l, x, this.y + 4.4 + k * 2.5, { align: a, cs: 0.28 * sc }); this.doc.setFontSize(5.2); }); });
      this.y += hc; this.draw(C.linea, 0.3); d.line(this.x0, this.y, this.x1, this.y); this.y += 0.3; };
    if (o.titulo) { this.asegurar(30); this.subtitulo(o.titulo, o.der); }
    cab(); const celda = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : { t: v };
    const pintarFila = (fila, k, esTotal) => { const cs = fila.map(celda); this.f(esTotal ? 'bold' : 'normal', fs); const ls = cs.map((c, i) => { if (!ws[i]) return ['']; const t = String(c.t == null ? '' : c.t); if (cols[i] && cols[i].a === 'right' && NUM.test(t)) return [t]; return this.partir(t, ws[i] - 2 * pad); }); const n = Math.max(1, ...ls.map(l => l.length)); const h = n * fs * 0.42 + 2 * pad + 0.6;
      if (this.asegurar(h + 1)) cab();
      if (esTotal) { this.fill(C.lavado); d.rect(this.x0, this.y, this.cw, h + 0.4, 'F'); this.fill(C.oro); d.rect(this.x0, this.y, this.cw, 0.55, 'F'); }
      else if (o.zebra !== false && k % 2 === 1) { this.fill([250, 250, 251]); d.rect(this.x0, this.y, this.cw, h, 'F'); }
      if (o.fondo && o.fondo(fila, k)) { this.fill(PDFC[o.fondo(fila, k)] || C.lavado); d.rect(this.x0, this.y, this.cw, h, 'F'); }
      cs.forEach((c, i) => { if (!cols[i]) return; const a = cols[i].a || 'left'; const x = a === 'right' ? xs[i] + ws[i] - pad : a === 'center' ? xs[i] + ws[i] / 2 : xs[i] + pad; const yb = this.y + pad + fs * 0.36 + 0.4 + (esTotal ? 0.3 : 0);
        if (c.chip) { const tono = TONO_PDF[c.chip] || TONO_PDF.info; const col = PDFC[tono[0]]; this.f('medium', fs - 1.4); const tw = this.ancho(c.t) + 5.6; const cx = a === 'right' ? x - tw : a === 'center' ? x - tw / 2 : x; const hh = fs * 0.42 + 1.7;
          this.fill(mezclarPDF(col, C.blanco, 0.9)); d.roundedRect(cx, this.y + pad - 0.3, tw, hh, hh / 2, hh / 2, 'F'); this.fill(col); d.circle(cx + 1.9, this.y + pad - 0.3 + hh / 2, 0.55, 'F'); this.f('medium', fs - 1.4, col); this.texto(c.t, cx + 3.3, yb); return; }
        if (c.barra != null) { const bw = (ws[i] - 2 * pad) * 0.56; const bx = xs[i] + pad; this.fill(C.lavado2); d.rect(bx, this.y + pad + 0.9, bw, 1.6, 'F'); this.fill(PDFC[c.color || 'oro'] || C.oro); d.rect(bx, this.y + pad + 0.9, Math.max(0.6, bw * Math.min(1, Math.max(0, c.barra))), 1.6, 'F');
          this.fm('medium', fs - 0.8, C.tinta); this.texto(c.t, xs[i] + ws[i] - pad, yb, { align: 'right' }); return; }
        const txt = String(c.t == null ? '' : c.t); const mono = a === 'right' && NUM.test(txt); const col = c.color ? (PDFC[c.color] || C.tinta) : (c.suave ? C.tenue : C.tinta);
        let usarMono = mono; if (mono) { let tz = (c.tam || fs) - 0.5; this.fm(c.b || esTotal ? 'medium' : 'normal', tz, col); const disp = ws[i] - 2 * pad + 0.6; while (tz > (c.tam || fs) - 2.4 && this.ancho(txt) > disp) { tz -= 0.25; this.doc.setFontSize(tz); } if (this.ancho(txt) > disp) usarMono = false; }
        if (!usarMono) { this.f(c.b || esTotal ? 'bold' : (i === 0 && o.primeraFuerte ? 'medium' : 'normal'), c.tam || fs, col); if (mono) { let tz = c.tam || fs; const disp = ws[i] - 2 * pad + 1; while (tz > 4.6 && this.ancho(txt) > disp) { tz -= 0.25; this.doc.setFontSize(tz); } usarMono = true; } }
        this.texto(usarMono ? [txt] : ls[i], x, yb, { align: a }); });
      this.y += h + (esTotal ? 0.4 : 0); if (!esTotal) { this.draw(C.linea, 0.15); d.line(this.x0, this.y, this.x1, this.y); } };
    filas.forEach((f, k) => pintarFila(f, k, false));
    if (!filas.length) { this.draw(C.linea, 0.2); d.setLineDashPattern([0.8, 0.8], 0); d.rect(this.x0, this.y + 1, this.cw, 10, 'S'); d.setLineDashPattern([], 0); this.f('normal', 8, C.tenue); this.texto(o.vacio || 'Sin registros en el periodo.', this.x0 + this.cw / 2, this.y + 7, { align: 'center' }); this.y += 12; }
    if (total) pintarFila(total, 0, true);
    if (o.pie) { this.y += 2.2; this.f('normal', 6.8, C.tenue); const ls = this.partir(o.pie, this.cw); this.texto(ls, this.x0, this.y + 2); this.y += ls.length * 3.1; }
    this.y += 6; return this; };

  /* ---------- Gráficas ---------- */
  P.marcoGrafica = function (o, h) { o = o || {}; let alto = h || o.alto || 58; const ley = (o.series || []).length > 1 || o.leyenda; const extra = (o.titulo ? 10 : 3) + 7 + (ley ? 5.5 : 0);
    const disp = this.H - 17 - this.y - extra; if (alto > disp && disp >= Math.max(36, alto * 0.62)) alto = disp;
    this.asegurar(alto + extra); if (o.titulo) this.subtitulo(o.titulo, o.der);
    if (ley) { this.leyenda((o.series || []).map((s, i) => ({ t: s.nombre, color: s.color || C.serie[i % 6], linea: s.tipo === 'linea' })), this.x0, this.y + 1); this.y += 5.8; } return alto; };
  P.ejes = function (y0, h, x0, x1, E, fmt, der, E2, fmt2) { const d = this.doc; const yv = v => y0 + h - (v - E.a) / ((E.b - E.a) || 1) * h;
    E.t.forEach(t => { const yy = yv(t); if (t === 0) { this.draw(C.tinta2, 0.3); d.line(x0, yy, x1, yy); } else { this.draw(C.linea, 0.2); d.setLineDashPattern([0.5, 1], 0); d.line(x0, yy, x1, yy); d.setLineDashPattern([], 0); }
      this.fm('normal', 5.6, C.tenue); this.texto((fmt || fmtCorto)(t), x0 - 1.8, yy + 1, { align: 'right' }); });
    if (E2) E2.t.forEach(t => { const yy = y0 + h - (t - E2.a) / ((E2.b - E2.a) || 1) * h; this.fm('normal', 5.6, C.tenue); this.texto((fmt2 || fmtCorto)(t), x1 + 1.8, yy + 1); });
    return yv; };
  P.leyenda = function (items, x, y) { let xx = x; items.forEach(it => { this.fill(it.color); if (it.linea) this.doc.rect(xx, y - 1.5, 4.6, 0.7, 'F'); else this.doc.circle(xx + 1.2, y - 1.1, 1.1, 'F'); this.f('normal', 7, C.tinta2); this.texto(it.t, xx + (it.linea ? 5.8 : 3.6), y); xx += (it.linea ? 5.8 : 3.6) + this.ancho(it.t) + 6; }); };

  /* ---------- Componentes nuevos ---------- */
  /* Conclusión del informe: aparece arriba de la lectura ejecutiva */
  P.veredicto = function (texto, apoyo, tono) { if (texto) this._ver161 = { t: String(texto), a: apoyo ? String(apoyo) : '', tono: tono || 'oro' }; return this; };
  /* Metodología: pasos numerados en dos columnas y las fuentes */
  P.metodo = function (pasos, o) { o = o || {}; pasos = (pasos || []).filter(Boolean); if (!pasos.length) return this; const d = this.doc;
    this.asegurar(30); this.subtitulo(o.titulo || 'Cómo se calculó', o.der || (pasos.length + ' pasos'));
    const cols = this.W < 160 ? 1 : 2, gap = 9, w = (this.cw - gap * (cols - 1)) / cols; const H = pasos.map(p => { this.f('normal', 7.8); const t = typeof p === 'string' ? p : (p.d || ''); const l = this.partir(t, w - 9).length; return l * 3.6 + (typeof p === 'object' && p.t ? 4.4 : 0) + 4.2; });
    for (let i = 0; i < pasos.length; i += cols) { const hh = Math.max(...H.slice(i, i + cols)); this.asegurar(hh + 2); const y = this.y;
      pasos.slice(i, i + cols).forEach((p, j) => { const x = this.x0 + j * (w + gap); this.draw(C.linea, 0.2); d.line(x, y, x + w, y); this.fm('medium', 7, C.oro); this.texto(String(i + j + 1).padStart(2, '0'), x, y + 4.6);
        let yy = y + 4.6; if (typeof p === 'object' && p.t) { this.f('bold', 8, C.tinta); this.texto(this.partir(p.t, w - 9)[0], x + 8, yy); yy += 4.4; }
        this.f('normal', 7.8, C.tinta2); this.texto(this.partir(typeof p === 'string' ? p : (p.d || ''), w - 9), x + 8, yy); });
      this.y = y + hh; }
    if (o.fuentes) { this.y += 1.5; this.fm('normal', 5.2, C.tenue); this.rot('Fuentes', this.x0, this.y + 2); this.f('normal', 7, C.tinta2); const ls = this.partir(String(o.fuentes), this.cw - 18); this.texto(ls, this.x0 + 16, this.y + 2); this.y += ls.length * 3.2 + 2; }
    this.y += 4; return this; };
  /* Cifra protagonista con su lectura al lado */
  P.cifraGrande = function (v, etiqueta, apoyo, tono) { const d = this.doc; this.asegurar(26); const y = this.y; const col = tono === 'mal' ? C.coral : tono === 'alerta' ? C.ambar : C.tinta;
    this.fm('normal', 5.4, C.tenue); this.rot(etiqueta || '', this.x0, y + 3); this.fm('medium', 26, col); const w = Math.min(this.cw * 0.5, this.ancho(String(v))); this.ajustar(String(v), this.cw * 0.5, 26, 14); this.texto(String(v), this.x0, y + 14);
    if (apoyo) { this.serif('italic', 11.5, C.tinta2); this.texto(this.partir(apoyo, this.cw - w - 12).slice(0, 3), this.x0 + w + 10, y + 8.4); }
    this.draw(C.linea, 0.2); d.line(this.x0, y + 19, this.x1, y + 19); this.y = y + 25; return this; };

  /* ---------- Lectura ejecutiva (va de segunda página) ---------- */
  P.resumen33 = function () { const d = this.doc; const enPortada = new Set((this._kpisPortada || []).map(k => k.t)); let K = (this._k33 || []).filter(k => !enPortada.has(k.t)); if (K.length < 4) K = (this._k33 || []).slice(0); K = K.slice(0, this.o.horizontal ? 4 : 8);
    const N0 = (this._n33 || []); const Nn = N0.slice(0, this.o.horizontal ? 3 : 5); const V = this._ver161;
    if (!V && K.length < 4 && Nn.length < 2) return false; this._res33 = true; this.seccionActual = 'Lectura ejecutiva'; this.nuevaPagina(); const pag = d.getCurrentPageInfo().pageNumber;
    this.fm('medium', 6, C.oro); this.rot('Lectura ejecutiva', this.x0, this.y + 1, { cs: 0.6 });
    this.serif('normal', 26, C.tinta); this.texto('Lo esencial de este informe', this.x0, this.y + 12);
    this.f('normal', 8.6, C.tinta2); this.texto(this.partir([this.finca.nombre, this.o.periodo, 'emitido el ' + fechaLarga(this.emitido)].filter(Boolean).join('  ·  '), this.cw)[0], this.x0, this.y + 18.4);
    this.y += 23; this.draw(C.tinta, 0.35); d.line(this.x0, this.y, this.x1, this.y); this.y += 6;
    if (V) { const col = V.tono === 'mal' ? C.coral : V.tono === 'alerta' ? C.ambar : V.tono === 'ok' ? C.menta : C.oro; this.serif('italic', 15.5); const lt = this.partir(V.t, this.cw - 14).slice(0, 4); this.f('normal', 8.4); const la = V.a ? this.partir(V.a, this.cw - 14).slice(0, 4) : [];
      const h = 9 + lt.length * 6.6 + (la.length ? la.length * 3.9 + 3 : 0) + 3; this.fill(C.lavado); d.rect(this.x0, this.y, this.cw, h, 'F'); this.fill(col); d.rect(this.x0, this.y, 1.1, h, 'F');
      this.fm('medium', 5.4, col); this.rot('Conclusión', this.x0 + 7, this.y + 6, { cs: 0.5 }); let y = this.y + 13.4; lt.forEach(l => { this.serif('italic', 15.5, C.tinta); this.texto(l, this.x0 + 7, y); y += 6.6; });
      if (la.length) { y += 0.6; this.f('normal', 8.4, C.tinta2); this.texto(la, this.x0 + 7, y); } this.y += h + 7; }
    if (K.length) { this.subtitulo('Instrumentos', K.length + ' cifras del informe'); this.y += 1; kpisDraw.call(this, K, 4); }
    this.y += 2; this.subtitulo('Lo que pide atención', Nn.length ? Nn.length + ' de ' + N0.length : 'sin alertas');
    if (!Nn.length) notaDraw.call(this, 'Este informe no tiene alertas para el periodo.', 'ok'); else Nn.forEach(a => notaDraw.call(this, this.partir(a.s, this.cw - 60).slice(0, 2).join(' '), a.tono, a.titulo, a.sec));
    const S = (this.secciones || []).filter(x => x.titulo && x.titulo !== 'Lectura ejecutiva'); const fila = this.o.horizontal ? 5.2 : 8.6; const cabe = Math.floor((this.H - 26 - this.y - 14) / fila);
    if (S.length >= 3 && cabe >= 3) { this.y += 3; this.subtitulo('Recorrido del informe', 'sección y página'); this.y += 0.5;
      S.slice(0, cabe).forEach((s0, i) => { const y = this.y; this.fm('medium', 6.6, C.oro); this.texto(String(s0.n || i + 1).padStart(2, '0'), this.x0, y + 3.4); this.f('bold', 8.4, C.tinta); this.texto(this.partir(s0.titulo, this.cw - 34)[0], this.x0 + 9, y + 3.4);
        this.fm('normal', 7, C.tinta2); this.texto(String(this.portadaCompleta ? s0.pag - 1 : s0.pag).padStart(2, '0'), this.x1, y + 3.4, { align: 'right' });
        if (s0.desc && !this.o.horizontal) { this.f('normal', 7, C.tenue); this.texto(this.partir(s0.desc, this.cw - 34)[0], this.x0 + 9, y + 6.9); }
        this.y += fila; this.draw(C.linea, 0.15); d.line(this.x0 + 9, this.y - 0.8, this.x1, this.y - 0.8); }); }
    const fin = d.getNumberOfPages(); if (fin !== pag) { for (let p = fin; p > pag; p--) d.deletePage(p); }
    try { d.movePage(pag, 2); } catch (e) { return false; } return true; };

  /* ---------- Firmas ---------- */
  P.firmas = function (et) { const resto = this.H - 17 - this.y; const d = this.doc; if (resto < 30 && resto >= 11) this.y += resto < 17 ? 3 : 7; else { this.asegurar(30); this.y += 14; }
    const w = (this.cw - (et.length - 1) * 10) / et.length; et.forEach((e, i) => { const x = this.x0 + i * (w + 10); this.draw(C.tinta2, 0.3); d.line(x, this.y, x + w, this.y);
      this.fm('medium', 5.4, C.tinta); this.rot(Array.isArray(e) ? e[0] : e, x, this.y + 4, { cs: 0.4 }); if (Array.isArray(e) && e[1]) { this.f('normal', 6.8, C.tenue); this.texto(e[1], x, this.y + 7.6); } });
    this.y += 11; return this; };
})();

/* ---------- Tarjeta de origen (A6, frente y reverso) y etiquetas de las bolsas con el mismo Folio de origen ---------- */
(function () {
  if (typeof InformePDF === 'undefined') return;
  const N = { fondo: [10, 14, 18], panel: [17, 23, 29], linea: [36, 46, 56], linea2: [52, 64, 76], tx: [234, 240, 243], tx2: [158, 170, 180], tx3: [104, 116, 126], oro: [233, 199, 126] };
  const C = PDFC;
  function qrDibujar(d, q, x, y, lado, color) { const cell = lado / q.n; d.setFillColor(...(color || [16, 22, 28])); for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) if (q.d(r, c)) d.rect(x + c * cell, y + r * cell, cell + 0.02, cell + 0.02, 'F'); }
  function esq(R, x, y, w, h, color, l) { const d = R.doc; R.draw(color, 0.4); [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([a, b, sx, sy]) => { d.line(a, b, a + l * sx, b); d.line(a, b, a, b + l * sy); }); }
  if (typeof pdfTarjetas96 === 'function' && typeof datosTarjeta96 === 'function') pdfTarjetas96 = async function (L, nombre) {
    if (!window.jspdf) { const ok = typeof cargarPDF94 === 'function' ? await cargarPDF94() : false; if (!ok || !window.jspdf) { toast('No se pudo cargar el generador de PDF.', 'err'); return; } }
    const R = new InformePDF({ titulo: 'Tarjeta de origen', codigo: 'TJO', formato: [105, 148], margen: 9 }); const d = R.doc; const W = 105, H = 148, X0 = 9, X1 = W - 9; let primera = true;
    for (const it of L) { const n = it.n || 1; const D = it.D || datosTarjeta96(it.lp); const lp = D.lp; const url = await enlace96(D); const CI = filasCiclo96(D, true).map(([k, it]) => [k, it.filter(([, v]) => !/\b0 pesadas/.test(String(v)))]).filter(([, it]) => it.length); const cfg = cfgTarjeta96(); const q = qrL96(url);
      for (let k = 0; k < Math.min(n, 60); k++) { if (!primera) d.addPage([105, 148]); primera = false;
        /* Frente: noche con curvas de nivel */
        R.fill(N.fondo); d.rect(0, 0, W, H, 'F'); R.cuadricula161(0, 0, W, H, 6, [92, 225, 198], 0.04); R.curvasNivel(-6, -4, W + 12, 92, { semilla: D.f.nombre, opacidad: 0.22, niveles: 14, cada: 4, nx: 46 });
        R.sello(X0, 8, N.oro); R.fm('medium', 5, N.oro); R.rot('State Origen', X0 + 9.4, 11.6, { cs: 0.55 }); R.fm('normal', 4.8, N.tx2); R.rot('Tarjeta de origen', X1, 11.6, { align: 'right', cs: 0.4 });
        R.draw(N.linea2, 0.22); d.line(X0, 17, X1, 17); R.fill(N.oro); d.rect(X0, 16.8, 14, 0.45, 'F');
        let y = 26; R.serif('normal', 11, N.tx); R.texto(String(D.f.nombre || ''), X0, y); y += 4.2; R.fm('normal', 5, N.tx2); R.rot([D.f.municipio, D.f.departamento, 'Colombia'].filter(Boolean).join(' · ') + (D.altitud ? '  ·  ' + num(D.altitud) + ' msnm' : ''), X0, y, { cs: 0.3 }); y += 10;
        const tit = D.variedad || (D.sku && D.sku.nombre) || 'Café de origen'; R.serif('normal', 24, N.tx); const tz = R.ajustar(tit, X1 - X0, 24, 15); const lt = R.partir(tit, X1 - X0).slice(0, 2); lt.forEach(l => { R.serif('normal', tz, N.tx); R.texto(l, X0, y); y += tz * 0.4; }); y += 0.6;
        const l0 = D.Ls && D.Ls[0]; const sub = [D.proceso, D.pf && D.pf.nivel ? 'tueste ' + D.pf.nivel.toLowerCase() : ''].filter(Boolean).join(' · ') || (l0 ? ['café de la finca', n0(l0.hectareas) ? num(redondear(n0(l0.hectareas), 2)) + ' ha' : '', D.siembra ? 'sembrado en ' + String(D.siembra).slice(0, 4) : ''].filter(Boolean).join(' · ') : ''); R.serif('italic', 10, N.oro); R.texto(R.partir(sub, X1 - X0)[0] || '', X0, y); y += 8;
        if (D.sca != null) { const v = num(redondear(D.sca, 2)); R.fm('medium', 26, N.tx); R.texto(v, X0, y + 8); const wS = R.ancho(v); R.fm('medium', 5, N.oro); R.rot('Puntos SCA', X0 + wS + 3.5, y + 2.6, { cs: 0.4 }); R.f('normal', 7, N.tx2); R.texto(String(D.cls || ''), X0 + wS + 3.5, y + 7); y += 14; }
        if (D.c0 && D.c0.notas) { R.serif('italic', 9.5, N.tx); const ls = R.partir('«' + D.c0.notas + '»', X1 - X0).slice(0, 3); R.texto(ls, X0, y); y += ls.length * 4 + 2.5; }
        R.draw(N.linea2, 0.22); d.line(X0, y, X1, y); y += 5;
        const datos = [['Finca', D.f.nombre], ['Lote', D.Ls.map(l => l.nombre).join(', ')], ['Variedad', D.variedad], ['Cosecha', D.dRange ? fc96(D.dRange[1]) : ''], ['Proceso', D.proceso], ['Tostión', D.to ? fc96(D.to.fecha) : '']].filter(x => x[1]);
        datos.forEach((x, i) => { const cx = i % 2 ? W / 2 + 2 : X0, cy = y + Math.floor(i / 2) * 8.6; R.fm('normal', 4.6, N.tx3); R.rot(x[0], cx, cy, { cs: 0.3 }); R.f('medium', 7.2, N.tx); R.ajustar(String(x[1]), W / 2 - 12, 7.2, 5.4); R.texto(R.partir(String(x[1]), W / 2 - 12)[0], cx, cy + 3.7); });
        const qs = 27, qx = X1 - qs, qy = H - qs - 11; if (q) { R.fill([255, 255, 255]); d.roundedRect(qx - 2, qy - 2, qs + 4, qs + 4, 1.6, 1.6, 'F'); qrDibujar(d, q, qx, qy, qs); esq(R, qx - 3.6, qy - 3.6, qs + 7.2, qs + 7.2, N.oro, 3); }
        R.f('bold', 7.4, N.tx); R.texto(['Escanee y conozca', 'todo el recorrido'], X0, qy + 3.6); R.f('normal', 6.2, N.tx2); R.texto(R.partir('De la planta a su bolsa: cultivo, cosecha, beneficio, trilla, calidad y tostión.', qx - X0 - 8).slice(0, 3), X0, qy + 11.6);
        R.fm('normal', 5.6, N.oro); R.texto(lp.codigo, X0, qy + qs - 0.5); if (cfg.mensaje) { R.f('normal', 5.8, N.tx2); R.texto(R.partir(cfg.mensaje, W - 18).slice(0, 2), X0, H - 6.5); }
        /* Reverso: papel con el ciclo completo */
        d.addPage([105, 148]); R.fill([255, 255, 255]); d.rect(0, 0, W, H, 'F'); y = 11; R.fm('medium', 4.8, C.oro); R.rot('El ciclo completo de este café', X0, y, { cs: 0.45 }); R.fm('normal', 5, C.tenue); R.texto(lp.codigo, X1, y, { align: 'right' });
        y += 6.6; R.serif('normal', 15, C.tinta); R.texto(R.partir(D.sku && D.sku.nombre ? D.sku.nombre : tit, X1 - X0)[0], X0, y); y += 3; R.draw(C.tinta, 0.3); d.line(X0, y, X1, y); R.fill(C.oro); d.rect(X0, y - 0.2, 12, 0.45, 'F'); y += 5;
        const colW = (X1 - X0 - 6) / 2; const alto = it => 4.6 + it.reduce((h, [kk, v]) => h + 2.6 + 2.9 * Math.min(2, R.partir(String(v), colW).length) + 0.9, 0) + 2;
        const tot = CI.reduce((h, [, it]) => h + alto(it), 0); let acc = 0, corte = CI.length; for (let i = 0; i < CI.length; i++) { if (acc + alto(CI[i][1]) / 2 > tot / 2) { corte = i; break; } acc += alto(CI[i][1]); } if (corte === 0) corte = 1;
        [CI.slice(0, corte), CI.slice(corte)].forEach((col, ci) => { let yy = y; const cx = X0 + ci * (colW + 6); col.forEach(([sec, it], si) => { if (yy > H - 14) return; R.fm('medium', 5.4, C.oro); R.texto(String((ci ? corte : 0) + si + 1).padStart(2, '0'), cx, yy); R.f('bold', 7.4, C.tinta); R.texto(R.partir(sec, colW - 6)[0], cx + 5.4, yy); yy += 3.8;
          for (const [kk, v] of it) { if (yy > H - 11) break; R.fm('normal', 4.4, C.tenue); R.rot(String(kk), cx, yy, { cs: 0.25 }); yy += 2.6; R.f('normal', 6.5, C.tinta); const ls = R.partir(String(v), colW).slice(0, 2); R.texto(ls, cx, yy); yy += 2.9 * ls.length + 0.9; } yy += 2; }); });
        R.draw(C.linea, 0.2); d.line(X0, H - 8.5, X1, H - 8.5); R.f('normal', 5.4, C.tenue); R.texto('Datos tomados del registro de la finca en State Origen · ' + fc96(hoyLocal()), X0, H - 5); } }
    const blob = d.output('blob'); ofrecerDescarga(nombreArchivo(nombre).replace(/\.pdf$/, '') + '.pdf', blob); return blob; };

  if (typeof repEtiquetas28 === 'function') { window.repEtiquetas161 = function (p) { p = p || {}; const sel = String(p.origen161 || (p.lotept ? 'PT:' + p.lotept : '')); const hayPT = typeof TZ !== 'undefined' && TZ.lotesPT && TZ.lotesPT.length;
      let lp, x, O, f;
      if (sel.startsWith('L:') || (!hayPT && !sel.startsWith('PT:'))) { const C = typeof origenCampo161 === 'function' ? origenCampo161(sel.slice(2)) : null; if (!C) { toast('Primero cree un lote en Finca y lotes.', 'err'); throw new Error('sin lotes'); } ({ lp, x, O, f } = C); }
      else { lp = TZ.lotesPT.find(z => z.id === sel.slice(3)) || TZ.lotesPT[TZ.lotesPT.length - 1]; x = infoLotePT(lp); O = origenLote26(lp); f = O.fincas[0] || fincasActivas()[0] || {}; }
      const R = new InformePDF({ titulo: 'Etiquetas del lote ' + lp.codigo, codigo: 'ETQ', margen: 10 }); R.o.glosario = false; const d = R.doc; const cols = 2, filas = 5, gx = 6, gy = 5; const w = (R.W - 20 - gx) / cols, h = (R.H - 20 - gy * (filas - 1)) / filas;
      const alt = O.lotes.map(l => n0(l.altitud)).filter(Boolean); const altTxt = alt.length ? num(Math.round(alt.reduce((a, b) => a + b, 0) / alt.length)) + ' msnm' : f.altitud ? num(f.altitud) + ' msnm' : ''; const sca = O.cat ? num(redondear(puntajeSCA(O.cat), 2)) : null;
      for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) { const x0 = 10 + c * (w + gx), y0 = 10 + r * (h + gy);
        R.draw(C.linea, 0.25); d.setLineDashPattern([1, 1], 0); d.roundedRect(x0, y0, w, h, 2.4, 2.4, 'S'); d.setLineDashPattern([], 0);
        const bw = 27; R.fill(N.fondo); d.roundedRect(x0 + 2.2, y0 + 2.2, bw, h - 4.4, 1.8, 1.8, 'F'); R.curvasNivel(x0 + 2.2, y0 + 2.2, bw, h - 4.4, { semilla: (f.nombre || '') + r + c, opacidad: 0.3, niveles: 8, nx: 18 });
        R.sello(x0 + 2.2 + bw / 2 - 3.6, y0 + 6.6, N.oro);
        if (sca) { R.fm('medium', 13.5, N.tx); R.texto(sca, x0 + 2.2 + bw / 2, y0 + 27.5, { align: 'center' }); R.fm('medium', 4.4, N.oro); R.rot('Puntos SCA', x0 + 2.2 + bw / 2, y0 + 31.6, { align: 'center', cs: 0.35 }); }
        R.fm('normal', 5.4, N.tx2); R.texto(n0(x.sku.gramos) ? num(x.sku.gramos) + ' g' : (x.pie || ''), x0 + 2.2 + bw / 2, y0 + h - 6.4, { align: 'center' });
        const xt = x0 + bw + 6, wt = w - bw - 8.6; R.fm('medium', 4.8, C.oro); R.rot(f.nombre || 'Finca', xt, y0 + 7.6, { cs: 0.45 });
        R.serif('normal', 12, C.tinta); const ln = R.partir(x.sku.nombre || 'Café de origen', wt).slice(0, 2); R.texto(ln, xt, y0 + 13.2); let y = y0 + (ln.length > 1 ? 23 : 18.6);
        [['Origen', [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ')], ['Variedad', O.variedades.join(', ')], ['Proceso', O.metodos.join(', ')], ['Altitud', altTxt], ['Tostado', O.t ? fechaPDF(O.t.fecha) + ((infoTostion(O.t).perfil || {}).nivel ? ' · ' + infoTostion(O.t).perfil.nivel : '') : ''], ['Consumir antes de', x.vence ? fechaPDF(x.vence) : '']].filter(z => z[1]).slice(0, 5).forEach(([a, b]) => { R.fm('normal', 4.4, C.tenue); R.rot(a, xt, y, { cs: 0.25 }); R.f('medium', 6.6, C.tinta); R.texto(R.partir(b, wt - 21)[0], xt + 21, y); y += 3.6; });
        if (O.cat && O.cat.notas) { R.serif('italic', 7.6, C.tinta2); R.texto(R.partir('«' + O.cat.notas + '»', wt).slice(0, 2), xt, y + 1); }
        R.draw(C.linea, 0.22); d.line(xt, y0 + h - 9.6, xt + wt, y0 + h - 9.6); R.fm('medium', 5.8, C.tinta); R.texto(lp.codigo, xt, y0 + h - 5); R.f('normal', 5.4, C.tenue); R.texto('trazable de la finca a la taza', xt + wt, y0 + h - 5, { align: 'right' }); }
      const b = R.doc.output('blob'); ofrecerDescarga(nombreArchivo('etiquetas-' + lp.codigo), b); return b; };
    try { repEtiquetas28 = window.repEtiquetas161; } catch (e) {}
    try { const r = (typeof REPORTES !== 'undefined' ? REPORTES : []).find(z => z.id === 'etiquetas'); if (r) r.fn = window.repEtiquetas161; } catch (e) {} }
})();
