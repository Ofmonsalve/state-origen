/* ================= v165 · Ventas con recibo leído y documento de venta =================
   Pedido de Omar (31 dic): «cuando yo les vendo [a la Federación] me entregan un recibo con toda la información del café…
   que yo lo escaneara, lo cargara y el sistema automáticamente lo leyera y cargara la información, de forma precisa, revisando
   que la información sí corresponda. Lo mismo cuando hago una venta a una persona particular: generar la factura, un documento
   del nivel de la app».
   1. Leer el recibo: foto (cámara o galería) o PDF. La lectura corre en el mismo celular, sin costo y sin cuenta: el PDF con texto
      se lee tal cual (pdf.js) y la foto con reconocimiento de texto en español (Tesseract). Si la IA de Firebase ya está activa
      en su proyecto (la misma del diagnóstico por foto), hace una segunda lectura independiente y las dos se comparan dato por dato.
   2. Revisión antes de guardar: cada dato con lo que se leyó, el valor que se guardará (editable) y su estado; las cuentas del
      recibo se rehacen (netos = brutos − tara, kilos × valor del kilo = valor bruto, bruto + bonificaciones − descuentos −
      retención = neto), se compara con el precio FNC del día, se revisan rangos (humedad, factor, puntaje), recibo repetido,
      fecha y kilos en bodega. Lo que no cuadra no deja continuar; lo dudoso pide su visto bueno.
   3. La venta se arma en el formulario de siempre, ya lleno, y guarda el recibo (imagen reducida), la calidad (humedad,
      factor, puntaje, broca, pasilla, almendra sana) y la huella de la revisión.
   4. Documento de venta para el comprador particular, con el sistema editorial «Folio de origen»: número consecutivo (el código
      de la venta), vendedor y comprador, café con su origen y calidad, liquidación, valor en letras, condiciones, QR de
      verificación y firmas. No es factura electrónica de la DIAN, y así lo dice.
   No cambia ninguna venta ya guardada. */
(function () {
  const W = window;
  const CDN165 = {
    tess: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
    worker: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
    core: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
    lang: 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/spa@1.0.0/4.0.0_best_int',
    pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    pdfw: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
  };
  W.CDN165 = CDN165;
  const n0_ = v => (typeof n0 === 'function' ? n0(v) : (+v || 0));
  const esc_ = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pesos = v => '$' + Math.round(Math.abs(n0_(v))).toLocaleString('es-CO');
  const dec = (v, d) => (Math.round(n0_(v) * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: d });
  const sinTildes = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const hoy = () => (typeof hoyLocal === 'function' ? hoyLocal() : new Date().toISOString().slice(0, 10));
  const CARGA_ = typeof CARGA !== 'undefined' ? CARGA : 125;

  function script165(src) { return new Promise((ok, mal) => { if ([...document.scripts].some(s => s.src === src && s.dataset.ok165)) return ok();
    const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => { s.dataset.ok165 = '1'; ok(); }; s.onerror = () => { s.remove(); mal(new Error('red')); }; document.head.appendChild(s); }); }

  /* ---------------- 1. Imagen: orientación, tamaño y contraste ---------------- */
  async function aCanvas165(fuente, maxLado) {
    let bmp = null; try { bmp = await createImageBitmap(fuente, { imageOrientation: 'from-image' }); } catch (e) { bmp = null; }
    if (!bmp) bmp = await new Promise((ok, mal) => { const u = URL.createObjectURL(fuente); const im = new Image(); im.onload = () => ok(im); im.onerror = () => mal(new Error('El archivo no es una imagen que el celular pueda abrir.')); im.src = u; });
    const w0 = bmp.width, h0 = bmp.height; const k = Math.min(1, maxLado / Math.max(w0, h0)); const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return c;
  }
  /* Escala de grises y niveles automáticos: el papel térmico sale gris claro y la tinta gris oscuro */
  function realce165(c) {
    const o = document.createElement('canvas'); let w = c.width, h = c.height; const k = Math.max(1, Math.min(2, 1800 / Math.max(w, h))); o.width = Math.round(w * k); o.height = Math.round(h * k);
    const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
    try { const d = x.getImageData(0, 0, o.width, o.height), p = d.data; const hist = new Uint32Array(256); const g = new Uint8ClampedArray(p.length / 4);
      for (let i = 0, j = 0; i < p.length; i += 4, j++) { const v = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000; g[j] = v; hist[g[j]]++; }
      const tot = g.length; let lo = 0, hi = 255, a = 0; for (let i = 0; i < 256; i++) { a += hist[i]; if (a > tot * 0.01) { lo = i; break; } } a = 0; for (let i = 255; i >= 0; i--) { a += hist[i]; if (a > tot * 0.04) { hi = i; break; } }
      const r = Math.max(30, hi - lo); for (let i = 0, j = 0; i < p.length; i += 4, j++) { let v = (g[j] - lo) / r; v = v < 0 ? 0 : v > 1 ? 1 : v; v = Math.pow(v, 1.15) * 255; p[i] = p[i + 1] = p[i + 2] = v; }
      x.putImageData(d, 0, 0); } catch (e) {}
    return o;
  }

  /* Endereza la foto: prueba giros de −8° a 8° y se queda con el que deja los renglones más parejos (perfil de proyección) */
  function enderezar165(c) {
    try { const k = Math.min(1, 700 / Math.max(c.width, c.height)); const w = Math.round(c.width * k), h = Math.round(c.height * k); const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data; let suma = 0; const g = new Uint8Array(w * h); for (let i = 0, j = 0; i < d.length; i += 4, j++) { g[j] = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10; suma += g[j]; } const media = suma / g.length;
      const X = [], Y = []; for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) { const j = yy * w + xx; if (g[j] < media - 45 && g[j - w] > g[j] + 25) { X.push(xx); Y.push(yy); } }
      if (X.length < 200) return { c, ang: 0 }; let mejor = 0, ang = 0;
      for (let a = -8; a <= 8.001; a += 0.25) { const r = a * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); const hist = new Float32Array(h * 2 + w); const off = w;
        for (let i = 0; i < X.length; i++) hist[Math.round(Y[i] * cs - X[i] * sn) + off]++; let sc = 0; for (let i = 0; i < hist.length; i++) sc += hist[i] * hist[i]; if (sc > mejor) { mejor = sc; ang = a; } }
      if (Math.abs(ang) < 0.3) return { c, ang: 0 };
      const r = -ang * Math.PI / 180; const W2 = Math.round(Math.abs(c.width * Math.cos(r)) + Math.abs(c.height * Math.sin(r))), H2 = Math.round(Math.abs(c.width * Math.sin(r)) + Math.abs(c.height * Math.cos(r)));
      const o = document.createElement('canvas'); o.width = W2; o.height = H2; const ox = o.getContext('2d'); ox.fillStyle = '#fff'; ox.fillRect(0, 0, W2, H2); ox.translate(W2 / 2, H2 / 2); ox.rotate(r); ox.drawImage(c, -c.width / 2, -c.height / 2); return { c: o, ang };
    } catch (e) { return { c, ang: 0 }; } }
  W.enderezar165 = enderezar165;
  /* Renglones rehechos con la posición de cada palabra: la etiqueta a la izquierda y su cifra a la derecha quedan juntas */
  function renglones165(words) { const ws = (words || []).filter(w => w && w.text && w.text.trim() && w.bbox).map(w => ({ t: w.text.trim(), c: w.confidence || 0, x0: w.bbox.x0, x1: w.bbox.x1, y0: w.bbox.y0, y1: w.bbox.y1, yc: (w.bbox.y0 + w.bbox.y1) / 2, h: w.bbox.y1 - w.bbox.y0 }));
    if (!ws.length) return []; const hs = ws.map(w => w.h).sort((a, b) => a - b); const hm = hs[Math.floor(hs.length / 2)] || 12; ws.sort((a, b) => a.yc - b.yc); const filas = [];
    ws.forEach(w => { let f = filas.find(q => Math.abs(q.yc - w.yc) < hm * 0.55); if (!f) { f = { yc: w.yc, ws: [] }; filas.push(f); } f.ws.push(w); f.yc = f.ws.reduce((s, q) => s + q.yc, 0) / f.ws.length; });
    return filas.sort((a, b) => a.yc - b.yc).map(f => { f.ws.sort((a, b) => a.x0 - b.x0); let t = '', fin = null; f.ws.forEach(q => { if (fin != null) t += q.x0 - fin > hm * 1.4 ? '   ' : ' '; t += q.t; fin = q.x1; }); return { t, c: Math.round(f.ws.reduce((s, q) => s + q.c, 0) / f.ws.length) }; }); }
  W.renglones165 = renglones165;

  /* ---------------- 2. Lectores ---------------- */
  async function textoPDF165(file, avance) {
    await script165(CDN165.pdf); const L = W.pdfjsLib; if (!L) throw new Error('red'); L.GlobalWorkerOptions.workerSrc = CDN165.pdfw;
    const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; const lineas = []; let chars = 0;
    for (let n = 1; n <= Math.min(doc.numPages, 3); n++) { const pg = await doc.getPage(n); const tc = await pg.getTextContent(); const filas = [];
      tc.items.forEach(it => { const s = String(it.str || ''); if (!s.trim()) return; const y = it.transform[5], x = it.transform[4]; let f = filas.find(q => Math.abs(q.y - y) < Math.max(2.5, (it.height || 8) * 0.45)); if (!f) { f = { y, it: [] }; filas.push(f); } f.it.push({ x, s, w: it.width || 0 }); chars += s.length; });
      filas.sort((a, b) => b.y - a.y).forEach(f => { f.it.sort((a, b) => a.x - b.x); let t = '', fin = null; f.it.forEach(q => { if (fin != null && q.x - fin > 3) t += '   '; else if (fin != null && q.x - fin > 0.6) t += ' '; t += q.s; fin = q.x + q.w; }); lineas.push({ t: t.replace(/\s+$/, ''), c: 99 }); }); }
    let imagen = null;
    try { const pg = await doc.getPage(1); const vp = pg.getViewport({ scale: 2.2 }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: vp }).promise; imagen = c; } catch (e) {}
    if (chars < 40) { if (!imagen) throw new Error('El PDF no trae texto y no se pudo dibujar.'); avance && avance('El PDF es una imagen escaneada: leyendo el texto…', 0); const o = await ocr165(realce165(imagen), avance); return { lineas: o.lineas, imagen, motor: 'pdf-escaneado' }; }
    return { lineas, imagen, motor: 'pdf-texto' };
  }
  async function ocr165(canvas, avance) {
    if (W.__ocrPrueba165) return W.__ocrPrueba165(canvas);
    await script165(CDN165.tess); const T = W.Tesseract; if (!T) throw new Error('red');
    const wk = await T.createWorker('spa', 1, { workerPath: CDN165.worker, corePath: CDN165.core, langPath: CDN165.lang, gzip: true,
      logger: m => { if (!avance) return; if (m.status === 'recognizing text') avance('Leyendo el texto del recibo', m.progress); else if (/load|initializ/.test(m.status)) avance('Preparando el lector (solo la primera vez tarda un poco más)', m.progress); } });
    try { await wk.setParameters({ preserve_interword_spaces: '1', tessedit_pageseg_mode: '11' }); const r = await wk.recognize(canvas);
      let lineas = renglones165(r.data.words);
      if (lineas.length < 6) lineas = (r.data.lines || []).map(l => ({ t: String(l.text || '').replace(/\n/g, ' ').trim(), c: Math.round(l.confidence || 0) })).filter(l => l.t);
      return { lineas, conf: Math.round(r.data.confidence || 0) }; } finally { try { await wk.terminate(); } catch (e) {} }
  }
  /* Segunda lectura con la IA de Firebase, solo si ya está activa en su proyecto (no se activa ni se paga nada desde aquí) */
  const PROMPT165 = `Eres un auxiliar contable que transcribe recibos de compra de café en Colombia (liquidaciones de cooperativas de caficultores, puntos de compra de la Federación Nacional de Cafeteros, Almacafé, trilladoras y compradores particulares).
Transcribe EXACTAMENTE lo impreso en el recibo de la imagen. No calcules, no completes ni corrijas: si un dato no aparece impreso, usa null.
Números como número JSON sin separadores de miles (4274000, 250.5). Porcentajes como número (0.5 para 0,5 %). Fecha como AAAA-MM-DD.
Responde solo este JSON:
{"numero":"número o consecutivo del recibo o liquidación","fecha":"AAAA-MM-DD","comprador":"nombre del comprador que emite","nitComprador":"","vendedor":"nombre del vendedor o caficultor","cedulaVendedor":"","finca":"","tipoCafe":"pergamino seco, pasilla, cereza, verde…","kgBrutos":null,"tara":null,"kgNetos":null,"humedad":null,"factor":null,"merma":null,"broca":null,"pasilla":null,"almendraSana":null,"puntaje":null,"notasTaza":null,"precioBaseCarga":null,"precioKg":null,"valorBruto":null,"bonificaciones":[{"concepto":"","valor":0}],"descuentos":[{"concepto":"","valor":0}],"retencionPct":null,"retencion":null,"neto":null,"formaPago":null}`;
  async function ia165(blobOImg) {
    if (W.__iaPrueba165) return W.__iaPrueba165(blobOImg);
    let off = 0; try { off = +localStorage.getItem('so-ia-off165') || 0; } catch (e) {} if (Date.now() - off < 864e5) return { no: 'apagada' };
    let cfg = null; try { cfg = typeof fb104Config === 'function' ? await fb104Config() : null; } catch (e) {} if (!cfg || typeof geminiIA116 === 'undefined') return { no: 'sin_config' };
    try { const r = await geminiIA116.json(PROMPT165, { images: [blobOImg] }); return { r }; }
    catch (e) { const c = (e && e.code) || 'error'; if (c === 'no_habilitada') try { localStorage.setItem('so-ia-off165', String(Date.now())); } catch (x) {} return { no: c }; }
  }

  /* ---------------- 3. De texto a datos ---------------- */
  /* Arregla los errores típicos del lector dentro de las cifras: O→0, l/I→1, S→5, B→8 */
  function arreglaCifras(t) { return t.split(/(\s+)/).map(tok => { if (!/\d/.test(tok) || !/^[$]?[\dOoIlSB.,'%-]+$/.test(tok)) return tok; const dig = (tok.match(/\d/g) || []).length, let_ = (tok.match(/[OoIlSB]/g) || []).length; if (!let_ || dig < let_ * 2) return tok;
    return tok.replace(/[Oo]/g, '0').replace(/[Il]/g, '1').replace(/S/g, '5').replace(/B/g, '8'); }).join(''); }
  /* Número colombiano: 4.274.000 · 4.274.000,00 · 17.096,8 · 92,0 · 11.0 · 4 274 000 */
  function numero165(tok, tipo) {
    let s = String(tok || '').replace(/[$\s']/g, '').replace(/[^\d.,-]/g, ''); if (!/\d/.test(s)) return null; const neg = /^-/.test(s); s = s.replace(/-/g, '');
    const ip = s.lastIndexOf('.'), ic = s.lastIndexOf(',');
    if (ip >= 0 && ic >= 0) { const d = ip > ic ? '.' : ','; const m = d === '.' ? ',' : '.'; s = s.split(m).join('').replace(d, '.'); }
    else if (ic >= 0) { const g = s.split(','); if (g.length > 2 || (tipo === 'pesos' && g[g.length - 1].length === 3)) s = g.join(''); else s = g.join('.'); }
    else if (ip >= 0) { const g = s.split('.'); const tres = g.slice(1).every(x => x.length === 3); if (g.length > 2 || (tres && (tipo === 'pesos' || tipo === 'kg'))) s = g.join(''); else if (tipo === 'pesos' && g[g.length - 1].length === 2) s = g.slice(0, -1).join('') + '.' + g[g.length - 1]; }
    const v = parseFloat(s); return isFinite(v) ? (neg ? -v : v) : null;
  }
  const RE_NUM = /-?\$?\s?\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{1,2})?|-?\$?\s?\d+(?:[.,]\d+)?/g;
  function cifrasDe(t) { const out = []; let m; RE_NUM.lastIndex = 0; while ((m = RE_NUM.exec(t))) out.push({ s: m[0], i: m.index }); return out; }
  const MESES165 = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };
  function fecha165(t) {
    const a = sinTildes(t).toLowerCase(); let m;
    if ((m = a.match(/(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})/))) return iso(+m[1], +m[2], +m[3]);
    if ((m = a.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2}|\d{2})\b/))) return iso(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
    if ((m = a.match(/\b(\d{1,2})\s*(?:de\s*)?([a-z]{3})[a-z]*\.?\s*(?:de\s*|del\s*)?(20\d{2})/)) && MESES165[m[2]]) return iso(+m[3], MESES165[m[2]], +m[1]);
    return null;
    function iso(y, mo, d) { if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  }
  /* Campos: etiqueta (sobre el texto sin tildes y en minúscula), tipo de cifra y rango plausible */
  const CAMPOS165 = [
    { k: 'numero', g: 'doc', t: 'Número del recibo', tipo: 'texto' },
    { k: 'fecha', g: 'doc', t: 'Fecha', tipo: 'fecha' },
    { k: 'comprador', g: 'doc', t: 'Comprador', tipo: 'texto' },
    { k: 'nitComprador', g: 'doc', t: 'NIT del comprador', tipo: 'texto', op: 1 },
    { k: 'vendedor', g: 'doc', t: 'Vendedor', tipo: 'texto', op: 1 },
    { k: 'cedulaVendedor', g: 'doc', t: 'Cédula del vendedor', tipo: 'texto', op: 1 },
    { k: 'tipoCafe', g: 'cafe', t: 'Clase de café', tipo: 'texto', op: 1 },
    { k: 'kgBrutos', g: 'cafe', t: 'Kilos brutos', tipo: 'kg', re: /(kilos?|kgs?|peso)\.?\s*brut|brutos?\s*\(?kg/, min: 1, max: 30000, u: 'kg', d: 2, op: 1 },
    { k: 'tara', g: 'cafe', t: 'Tara o empaque', tipo: 'kg', re: /\btara\b|empaque|costal|\bsacos?\b|descuento\s*empaque/, min: 0, max: 500, u: 'kg', d: 2, op: 1 },
    { k: 'kgNetos', g: 'cafe', t: 'Kilos netos', tipo: 'kg', re: /(kilos?|kgs?|peso)\.?\s*net|netos?\s*\(?kg|kilos?\s*(liquidad|pagad|a\s*pagar)/, min: 1, max: 30000, u: 'kg', d: 2 },
    { k: 'humedad', g: 'cafe', t: 'Humedad', tipo: 'pct', re: /humedad|\bhum\b/, min: 5, max: 25, u: '%', d: 1, op: 1 },
    { k: 'factor', g: 'cafe', t: 'Factor de rendimiento', tipo: 'dec', re: /factor|\bf\.?\s*r\.?\b|rendimiento/, min: 60, max: 130, d: 2, op: 1 },
    { k: 'merma', g: 'cafe', t: 'Merma', tipo: 'pct', re: /merma/, min: 0, max: 40, u: '%', d: 2, op: 1 },
    { k: 'almendraSana', g: 'cafe', t: 'Almendra sana', tipo: 'pct', re: /almendra\s*sana|a\.\s*sana/, min: 30, max: 95, u: '%', d: 2, op: 1 },
    { k: 'broca', g: 'cafe', t: 'Broca', tipo: 'pct', re: /broca|brocado/, min: 0, max: 40, u: '%', d: 2, op: 1 },
    { k: 'pasilla', g: 'cafe', t: 'Pasilla', tipo: 'pct', re: /^(?!.*clase).*pasilla/, min: 0, max: 40, u: '%', d: 2, op: 1 },
    { k: 'puntaje', g: 'cafe', t: 'Puntaje de taza', tipo: 'dec', re: /puntaje|puntuacion|calificacion\s*(de\s*)?taza|\bsca\b|score/, min: 60, max: 100, d: 2, op: 1 },
    { k: 'precioBaseCarga', g: 'plata', t: 'Precio base de la carga', tipo: 'pesos', re: /(precio|valor)\s*(base|interno|de\s*referencia|referencia)?.*carga|carga\s*(de\s*)?125|precio\s*base/, min: 300000, max: 6000000, u: '$', op: 1 },
    { k: 'precioKg', g: 'plata', t: 'Valor del kilo', tipo: 'pesos', re: /(precio|valor|vr\.?)\s*(pagado\s*)?(por|x|\/|del|de)?\s*(kilo|kg)|\$\s*\/\s*kg|precio\s*unit/, min: 2000, max: 60000, u: '$', d: 2 },
    { k: 'valorBruto', g: 'plata', t: 'Valor bruto', tipo: 'pesos', re: /valor\s*(bruto|total\s*(de\s*la\s*)?compra|compra|del\s*cafe|cafe|liquidado)|subtotal|total\s*bruto|total\s*compra|^\s*valor\s*total/, min: 1000, max: 900000000, u: '$' },
    { k: 'bonificacion', g: 'plata', t: 'Bonificaciones', tipo: 'pesos', re: /bonif|prima|sobreprecio|incentivo|premio|bono\b/, min: 0, max: 200000000, u: '$', suma: 1, op: 1 },
    { k: 'descuentos', g: 'plata', t: 'Descuentos', tipo: 'pesos', re: /descuento|castigo|deducci|cuota|contribuc|aporte|fondo|abono\s*(a\s*)?credito|ahorro/, no: /retenc|rete\s*f|retef|empaque|tara/, min: 0, max: 200000000, u: '$', suma: 1, op: 1 },
    { k: 'retencionPct', g: 'plata', t: 'Retención en la fuente (%)', tipo: 'pct', min: 0, max: 5, u: '%', d: 2, op: 1 },
    { k: 'retencion', g: 'plata', t: 'Retención en la fuente', tipo: 'pesos', re: /retenc|rete\s*\.?\s*f|retef|rte\.?\s*f|r\.?\s*fte/, min: 0, max: 50000000, u: '$', op: 1 },
    { k: 'neto', g: 'plata', t: 'Neto a pagar', tipo: 'pesos', re: /neto\s*(a\s*)?(pagar|pagado|recibido)|total\s*(neto|a\s*pagar|pagado)|valor\s*(neto|a\s*pagar)|pago\s*neto|a\s*pagar/, min: 1000, max: 900000000, u: '$' },
    { k: 'formaPago', g: 'plata', t: 'Forma de pago', tipo: 'texto', op: 1 }
  ];
  W.CAMPOS165 = CAMPOS165;
  const C165 = k => CAMPOS165.find(c => c.k === k);

  function leerTexto165(lineas) {
    const L = lineas.map(l => ({ t: arreglaCifras(String(l.t || '')), c: l.c == null ? 90 : l.c })).filter(l => l.t.trim());
    const N = L.map(l => sinTildes(l.t).toLowerCase());
    const R = {};
    const pon = (k, v, i, extra) => { if (v == null || v === '' || (typeof v === 'number' && !isFinite(v))) return; if (R[k] && !(C165(k) || {}).suma) return; R[k] = Object.assign({ v, src: L[i] ? L[i].t.trim() : '', c: L[i] ? L[i].c : 80 }, extra || {}); };
    /* cifras con su etiqueta: el número a la derecha de la etiqueta en la misma línea, o en la línea siguiente */
    const enLinea = (i, def, desde) => { const todas = cifrasDe(L[i].t.slice(desde || 0)).map(x => ({ s: x.s, v: numero165(x.s, def.tipo) })).filter(x => x.v != null);
      const cs = todas.filter(x => x.v >= (def.min || 0) && x.v <= (def.max || 1e12)); if (cs.length) return cs[cs.length - 1];
      /* una coma que el lector se comió: 117 por 11,7 en humedad o factor; queda marcado para revisar */
      if ((def.tipo === 'pct' || def.tipo === 'dec') && todas.length) { const u = todas[todas.length - 1]; if (/^\d{3,4}$/.test(u.s.trim())) for (const k of [10, 100]) { const v = u.v / k; if (v >= (def.min || 0) && v <= (def.max || 1e12)) return { s: u.s, v, duda: 'Quizá la coma no se leyó (decía ' + u.s.trim() + ')' }; } }
      return null; };
    for (const def of CAMPOS165) { if (!def.re) continue;
      for (let i = 0; i < N.length; i++) { const n = N[i]; const m = n.match(def.re); if (!m) continue; if (def.no && def.no.test(n)) continue;
        if (def.k === 'kgNetos' && /pagar|\$/.test(n) && !/kilo|kg/.test(n.replace(/a\s*pagar/, ''))) continue;
        if (def.k === 'neto' && /kilos?|kgs?\b/.test(n) && !/\$|pesos|valor|total/.test(n)) continue;
        if (def.k === 'pasilla' && /clase|tipo/.test(n)) continue;
        let hit = enLinea(i, def, m.index + m[0].length); let ii = i; if (!hit) hit = enLinea(i, def, 0);
        if (!hit && N[i + 1] != null && !CAMPOS165.some(o => o.re && o !== def && o.re.test(N[i + 1]))) { hit = enLinea(i + 1, def, 0); ii = i + 1; }
        if (!hit) continue;
        if (def.suma) { const p = R[def.k]; const item = { concepto: L[i].t.replace(RE_NUM, '').replace(/[$:.\-]+\s*$/, '').trim().slice(0, 48), valor: hit.v };
          if (p) { p.v += hit.v; p.items.push(item); p.src += ' · ' + L[ii].t.trim(); p.c = Math.min(p.c, L[ii].c); } else pon(def.k, hit.v, ii, { items: [item] }); }
        else pon(def.k, hit.v, ii, hit.duda ? { c: 35, duda: hit.duda } : null);
        if (def.k === 'retencion') { const pm = L[i].t.match(/(\d+(?:[.,]\d+)?)\s*%/); if (pm) pon('retencionPct', numero165(pm[1], 'dec'), i); }
        if (!def.suma) break; } }
    /* número del recibo */
    for (let i = 0; i < N.length && !R.numero; i++) { const n = N[i]; if (!/(liquidacion|recibo|tiquete|comprobante|factura|documento|consecutivo|remision|compra)\b.*(n[o°º]|#|numero|nro)|\b(n[o°º]|nro|#)\s*[.:]?\s*\d{3,}/.test(n)) continue;
      const m = L[i].t.match(/(?:N[o°º]\.?|Nro\.?|#|N[úu]mero|No\s)\s*[:.]?\s*([A-Z]{0,4}[-\s]?\d[\d\-]{2,})/i) || L[i].t.match(/\b([A-Z]{1,4}-?\d{3,}|\d{4,})\b/); if (m) pon('numero', m[1].replace(/\s+/g, ''), i); }
    /* fecha: primero la línea que dice fecha */
    for (let i = 0; i < N.length && !R.fecha; i++) if (/fecha/.test(N[i])) { const f = fecha165(L[i].t) || (L[i + 1] ? fecha165(L[i + 1].t) : null); if (f) pon('fecha', f, i); }
    for (let i = 0; i < N.length && !R.fecha; i++) { const f = fecha165(L[i].t); if (f) pon('fecha', f, i); }
    /* comprador: el encabezado del recibo */
    const RE_COMP = /cooperativa|federacion|almacafe|trilladora|comercializadora|caficultores|compra(dor|venta)\s+de\s+cafe|tostadora|exportadora|s\.?\s*a\.?\s*s\.?|ltda|\bs\.\s*a\b|\bcafe\b.*\b(ltda|sas|s\.a)/;
    for (let i = 0; i < Math.min(N.length, 8) && !R.comprador; i++) if (RE_COMP.test(N[i]) && !/proveedor|vendedor|caficultor\s*:/.test(N[i])) { let c = L[i].t.replace(/\s{3,}(?=.*(\d|nit|hora|fecha)).*$/i, '').replace(/\s{2,}/g, ' ').trim(); if (L[i + 1] && /^\(?[A-ZÁÉÍÓÚÑ .]+\)?$/.test(L[i + 1].t.trim()) && L[i + 1].t.trim().length < 30 && !/NIT|LIQUID|RECIBO/.test(L[i + 1].t)) c += ' ' + L[i + 1].t.trim(); pon('comprador', c, i); }
    for (let i = 0; i < Math.min(N.length, 10) && !R.nitComprador; i++) { const m = L[i].t.match(/NIT\.?\s*[:.#]?\s*([\d.\s]{6,}\s*-?\s*\d?)/i); if (m) pon('nitComprador', m[1].replace(/\s+/g, '').replace(/-$/, ''), i); }
    for (let i = 0; i < N.length && !R.vendedor; i++) { const m = L[i].t.match(/(?:proveedor|vendedor|productor|caficultor|asociado|nombre)\s*(?:[:.]\s*|\s{2,})(.+)/i); if (m) pon('vendedor', m[1].replace(/\s{2,}.*$/, '').replace(/\s*[·|,;].*$/, '').replace(/\b(c\.?\s*c|cedula|nit)\b.*$/i, '').trim(), i); }
    for (let i = 0; i < N.length && !R.cedulaVendedor; i++) { const m = L[i].t.match(/(?:C\.?\s?C\.?|C[ée]dula|Identificaci[óo]n|Doc(?:umento)?\.?)\s*(?:No\.?|N[°º])?\s*[:.#]?\s*(\d[\d.\s]{5,})/i); if (m && !/nit/i.test(L[i].t.slice(0, m.index + 4))) pon('cedulaVendedor', m[1].replace(/[\s.]/g, ''), i); }
    for (let i = 0; i < N.length && !R.tipoCafe; i++) { const m = L[i].t.match(/(?:clase|tipo)\s*(?:de\s*)?caf[eé]\s*[:.]?\s*(.+)$/i); if (m && m[1].trim().length > 2) pon('tipoCafe', m[1].replace(/\s{2,}/g, ' ').trim().toLowerCase().replace(/^./, c => c.toUpperCase()), i); }
    for (let i = 0; i < N.length && !R.tipoCafe; i++) { if (/comprador|ltda|s\.?a\.?s|cooperativa|federacion|nit/.test(N[i])) continue; const m = N[i].match(/pergamino\s*seco|cafe\s*pergamino|pergamino|cafe\s*verde|excelso|pasilla|cereza|corriente|especial|consumo/); if (m && !/%/.test(N[i])) pon('tipoCafe', m[0].replace(/^cafe\s*/, '').replace(/^./, c => c.toUpperCase()), i); }
    for (let i = 0; i < N.length && !R.formaPago; i++) { const m = N[i].match(/efectivo|transferencia|consignacion|cheque|tarjeta\s*cafetera|credito|abono\s*en\s*cuenta/); if (m && /pago|forma|medio|cancel|abono|efectivo|transfer/.test(N[i])) pon('formaPago', m[0].replace(/^./, c => c.toUpperCase()), i); }
    return R;
  }
  W.leerTexto165 = leerTexto165; W.numero165 = numero165;

  /* De la respuesta de la IA a la misma forma */
  function deIA165(r) { if (!r || typeof r !== 'object') return {}; const R = {}; const num = v => (v == null || v === '' ? null : typeof v === 'number' ? v : numero165(v, 'dec'));
    ['numero', 'fecha', 'comprador', 'nitComprador', 'vendedor', 'cedulaVendedor', 'tipoCafe', 'formaPago'].forEach(k => { if (r[k] != null && String(r[k]).trim() && String(r[k]).trim() !== '""') R[k] = { v: String(r[k]).trim(), src: 'IA', c: 85 }; });
    if (R.fecha && !/^\d{4}-\d{2}-\d{2}$/.test(R.fecha.v)) { const f = fecha165(R.fecha.v); if (f) R.fecha.v = f; else delete R.fecha; }
    ['kgBrutos', 'tara', 'kgNetos', 'humedad', 'factor', 'merma', 'broca', 'pasilla', 'almendraSana', 'puntaje', 'precioBaseCarga', 'precioKg', 'valorBruto', 'retencionPct', 'retencion', 'neto'].forEach(k => { const v = num(r[k]); if (v != null && isFinite(v)) R[k] = { v, src: 'IA', c: 85 }; });
    const suma = (arr, k) => { const it = (Array.isArray(arr) ? arr : []).filter(x => x && num(x.valor)); if (it.length) R[k] = { v: it.reduce((s, x) => s + Math.abs(num(x.valor)), 0), src: 'IA', c: 85, items: it.map(x => ({ concepto: String(x.concepto || '').slice(0, 48), valor: Math.abs(num(x.valor)) })) }; };
    suma(r.bonificaciones, 'bonificacion'); suma(r.descuentos, 'descuentos'); if (r.notasTaza) R.notasTaza = { v: String(r.notasTaza).slice(0, 160), src: 'IA', c: 80 }; return R; }

  /* Une las dos lecturas: si coinciden, el dato queda confirmado por las dos; si no, se muestran las dos */
  function igual165(a, b, k) { if (a == null || b == null) return false; const def = C165(k) || {}; if (typeof a === 'number' || typeof b === 'number') { const x = n0_(a), y = n0_(b); return Math.abs(x - y) <= Math.max(def.tipo === 'pesos' ? 1 : 0.01, Math.abs(x) * 0.0005); }
    const s = v => sinTildes(String(v)).toLowerCase().replace(/[^a-z0-9]/g, ''); return s(a) === s(b) || (s(a).length > 4 && (s(a).includes(s(b)) || s(b).includes(s(a)))); }
  function unir165(A, B) { const out = {}; const ks = new Set([...Object.keys(A || {}), ...Object.keys(B || {})]);
    ks.forEach(k => { const a = A && A[k], b = B && B[k]; if (a && b) { if (igual165(a.v, b.v, k)) out[k] = Object.assign({}, a.c >= 60 ? a : b, { v: (typeof a.v === 'string' && a.v.length >= String(b.v).length) || typeof a.v === 'number' ? a.v : b.v, dos: true, items: a.items || b.items });
        else out[k] = Object.assign({}, a, { alt: b.v, altSrc: 'IA', difiere: true }); }
      else out[k] = Object.assign({}, a || b, { solo: a ? 'lector' : 'IA' }); });
    return out; }

  /* ---------------- 4. Las cuentas del recibo ---------------- */
  function fncDelDia165(f) { let P = []; try { P = serieFNC114().P; } catch (e) {} const prev = P.filter(p => p[0] <= f).sort((a, b) => a[0].localeCompare(b[0])); const p = prev[prev.length - 1];
    if (p && (Date.parse(f) - Date.parse(p[0])) / 864e5 <= 7) return { v: p[1], fecha: p[0] };
    try { const r = precioRefCarga(); if (r && r.v && r.fecha && Math.abs(Date.parse(f) - Date.parse(r.fecha)) / 864e5 <= 7) return { v: r.v, fecha: r.fecha }; } catch (e) {} return null; }
  function propietario165() { try { return (trabajadores || []).find(t => t.propietario118 && t.propietario118.director) || null; } catch (e) { return null; } }
  function revisar165(D) {
    const v = k => (D[k] && D[k].v != null && D[k].v !== '' ? D[k].v : null); const nv = k => (v(k) == null ? null : n0_(v(k)));
    const marca = {}; const chk = []; const add = (estado, t, campos, accion) => { chk.push({ estado, t, campos: campos || [], accion }); (campos || []).forEach(k => { const o = marca[k]; if (!o || (estado === 'mal') || (estado === 'ojo' && o !== 'mal') || (estado === 'ok' && !o)) marca[k] = estado; }); };
    const kg = nv('kgNetos') != null ? nv('kgNetos') : (nv('kgBrutos') != null ? nv('kgBrutos') - n0_(nv('tara')) : null);
    const bruto = nv('valorBruto'); const pk = nv('precioKg'); const pc = nv('precioBaseCarga');
    const bon = n0_(nv('bonificacion')), des = n0_(nv('descuentos')), ret = n0_(nv('retencion')); const neto = nv('neto');
    /* kilos */
    if (nv('kgBrutos') != null && nv('kgNetos') != null) { const d = nv('kgBrutos') - n0_(nv('tara')) - nv('kgNetos'); if (Math.abs(d) <= 0.06) add('ok', 'Los kilos netos son los brutos menos la tara: ' + dec(nv('kgBrutos'), 2) + ' − ' + dec(n0_(nv('tara')), 2) + ' = ' + dec(nv('kgNetos'), 2) + ' kg.', ['kgBrutos', 'tara', 'kgNetos']);
      else add('ojo', 'Brutos menos tara da ' + dec(nv('kgBrutos') - n0_(nv('tara')), 2) + ' kg y el recibo dice ' + dec(nv('kgNetos'), 2) + ' kg netos. Puede haber un descuento de peso por humedad o merma: confírmelo en el recibo.', ['kgBrutos', 'tara', 'kgNetos']); }
    if (kg == null || kg <= 0) add('mal', 'Falta el peso del café vendido (kilos netos).', ['kgNetos']);
    /* valor del kilo y valor bruto */
    if (kg && bruto != null && pk != null) { const e = kg * pk; const tol = Math.max(kg * 0.6, bruto * 0.002); if (Math.abs(e - bruto) <= tol) add('ok', dec(kg, 2) + ' kg × ' + pesos(pk) + ' el kilo = ' + pesos(bruto) + ', igual al valor bruto del recibo.', ['kgNetos', 'precioKg', 'valorBruto']);
      else add('mal', dec(kg, 2) + ' kg × ' + pesos(pk) + ' da ' + pesos(e) + ', y el recibo dice ' + pesos(bruto) + ' de valor bruto. Uno de los tres datos quedó mal leído.', ['kgNetos', 'precioKg', 'valorBruto']); }
    else if (kg && bruto != null && pk == null) add('ojo', 'El valor del kilo no se leyó: sale de dividir ' + pesos(bruto) + ' entre ' + dec(kg, 2) + ' kg = ' + pesos(bruto / kg) + '.', ['precioKg']);
    else if (kg && pk != null && bruto == null) add('ojo', 'El valor bruto no se leyó: sale de ' + dec(kg, 2) + ' kg × ' + pesos(pk) + ' = ' + pesos(kg * pk) + '.', ['valorBruto']);
    else if (kg && bruto == null && pk == null) add('mal', 'Faltan el valor del kilo y el valor bruto: sin ellos no se puede saber cuánto pagaron.', ['precioKg', 'valorBruto']);
    const brutoF = bruto != null ? bruto : (kg && pk != null ? kg * pk : null); const pkF = pk != null ? pk : (kg && bruto != null ? bruto / kg : null);
    /* neto */
    if (brutoF != null && neto != null) { const e = brutoF + bon - des - ret; const d = neto - e; if (Math.abs(d) <= Math.max(2, brutoF * 0.0002)) add('ok', 'Bruto ' + pesos(brutoF) + (bon ? ' + bonificaciones ' + pesos(bon) : '') + (des ? ' − descuentos ' + pesos(des) : '') + (ret ? ' − retención ' + pesos(ret) : '') + ' = ' + pesos(neto) + ', el neto del recibo.', ['valorBruto', 'bonificacion', 'descuentos', 'retencion', 'neto']);
      else add('mal', 'Las cuentas dan ' + pesos(e) + ' y el recibo dice ' + pesos(neto) + ' de neto: ' + (d < 0 ? 'faltan ' + pesos(-d) + ' de descuentos o retención' : 'sobran ' + pesos(d)) + ' que no se leyeron.', ['bonificacion', 'descuentos', 'retencion', 'neto'], d < 0 ? { t: 'Anotar ' + pesos(-d) + ' como otro descuento', fn: 'faltante165(' + Math.round(-d) + ')' } : (d > 0 ? { t: 'Anotar ' + pesos(d) + ' como bonificación', fn: 'sobrante165(' + Math.round(d) + ')' } : null)); }
    else if (neto == null) add('ojo', 'No se leyó el neto a pagar, así que no se pudo comprobar la liquidación completa.', ['neto']);
    /* retención */
    if (ret && brutoF) { const pct = nv('retencionPct'); const real = ret / brutoF * 100;
      if (pct != null) { if (Math.abs(brutoF * pct / 100 - ret) <= Math.max(2, ret * 0.01)) add('ok', 'La retención es el ' + dec(pct, 2) + ' % del valor bruto: ' + pesos(ret) + '.', ['retencion', 'retencionPct']); else add('ojo', 'El ' + dec(pct, 2) + ' % del bruto da ' + pesos(brutoF * pct / 100) + ' y el recibo retuvo ' + pesos(ret) + '.', ['retencion', 'retencionPct']); }
      else add(Math.abs(real - 0.5) < 0.06 ? 'ok' : 'ojo', 'Le retuvieron el ' + dec(real, 2) + ' % del valor bruto' + (Math.abs(real - 0.5) < 0.06 ? ', la tarifa de compras de café pergamino.' : '. La tarifa usual en compras de café es 0,5 %: confírmelo con el recibo.'), ['retencion']); }
    /* precio frente a la FNC */
    const f = v('fecha'); const ref = f ? fncDelDia165(f) : null; const cargaPag = pkF ? pkF * CARGA_ : null;
    if (ref && cargaPag) { const dif = (cargaPag / ref.v - 1) * 100; if (Math.abs(dif) <= 12) add('ok', 'La carga salió a ' + pesos(cargaPag) + ', ' + (dif >= 0 ? dec(dif, 1) + ' % sobre' : dec(-dif, 1) + ' % bajo') + ' el precio FNC del ' + fechaCorta(ref.fecha) + ' (' + pesos(ref.v) + '). Va en línea con el mercado.', ['precioKg']);
      else add('ojo', 'La carga sale a ' + pesos(cargaPag) + ', ' + dec(Math.abs(dif), 1) + ' % ' + (dif >= 0 ? 'por encima' : 'por debajo') + ' del precio FNC del ' + fechaCorta(ref.fecha) + ' (' + pesos(ref.v) + '). Si fue café especial o tuvo castigo por calidad puede estar bien; si no, revise el valor del kilo.', ['precioKg']); }
    if (pc != null && pkF && Math.abs(pc / CARGA_ - pkF) / pkF > 0.002 && n0_(nv('factor'))) add('ok', 'Precio base ' + pesos(pc) + ' la carga; con factor ' + dec(nv('factor'), 1) + ' le pagaron ' + pesos(pkF) + ' el kilo.', ['precioBaseCarga', 'factor']);
    /* rangos de calidad */
    const h = nv('humedad'); if (h != null) add(h >= 10 && h <= 12.5 && !(D.humedad.duda && !D.humedad.manual) ? 'ok' : 'ojo', D.humedad.duda && !D.humedad.manual ? 'Humedad: se leyó ' + dec(h, 1) + ' %, pero la coma no se vio clara. Confírmela en el recibo.' : h >= 10 && h <= 12.5 ? 'Humedad ' + dec(h, 1) + ' %, dentro del rango que se compra sin castigo (10 a 12 %).' : 'Humedad ' + dec(h, 1) + ' %: fuera del rango usual de compra (10 a 12 %). Confirme el dato.', ['humedad']);
    const fa = nv('factor'); if (fa != null) add(fa >= 80 && fa <= 105 ? 'ok' : 'ojo', fa >= 80 && fa <= 105 ? 'Factor de rendimiento ' + dec(fa, 1) + (fa <= 94 ? ', igual o mejor que el factor base 94.' : ', por encima del base 94 (le descuentan por rendimiento).') : 'Factor ' + dec(fa, 1) + ' está fuera de lo normal (80 a 105). Confírmelo.', ['factor']);
    const pt = nv('puntaje'); if (pt != null) add(pt >= 70 && pt <= 95 ? 'ok' : 'ojo', pt >= 80 ? 'Puntaje de taza ' + dec(pt, 2) + ': café de especialidad (80 o más en la escala SCA).' : pt >= 70 ? 'Puntaje de taza ' + dec(pt, 2) + ', por debajo de especialidad (80).' : 'Puntaje ' + dec(pt, 2) + ' no parece de la escala de taza (0 a 100). Confírmelo.', ['puntaje']);
    /* fecha, recibo repetido, bodega, vendedor */
    if (!f) add('mal', 'Falta la fecha del recibo.', ['fecha']); else { if (f > hoy()) add('mal', 'La fecha del recibo (' + f + ') es posterior a hoy.', ['fecha']); else if ((Date.parse(hoy()) - Date.parse(f)) / 864e5 > 400) add('ojo', 'El recibo tiene más de un año (' + fechaCorta(f) + ' ' + f.slice(0, 4) + ').', ['fecha']); else add('ok', 'Fecha del recibo: ' + fechaCorta(f) + ' de ' + f.slice(0, 4) + '.', ['fecha']); }
    const num_ = v('numero'); if (num_) { const k = String(num_).replace(/\D/g, ''); const ya = (ventas || []).find(x => x.id !== (W.R165 && W.R165.ventaId) && ((x.recibo165 && String(x.recibo165.numero).replace(/\D/g, '') === k) || (k.length >= 3 && (() => { const dd = String(x.documento || '').replace(/\D/g, ''); return dd === k || (k.length >= 5 && dd.endsWith(k)) || (dd.length >= 5 && k.endsWith(dd) && dd.replace(/^0+/, '').length >= 4); })())));
      if (ya) add('mal', 'Ya hay una venta con el recibo ' + num_ + ' (' + fechaCorta(ya.fecha) + ', ' + dec(ya.kg, 1) + ' kg). Revise que no la esté cargando dos veces.', ['numero']); else add('ok', 'El recibo ' + num_ + ' no está registrado todavía.', ['numero']); }
    else add('ojo', 'No se leyó el número del recibo. Escríbalo para poder rastrear la venta.', ['numero']);
    if (kg) { let disp = null; try { disp = inventario().disp; } catch (e) {} if (disp != null && kg > disp + 1) add('ojo', 'La venta es de ' + dec(kg, 1) + ' kg y en bodega figuran ' + dec(disp, 1) + ' kg. Puede faltar registrar un beneficio; la venta se guarda igual.', ['kgNetos']); }
    const yo = propietario165(); const vend = v('vendedor'), ced = v('cedulaVendedor');
    if (yo && (vend || ced)) { const dY = String(docPersona(yo) || '').replace(/\D/g, ''); const okCed = ced && dY && String(ced).replace(/\D/g, '') === dY; const pal = s => sinTildes(s).toLowerCase().split(/\s+/).filter(x => x.length > 2); const okNom = vend && pal(yo.nombre).filter(x => pal(vend).includes(x)).length >= 2;
      if (okCed || okNom) add('ok', 'El recibo está a su nombre (' + esc_(yo.nombre) + ').', ['vendedor', 'cedulaVendedor']); else add('ojo', 'El recibo está a nombre de ' + esc_(vend || ced) + ', no de ' + esc_(yo.nombre) + '. Si vendió por otra persona está bien; si no, revise.', ['vendedor', 'cedulaVendedor']); }
    if (!v('comprador')) add('mal', 'Falta el comprador.', ['comprador']);
    /* estado de cada campo */
    const est = {}; CAMPOS165.forEach(c => { const d = D[c.k]; const tiene = d && d.v != null && d.v !== '';
      let e = (tiene ? marca[c.k] : (marca[c.k] === 'mal' ? 'mal' : null)) || (tiene ? (d.dos ? 'ok' : (d.c >= 80 || d.manual ? 'ok' : 'ojo')) : (c.op ? 'vacio' : 'mal'));
      if (tiene && (d.difiere || d.duda) && !d.manual && e !== 'mal') e = 'ojo'; if (tiene && e === 'ok' && d.c < 55 && !d.dos && !marca[c.k] && !d.manual) e = 'ojo';
      if (!tiene && (c.k === 'precioKg' || c.k === 'valorBruto') && (pkF != null && brutoF != null)) e = 'calc';
      est[c.k] = e; });
    const kgF = kg; return { chk, est, calc: { kg: kgF, bruto: brutoF, precioKg: pkF, bon, des, ret, neto: neto != null ? neto : (brutoF != null ? brutoF + bon - des - ret : null), ref } };
  }
  W.revisar165 = revisar165;

  /* ---------------- 5. Pantalla de lectura y revisión ---------------- */
  const R165 = W.R165 = { paso: 'elegir', D: {}, img: null, motor: '', ia: null, visto: false, ventaId: null };
  function marco165(cuerpo, ancho) { openModal(`<div class="r165">${cuerpo}</div>`, ancho !== false); const b = document.getElementById('modal-box'); if (b) b.classList.add('r165-box'); }
  function cerrar165() { const b = document.getElementById('modal-box'); if (b) b.classList.remove('r165-box'); closeModal(); }
  W.cerrar165 = cerrar165;
  W.leerRecibo165 = function () { R165.paso = 'elegir'; R165.D = {}; R165.img = null; R165.ventaId = null; R165.visto = false;
    marco165(`<header class="r165-h"><small>Venta desde el recibo</small><h3>Lea el recibo del comprador</h3><p>Tome una foto del recibo o suba la foto o el PDF que le entregó la cooperativa, la Federación o el comprador. La app lee cada dato, rehace las cuentas y le muestra qué cuadra antes de guardar la venta.</p></header>
      <div class="r165-pick"><button type="button" class="r165-big" onclick="elegirRecibo165(true)"><span class="r165-ic"><svg viewBox="0 0 24 24"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.3-2h5l1.3 2h1.7A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.4" r="3.4"/></svg></span><b>Tomar foto</b><i>Con la cámara, ahora</i></button>
        <button type="button" class="r165-big" onclick="elegirRecibo165(false)"><span class="r165-ic"><svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v11.5A1.5 1.5 0 0 1 17.5 21h-10A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3z"/><path d="M14 3v5h5M9.5 13.5l2.5-2.5 2.5 2.5M12 11v6"/></svg></span><b>Subir foto o PDF</b><i>De la galería o los archivos</i></button></div>
      <ul class="r165-tips"><li>Recibo plano y completo, con buena luz y sin sombra encima.</li><li>Si la cooperativa le mandó el PDF, súbalo: se lee tal cual, sin errores de lectura.</li><li>Nada se guarda hasta que usted revise y confirme.</li></ul>
      <p class="r165-motor">La lectura corre en su celular y no tiene costo.${typeof geminiIA116 !== 'undefined' ? ' Si la IA de su proyecto de Firebase está activa, hace una segunda lectura y las dos se comparan.' : ''}</p>
      <div class="modal-actions"><button class="btn ghost" onclick="cerrar165()">Cancelar</button></div>`);
  };
  W.elegirRecibo165 = function (camara) { const i = document.createElement('input'); i.type = 'file'; i.accept = camara ? 'image/*' : 'image/*,application/pdf,.pdf'; if (camara) i.setAttribute('capture', 'environment'); i.style.display = 'none'; i.id = 'r165-file'; document.body.appendChild(i);
    i.addEventListener('change', () => { const f = i.files && i.files[0]; i.remove(); if (f) procesarRecibo165(f); }); if (W.__archivo165) { const f = W.__archivo165; W.__archivo165 = null; i.remove(); procesarRecibo165(f); return; } i.click(); };
  function pantallaLeyendo(prev) { marco165(`<header class="r165-h"><small>Venta desde el recibo</small><h3>Leyendo el recibo</h3></header><div class="r165-scan">${prev ? `<div class="r165-scan-im"><img src="${prev}" alt="Recibo"><i></i></div>` : ''}<ol class="r165-pasos" id="r165-pasos"><li class="on" data-p="img">Preparando la imagen</li><li data-p="ocr">Leyendo el texto <em id="r165-pc"></em></li><li data-p="ia">Segunda lectura</li><li data-p="cuentas">Rehaciendo las cuentas</li></ol></div><div class="modal-actions"><button class="btn ghost" onclick="cerrar165()">Cancelar</button></div>`); }
  function paso165(p, txt, pc) { const ol = document.getElementById('r165-pasos'); if (!ol) return; let antes = true; [...ol.children].forEach(li => { if (li.dataset.p === p) { li.className = 'on'; antes = false; if (txt && p !== 'ocr') li.firstChild.textContent = txt; } else li.className = antes ? 'ya' : ''; }); const e = document.getElementById('r165-pc'); if (e && p === 'ocr') e.textContent = pc != null ? Math.round(pc * 100) + ' %' : ''; }
  async function procesarRecibo165(file) {
    const esPDF = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name || ''); let lect = null, imgCanvas = null, prev = null;
    try {
      if (!esPDF) { imgCanvas = await aCanvas165(file, 2400); prev = imgCanvas.toDataURL('image/jpeg', 0.6); }
      pantallaLeyendo(prev);
      const iaP = (async () => { if (esPDF) return ia165(file); const c = await aCanvas165(file, 1600); return ia165(c.toDataURL('image/jpeg', 0.85)); })().catch(() => ({ no: 'error' }));
      if (esPDF) { paso165('ocr'); lect = await textoPDF165(file, (t, p) => paso165('ocr', t, p)); imgCanvas = lect.imagen; }
      else { paso165('ocr'); const der = enderezar165(imgCanvas); imgCanvas = der.c; const o = await ocr165(realce165(der.c), (t, p) => paso165('ocr', t, p)); lect = { lineas: o.lineas, motor: 'ocr', conf: o.conf }; }
      paso165('ia'); const ia = await iaP; R165.ia = ia;
      paso165('cuentas');
      const A = leerTexto165(lect.lineas); const B = ia && ia.r ? deIA165(ia.r) : null; R165.D = B ? unir165(A, B) : A; R165.lineas = lect.lineas; R165.motor = lect.motor + (B ? '+ia' : '');
      completar165(R165.D);
      if (imgCanvas) { const k = Math.min(1, 1600 / Math.max(imgCanvas.width, imgCanvas.height)); const c = document.createElement('canvas'); c.width = Math.round(imgCanvas.width * k); c.height = Math.round(imgCanvas.height * k); c.getContext('2d').drawImage(imgCanvas, 0, 0, c.width, c.height); R165.img = c.toDataURL('image/jpeg', 0.72); }
      R165.archivo = { nombre: file.name || '', tipo: esPDF ? 'pdf' : 'imagen' };
      const nLeidos = CAMPOS165.filter(c => R165.D[c.k]).length; if (nLeidos < 3) { sinLectura165(prev || R165.img); return; }
      pintarRevision165();
    } catch (e) { const red = /red|fetch|network/i.test(String(e && e.message)); marco165(`<header class="r165-h"><small>Venta desde el recibo</small><h3>No se pudo leer el recibo</h3><p>${red ? 'El lector necesita internet la primera vez para descargarse (unos 6 MB). Pruebe con señal o wifi; después queda guardado en el celular.' : esc_((e && e.message) || 'Error al leer el archivo.')}</p></header><div class="modal-actions"><button class="btn ghost" onclick="cerrar165()">Cerrar</button><button class="btn ghost" onclick="manual165()">Llenar a mano</button><button class="btn primary" onclick="leerRecibo165()">Intentar de nuevo</button></div>`); }
  }
  function sinLectura165(img) { marco165(`<header class="r165-h"><small>Venta desde el recibo</small><h3>Casi no se pudo leer</h3><p>La foto no dejó leer los datos del recibo. Tómela de nuevo de frente, con el recibo plano, completo y con buena luz. También puede llenar la venta a mano con la foto al lado.</p></header>${img ? `<div class="r165-scan"><div class="r165-scan-im"><img src="${img}" alt="Recibo"></div></div>` : ''}<div class="modal-actions"><button class="btn ghost" onclick="cerrar165()">Cancelar</button><button class="btn ghost" onclick="manual165()">Llenar a mano</button><button class="btn primary" onclick="leerRecibo165()">Tomar otra foto</button></div>`); }
  W.manual165 = function () { R165.D = R165.D || {}; pintarRevision165(); };
  /* Completa lo que el recibo no trae pero se deduce sin inventar: kilos netos desde brutos y tara; % de retención */
  function completar165(D) { const v = k => (D[k] && D[k].v != null ? n0_(D[k].v) : null);
    if (v('kgNetos') == null && v('kgBrutos') != null) D.kgNetos = { v: Math.round((v('kgBrutos') - n0_(v('tara'))) * 100) / 100, src: 'brutos − tara', c: 70, calc: 1 };
    if (!D.tipoCafe) D.tipoCafe = { v: 'Pergamino seco', src: 'el tipo de venta más común', c: 50, calc: 1, sup: 1 }; }

  const GR165 = [['doc', 'El recibo'], ['cafe', 'El café'], ['plata', 'La liquidación']];
  function valTxt(c, v) { if (v == null || v === '') return ''; if (c.tipo === 'pesos') return Math.round(n0_(v)).toLocaleString('es-CO'); if (c.tipo === 'kg' || c.tipo === 'pct' || c.tipo === 'dec') return String(Math.round(n0_(v) * 100) / 100).replace('.', ','); return String(v); }
  function pintarRevision165() {
    const D = R165.D; const Rv = revisar165(D); R165.rev = Rv;
    const cuenta = { ok: 0, ojo: 0, mal: 0 }; CAMPOS165.forEach(c => { const e = Rv.est[c.k]; if (e === 'ok' || e === 'calc') cuenta.ok++; else if (e === 'ojo') cuenta.ojo++; else if (e === 'mal') cuenta.mal++; });
    const tot = cuenta.ok + cuenta.ojo + cuenta.mal; const pct = tot ? cuenta.ok / tot : 0;
    const etq = { ok: 'Cuadra', ojo: 'Revisar', mal: 'Corregir', vacio: 'No viene', calc: 'Calculado' };
    const fila = c => { const d = D[c.k] || {}; const e = Rv.est[c.k]; const val = d.v != null ? d.v : ''; const ph = c.k === 'precioKg' && Rv.calc.precioKg && !d.v ? Math.round(Rv.calc.precioKg).toLocaleString('es-CO') : c.k === 'valorBruto' && Rv.calc.bruto && !d.v ? Math.round(Rv.calc.bruto).toLocaleString('es-CO') : '';
      const fuente = d.duda && !d.manual ? esc_(d.duda) + (d.difiere ? ' · la IA leyó ' + esc_(valTxt(c, d.alt)) + (c.u === '%' ? ' %' : '') : '') : d.manual ? 'Escrito por usted' : d.dos ? 'Las dos lecturas coinciden' : d.difiere ? 'La IA leyó ' + esc_(valTxt(c, d.alt)) + (c.u === '%' ? ' %' : '') : d.calc ? 'Deducido: ' + esc_(d.src) : d.src ? 'Leído: «' + esc_(String(d.src).slice(0, 70)) + '»' : '';
      const tipoIn = c.tipo === 'fecha' ? 'date' : 'text'; const im = c.tipo === 'texto' || c.tipo === 'fecha' ? '' : ' inputmode="decimal"';
      return `<div class="r165-f ${e}" data-k="${c.k}"><label for="r165-${c.k}">${c.t}${c.op ? '' : ' <sup>*</sup>'}</label><div class="r165-in"><input id="r165-${c.k}" type="${tipoIn}"${im} value="${esc_(valTxt(c, val))}" placeholder="${ph || (c.op ? '—' : 'Escríbalo')}" onchange="campo165('${c.k}',this.value)">${c.u && c.u !== '$' ? `<em>${c.u}</em>` : ''}${c.u === '$' ? '<em class="pre">$</em>' : ''}</div><span class="r165-e">${etq[e] || ''}</span>${fuente ? `<small>${fuente}${d.difiere ? ` <button type="button" class="r165-alt" onclick="usarAlt165('${c.k}')">Usar ese</button>` : ''}</small>` : ''}${d.items && d.items.length > 1 ? `<ul class="r165-it">${d.items.map(x => `<li><span>${esc_(x.concepto || '—')}</span><b>${pesos(x.valor)}</b></li>`).join('')}</ul>` : ''}</div>`; };
    const grupos = GR165.map(([g, t]) => `<section class="r165-g"><h4>${t}</h4><div class="r165-fs">${CAMPOS165.filter(c => c.g === g && (!c.op || D[c.k] || g !== 'cafe' || ['kgBrutos', 'tara', 'humedad', 'factor', 'puntaje'].includes(c.k))).map(fila).join('')}</div></section>`).join('');
    const ic = { ok: '<svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.6"/></svg>', ojo: '<svg viewBox="0 0 16 16"><path d="M8 4.2v5M8 11.6v.2"/></svg>', mal: '<svg viewBox="0 0 16 16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>' };
    const chks = Rv.chk.slice().sort((a, b) => ({ mal: 0, ojo: 1, ok: 2 }[a.estado] - { mal: 0, ojo: 1, ok: 2 }[b.estado])).map(x => `<li class="${x.estado}"><i>${ic[x.estado]}</i><span>${x.t}${x.accion ? ` <button type="button" class="btn ghost small" onclick="${x.accion.fn}">${x.accion.t}</button>` : ''}</span></li>`).join('');
    const C = Rv.calc; const comp = D.comprador && D.comprador.v; const R = 2 * Math.PI * 26;
    const motor = { 'ocr': 'Lectura en el celular', 'pdf-texto': 'Texto del PDF', 'pdf-escaneado': 'PDF escaneado, leído en el celular' }[String(R165.motor).replace('+ia', '')] || 'Escrito a mano';
    const iaTxt = R165.ia && R165.ia.r ? ' + segunda lectura con IA' : (R165.ia && R165.ia.no === 'no_habilitada' ? ' · la IA de Firebase no está activa' : '');
    const bloquea = cuenta.mal > 0; const pide = cuenta.ojo > 0;
    marco165(`<header class="r165-h r165-h2"><div><small>Revisión del recibo · ${motor}${iaTxt}</small><h3>${comp ? esc_(comp) : 'Recibo sin comprador'}</h3><p>${D.numero && D.numero.v ? 'Recibo ' + esc_(D.numero.v) + ' · ' : ''}${D.fecha && D.fecha.v ? fechaCorta(D.fecha.v) + ' ' + String(D.fecha.v).slice(0, 4) : 'sin fecha'}</p></div>
        <div class="r165-ring ${bloquea ? 'mal' : pide ? 'ojo' : 'ok'}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="26" style="stroke-dasharray:${(R * pct).toFixed(1)} ${R.toFixed(1)}"/></svg><b>${cuenta.ok}<i>/${tot}</i></b><span>datos verificados</span></div></header>
      <div class="r165-cols"><aside class="r165-img">${R165.img ? `<button type="button" onclick="zoom165()" aria-label="Ver el recibo en grande"><img src="${R165.img}" alt="Recibo escaneado"></button><small>Toque para ampliar y comparar</small>` : '<div class="r165-sinimg">Sin imagen</div>'}
          <div class="r165-sum"><div><small>Kilos</small><b>${C.kg ? dec(C.kg, 2) : '—'}</b><i>${C.kg ? dec(C.kg / CARGA_, 2) + ' cargas' : ''}</i></div><div><small>Valor del kilo</small><b>${C.precioKg ? pesos(C.precioKg) : '—'}</b><i>${C.precioKg ? pesos(C.precioKg * CARGA_) + ' la carga' : ''}</i></div><div class="t"><small>Neto a recibir</small><b>${C.neto != null ? pesos(C.neto) : '—'}</b><i>${C.bruto != null ? 'bruto ' + pesos(C.bruto) : ''}</i></div></div></aside>
        <div class="r165-main"><section class="r165-chk"><h4>Comprobaciones</h4><ul>${chks}</ul></section>${grupos}</div></div>
      <footer class="r165-foot">${bloquea ? `<p class="r165-bl">Corrija lo marcado en rojo para continuar. Escriba el valor que dice el recibo y las cuentas se rehacen solas.</p>` : pide ? `<label class="r165-visto"><input type="checkbox" id="r165-visto" ${R165.visto ? 'checked' : ''} onchange="R165.visto=this.checked;pintarRevision165()"> <span>Revisé contra el recibo los datos marcados para revisar</span></label>` : '<p class="r165-okm">Todo cuadra con el recibo.</p>'}
        <div class="modal-actions"><button class="btn ghost" onclick="cerrar165()">Cancelar</button><button class="btn ghost" onclick="leerRecibo165()">Otra foto</button><button class="btn primary${bloquea || (pide && !R165.visto) ? ' r165-off' : ''}" ${bloquea || (pide && !R165.visto) ? 'disabled aria-disabled="true" style="opacity:.38;filter:saturate(.25);cursor:not-allowed"' : ''} onclick="continuar165()">Continuar con la venta</button></div></footer>`);
  }
  W.pintarRevision165 = pintarRevision165;
  W.campo165 = function (k, val) { const c = C165(k); let v = String(val || '').trim(); if (!v) { delete R165.D[k]; pintarRevision165(); return; }
    if (c.tipo !== 'texto' && c.tipo !== 'fecha') { v = numero165(v, c.tipo === 'pesos' ? 'pesos' : c.tipo === 'kg' ? 'kg' : 'dec'); if (v == null) return; }
    const p = R165.D[k] || {}; R165.D[k] = { v, src: '', c: 100, manual: true, items: c.suma && p.items && p.items.length === 1 ? [{ concepto: p.items[0].concepto, valor: v }] : (c.suma && !p.items ? [{ concepto: c.t, valor: v }] : (n0_(v) === n0_(p.v) ? p.items : [{ concepto: c.t, valor: v }])) };
    R165.visto = false; const y = (document.getElementById('modal-box') || {}).scrollTop; pintarRevision165(); const b = document.getElementById('modal-box'); if (b && y != null) b.scrollTop = y; };
  W.usarAlt165 = function (k) { const d = R165.D[k]; if (!d) return; R165.D[k] = { v: d.alt, src: 'IA', c: 100, manual: true, items: d.items }; pintarRevision165(); };
  W.faltante165 = function (val) { const p = R165.D.descuentos; const items = (p && p.items ? p.items.slice() : []).concat([{ concepto: 'Otro descuento del recibo (anotado en la revisión)', valor: val }]); R165.D.descuentos = { v: n0_(p && p.v) + val, src: '', c: 100, manual: true, items }; R165.visto = false; pintarRevision165(); };
  W.sobrante165 = function (val) { const p = R165.D.bonificacion; const items = (p && p.items ? p.items.slice() : []).concat([{ concepto: 'Bonificación del recibo (anotada en la revisión)', valor: val }]); R165.D.bonificacion = { v: n0_(p && p.v) + val, src: '', c: 100, manual: true, items }; R165.visto = false; pintarRevision165(); };
  W.zoom165 = function () { if (!R165.img) return; const d = document.createElement('div'); d.className = 'r165-zoom'; d.innerHTML = `<img src="${R165.img}" alt="Recibo"><button type="button" aria-label="Cerrar">Cerrar</button>`; d.onclick = () => d.remove(); document.body.appendChild(d); };

  /* ---------------- 6. Del recibo revisado al formulario de venta ---------------- */
  function comprador165(D) { const nit = D.nitComprador && String(D.nitComprador.v).replace(/\D/g, ''); const nom = D.comprador && D.comprador.v; const ts = (terceros || []).filter(t => t.tipo !== 'Proveedor');
    let t = nit && nit.length >= 6 ? ts.find(x => String(x.nit || '').replace(/\D/g, '').slice(0, 9) === nit.slice(0, 9)) : null;
    if (!t && nom) { const pal = s => sinTildes(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x.length > 3 && !['cooperativa', 'caficultores', 'ejemplo', 'ltda'].includes(x)); const p = pal(nom); t = ts.find(x => { const q = pal(x.nombre); return p.length && q.length && p.filter(w => q.includes(w)).length >= Math.min(2, p.length); }); }
    return t || null; }
  W.continuar165 = function () {
    const D = R165.D, Rv = revisar165(D); const C = Rv.calc; if (!C.kg || !C.precioKg || !(D.fecha && D.fecha.v)) { pintarRevision165(); return; }
    const t = comprador165(D); const nuevo = !t;
    const pend = R165.pend = { D: JSON.parse(JSON.stringify(D)), calc: C, img: R165.img, motor: R165.motor, archivo: R165.archivo, chk: Rv.chk.map(x => ({ e: x.estado, t: String(x.t).replace(/<[^>]+>/g, '') })), terceroId: t ? t.id : null, leido: new Date().toISOString() };
    cerrar165(); abrirVenta();
    const S = (id, v) => { const e = document.getElementById(id); if (e && v != null) { e.value = v; } return e; };
    S('vt-fecha', D.fecha.v);
    if (t) S('vt-ter', t.id); else S('vt-comp', D.comprador ? D.comprador.v : '');
    S('vt-doc', 'Recibo ' + (D.numero && D.numero.v ? D.numero.v : 'sin número'));
    /* kilos: si hay lotes comerciales con saldo, se reparten del más antiguo al más nuevo */
    const pks = [...document.querySelectorAll('.vt-pk')]; let resta = C.kg;
    if (pks.length) { const P = pks.map(e => ({ e, p: partidas.find(q => q.id === e.dataset.p), max: n0_(e.max) })).sort((a, b) => String(a.p && (a.p.fecha || a.p.codigo) || '').localeCompare(String(b.p && (b.p.fecha || b.p.codigo) || '')));
      P.forEach(x => { const q = Math.min(resta, x.max); if (q > 0.04) { x.e.value = Math.round(q * 10) / 10; resta -= q; } }); if (resta > 0.5) { pks.forEach(e => { e.value = ''; }); S('vt-kg', Math.round(C.kg * 100) / 100); pend.sinPartida = true; } }
    else S('vt-kg', Math.round(C.kg * 100) / 100);
    S('vt-pc', Math.round(C.precioKg * CARGA_)); const kv = document.getElementById('vt-kv159'); if (kv) kv.value = Math.round(C.precioKg).toLocaleString('es-CO');
    S('vt-bon', C.bon ? Math.round(C.bon) : ''); S('vt-des', C.des ? Math.round(C.des) : '');
    const ret = document.getElementById('vt-ret'); if (ret) { ret.dataset.auto = ''; ret.value = C.ret && C.bruto ? Math.round(C.ret / C.bruto * 10000) / 100 : (D.retencionPct ? n0_(D.retencionPct.v) : 0); }
    const fp = document.getElementById('vt-fp'); if (fp) fp.value = D.formaPago && /credito/i.test(sinTildes(D.formaPago.v)) ? 'Crédito' : 'Contado';
    const cta = document.getElementById('vt-cta'); if (cta) cta.value = D.formaPago && /transfer|consig|abono|tarjeta/i.test(sinTildes(D.formaPago.v)) ? 'Banco' : (D.formaPago && /efectivo/i.test(D.formaPago.v) ? 'Caja' : cta.value);
    if (D.factor && D.factor.v) S('vt-fac', n0_(D.factor.v));
    try { totVenta(); } catch (e) {}
    const box = document.getElementById('modal-box'); const h3 = box && box.querySelector('h3');
    const cta0 = box && box.querySelector(".r165-cta"); if (cta0) cta0.remove();
    if (h3) h3.insertAdjacentHTML('afterend', `<div class="r165-ban"><div><b>Datos del recibo ${esc_(D.numero && D.numero.v ? D.numero.v : '')}, ya revisados</b><span>${dec(C.kg, 2)} kg a ${pesos(C.precioKg)} el kilo · neto ${C.neto != null ? pesos(C.neto) : '—'}${nuevo ? ' · comprador nuevo: se crea al guardar' : ''}${pend.sinPartida ? ' · los lotes comerciales no tienen saldo para todos los kilos: se guarda sin partida' : (pks.length ? ' · repartido en los lotes comerciales más antiguos, cámbielo si salió de otro' : '')}</span></div><button type="button" class="btn ghost small" onclick="volverRevision165()">Ver la revisión</button></div>`);
  };
  W.volverRevision165 = function () { if (!R165.pend) return; R165.D = R165.pend.D; R165.img = R165.pend.img; R165.visto = true; pintarRevision165(); };

  /* Al guardar la venta, se le pega el recibo revisado: número, calidad, imagen, cuentas y la huella de la revisión */
  const _guardar = guardarVenta;
  W.guardarVenta = guardarVenta = function (id) {
    const pend = !id && R165.pend && document.querySelector('#modal-box .r165-ban') ? R165.pend : null; const antes = new Set((ventas || []).map(v => v.id)); const r = _guardar.apply(this, arguments);
    const v = id ? ventas.find(x => x.id === id) : ventas.find(x => !antes.has(x.id));
    if (v && pend) { const D = pend.D, C = pend.calc; const nv = k => (D[k] && D[k].v != null && D[k].v !== '' ? n0_(D[k].v) : null);
      const imgId = pend.img ? 'rec165-' + v.id : null;
      v.recibo165 = { numero: D.numero ? String(D.numero.v) : '', fecha: D.fecha ? D.fecha.v : v.fecha, comprador: D.comprador ? D.comprador.v : '', nit: D.nitComprador ? String(D.nitComprador.v) : '', vendedor: D.vendedor ? D.vendedor.v : '', cedula: D.cedulaVendedor ? String(D.cedulaVendedor.v) : '', tipo: D.tipoCafe && !D.tipoCafe.sup ? D.tipoCafe.v : '',
        kgBrutos: nv('kgBrutos'), tara: nv('tara'), kgNetos: C.kg, precioBaseCarga: nv('precioBaseCarga'), precioKg: C.precioKg, valorBruto: C.bruto, bonificacion: C.bon, bonItems: (D.bonificacion && D.bonificacion.items) || [], descuentos: C.des, desItems: (D.descuentos && D.descuentos.items) || [], retencion: C.ret, neto: C.neto, formaPago: D.formaPago ? D.formaPago.v : '',
        motor: pend.motor, leido: pend.leido, archivo: pend.archivo, imagen: imgId, revision: pend.chk };
      v.calidad165 = { humedad: nv('humedad'), factor: nv('factor'), merma: nv('merma'), almendraSana: nv('almendraSana'), broca: nv('broca'), pasilla: nv('pasilla'), puntaje: nv('puntaje'), notas: D.notasTaza ? D.notasTaza.v : '' };
      if (nv('factor') != null) v.factor = nv('factor');
      /* La venta queda con las cifras exactas del recibo: el valor del kilo exacto (bruto ÷ kilos) y la retención que le hicieron */
      if (C.bruto != null && n0_(v.kg) > 0 && Math.abs(n0_(v.kg) - C.kg) < 0.06) v.precio = C.bruto / n0_(v.kg);
      if (C.ret != null) { v.retencion = Math.round(C.ret); v.retencionPct = C.bruto ? Math.round(C.ret / C.bruto * 10000) / 100 : v.retencionPct; v.retencionAuto = false; }
      if (v.formaPago !== 'Crédito' && v.cobros && v.cobros.length === 1) v.cobros[0].valor = valorVenta(Object.assign({}, v, { cobros: [] })).neto;
      if (imgId) guardarImg32(imgId, pend.img).catch(() => toast('La venta quedó guardada, pero la foto del recibo no se pudo guardar en este equipo.', 'err'));
      try { registrarCambio('venta', v.id, 'Venta ' + codigoVenta(v), 'Recibo leído', 'Recibo ' + v.recibo165.numero + ' · ' + pend.chk.filter(x => x.e === 'ok').length + ' comprobaciones bien de ' + pend.chk.length); } catch (e) {}
      R165.pend = null; guardarEstado(); try { renderComercial(); } catch (e) {} }
    if (v && W.__docAlGuardar165) { W.__docAlGuardar165 = false; setTimeout(() => docVenta165(v.id), 60); }
    return r; };

  /* En el formulario de venta: leer el recibo, y guardar con documento */
  const _abrir = abrirVenta;
  W.abrirVenta = abrirVenta = function (id) { const r = _abrir.apply(this, arguments);
    try { const box = document.getElementById('modal-box'); const h3 = box && box.querySelector('h3'); const v = id ? ventas.find(x => x.id === id) : null;
      if (h3 && !id && !box.querySelector('.r165-cta')) h3.insertAdjacentHTML('afterend', `<button type="button" class="r165-cta" onclick="leerRecibo165()"><span class="r165-ic"><svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z"/><path d="M8.5 11h7M8.5 14h7M8.5 17h4"/></svg></span><span><b>¿Tiene el recibo del comprador?</b><i>Tómele una foto o suba el PDF y la venta se llena sola, revisada dato por dato.</i></span><em>Leer recibo</em></button>`);
      if (h3 && v && v.recibo165) h3.insertAdjacentHTML('afterend', `<div class="r165-ban"><div><b>Venta cargada desde el recibo ${esc_(v.recibo165.numero)}</b><span>Leído el ${fechaCorta(String(v.recibo165.leido).slice(0, 10))} · ${(v.recibo165.revision || []).filter(x => x.e === 'ok').length} de ${(v.recibo165.revision || []).length} comprobaciones bien</span></div>${v.recibo165.imagen ? `<button type="button" class="btn ghost small" onclick="verRecibo165('${v.id}')">Ver el recibo</button>` : ''}</div>`);
      const acc = box && box.querySelector('.modal-actions'); if (acc && !acc.querySelector('.r165-gd')) { const g = [...acc.querySelectorAll('button')].find(b => /guardarVenta/.test(b.getAttribute('onclick') || '')); if (g) g.insertAdjacentHTML('beforebegin', `<button class="btn ghost r165-gd" onclick="window.__docAlGuardar165=true;${esc_(g.getAttribute('onclick'))}">Guardar y crear documento</button>`); }
    } catch (e) {}
    return r; };
  /* La entrada a leer el recibo queda a la vista en Ventas (el menú «⋯» de la barra se lleva los botones secundarios) */
  function entradaVentas165() { try { const root = document.getElementById('co-root'); if (!root || root.querySelector('.r165-cta')) return; if (typeof coSt !== 'undefined' && coSt.tab && coSt.tab !== 'ventas') return;
      const fila = root.querySelector('.chip-row'); if (!fila) return; fila.insertAdjacentHTML('afterend', `<button type="button" class="r165-cta r165-cta-v" onclick="leerRecibo165()"><span class="r165-ic"><svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z"/><path d="M8.5 11h7M8.5 14h7M8.5 17h4"/></svg></span><span><b>Cargar una venta con el recibo del comprador</b><i>Foto o PDF de la cooperativa, la Federación o el comprador: la app lo lee y revisa cada dato antes de guardar.</i></span><em>Leer recibo</em></button>`); } catch (e) {} }
  W.entradaVentas165 = entradaVentas165;
  if (typeof renderComercial === 'function') { const _rc = renderComercial; W.renderComercial = renderComercial = function () { const r = _rc.apply(this, arguments); entradaVentas165(); return r; }; }
  W.verRecibo165 = async function (id) { const v = ventas.find(x => x.id === id); if (!v || !v.recibo165 || !v.recibo165.imagen) return; let d = IMG32.get(v.recibo165.imagen); if (!d) try { d = await leerImg32(v.recibo165.imagen); } catch (e) {} if (!d) { toast('La foto del recibo no está en este equipo.', 'err'); return; } R165.img = d; zoom165(); };

  /* ---------------- 7. Documento de venta (Folio de origen) ---------------- */
  const UNI = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  function menos1000(n) { if (n === 100) return 'cien'; const c = Math.floor(n / 100), r = n % 100; let s = CEN[c]; if (r) { s += (s ? ' ' : '') + (r < 30 ? UNI[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ' y ' + UNI[r % 10] : '')); } return s; }
  function letras165(n) { n = Math.round(Math.abs(n)); if (n === 0) return 'cero'; const parte = (x, sing, plur) => (x === 1 ? sing : apoc(menos1000(x)) + ' ' + plur);
    const apoc = s => s.replace(/\buno$/, 'un').replace(/veintiuno$/, 'veintiún');
    const mm = Math.floor(n / 1e6), resto = n % 1e6, mil = Math.floor(resto / 1000), u = resto % 1000; let out = [];
    if (mm) { if (mm >= 1000) { const a = Math.floor(mm / 1000), b = mm % 1000; out.push((a === 1 ? 'mil' : apoc(menos1000(a)) + ' mil') + (b ? ' ' + apoc(menos1000(b)) : '') + ' millones'); } else out.push(parte(mm, 'un millón', 'millones')); }
    if (mil) out.push(mil === 1 ? 'mil' : apoc(menos1000(mil)) + ' mil'); if (u) out.push(menos1000(u)); let s = out.join(' '); if (!mil && !u && mm) s += ' de'; return s; }
  W.letras165 = letras165;
  function huella165(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).toUpperCase().padStart(8, '0'); }
  W.huella165 = huella165;
  /* QR dibujado con el mismo generador de la tarjeta de origen, con su texto al lado */
  function qrBloque165(R, txt, titulo, cuerpo) { const m = typeof qrMatriz32 === 'function' ? qrMatriz32(txt) : null; const lado = 26; R.asegurar(lado + 8); const d = R.doc; const x = R.x0, y = R.y;
    if (m) { const k = lado / (m.n + 2); R.fill(PDFC.blanco); d.rect(x, y, lado, lado, 'F'); R.fill(PDFC.tinta); for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.d(r, c)) d.rect(x + (c + 1) * k, y + (r + 1) * k, k + 0.02, k + 0.02, 'F'); R.draw(PDFC.linea, 0.25); d.rect(x, y, lado, lado, 'S'); }
    const tx = x + lado + 6, w = R.cw - lado - 6; R.f('bold', 8.5, PDFC.tinta); R.texto(titulo, tx, y + 5); R.f('normal', 7.8, PDFC.tinta2); R.texto(R.partir(cuerpo, w), tx, y + 10.5); R.y = y + lado + 6; }
  W.docVenta165 = function (id) {
    if (!window.jspdf) { toast('No se pudo cargar el generador de PDF. Revise la conexión.', 'err'); return; }
    const v = ventas.find(x => x.id === id); if (!v) return; const x = valorVenta(v); const sal = saldoVenta(v); const cod = codigoVenta(v);
    const t = (terceros || []).find(q => q.id === v.terceroId) || { nombre: v.comprador || '—' }; const yo = propietario165();
    const R = new InformePDF({ titulo: 'Documento de venta ' + cod, subtitulo: 'Soporte de venta de café entre las partes · no es factura electrónica de la DIAN', codigo: 'DVE', periodo: fechaPDF(v.fecha) });
    R.ref = cod; R.portada({ alto: 52 });
    const f = R.finca || {}; const ubicF = [f.vereda && 'Vereda ' + f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');
    R.kpis([{ t: 'Café entregado', v: num(redondear(v.kg, 1)) + ' kg', s: num(redondear(n0_(v.kg) / CARGA_, 2)) + ' cargas de 125 kg' }, { t: 'Valor del kilo', v: pdfPesos(n0_(v.precio)), s: pdfPesos(n0_(v.precio) * CARGA_) + ' la carga' },
      { t: 'Total de la venta', v: pdfPesos(x.neto), s: n0_(v.retencion) ? 'después de retención' : 'neto', tono: 'oro' }, { t: 'Estado', v: sal > 0.5 ? 'Por cobrar' : 'Pagada', s: sal > 0.5 ? pdfPesos(sal) + (v.vence ? ' · vence ' + fechaPDF(v.vence) : '') : (v.formaPago || 'Contado') + ' · ' + (v.cuenta || 'Caja'), tono: sal > 0.5 ? 'alerta' : 'ok' }], 4);
    R.seccion(1, 'Las partes');
    R.kv([['Vendedor', yo ? yo.nombre : (f.nombre || 'Finca'), true], ['Comprador', t.nombre || '—', true], ['C.C. o NIT', yo ? (docPersona(yo) || '—') : '—'], ['NIT o C.C.', t.nit || (v.recibo165 && v.recibo165.nit) || '—'],
      ['Finca', [f.nombre, f.altitud || f.msnm ? num(n0_(f.altitud || f.msnm)) + ' m s. n. m.' : ''].filter(Boolean).join(' · ') || '—'], ['Ciudad', t.ciudad || '—'], ['Ubicación', ubicF || '—'], ['Contacto', [t.telefono, t.correo].filter(Boolean).join(' · ') || '—']], 2);
    R.seccion(2, 'Café y liquidación');
    const ps = (v.partidas || []).map(q => ({ q, p: partidas.find(z => z.id === q.partidaId) })).filter(o => o.p);
    const origen = p => { const ls = [...new Set((p.beneficioIds || []).map(bid => { const b = beneficios.find(z => z.id === bid); return b ? nombreLote(b.loteId) : null; }).filter(Boolean))]; return ls.join(', ') || '—'; };
    const tipo = v.tipo || (v.recibo165 && v.recibo165.tipo) || 'Pergamino seco';
    const filas = ps.length ? ps.map(o => ['Café ' + tipo.toLowerCase() + ' · lote comercial ' + (o.p.codigo || ''), origen(o.p), num(redondear(o.q.kg, 1)), pdfPesos(n0_(v.precio)), pdfPesos(o.q.kg * n0_(v.precio))]) : [['Café ' + tipo.toLowerCase(), 'Finca ' + (f.nombre || ''), num(redondear(v.kg, 1)), pdfPesos(n0_(v.precio)), pdfPesos(x.bruto)]];
    R.tabla({ cols: [{ t: 'Producto', w: 2.3 }, { t: 'Origen', w: 1.5 }, { t: 'Kilos', a: 'right', w: 0.8 }, { t: 'Valor del kilo', a: 'right', w: 1 }, { t: 'Valor', a: 'right', w: 1.1 }], fs: 8, filas, total: ['Valor bruto', '', num(redondear(v.kg, 1)), '', pdfPesos(x.bruto)] });
    const q = v.calidad165 || {}; const L = [];
    if (n0_(v.bonificacion)) L.push(['Bonificaciones', '+ ' + pdfPesos(v.bonificacion)]); if (n0_(v.descuentos)) L.push(['Descuentos', '− ' + pdfPesos(v.descuentos)]); if (n0_(v.retencion)) L.push(['Retención en la fuente ' + num(n0_(v.retencionPct) || redondear(n0_(v.retencion) / Math.max(1, x.bruto) * 100, 2)) + ' %', '− ' + pdfPesos(v.retencion)]);
    if (v.factor || q.factor) L.push(['Factor de rendimiento', num(n0_(q.factor || v.factor))]); if (q.humedad) L.push(['Humedad', num(q.humedad) + ' %']); if (q.puntaje) L.push(['Puntaje de taza (SCA)', num(q.puntaje)]); if (q.almendraSana) L.push(['Almendra sana', num(q.almendraSana) + ' %']); if (q.broca != null && q.broca !== '') L.push(['Broca', num(q.broca) + ' %']);
    if (L.length) R.kv(L, 2);
    R.kv([['Total de la venta', pdfPesos(x.neto), true], ['Son', letras165(x.neto) + ' pesos m/cte']], 1);
    const rv = v.recibo165 ? (v.recibo165.revision || []) : []; const okN = rv.filter(z => z.e === 'ok').length;
    const soporte = v.recibo165 ? 'Soporte: recibo ' + (v.recibo165.numero || '') + ' del comprador, leído y revisado en State Origen el ' + fechaPDF(String(v.recibo165.leido).slice(0, 10)) + (okN === rv.length ? ', con todas sus cuentas cuadradas. ' : ' (' + okN + ' de ' + rv.length + ' comprobaciones cuadraron; el resto se confirmó contra el recibo). ') : '';
    const huella = huella165([cod, v.fecha, t.nombre, redondear(v.kg, 2), Math.round(x.neto)].join('|'));
    qrBloque165(R, ['State Origen · Documento de venta ' + cod, fechaPDF(v.fecha) + ' · ' + (f.nombre || '') + ' a ' + (t.nombre || ''), num(redondear(v.kg, 1)) + ' kg · ' + pdfPesos(x.neto), 'Huella ' + huella].join('\n'),
      'Verificación, trazabilidad y condiciones', soporte + 'El QR trae el número, la fecha, las partes, los kilos, el total y la huella ' + huella + '; con el código ' + cod + ' se consulta en State Origen el origen del café. El comprador declara recibir el café a satisfacción en peso y calidad. Este documento lo emite el vendedor como soporte de la venta y no reemplaza la factura electrónica cuando la ley o el comprador la exijan.');
    R.firmas([['Vendedor', yo ? yo.nombre : (f.nombre || '')], ['Comprador', t.nombre || '']]);
    R.guardar(nombreArchivo('documento-venta-' + cod)); try { registrarCambio('venta', v.id, 'Venta ' + cod, 'Documento de venta', 'Generado'); } catch (e) {}
  };
})();
