/* ================= v113 · El mapa con el estilo de Neblina =================
   El relieve 3D de la finca y el mapa de Colombia se dibujan con el motor de Neblina (Three.js, en neblina3d/): cielo con sol
   según la hora, neblina que corre por el cañón, sombras, árboles y rótulos de vidrio. La finca usa sus lotes, surcos, vías,
   sombrío y construcciones reales. El relieve alrededor sale del modelo SRTM de la NASA (Terrain Tiles, AWS Open Data, gratis y
   sin clave) cuando la finca tiene coordenadas; si no hay internet o no hay coordenadas, se estima como antes.
   Si el navegador no tiene WebGL o el motor no carga (por ejemplo dentro de claude.ai), queda la maqueta 3D anterior. */
const NB113 = { mod: null, cargando: null, gl: null, tipo: '', clave: '', claveTex: '', dem: new Map(), falla: false, gen: 0, sel: null, datos: null, inicio: false,
  hora: 7.4, exag: { finca: 1.4, pais: 9 }, capas: { mist: true, labels: true, contour: false, clouds: true, belt: false } };
try { const g = JSON.parse(localStorage.getItem('so-nb113') || '{}'); if (g.capas) Object.assign(NB113.capas, g.capas); if (g.hora) NB113.hora = g.hora; if (g.exag) Object.assign(NB113.exag, g.exag); } catch (e) {}
function nb113Guardar() { try { localStorage.setItem('so-nb113', JSON.stringify({ capas: NB113.capas, hora: NB113.hora, exag: NB113.exag })); } catch (e) {} }
function nb113Puede() {
  if (NB113.falla) return false; if (!/^https?:$/.test(location.protocol)) return false;
  if (NB113._gl == null) { try { const c = document.createElement('canvas'); NB113._gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { NB113._gl = false; } }
  return NB113._gl;
}
function nb113Modulo() {
  if (NB113.mod) return Promise.resolve(NB113.mod);
  if (!NB113.cargando) NB113.cargando = import(new URL('neblina3d/motor.js', document.baseURI).href).then(m => (NB113.mod = m)).catch(e => { NB113.cargando = null; throw e; });
  return NB113.cargando;
}

/* ---------- ruido (el mismo de Neblina) ---------- */
function nb113Rnd(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nb113Ruido(seed) {
  const r = nb113Rnd(seed), p = new Uint8Array(512), g = []; const perm = [...Array(256).keys()].sort(() => r() - .5);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255]; for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; g.push([Math.cos(a), Math.sin(a)]); }
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  const n = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255; const d = (ix, iy, dx, dy) => { const q = g[p[p[ix] + iy]]; return q[0] * dx + q[1] * dy; };
    const u = f(xf), v = f(yf), a = d(xi, yi, xf, yf), b = d(xi + 1, yi, xf - 1, yf), c = d(xi, yi + 1, xf, yf - 1), e = d(xi + 1, yi + 1, xf - 1, yf - 1); return (a + (b - a) * u) + ((c + (e - c) * u) - (a + (b - a) * u)) * v; };
  n.fbm = (x, y, o = 5, gain = .5) => { let s = 0, a = 1, t = 0, fq = 1; for (let i = 0; i < o; i++) { s += a * n(x * fq, y * fq); t += a; a *= gain; fq *= 2.03; } return s / t; };
  return n;
}

/* ---------- relieve real: Terrain Tiles (SRTM) ---------- */
function nb113RefFinca(f) {
  if (f && f.geoRef && isFinite(+f.geoRef.lat) && isFinite(+f.geoRef.lon)) return { lat: +f.geoRef.lat, lon: +f.geoRef.lon };
  return null;
}
function nb113LLFinca(f) {
  const r = nb113RefFinca(f); if (r) return r;
  const la = parseFloat(String(f && f.lat || '').replace(',', '.')), lo = parseFloat(String(f && f.lon || '').replace(',', '.'));
  return isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? { lat: la, lon: lo } : null;
}
async function nb113Dem(ref, caja) {
  const tx = (lon, z) => (lon + 180) / 360 * 2 ** z, ty = (lat, z) => { const p = lat * Math.PI / 180; return (1 - Math.log(Math.tan(p) + 1 / Math.cos(p)) / Math.PI) / 2 * 2 ** z; };
  const [laS, loW] = desproyectar(caja.x0, caja.y0, ref), [laN, loE] = desproyectar(caja.x1, caja.y1, ref);
  let z = 15; while (z > 11 && (Math.floor(tx(loE, z)) - Math.floor(tx(loW, z)) + 1) * (Math.floor(ty(laS, z)) - Math.floor(ty(laN, z)) + 1) > 12) z--;
  const X0 = Math.floor(tx(loW, z)), X1 = Math.floor(tx(loE, z)), Y0 = Math.floor(ty(laN, z)), Y1 = Math.floor(ty(laS, z));
  const clave = [z, X0, X1, Y0, Y1].join('/'); if (NB113.dem.has(clave)) return NB113.dem.get(clave);
  const nx = X1 - X0 + 1, ny = Y1 - Y0 + 1, W = nx * 256, Hh = ny * 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const cx = cv.getContext('2d', { willReadFrequently: true });
  const ctl = new AbortController(); const tope = setTimeout(() => ctl.abort(), 9000);
  try {
    await Promise.all([...Array(nx * ny).keys()].map(async k => { const x = X0 + k % nx, y = Y0 + Math.floor(k / nx);
      const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, { signal: ctl.signal, mode: 'cors' }); if (!r.ok) throw new Error('relieve ' + r.status);
      const bm = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); cx.drawImage(bm, (x - X0) * 256, (y - Y0) * 256); }));
  } finally { clearTimeout(tope); }
  const px = cx.getImageData(0, 0, W, Hh).data, E = new Float32Array(W * Hh);
  for (let i = 0; i < E.length; i++) E[i] = px[i * 4] * 256 + px[i * 4 + 1] + px[i * 4 + 2] / 256 - 32768;
  const fn = (x, y) => { const [la, lo] = desproyectar(x, y, ref); const fx = (tx(lo, z) - X0) * 256 - .5, fy = (ty(la, z) - Y0) * 256 - .5;
    const ix = Math.max(0, Math.min(W - 2, Math.floor(fx))), iy = Math.max(0, Math.min(Hh - 2, Math.floor(fy))), u = Math.max(0, Math.min(1, fx - ix)), v = Math.max(0, Math.min(1, fy - iy)), i = iy * W + ix;
    return E[i] * (1 - u) * (1 - v) + E[i + 1] * u * (1 - v) + E[i + W] * (1 - u) * v + E[i + W + 1] * u * v; };
  fn.z = z; NB113.dem.set(clave, fn); return fn;
}

/* ---------- la finca armada para el motor ---------- */
function nb113Extension(dist) {
  let c = null; const add = b => { c = c ? { x0: Math.min(c.x0, b.x0), y0: Math.min(c.y0, b.y0), x1: Math.max(c.x1, b.x1), y1: Math.max(c.y1, b.y1) } : b; };
  dist.polys.forEach(o => add(cajaPts(o.poly))); const f = dist.finca || {};
  if (f.forma && f.forma.pts && f.forma.pts.length >= 3) add(cajaPts(f.forma.pts.map(p => [n0(p[0]), n0(p[1])])));
  (f.puntos || []).forEach(p => add({ x0: n0(p.x), y0: n0(p.y), x1: n0(p.x), y1: n0(p.y) }));
  return c || { x0: -60, y0: -60, x1: 60, y1: 60 };
}
function nb113Sintetico(f, T, E, cx, cy, N) {
  // el valle de Neblina alrededor de la finca: una quebrada sinuosa abajo de la ladera, montañas a lado y lado y la ladera real de los lotes en el centro
  const r = Math.hypot(E.x1 - E.x0, E.y1 - E.y0) / 2, s0 = (hashTxt(f.id || 'f') % 1000) / 97;
  let u = T.u && Math.hypot(T.u[0], T.u[1]) > .1 ? [T.u[0] / Math.hypot(T.u[0], T.u[1]), T.u[1] / Math.hypot(T.u[0], T.u[1])] : [0, -1]; const v = [-u[1], u[0]];
  const base = r * .92 + 85;
  const dS = (x, y) => { const a = (x - cx) * u[0] + (y - cy) * u[1], b = (x - cx) * v[0] + (y - cy) * v[1]; return base + 48 * Math.sin(b / 170 + s0) + 22 * Math.sin(b / 57 + s0 * 2) - a; };
  const relief = 270;
  const Hs = (x, y) => { const d = dS(x, y), ad = Math.abs(d); let h = Math.pow(ad / 600, .82) * relief * (1 + .22 * Math.sign(d));
    h += N.fbm(x / 520, y / 520, 5) * 120 + N.fbm(x / 140 + 9, y / 140, 4) * 22; h -= Math.exp(-((ad / 24) ** 2)) * 9; return h; };
  const Tc = T.z(cx, cy), Hc = Hs(cx, cy), fade = 95;
  const w = (x, y) => { const dx = Math.max(E.x0 - 12 - x, 0, x - E.x1 - 12), dy = Math.max(E.y0 - 12 - y, 0, y - E.y1 - 12), d = Math.hypot(dx, dy); return d >= fade ? 0 : .5 + .5 * Math.cos(Math.PI * d / fade); };
  const H = (x, y) => { const hs = Hs(x, y) - Hc, k = w(x, y); return Tc + hs + (k ? k * ((T.z(x, y) - Tc) - hs) : 0); };
  return { H, dStream: dS, fuente: 'sintetico', cx, cy };
}
async function nb113Relieve(f, T, E, size) {
  const cx = (E.x0 + E.x1) / 2, cy = (E.y0 + E.y1) / 2, ref = nb113RefFinca(f), N = nb113Ruido((hashTxt(f.id || 'f') % 9973) + 11);
  if (!(NB113.capas.real && ref)) return nb113Sintetico(f, T, E, cx, cy, N);
  const caja = { x0: cx - size / 2 - 40, y0: cy - size / 2 - 40, x1: cx + size / 2 + 40, y1: cy + size / 2 + 40 };
  let dem = null; if (ref) { try { dem = await nb113Dem(ref, caja); } catch (e) { dlog('· Relieve SRTM no disponible: ' + e.message, 'warn'); } }
  const Tc = (x, y) => T.z(Math.max(T.caja.x0, Math.min(T.caja.x1, x)), Math.max(T.caja.y0, Math.min(T.caja.y1, y)));
  const reales = puntosAltitud(f.id);
  if (dem) {
    let d0 = 0; if (!T.sintetico && reales.length) d0 = reales.reduce((s, p) => s + (p[2] - dem(p[0], p[1])), 0) / reales.length;
    const B = reales.length ? cajaPts(reales) : null; const fade = 70;
    const w = (x, y) => { if (T.sintetico || !B) return 0; const dx = Math.max(B.x0 - x, 0, x - B.x1), dy = Math.max(B.y0 - y, 0, y - B.y1), d = Math.hypot(dx, dy); return d >= fade ? 0 : .5 + .5 * Math.cos(Math.PI * d / fade); };
    return { H: (x, y) => { const b = dem(x, y) + d0, k = w(x, y); return k ? b + k * (T.z(x, y) - b) : b; }, fuente: T.sintetico ? 'srtm' : 'srtm+gps', cx, cy };
  }
  // sin modelo real: la ladera de la finca sigue con su pendiente y se arruga hacia afuera, como el valle de Neblina
  return { H: (x, y) => { const qx = Math.max(T.caja.x0, Math.min(T.caja.x1, x)), qy = Math.max(T.caja.y0, Math.min(T.caja.y1, y)), d = Math.hypot(x - qx, y - qy);
    const g = T.grad(qx, qy), s = d <= 0 ? 0 : Math.min(1, d / 260); const z0 = T.z(qx, qy) + (g[0] * (x - qx) + g[1] * (y - qy)) * .85;
    return z0 + s * s * (N.fbm(x / 480, y / 480, 5) * 110 + N.fbm(x / 130 + 9, y / 130, 4) * 18); }, fuente: T.sintetico ? 'estimado' : 'gps', cx, cy };
}
function nb113Textura(D, opts) {
  const { size, cx, cy, H, f, dist, N } = D; const TX = opts.tx, DS = D.dStream || null; const mpp = size / TX, X0 = cx - size / 2, Y1 = cy + size / 2;
  const P = (x, y) => [(x - X0) / mpp, (Y1 - y) / mpp];
  const GW = TX / 4, hg = new Float32Array(GW * GW);
  for (let j = 0; j < GW; j++) for (let i = 0; i < GW; i++) hg[j * GW + i] = H(X0 + (i * 4 + 2) * mpp, Y1 - (j * 4 + 2) * mpp);
  // relieve relativo: qué tan hundido está cada punto frente a su entorno (cañadas = bosque de galería)
  const blur = (src, rr) => { const a = new Float32Array(src.length), b = new Float32Array(src.length);
    for (let j = 0; j < GW; j++) { let s = 0, n = 0; for (let i = -rr; i < GW + rr; i++) { if (i + rr < GW) { s += src[j * GW + i + rr]; n++; } if (i - rr - 1 >= 0) { s -= src[j * GW + i - rr - 1]; n--; } if (i >= 0 && i < GW) a[j * GW + i] = s / n; } }
    for (let i = 0; i < GW; i++) { let s = 0, n = 0; for (let j = -rr; j < GW + rr; j++) { if (j + rr < GW) { s += a[(j + rr) * GW + i]; n++; } if (j - rr - 1 >= 0) { s -= a[(j - rr - 1) * GW + i]; n--; } if (j >= 0 && j < GW) b[j * GW + i] = s / n; } } return b; };
  const rr = Math.max(3, Math.round(70 / (4 * mpp))), hb = blur(hg, rr);
  const hs = (i, j) => { const fx = Math.min(GW - 1.001, Math.max(0, i / 4 - .5)), fy = Math.min(GW - 1.001, Math.max(0, j / 4 - .5)), x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, k = y0 * GW + x0; return hg[k] * (1 - u) * (1 - v) + hg[k + 1] * u * (1 - v) + hg[k + GW] * (1 - u) * v + hg[k + GW + 1] * u * v; };
  const rel = (i, j) => { const k = Math.min(GW - 1, j >> 2) * GW + Math.min(GW - 1, i >> 2); return hg[k] - hb[k]; };
  // máscaras de lotes y de la finca
  const mk = document.createElement('canvas'); mk.width = mk.height = TX; const mx = mk.getContext('2d', { willReadFrequently: true }); mx.imageSmoothingEnabled = false;
  const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((q, k) => { const [a, b] = P(q[0], q[1]); k ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); };
  const forma = f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  if (forma) { mx.fillStyle = 'rgb(0,0,255)'; poly(mx, forma); mx.fill(); }
  const ls = dist.lotes.filter(l => dist.polys.get(l.id)); ls.forEach((l, i) => { mx.fillStyle = `rgb(${i + 1},${activo(l) ? 1 : 2},255)`; poly(mx, dist.polys.get(l.id).poly); mx.fill(); });
  const M = mx.getImageData(0, 0, TX, TX).data;
  const tone = ls.map((l, i) => { const d = l.fechaSiembra ? (Date.now() - Date.parse(l.fechaSiembra)) / 31557600000 : 6; return { t: .82 + .36 * ((i * 37 % 10) / 10), joven: d < 2.2, zoca: /zoca|renov/i.test(l.estado || ''), plantas: activo(l) && !!(geomLote(l) && geomLote(l).plantas && geomLote(l).plantas.length) }; });
  const cv = document.createElement('canvas'); cv.width = cv.height = TX; const ctx = cv.getContext('2d');
  if (D.base) { ctx.drawImage(D.base, 0, 0); return nb113Encima(D, opts, ctx, P, poly, forma, ls, mpp, D.arbolesBase); }
  const img = ctx.createImageData(TX, TX), Dd = img.data;
  const arboles = []; const rnd = nb113Rnd(hashTxt(f.id || 'f') + 5); const cupo = opts.movil ? 1300 : 3000;
  for (let j = 0; j < TX; j++) for (let i = 0; i < TX; i++) {
    const x = X0 + (i + .5) * mpp, y = Y1 - (j + .5) * mpp, h = hs(i, j);
    const gx = hs(i + 4, j) - hs(i - 4, j), gz = hs(i, j + 4) - hs(i, j - 4), slope = Math.hypot(gx, gz) / (8 * mpp);
    const o = (j * TX + i) * 4, lot = M[o + 2] === 255 && M[o] > 0 ? M[o] - 1 : -1, enFinca = M[o + 2] === 255;
    const nn = N.fbm(x / 60, y / 60, 4), n2 = N(x / 9, y / 9), rv = rel(i, j);
    const ds = DS ? Math.abs(DS(x, y)) : 1e9;
    const cell = N(x / 230 + 40, y / 230 - 7), bosque = lot < 0 && (DS ? (ds < 70 + nn * 30 || slope > .95 || (!enFinca && cell < -.36)) : (rv < -5.5 + nn * 3 || slope > 1.05 || (!enFinca && cell < -.32)));
    let R, Gc, B;
    if (lot < 0 && (DS ? ds < 4.5 + n2 * 1.5 : rv < -11 + n2 * 2)) { R = 70; Gc = 104; B = 112; }   // quebrada
    else if (bosque) { const k = .75 + .35 * N(x / 6, y / 6) + .2 * nn; R = 34 * k; Gc = 62 * k; B = 36 * k; if (rnd() < (DS && ds < 70 ? .006 : .0035) && arboles.length < cupo) arboles.push({ x, y, r: (DS && ds < 70 ? 5 : 3.5) + rnd() * 5, col: `hsl(${96 + rnd() * 22},${30 + rnd() * 22}%,${18 + rnd() * 10}%)` }); }
    else if (lot >= 0 || (!enFinca && cell > -.05) || (enFinca && lot < 0 && cell > .25)) {
      // café en curvas de nivel
      const row = .5 + .5 * Math.sin(h / 3.2 * Math.PI * 2 + N(x / 30, y / 30) * 2), tn = lot >= 0 ? tone[lot].t : .9 + .15 * cell, k2 = Math.pow(row, 1.6) * .55, fine = .9 + .2 * N(x / 2.2, y / 2.2);
      R = (44 + 50 * k2) * tn * fine; Gc = (84 + 18 * k2) * tn * fine; B = (38 + 22 * k2) * tn * fine;
      if (lot >= 0 && tone[lot].plantas) { const w2 = .5 + .5 * N(x / 3.5, y / 3.5); R = (88 + 26 * w2) * fine; Gc = (82 + 30 * w2) * fine; B = (52 + 12 * w2) * fine; }
      if (lot >= 0 && tone[lot].joven) { R *= 1.2; Gc *= 1.13; } if (lot >= 0 && tone[lot].zoca) { R *= 1.35; Gc *= 1.05; B *= .95; }
      if (lot >= 0 && M[o + 1] === 2) { R = R * .6 + 60; Gc = Gc * .6 + 58; B = B * .6 + 40; }
    } else { const k = .85 + .25 * nn; R = 118 * k; Gc = 138 * k; B = 70 * k; }
    // sombrío disperso fuera de los lotes medidos
    const tr = N(x / 7.5 + 100, y / 7.5); if (!bosque && lot < 0 && tr > .42 && rv > -5) { R *= .55; Gc *= .6; B *= .55; if (rnd() < .0035 && arboles.length < cupo) arboles.push({ x, y, r: 2.5 + rnd() * 2.5, col: `hsl(${88 + rnd() * 20},${34 + rnd() * 16}%,${20 + rnd() * 8}%)` }); }
    const sh = Math.max(.55, Math.min(1.25, .78 + .32 * (-gx * .7 - gz * .55) / (8 * mpp) * 3));
    Dd[o] = R * sh; Dd[o + 1] = Gc * sh; Dd[o + 2] = B * sh; Dd[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const bc = document.createElement('canvas'); bc.width = bc.height = TX; bc.getContext('2d').drawImage(cv, 0, 0); D.base = bc; D.arbolesBase = arboles;
  return nb113Encima(D, opts, ctx, P, poly, forma, ls, mpp, arboles);
}
function nb113Encima(D, opts, ctx, P, poly, forma, ls, mpp, arbolesBase) {
  const { f, dist } = D; const cv = ctx.canvas; const arboles = arbolesBase.slice();
  // capa de datos sobre los lotes (sanidad, kg/ha…)
  try {
    const capa = opts.capa, pal = paletaMaqueta();
    if (capa === 'kgha' || capa === 'costoha') {
      const ps = prod105(f.id), mxv = Math.max(0, ...ps.map(p => p[capa]));
      if (mxv) ps.forEach(p => { const o2 = dist.polys.get(p.l.id); if (!o2) return; ctx.save(); ctx.globalAlpha = .58; ctx.fillStyle = rgbTxt(rampaSalud(p[capa] / mxv, capa === 'kgha' ? 'bueno' : 'malo', pal)); poly(ctx, o2.poly); ctx.fill(); ctx.restore(); });
    } else { const def = defCapa(capa); if (def) { const sups = []; ls.forEach(l => { const g = geomLote(l); if (!g) return; const s = superficieCalor(g, def[0] === 'faltantes' ? 'faltantes' : capa); if (!s.sinDatos) sups.push([l, s]); });
      const dom = dominioCapa(def[0], sups.map(s => s[1])); const st = Math.max(1, Math.round(2 / mpp));
      sups.forEach(([l, s]) => { const o2 = dist.polys.get(l.id), b = cajaPts(o2.poly); ctx.save(); poly(ctx, o2.poly); ctx.clip(); ctx.globalAlpha = .62;
        for (let y = b.y0; y <= b.y1; y += st * mpp) for (let x = b.x0; x <= b.x1; x += st * mpp) { const v = s.en(x + st * mpp / 2, y + st * mpp / 2); if (v == null) continue; const [a, c] = P(x, y + st * mpp); ctx.fillStyle = rgbTxt(rampaSalud((v - dom[0]) / ((dom[1] - dom[0]) || 1), def[2], pal)); ctx.fillRect(a, c, st + .6, st + .6); }
        ctx.restore(); }); } }
  } catch (e) { dlog('✗ capa en 3D: ' + e.message, 'err'); }
  // imagen satelital propia, si el usuario la ubicó y la tiene encendida
  try { if (mapaSt.sat) { const im = sat105(f); if (im) { const e = esquinas105(f), a = P(e.a[0], e.a[1]), b = P(e.b[0], e.b[1]); ctx.save(); ctx.globalAlpha = .96; ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); } } } catch (e) {}
  // surcos reales de cada lote
  ls.forEach(l => { const g = geomLote(l); if (!g || !activo(l) || !g.surcos) return; ctx.save(); poly(ctx, dist.polys.get(l.id).poly); ctx.clip(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(60,46,28,.35)'; ctx.lineWidth = Math.max(.7, .6 / mpp);
    g.surcos.forEach(s => { ctx.beginPath(); s.linea.forEach((p, k) => { const q = P(p[0], p[1]); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }); ctx.restore(); });
  // vías (si la finca no tiene vías dibujadas, un camino de herradura desde la casa, como en Neblina)
  let vias = (f.vias || []).filter(v => v.pts && v.pts.length >= 2);
  const casa = (f.puntos || []).find(p => /casa|vivienda|benefici/i.test(p.tipo || ''));
  if (!vias.length && casa && D.dStream) { const rr = nb113Rnd(hashTxt(f.id || 'f') + 9); let x = n0(casa.x), y = n0(casa.y); const pts = [[x, y]]; const g0 = Math.atan2(-(D.fy - y) || 1e-3, -(D.fx - x) || 1e-3);
    const a0 = Math.atan2(y - D.fy, x - D.fx) || g0; for (let k = 0; k < 120; k++) { const a = a0 + Math.sin(k / 9 + rr() * .3) * .7; x += Math.cos(a) * 10; y += Math.sin(a) * 10; pts.push([x, y]); } vias = [{ pts, ancho: 2.6 }]; }
  vias.forEach(v => { if (!v.pts || v.pts.length < 2) return; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    [[1.5, 'rgba(60,48,30,.45)'], [1, '#B79A6A'], [.55, '#CDB386']].forEach(([m, col]) => { ctx.beginPath(); v.pts.forEach((q, k) => { const p = P(n0(q[0]), n0(q[1])); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.4, (n0(v.ancho) || 3) * m / mpp); ctx.stroke(); }); ctx.restore(); });
  // linderos: finca en blanco, lotes en blanco suave, el lote elegido en el rojo de Neblina
  ctx.lineJoin = 'round';
  if (forma) { ctx.save(); poly(ctx, forma); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  ls.forEach(l => { const o2 = dist.polys.get(l.id), sel = l.id === opts.sel; ctx.save(); poly(ctx, o2.poly); if (o2.esquematico) ctx.setLineDash([7, 6]);
    if (!sel && !o2.esquematico) ctx.setLineDash([6, 5]); ctx.strokeStyle = sel ? '#E0442A' : (activo(l) ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.4)'); ctx.lineWidth = sel ? 3 : 1.4; ctx.stroke(); if (sel) { ctx.globalAlpha = .12; ctx.fillStyle = '#E0442A'; ctx.fill(); } ctx.restore(); });
  // sombrío registrado en la finca
  (f.sombrio || []).forEach(t => arboles.push({ x: n0(t.x), y: n0(t.y), r: Math.max(1.6, n0(t.r) || 4), alto: t.tipo === 'platano' ? 3.5 : null, col: t.tipo === 'platano' ? '#5f8a3a' : '#2f5a2c' }));
  return { cv, arboles };
}
async function nb113ArmarFinca(f, opts) {
  const dist = distribucionFinca(f.id), T = terrenoFinca(f.id), E = nb113Extension(dist);
  const r = Math.max(40, Math.hypot(E.x1 - E.x0, E.y1 - E.y0) / 2), size = Math.round(Math.max(1400, Math.min(2800, r * 2 * 4.2)));
  const rel = await nb113Relieve(f, T, E, size); const N = nb113Ruido((hashTxt(f.id || 'f') % 9973) + 3);
  const D = { size, cx: rel.cx, cy: rel.cy, H: rel.H, f, dist, N, r, fuente: rel.fuente, seed: hashTxt(f.id || 'f') % 997 };
  let zMin = Infinity, zMax = -Infinity; for (let j = 0; j <= 40; j++) for (let i = 0; i <= 40; i++) { const z = rel.H(rel.cx - size / 2 + size * i / 40, rel.cy - size / 2 + size * j / 40); if (z < zMin) zMin = z; if (z > zMax) zMax = z; }
  D.zRef = rel.H(rel.cx, rel.cy); D.zMin = zMin; D.zMax = zMax; D.mistZ = Math.min(D.zRef - 45, zMin + (zMax - zMin) * .32);
  D.paso = (zMax - zMin) > 260 ? 10 : 5;
  D.dStream = rel.dStream || null;
  const t = nb113Textura(D, opts); D.tex = t.cv; D.arboles = t.arboles;
  D.plantas = nb113Plantas(dist, opts.movil);
  const varN = id => { const v = (typeof variedades !== 'undefined' ? variedades : []).find(x => x.id === id); return v ? v.nombre : ''; };
  D.lotes = dist.lotes.filter(l => activo(l) && dist.polys.get(l.id)).map(l => { const c = centroidePol(dist.polys.get(l.id).poly), g = geomLote(l), ha = (g && g.ha) || n0(l.hectareas);
    return { id: l.id, nombre: l.nombre, sub: [varN(l.variedadId), ha ? num(redondear(ha, 2)) + ' ha' : ''].filter(Boolean).join(' · '), x: c[0], y: c[1] }; });
  D.puntos = (f.puntos || []).map(p => ({ nombre: p.nombre || p.tipo || '', tipo: p.tipo || '', x: n0(p.x), y: n0(p.y) }));
  const ctr = (dist.polys.size ? (() => { let b = null; dist.polys.forEach(o => { const q = cajaPts(o.poly); b = b ? { x0: Math.min(b.x0, q.x0), y0: Math.min(b.y0, q.y0), x1: Math.max(b.x1, q.x1), y1: Math.max(b.y1, q.y1) } : q; }); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]; })() : [rel.cx, rel.cy]);
  D.fx = ctr[0]; D.fy = ctr[1];
  // mirar la ladera de frente: la cámara se pone del lado de abajo
  const g = T.grad(D.fx, D.fy); D.az = (Math.atan2(-g[0], g[1]) || .6) + 1.05;   // como Neblina: la cámara mira a lo largo del valle, con el cielo al fondo
  return D;
}

/* ---------- cafetos en 3D ---------- */
function nb113Plantas(dist, movil) {
  const out = [], tope = movil ? 18000 : 34000, todos = [];
  dist.lotes.filter(l => activo(l)).forEach(l => { const g = geomLote(l); if (!g || !g.plantas) return; const d = l.diseno || {};
    const edad = l.fechaSiembra ? (Date.now() - Date.parse(l.fechaSiembra)) / 31557600000 : 5, zoca = /zoca|renov/i.test(l.estado || '');
    const h = zoca ? .65 : edad < 1 ? .75 : edad < 2 ? 1.25 : 1.75, r = Math.max(.42, Math.min(.78, Math.min(n0(d.distSurcos) || 1.5, n0(d.distPlantas) || 1) * .46)) * (edad < 1 ? .6 : edad < 2 ? .85 : 1);
    todos.push({ l, g, h, r }); });
  const total = todos.reduce((a, o) => a + o.g.plantas.length, 0), paso = Math.max(1, Math.ceil(total / tope));
  todos.forEach(({ l, g, h, r }) => { g.plantas.forEach((p, k) => { if (k % paso && l.id !== mapaSt.loteId) return; const m = marcaDe(p.cod); if (m && m.estado === 'Faltante') return;
    const t = (hashTxt(p.cod) % 1000) / 1000; out.push({ x: p.x, y: p.y, cod: p.cod, lid: l.id, h: h * (.9 + t * .2), r: r * (.9 + t * .2), base: `hsl(${104 + t * 14},${38 + t * 14}%,${21 + t * 7}%)` }); }); });
  out.forEach(p => p.col = p.base); return out;
}
function nb113ColorPlantas() {
  const gl = NB113.gl, D = NB113.datos; if (!gl || !D || !D.plantas) return;
  const lote = mapaSt.modo === 'lote', lid = mapaSt.loteId, plan = typeof planActivo === 'function' ? planActivo() : null, codsPlan = new Set(plan && plan.loteId === lid ? plan.codigos : []);
  const k = [mapaSt.modo, lid, mapaSt.capa, mapaSt.sel, plan && plan.id, marcasPlanta.length, (typeof muestreos !== 'undefined' ? muestreos.length : 0)].join('|'); if (k === NB113.claveCol) return; NB113.claveCol = k;
  const pal = paletaMaqueta(), def = defCapa(mapaSt.capa); const sups = new Map(); let dom = null;
  if (def && mapaSt.capa !== 'marcas') { const arr = []; D.dist.lotes.forEach(l => { if (lote && l.id !== lid) return; const g = geomLote(l); if (!g) return; const s2 = superficieCalor(g, def[0] === 'faltantes' ? 'faltantes' : mapaSt.capa); if (!s2.sinDatos) { sups.set(l.id, s2); arr.push(s2); } }); dom = dominioCapa(def[0], arr); }
  const mezcla = (c, a) => { const m = /hsl\((\d+\.?\d*),(\d+\.?\d*)%,(\d+\.?\d*)%\)/.exec(c); return m ? `hsl(${m[1]},${Math.round(m[2] * .35)}%,${Math.round(m[3] * .8 + 10)}%)` : c; };
  gl.colorPlantas(p => {
    if (p.cod === mapaSt.sel) return '#E0442A';
    if (lote && p.lid !== lid) return mezcla(p.base);
    if (codsPlan.has(p.cod)) return '#E9B65A';
    if (lote && mapaSt.capa === 'marcas') { const m = marcaDe(p.cod); return m && ESTADOS_PLANTA[m.estado] ? ESTADOS_PLANTA[m.estado] : p.base; }
    const s2 = sups.get(p.lid); if (s2) { const v = s2.en(p.x, p.y); if (v != null) return rgbTxt(rampaSalud((v - dom[0]) / ((dom[1] - dom[0]) || 1), def[2], pal)); }
    return p.base; });
  gl.selPlanta(mapaSt.sel || null);
}
function nb113EnfocarLote(forzar) {
  const gl = NB113.gl, D = NB113.datos; if (!gl || !D) return; const id = mapaSt.loteId, o = D.dist.polys.get(id); if (!o) return;
  if (!forzar && NB113.foco === id) return; NB113.foco = id;
  const c = centroidePol(o.poly), b = cajaPts(o.poly), d = Math.hypot(b.x1 - b.x0, b.y1 - b.y0); NB113.sel = id; gl.select(id); NB113.claveTex = '';
  gl.flyTo(c[0], c[1], Math.max(45, d * (matchMedia('(max-width: 800px)').matches ? 1.75 : 1.35)), 60);
}
function nb113TarjetaPlanta(cod) {
  const c = document.getElementById('nb113-card'); if (!c) return; if (!cod) { nb113VerTarjeta(c, false); return; }
  const l = loteMapa(), g = l && geomLote(l), p = g && g.idx && g.idx.get(cod); if (!p) { nb113VerTarjeta(c, false); return; }
  const m = marcaDe(cod), D = NB113.datos, z = D ? D.H(p.x, p.y) : null;
  const filas = [['Surco', String(p.i)], ['Planta', String(p.j)], ['Estado', m ? esc(m.estado) : 'Sin marca'], ['Altitud', z != null ? num(Math.round(z)) + ' msnm' : '—']];
  c.innerHTML = `<div class="nb113-card-h"><b class="tnum">${esc(cod)}</b><button type="button" class="hi" aria-label="Cerrar" onclick="mapaSt.sel=null;renderPlantaSel();dibujarMapa();nb113TarjetaPlanta(null)">✕</button></div>
    <dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd class="tnum">${b}</dd></div>`).join('')}</dl>
    <button type="button" class="btn primary small" onclick="const e=document.getElementById('mp-planta');e&&e.scrollIntoView({behavior:'smooth',block:'center'})">Ver la ficha de la planta</button>`;
  nb113VerTarjeta(c, true);
}
function nb113Plano(on) { NB113.plano = on; try { localStorage.setItem('so-nb113-plano', on ? '1' : '0'); } catch (e) {} renderMapa(); }
try { NB113.plano = localStorage.getItem('so-nb113-plano') === '1'; } catch (e) {}

/* ---------- vista ---------- */
function nb113Host() {
  const wrap = document.getElementById('mapa-wrap'); if (!wrap) return null; let h = document.getElementById('nb113');
  if (!h) { h = document.createElement('div'); h.id = 'nb113'; h.className = 'nb113'; h.innerHTML = nb113HudHtml(); wrap.appendChild(h); nb113Enlazar(h); }
  return h;
}
function nb113HudHtml() {
  const b = (id, t, k, tit) => `<button type="button" class="hb" id="${id}" data-k="${k}" aria-pressed="false"${tit ? ` title="${tit}"` : ''}>${t}</button>`;
  return `<div class="gl-wrap" id="nb113-gl"></div>
  <div class="gl-load" id="nb113-load" hidden><div class="gl-load-in"><div class="nb113-ld-t" id="nb113-ld-t">Levantando la montaña</div><div class="nb113-ld-s" id="nb113-ld-s">Relieve, neblina y lotes…</div><div class="nb113-bar"><i id="nb113-bar"></i></div></div></div>
  <div class="hud" id="nb113-hud">
    <div class="hud-tl glass" id="nb113-tl"><button type="button" class="hb nb113-capasb" id="nb113-capasb" aria-expanded="false">Capas</button><div class="nb113-capas" id="nb113-capas">
      ${b('nb113-belt', 'Franja cafetera', 'belt', 'Franja cafetera 1.200–2.200 m')}${b('nb113-cont', 'Curvas de nivel', 'contour')}${b('nb113-mist', 'Neblina', 'mist')}${b('nb113-cloud', 'Nubes', 'clouds')}${b('nb113-lab', 'Etiquetas', 'labels')}${b('nb113-real', 'Relieve real', 'real', 'Relieve del satélite SRTM de la NASA en lugar de la maqueta sintética')}${b('nb113-spin', 'Girar', 'spin')}<button type="button" class="hb" id="nb113-plano" onclick="nb113Plano(true)">Ver en plano</button></div></div>
    <div class="hud-r glass"><button type="button" class="hi" id="nb113-in" aria-label="Acercar">+</button><button type="button" class="hi" id="nb113-out" aria-label="Alejar">−</button><button type="button" class="hi" id="nb113-tilt" aria-label="Inclinar o ver desde arriba">⦿</button><button type="button" class="hi" id="nb113-n" aria-label="Orientar al norte"><svg viewBox="0 0 24 24" width="20" height="20" id="nb113-comp"><path d="M12 3l4 9h-8z" fill="#E0442A"/><path d="M12 21l-4-9h8z" fill="currentColor" opacity=".45"/></svg></button><button type="button" class="hi" id="nb113-home" aria-label="Volver a la vista inicial">⤢</button></div>
    <div class="hud-b glass"><label><span>Hora</span><input type="range" id="nb113-hora" min="5.6" max="18.4" step=".1" aria-label="Hora del día"><b class="tnum" id="nb113-horav"></b></label><label><span>Relieve</span><input type="range" id="nb113-ex" aria-label="Exageración del relieve"><b class="tnum" id="nb113-exv"></b></label></div>
    <div class="hud-c glass tnum" id="nb113-cur">Mueva el cursor sobre el terreno</div>
    <div class="nb113-card glass" id="nb113-card" hidden></div>
  </div>`;
}
const nb113FmtH = v => String(Math.floor(v)).padStart(2, '0') + ':' + String(Math.round(v % 1 * 60) % 60).padStart(2, '0');
function nb113Enlazar(h) {
  const $q = id => h.querySelector('#' + id);
  $q('nb113-capasb').onclick = e => { const on = !h.classList.contains('capas-abiertas'); h.classList.toggle('capas-abiertas', on); e.currentTarget.setAttribute('aria-expanded', on); };
  h.querySelectorAll('.nb113-capas .hb').forEach(b => b.onclick = () => { const k = b.dataset.k, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    if (k === 'spin') { NB113.gl && NB113.gl.spin && NB113.gl.spin(on); return; } NB113.capas[k] = on; nb113Guardar();
    if (k === 'real') { NB113.clave = ''; dibujarMapa(); return; } NB113.gl && NB113.gl.setLayer(k, on); });
  $q('nb113-hora').oninput = e => { NB113.hora = +e.target.value; $q('nb113-horav').textContent = nb113FmtH(NB113.hora); NB113.gl && NB113.gl.setHour(NB113.hora); };
  $q('nb113-hora').onchange = nb113Guardar;
  $q('nb113-ex').oninput = e => { $q('nb113-exv').textContent = '×' + num(+e.target.value); };
  $q('nb113-ex').onchange = e => { NB113.exag[NB113.tipo === 'pais' ? 'pais' : 'finca'] = +e.target.value; nb113Guardar(); NB113.gl && NB113.gl.setExag(+e.target.value); };
  $q('nb113-in').onclick = () => NB113.gl && NB113.gl.zoom(.6); $q('nb113-out').onclick = () => NB113.gl && NB113.gl.zoom(1.65);
  $q('nb113-tilt').onclick = () => NB113.gl && NB113.gl.tilt(); $q('nb113-n').onclick = () => NB113.gl && NB113.gl.north(); $q('nb113-home').onclick = () => NB113.gl && NB113.gl.home();
}
function nb113PintarHud(tipo) {
  const h = document.getElementById('nb113'); if (!h) return; const $q = id => h.querySelector('#' + id);
  $q('nb113-belt').hidden = tipo !== 'pais'; $q('nb113-cloud').hidden = tipo !== 'pais'; $q('nb113-spin').hidden = tipo === 'pais';
  $q('nb113-real').hidden = tipo === 'pais' || !nb113RefFinca(fincaMapa()); $q('nb113-plano').hidden = mapaSt.modo !== 'lote'; $q('nb113-real').setAttribute('aria-pressed', !!NB113.capas.real);
  [['nb113-belt', 'belt'], ['nb113-cont', 'contour'], ['nb113-mist', 'mist'], ['nb113-cloud', 'clouds'], ['nb113-lab', 'labels']].forEach(([id, k]) => $q(id).setAttribute('aria-pressed', !!NB113.capas[k]));
  $q('nb113-spin').setAttribute('aria-pressed', 'false');
  const ex = $q('nb113-ex'); if (tipo === 'pais') { ex.min = 1; ex.max = 20; ex.step = 1; ex.value = NB113.exag.pais; } else { ex.min = 1; ex.max = 3; ex.step = .1; ex.value = NB113.exag.finca; }
  $q('nb113-exv').textContent = '×' + num(+ex.value); $q('nb113-hora').value = NB113.hora; $q('nb113-horav').textContent = nb113FmtH(NB113.hora);
  $q('nb113-cur').textContent = tipo === 'pais' ? 'Mueva el cursor sobre la cordillera' : 'Mueva el cursor sobre el terreno';
}
function nb113Carga(on, t, s, p) {
  const L = document.getElementById('nb113-load'); if (!L) return;
  if (on) { L.hidden = false; L.classList.remove('done'); if (t) document.getElementById('nb113-ld-t').textContent = t; if (s) document.getElementById('nb113-ld-s').textContent = s; document.getElementById('nb113-bar').style.width = (p || 8) + '%'; }
  else { L.classList.add('done'); setTimeout(() => { if (L.classList.contains('done')) L.hidden = true; }, 650); }
}
function nb113Soltar() { if (NB113.gl) { try { NB113.gl.dispose(); } catch (e) {} NB113.gl = null; } NB113.clave = ''; NB113.claveTex = ''; NB113.tipo = ''; NB113.sel = null; NB113.datos = null; }
function nb113Ocultar() {
  const v = document.getElementById('view-mapa'); if (v) v.classList.remove('nb113-on');
  const h = document.getElementById('nb113'); if (h) h.hidden = true; if (NB113.gl) { NB113.gen++; nb113Soltar(); }
}
function nb113Claves(f) {
  const dist = distribucionFinca(f.id); const ls = dist.lotes.map(l => [l.id, l.nombre, l.estado, l.variedadId, l.hectareas, l.fechaSiembra, l.diseno, dist.polys.get(l.id) && dist.polys.get(l.id).poly]);
  const falt = marcasPlanta.filter(m => m.estado === 'Faltante').length;
  const geo = JSON.stringify([f.id, f.geoRef, f.forma, f.puntos, f.alturas, f.vias, f.sombrio, ls, !!NB113.capas.real, falt]);
  const im = mapaSt.sat && f.sat ? !!sat105(f) : false;
  return { geo: String(hashTxt(geo)), tex: [mapaSt.capa, im, NB113.sel || ''].join('|') };
}
function nb113Mostrar(modo) {
  const view = document.getElementById('view-mapa'), h = nb113Host(); if (!h) return; view.classList.add('nb113-on'); h.hidden = false;
  const vacio = document.getElementById('mapa-vacio'); if (vacio) vacio.hidden = true;
  if (modo === 'pais') { if (NB113.tipo !== 'pais') nb113Pais(); else nb113PinesPais(); return; }
  const f = fincaMapa(); if (!f || !lotesDeFinca(f.id).length) { nb113Ocultar(); _dibujarMapa113(); return; }
  const k = nb113Claves(f);
  const hp = document.getElementById('nb113-plano'); if (hp) hp.hidden = mapaSt.modo !== 'lote';
  if (NB113.tipo === 'finca' && NB113.clave === f.id + ':' + k.geo) {
    nb113Vista();
    if (NB113.claveTex !== k.tex && NB113.datos && !NB113.retex) { NB113.claveTex = k.tex; NB113.retex = setTimeout(() => { NB113.retex = null; if (!NB113.gl || !NB113.datos) return;
      const t = nb113Textura(NB113.datos, { tx: NB113.datos.tx, movil: NB113.datos.movil, capa: mapaSt.capa, sel: NB113.sel }); NB113.gl.setTexture(t.cv); }, 60); }
    return;
  }
  nb113Finca(f, k);
}
async function nb113Finca(f, k) {
  const gen = ++NB113.gen; nb113Soltar(); NB113.tipo = 'finca'; NB113.clave = f.id + ':' + k.geo; NB113.claveTex = k.tex;
  nb113PintarHud('finca'); nb113VerTarjeta(document.getElementById('nb113-card'), false);
  nb113Carga(true, 'Levantando la montaña', nb113RefFinca(f) ? 'Relieve real de la zona, lotes y neblina…' : 'Relieve, lotes y neblina…', 12);
  try {
    const movil = matchMedia('(max-width: 800px)').matches, tx = movil ? 1024 : 1536;
    const [mod, D] = await Promise.all([nb113Modulo(), (async () => { await new Promise(r => setTimeout(r, 30)); return nb113ArmarFinca(f, { tx, movil, capa: mapaSt.capa, sel: null }); })()]);
    if (gen !== NB113.gen) return; document.getElementById('nb113-bar').style.width = '78%';
    D.tx = tx; D.movil = movil; NB113.datos = D; NB113.sel = null;
    const gl = await mod.createFinca(document.getElementById('nb113-gl'), D, { hour: NB113.hora, exag: NB113.exag.finca, contour: NB113.capas.contour,
      onSelect: id => nb113ElegirLote(id), onPlant: cod => nb113ElegirPlanta(cod), onPick: (x, y) => { const l = D.dist.lotes.find(l => activo(l) && D.dist.polys.get(l.id) && dentroPol(x, y, D.dist.polys.get(l.id).poly)); if (l) nb113ElegirLote(l.id); else nb113Tarjeta(null); },
      onCursor: (x, y, z) => { const c = document.getElementById('nb113-cur'); if (!c) return; const ref = nb113RefFinca(f); const ll = ref ? desproyectar(x, y, ref) : null; c.textContent = (ll ? num(redondear(ll[0], 5)) + ', ' + num(redondear(ll[1], 5)) + ' · ' : '') + num(Math.round(z)) + ' msnm'; },
      onFrame: () => { const c = document.getElementById('nb113-comp'); if (c && NB113.gl) c.style.transform = 'rotate(' + (NB113.gl.heading() * 180 / Math.PI) + 'deg)'; } });
    if (gen !== NB113.gen) { gl.dispose(); return; }
    NB113.gl = gl; NB113.claveCol = ''; NB113.foco = null; ['mist', 'labels'].forEach(k2 => gl.setLayer(k2, !!NB113.capas[k2])); if (NB113.sel) gl.select(NB113.sel);
    nb113Carga(false); nb113Vista(true); renderLeyenda();
  } catch (e) { dlog('✗ mapa 3D estilo Neblina: ' + (e && e.message), 'err'); if (gen !== NB113.gen) return; NB113.falla = true; nb113Carga(false); nb113Ocultar(); _dibujarMapa113(); renderLeyenda(); }
}
function nb113Vista(nuevo) {
  if (!NB113.gl || NB113.tipo !== 'finca') return;
  if (mapaSt.modo === 'lote') { nb113EnfocarLote(nuevo); if (mapaSt.sel) nb113TarjetaPlanta(mapaSt.sel); else { const c = document.getElementById('nb113-card'); if (c && !c.hidden && /Abrir el lote/.test(c.innerHTML)) nb113VerTarjeta(c, false); } }
  else if (NB113.foco) { NB113.foco = null; NB113.sel = null; NB113.gl.select(null); NB113.claveTex = ''; NB113.gl.home(); nb113Tarjeta(null); }
  nb113ColorPlantas();
}
function nb113ElegirPlanta(cod) {
  const D = NB113.datos, p = D && D.plantas.find(q => q.cod === cod); if (!p) return;
  if (mapaSt.modo !== 'lote' || mapaSt.loteId !== p.lid) { mapaSt.loteId = p.lid; mapaSt.modo = 'lote'; mapaSt.sel = cod; mapaSt.planId = null; renderMapa(); }
  else seleccionarPlanta(cod);
  nb113TarjetaPlanta(cod);
}
function nb113ElegirLote(id) {
  const l = lotes.find(x => x.id === id); if (!l || !NB113.gl) return; NB113.sel = id; mapaSt.loteId = id; const sel = document.getElementById('mp-lote'); if (sel) sel.value = id;
  NB113.gl.select(id); const D = NB113.datos, o = D && D.dist.polys.get(id); if (o) { const c = centroidePol(o.poly), b = cajaPts(o.poly); NB113.gl.flyTo(c[0], c[1], Math.max(90, Math.hypot(b.x1 - b.x0, b.y1 - b.y0) * (matchMedia('(max-width: 800px)').matches ? 3.6 : 2.8))); }
  NB113.claveTex = ''; nb113Mostrar('3d'); nb113Tarjeta(l); try { renderInfoLote(); } catch (e) {}
}
function nb113VerTarjeta(c, on) { c.hidden = !on; const h = document.getElementById('nb113'); if (h) h.classList.toggle('con-tarjeta', on); }
function nb113Tarjeta(l) {
  const c = document.getElementById('nb113-card'); if (!c) return; if (!l) { nb113VerTarjeta(c, false); return; }
  const g = geomLote(l), ha = (g && g.ha) || n0(l.hectareas); const v = (typeof variedades !== 'undefined' ? variedades : []).find(x => x.id === l.variedadId);
  const T = NB113.datos; const o = T && T.dist.polys.get(l.id), z = o ? T.H(...centroidePol(o.poly)) : null;
  const filas = [['Variedad', v ? esc(v.nombre) : '—'], ['Área', ha ? num(redondear(ha, 2)) + ' ha' : '—'], ['Plantas', g ? num(g.total) : '—'], ['Pendiente', g ? num(Math.round(g.pend)) + ' %' : '—'], ['Altitud', z != null ? num(Math.round(z)) + ' msnm' : '—']];
  c.innerHTML = `<div class="nb113-card-h"><b>${esc(l.nombre)}</b><button type="button" class="hi" aria-label="Cerrar" onclick="nb113Tarjeta(null)">✕</button></div>
    <dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd class="tnum">${b}</dd></div>`).join('')}</dl>
    <button type="button" class="btn primary small" onclick="abrirLoteEnMapa('${l.id}')">Abrir el lote y sus plantas</button>`;
  nb113VerTarjeta(c, true);
}

/* ---------- Colombia: el mapa de Neblina con las fincas ---------- */
function nb113FincasGeo() { return fincas.filter(f => activo(f) || f.id === mapaSt.fincaId).map(f => ({ f, ll: nb113LLFinca(f) })).filter(x => x.ll); }
function nb113PinesPais() {
  if (!NB113.gl || NB113.tipo !== 'pais') return; const fs = nb113FincasGeo(); const k = JSON.stringify(fs.map(x => [x.f.id, x.f.nombre, x.ll, x.f.altitud, x.f.municipio, x.f.id === mapaSt.fincaId]));
  if (k === NB113.clave) return; NB113.clave = k;
  NB113.gl.setPins(fs.map(({ f, ll }) => ({ id: f.id, lon: ll.lon, lat: ll.lat, label: f.nombre || 'Finca', sub: [f.municipio, n0(f.altitud) ? num(Math.round(n0(f.altitud))) + ' msnm' : ''].filter(Boolean).join(' · '), top: true, color: f.id === mapaSt.fincaId ? '#E0442A' : '#ff8a6b', size: .02 })));
  NB113.gl.select(mapaSt.fincaId);
}
async function nb113Pais() {
  const gen = ++NB113.gen; nb113Soltar(); NB113.tipo = 'pais'; nb113PintarHud('pais'); nb113VerTarjeta(document.getElementById('nb113-card'), false);
  nb113Carga(true, 'Levantando la cordillera', 'Descargando relieve y textura…', 4);
  try {
    const mod = await nb113Modulo(); if (gen !== NB113.gen) return;
    const gl = await mod.createNational(document.getElementById('nb113-gl'), { hour: NB113.hora, exag: NB113.exag.pais, belt: NB113.capas.belt,
      onProgress: (g, t) => { const b = document.getElementById('nb113-bar'); if (b) b.style.width = Math.min(100, g / t * 100) + '%'; const s = document.getElementById('nb113-ld-s'); if (s) s.textContent = num(redondear(g / 1048576, 1)) + ' de ' + num(redondear(t / 1048576, 1)) + ' MB'; },
      onSelect: id => nb113ElegirFinca(id), onBackground: () => nb113TarjetaFinca(null),
      onCursor: (lo, la, hh) => { const c = document.getElementById('nb113-cur'); if (c) c.textContent = num(redondear(la, 3)) + ', ' + num(redondear(lo, 3)) + ' · ' + (hh > 0 ? num(Math.round(hh)) + ' msnm' : 'mar'); },
      onFrame: () => { const c = document.getElementById('nb113-comp'); if (c && NB113.gl) c.style.transform = 'rotate(' + (NB113.gl.heading() * 180 / Math.PI) + 'deg)'; } });
    if (gen !== NB113.gen) { gl.dispose(); return; }
    NB113.gl = gl; NB113.clave = ''; ['mist', 'clouds', 'labels', 'contour', 'belt'].forEach(k => gl.setLayer(k, !!NB113.capas[k])); nb113PinesPais(); nb113Carga(false);
    const fs = nb113FincasGeo(), mia = fs.find(x => x.f.id === mapaSt.fincaId) || fs[0];
    if (mia) setTimeout(() => { if (NB113.gl === gl) { gl.flyTo(mia.ll.lon, mia.ll.lat, 260); nb113TarjetaFinca(mia.f); } }, 900); else nb113TarjetaFinca(null, true);
    renderLeyenda();
  } catch (e) { dlog('✗ mapa de Colombia: ' + (e && e.message), 'err'); if (gen !== NB113.gen) return; NB113.falla = true; nb113Carga(false); nb113Ocultar(); mapaSt.modo = 'finca'; renderMapa(); }
}
function nb113ElegirFinca(id) { const x = nb113FincasGeo().find(q => q.f.id === id); if (!x || !NB113.gl) return; NB113.gl.select(id); NB113.gl.flyTo(x.ll.lon, x.ll.lat, 120); nb113TarjetaFinca(x.f); }
function nb113TarjetaFinca(f, sinGeo) {
  const c = document.getElementById('nb113-card'); if (!c) return;
  if (sinGeo) { c.innerHTML = `<div class="nb113-card-h"><b>Ubique su finca</b></div><p>Guarde la latitud y la longitud de la finca, o su límite con el GPS, para verla sobre la cordillera.</p><button type="button" class="btn primary small" onclick="mapaModo('finca');abrirEditorForma('finca')">Límite y puntos de la finca</button>`; nb113VerTarjeta(c, true); return; }
  if (!f) { nb113VerTarjeta(c, false); return; }
  const ls = lotesDeFinca(f.id), ha = ls.reduce((s, l) => s + n0(l.hectareas), 0);
  const filas = [['Lugar', esc([f.vereda, f.municipio, f.departamento].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ') || '—')], ['Altitud', n0(f.altitud) ? num(Math.round(n0(f.altitud))) + ' msnm' : '—'], ['Lotes', ls.length + (ha ? ' · ' + num(redondear(ha, 2)) + ' ha' : '')]];
  c.innerHTML = `<div class="nb113-card-h"><b>${esc(f.nombre || 'Finca')}</b><button type="button" class="hi" aria-label="Cerrar" onclick="nb113TarjetaFinca(null)">✕</button></div>
    <dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <button type="button" class="btn primary small" onclick="mapaSt.fincaId='${f.id}';mapaModo('3d')">Ver la finca en 3D</button>`;
  nb113VerTarjeta(c, true);
}

/* ---------- enganche con la vista Mapa ---------- */
const _dibujarMapa113 = dibujarMapa;
dibujarMapa = function () {
  const m = mapaSt.modo;
  const lote3d = m === 'lote' && !NB113.plano && (() => { const l = loteMapa(); return !!(l && geomLote(l)); })();
  if ((m === '3d' || m === 'pais' || lote3d) && nb113Puede()) { try { nb113Mostrar(m === 'lote' ? '3d' : m); nb113Boton3D(); return; } catch (e) { dlog('✗ mapa 3D: ' + e.message, 'err'); NB113.falla = true; } }
  nb113Boton3D();
  nb113Ocultar(); if (m === 'pais') { mapaSt.modo = 'finca'; setTimeout(renderMapa, 0); return; }
  return _dibujarMapa113.apply(this, arguments);
};
function nb113Boton3D() {
  const z = document.querySelector('#mapa-wrap .mapa-zoom'); if (!z) return; let b = document.getElementById('nb113-a3d');
  if (!b) { b = document.createElement('button'); b.id = 'nb113-a3d'; b.className = 'icon-btn'; b.type = 'button'; b.textContent = '3D'; b.style.fontSize = '12px'; b.style.fontWeight = '700'; b.setAttribute('aria-label', 'Ver el lote en 3D'); b.onclick = () => nb113Plano(false); z.appendChild(b); }
  b.hidden = !(mapaSt.modo === 'lote' && NB113.plano && nb113Puede());
}
const _renderMapa113 = renderMapa;
renderMapa = function () {
  if (!NB113.inicio) { NB113.inicio = true; if (mapaSt.modo === 'finca' && nb113Puede()) mapaSt.modo = '3d'; }
  if (mapaSt.modo === 'pais' && !nb113Puede()) mapaSt.modo = 'finca';
  const r = _renderMapa113.apply(this, arguments);
  const v = document.getElementById('view-mapa'); if (v) { v.dataset.modo = mapaSt.modo; v.classList.toggle('nb113-ok', nb113Puede()); }
  document.querySelectorAll('#mp-modos button').forEach(b => { const on = b.dataset.m === mapaSt.modo; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  return r;
};
const _leyenda113 = renderLeyenda;
renderLeyenda = function () {
  _leyenda113.apply(this, arguments);
  const lote3d = mapaSt.modo === 'lote' && !NB113.plano && NB113.tipo === 'finca';
  if (!((mapaSt.modo === '3d' || mapaSt.modo === 'pais' || lote3d) && nb113Puede())) return;
  const host = document.getElementById('mp-leyenda'); if (!host) return;
  const movil = matchMedia('(hover: none)').matches;
  if (mapaSt.modo === 'pais') { host.innerHTML = `<span class="lg"><i style="background:#E0442A"></i>Su finca</span><span class="lg"><i style="background:#e9b65a"></i>Franja cafetera 1.200–2.200 m</span><span class="nota">${movil ? 'Un dedo mueve · dos dedos acercan y giran' : 'Arrastre para mover · clic derecho para girar · rueda para acercar'} · Relieve sintético de Colombia, el mismo de Neblina</span>`; return; }
  const D = NB113.datos; const src = !D ? '' : { srtm: 'Relieve real de la zona: modelo SRTM de la NASA (Terrain Tiles, AWS Open Data)', 'srtm+gps': 'Relieve real: modelo SRTM de la NASA y ' + puntosAltitud(D.f.id).length + ' puntos medidos con GPS', gps: 'Relieve de ' + puntosAltitud(D.f.id).length + ' puntos con GPS; alrededor, estimado', estimado: 'Relieve estimado con la pendiente de cada lote (sin coordenadas ni puntos con GPS)', sintetico: 'Maqueta sintética: la ladera de sus lotes dentro de un valle de montaña como el de Neblina' }[D.fuente];
  const nota = `<span class="nota">${movil ? 'Un dedo gira · dos dedos acercan y mueven · toque ' + (lote3d ? 'un cafeto' : 'un lote') : 'Arrastre para girar · clic derecho para mover · rueda para acercar · clic en ' + (lote3d ? 'un cafeto' : 'un lote')}${src ? ' · ' + src : ''}</span>`;
  host.innerHTML = host.innerHTML.replace(/<span class="nota">[\s\S]*?<\/span>\s*$/, '') + nota;
};
// el lote elegido en la lista también se ve en el 3D
const _cambiarLote113 = mapaCambiarLote;
mapaCambiarLote = function (id) { if (mapaSt.modo === '3d' && NB113.gl && NB113.tipo === 'finca') { nb113ElegirLote(id); return; } return _cambiarLote113.apply(this, arguments); };
// la textura realista que se termina de pintar en segundo plano, o una imagen satelital nueva, refrescan el 3D
document.addEventListener('visibilitychange', () => { if (!document.hidden && NB113.gl && mapaSt.modo === '3d') nb113Mostrar('3d'); });
