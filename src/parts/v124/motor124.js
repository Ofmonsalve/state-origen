/* ================= v124 · Motor de planeación con riesgo y renovación óptima =================
   Un solo motor de funciones puras (no toca la pantalla) que usan Diseño y Renovación:
   · producción por fase (siembra, zoca, poda pulmón, esqueletamiento) y número de cosecha, con sitios perdidos que crecen con la edad;
   · calibración bayesiana de cada lote con sus cosechas registradas (forma cerrada);
   · Monte Carlo reproducible (xoshiro128**, semilla) de precio con reversión a la media, clima con año malo, jornal y éxito biológico,
     con números aleatorios comunes: todas las alternativas se miden con las mismas trayectorias;
   · indicadores: VPN con valor terminal, valor anual equivalente, TIR modificada, P10, P50, P90, probabilidad de pérdida y CVaR 5 %;
   · política óptima de cada unidad por programación dinámica (iteración de valores): cuándo y cómo intervenir;
   · plan de toda la finca por ramificación y acotamiento con límites de área fuera de producción, inversión y caja, neutral o con aversión al riesgo;
   · puntos de indiferencia por bisección. Todo corre en el teléfono, sin servicios pagos. */
function motor124() {
  /* ---- números aleatorios ---- */
  function sm(s) { return function () { s = (s + 0x9E3779B9) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 16), 0x85EBCA6B) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xC2B2AE35) >>> 0; return (z ^ (z >>> 16)) >>> 0; }; }
  function rng(seed) { const g = sm(seed >>> 0); let a = g(), b = g(), c = g(), d = g(); if (!(a | b | c | d)) a = 1;
    const rotl = (x, k) => (x << k) | (x >>> (32 - k));
    return function () { const r = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0; const t = b << 9; c ^= a; d ^= b; b ^= c; a ^= d; c ^= t; d = rotl(d, 11); return r / 4294967296; }; }
  function normal(r) { let u = 0; while (u <= 1e-12) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  function tri(r, a, m, b) { const u = r(), f = (m - a) / ((b - a) || 1); return u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); }
  function gamma(r, k) { if (k < 1) return gamma(r, k + 1) * Math.pow(r(), 1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normal(r); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r(); if (u < 1 - 0.0331 * x * x * x * x || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  function beta(r, media, disp) { media = Math.min(0.999, Math.max(0.001, media)); const k = Math.max(2, disp || 40); const a = media * k, b = (1 - media) * k; const x = gamma(r, a), y = gamma(r, b); return x / (x + y); }
  function hashS(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---- producción ---- */
  const FASES = { siembra: [0, 0.45, 1, 0.9, 0.75, 0.6], zoca: [0, 0.7, 1, 0.85, 0.7, 0.55], pulmon: [0.85, 0.7], esqueleto: [0.8, 0.65] };
  function indice(P, fase, k) { const T = (P.fases || FASES)[fase] || FASES.siembra; if (k < T.length) return T[k]; let v = T[T.length - 1]; for (let i = T.length; i <= k; i++) v *= P.declive; return Math.max(P.idxMin, v); }
  const ACCIONES = ['mantener', 'zoca', 'pulmon', 'esqueleto', 'siembra'];
  function permitida(P, s, a) {
    if (a === 'mantener') return true; if (s.fase === 'vacio') return a === 'siembra';
    if (a === 'siembra') return s.k >= 2 || s.perd >= P.perdMax;
    if (a === 'zoca') return s.z < P.zocasMax && s.perd < P.perdMax && s.k >= 3;
    if (a === 'pulmon' || a === 'esqueleto') return s.fase !== 'pulmon' && s.fase !== 'esqueleto' && s.perd < P.perdMax && s.k >= 4 && s.z < P.zocasMax;   // solo tras 3 cosechas o más; no sostiene la producción, así que cuenta como corte
    return false; }
  /* Un año: aplica la acción al empezar el año, produce, cobra y envejece. d = sorteo del año (precio, clima, jornal, éxito). */
  function anio(P, U, s, a, d) {
    s = Object.assign({}, s); let inv = 0; const J = P.jornal * d.jf, H = U.ha;
    if (a === 'zoca') { inv += H * P.zocaJornalesHa * J + s.plantas * P.zocaPlanta; s.fase = 'zoca'; s.k = 0; s.z++; s.perd = Math.min(0.9, s.perd + (1 - d.prend) * (1 - s.perd)); }
    else if (a === 'pulmon') { inv += H * P.pulmonJornalesHa * J + s.plantas * P.pulmonPlanta; s.fase = 'pulmon'; s.k = 0; s.z++; s.perd = Math.min(0.9, s.perd + (P.vigorPulmon || 0.05)); }
    else if (a === 'esqueleto') { inv += H * P.esqJornalesHa * J + s.plantas * P.esqPlanta; s.fase = 'esqueleto'; s.k = 0; s.z++; s.perd = Math.min(0.9, s.perd + (P.vigorEsq || 0.06)); }
    else if (a === 'siembra') { const D = U.diseno; const pl = Math.round(D.dens * H * D.areaUtil); inv += pl * D.costoPlanta * (1 + d.mort * 0.6) + pl * J / P.siembraPlantasJornal + H * (D.jornalesHa + (s.fase === 'vacio' ? 0 : P.arranqueJornalesHa)) * J + pl * P.levantePorPlanta * 0.5 + (s.fase === 'vacio' ? H * (U.adecuacionHa || 0) + (U.tierraCompra || 0) : 0);
      s.fase = 'siembra'; s.k = -(D.retraso || 0); s.z = 0; s.perd = Math.min(0.5, d.mort * 0.3); s.plantas = pl; s.picoHa = D.picoHa; s.res = D.res; s.prima = D.prima || 0; s.sembrada = 1; }
    if (s.fase === 'siembra' && s.k === 1) inv += s.plantas * P.levantePorPlanta * 0.5;
    if (s.fase === 'vacio') { s.k++; return { s, kg: 0, ingreso: 0, costo: (U.arriendo && s.sembrada ? U.arriendo : 0), inv, neto: -inv, fuera: 0, idx: 0 }; }
    const i = s.k < 0 ? 0 : indice(P, s.fase, s.k); const vivas = 1 - s.perd;
    const kg = s.picoHa * H * i * vivas * d.theta * d.eps;
    const ingreso = kg / 125 * d.precio * (1 + (s.prima || 0));
    let costo = (P.sostenimientoHa * d.jf + P.adminHa) * H * (i > 0 ? 1 : 0.6) + s.plantas * vivas * P.insumosPorPlanta * d.cf * (i > 0 ? 1 : 0.5) + kg * P.factorCereza * P.tarifaKgCereza * d.jf + kg * P.beneficioKg;
    if (!s.res) costo += P.controlRoyaHa * H; if (U.arriendo && (U.tierraCompra == null)) costo += U.arriendo;
    s.k++; s.perd = Math.min(0.9, s.perd + P.perdAnual * (s.fase === 'siembra' && s.k <= 2 ? 0.3 : 1));
    return { s, kg, ingreso, costo, inv, neto: ingreso - costo - inv, fuera: i === 0 ? H : 0, idx: i };
  }

  /* ---- sorteos del escenario ω (comunes a todas las alternativas) ---- */
  function escenarios(P, N, H, seed) {
    const out = []; for (let w = 0; w < N; w++) { const r = rng(hashS(seed + '|' + w)); let x = Math.log(P.precio0), jf = 1, cf = 1; const pr = [], ep = [], j = [], c = [];
      for (let t = 0; t < H; t++) { pr.push(Math.exp(x)); x = x + P.kappa * (Math.log(P.precioLargo) - x) + P.sigmaPrecio * normal(r);
        const malo = r() < P.pMalo ? (1 - P.perdMalo) : 1; ep.push(Math.exp(P.sigmaClima * normal(r) - P.sigmaClima * P.sigmaClima / 2) * malo / (1 - P.pMalo * P.perdMalo));
        j.push(jf); jf *= 1 + tri(r, P.jornalMin, P.jornalMod, P.jornalMax); c.push(cf); cf *= 1 + tri(r, P.insumoMin, P.insumoMod, P.insumoMax); }
      out.push({ pr, ep, j, c }); }
    return out; }
  function sorteoUnidad(P, U, w, seed) { const r = rng(hashS(seed + '|u|' + U.id + '|' + w)); const th = Math.exp(U.cal.m + U.cal.s * normal(r)); const prend = [], mort = []; for (let t = 0; t < 40; t++) { prend.push(beta(r, P.prendZoca, P.dispBio)); mort.push(beta(r, U.diseno ? U.diseno.mortal : 0.06, P.dispBio)); } return { th, prend, mort }; }

  /* ---- política óptima por programación dinámica ---- */
  function claveS(P, s) { const pb = Math.min(P.nPerd - 1, Math.round(s.perd / P.pasoPerd)); const k = Math.max(-2, Math.min(P.kMax, s.k)); return s.fase + '|' + k + '|' + Math.min(s.z, P.zocasMax + 1) + '|' + pb + '|' + (s.res ? 1 : 0) + '|' + (s.sembrada ? 1 : 0); }
  function dp(P, U) {
    const beta_ = 1 / (1 + P.tasa); const dm = { precio: P.precioLargo, eps: 1, jf: 1, cf: 1, theta: Math.exp(U.cal.m), prend: P.prendZoca, mort: U.diseno ? U.diseno.mortal : 0.06 };
    // estados alcanzables desde el estado de hoy y desde la siembra
    const estados = new Map(); const cola = [U.s0]; const succ = new Map();
    while (cola.length) { const s = cola.pop(); const k = claveS(P, s); if (estados.has(k)) continue; estados.set(k, s); if (estados.size > 6000) break; const L = [];
      ACCIONES.forEach(a => { if (a === 'siembra' && !U.diseno) return; if (!permitida(P, s, a)) return; const r = anio(P, U, s, a, dm); const s2 = r.s; const k2 = claveS(P, s2); s2.k = Math.max(-2, Math.min(P.kMax, s2.k)); L.push({ a, f: r.neto, k2 }); if (!estados.has(k2)) cola.push(s2); });
      succ.set(k, L); }
    const V = new Map(); estados.forEach((s, k) => V.set(k, 0));
    for (let it = 0; it < 400; it++) { let dmax = 0; succ.forEach((L, k) => { let b = -Infinity; L.forEach(o => { const v = o.f + beta_ * (V.get(o.k2) || 0); if (v > b) b = v; }); if (!isFinite(b)) b = 0; dmax = Math.max(dmax, Math.abs(b - V.get(k))); V.set(k, b); }); if (dmax < 1) break; }
    const pol = new Map(); succ.forEach((L, k) => { let b = null, bv = -Infinity; L.forEach(o => { const v = o.f + beta_ * (V.get(o.k2) || 0); if (v > bv + 1e-6) { bv = v; b = o.a; } }); pol.set(k, b || 'mantener'); });
    return { V: s => V.get(claveS(P, s)) || 0, pol: s => pol.get(claveS(P, s)) || 'mantener', n: estados.size };
  }

  /* ---- planes candidatos de una unidad ---- */
  function trayectoria(P, U, D, acciones) { const dm = { precio: P.precioLargo, eps: 1, jf: 1, cf: 1, theta: Math.exp(U.cal.m), prend: P.prendZoca, mort: U.diseno ? U.diseno.mortal : 0.06 }; let s = Object.assign({}, U.s0); const out = []; for (let t = 0; t < P.H; t++) { let a = acciones[t]; if (a == null) a = D.pol(s); if (!permitida(P, s, a) || (a === 'siembra' && !U.diseno)) a = 'mantener'; out.push(a); s = anio(P, U, s, a, dm).s; } return out; }
  function candidatos(P, U, D) {
    const vistos = new Set(), L = []; const add = (nombre, acc) => { const k = acc.join(','); if (vistos.has(k)) return; vistos.add(k); L.push({ nombre, acciones: acc }); };
    add('Seguir la política óptima', trayectoria(P, U, D, []));
    add('Mantener sin intervenir', Array(P.H).fill('mantener'));
    const tipos = U.s0.fase === 'vacio' ? ['siembra'] : ['zoca', 'pulmon', 'esqueleto', 'siembra'];
    tipos.forEach(tp => { for (let y = 0; y <= Math.min(6, P.H - 1); y++) { const pre = Array(y).fill('mantener').concat([tp]); const acc = trayectoria(P, U, D, pre); if (acc[y] === tp) add(tp + '@' + y, acc); } });
    return L; }

  /* ---- evaluación de un plan en todos los escenarios ---- */
  function evaluar(P, U, D, plan, ESC, seed) {
    const N = ESC.length, H = P.H; const b = 1 / (1 + P.tasa); const vpn = new Float64Array(N); const cargas = new Float32Array(N * H), neto = new Float32Array(N * H);
    const fuera = new Float64Array(H), inv = new Float64Array(H), netoM = new Float64Array(H), cargasM = new Float64Array(H), ingM = new Float64Array(H), costoM = new Float64Array(H);
    for (let w = 0; w < N; w++) { const E = ESC[w], X = sorteoUnidad(P, U, w, seed); let s = Object.assign({}, U.s0), v = 0;
      for (let t = 0; t < H; t++) { const a = plan.acciones[t]; const r = anio(P, U, s, a, { precio: E.pr[t], eps: E.ep[t], jf: E.j[t], cf: E.c[t], theta: X.th, prend: X.prend[t], mort: X.mort[t] }); s = r.s;
        v += r.neto * Math.pow(b, t + 0.5); cargas[w * H + t] = r.kg / 125; neto[w * H + t] = r.neto; if (w === 0) fuera[t] = r.fuera; inv[t] += r.inv / N; netoM[t] += r.neto / N; cargasM[t] += r.kg / 125 / N; ingM[t] += r.ingreso / N; costoM[t] += r.costo / N; }
      const sc = Object.assign({}, s); sc.k = Math.max(-2, Math.min(P.kMax, sc.k)); v += Math.pow(b, H) * D.V(sc) + (U.tierraCompra && s.sembrada ? Math.pow(b, H) * U.tierraCompra : 0);
      vpn[w] = v; }
    return Object.assign({ U, plan, vpn, cargas, neto, fuera, inv, netoM, cargasM, ingM, costoM }, stats(vpn, P), { vae: P.tasa > 0 ? media(vpn) * P.tasa / (1 - Math.pow(1 + P.tasa, -H)) : media(vpn) / H, tirm: tirm(Array.from(netoM), P.tasa) });
  }
  function media(a) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / (a.length || 1); }
  function cuantil(ord, q) { if (!ord.length) return 0; const i = (ord.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return ord[lo] + (ord[hi] - ord[lo]) * (i - lo); }
  function stats(v, P) { const o = Float64Array.from(v).sort(); const n = o.length; const m = media(o); const kc = Math.max(1, Math.floor(n * 0.05)); let c = 0; for (let i = 0; i < kc; i++) c += o[i];
    let neg = 0; for (let i = 0; i < n; i++) if (o[i] < 0) neg++; let sd = 0; for (let i = 0; i < n; i++) sd += (o[i] - m) * (o[i] - m); sd = Math.sqrt(sd / Math.max(1, n - 1));
    return { media: m, p10: cuantil(o, 0.1), p50: cuantil(o, 0.5), p90: cuantil(o, 0.9), cvar: c / kc, pNeg: neg / n, sd, ee: sd / Math.sqrt(n) }; }
  function tirm(fl, r) { const n = fl.length - 1; if (n < 1) return null; let pv = 0, fv = 0; fl.forEach((f, t) => { if (f < 0) pv += f / Math.pow(1 + r, t); else fv += f * Math.pow(1 + r, n - t); }); if (pv >= 0 || fv <= 0) return null; return Math.pow(fv / -pv, 1 / n) - 1; }
  function vaeDe(vpn, r, n) { return r > 0 ? vpn * r / (1 - Math.pow(1 + r, -n)) : vpn / n; }
  function infinita(vpnCiclo, r, n) { const f = Math.pow(1 + r, n); return vpnCiclo * f / (f - 1); }

  /* ---- calibración bayesiana del lote ---- */
  function calibrar(obs, tau, sigma) { const rs = obs.filter(o => o.y > 0 && o.yh > 0).map(o => Math.log(o.y / o.yh)); const n = rs.length; const s2 = 1 / (n / (sigma * sigma) + 1 / (tau * tau)); const m = s2 * rs.reduce((a, b) => a + b, 0) / (sigma * sigma); return { m, s: Math.sqrt(s2), n, theta: Math.exp(m), lo: Math.exp(m - 1.2816 * Math.sqrt(s2)), hi: Math.exp(m + 1.2816 * Math.sqrt(s2)) }; }

  /* ---- plan de la finca: ramificación y acotamiento ---- */
  function cvarSuma(sel, N) { const tot = new Float64Array(N); sel.forEach(e => { for (let w = 0; w < N; w++) tot[w] += e.vpn[w]; }); return stats(tot); }
  function factible(P, sel) { const H = P.H; const fz = new Float64Array(H), iv = new Float64Array(H), nt = new Float64Array(H); sel.forEach(e => { for (let t = 0; t < H; t++) { fz[t] += e.fuera[t]; iv[t] += e.inv[t]; nt[t] += e.netoM[t]; } });
    let caja = P.caja0, min = Infinity, ymin = 0; for (let t = 0; t < H; t++) { caja += nt[t]; if (caja < min) { min = caja; ymin = t; } }
    const motivos = []; for (let t = 0; t < H; t++) { if (fz[t] > P.areaMaxFuera + 1e-6) { motivos.push('área'); break; } } for (let t = 0; t < H; t++) { if (P.invMax > 0 && iv[t] > P.invMax + 1) { motivos.push('inversión'); break; } } if (min < P.cajaMin - 1) motivos.push('caja');
    return { ok: !motivos.length, motivos, fz, iv, nt, cajaMin: min, anioCajaMin: ymin }; }
  function objetivo(sel, lambda, N) { if (!lambda) return sel.reduce((s, e) => s + e.media, 0); const S = cvarSuma(sel, N); return S.media - lambda * (S.media - S.cvar); }
  function optimizar(P, grupos, lambda, N) {   // grupos: [[eval, eval...], ...] uno por unidad
    const orden = grupos.map((g, i) => ({ i, g: g.slice().sort((a, b) => b.media - a.media) })); const maxRest = []; let acc = 0; for (let u = orden.length - 1; u >= 0; u--) { maxRest[u] = acc; acc += orden[u].g[0].media; }
    let mejor = null, mejorV = -Infinity, nodos = 0; const sel = [];
    const parcialOk = () => { const H = P.H; for (let t = 0; t < H; t++) { let fz = 0, iv = 0; sel.forEach(e => { fz += e.fuera[t]; iv += e.inv[t]; }); if (fz > P.areaMaxFuera + 1e-6) return false; if (P.invMax > 0 && iv > P.invMax + 1) return false; } return true; };
    (function dfs(u, suma) { if (++nodos > 300000) return; if (u === orden.length) { const f = factible(P, sel); if (!f.ok) return; const v = objetivo(sel, lambda, N); if (v > mejorV) { mejorV = v; mejor = sel.slice(); } return; }
      for (const e of orden[u].g) { if (suma + e.media + maxRest[u] <= mejorV + 1e-6) break; sel.push(e); if (parcialOk()) dfs(u + 1, suma + e.media); sel.pop(); } })(0, 0);
    if (!mejor) return null; const res = new Array(grupos.length); orden.forEach((o, k) => { res[o.i] = mejor[k]; }); return { sel: res, valor: mejorV, nodos, completo: nodos <= 300000 }; }
  function resumenPlan(P, sel, N) { const S = cvarSuma(sel, N); const f = factible(P, sel); const H = P.H; const car = []; for (let t = 0; t < H; t++) { const v = new Float64Array(N); sel.forEach(e => { for (let w = 0; w < N; w++) v[w] += e.cargas[w * H + t]; }); const o = v.sort(); car.push({ m: media(o), p10: cuantil(o, 0.1), p90: cuantil(o, 0.9) }); }
    const pCaja = (() => { let bajo = 0; for (let w = 0; w < N; w++) { let c = P.caja0, ok = true; for (let t = 0; t < H; t++) { let n = 0; sel.forEach(e => { n += e.neto[w * H + t]; }); c += n; if (c < P.cajaMin) { ok = false; break; } } if (!ok) bajo++; } return bajo / N; })();
    return Object.assign({}, S, { factible: f, cargas: car, inversion: f.iv.reduce((a, b) => a + b, 0), pCaja }); }

  /* ---- determinista y punto de indiferencia ---- */
  function vpnDet(P, U, D, plan, fp) { const b = 1 / (1 + P.tasa); let s = Object.assign({}, U.s0), v = 0; for (let t = 0; t < P.H; t++) { const r = anio(P, U, s, plan.acciones[t], { precio: P.precioLargo * fp, eps: 1, jf: 1, cf: 1, theta: Math.exp(U.cal.m), prend: P.prendZoca, mort: U.diseno ? U.diseno.mortal : 0.06 }); s = r.s; v += r.neto * Math.pow(b, t + 0.5); } const sc = Object.assign({}, s); sc.k = Math.max(-2, Math.min(P.kMax, sc.k)); return v + Math.pow(b, P.H) * D.V(sc) * fp; }
  function indiferencia(P, U, D, a, b) { const g = f => vpnDet(P, U, D, a, f) - vpnDet(P, U, D, b, f); let lo = 0.3, hi = 3; const glo = g(lo), ghi = g(hi); if (glo * ghi > 0) return null; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; }

  return { rng, normal, beta, tri, hashS, FASES, indice, permitida, anio, escenarios, sorteoUnidad, dp, candidatos, trayectoria, evaluar, stats, media, tirm, vaeDe, infinita, calibrar, optimizar, factible, resumenPlan, vpnDet, indiferencia, cvarSuma };
}
const MOT124 = motor124();
