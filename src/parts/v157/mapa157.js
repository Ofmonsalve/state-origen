/* ================= v157 · Santander y el entorno de la finca al nivel del mapa de Neblina =================
   Se monta sobre el mapa 3D en cuatro escalas de la v156 (mapa156.js) y cambia cómo se ven Santander y el entorno:
   - El paisaje ya no es una imagen pintada en el teléfono: lo dibuja la tarjeta de video (motor156.js, PROC157) con los colores
     de Neblina (verde vivo en las laderas, crestas claras, cañadas hondas, páramo oliva) y, de cerca, parcelas con cercas vivas,
     cafetal en surcos con sombrío, potrero, caña, rastrojo, tierra arada, bosque, roca, ríos sacados del propio relieve y pueblos.
   - En el entorno se siembran árboles 3D justo donde el paisaje pinta bosque, cercas vivas, ribera o sombrío (mismo cálculo).
   - El límite de Santander es el del mapa de departamentos de Neblina (neblina3d/neblina-geo.json), simplificado, ya no uno a mano.
   - El relieve sigue siendo el real (SRTM de la NASA, Terrain Tiles de AWS Open Data, gratis y sin clave). */
const MP157 = { geo: null };
async function mp157Geo() {
  if (MP157.geo) return MP157.geo;
  try { const g = await (await fetch(new URL('neblina3d/neblina-geo.json', document.baseURI).href)).json();
    const anillo = d => { const c = d.geometry.type === 'Polygon' ? [d.geometry.coordinates] : d.geometry.coordinates; return c.map(p => p[0]).sort((a, b) => b.length - a.length)[0]; };
    MP157.geo = { deps: g.deps.map(d => ({ n: d.properties.n, pts: anillo(d) })) };
  } catch (e) { MP157.geo = { deps: [] }; }
  return MP157.geo;
}
function mp157Dep(nombre) { const g = MP157.geo; if (!g) return null; const d = g.deps.find(x => sin156(x.n) === sin156(nombre)); return d ? d.pts : null; }
function mp157Lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// la ubicación de la finca sale de su lindero medido (plano o GPS) cuando lo tiene; si no, de las coordenadas guardadas
const _ll156 = mp156LL;
mp156LL = function (f) {
  try { const ref = nb113RefFinca(f), pts = f && f.forma && f.forma.pts; if (ref && pts && pts.length >= 3) { let x = 0, y = 0; pts.forEach(p => { x += n0(p[0]); y += n0(p[1]); }); const [la, lo] = desproyectar(x / pts.length, y / pts.length, ref); if (isFinite(la) && isFinite(lo)) return { lat: la, lon: lo }; } } catch (e) {}
  return _ll156.apply(this, arguments);
};
const _datos156 = mp156Datos;
mp156Datos = async function (mod, k, gen) {
  if (!mod.mascara157) return _datos156.apply(this, arguments);
  await mp157Geo(); const sant = mp157Dep('Santander');
  if (sant && sant.length > 20 && !MP157.cambiado) { SANT156.length = 0; sant.forEach(p => SANT156.push(p)); MP157.cambiado = true; }
  if (k === 'colombia') { const R = await _datos156.apply(this, arguments); if (R && R.fuente) R.fuente = R.fuente.replace('contorno de Santander aproximado', 'límite de Santander simplificado'); return R; }
  const f = MP156.f || mp156Finca(), ll = mp156LL(f), movil = mp156Movil(), clave = 'v157:' + k + ':' + (f && f.id) + ':' + JSON.stringify(ll) + ':' + (movil ? 'm' : 'd');
  if (MP156.cache[clave]) return MP156.cache[clave];
  const N = await mod.nacional156((g, t) => mp156Prog(18 + g / t * 26, 'Colores de Neblina · ' + num(redondear(g / 1048576, 1)) + ' MB'));
  if (gen !== MP156.gen) return null; await mp156Esp(20);
  const pin = f ? mp156Pin(f) : null, santa = mp156EsSantander(f), seed = (typeof hashTxt === 'function' ? hashTxt((f && f.id) || 'f') : 7) % 997 + 5;
  const caja = B => { const lat0 = (B[1] + B[3]) / 2; return [(B[2] - B[0]) * 111.32 * Math.cos(lat0 * Math.PI / 180), (B[3] - B[1]) * 110.57]; };
  if (k === 'region') {
    const B = santa ? [-74.75, 5.5, -72.25, 8.35] : ll ? [ll.lon - 1.3, ll.lat - 1.35, ll.lon + 1.3, ll.lat + 1.35] : [-74.75, 5.5, -72.25, 8.35];
    const [wkm, hkm] = caja(B), w = movil ? 384 : 560, h = Math.round(w * hkm / wkm); let H, real = true;
    mp156Prog(46, 'Relieve real del satélite (SRTM de la NASA)');
    try { const fn = await mod.terrarium156(B, movil ? 8 : 9, { max: 40, ms: 16000, onp: (a, b) => mp156Prog(46 + a / b * 26, 'Relieve real del satélite · ' + a + ' de ' + b + ' teselas') }); H = mod.grilla156(fn, B, w, h); }
    catch (e) { real = false; try { dlog('· Relieve SRTM de la región no disponible: ' + e.message, 'warn'); } catch (e2) {} H = mod.fractal156(mod.grilla156(N.at, B, w, h), w, h, B, seed, { esc: 16, base: 760 }); }
    if (gen !== MP156.gen) return null; mp156Prog(76, 'Ríos, cañones, bosques y pueblos'); await mp156Esp(30);
    const TW = movil ? 1536 : 2048, pueblos = PUEBLOS156.filter(p => p[1] > B[1] && p[1] < B[3] && p[2] > B[0] && p[2] < B[2]);
    const M = mod.mascara157(H, w, h, B, { TW, modo: 'region', pueblos: pueblos.map(p => ({ lat: p[1], lon: p[2], km: [.5, .9, 1.6, 3.2][p[3]] || .5 })) });
    const over = mp157Lienzo(M.cv.width, M.cv.height);
    if (santa) { const c = over.getContext('2d'); c.save(); c.beginPath(); c.rect(0, 0, over.width, over.height); SANT156.forEach(([lo, la], i) => { const x = (lo - B[0]) / (B[2] - B[0]) * over.width, y = (B[3] - la) / (B[3] - B[1]) * over.height; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
      c.fillStyle = 'rgba(30,38,44,.30)'; c.fill('evenodd'); c.restore();
      (MP157.geo.deps || []).filter(d => d.n !== 'Santander').forEach(d => mod.trazo156(over, B, d.pts, { color: 'rgba(255,255,255,.28)', ancho: movil ? 1 : 1.3 }));
      mod.trazo156(over, B, SANT156, { color: 'rgba(250,228,170,.98)', halo: 'rgba(233,199,126,.85)', ancho: movil ? 2.4 : 3 }); }
    const rot = pueblos.map(([t, la, lo, p]) => ({ t, lat: la, lon: lo, k: 'ciudad', pri: p + (sin156(t) === sin156(f && f.municipio) ? 4 : 0), max: p >= 2 ? 0 : p === 1 ? 520 : 300 }));
    const mun = f && f.municipio ? rot.find(r => sin156(r.t) === sin156(f.municipio)) : null; if (mun) { mun.k = 'mun'; mun.max = 0; }
    if (santa) rot.push({ t: 'Santander', lat: 7.62, lon: -73.42, k: 'dep', pri: 6, min: 150 }, { t: 'Río Magdalena', lat: 6.86, lon: -74.02, k: 'acc', pri: 2 }, { t: 'Cañón del Chicamocha', lat: 6.79, lon: -72.98, k: 'acc', pri: 2 },
      { t: 'Serranía de los Yariguíes', lat: 6.88, lon: -73.47, k: 'acc', pri: 1, max: 520 }, { t: 'Páramo de Santurbán', lat: 7.24, lon: -72.88, k: 'acc', pri: 1, max: 520 },
      { t: 'Boyacá', lat: 5.66, lon: -72.95, k: 'vec', pri: 0 }, { t: 'Norte de Santander', lat: 7.98, lon: -72.62, k: 'vec', pri: 0 }, { t: 'Antioquia', lat: 6.75, lon: -74.62, k: 'vec', pri: 0 });
    const S = Math.max(wkm, hkm);
    const R = { w, h, H, bounds: B, tex: mod.base157(N, B, movil ? 512 : 1024), exag: 4, caida: .08, fog: .3, turb: 3.6, rayleigh: 2, seed: seed + 2, nubes: { m: 4300, op: .4, rep: 3.4 }, nieblas: [{ m: 1700, op: .18, rep: 5 }, { m: 2600, op: .1, rep: 3 }], sombraNubes: .2,
      proc: { mask: M.cv, over, radio: 3, curva: 120, paso: 500 }, borde: santa ? SANT156 : null, cortina: S * .014, faro: S * .07, rotulos: rot, pin, minDist: 4,
      home: { lon: santa ? -73.3 : (ll ? ll.lon : (B[0] + B[2]) / 2), lat: santa ? 6.7 : (ll ? ll.lat : (B[1] + B[3]) / 2), dist: S * .95, polar: 56, az: -.18, distV: 1.75, polarV: 46 },
      fuente: (real ? 'Relieve real: SRTM de la NASA (Terrain Tiles, AWS Open Data)' : 'Relieve estimado con el modelo nacional: el satélite no respondió') + (santa ? ' · límite de Santander simplificado' : '') + ' · paisaje sintético' };
    MP156.cache[clave] = R; return R;
  }
  // entorno: 13 km alrededor de la finca, con parcelas, cercas vivas, bosque y árboles 3D cerca de la finca
  if (!ll) throw new Error('la finca no tiene coordenadas');
  const dLa = 7 / 110.57, dLo = 7 / (111.32 * Math.cos(ll.lat * Math.PI / 180)), B = [ll.lon - dLo, ll.lat - dLa, ll.lon + dLo, ll.lat + dLa];
  const w = movil ? 320 : 448, h = w; let H, real = true;
  mp156Prog(46, 'Relieve real alrededor de la finca (SRTM de la NASA)');
  try { const fn = await mod.terrarium156(B, 13, { max: 25, ms: 14000, onp: (a, b) => mp156Prog(46 + a / b * 22, 'Relieve real · ' + a + ' de ' + b + ' teselas') }); H = mod.grilla156(fn, B, w, h); }
  catch (e) { real = false; try { dlog('· Relieve SRTM del entorno no disponible: ' + e.message, 'warn'); } catch (e2) {}
    H = mod.fractal156(mod.grilla156(N.at, B, w, h), w, h, B, seed + 9, { esc: 2.6, base: 620, amp: 1 });
    const alt = n0(f.altitud); if (alt) { const c = H[(h >> 1) * w + (w >> 1)], d = alt - c; for (let i = 0; i < H.length; i++) H[i] += d; } }
  if (gen !== MP156.gen) return null; mp156Prog(72, 'Parcelas, cercas vivas, quebradas y bosque'); await mp156Esp(30);
  const pueblos = PUEBLOS156.filter(p => p[1] > B[1] && p[1] < B[3] && p[2] > B[0] && p[2] < B[2]);
  const TW = movil ? 2048 : 4096, M = mod.mascara157(H, w, h, B, { TW, modo: 'entorno', pueblos: pueblos.map(p => ({ lat: p[1], lon: p[2], km: sin156(p[0]) === sin156(f.municipio) ? .55 : .35 })) });
  const over = mp157Lienzo(M.cv.width, M.cv.height), fuera = []; let calco = null;
  try { calco = mp157Calco(f, ll); if (calco) fuera.push(...calco.bordes); } catch (e) { try { dlog('· calco de la finca: ' + e.message, 'warn'); } catch (e2) {} }
  mp156Prog(84, 'Sembrando los árboles alrededor de la finca'); await mp156Esp(20);
  const arboles = mod.arboles157(H, w, h, B, M.cv, { foco: ll, radioKm: movil ? 1.0 : 1.4, tope: movil ? 12000 : 26000, seed: seed + 3, fuera });
  let iMax = -1, iMin = -1; for (let j = Math.round(h * .12); j < h * .88; j++) for (let i = Math.round(w * .12); i < w * .88; i++) { const q = j * w + i; if (iMax < 0 || H[q] > H[iMax]) iMax = q; if (iMin < 0 || H[q] < H[iMin]) iMin = q; }
  const llDe = i => [B[0] + (B[2] - B[0]) * (i % w) / (w - 1), B[3] - (B[3] - B[1]) * Math.floor(i / w) / (h - 1)];
  const rot = pueblos.map(([t, la, lo]) => ({ t, lat: la, lon: lo, k: sin156(t) === sin156(f.municipio) ? 'mun' : 'pueblo', pri: sin156(t) === sin156(f.municipio) ? 4 : 2 }));
  const [loM, laM] = llDe(iMax), [lom, lam] = llDe(iMin);
  rot.push({ t: 'Cumbre', s: mp156Fmt(H[iMax]) + ' msnm', lat: laM, lon: loM, k: 'cima', pri: 1 }, { t: 'Fondo del valle', s: mp156Fmt(H[iMin]) + ' msnm', lat: lam, lon: lom, k: 'cima', pri: 0 });
  const gi = Math.round((ll.lon - B[0]) / (B[2] - B[0]) * (w - 1)), gj = Math.round((B[3] - ll.lat) / (B[3] - B[1]) * (h - 1)), r2 = 8;
  const at = (i, j) => H[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))];
  const gx = at(gi + r2, gj) - at(gi - r2, gj), gn = at(gi, gj - r2) - at(gi, gj + r2);
  const az = (Math.hypot(gx, gn) > 4 ? Math.atan2(-gx, gn) : .5) + .35, zMin = H[iMin], zMax = H[iMax];
  const R = { w, h, H, bounds: B, tex: mod.base157(N, B, 512), exag: 1.3, caida: .07, fog: .36, seed: seed + 6, nubes: { m: Math.max(zMax + 450, 3300), op: .3, rep: 1.5 }, sombraNubes: .24,
    turb: 3.2, rayleigh: 2.1, nieblas: [{ m: zMin + (zMax - zMin) * .24, op: .9, rep: 1.3 }, { m: zMin + (zMax - zMin) * .52, op: .26, rep: 1 }],
    proc: { mask: M.cv, over, radio: 4, curva: 9, paso: 50, arboles, calco }, rotulos: rot, pin, faro: .22, anillo: .12, minDist: .08,
    home: { lon: ll.lon, lat: ll.lat, dist: 5.2, polar: 62, az, distV: 1.35 },
    fuente: (real ? 'Relieve real: SRTM de la NASA (Terrain Tiles, AWS Open Data)' : 'Relieve estimado (el satélite no respondió), anclado a la altitud de la finca') + ' · paisaje sintético · ' + num(arboles.length) + ' árboles' };
  MP156.cache[clave] = R; return R;
};

// la finca vista desde el entorno: lindero en oro, lotes con su cafetal en surcos y sus divisiones, a 30 cm por píxel
function mp157Calco(f, ll) {
  const ref = nb113RefFinca(f) || ll, dist = distribucionFinca(f.id), aLL = pl => pl.map(([x, y]) => { const [la, lo] = desproyectar(x, y, ref); return [lo, la]; });
  const forma = f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  const polys = []; dist.polys.forEach((o, id) => polys.push({ id, pl: o.poly }));
  const todo = (forma ? [forma] : []).concat(polys.map(p => p.pl)); if (!todo.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; todo.forEach(pl => pl.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
  const m = Math.max(30, Math.max(x1 - x0, y1 - y0) * .35); x0 -= m; y0 -= m; x1 += m; y1 += m;
  const [laS, loW] = desproyectar(x0, y0, ref), [laN, loE] = desproyectar(x1, y1, ref), caja = [loW, laS, loE, laN];
  const N = 1024, cv = mp157Lienzo(N, Math.round(N * (y1 - y0) / (x1 - x0))), c = cv.getContext('2d'), sx = N / (x1 - x0), P = ([x, y]) => [(x - x0) * sx, (y1 - y) * sx];
  const ruta = pl => { c.beginPath(); pl.forEach((p, k) => { const q = P(p); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); };
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (forma) { ruta(forma); c.fillStyle = 'rgba(70,98,46,.55)'; c.fill(); }
  polys.forEach(({ id, pl }) => { const l = lotes.find(x => x.id === id); ruta(pl); c.fillStyle = 'rgba(38,70,30,.92)'; c.fill();
    try { const g = l && geomLote(l); if (g && g.surcos) { c.save(); ruta(pl); c.clip(); c.strokeStyle = 'rgba(20,44,18,.9)'; c.lineWidth = Math.max(1, .9 * sx);
      g.surcos.forEach(s2 => { c.beginPath(); s2.linea.forEach((p, k) => { const q = P(p); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); });
      c.strokeStyle = 'rgba(96,126,58,.55)'; c.lineWidth = Math.max(.6, .35 * sx); g.surcos.forEach(s2 => { c.beginPath(); s2.linea.forEach((p, k) => { const q = P([p[0] + .5, p[1] + .5]); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); }); c.restore(); } } catch (e) {} });
  polys.forEach(({ pl }) => { ruta(pl); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); });
  if (forma) { ruta(forma); c.strokeStyle = 'rgba(233,199,126,.45)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(250,228,170,1)'; c.lineWidth = 2.6; c.stroke(); }
  return { cv, caja, bordes: [forma ? aLL(forma) : null].concat(polys.map(p => aLL(p.pl))).filter(Boolean) };
}

/* ---------- la finca a escala real: el mismo paisaje del entorno, de cerca, con cada cafeto en 3D ----------
   Antes la escala Finca usaba la maqueta de diseño, que a esta escala se veía desproporcionada (árboles enormes, neblina en
   placas). Ahora es el relieve real a 1,6 km alrededor, con el lindero en oro, los lotes con sus surcos, cada cafeto como una
   mata 3D, el sombrío y el bosque alrededor y las construcciones. El diseño detallado de cada lote sigue en "Abrir el lote". */
const _crearFinca156 = mp156CrearFinca;
mp156CrearFinca = async function (mod, host, gen) {
  const f = MP156.f || mp156Finca(), ll = mp156LL(f);
  if (!mod.mascara157 || !ll) return _crearFinca156.apply(this, arguments);
  if (!f || !lotesDeFinca(f.id).length) { mp156Fuente(''); mp156Velo(true, 'oscuro', 'La finca todavía no tiene lotes dibujados', 'Mida o dibuje un lote y aquí aparece en 3D con sus plantas', 100); return null; }
  const movil = mp156Movil(), clave = 'v157:finca:' + f.id + ':' + JSON.stringify(ll) + ':' + (movil ? 'm' : 'd') + ':' + (typeof hashTxt === 'function' ? hashTxt(JSON.stringify([f.forma, lotesDeFinca(f.id).map(l => [l.id, l.forma, l.diseno, l.estado, l.variedadId])])) : '');
  let R = MP156.cache[clave];
  if (!R) {
    const N = await mod.nacional156(() => {}); if (gen !== MP156.gen) return null;
    const dLa = .8 / 110.57, dLo = .8 / (111.32 * Math.cos(ll.lat * Math.PI / 180)), B = [ll.lon - dLo, ll.lat - dLa, ll.lon + dLo, ll.lat + dLa];
    const w = movil ? 300 : 420, h = w; let H, real = true;
    mp156Velo(true, null, null, 'Relieve real de la finca (SRTM de la NASA)', 36);
    try { const fn = await mod.terrarium156(B, 15, { max: 16, ms: 14000 }); H = mod.grilla156(fn, B, w, h); }
    catch (e) { real = false; H = mod.fractal156(mod.grilla156(N.at, B, w, h), w, h, B, 31, { esc: .5, base: 120, amp: .6 }); const alt = n0(f.altitud); if (alt) { const c = H[(h >> 1) * w + (w >> 1)], d = alt - c; for (let i = 0; i < H.length; i++) H[i] += d; } }
    if (gen !== MP156.gen) return null; mp156Velo(true, null, null, 'Lotes, surcos, cafetos y sombrío', 60); await mp156Esp(20);
    const M = mod.mascara157(H, w, h, B, { TW: movil ? 2048 : 4096, modo: 'entorno', umbral: .05 }), calco = mp157Calco(f, ll), ref = nb113RefFinca(f) || ll;
    const aLL = (x, y) => { const [la, lo] = desproyectar(x, y, ref); return [lo, la]; };
    const rF = calco ? Math.max(...calco.bordes[0].map(([lo, la]) => Math.hypot((lo - ll.lon) * 111320 * Math.cos(ll.lat * Math.PI / 180), (la - ll.lat) * 110570))) : 60;
    const arboles = mod.arboles157(H, w, h, B, M.cv, { foco: ll, radioKm: .75, tope: movil ? 7000 : 14000, seed: 17, fuera: calco ? calco.bordes : [], claro: { lon: ll.lon, lat: ll.lat, r: rF + 22 } });
    // cada cafeto en 3D, del diseño de sus lotes
    let nCafe = 0; try { const dist = distribucionFinca(f.id), ps = nb113Plantas(dist, movil), hAt = (lo, la) => { const fx = (lo - B[0]) / (B[2] - B[0]) * (w - 1), fy = (B[3] - la) / (B[3] - B[1]) * (h - 1), i = Math.max(0, Math.min(w - 1, Math.round(fx))), j = Math.max(0, Math.min(h - 1, Math.round(fy))); return H[j * w + i]; };
      ps.forEach(p => { const [lo, la] = aLL(p.x, p.y), t = (hashTxt(p.cod) % 1000) / 1000; arboles.push({ lon: lo, lat: la, hm: hAt(lo, la), alto: (p.h || 1.6) * 1.05, ancho: (p.r || .6) * 2.1, t, clase: 'cafe' }); nCafe++; }); } catch (e) {}
    // sombrío registrado y construcciones
    try { (f.sombrio || []).forEach(t => { const [lo, la] = aLL(n0(t.x), n0(t.y)); arboles.push({ lon: lo, lat: la, hm: H[(h >> 1) * w + (w >> 1)], alto: t.tipo === 'platano' ? 4 : 10, ancho: Math.max(3, (n0(t.r) || 4) * 2), t: .5, clase: 'sombrio' }); }); } catch (e) {}
    const casas = []; try { (f.puntos || []).forEach(p => { const t = String(p.tipo || p.nombre || '').toLowerCase(), tipo = /casa|vivienda/.test(t) ? 'casa' : /benefici/.test(t) ? 'beneficio' : /marquesina|secad|elba|paseras/.test(t) ? 'marquesina' : null; if (!tipo) return; const [lo, la] = aLL(n0(p.x), n0(p.y)); casas.push({ lon: lo, lat: la, tipo, rot: n0(p.rot) || 0 }); }); } catch (e) {}
    const varN = id => { const v = (typeof variedades !== 'undefined' ? variedades : []).find(x => x.id === id); return v ? v.nombre : ''; };
    const rot = []; try { const dist = distribucionFinca(f.id); dist.lotes.filter(l => activo(l) && dist.polys.get(l.id)).forEach(l => { const c = centroidePol(dist.polys.get(l.id).poly), g = geomLote(l), ha = (g && g.ha) || n0(l.hectareas), [lo, la] = aLL(c[0], c[1]);
      rot.push({ t: l.nombre, s: [varN(l.variedadId), ha ? num(redondear(ha, 2)) + ' ha' : ''].filter(Boolean).join(' · '), lat: la, lon: lo, k: 'lote', pri: 5, lid: l.id }); }); } catch (e) {}
    const gi = w >> 1, gj = h >> 1, at = (i, j) => H[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))], gx = at(gi + 6, gj) - at(gi - 6, gj), gn = at(gi, gj - 6) - at(gi, gj + 6);
    // la cámara mira la finca desde el lado con menos árboles por delante (de 8 direcciones, la más despejada; empate: ladera abajo)
    const az0 = (Math.hypot(gx, gn) > 1 ? Math.atan2(-gx, gn) : .5) + .3, KLm = 111320 * Math.cos(ll.lat * Math.PI / 180);
    let az = az0, mejor = Infinity; for (let k = 0; k < 8; k++) { const a = az0 + k * Math.PI / 4, ex = Math.sin(a), sz = Math.cos(a); let n = 0;
      arboles.forEach(t => { if (t.clase === 'cafe') return; const dx = (t.lon - ll.lon) * KLm, dz = -(t.lat - ll.lat) * 110570, d = dx * ex + dz * sz, lat2 = Math.abs(dx * sz - dz * ex); if (d > 30 && d < 260 && lat2 < 70 + d * .35) n++; });
      const pen = n + (k ? 6 : 0); if (pen < mejor) { mejor = pen; az = a; } }
    R = { w, h, H, bounds: B, tex: mod.base157(N, B, 256), exag: 1.15, caida: .09, fog: .3, seed: 41, nubes: { m: H[gj * w + gi] + 900, op: .25, rep: .8 }, sombraNubes: .2, turb: 3.2, rayleigh: 2.1,
      nieblas: [{ m: H[gj * w + gi] - 120, op: .5, rep: .9 }], proc: { mask: M.cv, over: mp157Lienzo(8, 8), radio: 5, curva: 4, paso: 10, arboles, calco, casas, baseMix: .12 }, rotulos: rot, pin: null, minDist: .025,
      home: { lon: ll.lon, lat: ll.lat, dist: .3, polar: 53, az, distV: 1.45 },
      fuente: (real ? 'Relieve real: SRTM de la NASA' : 'Relieve estimado') + ' · lindero del plano · ' + num(nCafe) + ' cafetos en 3D · paisaje sintético' };
    MP156.cache[clave] = R;
  }
  R.rotulos.forEach(r => { if (r.lid) r.on = () => mp157Lote(r.lid); });
  mp156Velo(true, null, null, 'Dibujando la finca', 88);
  const gl = await mod.createRelieve(host, R, { hour: MP156.hora, arriba: movil ? 150 : 140, abajo: movil ? 170 : 140,
    onCursor: (lo, la, hh) => { const c = document.getElementById('m156-cur'); if (c) c.textContent = num(redondear(la, 5)) + '°, ' + num(redondear(lo, 5)) + '° · ' + mp156Fmt(hh) + ' msnm'; },
    onFrame: () => { const c = document.getElementById('m156-comp'); if (c && MP156.gl && MP156.gl.heading) c.style.transform = 'rotate(' + (MP156.gl.heading() * 180 / Math.PI) + 'deg)'; } });
  mp156Fuente(R.fuente); return gl;
};
function mp157Lote(id) {
  const l = id && lotes.find(x => x.id === id); if (!l) { mp156Tarjeta(null); return; }
  const g = geomLote(l), ha = (g && g.ha) || n0(l.hectareas), v = (typeof variedades !== 'undefined' ? variedades : []).find(x => x.id === l.variedadId);
  const filas = [['Variedad', v ? v.nombre : 'Sin variedad'], ['Área', ha ? num(redondear(ha, 2)) + ' ha' : 'Sin medir'], ['Plantas', g ? num(g.total) : 'Sin diseño'], ['Estado', l.estado || 'En producción']];
  mp156Tarjeta(`<header><b></b><button type="button" class="m156-cx" aria-label="Cerrar" onclick="mp156Tarjeta(null)"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>
    <dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd class="tnum">${esc(String(b))}</dd></div>`).join('')}</dl>
    <button type="button" class="m156-go" onclick="mp156Cerrar();abrirLoteEnMapa('${l.id}')">Abrir el lote y sus plantas</button>`, l.nombre);
}
