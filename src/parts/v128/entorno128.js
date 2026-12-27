/* ---------- v128 · Entorno de El Tesoro (adenda de Omar, 26 dic: 13 vistas de Google Earth, posición aproximada ±10–20 m) ----------
   Vía sur que gira al norte por el oriente del lote y su ramal al oriente, entrada al patio con casita, potrero con dos casas al nororiente,
   casa con camino al norte que sube a la vía, dos casas sobre la vía al suroccidente, sombrío cerrado de guamos al occidente y al sur del lote,
   café a la vista con pocos árboles al oriente y la cuchilla al norte. Coordenadas en metros MAGNA-SIRGAS Bogotá desde el origen de la maqueta de referencia. */
const ENT128 = {
  E0: 1107867.964, N0: 1190448.863,
  lote: [[-71.43, 17.56], [-61.68, 25.75], [-40.31, 33], [-29.94, 39.39], [-20.46, 41.88], [9.84, 35.94], [36.87, 26.89], [39.76, 15.55], [56.03, 0.79], [76.14, -24.34], [76.76, -27.33], [74.56, -28.8], [66.38, -28.53], [51.72, -30.47], [44.95, -33.8], [31.19, -36.75], [15.91, -37.5], [9.42, -36.44], [-7.62, -31.84], [-21.45, -31.34], [-31.43, -31.98], [-35.89, -31.14]],
  plano: { a: 1964.3084237053267, b: -0.018767887994419093, c: 0.2725167214014594 },
  oeste: [[-330, -108], [-255, -86], [-190, -66], [-130, -52], [-82, -43], [-55, -38.5]],
  este: [[86, -35], [100, -43], [122, -48], [146, -45], [163, -30], [170, -5], [166, 25], [154, 55], [138, 88], [124, 125], [112, 170], [104, 230], [100, 330]],
  ramal: [[163, -30], [200, -39], [250, -53], [330, -72], [420, -90]], patio: [[97, -41], [99.5, -31], [100.5, -21], [100, -13]], norte: [[-14, 62], [8, 77], [48, 96], [88, 116], [124, 125]],
  casas: [[104, -12, 6, 4.5, 25, '#e8e6e0'], [97, 46, 10, 6, -10, '#4d6d98'], [116, 33, 8, 5, 12, '#cfccc4'], [-17, 66, 9, 6, 4, '#b3aea4'], [-9, 61, 4.5, 3, 4, '#b3aea4'], [-95, -33, 8, 6, -8, '#56718f'], [-107, -38, 7, 5, -12, '#9c5a3e']],
  claros: [[100, -14, 12], [-17, 65, 9], [-98, -35, 9], [106, 40, 10]], potrero: [114, 44, 44, 31],
  control: { lat: 6 + 19 / 60 + 3.23 / 3600, lon: -(73 + 6 / 60 + 9.5 / 3600), z: 1963.91 } };
const hashE128 = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const segD128 = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y); };
const polyD128 = (x, y, P) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, segD128(x, y, P[i], P[(i + 1) % P.length])); return m; };
function crs128(c, paso) { const out = []; for (let i = 0; i < c.length - 1; i++) { const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)]; const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / paso));
  for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } } out.push(c[c.length - 1]); return out; }
/* De la maqueta de referencia (metros planos desde su origen) a las coordenadas de la finca en la app */
function aApp128(f) { const ref = f.geoRef; const P = tmInv128 && magna128('bogota'); return q => { const ll = tmInv128(P, ENT128.E0 + q[0], ENT128.N0 + q[1]); const r = proyectarLL(ll[0], ll[1], ref); return [redondear(r[0], 2), redondear(r[1], 2)]; }; }
function entornoTesoro128(f) { if (!f || !f.geoRef) return null; const A = aApp128(f), L = ENT128.lote;
  // la vía del lindero sur va 3,1 m por fuera del lote, del esquinero 4 al 3
  const off = i => { const a = L[(i - 1 + L.length) % L.length], b = L[(i + 1) % L.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const n = Math.hypot(nx, ny); nx /= n; ny /= n; if (dentroPol(L[i][0] + nx * 2, L[i][1] + ny * 2, L)) { nx = -nx; ny = -ny; } return [L[i][0] + nx * 3.1, L[i][1] + ny * 3.1]; };
  const sur = []; for (let i = 10; i <= 21; i++) sur.push(off(i)); sur.reverse();
  const via = (c, ancho, nombre) => ({ pts: crs128(c, 1.5).map(A), ancho, nombre, ge128: true });
  const vias = [via(ENT128.oeste.concat(sur).concat(ENT128.este), 4.8, 'Vía'), via(ENT128.ramal, 4.4, 'Ramal al oriente'), via(ENT128.patio, 3.2, 'Entrada al patio'), via(ENT128.norte, 3, 'Camino del norte')];
  const casas = ENT128.casas.map(([x, y, w, d, rot, techo]) => { const p = A([x, y]); return { x: p[0], y: p[1], w, d, rot: rot * Math.PI / 180, techo, tipo: 'casa vecina' }; });
  // sombrío del lote: cerrado al occidente y al sur, pocos árboles al oriente
  const S = []; const poner = (n, minD, tipo, pred) => { let k = 0; for (let i = 0; i < 4000 && k < n; i++) { const x = -80 + hashE128(i, tipo.length * 3.1) * 150, y = -34 + hashE128(tipo.length * 1.7, i) * 88;
    if (!dentroPol(x, y, L) || polyD128(x, y, L) < 1.5 || !pred(x)) continue; if (S.some(s => Math.hypot(s[0] - x, s[1] - y) < minD)) continue; S.push([x, y, tipo]); k++; } };
  poner(48, 6, 'guamo', x => x < 14); poner(7, 11, 'guamo', x => x >= 14); poner(44, 4.2, 'platano', x => x < 14); poner(16, 6, 'platano', x => x >= 14);
  const sombrio = S.map(([x, y, tipo]) => { const p = A([x, y]); return { x: p[0], y: p[1], tipo, r: tipo === 'guamo' ? redondear(3.6 + 1.6 * hashE128(x, y), 1) : 1.8 }; });
  const claros = ENT128.claros.map(([x, y, r]) => A([x, y]).concat([r])); const pc = A([ENT128.potrero[0], ENT128.potrero[1]]);
  const c0 = A([0, 0]); return { fuente: 'Vistas de Google Earth del 26 dic 2026, posición aproximada (±10 a 20 m)', o: c0, vias, casas, sombrio, claros, potrero: [pc[0], pc[1], ENT128.potrero[2], ENT128.potrero[3]], cuchilla: true, control: ENT128.control, actualizado: hoyLocal() }; }
function ponerEntorno128(fid) { const f = fincas.find(x => x.id === fid); const e = entornoTesoro128(f); if (!e) { toast('Primero guarde el lindero de la finca.', 'err'); return false; }
  f.entorno128 = e; registrarCambio('finca', f.id, f.nombre, 'Entorno', '4 vías, 7 casas, ' + e.sombrio.length + ' árboles de sombrío y la cuchilla al norte, de Google Earth'); guardarEstado(); try { geoLimpiarCache(); } catch (x) {} return true; }
function controlTesoro128(f) { const e = f && f.entorno128; if (!e || !e.control || !f.geoRef) return null; const q = proyectarLL(e.control.lat, e.control.lon, f.geoRef); let z = null; try { z = terrenoFinca(f.id).z(q[0], q[1]); } catch (x) {} return z == null ? null : { ge: e.control.z, app: z, d: z - e.control.z }; }

/* ---------- En la maqueta 3D ---------- */
// la cuchilla al norte y el relieve lejano de la referencia, empalmados con el terreno medido de la finca
(function () { const _s = nb113Sintetico; nb113Sintetico = function (f, T, E, cx, cy, N) { const r = _s.apply(this, arguments); const e = f && f.entorno128; if (!e || !e.cuchilla) return r;
  try { const PL = ENT128.plano, o = e.o, fade = 95, Tc = T.z(cx, cy);
    const Hn = (x, y) => { const X = x - o[0], Y = y - o[1]; const pz = PL.a + PL.b * X + PL.c * Y; let h = pz + 30 * N.fbm(X / 340 + 3.1, Y / 340 + 7.7, 4) + 7 * N.fbm(X / 95 + 11, Y / 95 + 2, 3) - 16 * Math.exp(-((X + 300) ** 2) / (2 * 95 ** 2)) - 12 * Math.exp(-((X - 330) ** 2 + (Y + 40) ** 2) / (2 * 120 ** 2));
      const yc = 190 + .12 * X, rz = 2034 - Math.min(260, .0016 * (Y - yc) ** 2), k = 10, hm = Math.max(k - Math.abs(pz - rz), 0) / k, smin = Math.min(pz, rz) - hm * hm * k * .25; return h + (smin - pz); };
    const w = (x, y) => { const dx = Math.max(E.x0 - 12 - x, 0, x - E.x1 - 12), dy = Math.max(E.y0 - 12 - y, 0, y - E.y1 - 12), d = Math.hypot(dx, dy); return d >= fade ? 0 : .5 + .5 * Math.cos(Math.PI * d / fade); };
    const Tz = (x, y) => T.z(Math.max(T.caja.x0, Math.min(T.caja.x1, x)), Math.max(T.caja.y0, Math.min(T.caja.y1, y)));
    const H = (x, y) => { const k = w(x, y); if (k >= 1) return T.z(x, y); const hn = Hn(x, y); return k ? hn + k * (Tz(x, y) - hn) : hn; };
    void Tc; return Object.assign({}, r, { H, fuente: 'gps + Google Earth' }); } catch (x) { return r; } }; })();
// casas con su tamaño y techo
(function () { const _a = nb113ArmarFinca; nb113ArmarFinca = async function (f, opts) { const D = await _a.apply(this, arguments); try { const e = f.entorno128; if (e && e.casas) D.puntos = (D.puntos || []).concat(e.casas.map(c => ({ nombre: '', tipo: 'casa', x: c.x, y: c.y, w: c.w, d: c.d, rot: c.rot, techo: c.techo }))); } catch (x) {} return D; }; })();
(function () { const _k = nb113Claves; nb113Claves = function (f) { const k = _k.apply(this, arguments); try { if (f.entorno128) k.geo = String(hashTxt(k.geo + '|e' + f.entorno128.actualizado + f.entorno128.sombrio.length)); } catch (x) {} return k; }; })();
// vías, patios, potrero y sombrío sobre la textura
(function () { const _n = nb113Encima; nb113Encima = function (D, opts, ctx, P, poly, forma) { const e = D.f && D.f.entorno128; if (!e) return _n.apply(this, arguments);
  const mpp = arguments[7]; try { ctx.save(); const blando = (x, y, rx, ry, col, a) => { const c = P(x, y); const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], rx / mpp); g.addColorStop(0, col.replace('A', a)); g.addColorStop(.78, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
      ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, ry / rx); ctx.translate(-c[0], -c[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1], rx / mpp, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
    if (e.potrero) blando(e.potrero[0], e.potrero[1], e.potrero[2], e.potrero[3], 'rgba(122,142,72,A)', .78);
    (e.claros || []).forEach(([x, y, r]) => blando(x, y, r, r, 'rgba(146,122,90,A)', .9)); ctx.restore(); } catch (x) {}
  const r = _n.apply(this, arguments);
  try { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; (e.vias || []).forEach(v => { [[1.5, 'rgba(60,48,30,.45)'], [1, '#B79A6A'], [.55, '#CDB386']].forEach(([m, col]) => { ctx.beginPath(); v.pts.forEach((q, k) => { const p = P(q[0], q[1]); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.4, v.ancho * m / mpp); ctx.stroke(); }); });
    if (forma) { poly(ctx, forma); ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore();
    (e.sombrio || []).forEach(t => r.arboles.push({ x: t.x, y: t.y, r: t.r, alto: t.tipo === 'platano' ? 3.6 : null, col: t.tipo === 'platano' ? '#5f8a3a' : '#2f5a2c' })); } catch (x) { dlog('✗ entorno 3D: ' + x.message, 'err'); }
  return r; }; })();
