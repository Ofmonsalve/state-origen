/* ---------- v169 · Inmersivo 3D en todas las hojas de los PDF ----------
   La portada ya abría con la maqueta de la finca en luz de estudio; las hojas interiores seguían en papel blanco.
   Ahora cada hoja de cada documento (informes, planillas, comprobantes, constancias, fichas, certificados) sale con:
   · fondo de estudio: penumbra cálida con una luz alta, la misma de la app (o papel de estudio en lo que se imprime para llenar a mano);
   · cabecera con la maqueta 3D de la finca en miniatura, el documento y la sección;
   · un protagonista por hoja: la primera cifra de la hoja sale grande, el resto en fichas de vidrio;
   · fichas técnicas con líneas guía punteadas entre el dato y su valor;
   · gráficas dentro de su tarjeta de vidrio y tablas editoriales sin rejilla;
   · un acento: Cereza. Los verdes, azules y ámbar de los documentos viejos pasan a neutros.
   El color se traduce en un solo punto (los colores que cada documento pide a jsPDF), así ningún documento queda con el diseño viejo. */
const PDF3 = {
  noche: { fondo: [17, 14, 11], vidrio: [30, 25, 21], vidrio2: [39, 32, 27], borde: [62, 52, 45], linea: [50, 42, 36], tx: [246, 239, 228], tx2: [199, 189, 175], tx3: [141, 130, 118], acc: [228, 88, 59], accSuave: [64, 33, 25] },
  papel: { fondo: [245, 240, 232], vidrio: [236, 229, 218], vidrio2: [228, 219, 206], borde: [214, 203, 188], linea: [222, 212, 198], tx: [23, 19, 16], tx2: [84, 76, 68], tx3: [136, 126, 115], acc: [205, 72, 44], accSuave: [247, 226, 217] },
  fondos: {}, mq: {}
};
/* documentos que se imprimen para llenar o firmar a mano: papel de estudio */
const PAPEL3 = /planilla de campo|constancia|etiqueta|tarjeta de origen|comprobante|liquidaci[oó]n de (la )?(pasada|recolecci)/i;

/* ---------- traducción del color ---------- */
function hsl3(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function mezcla3(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function color3(rgb, modo) {
  const T = PDF3[modo] || PDF3.noche; const [r, g, b] = rgb.map(v => Math.max(0, Math.min(255, +v || 0))); const [h, s, l] = hsl3(r, g, b);
  const acento = s > .32 && (h <= 30 || h >= 335) && l > .18;
  if (modo === 'papel') {
    if (acento) return l > .82 ? T.accSuave : T.acc;
    if (l >= .965) return T.fondo; if (l <= .16) return T.tx;
    return mezcla3(T.tx, T.fondo, Math.min(1, Math.max(0, (l - .12) / .86)));
  }
  if (acento) return l > .8 ? T.accSuave : l > .62 ? [240, 138, 110] : T.acc;
  if (l >= .965) return T.fondo;
  if (l <= .14) return T.tx;
  /* neutros y colores que no son el acento: la claridad se invierte sobre la escala cálida de la noche */
  const L = 1 - l; const esc = [T.fondo, T.vidrio, T.vidrio2, T.borde, T.tx3, T.tx2, T.tx];
  const p = [0, .06, .1, .2, .5, .72, 1]; const q = Math.max(0, Math.min(1, (L - .035) / .9));
  for (let i = 1; i < p.length; i++) if (q <= p[i]) return mezcla3(esc[i - 1], esc[i], (q - p[i - 1]) / (p[i] - p[i - 1]));
  return T.tx;
}
function argsColor3(a) { if (a.length >= 3 && a.slice(0, 3).every(v => typeof v === 'number')) { if (a.length === 4 && typeof a[3] === 'number') return null; return a.slice(0, 3).map(v => v <= 1 && a.slice(0, 3).every(x => x <= 1) && a.slice(0, 3).some(x => x % 1) ? v * 255 : v); }
  if (a.length === 1 && typeof a[0] === 'number') return [a[0], a[0], a[0]];
  if (a.length === 1 && typeof a[0] === 'string') { const m = a[0].trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i); if (m) { let x = m[1]; if (x.length === 3) x = x.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16)); } }
  return null; }

/* ---------- fondo de estudio por hoja ---------- */
function fondo3(wmm, hmm, modo) {
  const clave = modo + Math.round(wmm) + 'x' + Math.round(hmm); if (PDF3.fondos[clave]) return PDF3.fondos[clave];
  const k = 4.2, W = Math.round(wmm * k), H = Math.round(hmm * k); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  if (modo === 'papel') { c.fillStyle = '#F5F0E8'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * .5, -H * .05, 10, W * .5, H * .1, Math.max(W, H) * .9); g.addColorStop(0, 'rgba(255,252,246,.95)'); g.addColorStop(1, 'rgba(232,223,210,.0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const v = c.createLinearGradient(0, H * .75, 0, H); v.addColorStop(0, 'rgba(210,198,182,0)'); v.addColorStop(1, 'rgba(210,198,182,.28)'); c.fillStyle = v; c.fillRect(0, H * .75, W, H * .25); }
  else { c.fillStyle = '#110e0b'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * .56, -H * .04, 10, W * .5, H * .06, Math.max(W, H) * .78); g.addColorStop(0, 'rgba(92,62,42,.62)'); g.addColorStop(.42, 'rgba(44,32,24,.35)'); g.addColorStop(1, 'rgba(17,14,11,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const v = c.createLinearGradient(0, H * .7, 0, H); v.addColorStop(0, 'rgba(9,7,6,0)'); v.addColorStop(1, 'rgba(9,7,6,.55)'); c.fillStyle = v; c.fillRect(0, H * .7, W, H * .3); }
  /* grano fino, para que la luz no se vea plana en pantalla */
  try { const im = c.getImageData(0, 0, W, H), d = im.data; let s = 7; for (let i = 0; i < d.length; i += 4) { s = (s * 16807) % 2147483647; const n = ((s & 255) - 128) * (modo === 'papel' ? .035 : .05); d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(im, 0, 0); } catch (e) {}
  return (PDF3.fondos[clave] = cv.toDataURL('image/jpeg', .82));
}
/* maqueta 3D de la finca para la cabecera de cada hoja */
function mqMini3(modo) {
  if (PDF3.mq[modo]) return PDF3.mq[modo]; try { let im = typeof MQ3 !== 'undefined' && MQ3.img; if (!im || !im.complete || !im.naturalWidth) im = typeof OBJ3 !== 'undefined' && OBJ3.finca && OBJ3.finca.img; if (!im || !im.complete || !im.naturalWidth) return null;
    const W = 360, H = 200; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); const T = PDF3[modo];
    c.fillStyle = `rgb(${T.fondo.join(',')})`; c.fillRect(0, 0, W, H); const s = Math.min(W * 1.04, H * 1.9); c.drawImage(im, (W - s) / 2, (H - s) / 2 + 6, s, s);
    return (PDF3.mq[modo] = cv.toDataURL('image/jpeg', .86)); } catch (e) { return null; } }

function mqGrande3(modo) { const k = 'G' + modo; if (PDF3.mq[k]) return PDF3.mq[k]; try { let im = typeof MQ3 !== 'undefined' && MQ3.img; if (!im || !im.complete || !im.naturalWidth) im = typeof OBJ3 !== 'undefined' && OBJ3.finca && OBJ3.finca.img; if (!im || !im.complete || !im.naturalWidth) return null;
    const W = 900, H = 504; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); const T = PDF3[modo] || PDF3.noche; c.fillStyle = `rgb(${T.fondo.join(',')})`; c.fillRect(0, 0, W, H); const s = Math.min(W * 1.02, H * 1.8); c.drawImage(im, (W - s) / 2, (H - s) / 2 + 10, s, s);
    return (PDF3.mq[k] = cv.toDataURL('image/jpeg', .86)); } catch (e) { return null; } }
function portadaSinMaqueta3(wmm, hmm, o) { const k = 8, W = Math.round(wmm * k), H = Math.round(hmm * k); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createRadialGradient(W / 2, H * .25, 10, W / 2, H * .3, W * .75); g.addColorStop(0, '#4a3424'); g.addColorStop(.55, '#1c1511'); g.addColorStop(1, '#0d0b09'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const pal = (o && o.portadaPalabra) || (/compra/i.test((o && o.titulo) || '') ? 'Compra' : String((o && o.titulo) || 'Informe').split(' ')[0]); let fs = H * .42; c.fillStyle = 'rgba(246,239,228,.95)'; c.textAlign = 'center'; const fnt = () => { c.font = `800 ${fs}px "Funnel Display", Geist, sans-serif`; try { c.letterSpacing = '-' + Math.round(fs * .06) + 'px'; } catch (e) {} }; fnt(); while (fs > 40 && c.measureText(pal).width > W * .84) { fs *= .94; fnt(); } c.fillText(pal, W / 2, H * .44); try { c.letterSpacing = '0px'; } catch (e) {}
  const im = OBJ3.im['moneda-marfil']; if (im && im.complete && im.naturalWidth) { const cw = W * .2, ch = cw * im.naturalHeight / im.naturalWidth, paso = ch * .15; [[.36, 9], [.5, 14], [.64, 6]].forEach(([fx, n]) => { for (let i = 0; i < n; i++) c.drawImage(im, W * fx - cw / 2, H * .86 - ch - i * paso, cw, ch); }); }
  const sf = c.createLinearGradient(0, H * .82, 0, H); sf.addColorStop(0, 'rgba(13,11,9,0)'); sf.addColorStop(1, 'rgba(13,11,9,1)'); c.fillStyle = sf; c.fillRect(0, H * .82, W, H * .18);
  c.font = `500 ${Math.round(3.2 * k)}px "O3 Mono", ui-monospace, monospace`; c.fillStyle = 'rgba(246,239,228,.72)'; c.textAlign = 'left'; c.fillText('STATE ORIGEN', 14 * k, 14 * k); return cv.toDataURL('image/jpeg', .88); }
/* ---------- cada documento jsPDF pasa por aquí ---------- */
function prepararDoc3(d, modo) {
  if (!d || d.__o3) return d; d.__o3 = modo = modo || window.__pdf3modo || 'noche';
  const sf = d.setFillColor.bind(d), sd = d.setDrawColor.bind(d), st = d.setTextColor.bind(d);
  const libre = () => { try { return d.__o3libre && d.__o3libre(d.internal.getCurrentPageInfo().pageNumber); } catch (e) { return false; } };
  const envolver = fn => function () { if (d.__o3crudo || libre()) return fn.apply(null, arguments); const c = argsColor3([...arguments]); return c ? fn(...color3(c, modo)) : fn.apply(null, arguments); };
  d.setFillColor = envolver(sf); d.setDrawColor = envolver(sd); d.setTextColor = envolver(st); d.__o3c = { sf, sd, st };
  const pinta = () => { try { const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(); d.addImage(fondo3(W, H, modo), 'JPEG', 0, 0, W, H, 'fondo3' + modo + Math.round(W), 'FAST'); } catch (e) {} };
  const ap = d.addPage.bind(d); d.addPage = function () { const r = ap.apply(null, arguments); pinta(); try { d.setTextColor(0); d.setDrawColor(0); } catch (e) {} return r; };
  pinta(); try { d.setTextColor(0); d.setDrawColor(0); } catch (e) {} return d;
}
(function parcharJsPDF3() {
  const intento = () => { const J = window.jspdf && window.jspdf.jsPDF; if (!J || J.__o3) return !!(J && J.__o3);
    function J3() { const d = new J(...arguments); return prepararDoc3(d); }
    Object.getOwnPropertyNames(J).forEach(k => { if (!['length', 'name', 'prototype', 'caller', 'arguments'].includes(k)) try { J3[k] = J[k]; } catch (e) {} }); J3.prototype = J.prototype; J3.__o3 = 1; window.jspdf.jsPDF = J3; return true; };
  if (!intento()) { const t = setInterval(() => { if (intento()) clearInterval(t); }, 400); }
})();

/* ---------- el motor de informes ---------- */
(function () { try {
  if (typeof InformePDF === 'undefined') return; const P = InformePDF.prototype;
  const Base = InformePDF;
  InformePDF = class extends Base { constructor(o) { window.__pdf3modo = PAPEL3.test([o && o.titulo, o && o.codigo].join(' ')) ? 'papel' : 'noche'; super(o); window.__pdf3modo = null; this.m3 = this.doc.__o3 || 'noche'; this.T3 = PDF3[this.m3];
    /* documentos que dibujan su propio título sin portada: reciben la cabecera de estudio y se omite su título repetido */
    if (/planilla de campo/i.test((o && o.titulo) || '')) { try { const mq = mqMini3(this.m3); if (mq) this.doc.addImage(mq, 'JPEG', this.x1 - 38, 3, 38, 21, 'mq3' + this.m3, 'FAST'); } catch (e) {} } } };
  /* colores exactos del sistema, sin pasar por la traducción */
  P.c3 = function (tipo, c) { const f = this.doc.__o3c; if (!f) { this.doc[{ f: 'setFillColor', d: 'setDrawColor', t: 'setTextColor' }[tipo]](...c); return this; } f[{ f: 'sf', d: 'sd', t: 'st' }[tipo]](...c); return this; };
  P.t3 = function (k) { return (this.T3 || PDF3.noche)[k]; };
  P.op3 = function (a) { try { this.doc.setGState(new this.doc.GState({ opacity: a, 'stroke-opacity': a })); } catch (e) {} return this; };
  P.vidrio3 = function (x, y, w, h, r, o) { o = o || {}; const d = this.doc; this.c3('f', this.t3(o.fuerte ? 'vidrio2' : 'vidrio')); this.op3(this.m3 === 'papel' ? .75 : .82); d.roundedRect(x, y, w, h, r, r, 'F'); this.op3(1);
    this.c3('d', this.t3('borde')); d.setLineWidth(.2); d.roundedRect(x, y, w, h, r, r, 'S'); return this; };

  /* la portada completa es de la noche: la hoja 1 no se traduce; las portadas compactas (franja) tampoco */
  const _port = P.portada; P.portada = function () { const d = this.doc; d.__o3libre = n => n === 1; let r; try { r = _port.apply(this, arguments); } finally { if (!this.portadaCompleta) { const yb = this.y; d.__o3libre = null; this._franja3 = yb; } }
    /* una portada sin la maqueta de la finca (por ejemplo, el estudio de otra finca): luz de estudio, la palabra del documento grande y las fichas de valor delante */
    try { if (this.portadaCompleta && !this._portada169 && !this.o.horizontal) { const img = portadaSinMaqueta3(this.W, 147, this.o); if (img) { const n = d.internal.getNumberOfPages(); d.setPage(1); d.addImage(img, 'JPEG', 0, 0, this.W, 147, undefined, 'FAST'); d.setPage(n); } } } catch (e) {}
    return r; };

  /* ---------- cabecera de cada hoja ---------- */
  P.cabeceraContinua = function () { const d = this.doc, M = this.M, W = this.W; const T = this.T3 || PDF3.noche;
    const mq = mqMini3(this.m3 || 'noche'); let xr = this.x1;
    if (mq && W >= 140) { const iw = 27, ih = 15; try { d.addImage(mq, 'JPEG', this.x1 - iw, 5.5, iw, ih, 'mq3' + (this.m3 || ''), 'FAST'); xr = this.x1 - iw - 4; } catch (e) {} }
    this.fm('medium', 5.4, T.acc); this.c3('t', T.acc); const w0 = this.rot ? this.rot('State Origen', M, 11, { cs: .7 }) : (this.texto('STATE ORIGEN', M, 11), 20);
    this.f('medium', 7.6); this.c3('t', T.tx); this.texto(this.partir(this.o.titulo || '', Math.max(40, xr - M - w0 - 8))[0], M + w0 + 4, 11);
    const sec = String(this.seccionActual || this.finca.nombre || ''); this.fm('normal', 5.2); this.c3('t', T.tx3); if (this.rot) this.rot(sec.slice(0, 46), xr, 11, { align: 'right', cs: .35 }); else this.texto(sec, xr, 11, { align: 'right' });
    this.f('normal', 6.2); this.c3('t', T.tx3); this.texto([this.finca.nombre, this.o.periodo].filter(Boolean).join('  ·  '), M + w0 + 4, 15.2);
    this.c3('d', T.linea); d.setLineWidth(.22); d.line(M, 22.6, this.x1, 22.6); this.c3('f', T.acc); d.rect(M, 22.35, 12, .5, 'F'); this.y = 32; this._hero3 = null; };

  /* ---------- secciones: número, título grande, entrada ---------- */
  P.seccion = function (n, titulo, desc) { if (this.asegPortada161) this.asegPortada161(); const d = this.doc, T = this.T3 || PDF3.noche;
    if (this.y > this.H * .7) this.nuevaPagina(); else this.asegurar(desc ? 46 : 34); if (this.y > 34) this.y += 6;
    this.seccionActual = titulo; (this.secciones = this.secciones || []).push({ n, titulo, desc, pag: d.getCurrentPageInfo().pageNumber });
    const y0 = this.y; const chico = this.W < 160; let y = y0;
    if (n) { this.fm('medium', 6.4); this.c3('t', T.acc); const w = this.rot(String(n).padStart(2, '0'), this.x0, y0, { cs: .5 }); this.c3('d', T.borde); d.setLineWidth(.22); d.line(this.x0 + w + 3, y0 - 1.1, this.x0 + w + 20, y0 - 1.1); y += 10; } else y += 5;
    const ts = chico ? 18 : 25; this.serif('normal', ts); this.c3('t', T.tx); const lt = this.partir(titulo, this.cw * .92).slice(0, 2); lt.forEach((l, i) => { this.serif('normal', ts); this.c3('t', T.tx); this.texto(l, this.x0, y + i * ts * .4); }); y += (lt.length - 1) * ts * .4 + 5.5;
    if (desc) { this.f('normal', 8.8); this.c3('t', T.tx2); const dl = this.partir(desc, this.cw * .78).slice(0, 4); this.texto(dl, this.x0, y + 1.4); y += dl.length * 4.1 + 3; }
    this.y = y + 6; this._sec28 = { pag: d.getCurrentPageInfo().pageNumber, y0: y0 - 6.5, y1: this.y, n, titulo, desc }; return this; };
  P.subtitulo = function (s, der) { this.asegurar(14); const T = this.T3 || PDF3.noche; this.f('bold', 9.6); this.c3('t', T.tx); const w = this.ancho(s); this.texto(s, this.x0, this.y);
    if (der) { this.fm('normal', 5.4); this.c3('t', T.tx3); this.rot(this.partir(der, Math.max(20, this.cw - w - 8))[0], this.x1, this.y, { align: 'right', cs: .3 }); } this.y += 6; return this; };

  /* ---------- cifras: una protagonista por hoja, el resto en vidrio ---------- */
  const tono3 = (T, k) => (k === 'mal' || k === 'alerta') ? T.acc : T.tx;
  /* cifra protagonista de la hoja, con su objeto 3D al lado: la cereza a escala de los kilos, las fichas de valor para la plata, la maqueta para el área */
  const numTxt3 = v => { const t = String(v).replace(/\s/g, ''); const neg = /^[−-]/.test(t); let m = t.match(/[\d.,]+/); if (!m) return null; let x = +m[0].replace(/\./g, '').replace(',', '.'); if (/M\b|M$/.test(t)) x *= 1e6; else if (/mil/.test(t)) x *= 1e3; return neg ? -x : x; };
  P.objeto3 = function (k, x, yb, w, h) { const d = this.doc; const v = String(k.v == null ? '' : k.v); const claro = this.m3 === 'papel';
    if (/kg\/h/.test(v) || /\bkg\b/.test(v)) { const pn = png3('monton', 620); if (!pn) return false; const kg = Math.abs(numTxt3(v) || 0); const e = /kg\/h/.test(v) ? .5 : Math.max(.42, Math.min(1, Math.sqrt(kg / 2600)));
      const iw = Math.min(w, h / pn.r) * e, ih = iw * pn.r; try { d.addImage(pn.url, 'PNG', x + (w - iw) / 2, yb - ih, iw, ih, 'o3monton', 'FAST'); } catch (er) { return false; }
      this.fm('normal', 5); this.c3('t', this.T3.tx3); this.rot(/kg\/h/.test(v) ? 'rendimiento' : 'a escala de los kilos', x + w / 2, yb + 4, { align: 'center', cs: .35 }); return true; }
    if (/^[−-]?\$/.test(v.trim())) { const a = Math.abs(numTxt3(v) || 0); if (!a) return false; const neg = (numTxt3(v) || 0) < 0 || k.tono === 'mal' || k.tono === 'alerta'; const pn = png3(neg ? 'moneda-cereza' : 'moneda-marfil'); if (!pn) return false;
      const pilas = a >= 1e7 ? 3 : a >= 1e6 ? 2 : 1; const n = Math.max(2, Math.min(14, Math.round(2.4 * Math.log10(Math.max(1, a) / 1e4) + 3))); const cw = Math.min(26, w / (pilas + .6)); const ch = cw * pn.r, paso = ch * .15;
      for (let p = 0; p < pilas; p++) { const nn = Math.max(2, Math.round(n * [1, .72, .5][p])); const px = x + w / 2 - (pilas * cw * .9) / 2 + p * cw * .9; const py = yb - ch - p * 1.2; for (let i = 0; i < nn; i++) try { d.addImage(pn.url, 'PNG', px, py - i * paso, cw, ch, 'o3' + pn.k, 'FAST'); } catch (er) {} }
      return true; }
    if (/\bha\b/.test(v) || /lote/i.test(String(k.t || ''))) { const mq = mqGrande3(this.m3); if (!mq) return false; const iw = Math.min(w, h / .56), ih = iw * .56; try { d.addImage(mq, 'JPEG', x + (w - iw) / 2, yb - ih, iw, ih, 'mqG' + this.m3, 'FAST'); } catch (er) { return false; } return true; }
    return false; };
  function heroe(k) { const d = this.doc, T = this.T3; const h = 50; this.asegurar(h + 8); const y = this.y; const wNum = this.cw * .54;
    this.fm('normal', 5.6); this.c3('t', T.tx3); this.rot(String(k.t || ''), this.x0, y + 3, { cs: .4 }); this.c3('f', tono3(T, k.tono) === T.acc ? T.acc : T.tx); d.circle(this.x0 - 3, y + 2.2, .8, 'F');
    const conObj = this.objeto3(k, this.x0 + wNum + 4, y + h - 4, this.cw - wNum - 4, h - 6);
    const v = String(k.v == null ? '—' : k.v); let tam = 52; const lim = conObj ? wNum : this.cw * .9; this.serif('normal', tam); while (tam > 24 && this.ancho(v) > lim) { tam -= 2; this.doc.setFontSize(tam); } this.c3('t', tono3(T, k.tono)); this.texto(v, this.x0 - tam * .02, y + 3 + tam * .36);
    let yy = y + 3 + tam * .36 + 7; if (k.s) { this.f('normal', 8.6); this.c3('t', T.tx2); const ls = this.partir(String(k.s), lim * .95).slice(0, 2); this.texto(ls, this.x0, yy); yy += ls.length * 4; }
    this.y = Math.max(yy, conObj ? y + h + 2 : 0) + 6; }
  function fichas(items, cols) { const d = this.doc, T = this.T3; cols = cols || Math.min(4, items.length); const gap = 4, w = (this.cw - gap * (cols - 1)) / cols, h = 24, r = 4;
    for (let i = 0; i < items.length; i += cols) { this.asegurar(h + 4); const y = this.y;
      items.slice(i, i + cols).forEach((k, j) => { const x = this.x0 + j * (w + gap); this.vidrio3(x, y, w, h, r); const ac = tono3(T, k.tono) === T.acc; const px = x + 4, aw = w - 8;
        this.fm('normal', 5.1); this.c3('t', T.tx3); const lab = String(k.t || ''); let lt = lab; while (lt.length > 4 && this.anchoRot(lt, .3) > aw) lt = lt.slice(0, -2); if (lt !== lab) lt = lt.replace(/\s+\S*$/, '') + '…'; this.rot(lt, px, y + 6.4, { cs: .3 });
        if (ac) { this.c3('f', T.acc); d.circle(x + w - 4.6, y + 5.2, .9, 'F'); }
        const v = String(k.v == null ? '—' : k.v); this.serif('normal', 17); this.ajustar(v, aw, 17, 9); this.c3('t', ac ? T.acc : T.tx); if (this.ancho(v) > aw) { this.f('bold', 8.4); this.c3('t', T.tx); this.texto(this.partir(v, aw).slice(0, 2), px, y + 12.4); } else this.texto(v, px, y + 15.6);
        if (k.s) { this.f('normal', 6.5); this.c3('t', T.tx2); this.texto(this.partir(String(k.s), aw)[0], px, y + 20.6); } });
      this.y += h + gap; } this.y += 2; }
  P.kpis = function (items, cols) { if (this.asegPortada161) this.asegPortada161(); items = (items || []).filter(Boolean); if (!items.length) return this;
    if (!this._kpisPortada && this.portadaCompleta) this._kpisPortada = items.filter(k => k && k.v).slice(0, 4);
    if (!this._res33 && this.portadaCompleta) { this._k33 = this._k33 || []; items.forEach(k => { if (k && k.v && k.t && !this._k33.some(z => z.t === k.t)) this._k33.push(Object.assign({ sec: this.seccionActual }, k)); }); }
    const pag = this.doc.getCurrentPageInfo().pageNumber; const cabe = this.y + 44 + 30 < this.H - 20;
    if (this._hero3 !== pag && this.W >= 190 && !this.o.horizontal && cabe && items[0] && items[0].v != null && String(items[0].v).length <= 14 && String(items[0].v).length >= 3 && !this._res33) { this._hero3 = pag; heroe.call(this, items[0]); items = items.slice(1); if (!items.length) return this; cols = Math.min(cols || 4, items.length); }
    fichas.call(this, items, cols); return this; };
  P.cifraGrande && (function () { const _cg = P.cifraGrande; P.cifraGrande = function () { this._hero3 = this.doc.getCurrentPageInfo().pageNumber; return _cg.apply(this, arguments); }; })();

  /* ---------- notas: vidrio con la palabra de prioridad ---------- */
  const PRIO3 = { mal: 'Urgente', alerta: 'Revisar', ok: 'Bien', info: 'Nota', marca: 'Nota', oro: 'Nota' };
  function nota3(s, tono, titulo) { const d = this.doc, T = this.T3; const ac = tono === 'mal' || tono === 'alerta'; const ind = 24; const anchoT = this.cw - ind - 6;
    this.f('bold', 8.8); const lt = titulo ? this.partir(titulo, anchoT).slice(0, 2) : []; this.f('normal', 8.4); const ls = this.partir(String(s || ''), anchoT); const h = ls.length * 3.9 + lt.length * 4.4 + (lt.length ? .6 : 0) + 9;
    this.asegurar(h + 4); const y = this.y; this.vidrio3(this.x0, y, this.cw, h, 4, { fuerte: ac }); if (ac) { this.c3('f', T.acc); d.roundedRect(this.x0 + 3, y + 4, .9, h - 8, .45, .45, 'F'); }
    this.fm('medium', 5.4); this.c3('t', ac ? T.acc : T.tx3); this.rot(PRIO3[tono] || 'Nota', this.x0 + 6.4, y + 6.6, { cs: .45 }); let yy = y + 6.6;
    if (lt.length) { this.f('bold', 8.8); this.c3('t', T.tx); this.texto(lt, this.x0 + ind, yy); yy += lt.length * 4.4 + .6; }
    this.f('normal', 8.4); this.c3('t', T.tx2); this.texto(ls, this.x0 + ind, yy); this.y = y + h + 5; return this; }
  P.nota = function (s, tono, titulo) { if (!this._res33 && this.portadaCompleta && (tono === 'mal' || tono === 'alerta') && s) (this._n33 = this._n33 || []).push({ s: String(s), tono, titulo, sec: this.seccionActual }); return nota3.call(this, s, tono, titulo); };
  P.destacados = function (items, titulo) { if (!items || !items.length) return this; if (titulo) { this.asegurar(16); this.subtitulo(titulo); } items.forEach(it => nota3.call(this, it.d || '', it.tono || 'info', it.t)); this.y += 2; return this; };

  /* ---------- ficha técnica: dato, línea guía punteada y valor ---------- */
  P.kv = function (pares, cols) { if (this.asegPortada161) this.asegPortada161(); const d = this.doc, T = this.T3; cols = cols || 2; const gap = 12; const gw = (this.cw - (cols - 1) * gap) / cols; const filas = Math.ceil(pares.length / cols);
    for (let r = 0; r < filas; r++) { this.asegurar(8.5); for (let c = 0; c < cols; c++) { const p = pares[r * cols + c]; if (!p) continue; const x = this.x0 + c * (gw + gap); const val = String(p[1] == null ? '—' : p[1]);
      const mono = /^[\s$−\-+0-9.,%:/]+(\s?(kg|h|M|mil|ha|d|%|msnm|m|cm|plantas|años?))?$/.test(val);
      this.f('normal', 7.8); this.c3('t', T.tx3); const et = this.partir(p[0], gw * .42)[0]; this.texto(et, x, this.y); const we = this.ancho(et);
      (mono ? this.fm(p[2] ? 'medium' : 'normal', 8.4) : this.f(p[2] ? 'bold' : 'medium', 8.4)); let tam = 8.4; while (tam > 6.2 && this.ancho(val) > gw * .56) { tam -= .4; d.setFontSize(tam); }
      const v = this.ancho(val) <= gw * .56 ? val : this.partir(val, gw * .56)[0]; this.c3('t', p[3] === 'mal' || p[3] === 'alerta' || p[3] === 'coral' ? T.acc : T.tx); this.texto(v, x + gw, this.y, { align: 'right' }); const wv = this.ancho(v);
      const a = x + we + 2.4, b = x + gw - wv - 2.4; if (b - a > 3) { this.c3('d', T.borde); d.setLineWidth(.2); d.setLineDashPattern([.3, 1.1], 0); d.line(a, this.y - .6, b, this.y - .6); d.setLineDashPattern([], 0); } }
      this.y += 7; }
    this.y += 3; return this; };

  /* ---------- gráficas en su tarjeta de vidrio ---------- */
  const _marco = P.marcoGrafica; P.marcoGrafica = function (o, h) { const alto = _marco.apply(this, arguments); try { const T = this.T3; this.vidrio3(this.x0 - 4, this.y - 2, this.cw + 8, alto + 8, 6); this.c3('t', T.tx); } catch (e) {} this.y += 2; return alto; };


  /* ---------- lectura ejecutiva: la conclusión es la protagonista ---------- */
  P.resumen33 = function () { const d = this.doc, T = this.T3; const enPortada = new Set((this._kpisPortada || []).map(k => k.t)); let K = (this._k33 || []).filter(k => !enPortada.has(k.t)); if (K.length < 4) K = (this._k33 || []).slice(0); K = K.slice(0, this.o.horizontal ? 4 : 8);
    const N0 = (this._n33 || []); const Nn = N0.slice(0, this.o.horizontal ? 3 : 5); const V = this._ver161;
    if (!V && K.length < 4 && Nn.length < 2) return false; this._res33 = true; this.seccionActual = 'Lectura ejecutiva'; this.nuevaPagina(); const pag = d.getCurrentPageInfo().pageNumber;
    this.fm('medium', 6); this.c3('t', T.acc); this.rot('Lectura ejecutiva', this.x0, this.y + 1, { cs: .6 });
    this.serif('normal', 30); this.c3('t', T.tx); this.texto('Lo esencial', this.x0, this.y + 14);
    this.f('normal', 8.4); this.c3('t', T.tx3); this.texto(this.partir([this.finca.nombre, this.o.periodo, 'emitido el ' + fechaLarga(this.emitido)].filter(Boolean).join('  ·  '), this.cw)[0], this.x0, this.y + 21);
    this.y += 32;
    if (V) { const ac = V.tono === 'mal' || V.tono === 'alerta'; this.serif('normal', 19); const lt = this.partir(V.t, this.cw - 10).slice(0, 4); this.f('normal', 8.8); const la = V.a ? this.partir(V.a, this.cw * .8).slice(0, 4) : [];
      const y0 = this.y; this.c3('f', ac ? T.acc : T.tx3); d.roundedRect(this.x0, y0 - 5, 1, lt.length * 8 + 2, .5, .5, 'F'); let y = y0; lt.forEach(l => { this.serif('normal', 19); this.c3('t', T.tx); this.texto(l, this.x0 + 7, y + 1.6); y += 8; });
      if (la.length) { y += 1; this.f('normal', 8.8); this.c3('t', T.tx2); this.texto(la, this.x0 + 7, y); y += la.length * 4.1; } this.y = y + 10; }
    if (K.length) { this.subtitulo('Cifras del informe', K.length + ' cifras'); this.y += 1; fichas.call(this, K, 4); }
    this.y += 2; this.subtitulo('Lo que pide atención', Nn.length ? Nn.length + ' de ' + N0.length : 'sin alertas');
    if (!Nn.length) nota3.call(this, 'Este informe no tiene alertas para el periodo.', 'ok'); else Nn.forEach(a => nota3.call(this, this.partir(a.s, this.cw - 60).slice(0, 2).join(' '), a.tono, a.titulo));
    const S = (this.secciones || []).filter(x => x.titulo && x.titulo !== 'Lectura ejecutiva'); const fila = this.o.horizontal ? 5.6 : 9; const cabe = Math.floor((this.H - 26 - this.y - 16) / fila);
    if (S.length >= 3 && cabe >= 3) { this.y += 4; this.subtitulo('Recorrido', 'sección y página'); this.y += 1;
      S.slice(0, cabe).forEach((s0, i) => { const y = this.y; this.fm('medium', 6.4); this.c3('t', T.acc); this.texto(String(s0.n || i + 1).padStart(2, '0'), this.x0, y + 3.4); const t = this.partir(s0.titulo, this.cw - 40)[0]; this.f('bold', 8.6); this.c3('t', T.tx); this.texto(t, this.x0 + 10, y + 3.4); const wt = this.ancho(t);
        const pg = String(this.portadaCompleta ? s0.pag - 1 : s0.pag).padStart(2, '0'); this.fm('normal', 7); this.c3('t', T.tx2); this.texto(pg, this.x1, y + 3.4, { align: 'right' });
        this.c3('d', T.borde); d.setLineWidth(.2); d.setLineDashPattern([.3, 1.1], 0); d.line(this.x0 + 12 + wt, y + 2.8, this.x1 - 8, y + 2.8); d.setLineDashPattern([], 0);
        if (s0.desc && !this.o.horizontal) { this.f('normal', 7); this.c3('t', T.tx3); this.texto(this.partir(s0.desc, this.cw - 40)[0], this.x0 + 10, y + 7.1); }
        this.y += fila; }); }
    const fin = d.getNumberOfPages(); if (fin !== pag) { for (let p = fin; p > pag; p--) d.deletePage(p); }
    try { d.movePage(pag, 2); } catch (e) { return false; } return true; };

  /* ---------- documentos sin portada completa (planillas, comprobantes, libros): cabecera de estudio con la maqueta ---------- */
  function franja3(o) { const d = this.doc, T = this.T3, W = this.W, M = this.M; const chico = W < 160; o = o || this.o;
    const mq = mqMini3(this.m3 || 'noche'); let xr = this.x1; if (mq && !chico) { const iw = 52, ih = 29; try { d.addImage(mq, 'JPEG', this.x1 - iw, 4, iw, ih, 'mq3' + (this.m3 || ''), 'FAST'); xr = this.x1 - iw - 6; } catch (e) {} }
    this.fm('medium', 5.6); this.c3('t', T.acc); this.rot('State Origen', M, 11, { cs: .7 }); this.fm('normal', 5.4); this.c3('t', T.tx3); this.rot([this.finca.nombre, this.ref].filter(Boolean).join('  ·  '), xr, 11, { align: 'right', cs: .35 });
    const tw = xr - M; const ts = chico ? 17 : 24; this.serif('normal', ts); const tam = this.ajustar(o.titulo, tw, ts, 12); this.c3('t', T.tx); this.texto(this.partir(o.titulo, tw)[0], M, 23);
    const sub = [o.subtitulo, o.periodo].filter(Boolean).join('  ·  '); if (sub) { this.f('normal', chico ? 7 : 8); this.c3('t', T.tx2); this.texto(this.partir(sub, tw)[0], M, 29.5); }
    this.c3('d', T.linea); d.setLineWidth(.22); d.line(M, 35, this.x1, 35); this.c3('f', T.acc); d.rect(M, 34.75, 12, .5, 'F');
    this.y = 44; this.pag1 = true; this.degradadoFranja = true; this._franja161 = true; return this; }
  P.franja3 = function (o) { return franja3.call(this, o || this.o); };
  const _tx3 = P.texto; P.texto = function (s0) { if (this._saltar3 && String(s0) === this._saltar3) { this._saltar3 = null; return; } return _tx3.apply(this, arguments); };
  /* el sello viejo se vuelve la maqueta de la finca en miniatura */
  P.sello = function (x, y) { const mq = mqMini3(this.m3 || 'noche'); if (mq) { try { this.doc.addImage(mq, 'JPEG', x - 1.5, y - 1.2, 11, 6.2, 'mq3' + (this.m3 || ''), 'FAST'); return; } catch (e) {} } const T = this.T3 || PDF3.noche; this.c3('d', T.acc); this.doc.setLineWidth(.4); this.doc.circle(x + 3.6, y + 3.1, 2.6, 'S'); };
  const _p3 = P.portada; P.portada = function (o) { const oo = Object.assign({}, this.o, o || {}); if (oo.alto || oo.formato === 'a5' || this.W < 200 || oo.compacta) { this._txt = this._txt || []; return franja3.call(this, oo); } return _p3.apply(this, arguments); };
  P.asegPortada161 = function () { if (this.pag1 || this.portadaCompleta || this._franja161 || this._sinPortada161) return; try { if (this.doc.getNumberOfPages() === 1 && this.y <= this.M + .01) franja3.call(this, Object.assign({}, this.o)); else this._sinPortada161 = true; } catch (e) { this._sinPortada161 = true; } };


  /* ---------- rentabilidad: cada rubro es una columna de fichas 3D (marfil lo que entra, Cereza lo que sale) ---------- */
  P.cascadaPlana3 = P.cascada; P.cascada = function (items, o) { o = o || {}; const d = this.doc, T = this.T3; const pm = png3('moneda-marfil'), pc = png3('moneda-cereza'); if (!pm || !pc || !items || !items.length) return this.cascadaPlana3 ? this.cascadaPlana3(items, o) : this;
    const h = this.marcoGrafica(Object.assign({ series: [] }, o, { alto: Math.max(o.alto || 0, 78) })); const x0 = this.x0 + 15, x1 = this.x1 - 2, y0 = this.y + 4; const n = items.length;
    let acc = 0; const pts = items.map(it => { if (it.total) { acc = it.v; return { a: 0, b: it.v, it }; } const p = { a: acc, b: acc + it.v, it }; acc += it.v; return p; });
    const vs = pts.flatMap(p => [p.a, p.b]); const E = escalaBonita(Math.min(0, ...vs), Math.max(1, ...vs), 4); const yv = this.ejes(y0, h - 16, x0, x1, E, o.fmt || fmtCorto); const bw = (x1 - x0) / n;
    pts.forEach((p, i) => { const pos = p.it.total ? p.b >= 0 : p.it.v >= 0; const pn = pos ? pm : pc; const cw = Math.min(bw * .72, 20), ch = cw * pn.r, paso = ch * .15; const x = x0 + bw * i + (bw - cw) / 2;
      const yTop = yv(Math.max(p.a, p.b)), yBot = yv(Math.min(p.a, p.b)); const alto = Math.max(0, yBot - yTop); const nn = Math.abs(n0(p.it.v)) < 1e-6 && !p.it.total ? 0 : Math.max(1, Math.round(alto / paso));
      for (let k = 0; k < nn; k++) { const yy = yBot - ch * .72 - k * paso; try { d.addImage(pn.url, 'PNG', x, yy, cw, ch, 'o3' + pn.k, 'FAST'); } catch (e) {} }
      this.fm('medium', 6); this.c3('t', pos ? T.tx : T.acc); this.texto(fmtCorto(p.it.v), x + cw / 2, yTop - ch * .72 - 1.6, { align: 'center' });
      this.f('normal', 6); this.c3('t', T.tx2); this.texto(this.partir(p.it.t, bw - 1).slice(0, 2), x + cw / 2, y0 + h - 10.5, { align: 'center' });
      if (i < n - 1) { this.c3('d', T.borde); d.setLineWidth(.15); d.setLineDashPattern([.8, .8], 0); d.line(x + cw, yv(p.b), x0 + bw * (i + 1) + (bw - cw) / 2, yv(p.b)); d.setLineDashPattern([], 0); } });
    this.y = y0 + h + 3; return this; };

  /* ---------- quien recogió: cada persona con su montón de cereza a escala de sus kilos, antes de la tabla ---------- */
  const _tabla3 = P.tabla; P.tabla = function (o) { try { if (o && !this._res33 && Array.isArray(o.cols) && Array.isArray(o.filas) && o.filas.length >= 2 && o.filas.length <= 8 && !this.o.horizontal && /recolector|persona|trabajador/i.test(String(o.cols[0] && o.cols[0].t || ''))) {
      const ik = o.cols.findIndex(c => /^(cereza|kg|kilos|total kg|kg cereza)/i.test(String(c.t || '').trim()) && !/\/h|hora/i.test(String(c.t))); const pn = png3('monton', 420);
      if (ik > 0 && pn) { const val = c => { const t = (c && typeof c === 'object') ? c.t : c; return +(String(t == null ? '' : t).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0; };
        const F = o.filas.map(f => ({ n: String((f[0] && typeof f[0] === 'object') ? f[0].t : f[0]).replace(/\s*\(.*\)$/, ''), kg: val(f[ik]) })).filter(x => x.kg > 0); const mx = Math.max(0, ...F.map(x => x.kg));
        if (F.length >= 2 && mx > 0) { const hz = !!this.o.horizontal; const hF = hz ? 26 : 44; this.asegurar(hF + 40); const d = this.doc, T = this.T3; const w = this.cw / F.length; const y = this.y; const base = hz ? 16 : 30, tope = hz ? 30 : 48;
          F.forEach((x, i) => { const e = Math.sqrt(x.kg / mx); const iw = Math.min(w * .92, tope) * Math.max(.35, e), ih = iw * pn.r; const cx = hz ? this.x0 + 10 + i * 46 : this.x0 + w * i + w / 2; try { d.addImage(pn.url, 'PNG', cx - iw / 2, y + base - ih, iw, ih, 'o3' + pn.k, 'FAST'); } catch (er) {}
            if (hz) { this.f('bold', 7.2); this.c3('t', T.tx); this.texto(x.n.split(' ')[0], cx + 12, y + base - 7); this.fm('normal', 6.2); this.c3('t', T.tx2); this.texto(num(Math.round(x.kg)) + ' kg', cx + 12, y + base - 3); }
            else { this.f('bold', 7.6); this.c3('t', T.tx); this.texto(this.partir(x.n.split(' ')[0], w - 2)[0], cx, y + 36, { align: 'center' }); this.fm('normal', 6.4); this.c3('t', T.tx2); this.texto(num(Math.round(x.kg)) + ' kg', cx, y + 40, { align: 'center' }); } });
          this.y = y + hF + 2; } } } } catch (e) {} return _tabla3.apply(this, arguments); };

  /* la cuadrícula de la portada vieja ya no va: la luz de estudio es el fondo */
  P.cuadricula161 = function () { return this; };

  /* ---------- imágenes: dentro de un marco de vidrio con esquinas redondeadas ---------- */
  P.imagen = function (url, w, h, pie) { if (!url) return this; const T = this.T3, d = this.doc; this.asegurar(h + (pie ? 12 : 8)); const pad = 3; const x = this.x0 + (this.cw - w) / 2, y = this.y + pad;
    this.vidrio3(x - pad, this.y, w + 2 * pad, h + 2 * pad, 6);
    try { d.saveGraphicsState(); d.roundedRect(x, y, w, h, 4, 4, null); d.clip(); d.discardPath(); d.addImage(url, /^data:image\/jpe?g/.test(url) ? 'JPEG' : 'PNG', x, y, w, h, undefined, 'FAST'); d.restoreGraphicsState(); } catch (e) { try { d.restoreGraphicsState(); } catch (x) {} }
    this.y += h + 2 * pad + 3; if (pie) { this.f('normal', 7); this.c3('t', T.tx3); const ls = this.partir(pie, this.cw * .86); this.texto(ls, this.x0 + this.cw / 2, this.y + 1.5, { align: 'center' }); this.y += ls.length * 3.2 + 2; } this.y += 3; return this; };

  /* ---------- firmas ---------- */
  P.firmas = function (et) { this.asegurar(30); this.y += 14; const T = this.T3, d = this.doc; const w = (this.cw - (et.length - 1) * 12) / et.length;
    et.forEach((e, i) => { const x = this.x0 + i * (w + 12); this.c3('d', T.tx2); d.setLineWidth(.3); d.line(x, this.y, x + w, this.y); this.c3('f', T.acc); d.circle(x, this.y, .7, 'F');
      this.f('bold', 7.8); this.c3('t', T.tx); this.texto(Array.isArray(e) ? e[0] : e, x, this.y + 4.6); if (Array.isArray(e) && e[1]) { this.fm('normal', 5.6); this.c3('t', T.tx3); this.rot(e[1], x, this.y + 8.4, { cs: .3 }); } });
    this.y += 14; return this; };
} catch (e) { try { dlog('✗ pdf3: ' + e.message, 'err'); } catch (x) {} } })();

/* ---------- objetos 3D de los informes: la cereza, las fichas de valor y la maqueta (de la finca, de cada lote y con el índice pintado) ----------
   Se preparan en segundo plano al abrir la app y al entrar a Informes; el PDF se arma con lo que ya está listo (si algo falta, usa la versión anterior). */
const OBJ3 = { im: {}, png: {}, finca: null, lotes: {}, capas: {}, prep: 0 };
function cargaObj3() { ['monton', 'rama', 'moneda-marfil', 'moneda-cereza'].forEach(n => { if (OBJ3.im[n]) return; const im = new Image(); im.decoding = 'async'; im.src = 'neblina3d/o3/' + n + '.webp'; OBJ3.im[n] = im; }); }
function png3(n, maxW) { const k = n + '|' + (maxW || 0); if (OBJ3.png[k]) return OBJ3.png[k]; const im = OBJ3.im[n]; if (!im || !im.complete || !im.naturalWidth) return null;
  const s = Math.min(1, (maxW || im.naturalWidth) / im.naturalWidth); const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  return (OBJ3.png[k] = { url: cv.toDataURL('image/png'), r: cv.height / cv.width, k }); }
const cargaIm3 = url => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = url; });
function valorCapaLote3(l, capa) { try { const g = geomLote(l); if (!g) return null; const s = superficieCalor(g, capa === 'faltantes' ? 'faltantes' : capa); if (!s || s.sinDatos || !s.celdas || !s.celdas.length) return null;
  const vs = s.celdas.map(c => c.v).filter(v => v != null && isFinite(v)); return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null; } catch (e) { return null; } }
function rampa3(tMalo) { const a = [214, 202, 187], b = [228, 88, 59]; const t = Math.max(0, Math.min(1, tMalo)); return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function firma3() { try { const f = finca145(); return [f.id, (f.forma && (f.forma.actualizada || (f.forma.pts || []).length)) || '', (lotes145(f) || []).map(l => l.id + ':' + JSON.stringify(l.pts || l.forma || '').length + ':' + l.hectareas).join(',')].join('|'); } catch (e) { return ''; } }
const vigente3 = o => !!(o && o.img && o.firma === firma3());
async function preparar3D() { if (OBJ3.prep && Date.now() - OBJ3.prep < 60000) return; OBJ3.prep = Date.now(); cargaObj3();
  try { if (typeof maqueta3 !== 'function') return; const f = finca145(); const ls = lotes145(f) || [];
    OBJ3.finca = null; OBJ3.lotes = {}; OBJ3.capas = {}; const firma = firma3(); const v = await maqueta3({ w: 1200 }); if (v) OBJ3.finca = { img: await cargaIm3(v.url), rot: v.rot || [], firma };
    for (const l of ls) { const w = await maqueta3({ lote: l.id, w: 900, el: .9 }); if (w) OBJ3.lotes[l.id] = { img: await cargaIm3(w.url), firma }; }
    /* el índice de sanidad pintado sobre el terreno de cada lote */
    for (const capa of (typeof VARS_SALUD !== 'undefined' ? VARS_SALUD.map(x => x[0]) : ['Sanidad general'])) { const def = (typeof VARS_SALUD !== 'undefined' && VARS_SALUD.find(x => x[0] === capa)) || [capa, capa, 'malo', [1, 5]]; const dom = (typeof dominioVar === 'function' ? dominioVar(capa, []) : def[3]) || [0, 1];
      const vals = {}; ls.forEach(l => { const x = valorCapaLote3(l, capa); if (x != null) vals[l.id] = x; }); if (!Object.keys(vals).length && capa !== 'Sanidad general') continue;
      const D = datosMaqueta3(1024); if (!D) continue; const polys = D.lotes || [];
      const cv = document.createElement('canvas'); cv.width = cv.height = D.lado; const c = cv.getContext('2d'); c.drawImage(D.foto, 0, 0);
      polys.forEach(p => { const x = vals[p.id]; if (x == null) return; let t = (x - dom[0]) / ((dom[1] - dom[0]) || 1); if (def[2] === 'bueno') t = 1 - t; const col = rampa3(t); c.save(); c.beginPath(); p.poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.globalAlpha = .62; c.fillStyle = `rgb(${col.join(',')})`; c.fill(); c.restore(); });
      const m = await import('./neblina3d/diorama3.js'); const r = await m.imagen(Object.assign({}, D, { foto: cv, w: 1200, h: 1200, luz: 'noche', clave: D.clave + '|' + capa + JSON.stringify(vals) }));
      if (r) OBJ3.capas[capa] = { img: await cargaIm3(r.url), rot: r.rot || [], vals, dom, def, firma }; }
  } catch (e) { try { dlog('✗ objetos 3D de informes: ' + e.message, 'err'); } catch (x) {} } }
(function () { try { const t = () => setTimeout(() => { preparar3D(); }, 5000); if (document.readyState === 'complete') t(); else addEventListener('load', t);
  if (typeof showView === 'function') { const _sv = showView; showView = function (v) { const r = _sv.apply(this, arguments); try { if (v === 'reportes' || v === 'lote') setTimeout(preparar3D, 400); } catch (e) {} return r; }; } } catch (e) {} })();

/* lienzo de estudio para componer la maqueta con sus rótulos y líneas guía */
function estudio3(W, H) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#15110e'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W * .5, H * .05, 10, W * .5, H * .2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(92,62,42,.55)'); g.addColorStop(1, 'rgba(21,17,14,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); return { cv, c }; }
function rotulo3(c, x, y, tx, ty, t1, t2, der, k) { c.strokeStyle = 'rgba(246,239,228,.55)'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, y); c.lineTo(x, y); c.stroke();
  c.fillStyle = '#F6EFE4'; c.beginPath(); c.arc(x, y, 4 * k, 0, 7); c.fill(); c.textAlign = der ? 'right' : 'left'; c.fillStyle = '#F6EFE4'; c.font = `700 ${22 * k}px "Funnel Display", Geist, sans-serif`; c.fillText(t1, tx, ty - 30 * k);
  c.fillStyle = 'rgba(246,239,228,.7)'; c.font = `500 ${14 * k}px "O3 Mono", "Geist Mono", ui-monospace, monospace`; c.fillText(t2, tx, ty - 10 * k); }
(function () { try {
  function fincaCanvas3(fid, capa, wpx, hpx) { const W = wpx || 1600, H = hpx || 900; const cap = capa || 'estructura';
    const src = cap === 'estructura' ? OBJ3.finca : OBJ3.capas[cap]; if (!vigente3(src)) return null; const f = finca145(); if (fid && f && f.id !== fid) return null;
    const { cv, c } = estudio3(W, H); const k = W / 1600; const s = Math.min(W * .78, H * 1.2); const ox = (W - s) / 2, oy = (H - s) / 2 + H * .04; c.drawImage(src.img, ox, oy, s, s);
    const ls = lotes145(f) || []; (src.rot || []).slice().sort((a, b) => a.x - b.x).forEach((r, i, A) => { const l = ls.find(x => x.id === r.id); if (!l) return; const px = ox + r.x * s, py = oy + r.y * s; const der = i >= A.length / 2; const tx = der ? W - 60 * k : 60 * k, ty = 110 * k + Math.floor(i / 2) * 70 * k;
      let t2 = [variedad152(l), num169(haLote145(f, l), 2) + ' ha'].filter(Boolean).join(' · '); if (src.vals) { const v = src.vals[l.id]; t2 = v == null ? 'sin muestreo' : 'índice ' + num169(v, 1); } rotulo3(c, px, py, tx, ty, corto152(l), t2, der, k); });
    if (src.vals) { const x0 = W / 2 - 180 * k, y0 = H - 56 * k, w = 360 * k; const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgb(214,202,187)'); g.addColorStop(1, 'rgb(228,88,59)'); c.fillStyle = g; c.fillRect(x0, y0, w, 8 * k);
      c.font = `500 ${14 * k}px "O3 Mono", "Geist Mono", monospace`; c.fillStyle = 'rgba(246,239,228,.75)'; c.textAlign = 'left'; c.fillText(src.def && src.def[2] === 'bueno' ? 'más' : 'sano', x0, y0 + 30 * k); c.textAlign = 'right'; c.fillText(src.def && src.def[2] === 'bueno' ? 'menos' : 'muy afectado', x0 + w, y0 + 30 * k); }
    return cv; }
  const _fin = imagenMaquetaFinca; imagenMaquetaFinca = function (fid, capa, wpx, hpx) { try { const cv = fincaCanvas3(fid, capa, wpx, hpx); return cv ? cv.toDataURL('image/jpeg', .88) : _fin.apply(this, arguments); } catch (e) { return _fin.apply(this, arguments); } };

  const _lot = imagenMaquetaLote; imagenMaquetaLote = function (l, capa, wpx, hpx) { try { const cap = capa || 'estructura';
    /* una variable de salud: la finca en 3D con el índice pintado en cada lote y, al lado, el detalle dentro del lote */
    if (cap !== 'estructura' && l && vigente3(OBJ3.capas[cap])) { const W = wpx || 1600, H = hpx || 1000; const cv = fincaCanvas3(l.fincaId, cap, W, H); if (!cv) return _lot.apply(this, arguments); const c = cv.getContext('2d'); const k = W / 1600;
      try { const g = geomLote(l); const L = g && lienzoPDF(800, 560); if (L) { dibujarLote(L.ctx, L.W, L.H, l, g, palPDFMaq(), { zoom: 1, panX: 0, panY: 0 }, { capa: cap }); const w = W * .3, h = w * L.H / L.W, x = W - w - 40 * k, y = H - h - 100 * k;
        c.save(); c.beginPath(); c.roundRect(x, y, w, h, 24 * k); c.clip(); c.drawImage(L.cv, x, y, w, h); c.restore(); c.strokeStyle = 'rgba(246,239,228,.35)'; c.lineWidth = 2 * k; c.beginPath(); c.roundRect(x, y, w, h, 24 * k); c.stroke();
        c.font = `500 ${14 * k}px "O3 Mono", "Geist Mono", monospace`; c.fillStyle = 'rgba(246,239,228,.75)'; c.textAlign = 'left'; c.fillText('DETALLE DENTRO DE ' + String(corto152(l)).toUpperCase(), x, y - 12 * k); } } catch (e) {}
      return cv.toDataURL('image/jpeg', .88); }
    if (cap !== 'estructura' || !l || !vigente3(OBJ3.lotes[l.id])) return _lot.apply(this, arguments);
    const W = wpx || 1600, H = hpx || 1000; const { cv, c } = estudio3(W, H); const k = W / 1600; const s = Math.min(W * .7, H * 1.25); const ox = (W - s) / 2, oy = (H - s) / 2 + H * .05; c.drawImage(OBJ3.lotes[l.id].img, ox, oy, s, s);
    const f = finca145(); const dat = [['Variedad', variedad152(l) || '—'], ['Área', num169(haLote145(f, l), 3) + ' ha'], ['Plantas', (() => { let n = n169(l.plantas) || 0; try { if (!n && typeof geomLote === 'function') { const g = geomLote(l); n = g && g.idx ? g.idx.size : 0; } } catch (e) {} return n ? num169(n) : '—'; })()], ['Siembra', l.fechaSiembra ? String(l.fechaSiembra).slice(0, 4) : '—']];
    const pts = [[.36, .46], [.62, .4], [.4, .6], [.64, .58]]; dat.forEach(([a, b], i) => { const der = i % 2 === 1; const tx = der ? W - 70 * k : 70 * k, ty = (i < 2 ? 130 : H - 120) * k / (W / 1600) ; rotulo3(c, ox + pts[i][0] * s, oy + pts[i][1] * s, tx, i < 2 ? 130 * k : H - 110 * k, b, a.toUpperCase(), der, k); });
    return cv.toDataURL('image/jpeg', .88); } catch (e) { return _lot.apply(this, arguments); } };
} catch (e) {} })();
