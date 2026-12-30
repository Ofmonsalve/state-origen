/* ================= Clima automático: estación virtual de cada finca =================
   Un proceso programado en GitHub (agentes/clima.mjs) trae cada 30 minutos el clima del punto de la finca desde Open-Meteo
   y lo deja en usuarios/{uid}/climaMeta, climaDiario, climaHoras y climaNormal. Aquí la app lo lee en vivo, lo suma a los
   registros manuales (donde no hay registro de ese día) y lo analiza: ahora, día a día, meses y años contra la normal,
   estadística, cultivo y calidad de los datos. La colección «clima» de los registros manuales no se toca. */
const CA = { meta: {}, diario: {}, normal: {}, horas: {}, pedidas: {}, tab: 'ahora', periodo: 90, anio: null, ver: 0, cache: {}, cfg: null, gddDesde: '', mesHoras: '' };
const CA_DIARIAS = ['n', 'tmed', 'tmax', 'tmin', 'amp', 'tMan', 'tTar', 'tNoc', 'll', 'llH', 'llMax', 'rad', 'radDir', 'radDif', 'radMax', 'sol', 'et0', 'bal',
  'hr', 'hrMin', 'hrMax', 'h90', 'td', 'vpd', 'vpdMax', 'v', 'vMax', 'raf', 'dir', 'nub', 'pres', 'ts', 'hs', 'gdd', 'hOpt', 'hCal', 'hFrio', 'hHongo'];
const CA_C = { tmax: '#F2766B', tmed: '#E9C77E', tmin: '#6FB1FF', man: '#F2B450', ll: '#5AA9F0', rad: '#F5D76E', hr: '#5CE1C6', et0: '#B990F2', v: '#9FB4C7', nor: '#8A94A0' };
const caOk = v => v != null && v !== '' && isFinite(v);
const caF = (v, d = 1) => caOk(v) ? Number(v).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
const caId = id => String(id).replace(/[^\w-]/g, '_');
const caProm = a => { const v = a.filter(caOk).map(Number); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const caSuma = a => { const v = a.filter(caOk).map(Number); return v.length ? v.reduce((s, x) => s + x, 0) : null; };
const caMax = a => { const v = a.filter(caOk).map(Number); return v.length ? Math.max(...v) : null; };
const caMin = a => { const v = a.filter(caOk).map(Number); return v.length ? Math.min(...v) : null; };
function caCuantil(a, q) { const v = a.filter(caOk).map(Number).sort((x, y) => x - y); if (!v.length) return null; const i = (v.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return v[lo] + (v[hi] - v[lo]) * (i - lo); }
function caDe(a) { const v = a.filter(caOk).map(Number); if (v.length < 2) return null; const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); }
function caPearson(x, y) { const p = x.map((a, i) => [a, y[i]]).filter(([a, b]) => caOk(a) && caOk(b)); if (p.length < 8) return null; const mx = caProm(p.map(q => q[0])), my = caProm(p.map(q => q[1]));
  let sxy = 0, sx = 0, sy = 0; p.forEach(([a, b]) => { sxy += (a - mx) * (b - my); sx += (a - mx) ** 2; sy += (b - my) ** 2; }); return sx && sy ? sxy / Math.sqrt(sx * sy) : null; }
function caErf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
// Tendencia: pendiente de Theil-Sen (robusta) y prueba de Mann-Kendall (sin autocorrelación), más la recta de mínimos cuadrados
function caTendencia(pts) {
  const p = pts.filter(q => caOk(q[1])); const n = p.length; if (n < 8) return null;
  const pend = []; let S = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { pend.push((p[j][1] - p[i][1]) / (p[j][0] - p[i][0])); S += Math.sign(p[j][1] - p[i][1]); }
  const b = caCuantil(pend, 0.5); const a = caCuantil(p.map(q => q[1] - b * q[0]), 0.5);
  const varS = n * (n - 1) * (2 * n + 5) / 18; const Z = S > 0 ? (S - 1) / Math.sqrt(varS) : S < 0 ? (S + 1) / Math.sqrt(varS) : 0; const pv = 2 * (1 - 0.5 * (1 + caErf(Math.abs(Z) / Math.SQRT2)));
  const mx = caProm(p.map(q => q[0])), my = caProm(p.map(q => q[1])); let sxy = 0, sxx = 0, syy = 0; p.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
  return { b, a, p: pv, n, r2: sxx && syy ? (sxy * sxy) / (sxx * syy) : null, S, Z };
}
const caFechaDeDia = (anio, i) => { const d = new Date(Date.UTC(+anio, 0, 1 + i)); return d.getUTCFullYear() === +anio ? d.toISOString().slice(0, 10) : null; };
const caRumbo = g => caOk(g) ? ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(((+g % 360) + 360) % 360 / 45) % 8] : '';
const caHace = iso => { if (!iso) return ''; const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'hace un momento' : m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' días'; };

/* ---------- Datos en vivo desde la base ---------- */
function caCambio() { CA.ver++; CA.cache = {}; clearTimeout(CA._t); CA._t = setTimeout(() => { try { if (document.getElementById('view-suelo') && document.getElementById('view-suelo').classList.contains('active') && scSt.tab === 'clima') renderSueloClima(); } catch (e) {} }, 250); }
function caSuscribir() {
  if (CA.suscrito) return; CA.suscrito = true;
  const err = n => e => { try { dlog('· Clima automático (' + n + '): ' + ((e && e.message) || e)); } catch (x) {} };
  try {
    dbNS.collection('climaMeta').onSnapshot(q => { const m = {}; q.docs.forEach(s => { const d = s.data(); if (d && d.fincaId) m[d.fincaId] = d; }); CA.meta = m; caCambio(); }, err('estado'));
    dbNS.collection('climaDiario').onSnapshot(q => { const m = {}; q.docs.forEach(s => { const d = s.data(); if (d && d.fincaId && d.cols) (m[d.fincaId] = m[d.fincaId] || {})[d.anio] = d; }); CA.diario = m; caCambio(); }, err('diario'));
    dbNS.collection('climaNormal').onSnapshot(q => { const m = {}; q.docs.forEach(s => { const d = s.data(); if (d && d.fincaId) m[d.fincaId] = d; }); CA.normal = m; caCambio(); }, err('normal'));
  } catch (e) { err('suscripción')(e); }
  caGuardarPuntos(); setInterval(caGuardarPuntos, 60000);
}
// Las horas de un mes se piden solo cuando se miran; el mes en curso queda escuchando para ver cada lectura nueva
function caHoras(fid, mes) {
  const k = caId(fid) + '_' + mes; if (k in CA.horas) return CA.horas[k]; if (CA.pedidas[k]) return null; CA.pedidas[k] = 1;
  try { const ref = dbNS.doc('climaHoras/' + k); const aplica = s => { CA.horas[k] = s && s.exists ? s.data() : { dias: {} }; caCambio(); };
    if (mes >= hoyLocal().slice(0, 7)) ref.onSnapshot(aplica, () => { CA.horas[k] = { dias: {} }; }); else ref.get().then(aplica).catch(() => { CA.horas[k] = { dias: {} }; }); } catch (e) { CA.horas[k] = { dias: {} }; }
  return null;
}
// El proceso programado necesita el punto de cada finca: la app lo deja en climaCfg/fincas cuando cambia
async function caGuardarPuntos() {
  try {
    if (typeof dbNS === 'undefined' || !dbNS || typeof fincas === 'undefined') return;
    const F = {}; fincas.forEach(f => { if (f && f.geoRef && caOk(f.geoRef.lat) && caOk(f.geoRef.lon)) F[f.id] = { nombre: f.nombre || 'Finca', lat: +(+f.geoRef.lat).toFixed(6), lon: +(+f.geoRef.lon).toFixed(6), alt: caOk(f.altitud) && +f.altitud > 0 ? Math.round(+f.altitud) : null, activa: f.estado !== 'inactivo' }; });
    if (!Object.keys(F).length) return; const j = JSON.stringify(F); if (j === CA.cfg) return;
    const ref = dbNS.doc('climaCfg/fincas'); if (CA.cfg == null) { const s = await ref.get(); CA.cfg = s && s.exists ? JSON.stringify((s.data() || {}).fincas || {}) : ''; if (j === CA.cfg) return; }
    await ref.set({ fincas: F, act: new Date().toISOString() }); CA.cfg = j;
  } catch (e) { try { dlog('· Clima automático: no se guardó el punto de la finca (' + ((e && e.message) || e) + ')'); } catch (x) {} }
}

/* ---------- Serie diaria de una finca ---------- */
function caDias(fid) {
  const k = 'd' + fid; if (CA.cache[k]) return CA.cache[k];
  const out = []; const A = CA.diario[fid] || {};
  Object.keys(A).sort().forEach(anio => { const d = A[anio], C = d.cols || {}; const N = C.n || [];
    for (let i = 0; i < 366; i++) { if (!(N[i] > 0)) continue; const fecha = caFechaDeDia(anio, i); if (!fecha) continue; const o = { fecha, src: (d.src || [])[i] === 'a' ? 'archivo' : 'modelo' };
      CA_DIARIAS.forEach(c => { const v = C[c] ? C[c][i] : null; if (v != null) o[c] = v; }); out.push(o); } });
  return (CA.cache[k] = out);
}
const caHay = fid => caDias(fid).length > 0;

/* ---------- Los registros automáticos alimentan todo el análisis de clima que ya existía ---------- */
(function () {
  const _c = climaDe; climaDe = function (fincaId) {
    const man = _c.apply(this, arguments); if (!fincaId || !CA.diario[fincaId]) return man;
    const k = 'm' + fincaId + ':' + clima.length; if (CA.cache[k]) return CA.cache[k];
    const ya = new Set(man.map(c => c.fecha)); const hoy = hoyLocal();
    const extra = caDias(fincaId).filter(d => !ya.has(d.fecha) && (d.n >= 20 || d.fecha === hoy) && d.fecha <= hoy).map(d => ({ id: 'auto-' + d.fecha, fincaId, fecha: d.fecha, lluvia: caOk(d.ll) ? d.ll : 0, tmax: caOk(d.tmax) ? d.tmax : null, tmin: caOk(d.tmin) ? d.tmin : null, hr: caOk(d.hr) ? Math.round(d.hr) : null, fuente: 'auto' }));
    return (CA.cache[k] = man.concat(extra).sort((a, b) => a.fecha.localeCompare(b.fecha)));
  };
  const _n = normalesFinca; normalesFinca = function (fincaId) {
    const man = (climaConfig.normales || {})[fincaId]; const N = CA.normal[fincaId];
    if (!(Array.isArray(man) && man.some(v => n0(v) > 0)) && N && N.mensual && N.mensual.ll && N.mensual.ll.every(caOk)) return { vals: N.mensual.ll.map(Number), fuente: 'normal ' + N.periodo + ' de la estación automática' };
    return _n.apply(this, arguments);
  };
})();

/* ---------- Gráficas propias (SVG) ---------- */
// Líneas con escala ajustada a los datos (las temperaturas no arrancan en 0) y banda opcional entre dos series
function caLinea(o) {
  const W = o.ancho || 760, H = o.alto || 240, pl = 44, pr = 12, pt = 14, pb = 28, cw = W - pl - pr, ch = H - pt - pb, n = o.cats.length || 1;
  const vs = []; o.series.forEach(se => se.vals.forEach(v => caOk(v) && vs.push(+v))); if (o.banda) o.banda.forEach(a => a.forEach(v => caOk(v) && vs.push(+v)));
  if (!vs.length) return '<p class="hint">Sin datos.</p>'; const mn = Math.min(...vs), mx = Math.max(...vs), pad = Math.max((mx - mn) * 0.08, 0.3);
  const E = escalaBonita(mn - pad, mx + pad, 5); const y = v => pt + ch - (v - E.a) / ((E.b - E.a) || 1) * ch, x = k => pl + (n === 1 ? cw / 2 : cw * k / (n - 1)); let s = '';
  E.t.forEach(t => { s += `<line x1="${pl}" x2="${W - pr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="g-grid"/><text x="${pl - 6}" y="${(y(t) + 3.5).toFixed(1)}" class="g-ax" text-anchor="end">${(o.fmt || (v => v))(t)}</text>`; });
  const cada = o.etiquetaCada || Math.max(1, Math.ceil(n / Math.max(4, Math.floor(cw / 70))));
  o.cats.forEach((c, k) => { if (k % cada === 0) s += `<text x="${x(k).toFixed(1)}" y="${H - 9}" class="g-ax" text-anchor="middle">${esc(c)}</text>`; });
  const camino = vals => { let d = '', on = false; vals.forEach((v, k) => { if (!caOk(v)) { on = false; return; } d += (on ? 'L' : 'M') + x(k).toFixed(1) + ',' + y(+v).toFixed(1); on = true; }); return d; };
  if (o.banda) { const [a, b] = o.banda; let d = ''; const idx = a.map((v, k) => k).filter(k => caOk(a[k]) && caOk(b[k])); if (idx.length > 1) { d = 'M' + idx.map(k => x(k).toFixed(1) + ',' + y(+b[k]).toFixed(1)).join('L') + 'L' + idx.slice().reverse().map(k => x(k).toFixed(1) + ',' + y(+a[k]).toFixed(1)).join('L') + 'Z'; s += `<path d="${d}" style="fill:${o.bandaColor || '#E9C77E'};opacity:.12"/>`; } }
  (o.refY || []).forEach(r => { if (r.v >= E.a && r.v <= E.b) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(r.v).toFixed(1)}" y2="${y(r.v).toFixed(1)}" class="g-ref"/><text x="${W - pr - 4}" y="${(y(r.v) - 5).toFixed(1)}" class="g-ax g-reft" text-anchor="end">${esc(r.txt)}</text>`; });
  o.series.forEach(se => { s += `<path d="${camino(se.vals)}" style="fill:none;stroke:${se.color};stroke-width:${se.grosor || 2};${se.punteada ? 'stroke-dasharray:5 4;' : ''}" stroke-linejoin="round" stroke-linecap="round"/>`; if (se.puntos) se.vals.forEach((v, k) => { if (caOk(v)) s += `<circle cx="${x(k).toFixed(1)}" cy="${y(+v).toFixed(1)}" r="2.6" style="fill:var(--surface,#0B0F13);stroke:${se.color}" stroke-width="1.6"/>`; }); });
  const bw = cw / Math.max(1, n - 1); o.cats.forEach((c, k) => { const tip = o.series.map(se => caOk(se.vals[k]) ? se.nombre + ' ' + (o.fmtTip || o.fmt || (v => v))(+se.vals[k]) : '').filter(Boolean).join(' · '); if (tip) s += `<rect x="${(x(k) - bw / 2).toFixed(1)}" y="${pt}" width="${bw.toFixed(1)}" height="${ch}" class="hit" data-tip="${esc(c)} · ${esc(tip)}"/>`; });
  return caSvg(W, H, s, o.titulo);
}
function caSvg(w, h, cuerpo, titulo) { return `<svg viewBox="0 0 ${w} ${h}" width="100%" class="g19 ca-svg" role="img" aria-label="${esc(titulo || 'Gráfica')}">${cuerpo}</svg>`; }
// Mapa de calor hora × mes
function caCalor(filas, cols, val, fmt, escala, titulo) {
  const W = 760, pl = 40, pt = 8, cw = (W - pl - 8) / cols.length, ch = 15, H = pt + ch * filas.length + 24; const vs = []; filas.forEach((f, i) => cols.forEach((c, j) => { const v = val(i, j); if (caOk(v)) vs.push(v); }));
  const mn = caMin(vs), mx = caMax(vs); let s = '';
  filas.forEach((f, i) => { s += `<text x="${pl - 6}" y="${pt + ch * i + ch * 0.72}" class="g-ax" text-anchor="end">${esc(f)}</text>`;
    cols.forEach((c, j) => { const v = val(i, j); const t = caOk(v) && mx > mn ? (v - mn) / (mx - mn) : 0; s += `<rect x="${(pl + cw * j).toFixed(1)}" y="${pt + ch * i}" width="${(cw - 1).toFixed(1)}" height="${ch - 1}" rx="2" style="fill:${caOk(v) ? escala(t) : 'transparent'}" data-tip="${esc(c)} · ${esc(f)}: ${caOk(v) ? fmt(v) : 'sin dato'}"/>`; }); });
  cols.forEach((c, j) => { s += `<text x="${(pl + cw * (j + 0.5)).toFixed(1)}" y="${H - 8}" class="g-ax" text-anchor="middle">${esc(c)}</text>`; });
  return caSvg(W, H, s, titulo) + `<div class="ca-esc"><span>${fmt(mn)}</span><i style="background:linear-gradient(90deg,${escala(0)},${escala(0.5)},${escala(1)})"></i><span>${fmt(mx)}</span></div>`;
}
const caEscT = t => `hsl(${220 - 205 * t} ${55 + 25 * t}% ${42 + 14 * t}%)`, caEscLl = t => `hsl(208 80% ${86 - 50 * t}%)`, caEscR = (r) => r == null ? 'transparent' : r >= 0 ? `rgba(92,225,198,${0.12 + 0.75 * r})` : `rgba(242,118,107,${0.12 + 0.75 * -r})`;
// Cajas y bigotes por mes (percentiles 5, 25, 50, 75, 95)
function caCajas(grupos, etiquetas, fmt, color, titulo) {
  const W = 760, H = 230, pl = 44, pr = 10, pt = 12, pb = 26; const vs = grupos.flat().filter(caOk); if (!vs.length) return '';
  const E = escalaBonita(caCuantil(vs, 0.01), caCuantil(vs, 0.99), 5); const y = v => pt + (H - pt - pb) * (1 - (v - E.a) / ((E.b - E.a) || 1)); const bw = (W - pl - pr) / grupos.length; let s = '';
  E.t.forEach(t => { s += `<line x1="${pl}" x2="${W - pr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="g-grid"/><text x="${pl - 6}" y="${(y(t) + 3.5).toFixed(1)}" class="g-ax" text-anchor="end">${fmt(t)}</text>`; });
  grupos.forEach((g, i) => { const x = pl + bw * (i + 0.5); s += `<text x="${x.toFixed(1)}" y="${H - 8}" class="g-ax" text-anchor="middle">${esc(etiquetas[i])}</text>`; if (g.filter(caOk).length < 5) return;
    const q = [0.05, 0.25, 0.5, 0.75, 0.95].map(p => Math.min(E.b, Math.max(E.a, caCuantil(g, p)))); const w = Math.min(26, bw * 0.55);
    s += `<line x1="${x}" x2="${x}" y1="${y(q[0]).toFixed(1)}" y2="${y(q[4]).toFixed(1)}" style="stroke:${color};opacity:.7"/><rect x="${(x - w / 2).toFixed(1)}" y="${y(q[3]).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1, y(q[1]) - y(q[3])).toFixed(1)}" rx="3" style="fill:${color};fill-opacity:.22;stroke:${color}" data-tip="${esc(etiquetas[i])}: mediana ${fmt(q[2])} · 50 % de los días entre ${fmt(q[1])} y ${fmt(q[3])} · 90 % entre ${fmt(q[0])} y ${fmt(q[4])} · ${g.filter(caOk).length} días"/><line x1="${(x - w / 2).toFixed(1)}" x2="${(x + w / 2).toFixed(1)}" y1="${y(q[2]).toFixed(1)}" y2="${y(q[2]).toFixed(1)}" style="stroke:${color};stroke-width:2.4"/>`; });
  return caSvg(W, H, s, titulo);
}
// Rosa de los vientos: frecuencia por rumbo (8) y fuerza
function caRosa(dias) {
  const R = 92, c = 110, sect = Array.from({ length: 8 }, () => [0, 0, 0]); let n = 0;
  const vv = dias.map(d => d.v).filter(caOk); const c1 = Math.round((caCuantil(vv, 1 / 3) || 0) * 10) / 10, c2 = Math.round((caCuantil(vv, 2 / 3) || 0) * 10) / 10; const rot = [`menos de ${caF(c1)} km/h`, `${caF(c1)} a ${caF(c2)} km/h`, `${caF(c2)} km/h o más`];
  dias.forEach(d => { if (!caOk(d.dir) || !caOk(d.v)) return; const k = Math.round(((d.dir % 360) + 360) % 360 / 45) % 8; sect[k][d.v < c1 ? 0 : d.v < c2 ? 1 : 2]++; n++; });
  if (!n) return '<p class="hint">Sin datos de viento en el periodo.</p>'; const mx = Math.max(...sect.map(s => s[0] + s[1] + s[2])) / n; let s = '';
  [0.33, 0.66, 1].forEach(f => { s += `<circle cx="${c}" cy="${c}" r="${(R * f).toFixed(1)}" class="ca-anillo"/>`; });
  ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].forEach((nom, k) => { const a = k * Math.PI / 4; s += `<text x="${(c + (R + 12) * Math.sin(a)).toFixed(1)}" y="${(c - (R + 12) * Math.cos(a) + 4).toFixed(1)}" class="g-ax" text-anchor="middle">${nom}</text>`;
    let r0 = 0; sect[k].forEach((v, j) => { const r1 = r0 + v / n / mx * R; if (v) { const a0 = a - Math.PI / 9, a1 = a + Math.PI / 9; const P = (r, t) => (c + r * Math.sin(t)).toFixed(1) + ',' + (c - r * Math.cos(t)).toFixed(1);
      s += `<path d="M${P(r0, a0)}L${P(r1, a0)}A${r1.toFixed(1)},${r1.toFixed(1)} 0 0 1 ${P(r1, a1)}L${P(r0, a1)}A${r0.toFixed(1)},${r0.toFixed(1)} 0 0 0 ${P(r0, a0)}Z" style="fill:${['#3E7F98', '#5CE1C6', '#E9C77E'][j]}" data-tip="${nom} · ${rot[j]}: ${Math.round(v / n * 100)} % de los días"/>`; } r0 = r1; }); });
  return `<div class="ca-rosa">${caSvg(220, 220, s, 'Rosa de los vientos')}<div class="g-leg">${rot.map((t, j) => `<span><i style="background:${['#3E7F98', '#5CE1C6', '#E9C77E'][j]}"></i>${t}</span>`).join('')}<span class="ca-mute">viento medio de cada día, en tercios</span></div></div>`;
}

/* ---------- Partes de la vista ---------- */
function caPeriodo(dias) { const hoy = hoyLocal(); if (CA.periodo === 0) return dias; const d0 = sumarDias(hoy, -(CA.periodo - 1)); return dias.filter(d => d.fecha >= d0); }
function caChips(op, act, fn) { return `<div class="ca-chips seg">${op.map(([k, t]) => `<button class="${String(k) === String(act) ? 'on' : ''}" onclick="${fn}(${JSON.stringify(k).replace(/"/g, '&quot;')})">${esc(t)}</button>`).join('')}</div>`; }
function caTab(k) { CA.tab = k; renderSueloClima(); }
function caPer(k) { CA.periodo = +k; renderSueloClima(); }
function caAnio(k) { CA.anio = String(k); renderSueloClima(); }
function caMesH(k) { CA.mesHoras = String(k); renderSueloClima(); }
function caGdd(v) { CA.gddDesde = v; renderSueloClima(); }
const caMesesCorto = () => MESES.map(m => m.charAt(0).toUpperCase() + m.slice(1));
const caKpi = (etq, val, sub, tono) => kpi19(esc(etq), val, sub, tono || '', '').replace('<div class="k19', '<div data-m149="1" class="k19');
function caTabla(cab, filas, clase) { return `<div class="ca-scroll"><table class="ca-tb ${clase || ''}"><thead><tr>${cab.map((c, i) => `<th${i ? ' class="num"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((v, i) => `<td${i ? ' class="num"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
const caAnom = (v, d, u) => caOk(v) ? `<span class="ca-an ${v > 0 ? 'mas' : v < 0 ? 'menos' : ''}">${v > 0 ? '+' : ''}${caF(v, d)}${u || ''}</span>` : '—';

function caAhora(fid, f) {
  const M = CA.meta[fid] || {}, U = M.ultima || {}, dias = caDias(fid), hoy = hoyLocal(); const H = dias.find(d => d.fecha === hoy) || {}, A = dias.find(d => d.fecha === sumarDias(hoy, -1)) || {};
  const s7 = dias.filter(d => d.fecha > sumarDias(hoy, -7)); const N = CA.normal[fid]; const m = +hoy.slice(5, 7) - 1;
  const mesAct = hoy.slice(0, 7), mesAnt = sumarDias(mesAct + '-01', -1).slice(0, 7); const h1 = caHoras(fid, mesAct), h0 = caHoras(fid, mesAnt);
  const serie = []; [[mesAnt, h0], [mesAct, h1]].forEach(([mes, doc]) => { if (!doc || !doc.dias) return; Object.keys(doc.dias).sort().forEach(dd => { const x = doc.dias[dd].h || {}; for (let h = 0; h < 24; h++) if (x.t && caOk(x.t[h])) serie.push({ k: mes + '-' + dd + ' ' + String(h).padStart(2, '0'), t: x.t[h], hr: x.hr ? x.hr[h] : null, td: x.td ? x.td[h] : null, ll: x.ll ? x.ll[h] : null, rad: x.rad ? x.rad[h] : null, v: x.v ? x.v[h] : null }); }); });
  const u48 = serie.slice(-48); const lect = h1 && h1.dias && h1.dias[hoy.slice(8)] ? (h1.dias[hoy.slice(8)].lect || []) : [];
  const corr24 = (M.corridas || []).filter(c => Date.parse(c) > Date.now() - 864e5).length; const pron = (M.pron || []).slice(0, 48);
  const tramos = [['Mañana', '6 a 11 h', 'tMan'], ['Tarde', '12 a 17 h', 'tTar'], ['Noche', '18 a 5 h', 'tNoc']];
  return `
    <div class="k19-grid ca-k">
      ${caKpi('Temperatura ahora', caF(U.t) + ' <small>°C</small>', U.h ? 'a las ' + U.h + ' · hoy ' + caF(H.tmin) + ' a ' + caF(H.tmax) + ' °C' : '')}
      ${caKpi('Humedad relativa', caF(U.hr, 0) + ' <small>%</small>', 'punto de rocío hoy ' + caF(H.td) + ' °C')}
      ${caKpi('Lluvia hoy', caF(H.ll) + ' <small>mm</small>', 'ayer ' + caF(A.ll) + ' mm · 7 días ' + caF(caSuma(s7.map(d => d.ll))) + ' mm')}
      ${caKpi('Radiación solar', caF(U.rad, 0) + ' <small>W/m²</small>', 'hoy ' + caF(H.rad) + ' MJ/m² · ' + caF(H.sol) + ' h de sol')}
      ${caKpi('Viento', caF(U.v) + ' <small>km/h' + (caRumbo(U.dir) ? ' del ' + caRumbo(U.dir) : '') + '</small>', 'ráfaga ' + caF(U.raf) + ' km/h · nubes ' + caF(U.nub, 0) + ' %')}
      ${caKpi('Evapotranspiración hoy', caF(H.et0) + ' <small>mm</small>', 'balance lluvia − ET₀ ' + (caOk(H.bal) ? (H.bal > 0 ? '+' : '') + caF(H.bal) : '—') + ' mm')}
      ${caKpi('Déficit de presión de vapor', caF(H.vpd, 2) + ' <small>kPa</small>', 'máximo hoy ' + caF(H.vpdMax, 2) + ' kPa')}
      ${caKpi('Suelo (6 cm)', caF(H.ts) + ' <small>°C</small>', 'humedad ' + (caOk(H.hs) ? caF(H.hs * 100, 0) + ' % vol.' : '—'))}
    </div>
    <div class="ca-tramos">${tramos.map(([n, r, k]) => `<div><span>${n} <small>${r}</small></span><b>${caF(H[k])} °C</b><small>ayer ${caF(A[k])} °C${N && N.mensual && k === 'tMan' ? '' : ''}</small></div>`).join('')}<div><span>Promedio del día</span><b>${caF(H.tmed)} °C</b><small>${N && N.mensual && caOk(N.mensual.t[m]) ? 'normal de ' + MESES[m] + ' ' + caF(N.mensual.t[m]) + ' °C' : 'ayer ' + caF(A.tmed) + ' °C'}</small></div></div>
    <div class="card"><div class="title">Últimas 48 horas <span class="sub">temperatura y punto de rocío, cada hora</span></div>
      ${u48.length ? gLeyenda([{ color: CA_C.tmed, txt: 'Temperatura (°C)', linea: true }, { color: CA_C.tmin, txt: 'Punto de rocío (°C)', punteada: true }]) + caLinea({ cats: u48.map(x => x.k.slice(11) + ' h'), series: [{ nombre: 'Temperatura', vals: u48.map(x => x.t), color: CA_C.tmed, grosor: 2.4 }, { nombre: 'Rocío', vals: u48.map(x => x.td), color: CA_C.tmin, punteada: true, grosor: 1.6 }], banda: [u48.map(x => x.td), u48.map(x => x.t)], bandaColor: CA_C.hr, fmt: v => caF(v, 0) + '°', fmtTip: v => caF(v) + ' °C', alto: 230, etiquetaCada: 6, titulo: 'Temperatura de las últimas 48 horas' }) + '<p class="hint">Cuando las dos líneas se juntan, el aire está saturado: rocío, neblina o lluvia.</p>' : '<p class="hint">Cargando las horas…</p>'}
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Lluvia y sol <span class="sub">últimas 48 horas · mm por hora y W/m²</span></div>
        ${u48.length ? gLeyenda([{ color: CA_C.ll, txt: 'Lluvia (mm)' }, { color: CA_C.rad, txt: 'Radiación (W/m²)', linea: true }]) + gCombo({ cats: u48.map(x => x.k.slice(11) + ' h'), series: [{ nombre: 'Lluvia', vals: u48.map(x => x.ll), color: CA_C.ll, fmtTip: v => caF(v) + ' mm' }, { nombre: 'Radiación', tipo: 'area', eje: 'der', puntos: false, vals: u48.map(x => x.rad), color: CA_C.rad, fmtTip: v => caF(v, 0) + ' W/m²' }], fmt: v => caF(v, 1), fmt2: v => v, alto: 220, etiquetaCada: 6, titulo: 'Lluvia y radiación de las últimas 48 horas' }) : ''}
      </div>
      <div class="card"><div class="title">Humedad relativa <span class="sub">últimas 48 horas · %</span></div>
        ${u48.length ? gCombo({ cats: u48.map(x => x.k.slice(11) + ' h'), series: [{ nombre: 'Humedad', tipo: 'area', puntos: false, vals: u48.map(x => x.hr), color: CA_C.hr, fmtTip: v => caF(v, 0) + ' %' }], refY: [{ v: 90, txt: '90 %' }], fmt: v => v + '%', alto: 220, etiquetaCada: 6, titulo: 'Humedad de las últimas 48 horas' }) : ''}
      </div>
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Próximas 48 horas <span class="sub">pronóstico del mismo modelo</span></div>
        ${pron.length ? gLeyenda([{ color: CA_C.tmed, txt: 'Temperatura (°C)', linea: true }, { color: CA_C.ll, txt: 'Probabilidad de lluvia (%)' }]) + gCombo({ cats: pron.map(x => x.h.slice(11, 13) + ' h'), series: [{ nombre: 'Probabilidad de lluvia', vals: pron.map(x => x.prob), color: CA_C.ll, fmtTip: v => v + ' %' }, { nombre: 'Temperatura', tipo: 'linea', eje: 'der', der0: false, puntos: false, vals: pron.map(x => x.t), color: CA_C.tmed, fmtTip: v => caF(v) + ' °C' }], der0: false, fmt: v => v + '%', fmt2: v => caF(v, 0) + '°', alto: 220, etiquetaCada: 6, titulo: 'Pronóstico de 48 horas' }) + `<p class="hint">Lluvia esperada: ${caF(caSuma(pron.slice(0, 24).map(x => x.ll)))} mm en 24 h y ${caF(caSuma(pron.map(x => x.ll)))} mm en 48 h.</p>` : '<p class="hint">Sin pronóstico todavía.</p>'}
      </div>
      <div class="card"><div class="title">Lecturas de hoy <span class="sub">una por cada corrida, cada 30 minutos</span></div>
        ${lect.length ? `<div class="ca-alto" style="max-height:260px">${caTabla(['Hora', 'Temp.', 'HR', 'Lluvia', 'Viento', 'Radiación'], lect.slice().reverse().map(l => [l.h, caF(l.t) + ' °C', caF(l.hr, 0) + ' %', caF(l.ll) + ' mm', caF(l.v) + ' ' + caRumbo(l.dir), caF(l.rad, 0) + ' W/m²']))}</div>` : '<p class="hint">La primera lectura del día llega con la próxima corrida.</p>'}
        <p class="hint ca-vivo"><i></i>Registro automático ${corr24 ? 'activo: ' + corr24 + (corr24 === 1 ? ' corrida' : ' corridas') + ' en las últimas 24 horas' : 'en espera de la primera corrida'}${M.act ? ', la última ' + caHace(M.act) : ''}.</p>
      </div>
    </div>`;
}

function caDiario(fid) {
  const D = caPeriodo(caDias(fid)), cf = cfgClima(); if (!D.length) return '<div class="card"><p class="hint">Sin días en el periodo.</p></div>';
  const cats = D.map(d => fechaCorta(d.fecha)), cada = Math.max(1, Math.ceil(D.length / 10)); let acc = 0; const bal = D.map(d => { acc += n0(d.ll) - n0(d.et0) * cf.kc; return Math.round(acc * 10) / 10; });
  const larga = D.length > 120;
  return `${caChips([[30, '30 días'], [90, '90 días'], [365, '1 año'], [0, 'Todo']], CA.periodo, 'caPer')}
    <div class="k19-grid ca-k">
      ${caKpi('Temperatura media', caF(caProm(D.map(d => d.tmed))) + ' <small>°C</small>', 'mínima media ' + caF(caProm(D.map(d => d.tmin))) + ' · máxima media ' + caF(caProm(D.map(d => d.tmax))))}
      ${caKpi('Promedio de la mañana', caF(caProm(D.map(d => d.tMan))) + ' <small>°C</small>', '6 a 11 h · tarde ' + caF(caProm(D.map(d => d.tTar))) + ' °C')}
      ${caKpi('Lluvia', caF(caSuma(D.map(d => d.ll)), 0) + ' <small>mm</small>', D.filter(d => n0(d.ll) >= 1).length + ' días con 1 mm o más')}
      ${caKpi('Radiación media', caF(caProm(D.map(d => d.rad))) + ' <small>MJ/m²·día</small>', caF(caProm(D.map(d => d.sol))) + ' h de sol al día')}
      ${caKpi('Evapotranspiración', caF(caSuma(D.map(d => d.et0)), 0) + ' <small>mm</small>', 'balance con Kc ' + caF(cf.kc, 2) + ': ' + (bal[bal.length - 1] > 0 ? '+' : '') + caF(bal[bal.length - 1], 0) + ' mm')}
      ${caKpi('Humedad media', caF(caProm(D.map(d => d.hr)), 0) + ' <small>%</small>', 'DPV ' + caF(caProm(D.map(d => d.vpd)), 2) + ' kPa')}
    </div>
    <div class="card"><div class="title">Temperatura diaria <span class="sub">mínima, media, máxima y promedio de la mañana</span></div>
      ${gLeyenda([{ color: CA_C.tmax, txt: 'Máxima', linea: true }, { color: CA_C.tmed, txt: 'Media', linea: true }, { color: CA_C.man, txt: 'Mañana (6 a 11 h)', punteada: true }, { color: CA_C.tmin, txt: 'Mínima', linea: true }])}
      ${caLinea({ cats, series: [{ nombre: 'Máxima', vals: D.map(d => d.tmax), color: CA_C.tmax, grosor: larga ? 1.1 : 1.8 }, { nombre: 'Media', vals: D.map(d => d.tmed), color: CA_C.tmed, grosor: larga ? 1.4 : 2.4 }, { nombre: 'Mañana', vals: D.map(d => d.tMan), color: CA_C.man, punteada: true, grosor: 1.4 }, { nombre: 'Mínima', vals: D.map(d => d.tmin), color: CA_C.tmin, grosor: larga ? 1.1 : 1.8 }], banda: [D.map(d => d.tmin), D.map(d => d.tmax)], fmt: v => caF(v, 0) + '°', fmtTip: v => caF(v) + ' °C', alto: 260, etiquetaCada: cada, titulo: 'Temperatura diaria' })}
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Lluvia y evapotranspiración <span class="sub">mm por día</span></div>
        ${gLeyenda([{ color: CA_C.ll, txt: 'Lluvia' }, { color: CA_C.et0, txt: 'ET₀ (FAO-56)', linea: true }])}
        ${gCombo({ cats, series: [{ nombre: 'Lluvia', vals: D.map(d => d.ll), color: CA_C.ll, fmtTip: v => caF(v) + ' mm' }, { nombre: 'ET₀', tipo: 'linea', puntos: false, vals: D.map(d => d.et0), color: CA_C.et0, fmtTip: v => caF(v) + ' mm' }], fmt: v => caF(v, 0), alto: 230, etiquetaCada: cada, titulo: 'Lluvia y evapotranspiración' })}
      </div>
      <div class="card"><div class="title">Balance acumulado <span class="sub">lluvia − ET₀ × Kc (${caF(cf.kc, 2)})</span></div>
        ${gCombo({ cats, series: [{ nombre: 'Balance acumulado', tipo: 'area', puntos: false, vals: bal, color: bal[bal.length - 1] >= 0 ? CA_C.hr : CA_C.tmax, fmtTip: v => caF(v, 0) + ' mm' }], minY: Math.min(0, caMin(bal) || 0), fmt: v => caF(v, 0), alto: 230, etiquetaCada: cada, titulo: 'Balance hídrico acumulado' })}
      </div>
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Radiación y horas de sol <span class="sub">MJ/m² por día</span></div>
        ${gLeyenda([{ color: CA_C.rad, txt: 'Radiación (MJ/m²)' }, { color: CA_C.man, txt: 'Horas de sol', linea: true }])}
        ${gCombo({ cats, series: [{ nombre: 'Radiación', vals: D.map(d => d.rad), color: CA_C.rad, fmtTip: v => caF(v) + ' MJ/m²' }, { nombre: 'Horas de sol', tipo: 'linea', eje: 'der', puntos: false, vals: D.map(d => d.sol), color: CA_C.man, fmtTip: v => caF(v) + ' h' }], fmt: v => caF(v, 0), fmt2: v => caF(v, 0) + ' h', alto: 230, etiquetaCada: cada, titulo: 'Radiación diaria' })}
      </div>
      <div class="card"><div class="title">Humedad y déficit de presión de vapor</div>
        ${gLeyenda([{ color: CA_C.hr, txt: 'Humedad media (%)', linea: true }, { color: CA_C.tmax, txt: 'DPV medio (kPa)', linea: true }])}
        ${gCombo({ cats, series: [{ nombre: 'Humedad', tipo: 'linea', puntos: false, vals: D.map(d => d.hr), color: CA_C.hr, fmtTip: v => caF(v, 0) + ' %' }, { nombre: 'DPV', tipo: 'linea', eje: 'der', puntos: false, vals: D.map(d => d.vpd), color: CA_C.tmax, fmtTip: v => caF(v, 2) + ' kPa' }], minY: Math.floor((caMin(D.map(d => d.hr)) || 0) / 10) * 10, fmt: v => v + '%', fmt2: v => caF(v, 1), alto: 230, etiquetaCada: cada, titulo: 'Humedad y DPV' })}
      </div>
    </div>
    <div class="card"><div class="title">Día por día <span class="sub">${D.length} días · ${D.filter(d => d.src === 'archivo').length ? D.filter(d => d.src === 'archivo').length + ' del archivo histórico · ' : ''}del más reciente al más antiguo</span></div>
      <div class="ca-alto" style="max-height:440px">${caTabla(['Fecha', 'Media', 'Mañana', 'Máx.', 'Mín.', 'Lluvia', 'Radiación', 'Sol', 'ET₀', 'HR', 'DPV', 'Viento', 'Ráfaga'],
        D.slice().reverse().slice(0, 400).map(d => [`${fechaCorta(d.fecha)} ${d.fecha.slice(0, 4)}${d.n < 24 ? ' <small class="ca-tag">' + d.n + ' h</small>' : ''}`, caF(d.tmed) + '°', caF(d.tMan) + '°', caF(d.tmax) + '°', caF(d.tmin) + '°', caF(d.ll) + ' mm', caF(d.rad), caF(d.sol) + ' h', caF(d.et0), caF(d.hr, 0) + ' %', caF(d.vpd, 2), caF(d.v) + ' ' + caRumbo(d.dir), caF(d.raf)]))}</div>
      <div class="mp-btns"><button class="btn ghost small" onclick="caCSVDiario('${fid}')">Exportar todos los días (CSV)</button></div>
    </div>`;
}

function caMesesAnios(fid) {
  const dias = caDias(fid), N = CA.normal[fid]; const anios = [...new Set(dias.map(d => d.fecha.slice(0, 4)))].sort(); if (!anios.length) return '';
  if (!CA.anio || !anios.includes(CA.anio)) CA.anio = anios[anios.length - 1];
  const Mn = caMesesCorto(); const mes = Array.from({ length: 12 }, (_, m) => dias.filter(d => d.fecha.slice(0, 4) === CA.anio && +d.fecha.slice(5, 7) === m + 1));
  const R = mes.map((D, m) => { if (!D.length) return null; const ll = caSuma(D.map(d => d.ll)), dm = new Date(Date.UTC(+CA.anio, m + 1, 0)).getUTCDate(); const lleno = D.length >= dm - 1;
    return { n: D.length, lleno, t: caProm(D.map(d => d.tmed)), tMan: caProm(D.map(d => d.tMan)), tmax: caProm(D.map(d => d.tmax)), tmin: caProm(D.map(d => d.tmin)), ll, dl: D.filter(d => n0(d.ll) >= 1).length, rad: caProm(D.map(d => d.rad)), et0: caSuma(D.map(d => d.et0)), hr: caProm(D.map(d => d.hr)), gdd: caSuma(D.map(d => d.gdd)) }; });
  const nm = k => N && N.mensual && N.mensual[k] ? N.mensual[k] : Array(12).fill(null);
  const filas = R.map((r, m) => r ? [`${Mn[m]}${r.lleno ? '' : ' <small class="ca-tag">' + r.n + ' d</small>'}`, caF(r.t) + '°', caAnom(caOk(nm('t')[m]) ? r.t - nm('t')[m] : null, 1, '°'), caF(r.tMan) + '°', caF(r.tmax) + '°', caF(r.tmin) + '°', caF(r.ll, 0) + ' mm',
    caAnom(r.lleno && caOk(nm('ll')[m]) && nm('ll')[m] > 0 ? (r.ll / nm('ll')[m] - 1) * 100 : null, 0, ' %'), r.dl, caF(r.rad), caF(r.et0, 0), caF(r.hr, 0) + ' %', caF(r.gdd, 0)] : [Mn[m], '—', '—', '—', '—', '—', '—', '—', '—', '—', '—', '—', '—']);
  // Años
  const porAnio = anios.map(a => { const D = dias.filter(d => d.fecha.slice(0, 4) === a); const tot = new Date(Date.UTC(+a, 11, 31)).getUTCDate() && ((+a % 4 === 0 && +a % 100 !== 0) || +a % 400 === 0 ? 366 : 365); return { a, n: D.length, lleno: D.length >= tot - 2, t: caProm(D.map(d => d.tmed)), tMan: caProm(D.map(d => d.tMan)), tmax: caProm(D.map(d => d.tmax)), tmin: caProm(D.map(d => d.tmin)), ll: caSuma(D.map(d => d.ll)), rad: caProm(D.map(d => d.rad)), et0: caSuma(D.map(d => d.et0)), hr: caProm(D.map(d => d.hr)), dl: D.filter(d => n0(d.ll) >= 1).length }; });
  const nT = N && N.mensual ? caProm(N.mensual.t) : null, nLl = N && N.mensual ? caSuma(N.mensual.ll) : null;
  // Serie larga desde 1991 (normal ajustada + años actuales) para la tendencia
  const larga = N && N.anual ? Object.keys(N.anual).sort().map(a => ({ a: +a, t: N.anual[a].t, ll: N.anual[a].completo ? N.anual[a].ll : null })) : [];
  const tT = caTendencia(larga.filter(x => x.a < +hoyLocal().slice(0, 4)).map(x => [x.a, x.t])), tL = caTendencia(larga.filter(x => x.ll != null).map(x => [x.a, x.ll]));
  const pTxt = p => p == null ? '' : p < 0.01 ? 'p < 0,01' : 'p = ' + caF(p, 2);
  return `${caChips(anios.slice().reverse().map(a => [a, a]), CA.anio, 'caAnio')}
    <div class="grid g2">
      <div class="card"><div class="title">Lluvia de ${CA.anio} frente a lo normal <span class="sub">${N ? 'normal ' + esc(N.periodo) + ' y rango de 8 de cada 10 años' : 'la normal llega con la historia'}</span></div>
        ${gLeyenda([{ color: CA_C.ll, txt: 'Lluvia del mes' }].concat(N ? [{ color: CA_C.nor, txt: 'Normal (mediana)', linea: true }, { color: CA_C.nor, txt: 'Año seco (10 %) y lluvioso (90 %)', punteada: true }] : []))}
        ${gCombo({ cats: Mn, series: [{ nombre: 'Lluvia', vals: R.map(r => r ? Math.round(r.ll) : null), color: CA_C.ll, fmtTip: v => caF(v, 0) + ' mm' }].concat(N ? [{ nombre: 'Mediana', tipo: 'linea', vals: nm('llP50'), color: CA_C.nor, fmtTip: v => caF(v, 0) + ' mm' }, { nombre: 'Año seco (10 %)', tipo: 'linea', punteada: true, puntos: false, vals: nm('llP10'), color: CA_C.nor, fmtTip: v => caF(v, 0) + ' mm' }, { nombre: 'Año lluvioso (90 %)', tipo: 'linea', punteada: true, puntos: false, vals: nm('llP90'), color: CA_C.nor, fmtTip: v => caF(v, 0) + ' mm' }] : []), fmt: v => caF(v, 0), alto: 240, titulo: 'Lluvia mensual frente a la normal' })}
      </div>
      <div class="card"><div class="title">Temperatura de ${CA.anio} frente a lo normal <span class="sub">°C, promedio de cada mes</span></div>
        ${gLeyenda([{ color: CA_C.tmed, txt: 'Media del mes', linea: true }, { color: CA_C.man, txt: 'Mañana', punteada: true }].concat(N ? [{ color: CA_C.nor, txt: 'Normal', punteada: true }] : []))}
        ${caLinea({ cats: Mn, series: [{ nombre: 'Media', vals: R.map(r => r ? r.t : null), color: CA_C.tmed, puntos: true, grosor: 2.4 }, { nombre: 'Mañana', vals: R.map(r => r ? r.tMan : null), color: CA_C.man, punteada: true, puntos: true }].concat(N ? [{ nombre: 'Normal', vals: nm('t'), color: CA_C.nor, punteada: true }] : []), fmt: v => caF(v, 0) + '°', fmtTip: v => caF(v) + ' °C', alto: 240, etiquetaCada: 1, titulo: 'Temperatura mensual frente a la normal' })}
      </div>
    </div>
    <div class="card"><div class="title">Mes a mes en ${CA.anio} <span class="sub">la diferencia es frente a la normal${N ? ' ' + esc(N.periodo) : ''}</span></div>
      ${caTabla(['Mes', 'T media', 'Dif.', 'Mañana', 'Máx.', 'Mín.', 'Lluvia', 'Dif.', 'Días ≥1 mm', 'Radiación', 'ET₀', 'HR', 'Grados día'], filas)}
    </div>
    <div class="card"><div class="title">Año por año <span class="sub">promedios y totales de cada año con datos de la estación</span></div>
      ${caTabla(['Año', 'T media', 'Dif.', 'Mañana', 'Máx.', 'Mín.', 'Lluvia', 'Dif.', 'Días ≥1 mm', 'Radiación', 'ET₀', 'HR'], porAnio.slice().reverse().map(r => [`${r.a}${r.lleno ? '' : ' <small class="ca-tag">' + r.n + ' d</small>'}`, caF(r.t, 2) + '°', caAnom(caOk(nT) ? r.t - nT : null, 2, '°'), caF(r.tMan) + '°', caF(r.tmax) + '°', caF(r.tmin) + '°', caF(r.ll, 0) + ' mm', caAnom(r.lleno && nLl ? (r.ll / nLl - 1) * 100 : null, 0, ' %'), r.dl, caF(r.rad), caF(r.et0, 0), caF(r.hr, 0) + ' %']))}
    </div>
    ${larga.length > 8 ? `<div class="grid g2">
      <div class="card"><div class="title">Temperatura media anual desde ${larga[0].a} <span class="sub">con su tendencia</span></div>
        ${gLeyenda([{ color: CA_C.tmed, txt: 'Media del año', linea: true }, { color: CA_C.tmax, txt: 'Tendencia (Theil-Sen)', punteada: true }])}
        ${caLinea({ cats: larga.map(x => String(x.a)), series: [{ nombre: 'Media anual', vals: larga.map(x => x.t), color: CA_C.tmed, puntos: true, grosor: 2 }].concat(tT ? [{ nombre: 'Tendencia', vals: larga.map(x => Math.round((tT.a + tT.b * x.a) * 100) / 100), color: CA_C.tmax, punteada: true }] : []), refY: N && N.mensual ? [{ v: caProm(N.mensual.t), txt: 'normal ' + caF(caProm(N.mensual.t), 1) + '°' }] : [], fmt: v => caF(v, 1) + '°', fmtTip: v => caF(v, 2) + ' °C', alto: 230, etiquetaCada: 5, titulo: 'Temperatura anual' })}
        ${tT ? `<p class="hint">Tendencia ${tT.b >= 0 ? '+' : ''}${caF(tT.b * 10, 2)} °C por década (${pTxt(tT.p)}, Mann-Kendall; ${tT.p < 0.05 ? 'es significativa' : 'no es significativa'} al 5 %). ${tT.n} años.</p>` : ''}
      </div>
      <div class="card"><div class="title">Lluvia anual desde ${larga[0].a} <span class="sub">años completos</span></div>
        ${gCombo({ cats: larga.map(x => String(x.a)), series: [{ nombre: 'Lluvia anual', vals: larga.map(x => x.ll == null ? null : Math.round(x.ll)), color: CA_C.ll, fmtTip: v => caF(v, 0) + ' mm' }].concat(tL ? [{ nombre: 'Tendencia', tipo: 'linea', punteada: true, puntos: false, vals: larga.map(x => Math.round(tL.a + tL.b * x.a)), color: CA_C.tmax, fmtTip: v => caF(v, 0) + ' mm' }] : []), fmt: v => caF(v, 0), alto: 230, etiquetaCada: 5, titulo: 'Lluvia anual' })}
        ${tL ? `<p class="hint">Tendencia ${tL.b >= 0 ? '+' : ''}${caF(tL.b * 10, 0)} mm por década (${pTxt(tL.p)}; ${tL.p < 0.05 ? 'significativa' : 'no significativa'} al 5 %). Antes de ${esc((N.ajustePeriodo || '2017').slice(0, 4))} los años vienen del reanálisis ERA5 ajustado.</p>` : ''}
      </div>
    </div>` : ''}`;
}

function caEstadistica(fid) {
  const D = caPeriodo(caDias(fid)), todos = caDias(fid); if (D.length < 10) return '<div class="card"><p class="hint">Hacen falta al menos 10 días.</p></div>';
  const V = [['tmed', 'Temperatura media', '°C', 1], ['tMan', 'Temperatura de la mañana', '°C', 1], ['tmax', 'Temperatura máxima', '°C', 1], ['tmin', 'Temperatura mínima', '°C', 1], ['amp', 'Amplitud térmica', '°C', 1], ['ll', 'Lluvia', 'mm', 1], ['rad', 'Radiación', 'MJ/m²', 1], ['sol', 'Horas de sol', 'h', 1], ['et0', 'ET₀', 'mm', 2], ['hr', 'Humedad relativa', '%', 0], ['vpd', 'DPV', 'kPa', 2], ['v', 'Viento medio', 'km/h', 1], ['raf', 'Ráfaga máxima', 'km/h', 1], ['nub', 'Nubosidad', '%', 0]];
  const desc = V.map(([k, n, u, d]) => { const a = D.map(x => x[k]).filter(caOk); const m = caProm(a), s = caDe(a);
    return [`${n} <small>${u}</small>`, a.length, caF(m, d), caF(s, d), caOk(m) && m && caOk(s) ? caF(s / Math.abs(m) * 100, 0) + ' %' : '—', caF(caMin(a), d), caF(caCuantil(a, 0.05), d), caF(caCuantil(a, 0.25), d), caF(caCuantil(a, 0.5), d), caF(caCuantil(a, 0.75), d), caF(caCuantil(a, 0.95), d), caF(caMax(a), d)]; });
  const CV = [['tmed', 'T media'], ['amp', 'Amplitud'], ['ll', 'Lluvia'], ['rad', 'Radiación'], ['et0', 'ET₀'], ['hr', 'Humedad'], ['vpd', 'DPV'], ['v', 'Viento'], ['nub', 'Nubes']];
  const W = 640, pl = 86, pt = 70, cs = (W - pl - 6) / CV.length; let svg = '';
  CV.forEach(([k, n], i) => { svg += `<text x="${pl - 6}" y="${pt + cs * (i + 0.6)}" class="g-ax" text-anchor="end">${esc(n)}</text><text transform="translate(${pl + cs * (i + 0.5)},${pt - 6}) rotate(-45)" class="g-ax">${esc(n)}</text>`;
    CV.forEach(([k2, n2], j) => { const r = caPearson(D.map(x => x[k]), D.map(x => x[k2])); svg += `<rect x="${(pl + cs * j).toFixed(1)}" y="${(pt + cs * i).toFixed(1)}" width="${(cs - 2).toFixed(1)}" height="${(cs - 2).toFixed(1)}" rx="3" style="fill:${caEscR(r)}" data-tip="${esc(n)} y ${esc(n2)}: r = ${caF(r, 2)}"/><text x="${(pl + cs * (j + 0.5) - 1).toFixed(1)}" y="${(pt + cs * (i + 0.5) + 3).toFixed(1)}" class="ca-r" text-anchor="middle">${r == null ? '' : caF(r, 2)}</text>`; }); });
  // Lluvia: rachas y distribución
  let seca = 0, mSeca = 0, finSeca = '', hum = 0, mHum = 0, finHum = ''; D.forEach(d => { if (n0(d.ll) < 1) { seca++; hum = 0; if (seca > mSeca) { mSeca = seca; finSeca = d.fecha; } } else { hum++; seca = 0; if (hum > mHum) { mHum = hum; finHum = d.fecha; } } });
  const lluviosos = D.filter(d => n0(d.ll) >= 1); const cls = [[1, 5], [5, 10], [10, 20], [20, 40], [40, 1e9]]; const hist = cls.map(([a, b]) => lluviosos.filter(d => d.ll >= a && d.ll < b).length);
  const ext = (k, f) => { const x = D.filter(d => caOk(d[k])).sort((a, b) => f * (b[k] - a[k]))[0]; return x ? [x[k], x.fecha] : [null, '']; };
  const [tx, ftx] = ext('tmax', 1), [tn, ftn] = ext('tmin', -1), [lx, flx] = ext('ll', 1), [rx, frx] = ext('raf', 1);
  // Mapa de calor: perfil horario promedio por mes (todos los años)
  const per = Array.from({ length: 12 }, () => ({ t: [], llF: [], hr: [], rad: [] })); Object.values(CA.diario[fid] || {}).forEach(doc => Object.entries(doc.perfil || {}).forEach(([mm, P]) => { const o = per[+mm - 1]; ['t', 'llF', 'hr', 'rad'].forEach(k => { if (P[k]) o[k].push(P[k]); }); }));
  const perM = per.map(o => { const r = {}; ['t', 'llF', 'hr', 'rad'].forEach(k => { r[k] = Array.from({ length: 24 }, (_, h) => caProm(o[k].map(a => a[h]))); }); return r; });
  const horas = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0')); const Mn = caMesesCorto();
  const cajas = Array.from({ length: 12 }, (_, m) => todos.filter(d => +d.fecha.slice(5, 7) === m + 1).map(d => d.tmed)); const cajasLl = Array.from({ length: 12 }, (_, m) => { const porAnio = {}; todos.forEach(d => { if (+d.fecha.slice(5, 7) === m + 1) porAnio[d.fecha.slice(0, 4)] = (porAnio[d.fecha.slice(0, 4)] || 0) + n0(d.ll); }); return Object.values(porAnio); });
  return `${caChips([[30, '30 días'], [90, '90 días'], [365, '1 año'], [0, 'Todo']], CA.periodo, 'caPer')}
    <div class="card"><div class="title">Estadística descriptiva <span class="sub">${D.length} días · desviación, coeficiente de variación y percentiles</span></div>
      ${caTabla(['Variable diaria', 'n', 'Media', 'Desv.', 'CV', 'Mín.', 'P5', 'P25', 'Mediana', 'P75', 'P95', 'Máx.'], desc)}
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Correlación entre variables <span class="sub">Pearson, días del periodo</span></div>${caSvg(W, pt + cs * CV.length + 4, svg, 'Matriz de correlación')}
        <p class="hint">Verde: suben juntas. Rojo: una sube cuando la otra baja. Cerca de 0: sin relación lineal.</p></div>
      <div class="card"><div class="title">Viento <span class="sub">rumbo predominante de cada día</span></div>${caRosa(D)}
        <div class="ca-ext">${[['Día más caluroso', caF(tx) + ' °C', ftx], ['Noche más fría', caF(tn) + ' °C', ftn], ['Día más lluvioso', caF(lx) + ' mm', flx], ['Ráfaga más fuerte', caF(rx) + ' km/h', frx], ['Racha seca más larga', mSeca + ' días', finSeca ? 'hasta el ' + fechaCorta(finSeca) + ' ' + finSeca.slice(0, 4) : ''], ['Racha lluviosa más larga', mHum + ' días', finHum ? 'hasta el ' + fechaCorta(finHum) + ' ' + finHum.slice(0, 4) : '']].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><small>${c && /^\d{4}-/.test(c) ? fechaCorta(c) + ' ' + c.slice(0, 4) : esc(c || '')}</small></div>`).join('')}</div></div>
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Temperatura media diaria por mes <span class="sub">todos los años · caja: la mitad de los días</span></div>${caCajas(cajas, Mn, v => caF(v, 1) + '°', CA_C.tmed, 'Distribución de la temperatura por mes')}</div>
      <div class="card"><div class="title">Lluvia de cada mes según el año <span class="sub">mm del mes, un punto por año</span></div>${caCajas(cajasLl, Mn, v => caF(v, 0), CA_C.ll, 'Distribución de la lluvia mensual')}</div>
    </div>
    <div class="grid g2">
      <div class="card"><div class="title">Temperatura por hora y mes <span class="sub">perfil promedio de todos los años</span></div>${caCalor(horas.filter((_, h) => h % 1 === 0), Mn, (h, m) => perM[m].t[h], v => caF(v, 1) + ' °C', caEscT, 'Temperatura por hora y mes')}</div>
      <div class="card"><div class="title">Cuándo llueve <span class="sub">% de horas con lluvia, por hora y mes</span></div>${caCalor(horas, Mn, (h, m) => perM[m].llF[h] == null ? null : perM[m].llF[h] * 100, v => caF(v, 0) + ' %', caEscLl, 'Frecuencia de lluvia por hora y mes')}</div>
    </div>
    <div class="card"><div class="title">Días con lluvia según cuánto llovió <span class="sub">${lluviosos.length} de ${D.length} días (${caF(lluviosos.length / D.length * 100, 0)} %) con 1 mm o más · ${caF(caProm(lluviosos.map(d => d.ll)))} mm por día lluvioso</span></div>
      ${gCombo({ cats: ['1–5 mm', '5–10', '10–20', '20–40', '40 o más'], series: [{ nombre: 'Días', vals: hist, color: CA_C.ll, fmtTip: v => v + ' días' }], fmt: v => caF(v, 0), alto: 200, titulo: 'Distribución de la lluvia diaria' })}
    </div>`;
}

function caCultivo(fid) {
  const todos = caDias(fid); if (!todos.length) return '';
  let flor = []; try { flor = floracionesProbables(fid); } catch (e) {}
  const reciente = flor.find(x => x.flor <= hoyLocal() && x.flor >= sumarDias(hoyLocal(), -300)); const def = reciente ? reciente.flor : hoyLocal().slice(0, 4) + '-01-01'; const desde = CA.gddDesde || def;
  const G = todos.filter(d => d.fecha >= desde); let acc = 0; const cum = G.map(d => { acc += n0(d.gdd); return Math.round(acc); });
  const semanas = []; for (let k = 11; k >= 0; k--) { const fin = sumarDias(hoyLocal(), -7 * k), ini = sumarDias(fin, -6); const S = todos.filter(d => d.fecha >= ini && d.fecha <= fin); semanas.push({ ini, fin, h: caSuma(S.map(d => d.hHongo)) || 0, h90: caSuma(S.map(d => d.h90)) || 0, ll: caSuma(S.map(d => d.ll)) || 0, n: S.length }); }
  // Cada semana se compara con las semanas de la misma época (±30 días) de los años anteriores: percentil
  const porFecha = new Map(todos.map(d => [d.fecha, d])); const doy = f => Math.floor((Date.parse(f) - Date.parse(f.slice(0, 4) + '-01-01')) / 864e5);
  const historico = []; for (let i = 6; i < todos.length; i += 3) { const d = todos[i]; if (d.fecha >= sumarDias(hoyLocal(), -120)) break; let h = 0, n = 0; for (let j = 0; j < 7; j++) { const x = porFecha.get(sumarDias(d.fecha, -j)); if (x && caOk(x.hHongo)) { h += x.hHongo; n++; } } if (n === 7) historico.push([doy(d.fecha), h]); }
  const pctl = s => { const dd = doy(s.fin); const ref = historico.filter(([x]) => Math.min(Math.abs(x - dd), 365 - Math.abs(x - dd)) <= 30).map(q => q[1]); return ref.length >= 20 ? ref.filter(v => v < s.h).length / ref.length * 100 + ref.filter(v => v === s.h).length / ref.length * 50 : null; };
  semanas.forEach(s => { s.p = pctl(s); });
  const nivel = s => s.p == null ? (s.h >= 40 ? ['alto', 'mal'] : s.h >= 20 ? ['medio', 'medio'] : ['bajo', 'bien']) : s.p >= 75 ? ['alto para la época', 'mal'] : s.p >= 40 ? ['normal para la época', 'medio'] : ['bajo para la época', 'bien'];
  const anio = hoyLocal().slice(0, 4); const Mn = caMesesCorto();
  const M = Array.from({ length: 12 }, (_, m) => { const D = todos.filter(d => d.fecha.slice(0, 4) === anio && +d.fecha.slice(5, 7) === m + 1); const hs = caSuma(D.map(d => d.n)); return D.length ? [Mn[m], caF(caSuma(D.map(d => d.hOpt)) / hs * 100, 0) + ' %', caSuma(D.map(d => d.hCal)), caSuma(D.map(d => d.hFrio)), caSuma(D.map(d => d.h90)), caSuma(D.map(d => d.hHongo)), caF(caSuma(D.map(d => d.gdd)), 0), caF(caSuma(D.map(d => d.bal)), 0) + ' mm'] : null; }).filter(Boolean);
  return `<div class="grid g2">
      <div class="card"><div class="title">Grados día acumulados <span class="sub">base 10 °C · desde el ${fechaCorta(desde)} ${desde.slice(0, 4)}</span></div>
        <div class="ca-gdd"><label class="f">Contar desde<input type="date" value="${desde}" onchange="caGdd(this.value)"></label>${flor[0] ? `<button class="btn ghost small" onclick="caGdd('${flor[0].flor}')">Floración probable del ${fechaCorta(flor[0].flor)}</button>` : ''}</div>
        <div class="ca-big"><b>${caF(acc, 0)}</b><span>°C·día en ${G.length} días · ${caF(G.length ? acc / G.length : null, 1)} por día</span></div>
        ${G.length > 1 ? gCombo({ cats: G.map(d => fechaCorta(d.fecha) + (G.length > 300 ? ' ' + d.fecha.slice(2, 4) : '')), series: [{ nombre: 'Grados día acumulados', tipo: 'area', puntos: false, vals: cum, color: CA_C.tmed, fmtTip: v => caF(v, 0) + ' °C·día' }], fmt: v => caF(v, 0), alto: 200, etiquetaCada: Math.max(1, Math.ceil(G.length / 8)), titulo: 'Grados día acumulados' }) : ''}
        <p class="hint">Grado día = temperatura media del día (máxima + mínima ÷ 2) menos 10 °C. Sirve para comparar el avance del fruto entre años y lotes: a más grados día acumulados, más rápido madura.</p>
      </div>
      <div class="card"><div class="title">Condiciones para hongos, últimas 12 semanas <span class="sub">horas con humedad de 90 % o más entre 15 y 28 °C</span></div>
        <div class="ca-big"><b class="ca-niv-b ${nivel(semanas[11])[1]}">${semanas[11].h} h</b><span>en los últimos 7 días · <b class="ca-niv ${nivel(semanas[11])[1]}">${nivel(semanas[11])[0]}</b>${semanas[11].p != null ? ' · más que el ' + caF(semanas[11].p, 0) + ' % de las semanas de esta época desde 2017' : ''}</span></div>
        ${gCombo({ cats: semanas.map(s => fechaCorta(s.ini)), series: [{ nombre: 'Horas favorables', vals: semanas.map(s => s.h), color: CA_C.hr, fmtTip: v => v + ' h' }], fmt: v => caF(v, 0), alto: 200, titulo: 'Horas favorables a hongos por semana' })}
        <p class="hint">Horas con el aire casi saturado (posible hoja mojada) y la temperatura en que germinan las esporas de roya, ojo de gallo y mancha de hierro. Cada semana se compara con las mismas semanas de los años anteriores; confírmelo con el muestreo de sanidad del lote.</p>
      </div>
    </div>
    <div class="card"><div class="title">El cafetal mes a mes en ${anio} <span class="sub">horas en rango óptimo (18 a 22 °C), calor y frío</span></div>
      ${M.length ? caTabla(['Mes', 'Horas óptimas', 'Horas ≥ 27 °C', 'Horas < 12 °C', 'Horas HR ≥ 90 %', 'Horas para hongos', 'Grados día', 'Lluvia − ET₀'], M) : '<p class="hint">Sin datos del año.</p>'}
      <p class="hint">El arábigo crece mejor con medias de 18 a 22 °C; las horas sobre 27 °C estresan la planta y pueden abortar flores, y bajo 12 °C se frena el crecimiento.</p>
    </div>`;
}

function caDatos(fid) {
  const dias = caDias(fid), M = CA.meta[fid] || {}, N = CA.normal[fid]; const anios = [...new Set(dias.map(d => d.fecha.slice(0, 4)))].sort();
  const cob = anios.map(a => { const D = dias.filter(d => d.fecha.slice(0, 4) === a); const fin = a === hoyLocal().slice(0, 4) ? hoyLocal() : a + '-12-31'; const tot = Math.round((Date.parse(fin) - Date.parse(a + '-01-01')) / 864e5) + 1;
    return [a, D.length + ' de ' + tot, caF(D.length / tot * 100, 1) + ' %', D.filter(d => d.n >= 24).length, D.filter(d => d.src === 'archivo').length, D.filter(d => d.src === 'modelo').length]; });
  const hoy = hoyLocal(); const meses = []; for (let k = 0; k < 18; k++) { const m = sumarDias(hoy.slice(0, 7) + '-01', -27 * k).slice(0, 7); if (!meses.includes(m) && m >= (anios[0] || hoy.slice(0, 4)) + '-01') meses.push(m); }
  if (!CA.mesHoras || !meses.includes(CA.mesHoras)) CA.mesHoras = meses[0];
  const S = N && N.ajuste; const Mn = caMesesCorto(); const corr = (M.corridas || []).slice(-12).reverse();
  return `<div class="grid g2">
      <div class="card"><div class="title">De dónde salen los datos</div>
        <div class="ca-ext ca-fuente">
          <div><span>Punto de la finca</span><b class="mono">${caF(M.lat, 5)}, ${caF(M.lon, 5)}</b><small>${caOk(M.alt) ? caF(M.alt, 0) + ' msnm' : 'sin altitud'}</small></div>
          <div><span>Celda del modelo</span><b class="mono">${M.grid ? caF(M.grid[0], 3) + ', ' + caF(M.grid[1], 3) : '—'}</b><small>se corrige a ${caF(M.elevFuente, 0)} m</small></div>
          <div><span>Frecuencia</span><b>cada 30 min</b><small>${M.act ? 'última corrida ' + caHace(M.act) : 'sin corridas todavía'}</small></div>
        </div>
        <p class="hint">${esc(M.fuente || 'Open-Meteo')}. Desde 2017 cada hora viene del modelo ECMWF IFS (9 km), el mismo del pronóstico, así la serie es pareja. Son datos de modelo para el punto de la finca, no de una estación física: si tiene pluviómetro, sus registros manuales mandan ese día y sirven para comparar.</p>
        ${corr.length ? `<div class="ca-corr">${corr.map(c => `<span>${fechaCorta(c.slice(0, 10))} ${esc(c.slice(11, 16))}</span>`).join('')}</div><p class="hint">Últimas corridas (hora de Bogotá). GitHub a veces demora unos minutos una corrida; cada una vuelve a pedir los últimos 10 días, así que no quedan huecos.</p>` : ''}
      </div>
      <div class="card"><div class="title">Cobertura por año</div>
        ${caTabla(['Año', 'Días con dato', 'Cobertura', 'Días completos (24 h)', 'Del archivo', 'Del registro cada 30 min'], cob.reverse())}
        ${N ? `<p class="hint">Normal ${esc(N.periodo)}: ${N.anios} años. ${esc(N.fuente || '')}.</p>` : '<p class="hint">La normal 1991-2020 llega con la primera corrida completa.</p>'}
      </div>
    </div>
    ${S ? `<div class="card"><div class="title">Ajuste de la serie larga <span class="sub">ERA5 llevado al modelo actual con ${esc(N.ajustePeriodo || '')}</span></div>
      ${caTabla(['', ...Mn], [['Temperatura (°C)', ...S.t.map(v => caAnom(v, 2))], ['Lluvia (×)', ...S.ll.map(v => caF(v, 2))], ['Radiación (×)', ...S.rad.map(v => caF(v, 2))], ['ET₀ (×)', ...S.et0.map(v => caF(v, 2))], ['Días comparados', ...S.dias]])}
      <p class="hint">Corrección por delta en temperatura y por escala en lluvia, radiación y ET₀, calculada mes a mes con los días en que existen las dos fuentes. Así la normal y la tendencia se comparan con lo que se registra hoy sin un salto artificial.</p></div>` : ''}
    <div class="card"><div class="title">Descargar los datos</div>
      <div class="ca-gdd"><label class="f">Mes con cada hora<select onchange="caMesH(this.value)">${meses.map(m => `<option value="${m}" ${m === CA.mesHoras ? 'selected' : ''}>${MESES[+m.slice(5) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select></label>
        <button class="btn ghost small" onclick="caCSVHoras('${fid}','${CA.mesHoras}')">Horas del mes (CSV)</button><button class="btn ghost small" onclick="caCSVDiario('${fid}')">Todos los días (CSV)</button></div>
      <p class="hint">Los archivos traen todas las variables, listas para Excel, Python o R.</p>
    </div>`;
}
function caCSVDiario(fid) { const f = (fincas.find(x => x.id === fid) || {}).nombre || 'finca'; descargarCSV('clima-diario-' + f.replace(/\s+/g, '-').toLowerCase() + '.csv', [['fecha', 'fuente', ...CA_DIARIAS]].concat(caDias(fid).map(d => [d.fecha, d.src, ...CA_DIARIAS.map(k => d[k] == null ? '' : d[k])]))); }
async function caCSVHoras(fid, mes) {
  const k = caId(fid) + '_' + mes; let doc = CA.horas[k]; if (!doc) { try { const s = await dbNS.doc('climaHoras/' + k).get(); doc = s && s.exists ? s.data() : null; CA.horas[k] = doc || { dias: {} }; } catch (e) {} }
  if (!doc || !doc.dias || !Object.keys(doc.dias).length) { toast('Ese mes no tiene horas guardadas', 'err'); return; }
  const C = ['t', 'hr', 'td', 'll', 'nub', 'pres', 'v', 'dir', 'raf', 'rad', 'radDir', 'radDif', 'sol', 'et0', 'vpd', 'ts', 'hs']; const filas = [['fecha_hora', 'fuente', ...C]];
  Object.keys(doc.dias).sort().forEach(dd => { const x = doc.dias[dd]; for (let h = 0; h < 24; h++) { if (!x.h || !x.h.t || !caOk(x.h.t[h])) continue; filas.push([mes + '-' + dd + ' ' + String(h).padStart(2, '0') + ':00', x.src, ...C.map(c => x.h[c] && x.h[c][h] != null ? x.h[c][h] : '')]); } });
  descargarCSV('clima-horas-' + mes + '.csv', filas);
}

function caPanel(fid) {
  const f = fincas.find(x => x.id === fid); if (!f) return '';
  const M = CA.meta[fid];
  if (!caHay(fid)) {
    const punto = f.geoRef && caOk(f.geoRef.lat);
    return `<div class="card ca"><div class="ca-cab"><div><span class="ca-ojo">Estación automática</span><h3>${esc(f.nombre)}</h3></div></div>
      <p class="hint">${punto ? (M ? 'La historia se está cargando; en la próxima corrida aparecen los datos.' : 'El registro automático tomará el clima de este punto cada 30 minutos: temperatura, lluvia, radiación, viento, humedad y suelo, con la historia desde 2017 y la normal 1991-2020. Los primeros datos aparecen en la primera corrida.') : 'Ubique la finca en el mapa (Finca › trazar con el plano o el GPS) para que la app registre su clima sola.'}</p></div>`;
  }
  const tabs = [['ahora', 'Ahora'], ['diario', 'Día a día'], ['meses', 'Meses y años'], ['estad', 'Estadística'], ['cultivo', 'Cultivo'], ['datos', 'Datos']];
  const cuerpo = { ahora: caAhora, diario: caDiario, meses: caMesesAnios, estad: caEstadistica, cultivo: caCultivo, datos: caDatos }[CA.tab] || caAhora;
  let html = ''; try { html = cuerpo(fid, f); } catch (e) { html = `<div class="card"><p class="hint">No se pudo armar esta parte: ${esc(e.message)}</p></div>`; try { dlog('✗ Clima automático: ' + e.message, 'err'); } catch (x) {} }
  const ult = M && M.ultima; const dias = caDias(fid);
  return `<section class="ca">
    <div class="ca-cab"><div><span class="ca-ojo"><i class="ca-pulso"></i>Estación automática · cada 30 min</span><h3 class="ca-h">${esc(f.nombre)}${ult && caOk(ult.t) ? ` <span class="ca-t">${caF(ult.t)} °C</span>` : ''}</h3>
      <p>${M && M.act ? 'Actualizado ' + caHace(M.act) + ' · ' : ''}${caF(dias.length, 0)} días registrados desde el ${fechaCorta(dias[0].fecha)} de ${dias[0].fecha.slice(0, 4)}</p></div></div>
    <div class="ca-tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" class="${CA.tab === k ? 'on' : ''}" onclick="caTab('${k}')">${t}</button>`).join('')}</div>
    <div class="ca-cuerpo">${html}</div>
    <div class="sec-label ca-sep">Agua, floración y registros del pluviómetro</div>
  </section>`;
}

(function () {
  const _r = renderClima; renderClima = function () {
    const fid = scSt.fincaId; const r = _r.apply(this, arguments);
    try {
      const host = document.getElementById('sc-cuerpo'); if (!host) return r;
      host.insertAdjacentHTML('afterbegin', caPanel(fid));
      // Lo de «coordenadas listas para traer el clima» ya no aplica: la app lo trae sola
      host.querySelectorAll('.t123-ll small').forEach(s => { s.textContent = 'La app ya registra sola el clima de este punto cada 30 minutos (arriba).'; });
      // Los días automáticos de la tabla de registros no se editan ni se borran
      host.querySelectorAll('button[onclick*="auto-"]').forEach(b => { const td = b.closest('td'); if (td) td.innerHTML = '<span class="ca-tag">automático</span>'; });
    } catch (e) { try { dlog('✗ Clima automático: ' + e.message, 'err'); } catch (x) {} }
    return r;
  };
})();
(function () { let k = 0; const go = () => { if (typeof dbNS !== 'undefined' && dbNS && typeof datosCargados !== 'undefined' && datosCargados) { caSuscribir(); return; } if (++k < 240) setTimeout(go, 500); }; setTimeout(go, 600); })();
