/* ================= v128 · Trazar la finca: un solo flujo para el lindero, los lotes, el terreno y la maqueta =================
   Pedido de Omar (26 dic): crear el mapa de cada finca y lote era complejo y poco intuitivo. Un solo botón «Trazar la finca»:
   0. Tus fincas: El Tesoro llega con su plano georreferenciado (22 puntos MAGNA-SIRGAS) listo para usar.
   1. Cómo trazar, igual para la finca y los lotes: dibujar en el mapa, GPS del celular, GPS externo o RTK, plano o coordenadas,
      archivo (KML, GeoJSON, GPX, CSV) o foto de dron ubicada por sus esquinas. Cada método dice su precisión.
   2. Lindero: arrastrar esquinas con lupa, agregar en un borde, quitar, deshacer; área en vivo contra el título.
   3. Lotes: partir con una línea de borde a borde, o en partes iguales. Los lotes siempre suman la finca: salen de partirla.
   4. Terreno automático (v123) y altitud de la finca, dato del dueño.
   5. Listo: la maqueta 3D sintética (v113) con el lindero y los lotes.
   Nada usa servicios pagos: el fondo es la foto que el usuario ubica (v105) o el relieve de la propia finca. */

const METODOS128 = [
  ['dibujo', 'Dibujar en el mapa', '±3 a 5 m', 'Toque las esquinas sobre la foto de la finca o el plano. Se arrastran con lupa.'],
  ['gps', 'Caminar con el GPS del celular', '±3 a 10 m', 'Párese en cada esquina y márquela: la app promedia 30 segundos. También puede caminar el borde.'],
  ['rtk', 'GPS externo o RTK', '±1 cm a 2 m', 'El receptor le entrega la posición al teléfono: en Android con la ubicación simulada de su app, en iPhone con receptores hechos para iPhone.'],
  ['plano', 'Plano o coordenadas', 'la del plano', 'Pegue la tabla del plano: grados, Origen Nacional (CTM12) o MAGNA-SIRGAS por zonas.'],
  ['archivo', 'Archivo', 'la del archivo', 'KML de Google Earth, GeoJSON, GPX o CSV con latitud y longitud.'],
  ['dron', 'Foto de dron u ortofoto', '±0,5 a 2 m', 'Ubique la foto por sus esquinas y trace encima. Por ahora JPG o PNG; GeoTIFF todavía no.']];
const ZONAS128 = [['auto', 'Detectar'], ['ctm12', 'Origen Nacional (CTM12)'], ['bogota', 'MAGNA-SIRGAS Bogotá'], ['oeste', 'MAGNA-SIRGAS Oeste'], ['oeste2', 'MAGNA-SIRGAS Oeste Oeste'], ['este', 'MAGNA-SIRGAS Este Central'], ['este2', 'MAGNA-SIRGAS Este Este']];
const LON0_128 = { bogota: -74.077507917, oeste: -77.077507917, oeste2: -80.077507917, este: -71.077507917, este2: -68.077507917 };
let T128 = null;

/* ---------- Plano georreferenciado de El Tesoro (canal state-origen, 26 dic 2026) ---------- */
const TESORO128 = {
  borde: [[-73.1033242, 6.3176509, 1973.3], [-73.1032359, 6.3177248], [-73.1030427, 6.31779], [-73.1029489, 6.3178475], [-73.1028632, 6.3178699, 1975.7], [-73.1025895, 6.3178157], [-73.1023454, 6.3177334, 1968.9], [-73.1023195, 6.3176309], [-73.1021727, 6.3174971], [-73.1019914, 6.3172695], [-73.1019858, 6.3172425, 1957.7],
    [-73.1020057, 6.3172293], [-73.1020796, 6.3172319], [-73.1022122, 6.3172146], [-73.1022734, 6.3171846], [-73.1023978, 6.3171581], [-73.1025359, 6.3171516], [-73.1025945, 6.3171613], [-73.1027484, 6.3172032], [-73.1028733, 6.3172079], [-73.1029636, 6.3172024], [-73.1030038, 6.31721, 1953.8]],
  corte: [[-73.1021288, 6.3174421], [-73.1031738, 6.317444]], titulo: 7750, altitud: 1970,
  fuente: 'Plano georreferenciado de El Tesoro, Lote Uno, 22 puntos MAGNA-SIRGAS, ±5 m' };
const esTesoro128 = f => !!f && /tesoro/i.test(f.nombre || '');

/* ---------- Coordenadas planas MAGNA-SIRGAS por zonas (EPSG 3114 a 3118) ---------- */
function tmInv128(p, este, norte) { const { a, f, lat0, lon0, k0, FE, FN } = p; const e2 = f * (2 - f), ep2 = e2 / (1 - e2), rad = Math.PI / 180;
  const Mf = phi => a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256) * phi - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * phi) + (15 * e2 * e2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * phi) - (35 * e2 ** 3 / 3072) * Math.sin(6 * phi));
  const M = Mf(lat0 * rad) + (norte - FN) / k0; const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256)); const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const s = Math.sin(p1), c = Math.cos(p1), t = Math.tan(p1); const C1 = ep2 * c * c, T1 = t * t, N1 = a / Math.sqrt(1 - e2 * s * s), R1 = a * (1 - e2) / Math.pow(1 - e2 * s * s, 1.5), D = (este - FE) / (N1 * k0);
  const lat = p1 - (N1 * t / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6 / 720);
  const lon = lon0 * rad + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5 / 120) / c; return [lat / rad, lon / rad]; }
const magna128 = z => ({ a: 6378137, f: 1 / 298.257222101, lat0: 4.596200417, lon0: LON0_128[z], k0: 1, FE: 1000000, FN: 1000000 });
function numeros128(li) { const tok = String(li).replace(/[;\t]/g, ' ').replace(/,\s+/g, ' ').trim().split(/\s+/); const out = [];
  tok.forEach(t => { t = t.replace(/^[,(]+|[,)]+$/g, ''); if (/^-?\d+\.\d+,-?\d+\.\d+/.test(t)) { t.split(',').forEach(x => out.push(Number(x))); return; }
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.');
    const v = Number(t); if (t !== '' && isFinite(v)) out.push(v); }); return out; }
function leerCoords128(txt, zona) { zona = zona || 'auto'; const L = String(txt || '').split(/\n+/).map(s => s.trim()).filter(Boolean); const out = []; let sis = '';
  const cab = L.find(li => /norte|este|north|east|\by\b|\bx\b/i.test(li) && !/\d{5,}/.test(li)); const nPrimero = cab ? /norte|north|\by\b/i.test(cab) && (cab.search(/norte|north|\by\b/i) < cab.search(/este|east|\bx\b/i) || cab.search(/este|east|\bx\b/i) < 0) : false;
  const planas = []; L.forEach(li => { if (li === cab) return; const n = numeros128(li);
    const big = n.filter(x => Math.abs(x) > 10000); if (big.length >= 2) { const zz = n.slice(n.indexOf(big[1]) + 1).find(x => x > 50 && x < 6000); planas.push({ a: big[0], b: big[1], z: zz != null ? zz : null }); return; }
    const r = parsearCoordenadas(li); if (r.length) { out.push(r[0]); sis = sis || 'grados'; } });
  if (planas.length) { const ctm = planas.some(q => Math.max(q.a, q.b) > 3000000); const z = zona === 'auto' ? (ctm ? 'ctm12' : 'bogota') : zona;
    const conv = (e, n) => z === 'ctm12' ? ctm12aLL(e, n) : tmInv128(magna128(z), e, n);
    const orden = q => z === 'ctm12' ? [Math.max(q.a, q.b), Math.min(q.a, q.b)] : nPrimero ? [q.b, q.a] : [q.a, q.b];
    let pts = planas.map(q => { const [e, n] = orden(q); const ll = conv(e, n); return [ll[0], ll[1], q.z]; });
    if (z !== 'ctm12' && !cab && T128 && T128.ref) { const alt = planas.map(q => { const ll = conv(q.b, q.a); return [ll[0], ll[1], q.z]; }); const d = P => Math.abs(P[0][0] - T128.ref.lat) + Math.abs(P[0][1] - T128.ref.lon); if (d(alt) < d(pts)) pts = alt; }
    pts.forEach(p => out.push(p)); sis = z; }
  return { pts: out, sis }; }

/* ---------- Estado, proyección y borrador ---------- */
function ref128(f, lls) { if (f && f.geoRef && isFinite(f.geoRef.lat)) return f.geoRef; const lat = lls.reduce((s, p) => s + p[0], 0) / lls.length, lon = lls.reduce((s, p) => s + p[1], 0) / lls.length; return { lat: redondear(lat, 6), lon: redondear(lon, 6) }; }
const r2_128 = v => Math.round(v * 100) / 100;
function guardarBorrador128() { try { if (T128 && T128.fid && T128.paso < 4) localStorage.setItem('so-traza128', JSON.stringify(Object.assign({}, T128, { arr: null, gps: null }))); } catch (e) {} }
function leerBorrador128(fid) { try { const b = JSON.parse(localStorage.getItem('so-traza128') || 'null'); return b && b.fid === fid ? b : null; } catch (e) { return null; } }
function borrarBorrador128() { try { localStorage.removeItem('so-traza128'); } catch (e) {} }
function hist128() { if (!T128) return; T128.hist = (T128.hist || []).slice(-40); T128.hist.push(JSON.stringify({ borde: T128.borde, lotes: T128.lotes })); }
function deshacer128() { if (!T128 || !T128.hist || !T128.hist.length) return; const h = JSON.parse(T128.hist.pop()); T128.borde = h.borde; T128.lotes = h.lotes; guardarBorrador128(); pintar128(); }
const borde128 = () => (T128.borde || []).map(p => [p[0], p[1]]);

/* ---------- Abrir ---------- */
function trazar128(fid) { const f = fid ? fincas.find(x => x.id === fid) : null; if (!f) { T128 = { paso: 0 }; return pantalla128(); } iniciar128(f); }
function iniciar128(f, desdePlano) {
  const b = !desdePlano && leerBorrador128(f.id); if (b) { T128 = b; toast('Seguimos con el trazado sin guardar de ' + f.nombre + '.', 'ok'); return pantalla128(); }
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id); const tiene = f.forma && f.forma.pts && f.forma.pts.length >= 3;
  T128 = { paso: 1, fid: f.id, metodo: tiene ? 'dibujo' : null, borde: tiene ? clonar(f.forma.pts).map(p => [n0(p[0]), n0(p[1]), p[2] == null ? null : n0(p[2])]) : [], ref: f.geoRef && isFinite(f.geoRef.lat) ? f.geoRef : null,
    lotes: [], hist: [], sel: null, zona: 'auto', titulo: n0(f.areaTotal) * 10000 || null, altitud: n0(f.altitud) || null, fuente: tiene ? (f.forma.fuente || 'trazado anterior') : '' };
  const conForma = ls.filter(l => l.forma && l.forma.pts && l.forma.pts.length >= 3);
  if (tiene && conForma.length) T128.lotes = conForma.map(l => ({ poly: l.forma.pts.map(p => [n0(p[0]), n0(p[1])]), lid: l.id, nombre: l.nombre }));
  else if (tiene) T128.lotes = [{ poly: borde128(), lid: ls.length === 1 ? ls[0].id : '', nombre: ls.length === 1 ? ls[0].nombre : 'Lote 1' }];
  if (desdePlano && esTesoro128(f)) cargarTesoro128(f);
  if (tiene && !desdePlano) T128.paso = 2;
  pantalla128(); }
function cargarTesoro128(f) { const lls = TESORO128.borde.map(p => [p[1], p[0], p[2] == null ? null : p[2]]); const ref = ref128(f, lls); T128.ref = ref; hist128();
  T128.borde = lls.map(p => { const q = proyectarLL(p[0], p[1], ref); return [r2_128(q[0]), r2_128(q[1]), p[2]]; });
  const A = proyectarLL(TESORO128.corte[0][1], TESORO128.corte[0][0], ref), B = proyectarLL(TESORO128.corte[1][1], TESORO128.corte[1][0], ref); const P = cortarPoligono121(borde128(), A, B);
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id); const lote = n => ls.find(l => new RegExp('^lote\\s*' + n + '$', 'i').test((l.nombre || '').trim())) || null;
  if (P) { const cy = p => centroidePol(p)[1]; const [alto, bajo] = cy(P[0]) >= cy(P[1]) ? P : [P[1], P[0]]; T128.lotes = [{ poly: alto, lid: (lote(1) || {}).id || '', nombre: (lote(1) || {}).nombre || 'Lote 1', nota: 'parte alta' }, { poly: bajo, lid: (lote(2) || {}).id || '', nombre: (lote(2) || {}).nombre || 'Lote 2', nota: 'parte baja, junto a la vía' }]; }
  T128.titulo = TESORO128.titulo; T128.altitud = n0(f.altitud) || TESORO128.altitud; T128.fuente = TESORO128.fuente; T128.metodo = 'plano'; T128.paso = 2; T128.tesoro = true; guardarBorrador128(); }

/* ---------- Vista: SVG con fondo (foto ubicada o relieve) ---------- */
function vista128(W, H, extra) { const pts = borde128().concat(extra || []); T128.lotes.forEach(o => o.poly.forEach(p => pts.push(p))); if (!pts.length) pts.push([-40, -40], [40, 40]);
  const b = cajaPts(pts); const m = 28; const w = Math.max(20, b.x1 - b.x0), h = Math.max(20, b.y1 - b.y0); const s = Math.min((W - 2 * m) / w, (H - 2 * m) / h); const ox = (W - w * s) / 2, oy = (H - h * s) / 2;
  return { W, H, s, a: p => [ox + (p[0] - b.x0) * s, H - oy - (p[1] - b.y0) * s], m: (x, y) => [b.x0 + (x - ox) / s, b.y0 + (H - oy - y) / s] }; }
function fondo128(V, f) { let h = ''; try { const s = f && f.sat && sat105(f); if (s) { const E = esquinas105(f); const a = V.a(E.a), b = V.a(E.b); h += `<image href="${typeof s === 'string' ? s : s.src || ''}" x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" preserveAspectRatio="none" opacity=".92"/>`; return h; } } catch (e) {}
  const paso = V.s > 6 ? 5 : V.s > 2.5 ? 10 : 25; const p0 = V.m(0, V.H), p1 = V.m(V.W, 0); let g = '';
  for (let x = Math.floor(p0[0] / paso) * paso; x <= p1[0]; x += paso) { const q = V.a([x, 0]); g += `M${q[0].toFixed(1)} 0V${V.H}`; } for (let y = Math.floor(p0[1] / paso) * paso; y <= p1[1]; y += paso) { const q = V.a([0, y]); g += `M0 ${q[1].toFixed(1)}H${V.W}`; }
  return `<rect width="${V.W}" height="${V.H}" class="t128-bg"/><path d="${g}" class="t128-grid"/>`; }
const camino128 = (V, p) => p.length ? 'M' + p.map(q => V.a(q).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z' : '';
const COL128 = ['#6f9a4a', '#4f7d3c', '#8aa954', '#3f6a33', '#9bb563', '#5e8c45'];
function svg128(W, H, modo) { const f = fincas.find(x => x.id === T128.fid); const extra = T128.corte ? T128.corte.slice() : []; const V = vista128(W, H, extra); T128.V = V; const B = borde128();
  let h = `<svg class="t128-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Lindero de la finca">${fondo128(V, f)}`;
  if (modo === 'lotes' || modo === 'terreno') T128.lotes.forEach((o, i) => { h += `<path d="${camino128(V, o.poly)}" fill="${COL128[i % COL128.length]}" fill-opacity="${T128.selLote === i ? .95 : .72}" class="t128-lote" data-lote="${i}"/>`; const c = V.a(centroidePol(o.poly)); h += `<text x="${c[0]}" y="${c[1]}" class="t128-ln">${esc(o.nombre || 'Lote ' + (i + 1))}</text><text x="${c[0]}" y="${c[1] + 15}" class="t128-la">${num(redondear(areaPoligono(o.poly) / 10000, 3))} ha</text>`; });
  else if (B.length >= 3) h += `<path d="${camino128(V, B)}" class="t128-fill"/>`;
  try { h += capaCurvas128(V); } catch (e) {}
  if (B.length) h += B.length >= 3 ? `<path d="${camino128(V, B)}" class="t128-borde"/>` : `<path d="M${B.map(q => V.a(q).join(' ')).join('L')}" class="t128-borde"/>`;
  if (modo === 'borde') { B.forEach((p, i) => { const q = V.a(p), r = V.a(B[(i + 1) % B.length]); if (B.length >= 3) h += `<circle cx="${(q[0] + r[0]) / 2}" cy="${(q[1] + r[1]) / 2}" r="${B.length > 14 && V.W < 520 ? 4.5 : 7}" class="t128-mid" data-mid="${i}"><title>Agregar una esquina aquí</title></circle>`; });
    B.forEach((p, i) => { const q = V.a(p); h += `<circle cx="${q[0]}" cy="${q[1]}" r="${(T128.sel === i ? 2 : 0) + (B.length > 14 && V.W < 520 ? 6.5 : 9)}" class="t128-v ${T128.sel === i ? 'sel' : ''} ${p[2] != null ? 'z' : ''}" data-v="${i}"/>`; }); }
  if (modo === 'lotes' && T128.corte) { const a = V.a(T128.corte[0]), b = V.a(T128.corte[1]); h += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="t128-cut"/>`; [a, b].forEach((q, k) => { h += `<circle cx="${q[0]}" cy="${q[1]}" r="11" class="t128-ch" data-c="${k}"/>`; }); }
  if (T128.gpsPos && T128.ref) { const q = V.a(proyectarLL(T128.gpsPos.lat, T128.gpsPos.lon, T128.ref)); h += `<circle cx="${q[0]}" cy="${q[1]}" r="${Math.max(6, T128.gpsPos.acc * V.s)}" class="t128-acc"/><circle cx="${q[0]}" cy="${q[1]}" r="6" class="t128-yo"/>`; }
  const n = V.a([V.m(V.W - 30, 0)[0], V.m(0, 30)[1]]); h += `<g class="t128-norte" transform="translate(${V.W - 26} 30)"><path d="M0 -14L6 6L0 2L-6 6Z"/><text y="20">N</text></g>`;
  const esc10 = (V.s > 4 ? 10 : V.s > 1.5 ? 25 : 50); h += `<g class="t128-escala" transform="translate(16 ${V.H - 18})"><path d="M0 0H${esc10 * V.s}"/><text x="${esc10 * V.s / 2}" y="-6">${esc10} m</text></g>`;
  return h + '</svg>'; }
function lupa128(W, p) { const V = T128.V; if (!V) return ''; const z = 3, r = 56; const c = V.a(p); const B = borde128();
  return `<svg class="t128-lupa" viewBox="${c[0] - r / z} ${c[1] - r / z} ${2 * r / z} ${2 * r / z}" width="${2 * r}" height="${2 * r}" aria-hidden="true">${fondo128(V, fincas.find(x => x.id === T128.fid))}<path d="${camino128(V, B)}" class="t128-borde" style="stroke-width:.8"/><circle cx="${c[0]}" cy="${c[1]}" r="2.2" class="t128-v sel" style="stroke-width:.6"/><path d="M${c[0] - 8} ${c[1]}H${c[0] + 8}M${c[0]} ${c[1] - 8}V${c[1] + 8}" class="t128-cruz"/></svg>`; }

/* ---------- Pantallas ---------- */
const PASOS128 = ['Fincas', 'Cómo trazar', 'Lindero', 'Lotes', 'Curvas y terreno', 'Listo'];
function pantalla128() { const f = T128 && T128.fid ? fincas.find(x => x.id === T128.fid) : null;
  const barra = T128.paso ? `<ol class="t128-pasos">${PASOS128.slice(1).map((t, i) => `<li class="${i + 1 === T128.paso ? 'on' : i + 1 < T128.paso ? 'ok' : ''}">${t}</li>`).join('')}</ol>` : '';
  openModal(`<div class="t128"><header class="t128-h"><span class="t128-ant">${f ? esc(f.nombre) : 'Finca'}</span><h3>${T128.paso ? ['', 'Cómo quiere trazar', 'El lindero', 'Los lotes', 'Curvas de nivel y terreno', 'Listo'][T128.paso] : 'Trazar la finca'}</h3>${barra}</header><div id="t128-c" class="t128-c"></div><div class="modal-actions t128-acc" id="t128-acc"></div></div>`, true);
  pintar128(); }
function pintar128() { const c = document.getElementById('t128-c'), acc = document.getElementById('t128-acc'); if (!c || !T128) return;
  try { [p0_128, p1_128, p2_128, p3_128, p4_128, p5_128][T128.paso](c, acc); } catch (e) { c.innerHTML = '<div class="empty">No se pudo dibujar este paso: ' + esc(e.message) + '</div>'; dlog('✗ trazar 128: ' + e.message, 'err'); } }
function irPaso128(n) { if (!T128) return; if (n === 3 && borde128().length < 3) { toast('Primero cierre el lindero: hacen falta al menos tres esquinas.', 'err'); return; } if (n === 3 && !T128.lotes.length) T128.lotes = [{ poly: borde128(), lid: '', nombre: 'Lote 1' }];
  T128.paso = n; T128.sel = null; T128.selLote = null; guardarBorrador128(); pantalla128(); }
function miniatura128(f) { if (!f.forma || !f.forma.pts || f.forma.pts.length < 3) return '<div class="t128-mini vacio"><span>Sin trazar</span></div>'; const p = f.forma.pts.map(q => [n0(q[0]), n0(q[1])]); const b = cajaPts(p); const s = 64 / Math.max(1, b.x1 - b.x0, b.y1 - b.y0);
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id && l.forma && l.forma.pts && l.forma.pts.length >= 3); const P = q => ((n0(q[0]) - b.x0) * s + 8).toFixed(1) + ' ' + (72 - (n0(q[1]) - b.y0) * s).toFixed(1);
  return `<svg class="t128-mini" viewBox="0 0 80 80" aria-hidden="true">${ls.map((l, i) => `<path d="M${l.forma.pts.map(P).join('L')}Z" fill="${COL128[i % COL128.length]}"/>`).join('')}<path d="M${p.map(P).join('L')}Z" fill="${ls.length ? 'none' : '#5c8a42'}" stroke="#e0533a" stroke-width="1.6"/></svg>`; }
function p0_128(c, acc) { const fs = fincas.filter(activo);
  c.innerHTML = `<p class="t128-lead">Elija la finca. El lindero, los lotes, el terreno y la maqueta se hacen en el mismo recorrido, y los lotes siempre suman la finca.</p>
    <div class="t128-fincas">${fs.map(f => { const n = lotes.filter(l => activo(l) && l.fincaId === f.id).length; const tr = f.forma && f.forma.pts && f.forma.pts.length >= 3;
      return `<div class="t128-f">${miniatura128(f)}<div><b>${esc(f.nombre)}</b><span>${tr ? num(Math.round(areaPoligono(f.forma.pts.map(q => [n0(q[0]), n0(q[1])])))) + ' m² trazados' : 'Sin lindero'} · ${n} ${n === 1 ? 'lote' : 'lotes'}</span>
        ${esTesoro128(f) ? `<em>Su plano georreferenciado está listo: 22 puntos, 7.524,5 m² medidos contra 7.750 del título.</em>` : ''}<div class="t128-fb">${esTesoro128(f) ? `<button class="btn primary small" onclick="iniciar128(fincas.find(x=>x.id==='${f.id}'),true)">Usar el plano</button>` : ''}<button class="btn ${esTesoro128(f) ? 'ghost' : 'primary'} small" onclick="iniciar128(fincas.find(x=>x.id==='${f.id}'))">${tr ? 'Revisar el trazado' : 'Trazar'}</button></div></div></div>`; }).join('')}</div>
    <div class="t128-nueva"><label class="f">Finca nueva<input id="t128-nf" placeholder="Nombre de la finca"></label><button class="btn ghost" onclick="fincaNueva128()">Trazar una finca nueva</button></div>`;
  acc.innerHTML = '<button class="btn ghost" onclick="closeModal()">Cerrar</button>'; }
function fincaNueva128() { const n = (document.getElementById('t128-nf') || {}).value; if (!n || !n.trim()) { toast('Escriba el nombre de la finca.', 'err'); return; }
  const f = { id: uid('f'), nombre: n.trim(), areaTotal: '', vereda: '', municipio: '', departamento: '', altitud: '', creado: ahoraISO(), nueva128: true }; fincas.push(f); registrarCambio('finca', f.id, f.nombre, 'Creación', 'Desde Trazar la finca'); guardarEstado(); iniciar128(f); }
function p1_128(c, acc) { const f = fincas.find(x => x.id === T128.fid); const tieneSat = !!(f && f.sat);
  c.innerHTML = `<p class="t128-lead">Escoja cómo marcar el lindero. Sirve igual después para un lote, y puede combinar: por ejemplo, empezar con el plano y corregir caminando.</p>
    <div class="t128-met">${METODOS128.map(([k, t, p, d]) => `<button class="t128-m ${T128.metodo === k ? 'on' : ''}" onclick="metodo128('${k}')"><span class="t128-mi">${icono128(k)}</span><b>${t}</b><em>${p}</em><small>${d}</small>${k === 'dron' && tieneSat ? '<small class="t128-ok">Ya hay una foto ubicada</small>' : ''}</button>`).join('')}</div>`;
  acc.innerHTML = `<button class="btn ghost" onclick="T128.paso=0;pantalla128()">Volver</button>${borde128().length >= 3 ? '<button class="btn primary" onclick="irPaso128(2)">Seguir con el lindero</button>' : ''}`; }
function icono128(k) { const P = { dibujo: 'M4 20l4-1 10-10-3-3L5 16l-1 4zM14 6l3 3', gps: 'M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10zM12 11.5a1.5 1.5 0 1 0 0-.01', rtk: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6', plano: 'M4 5h16v14H4zM4 10h16M10 5v14', archivo: 'M7 3h7l5 5v13H7zM14 3v5h5', dron: 'M5 5h4M15 5h4M7 5v3M17 5v3M8 10h8v5H8zM12 15v3' };
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`; }
function metodo128(k) { T128.metodo = k; guardarBorrador128(); if (k === 'dron') { try { mapaSt.fincaId = T128.fid; } catch (e) {} guardarBorrador128(); if (typeof abrirSatelital105 === 'function') { abrirSatelital105(); toast('Ubique la foto por sus esquinas; al guardarla vuelva a Trazar la finca.', ''); } return; }
  irPaso128(2); }

/* ---------- Paso 2: lindero ---------- */
function p2_128(c, acc) { const W = Math.min(760, (c.clientWidth || 720)), H = Math.round(W * 0.68); const B = borde128(); const area = B.length >= 3 ? areaPoligono(B) : 0; const tit = n0(T128.titulo);
  const dif = tit && area ? (area - tit) / tit * 100 : null; const met = T128.metodo || 'dibujo';
  const herr = met === 'gps' || met === 'rtk' ? panelGps128(met) : met === 'plano' ? panelPlano128() : met === 'archivo' ? panelArchivo128() : `<p class="t128-ayuda">${B.length < 3 ? 'Toque el plano en cada esquina, en orden. Con tres o más se cierra solo.' : 'Arrastre una esquina para moverla (aparece una lupa). Toque un punto pequeño de un borde para agregar una esquina ahí.'}</p>`;
  c.innerHTML = `<div class="t128-ed"><div class="t128-lienzo" id="t128-lz">${svg128(W, H, 'borde')}<div id="t128-lupa"></div>${barraCurvas128()}</div>
    <aside class="t128-panel"><div class="t128-area"><span>Área trazada</span><b>${area ? num(Math.round(area)) + ' m²' : '—'}</b><small>${area ? num(redondear(area / 10000, 4)) + ' ha' : ''}${dif != null ? ` · ${dif >= 0 ? '+' : '−'}${redondear(Math.abs(dif), 1).toFixed(1).replace('.', ',')} % contra el título (${num(tit)} m²)` : ''}</small></div>
      ${T128.fuente ? `<p class="t128-src">${esc(T128.fuente)}</p>` : ''}
      <div class="t128-herr">${herr}</div>
      <div class="t128-bt"><button class="btn ghost small" onclick="deshacer128()" ${T128.hist && T128.hist.length ? '' : 'disabled'}>Deshacer</button>${T128.sel != null ? `<button class="btn ghost small" onclick="quitarV128(${T128.sel})">Quitar esta esquina</button>${navigator.geolocation ? `<button class="btn ghost small" onclick="gpsAqui128(${T128.sel})">Usar el GPS aquí</button>` : ''}` : ''}<button class="btn ghost small" onclick="metodoOtra128()">Cambiar el método</button>${B.length ? '<button class="btn danger-ghost small" onclick="limpiar128()">Empezar de nuevo</button>' : ''}</div>
      <label class="f t128-tit">Área del título (m²)<input type="number" min="0" step="1" value="${tit || ''}" onchange="T128.titulo=Number(this.value)||null;guardarBorrador128();pintar128()"></label></aside></div>`;
  acc.innerHTML = `<button class="btn ghost" onclick="irPaso128(1)">Volver</button><button class="btn primary" onclick="irPaso128(3)" ${B.length >= 3 ? '' : 'disabled'}>Seguir con los lotes</button>`;
  enlazar128('borde'); }
function metodoOtra128() { T128.paso = 1; pantalla128(); }
function limpiar128() { hist128(); T128.borde = []; T128.lotes = []; T128.sel = null; T128.fuente = ''; guardarBorrador128(); pintar128(); }
function quitarV128(i) { if (borde128().length <= 3) { toast('Un lindero necesita al menos tres esquinas.', 'err'); return; } hist128(); T128.borde.splice(i, 1); T128.sel = null; T128.lotes = []; guardarBorrador128(); pintar128(); }
function enlazar128(modo) { const lz = document.getElementById('t128-lz'); const svg = lz && lz.querySelector('svg'); if (!svg) return;
  const pos = e => { const r = svg.getBoundingClientRect(); const k = (T128.V.W / (r.width || T128.V.W)); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const cerca = (p, lista, rad) => { let mj = -1, md = rad; lista.forEach((q, i) => { const s = T128.V.a(q); const d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < md) { md = d; mj = i; } }); return mj; };
  svg.addEventListener('pointerdown', e => { const p = pos(e);
    if (modo === 'borde') { const B = borde128(); const i = cerca(p, B, 22); if (i >= 0) { hist128(); T128.arr = { t: 'v', i }; T128.sel = i; } else if (B.length >= 3) { const mids = B.map((q, k) => { const r = B[(k + 1) % B.length]; return [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; }); const k = cerca(p, mids, 16);
        if (k >= 0) { hist128(); T128.borde.splice(k + 1, 0, [r2_128(mids[k][0]), r2_128(mids[k][1]), null]); T128.lotes = []; T128.arr = { t: 'v', i: k + 1 }; T128.sel = k + 1; } else { T128.sel = null; pintar128(); return; } }
      else { hist128(); const w = T128.V.m(p[0], p[1]); T128.borde.push([r2_128(w[0]), r2_128(w[1]), null]); T128.sel = T128.borde.length - 1; guardarBorrador128(); pintar128(); return; } }
    else if (modo === 'lotes') { if (T128.corte) { const k = cerca(p, T128.corte, 26); if (k >= 0) { T128.arr = { t: 'c', i: k }; } } if (!T128.arr) { const w = T128.V.m(p[0], p[1]); const i = T128.lotes.findIndex(o => dentroPol(w[0], w[1], o.poly)); T128.selLote = i >= 0 ? i : null; pintar128(); return; } }
    try { svg.setPointerCapture(e.pointerId); } catch (x) {} });
  svg.addEventListener('pointermove', e => { if (!T128.arr) return; const p = pos(e); const w = T128.V.m(p[0], p[1]);
    if (T128.arr.t === 'v') { const v = T128.borde[T128.arr.i]; v[0] = r2_128(w[0]); v[1] = r2_128(w[1]); T128.lotes = []; mover128(); const lu = document.getElementById('t128-lupa'); if (lu) { lu.innerHTML = lupa128(0, [v[0], v[1]]); lu.className = 'on' + (p[0] < T128.V.W / 2 ? ' der' : ''); } }
    else if (T128.arr.t === 'c') { T128.corte[T128.arr.i] = w; mover128(); } });
  const fin = () => { if (!T128 || !T128.arr) return; T128.arr = null; const lu = document.getElementById('t128-lupa'); if (lu) { lu.innerHTML = ''; lu.className = ''; } guardarBorrador128(); pintar128(); };
  svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin); }
function mover128() { const lz = document.getElementById('t128-lz'); if (!lz || !T128.V) return; const old = lz.querySelector('svg'); const tmp = document.createElement('div'); tmp.innerHTML = svg128(T128.V.W, T128.V.H, T128.paso === 3 ? 'lotes' : 'borde'); const nu = tmp.firstChild;
  old.innerHTML = nu.innerHTML; }

/* ---------- GPS del celular, externo o RTK ---------- */
function panelGps128(met) { const g = T128.gps || {}; const pos = T128.gpsPos; const B = borde128(); const ult = B[B.length - 1], pri = B[0];
  let dist = ''; if (pos && T128.ref && B.length) { const yo = proyectarLL(pos.lat, pos.lon, T128.ref); const a = ult; const d = Math.hypot(yo[0] - a[0], yo[1] - a[1]); const rb = (Math.atan2(yo[0] - a[0], yo[1] - a[1]) * 180 / Math.PI + 360) % 360; const dc = B.length >= 3 ? Math.hypot(yo[0] - pri[0], yo[1] - pri[1]) : null;
    dist = `<p class="t128-ayuda">A ${num(redondear(d, 1))} m de la última esquina, rumbo ${Math.round(rb)}°${dc != null ? ` · a ${num(redondear(dc, 1))} m de cerrar` : ''}.</p>`; }
  const est = !navigator.geolocation ? '<p class="t128-warn">Este navegador no da la ubicación. Use otro método o abra la app en el celular.</p>' : !pos ? '<p class="t128-ayuda">Toque «Activar el GPS» y espere a que la precisión baje.</p>' : `<div class="t128-gps ${pos.acc <= (met === 'rtk' ? 0.5 : 5) ? 'bien' : pos.acc <= 10 ? 'medio' : 'mal'}"><b>±${num(redondear(pos.acc, pos.acc < 1 ? 2 : 1))} m</b><span>${pos.acc <= 0.05 ? 'precisión RTK fija' : pos.acc <= 0.5 ? 'precisión RTK flotante o mejor' : pos.acc <= 5 ? 'buena para el lindero' : 'espere: más de ±5 m'}</span></div>`;
  return `${met === 'rtk' ? '<p class="t128-ayuda">Conecte el receptor en su app (en Android, active su ubicación simulada; en iPhone, use un receptor hecho para iPhone). La precisión que muestra aquí es la que entrega el receptor. Si no conecta, exporte el levantamiento desde su app e impórtelo como archivo.</p>' : ''}
    ${est}${dist}
    <div class="t128-bt">${!g.on ? '<button class="btn primary small" onclick="gpsOn128()">Activar el GPS</button>' : `<button class="btn primary small" onclick="marcar128()" ${g.midiendo ? 'disabled' : ''}>${g.midiendo ? 'Promediando… ' + g.midiendo + ' s' : 'Marcar esta esquina'}</button><button class="btn ghost small" onclick="recorrido128()">${g.rec ? 'Parar el recorrido' : 'Caminar el borde'}</button><button class="btn ghost small" onclick="gpsOff128()">Apagar el GPS</button>`}</div>`; }
function gpsOn128() { if (!navigator.geolocation) return; T128.gps = T128.gps || {}; T128.gps.on = true; T128.gps.lect = [];
  T128.gps.w = navigator.geolocation.watchPosition(p => { T128.gpsPos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, alt: p.coords.altitude }; if (!T128.ref) T128.ref = { lat: redondear(p.coords.latitude, 6), lon: redondear(p.coords.longitude, 6) };
    if (T128.gps.midiendo != null) T128.gps.lect.push(T128.gpsPos); if (T128.gps.rec) puntoRecorrido128(); pintar128(); }, e => { toast('No se pudo leer el GPS: ' + e.message, 'err'); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }); pintar128(); }
function gpsOff128() { if (T128.gps && T128.gps.w != null) try { navigator.geolocation.clearWatch(T128.gps.w); } catch (e) {} T128.gps = { on: false }; T128.gpsPos = null; pintar128(); }
function marcar128() { const g = T128.gps; if (!g || !g.on) return; g.lect = []; g.midiendo = 30; const tick = setInterval(() => { if (!T128 || !T128.gps) { clearInterval(tick); return; } g.midiendo--; if (g.midiendo <= 0) { clearInterval(tick); g.midiendo = null; fijar128(g.lect); } pintar128(); }, 1000); }
function fijar128(L) { const buenas = L.filter(x => x.acc <= 10); const U = buenas.length ? buenas : L; if (!U.length) { toast('No llegaron lecturas del GPS.', 'err'); return; }
  const w = U.map(x => 1 / Math.max(0.01, x.acc * x.acc)); const sw = w.reduce((a, b) => a + b, 0); const lat = U.reduce((s, x, i) => s + x.lat * w[i], 0) / sw, lon = U.reduce((s, x, i) => s + x.lon * w[i], 0) / sw; const acc = Math.min(...U.map(x => x.acc));
  const alts = U.map(x => x.alt).filter(v => v != null && isFinite(v)); const q = proyectarLL(lat, lon, T128.ref); hist128(); T128.borde.push([r2_128(q[0]), r2_128(q[1]), alts.length ? redondear(alts.reduce((a, b) => a + b, 0) / alts.length, 1) : null]); T128.lotes = [];
  T128.fuente = T128.metodo === 'rtk' ? 'GPS externo o RTK' : 'GPS del celular'; guardarBorrador128(); if (acc > 5) toast('Esquina marcada con ±' + num(redondear(acc, 1)) + ' m: más de 5 m de error.', 'err'); else toast('Esquina ' + T128.borde.length + ' marcada (±' + num(redondear(acc, 1)) + ' m).', 'ok'); }
function recorrido128() { T128.gps.rec = !T128.gps.rec; if (T128.gps.rec) hist128(); pintar128(); }
function puntoRecorrido128() { const p = T128.gpsPos; if (!p || p.acc > 10 || !T128.ref) return; const q = proyectarLL(p.lat, p.lon, T128.ref); const u = T128.borde[T128.borde.length - 1]; if (u && Math.hypot(q[0] - u[0], q[1] - u[1]) < 3) return; T128.borde.push([r2_128(q[0]), r2_128(q[1]), p.alt != null && isFinite(p.alt) ? redondear(p.alt, 1) : null]); T128.lotes = []; guardarBorrador128(); }
function gpsAqui128(i) { if (!navigator.geolocation) return; toast('Leyendo el GPS…', ''); navigator.geolocation.getCurrentPosition(p => { if (!T128.ref) T128.ref = { lat: p.coords.latitude, lon: p.coords.longitude }; const q = proyectarLL(p.coords.latitude, p.coords.longitude, T128.ref); hist128(); T128.borde[i] = [r2_128(q[0]), r2_128(q[1]), p.coords.altitude != null ? redondear(p.coords.altitude, 1) : T128.borde[i][2]]; T128.lotes = []; guardarBorrador128(); pintar128(); toast('Esquina movida a su posición (±' + num(redondear(p.coords.accuracy, 1)) + ' m).', 'ok'); }, e => toast('No se pudo leer el GPS: ' + e.message, 'err'), { enableHighAccuracy: true, timeout: 20000 }); }

/* ---------- Plano o coordenadas, y archivo ---------- */
function panelPlano128() { return `<label class="f">Sistema<select id="t128-z" onchange="T128.zona=this.value;guardarBorrador128()">${ZONAS128.map(([k, t]) => `<option value="${k}" ${T128.zona === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label class="f">Coordenadas del plano, una esquina por línea<textarea id="t128-co" rows="6" placeholder="1 1.103.250,12 1.241.880,40 1973&#10;2 …&#10;o 6.3176509, -73.1033242"></textarea></label><button class="btn primary small" onclick="usarCoords128()">Usar estas coordenadas</button>
  <p class="t128-ayuda">Revise cada esquina en el dibujo antes de seguir. Si el plano trae la altitud en una columna, se toma.</p>`; }
function usarCoords128() { const t = (document.getElementById('t128-co') || {}).value; const R = leerCoords128(t, T128.zona); if (R.pts.length < 3) { toast('Hacen falta al menos tres esquinas legibles.', 'err'); return; } const f = fincas.find(x => x.id === T128.fid);
  const ref = T128.ref || ref128(f, R.pts); T128.ref = ref; hist128(); T128.borde = R.pts.map(p => { const q = proyectarLL(p[0], p[1], ref); return [r2_128(q[0]), r2_128(q[1]), p[2] == null ? null : n0(p[2])]; }); T128.lotes = [];
  T128.fuente = 'Plano, ' + (ZONAS128.find(z => z[0] === R.sis) || [0, R.sis === 'grados' ? 'grados' : ''])[1] + ', ' + R.pts.length + ' esquinas'; guardarBorrador128(); pintar128(); toast(R.pts.length + ' esquinas leídas.', 'ok'); }
function panelArchivo128() { return `<label class="f">Archivo<input type="file" accept=".kml,.geojson,.json,.gpx,.csv,.txt" onchange="leerArchivo128(this.files[0])"></label><div id="t128-ar"></div><p class="t128-ayuda">KML de Google Earth, GeoJSON, GPX de un GPS o CSV con latitud y longitud. KMZ, Shapefile y DXF todavía no: expórtelos a KML.</p>`; }
function leerArchivo128(file) { if (!file) return; const rd = new FileReader(); rd.onload = () => { const txt = String(rd.result); let pols = [];
  try { if (/\.(csv|txt)$/i.test(file.name)) { const R = leerCoords128(txt, T128.zona); if (R.pts.length >= 3) pols = [{ nombre: file.name, ll: R.pts }]; } else pols = leerGeoArchivo(txt, file.name).filter(x => x.tipo === 'poligono' || (x.ll && x.ll.length >= 3)); } catch (e) { toast('No se pudo leer el archivo: ' + e.message, 'err'); return; }
  T128.archivo = pols.map(p => ({ nombre: p.nombre || 'Polígono', ll: p.ll })); const h = document.getElementById('t128-ar'); if (!h) return;
  h.innerHTML = pols.length ? pols.map((p, i) => `<button class="t128-pol" onclick="usarPol128(${i})"><b>${esc(p.nombre || 'Polígono ' + (i + 1))}</b><span>${p.ll.length} puntos</span></button>`).join('') : '<p class="t128-warn">El archivo no trae polígonos.</p>'; }; rd.readAsText(file); }
function usarPol128(i) { const P = (T128.archivo || [])[i]; if (!P) return; const f = fincas.find(x => x.id === T128.fid); const ref = T128.ref || ref128(f, P.ll); T128.ref = ref; hist128();
  T128.borde = P.ll.map(p => { const q = proyectarLL(p[0], p[1], ref); return [r2_128(q[0]), r2_128(q[1]), p[2] == null || !isFinite(p[2]) ? null : n0(p[2])]; }); if (T128.borde.length > 3) { const a = T128.borde[0], b = T128.borde[T128.borde.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05) T128.borde.pop(); }
  T128.lotes = []; T128.fuente = 'Archivo: ' + P.nombre; guardarBorrador128(); pintar128(); }

/* ---------- Paso 3: lotes que siempre suman la finca ---------- */
function p3_128(c, acc) { const W = Math.min(760, (c.clientWidth || 720)), H = Math.round(W * 0.68); const F = areaPoligono(borde128()); const S = T128.lotes.reduce((s, o) => s + areaPoligono(o.poly), 0);
  const ls = lotes.filter(l => activo(l) && l.fincaId === T128.fid); const usados = new Set(T128.lotes.map(o => o.lid).filter(Boolean)); const sinParte = ls.filter(l => !usados.has(l.id));
  c.innerHTML = `<div class="t128-ed"><div class="t128-lienzo" id="t128-lz">${svg128(W, H, 'lotes')}${barraCurvas128()}</div>
    <aside class="t128-panel"><div class="t128-area"><span>Los lotes suman</span><b>${num(Math.round(S))} m²</b><small>${Math.abs(S - F) < 1 ? 'igual a la finca' : 'la finca tiene ' + num(Math.round(F)) + ' m²'}</small></div>
      ${T128.corte ? `<p class="t128-ayuda">Arrastre los dos puntos dorados: la línea parte ${T128.selLote != null ? 'el lote elegido' : 'el lote que cruza'} de borde a borde.</p><div class="t128-bt"><button class="btn primary small" onclick="aplicarCorte128()">Partir aquí</button><button class="btn ghost small" onclick="T128.corte=null;pintar128()">Cancelar</button></div>`
        : `<div class="t128-bt"><button class="btn primary small" onclick="nuevoCorte128()">Partir con una línea</button><label class="t128-iguales">En <select id="t128-n">${[2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join('')}</select> partes iguales <button class="btn ghost small" onclick="iguales128()">Partir</button></label><button class="btn ghost small" onclick="unir128()">Volver a un solo lote</button><button class="btn ghost small" onclick="deshacer128()" ${T128.hist && T128.hist.length ? '' : 'disabled'}>Deshacer</button></div>`}
      <div class="t128-lista">${T128.lotes.map((o, i) => `<div class="t128-li ${T128.selLote === i ? 'sel' : ''}"><i style="background:${COL128[i % COL128.length]}"></i><select onchange="asignar128(${i}, this.value)" aria-label="Lote de la parte ${i + 1}"><option value="">Lote nuevo</option>${ls.map(l => `<option value="${l.id}" ${o.lid === l.id ? 'selected' : ''} ${usados.has(l.id) && o.lid !== l.id ? 'disabled' : ''}>${esc(l.nombre)}</option>`).join('')}</select>${o.lid ? '' : `<input value="${esc(o.nombre || '')}" placeholder="Nombre" onchange="T128.lotes[${i}].nombre=this.value;guardarBorrador128()">`}<span>${num(redondear(areaPoligono(o.poly) / 10000, 3))} ha${o.nota ? ' · ' + esc(o.nota) : ''}</span></div>`).join('')}</div>
      ${sinParte.length ? `<p class="t128-warn">${sinParte.map(l => esc(l.nombre)).join(', ')} ${sinParte.length === 1 ? 'queda' : 'quedan'} sin parte en el mapa. Sus registros no cambian.</p>` : ''}</aside></div>`;
  acc.innerHTML = `<button class="btn ghost" onclick="irPaso128(2)">Volver al lindero</button><button class="btn primary" onclick="guardar128()">Guardar y ver el terreno</button>`;
  enlazar128('lotes'); }
function asignar128(i, lid) { const o = T128.lotes[i]; o.lid = lid; const l = lotes.find(x => x.id === lid); if (l) o.nombre = l.nombre; guardarBorrador128(); pintar128(); }
function nuevoCorte128() { const i = T128.selLote != null ? T128.selLote : T128.lotes.map((o, k) => [k, areaPoligono(o.poly)]).sort((a, b) => b[1] - a[1])[0][0]; T128.selLote = i; const p = T128.lotes[i].poly; const c = centroidePol(p); const b = cajaPts(p); const w = (b.x1 - b.x0) * 0.6;
  T128.corte = [[c[0] - w, c[1]], [c[0] + w, c[1]]]; pintar128(); }
function aplicarCorte128() { const i = T128.selLote != null ? T128.selLote : T128.lotes.findIndex(o => cortarPoligono121(o.poly, T128.corte[0], T128.corte[1])); if (i < 0) { toast('La línea tiene que cruzar un lote de lado a lado.', 'err'); return; }
  const r = cortarPoligono121(T128.lotes[i].poly, T128.corte[0], T128.corte[1]); if (!r) { toast('La línea tiene que cruzar el lote de lado a lado.', 'err'); return; } hist128(); const o = T128.lotes[i];
  const cy = p => centroidePol(p)[1]; const [a, b] = cy(r[0]) >= cy(r[1]) ? r : [r[1], r[0]]; T128.lotes.splice(i, 1, Object.assign({}, o, { poly: a, nota: '' }), { poly: b, lid: '', nombre: 'Lote ' + (T128.lotes.length + 1) }); T128.corte = null; T128.selLote = null; guardarBorrador128(); pintar128(); }
/* Partes iguales: franjas perpendiculares a la caída del terreno (si se conoce) o de norte a sur, cortadas por bisección para que cada una tenga el mismo área */
function iguales128() { const n = Number((document.getElementById('t128-n') || {}).value) || 2; const i = T128.selLote != null ? T128.selLote : 0; let resto = T128.lotes[i].poly; const tot = areaPoligono(resto); let dir = [0, 1];
  try { const f = fincas.find(x => x.id === T128.fid); if (f && f.forma) { const R = terreno123(T128.fid, borde128()); if (R && isFinite(R.az)) dir = [Math.sin(R.az * Math.PI / 180), Math.cos(R.az * Math.PI / 180)]; } } catch (e) {}
  const perp = [-dir[1], dir[0]]; const proy = p => p[0] * dir[0] + p[1] * dir[1]; const partes = []; hist128();
  for (let k = 0; k < n - 1; k++) { const meta = tot / n; const vs = resto.map(proy); let lo = Math.min(...vs), hi = Math.max(...vs); let mejor = null;
    for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; const A = [dir[0] * m - perp[0] * 1e4, dir[1] * m - perp[1] * 1e4], B = [dir[0] * m + perp[0] * 1e4, dir[1] * m + perp[1] * 1e4]; const r = cortarPoligono121(resto, A, B); if (!r) break;
      const [alto, bajo] = proy(centroidePol(r[0])) >= proy(centroidePol(r[1])) ? r : [r[1], r[0]]; mejor = [alto, bajo]; if (areaPoligono(alto) > meta) lo = m; else hi = m; }
    if (!mejor) break; partes.push(mejor[0]); resto = mejor[1]; }
  partes.push(resto); const o = T128.lotes[i]; T128.lotes.splice(i, 1, ...partes.map((p, k) => k === 0 ? Object.assign({}, o, { poly: p, nota: '' }) : { poly: p, lid: '', nombre: 'Lote ' + (T128.lotes.length + k) })); T128.selLote = null; guardarBorrador128(); pintar128(); }
function unir128() { hist128(); const o = T128.lotes[0] || {}; T128.lotes = [{ poly: borde128(), lid: o.lid || '', nombre: o.nombre || 'Lote 1' }]; guardarBorrador128(); pintar128(); }

/* ---------- Guardar: la finca y cada lote con su forma; los lotes nuevos se crean solos ---------- */
function guardar128() { const f = fincas.find(x => x.id === T128.fid); if (!f) return; const B = T128.borde; if (B.length < 3) return; const msg = typeof poligonoValido === 'function' ? poligonoValido(borde128()) : ''; if (msg) { toast(msg, 'err'); return; }
  const antes = f.forma && f.forma.pts ? areaPoligono(f.forma.pts.map(p => [n0(p[0]), n0(p[1])])) : 0; if (T128.ref) f.geoRef = { lat: redondear(T128.ref.lat, 6), lon: redondear(T128.ref.lon, 6) };
  f.forma = { pts: B.map(p => [r2_128(p[0]), r2_128(p[1]), p[2] == null ? null : n0(p[2])]), fuente: T128.fuente || 'Trazar la finca', metodo: T128.metodo || 'dibujo', actualizada: hoyLocal() };
  if (T128.titulo && !n0(f.areaTotal)) f.areaTotal = String(redondear(T128.titulo / 10000, 4)); if (T128.altitud) f.altitud = String(T128.altitud);
  registrarCambio('finca', f.id, f.nombre, 'Lindero', (antes ? num(Math.round(antes)) + ' m² → ' : '') + num(Math.round(areaPoligono(borde128()))) + ' m² · ' + (T128.fuente || 'trazado'));
  T128.lotes.forEach((o, i) => { let l = o.lid ? lotes.find(x => x.id === o.lid) : null; if (!l) { l = { id: uid('l'), fincaId: f.id, nombre: (o.nombre || 'Lote ' + (i + 1)).trim(), variedadId: '', hectareas: '', fechaSiembra: '', densidad: '', cedulaCatastral: '', altitud: '', nuevo128: true, creado: ahoraISO() }; lotes.push(l); registrarCambio('lote', l.id, l.nombre, 'Creación', 'Desde Trazar la finca'); o.lid = l.id; }
    const ha = String(redondear(areaPoligono(o.poly) / 10000, 4)); const prev = l.hectareas; l.forma = { pts: o.poly.map(p => [r2_128(p[0]), r2_128(p[1]), null]), fuente: 'Trazar la finca', actualizada: hoyLocal() }; l.hectareas = ha;
    registrarCambio('lote', l.id, l.nombre, 'Forma del lote', (prev || '—') + ' ha → ' + ha + ' ha'); });
  if (T128.tesoro && esTesoro128(f)) { try { ponerEntorno128(f.id); } catch (e) {} }
  try { geoLimpiarCache(); } catch (e) {} guardarEstado(); borrarBorrador128(); T128.paso = 4; T128.guardado = true; pantalla128(); try { renderTodo(); } catch (e) {} toast('Trazado guardado: ' + f.nombre + ' y ' + T128.lotes.length + (T128.lotes.length === 1 ? ' lote' : ' lotes') + '.', 'ok'); }

/* ---------- Paso 4: terreno ---------- */
function p4_128(c, acc) { const f = fincas.find(x => x.id === T128.fid); let R = null; try { R = terreno123(f.id, borde128()); } catch (e) {} const W = Math.min(760, (c.clientWidth || 720)), H = Math.min(380, Math.round(W * 0.6));
  const filas = T128.lotes.map(o => { let r = null; try { r = terreno123(f.id, o.poly); } catch (e) {} return { o, r }; }); const I = infoCurvas128(); const cfg = cfgT128();
  const fx = r => r ? `${num(Math.round(r.zmin))}–${num(Math.round(r.zmax))} m · ${num(Math.round(r.pend))} % · baja al ${esc(r.rumbo || '')}` : 'sin altitudes';
  const nC = I ? I.dentro.length : 0; const rango = I && nC ? `${num(Math.min(...I.zs))} a ${num(Math.max(...I.zs))} m` : '—';
  c.innerHTML = `<div class="t128-ter"><div class="t128-lienzo" id="t128-lz">${svg128(W, H, 'terreno')}${barraCurvas128()}</div>
    <div class="t128-tk">${[['Curvas dentro del lindero', cfg.on ? nC + ' · ' + rango : 'apagadas'], ['Intervalo', 'cada ' + String(cfg.paso).replace('.', ',') + ' m · maestras cada ' + mayor128(cfg.paso) + ' m'], ['Pendiente media', R ? num(Math.round(R.pend)) + ' % · ' + num(Math.round(R.grados)) + '°' : '—'], ['Baja hacia el', R ? esc(R.rumbo || '—') + ' (' + Math.round(R.az) + '°)' : '—']].map(([t, v]) => `<div><span>${t}</span><b>${v}</b></div>`).join('')}</div>
    ${I && I.T.sintetico ? '<p class="t128-warn">Todavía no hay altitudes medidas: las curvas salen de un relieve estimado. Con el plano, el GPS o una cota en una esquina quedan reales.</p>' : R ? `<p class="t128-src">Relieve: ${esc(R.fuente || '')}</p>` : ''}
    ${T128.verCotas ? cotas128() : ''}
    <div class="t128-lista">${filas.map(({ o, r }, i) => `<div class="t128-li"><i style="background:${COL128[i % COL128.length]}"></i><b>${esc(o.nombre)}</b><span>${fx(r)}</span></div>`).join('')}</div>
    <label class="f t128-alt">Altitud de la finca (m, dato suyo)<input type="number" min="0" step="1" value="${n0(f.altitud) || ''}" onchange="altitud128(this.value)"></label></div>`;
  acc.innerHTML = `<button class="btn ghost" onclick="irPaso128(3)">Volver a los lotes</button><button class="btn ghost" onclick="T128.verCotas=!T128.verCotas;pintar128()">${T128.verCotas ? 'Cerrar las cotas' : 'Cambiar el intervalo o corregir una cota'}</button><button class="btn primary" onclick="irPaso128(5)">Se ve bien</button>`; }
function altitud128(v) { const f = fincas.find(x => x.id === T128.fid); if (!f) return; const n = n0(v); f.altitud = n ? String(n) : ''; registrarCambio('finca', f.id, f.nombre, 'Edición', 'Altitud de la finca ' + (n ? num(n) + ' m' : 'sin dato')); guardarEstado(); toast('Altitud guardada.', 'ok'); }

/* ---------- Paso 5: listo ---------- */
function p5_128(c, acc) { const f = fincas.find(x => x.id === T128.fid); const A = areaPoligono(borde128()); const e = f.entorno128; const K = controlTesoro128(f);
  const ent = e ? `<div class="t128-ent"><b>Entorno de Google Earth</b><span>${e.vias.length} vías, ${e.casas.length} casas, ${e.sombrio.filter(t => t.tipo === 'guamo').length} guamos y ${e.sombrio.filter(t => t.tipo === 'platano').length} plátanos de sombrío, y la cuchilla al norte. Posición aproximada, de ±10 a 20 m.</span>${K ? `<span>Punto de control de Google Earth: suelo ${num(redondear(K.ge, 1))} m; la maqueta da ${num(redondear(K.app, 1))} m (${K.d >= 0 ? '+' : '−'}${num(redondear(Math.abs(K.d), 1))} m).</span>` : ''}</div>`
    : esTesoro128(f) ? `<div class="t128-ent"><b>Entorno de Google Earth</b><span>Vías, casas vecinas, sombrío del lote y la cuchilla al norte, tomados de sus 13 vistas.</span><button class="btn ghost small" onclick="if(ponerEntorno128(T128.fid))pintar128()">Agregar el entorno</button></div>` : '';
  c.innerHTML = `<div class="t128-fin"><div class="t128-lienzo">${svg128(Math.min(760, c.clientWidth || 720), 300, 'lotes')}${barraCurvas128()}</div><div class="t128-res"><b>${esc(f.nombre)}</b><span>${num(Math.round(A))} m² · ${T128.lotes.length} ${T128.lotes.length === 1 ? 'lote' : 'lotes'} · ${esc(T128.fuente || '')}</span>
    <p>La maqueta 3D sintética toma este lindero y estos lotes: relieve, cafetal a curva de nivel, sombrío y vía. Si cambia algo, vuelva a Trazar la finca y la maqueta se rehace.</p>${ent}</div></div>`;
  acc.innerHTML = `<button class="btn ghost" onclick="T128=null;closeModal()">Cerrar</button><button class="btn primary" onclick="const id=T128.fid;T128=null;closeModal();abrir3D121(id)">Ver la maqueta 3D</button>`; }

/* ---------- Entradas: lámina de Finca y mapa ---------- */
(function () { const _l = laminaHTML121; laminaHTML121 = function () { const h = _l.apply(this, arguments); try { if (!h) return h; const f = fincaLamina121(); if (!f) return h; return h.replace(/(<div class="f121[^"]*"[^>]*>)/, `$1<button class="btn primary small t128-entrar" onclick="trazar128('${f.id}')">Trazar la finca</button>`); } catch (e) { return h; } }; })();
(function () { const _r = renderMapa; renderMapa = function () { const r = _r.apply(this, arguments); try { const f = fincaMapa(); const box = mapaSt.modo !== 'lote' && document.querySelector('#view-mapa .mp-btns'); if (f && box && !box.querySelector('.t128-mb')) box.insertAdjacentHTML('afterbegin', `<button class="btn primary small t128-mb" onclick="trazar128('${f.id}')">Trazar la finca</button>`); } catch (e) {} return r; }; })();
