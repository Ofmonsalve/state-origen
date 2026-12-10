/* ================= v103 · Documentos con el mismo aspecto de la app =================
   Tipografía IBM Plex (la condensada para títulos y cifras), colores de la finca (monte, pergamino, café tostado),
   sin rótulos en mayúsculas ni letras espaciadas, sin cajas teñidas: reglas finas, cifras grandes y espacio.
   Portada clara con la maqueta de la finca, resumen en una página, notas con la palabra que dice la prioridad,
   gráficas sin fondo y con rejilla suave, pie de página sobrio. */
Object.assign(PDFC, {
  tinta: [24, 33, 28], tinta2: [62, 72, 66], tenue: [116, 125, 119], linea: [220, 225, 218], lavado: [245, 247, 243], lavado2: [236, 240, 233],
  marca: [46, 74, 58], marcaOsc: [24, 33, 28], marcaMed: [36, 50, 42], oro: [139, 104, 46], oroClaro: [242, 233, 210], cereza: [168, 52, 44],
  ok: [36, 120, 82], alerta: [176, 112, 18], mal: [176, 52, 40], info: [56, 96, 140],
  okClaro: [228, 241, 233], alertaClaro: [248, 238, 218], malClaro: [248, 230, 226], infoClaro: [230, 238, 246],
  acento: [201, 164, 92], acentoClaro: [201, 164, 92], crema: [247, 248, 245], grisOsc: [150, 160, 153], grafito2: [36, 46, 40],
  serie: [[92, 53, 32], [201, 164, 92], [46, 74, 58], [168, 52, 44], [88, 122, 156], [150, 158, 118]] });

(function () {
  const P = InformePDF.prototype;
  /* ---------- Sin mayúsculas sostenidas ni letras espaciadas ---------- */
  const SIGLAS = new Set(['EUDR', 'EBITDA', 'TRM', 'SCA', 'CPS', 'NIT', 'RUT', 'DIAN', 'FNC', 'ICA', 'IGAC', 'GPS', 'PDF', 'QR', 'ID', 'IVA', 'ICE', 'NY', 'USD', 'COP', 'OT', 'SST', 'ARL', 'EPS', 'PILA', 'BPA', 'BPM', 'ROA', 'ROE', 'MSNM', 'NPK', 'CO2', 'CO₂', 'ASNM', 'UVT', 'SENA', 'KG', 'HA', 'CRS']);
  const MAY = /[A-ZÁÉÍÓÚÑÜ]/, MIN = /[a-záéíóúñü]/;
  function suav(s) { if (typeof s !== 'string' || s.length < 4 || MIN.test(s) || !/[A-ZÁÉÍÓÚÑÜ]{3}/.test(s)) return s;
    if (/^STATE ORIGEN/.test(s)) return s.replace('STATE ORIGEN', 'State Origen');
    const pal = s.split(/(\s+)/); if (pal.filter(w => w.trim()).length === 1 && (/\d/.test(s) || s.length < 5 || SIGLAS.has(s.trim()))) return s;
    let primera = true; return pal.map(w => { if (!w.trim() || !MAY.test(w)) return w; const limpio = w.replace(/[^A-ZÁÉÍÓÚÑÜ0-9₂]/g, '');
      if (SIGLAS.has(limpio) || /\d/.test(w)) { primera = false; return w; } const r = w.toLowerCase(); if (primera) { primera = false; return r.charAt(0).toUpperCase() + r.slice(1); } return r; }).join(''); }
  window.suavPDF103 = suav;
  P.espaciado = function () { this._cs = 0; try { this.doc.setCharSpace(0); } catch (e) {} };
  const _texto = P.texto; P.texto = function (s, x, y, o) { const fx = v => { v = suav(v); return typeof v === 'string' ? v.replace(/^Resultado económico/, 'Resultado de gestión') : v; }; return _texto.call(this, Array.isArray(s) ? s.map(fx) : fx(s), x, y, o); };

  /* ---------- Portada ---------- */
  function ubic(f) { return [f.vereda && 'Vereda ' + f.vereda, f.municipio, f.departamento].filter(Boolean).join(', '); }
  function franja(o) { const d = this.doc, W = this.W, M = this.M; this.sello(M, 9.4);
    this.f('bold', 8, PDFC.tinta); this.texto('State Origen', M + 9.8, 12.9); this.f('normal', 7, PDFC.tenue); this.texto(this.ref, M + 9.8, 16.4);
    this.f('bold', 8.6, PDFC.tinta); this.texto(this.finca.nombre || '', W - M, 12.9, { align: 'right' }); this.f('normal', 7, PDFC.tenue); this.texto(ubic(this.finca) || ' ', W - M, 16.4, { align: 'right' });
    let y = 29; this.f('black', 20, PDFC.tinta); const tam = this.ajustar(o.titulo, W - 2 * M, 20, 13); this.texto(o.titulo, M, y); y += 5.4;
    const sub = [o.subtitulo, o.periodo].filter(Boolean).join(' · '); if (sub) { this.f('normal', 8.8, PDFC.tinta2); const ls = this.partir(sub, W - 2 * M).slice(0, 2); this.texto(ls, M, y); y += ls.length * 4; }
    this.draw(PDFC.tinta, 0.35); d.line(M, y + 1.5, W - M, y + 1.5); this.y = y + 9; this.pag1 = true; this.degradadoFranja = true; return this; }
  P.portada = function (o) { this._txt = []; o = Object.assign({}, this.o, o || {}); const d = this.doc, W = this.W, H = this.H, M = this.M;
    if (o.alto || o.formato === 'a5' || W < 200 || o.compacta) return franja.call(this, o);
    this.portadaCompleta = true; const hz = !!this.o.horizontal;
    this.sello(M, 11.4); this.f('bold', 9, PDFC.tinta); this.texto('State Origen', M + 10, 15.4); this.f('normal', 7.4, PDFC.tenue); this.texto('Gestión de la finca cafetera, de la cereza a la taza', M + 10, 19.2);
    this.f('bold', 9, PDFC.tinta); this.texto(this.finca.nombre || '', W - M, 15.4, { align: 'right' }); this.f('normal', 7.4, PDFC.tenue); this.texto(ubic(this.finca) || ' ', W - M, 19.2, { align: 'right' });
    this.draw(PDFC.linea, 0.25); d.line(M, 24, W - M, 24);
    let img = null; if (o.imagen !== false) { try { img = o.imagen || (this.finca.id && typeof imagenMaquetaFinca === 'function' ? imagenMaquetaFinca(this.finca.id, o.capaPortada || 'estructura', 1700, 1050) : null); } catch (e) { img = null; } }
    let y = 30; if (img) { const w = W - 2 * M; const hMax = hz ? H * 0.42 : 116; let h = w * 1050 / 1700, ww = w; if (h > hMax) { h = hMax; ww = h * 1700 / 1050; }
      try { d.addImage(img, 'JPEG', M + (w - ww) / 2, y, ww, h, undefined, 'FAST'); this.draw(PDFC.linea, 0.2); d.rect(M + (w - ww) / 2, y, ww, h, 'S'); } catch (e) {} y += h + 4.2;
      this.f('normal', 6.8, PDFC.tenue); this.texto('La finca sobre su forma real, levantada con los puntos del mapa.', M, y); y += 10; } else y = hz ? 46 : 74;
    this.f('black', 30, PDFC.tinta); const tamT = this.ajustar(o.titulo, W - 2 * M, 30, 20); const lt = this.partir(o.titulo, W - 2 * M).slice(0, 3); lt.forEach(l => { this.f('black', tamT, PDFC.tinta); this.texto(l, M, y + tamT * 0.3); y += tamT * 0.42; });
    y += 4; this.f('normal', 10.5, PDFC.tinta2); const ls = this.partir(o.subtitulo || '', (W - 2 * M) * 0.82).slice(0, 3); ls.forEach(l => { this.texto(l, M, y); y += 5; }); this._yLibre = y + 2;
    const yF = hz ? H - 36 : H - 54; this.yFicha = yF;
    const info = [['Finca', this.finca.nombre || '—'], ['Ubicación', ubic(this.finca) || '—'], ['Periodo', o.periodo || 'Datos a la fecha de emisión'],
      ['Emitido', fechaLarga(this.emitido)], ['Altitud y área', [this.finca.altitud && num(this.finca.altitud) + ' msnm', this.finca.areaTotal && num(this.finca.areaTotal) + ' ha'].filter(Boolean).join(', ') || '—'], ['Referencia', this.ref]];
    const cwI = (W - 2 * M) / 3; info.forEach((p, i) => { const x = M + (i % 3) * cwI, yy = yF + Math.floor(i / 3) * 13; if (i % 3 === 0) { this.draw(PDFC.linea, 0.2); d.line(M, yy - 4.6, W - M, yy - 4.6); }
      this.f('normal', 7, PDFC.tenue); this.texto(p[0], x, yy); this.f('medium', 9, PDFC.tinta); this.texto(this.partir(p[1], cwI - 4).slice(0, 2), x, yy + 4.6); });
    this.f('normal', 6.6, PDFC.tenue); this.texto('Documento generado con los datos registrados en State Origen. Las referencias técnicas y tributarias son orientativas: confírmelas con su agrónomo o contador.', M, H - 10);
    this.secciones = []; d.addPage(); this.cabeceraContinua(); this.pag1 = false; return this; };

  /* ---------- Cabecera interna y secciones ---------- */
  P.cabeceraContinua = function () { const d = this.doc; this.sello(this.M, 7.2); this.f('bold', 7.4, PDFC.tinta); this.texto('State Origen', this.M + 9.6, 10.8);
    const xa = this.M + 9.6 + this.ancho('State Origen') + 3.5; const der = [this.seccionActual, this.finca.nombre].filter(Boolean).join(' · '); this.f('normal', 7, PDFC.tenue); const wd = this.ancho(der);
    this.f('normal', 7.4, PDFC.tinta2); this.texto(this.partir(this.o.titulo || '', Math.max(30, this.x1 - xa - wd - 8))[0], xa, 10.8);
    this.f('normal', 7, PDFC.tenue); this.texto(der, this.x1, 10.8, { align: 'right' }); this.draw(PDFC.linea, 0.25); d.line(this.M, 14.2, this.x1, 14.2); this.y = 23; };
  P.seccion = function (n, titulo, desc) { const d = this.doc; if (this.y > this.H * 0.74) this.nuevaPagina(); else this.asegurar(desc ? 36 : 28); if (this.y > 30) this.y += 4;
    this.seccionActual = titulo; (this.secciones = this.secciones || []).push({ n, titulo, desc, pag: d.getCurrentPageInfo().pageNumber });
    const y0 = this.y; this.f('black', 18, PDFC.tinta); const lt = this.partir(titulo, this.cw).slice(0, 2); lt.forEach((l, i) => this.texto(l, this.x0, y0 + 1.4 + i * 7.2)); this.y = y0 + 1.4 + (lt.length - 1) * 7.2 + 3.6;
    if (desc) { this.f('normal', 9, PDFC.tinta2); const dl = this.partir(desc, this.cw * 0.88); this.texto(dl, this.x0, this.y + 1.4); this.y += dl.length * 4.1 + 2.6; }
    this.draw(PDFC.tinta, 0.35); d.line(this.x0, this.y, this.x1, this.y); this.y += 6.5;
    this._sec28 = { pag: d.getCurrentPageInfo().pageNumber, y0: y0 - 6.5, y1: this.y, n, titulo, desc }; return this; };
  P.subtitulo = function (s, der) { this.asegurar(13); this.f('bold', 10, PDFC.tinta); this.texto(s, this.x0, this.y); if (der) { this.f('normal', 7.4, PDFC.tenue); this.texto(der, this.x1, this.y, { align: 'right' }); } this.y += 5.4; return this; };

  /* ---------- Cifras: franja con reglas, sin tarjetas ---------- */
  function kpisDraw(items, cols) { items = (items || []).filter(Boolean); if (!items.length) return this; cols = cols || Math.min(4, items.length); const w = this.cw / cols, h = 21.5, d = this.doc;
    for (let i = 0; i < items.length; i += cols) { this.asegurar(h + 4); const y = this.y; this.draw(PDFC.tinta, 0.35); d.line(this.x0, y, this.x1, y);
      items.slice(i, i + cols).forEach((k, j) => { const x = this.x0 + j * w; if (j > 0) { this.draw(PDFC.linea, 0.2); d.line(x, y + 2.6, x, y + h - 2.2); } const px = x + (j > 0 ? 3.6 : 0), aw = w - (j > 0 ? 5.6 : 2);
        this.f('normal', 7.2, PDFC.tinta2); this.texto(this.partir(suav(String(k.t || '')), aw)[0] || '', px, y + 5.4);
        const col = k.tono === 'mal' ? PDFC.mal : k.tono === 'alerta' ? PDFC.alerta : PDFC.tinta; const v = String(k.v == null ? '—' : k.v);
        this.f('black', 17.5, col); this.ajustar(v, aw, 17.5, 9.5); if (this.ancho(v) > aw) { this.f('bold', 8.4, col); this.texto(this.partir(v, aw).slice(0, 2), px, y + 11); } else this.texto(v, px, y + 13.6);
        if (k.s) { const sc = k.stono ? PDFC[{ ok: 'ok', mal: 'mal', alerta: 'alerta' }[k.stono] || 'info'] : PDFC.tenue; this.f(k.stono ? 'medium' : 'normal', 6.9, sc); this.texto(this.partir(String(k.s), aw)[0], px, y + 18.4); } });
      this.y += h + 2; }
    this.y += 2; return this; }
  P.kpis = function (items, cols) { if (!this._kpisPortada && this.portadaCompleta) this._kpisPortada = (items || []).filter(k => k && k.v).slice(0, 4);
    if (!this._res33 && this.portadaCompleta) { this._k33 = this._k33 || []; (items || []).forEach(k => { if (k && k.v && k.t && !this._k33.some(z => z.t === k.t)) this._k33.push(Object.assign({ sec: this.seccionActual }, k)); }); }
    return kpisDraw.call(this, items, cols); };

  /* ---------- Notas: la palabra dice la prioridad ---------- */
  const PRIO = { mal: ['mal', 'Urgente'], alerta: ['alerta', 'Revisar'], ok: ['ok', 'Bien'], info: ['tinta2', 'Nota'] };
  function notaDraw(s, tono, titulo, lado) { const [c, w] = PRIO[tono] || PRIO.info; const ind = 22; this.f('normal', 8.6); const ls = this.partir(String(s || ''), this.cw - ind - (lado ? 34 : 0)); const h = ls.length * 4 + (titulo ? 5 : 0) + 5.4;
    this.asegurar(h + 3); const d = this.doc, y = this.y; this.draw(PDFC.linea, 0.22); d.line(this.x0, y, this.x1, y);
    this.f('bold', 7.8, PDFC[c]); this.texto(w, this.x0, y + 5.2); let yy = y + 5.2; if (titulo) { this.f('bold', 9, PDFC.tinta); this.texto(this.partir(titulo, this.cw - ind - (lado ? 34 : 0))[0], this.x0 + ind, yy); yy += 4.8; }
    this.f('normal', 8.6, PDFC.tinta2); this.texto(ls, this.x0 + ind, yy); if (lado) { this.f('normal', 6.8, PDFC.tenue); this.texto(this.partir(lado, 32)[0], this.x1, y + 5.2, { align: 'right' }); }
    this.y = y + h + 1.5; return this; }
  P.nota = function (s, tono, titulo) { if (!this._res33 && this.portadaCompleta && (tono === 'mal' || tono === 'alerta') && s) (this._n33 = this._n33 || []).push({ s: String(s), tono, titulo, sec: this.seccionActual }); return notaDraw.call(this, s, tono, titulo); };
  P.destacados = function (items, titulo) { if (!items || !items.length) return this; if (titulo) { this.asegurar(16); this.subtitulo(titulo); } items.forEach(it => notaDraw.call(this, it.d || '', it.tono || 'info', it.t)); this.y += 2; return this; };
  P.pastilla = function (txt, x, y, tono, alinear) { const [c] = TONO_PDF[tono] || TONO_PDF.marca; this.f('bold', 7, PDFC[c]); const w = this.ancho(txt); this.texto(txt, alinear === 'right' ? x : x, y, alinear === 'right' ? { align: 'right' } : {}); return w + 2; };

  /* ---------- Gráficas: sin caja de fondo, rejilla suave ---------- */
  P.marcoGrafica = function (o, h) { o = o || {}; let alto = h || o.alto || 58; const ley = (o.series || []).length > 1 || o.leyenda; const extra = (o.titulo ? 10 : 3) + 7 + (ley ? 5 : 0);
    const disp = this.H - 17 - this.y - extra; if (alto > disp && disp >= Math.max(36, alto * 0.62)) alto = disp;
    this.asegurar(alto + (o.titulo ? 10 : 3) + 7); if (o.titulo) this.subtitulo(o.titulo, o.der);
    if (ley) { this.leyenda((o.series || []).map((s, i) => ({ t: s.nombre, color: s.color || PDFC.serie[i % 6], linea: s.tipo === 'linea' })), this.x0, this.y + 1); this.y += 5.5; } return alto; };
  P.ejes = function (y0, h, x0, x1, E, fmt, der, E2, fmt2) { const d = this.doc; const yv = v => y0 + h - (v - E.a) / ((E.b - E.a) || 1) * h;
    E.t.forEach(t => { const yy = yv(t); this.draw(t === 0 ? PDFC.tinta2 : PDFC.linea, t === 0 ? 0.3 : 0.15); d.line(x0, yy, x1, yy); this.f('normal', 6.3, PDFC.tenue); this.texto((fmt || fmtCorto)(t), x0 - 1.8, yy + 1, { align: 'right' }); });
    if (E2) E2.t.forEach(t => { const yy = y0 + h - (t - E2.a) / ((E2.b - E2.a) || 1) * h; this.f('normal', 6.3, PDFC.tenue); this.texto((fmt2 || fmtCorto)(t), x1 + 1.8, yy + 1); });
    return yv; };
  P.leyenda = function (items, x, y) { let xx = x; items.forEach(it => { this.fill(it.color); if (it.linea) this.doc.rect(xx, y - 1.4, 4.4, 0.7, 'F'); else this.doc.rect(xx, y - 2.3, 2.5, 2.5, 'F'); this.f('normal', 7.2, PDFC.tinta2); this.texto(it.t, xx + (it.linea ? 5.6 : 3.8), y); xx += (it.linea ? 5.6 : 3.8) + this.ancho(it.t) + 6; }); };

  /* ---------- Pie de página y cifras de la portada ---------- */
  P.pie = function () { const d = this.doc; const n = d.getNumberOfPages();
    const S = (this.secciones || []).filter(x => x.titulo); if (this.portadaCompleta && S.length >= 3 && this.yFicha) { const top = (this._yLibre || 0) + 8, fondo = this.yFicha - 12; const lh = 5.6; const cols = S.length > 7 ? 2 : 1; const porCol = Math.ceil(S.length / cols);
      if (fondo - top >= Math.min(porCol, 4) * lh + 8) { d.setPage(1); const gap = 10, cw = (this.cw - gap * (cols - 1)) / cols; this.f('bold', 9, PDFC.tinta); this.texto('Contenido', this.x0, top); this.draw(PDFC.tinta, 0.35); d.line(this.x0, top + 2.2, this.x1, top + 2.2);
        S.forEach((s0, i) => { const c = Math.floor(i / porCol), r = i % porCol; const x = this.x0 + c * (cw + gap), y = top + 7.6 + r * lh; if (y > fondo) return; const t = this.partir(s0.titulo, cw - 14)[0];
          this.f('normal', 8.6, PDFC.tinta); this.texto(t, x, y); const wt = this.ancho(t); this.f('normal', 8.4, PDFC.tinta2); this.texto(String(s0.pag - 1), x + cw, y, { align: 'right' }); this.draw(PDFC.linea, 0.2); d.setLineDashPattern([0.3, 1.1], 0); d.line(x + wt + 2.5, y - 0.4, x + cw - 6, y - 0.4); d.setLineDashPattern([], 0); }); } }
    for (let i = this.portadaCompleta ? 2 : 1; i <= n; i++) { d.setPage(i); const y = this.H - 9.5; this.draw(PDFC.linea, 0.2); d.line(this.M, y - 4, this.W - this.M, y - 4);
      this.f('medium', 6.8, PDFC.tinta2); this.texto(this.partir([this.finca.nombre, this.o.titulo].filter(Boolean).join(' · '), this.W - 2 * this.M - 30)[0], this.M, y);
      this.f('normal', 6.2, PDFC.tenue); this.texto(this.o.pieNota || ('Generado el ' + fechaLarga(this.emitido) + ' con los datos de State Origen · referencia ' + this.ref), this.M, y + 3.2);
      this.f('medium', 7, PDFC.tinta2); this.texto((this.portadaCompleta ? i - 1 : i) + ' de ' + (this.portadaCompleta ? n - 1 : n), this.W - this.M, y, { align: 'right' }); }
    d.setPage(n); };

  /* ---------- Resumen en una página (va de segunda) ---------- */
  P.resumen33 = function () { const d = this.doc; const S0 = ((this.secciones || []).find(s => s.titulo) || {}).titulo; let K = (this._k33 || []).filter(k => k.sec !== S0); if (K.length < 4) K = []; K = K.slice(0, this.o.horizontal ? 4 : 8); const N = (this._n33 || []).slice(0, this.o.horizontal ? 3 : 5); const S = (this.secciones || []).filter(s => s.titulo);
    if (K.length < 4 && N.length < 2) return false; this._res33 = true; this.seccionActual = 'Resumen'; this.nuevaPagina(); const pag = d.getCurrentPageInfo().pageNumber;
    this.f('black', 22, PDFC.tinta); this.texto('Resumen', this.x0, this.y + 4); this.f('normal', 9, PDFC.tinta2); this.texto(this.partir([this.finca.nombre, this.o.periodo, 'emitido el ' + fechaLarga(this.emitido)].filter(Boolean).join(' · '), this.cw)[0], this.x0, this.y + 10);
    this.y += 18; if (K.length) { this.subtitulo('Cifras del informe'); kpisDraw.call(this, K, 4); }
    this.y += 2; this.subtitulo('Lo que pide atención', N.length ? N.length + ' de ' + (this._n33 || []).length : '');
    if (!N.length) notaDraw.call(this, 'Este informe no tiene alertas para el periodo.', 'ok'); else N.forEach(a => notaDraw.call(this, this.partir(a.s, this.cw - 56).slice(0, 2).join(' '), a.tono, a.titulo, a.sec));
    const fin = d.getNumberOfPages(); if (fin !== pag) { for (let p = fin; p > pag; p--) d.deletePage(p); }
    try { d.movePage(pag, 2); } catch (e) { return false; } return true; };
})();

/* ---------- Informe ejecutivo: el resultado de gestión explica su diferencia con el contable ---------- */
function notaGestion103(R, r, m) { try { const er = estadoResultados(r.desde, r.hasta); if (!er) return;
  R.nota('Este es el resultado de gestión de la cosecha: carga en el periodo todo lo gastado y suma el pergamino en bodega a precio de referencia. El resultado contable del mismo periodo es ' + pdfPesos(er.antes) + ' antes de impuestos, porque la contabilidad lleva los costos de producción al inventario y solo los reconoce cuando el café se vende. Para decidir sobre la cosecha use este; para impuestos, bancos y socios, el de los estados financieros.', 'info', 'Resultado de gestión y resultado contable'); } catch (e) {} }

/* ---------- Protocolo de beneficio impreso: mismo motor, con hojas de lectura para el beneficiadero ---------- */
fichaMetodo102 = function () { const b = bache99(); if (!b) return; const P = proc99(b); const es = etapasDe99(P.m, P.v); const M = METODOS99[P.m]; const per = PERFIL102[P.m] || {};
  conPDF94(() => { const R = new InformePDF({ titulo: 'Protocolo de beneficio · ' + M.t + (P.v ? ' ' + P.v.toLowerCase() : ''), subtitulo: 'Bache ' + (b.codigo || '') + ' · ' + CICLO_TXT(b.tipo) + ' · ' + fechaLarga(b.fecha), codigo: 'PRB', glosario: false, resumen: false });
    R.portada({ compacta: true }); R.kv([['Taza que busca', per.taza || '—'], ['Tiempo total', per.dias || '—'], ['Agua', per.agua || '—'], ['Exigencia', per.nivel || '—']], 2);
    R.parrafo(M.d, { tam: 9.4, color: PDFC.tinta }); R.espacio(2);
    conVariante102(b, () => es.forEach((ek, i) => { const F = FICHA102[ek]; const et = ETAPAS99[ek]; if (!F) return; const E = P.e[ek] || {};
      R.seccion(i + 1, (i + 1) + '. ' + et.t, F.obj);
      R.tabla({ titulo: 'Procedimiento', cols: [{ t: 'Paso', w: 0.35 }, { t: 'Qué hacer', w: 6 }, { t: 'Hecho (fecha y hora)', w: 1.5 }], comparar: false, filas: F.pasos.map((p, j) => [String(j + 1), p, (E.ps || {})[j] ? horaCorta102((E.ps || {})[j]) : '']) });
      R.tabla({ titulo: 'Puntos de control', cols: [{ t: 'Qué se mide', w: 1.5 }, { t: 'Límite', w: 1.4 }, { t: 'Cada cuánto', w: 1 }, { t: 'Con qué', w: 1.3 }, { t: 'Si se sale del límite', w: 2.4 }], comparar: false, fs: 7.6, filas: F.ctrl.map(c => [{ t: c.q, b: true }, c.lim, c.frec, c.inst, c.acc || '']) });
      const rg = et.p.filter(p => !p.op && !p.txt && (p.min != null || p.max != null) && p.u !== 'kg'); const v = valoresEtapa99(b, ek);
      if (rg.length) R.tabla({ titulo: 'Registro', cols: [{ t: 'Parámetro', w: 2.4 }, { t: 'Rango', w: 1.4, a: 'right' }, { t: 'Valor del bache', w: 1.4, a: 'right' }], comparar: false, filas: rg.map(p => [p.t, (p.min != null && p.max != null ? num(p.min) + ' a ' + num(p.max) : p.max != null ? 'hasta ' + num(p.max) : 'desde ' + num(p.min)) + (p.u ? ' ' + p.u : ''), v[p.k] != null && v[p.k] !== '' ? { t: num(v[p.k]) + (p.u ? ' ' + p.u : ''), b: true, color: fueraRango99(p, v[p.k]) ? 'mal' : null } : '']) });
      if (et.lect) { const C = LECT99[et.lect]; const L = (E.l || []).slice(); const vac = Math.max(0, (et.lect === 'ferm' ? 10 : 14) - L.length);
        R.tabla({ titulo: et.lect === 'ferm' ? 'Hoja de lecturas de la fermentación' : 'Hoja de lecturas del secado', der: 'anote cada medición', comparar: false, cols: C.map((c, j) => ({ t: c[1], w: j === 0 ? 1.6 : 1, a: j ? 'right' : 'left' })).concat([{ t: 'Quién midió', w: 1.4 }]),
          filas: L.map(r => C.map(c => r[c[0]] == null ? '' : (c[2] === 'number' ? num(r[c[0]]) : String(r[c[0]]).replace('T', ' '))).concat([''])).concat(Array.from({ length: vac }, () => C.map(() => ' ').concat([' ']))) }); }
      R.nota(F.fin, 'ok', 'Se cierra cuando'); R.nota(F.eq, 'info', 'Equipos'); if (F.riesgo) R.nota(F.riesgo, 'alerta', 'Defectos que nacen aquí'); }));
    R.guardar('protocolo-' + (b.codigo || 'bache') + '.pdf'); })(); };
