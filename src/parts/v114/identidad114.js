/* ================= v114 · Identidad «Origen · Cafetal» ================= */
document.documentElement.dataset.identidad = 'origen';
// El saludo de Hoy: la primera frase («Buenas tardes.») en cursiva de oro, el resto en tinta.
(function () {
  let pend = false;
  const pintar = () => { pend = false; document.querySelectorAll('.h46-cab h2').forEach(h => {
    if (h.querySelector('.o114-sal') || h.children.length) return;
    const t = h.textContent, m = t.match(/^(\s*[^.!?]{2,40}[.!?])(\s+[\s\S]*)$/); if (!m) return;
    h.textContent = ''; const em = document.createElement('em'); em.className = 'o114-sal'; em.textContent = m[1];
    h.append(em, document.createElement('br'), document.createTextNode(m[2].trim())); });
    // el nombre del área en la cabecera va en su propia caja, para recortarse con «…» sin empujar el botón de ayuda
    const eb = document.getElementById('eyebrow27'); if (eb) [...eb.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const sp = document.createElement('span'); sp.className = 'o114-eb'; sp.textContent = n.textContent.trim(); eb.replaceChild(sp, n); } }); };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } };
  const ini = () => { pedir(); ['content', 'topbar'].forEach(i => { const v = document.getElementById(i); if (v) new MutationObserver(pedir).observe(v, { childList:true, subtree:true, characterData:true }); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();

/* Mercado del café: cada tendencia es una serie de tiempo con fechas, rejilla, mínimo, máximo y último valor */
let n114 = 0;
function fechasSerie114(vals) {
  let M = {}; try { M = mercado67() || {}; } catch (e) {}
  const C = [(M.historial || []).map(h => [h.fecha, n0(h.v)]), (M.historial || []).map(h => [h.fecha, n0(h.bolsaNY)]), (M.trmHist || []).map(h => [h.fecha, n0(h.v)])];
  for (let k = 0; k < C.length; k++) { const a = C[k]; if (a.length === vals.length && a.every((p, i) => p[1] === vals[i])) return { pts: a, k }; }
  return null;
}
function spark67(vals, col, f) {
  f = f || (v => num(Math.round(v)));
  const S = fechasSerie114(vals || []);
  const P = S ? S.pts.filter(p => isFinite(p[1]) && p[1] > 0 && p[0]) : (vals || []).filter(v => isFinite(v) && v > 0).map(v => [null, v]);
  if (P.length < 2) return '<i class="m67-sin">la tendencia aparece con más días de datos</i>';
  const tono = S ? ['var(--accent)', 'var(--c2)', 'var(--c4)'][S.k] : 'var(--accent)';
  const W = 320, H = 118, L = 4, R = 52, T = 10, B = 24, w = W - L - R, h = H - T - B;
  const V = P.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const x = i => L + i * w / (P.length - 1), y = v => T + h - (v - mn) / rg * h;
  const d = P.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ');
  const id = 'o114g' + (++n114), ult = P[P.length - 1], ch = (ult[1] / P[0][1] - 1) * 100;
  const fc = s => s ? fechaCorta(String(s).slice(0, 10)) : '';
  const marcas = P[0][0] ? [0, Math.round((P.length - 1) / 2), P.length - 1].map((i, j) => `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][j]}" class="o114-tx">${esc(fc(P[i][0]))}</text>`).join('') : '';
  const rej = [mx, (mx + mn) / 2, mn].map((v, j) => `<line x1="${L}" x2="${L + w}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="o114-gr${j === 1 ? ' m' : ''}"/>`).join('');
  const ety = `<text x="${W - 2}" y="${(y(mx) + 4).toFixed(1)}" text-anchor="end" class="o114-tx">${esc(f(mx))}</text><text x="${W - 2}" y="${(y(mn) + 4).toFixed(1)}" text-anchor="end" class="o114-tx">${esc(f(mn))}</text>`;
  const cx = x(P.length - 1), cy = y(ult[1]);
  return `<div class="m67-sp o114-sp" style="--o114-c:${tono}"><svg viewBox="0 0 ${W} ${H}" class="o114-sv" role="img" aria-label="Serie de tiempo de ${P.length} datos${P[0][0] ? ', del ' + esc(fc(P[0][0])) + ' al ' + esc(fc(ult[0])) : ''}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tono}" stop-opacity=".28"/><stop offset="1" stop-color="${tono}" stop-opacity="0"/></linearGradient></defs>
    ${rej}<path d="${d} L${cx.toFixed(1)},${T + h} L${L},${T + h} Z" fill="url(#${id})"/><path d="${d}" class="o114-ln"/>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" class="o114-halo"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" class="o114-pt"/>${ety}${marcas}</svg>
    <div><span>${P.length} datos${P[0][0] ? ' · ' + esc(fc(P[0][0])) + ' a ' + esc(fc(ult[0])) : ''}</span><em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : '−'}${num(redondear(Math.abs(ch), 1))} % en el periodo</em></div></div>`;
}

/* ================= v114 · Hoy en el celular: otra composición =================
   Una cifra protagonista (el precio de su café) con su serie de tiempo grande y táctil en la portada; debajo, una hoja
   con lo esencial: mercado en tres fichas, cuatro acciones redondas y la semana de la finca. Lo demás de Hoy sigue abajo.
   Solo en pantallas de celular; el computador queda como estaba. */
const H114 = { rango: '3M', sel: null };
const movil114 = () => window.matchMedia('(max-width:760px)').matches;
const quieto114 = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function serieFNC114() { let M = {}; try { M = mercado67() || {}; } catch (e) {} return { M, P: (M.historial || []).map(h => [String(h.fecha || '').slice(0, 10), n0(h.v)]).filter(p => p[0] && p[1] > 0) }; }
function recorte114(P, r) { if (r === 'Todo' || P.length < 3) return P; const ult = parseFecha(P[P.length - 1][0]); const d = new Date(ult.getTime()); d.setUTCMonth(d.getUTCMonth() - (r === '1M' ? 1 : 3)); const lim = d.toISOString().slice(0, 10); const Q = P.filter(p => p[0] >= lim); return Q.length >= 2 ? Q : P; }
function suave114(Q) { if (Q.length < 3) return Q.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const n = Q.length, m = new Array(n), dk = []; for (let i = 0; i < n - 1; i++) dk.push((Q[i + 1][1] - Q[i][1]) / ((Q[i + 1][0] - Q[i][0]) || 1));
  m[0] = dk[0]; m[n - 1] = dk[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = dk[i - 1] * dk[i] <= 0 ? 0 : (dk[i - 1] + dk[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (!dk[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / dk[i], b = m[i + 1] / dk[i], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * dk[i]; m[i + 1] = t * b * dk[i]; } }
  let d = 'M' + Q[0][0].toFixed(1) + ',' + Q[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) { const h = (Q[i + 1][0] - Q[i][0]) / 3; d += ` C${(Q[i][0] + h).toFixed(1)},${(Q[i][1] + m[i] * h).toFixed(1)} ${(Q[i + 1][0] - h).toFixed(1)},${(Q[i + 1][1] - m[i + 1] * h).toFixed(1)} ${Q[i + 1][0].toFixed(1)},${Q[i + 1][1].toFixed(1)}`; }
  return d; }
function grande114(P) { const W = 360, H = 150, T = 14, Bm = 8; const V = P.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const x = i => i * W / (P.length - 1), y = v => T + (H - T - Bm) * (1 - (v - mn) / rg);
  const d = suave114(P.map((p, i) => [x(i), y(p[1])]));
  const prom = V.reduce((a, b) => a + b, 0) / V.length;
  return { W, H, x, y, svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="o114-big" aria-hidden="true"><defs><linearGradient id="o114bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D59A" stop-opacity=".26"/><stop offset=".55" stop-color="#F1D59A" stop-opacity=".07"/><stop offset="1" stop-color="#F1D59A" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${y(prom).toFixed(1)}" y2="${y(prom).toFixed(1)}" class="o114-prom" vector-effect="non-scaling-stroke"/>
    <path d="${d} L${W},${H} L0,${H} Z" fill="url(#o114bg)" class="o114-area"/><path d="${d}" class="o114-linea" pathLength="1" vector-effect="non-scaling-stroke"/>
    <line class="o114-cur" x1="0" x2="0" y1="0" y2="${H}" vector-effect="non-scaling-stroke" style="display:none"/></svg>` }; }
function mini114(V, col) { V = V.filter(v => isFinite(v) && v > 0); if (V.length < 2) return ''; const W = 96, H = 30, mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const d = V.map((v, i) => (i ? 'L' : 'M') + (i * W / (V.length - 1)).toFixed(1) + ',' + (2 + (H - 4) * (1 - (v - mn) / rg)).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="o114-mini" aria-hidden="true"><path d="${d}" style="stroke:${col}" vector-effect="non-scaling-stroke"/></svg>`; }
function cambio114(a, b) { if (!a || !b) return ''; const p = (a / b - 1) * 100; return `<em class="${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'} ${num(redondear(Math.abs(p), 1))} %</em>`; }
function contar114(el, fin, fmt) { if (!el) return; if (quieto114()) { el.textContent = fmt(fin); return; } const ini = fin * .94, t0 = performance.now(), dur = 750;
  const paso = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(ini + (fin - ini) * e); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
function heroHoy114() {
  const tb = document.getElementById('topbar'); if (!tb) return; let h = document.getElementById('o114-hero');
  if (!h) { h = document.createElement('section'); h.id = 'o114-hero'; h.className = 'o114-hero'; const ci = document.getElementById('cinta60'); tb.insertBefore(h, ci || null); }
  const { M, P: P0 } = serieFNC114(); if (P0.length < 2 || !M.v) { h.innerHTML = ''; return; }
  const P = recorte114(P0, H114.rango); const G = grande114(P); const ult = P[P.length - 1], pri = P[0];
  const dif = n0(M.v) - pri[1], pc = (n0(M.v) / pri[1] - 1) * 100; const fcorta = s => fechaCorta(s);
  let fin = null; try { fin = fincasActivas()[0]; } catch (e) {}
  h.innerHTML = `<p class="o114-sal"><em>${esc(saludo())}</em>${fin ? ' · ' + esc(fin.nombre) : ''}</p>
    <span class="o114-k">Precio interno FNC · por carga</span>
    <b class="o114-v" id="o114-v">$${num(Math.round(M.v))}</b>
    <div class="o114-d" id="o114-d"><em class="${dif >= 0 ? 'up' : 'dn'}">${dif >= 0 ? '▲' : '▼'} $${num(Math.round(Math.abs(dif)))} · ${num(redondear(Math.abs(pc), 1))} %</em><span>desde el ${esc(fcorta(pri[0]))}</span></div>
    <div class="o114-graf" id="o114-graf">${G.svg}<i class="o114-pt" id="o114-pt"></i></div>
    <div class="o114-ej"><span>${esc(fcorta(pri[0]))}</span><span>${esc(fcorta(ult[0]))}</span></div>
    <div class="o114-rg" role="tablist" aria-label="Periodo de la gráfica">${['1M', '3M', 'Todo'].map(r => `<button type="button" role="tab" aria-selected="${r === H114.rango}" class="${r === H114.rango ? 'on' : ''}" onclick="H114.rango='${r}';heroHoy114()">${r === 'Todo' ? 'Todo' : r.replace('M', ' mes' + (r === '1M' ? '' : 'es'))}</button>`).join('')}</div>`;
  contar114(document.getElementById('o114-v'), n0(M.v), v => '$' + num(Math.round(v)));
  tactil114(P, G, v => '$' + num(Math.round(v)), '$' + num(Math.round(M.v)));
}
function tactil114(P, G, fmt, vFin) {
  const g = document.getElementById('o114-graf'); if (!g) return; const pt = document.getElementById('o114-pt'), cur = g.querySelector('.o114-cur'), vEl = document.getElementById('o114-v'), dEl = document.getElementById('o114-d'); const dOrig = dEl.innerHTML;
  const marca = ev => { const r = g.getBoundingClientRect(); const cx = Math.max(0, Math.min(r.width, (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left)); const i = Math.round(cx / r.width * (P.length - 1)); const p = P[i];
    const px = G.x(i) / G.W * r.width, py = G.y(p[1]) / G.H * r.height; pt.style.transform = `translate(${px}px, ${py}px)`; pt.style.opacity = 1; cur.setAttribute('x1', G.x(i)); cur.setAttribute('x2', G.x(i)); cur.style.display = '';
    vEl.textContent = fmt(p[1]); dEl.innerHTML = `<span>${esc(p[2] || fechaLarga(p[0]))}</span>`; };
  const suelta = () => { pt.style.opacity = 0; cur.style.display = 'none'; vEl.textContent = vFin; dEl.innerHTML = dOrig; };
  g.addEventListener('pointerdown', e => { try { g.setPointerCapture(e.pointerId); } catch (x) {} marca(e); }); g.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') marca(e); }); g.addEventListener('pointerup', suelta); g.addEventListener('pointercancel', suelta); g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') suelta(); });
}
function hojaHoy114() {
  const v = document.getElementById('view-hoy'); if (!v) return; let s = document.getElementById('o114-hoja'); if (s) s.remove();
  let M = {}, C = {}; try { M = mercado67() || {}; } catch (e) {} try { C = cifrasHoy46() || {}; } catch (e) {}
  const H = M.historial || [], HN = H.map(h => n0(h.bolsaNY)), HT = (M.trmHist || []).map(h => n0(h.v));
  const fichas = [
    ['Bolsa NY', M.bolsaNY ? num(redondear(M.bolsaNY, 2)) : '—', '¢/lb', cambio114(HN.at(-1), HN.at(-2)), mini114(HN, 'var(--c2)')],
    ['Dólar', M.dolar ? '$' + num(Math.round(M.dolar)) : '—', 'frente a la TRM', M.trm && M.dolar ? cambio114(M.dolar, M.trm) : '', ''],
    ['TRM', M.trm ? '$' + num(Math.round(M.trm)) : '—', 'oficial', cambio114(HT.at(-1), HT.at(-2)), mini114(HT, 'var(--c4)')]];
  let acc = []; try { acc = masUsadas57(4); } catch (e) {}
  const kS = n0(C.kSem), kA = n0(C.kSemA); const pc = kA ? (kS / kA - 1) * 100 : null; const meta = Math.max(kS, kA, 1);
  s = document.createElement('section'); s.id = 'o114-hoja'; s.className = 'o114-hoja';
  s.innerHTML = `<div class="o114-fichas">${fichas.map((f, i) => `<button type="button" class="o114-f o114-in" style="--d:${80 + i * 60}ms" onclick="document.getElementById('m67') && (document.documentElement.classList.add('o114-mercado'), document.getElementById('m67').scrollIntoView({behavior:'smooth'}))"><span>${f[0]}</span><b>${f[1]}</b><small>${f[2]}</small>${f[3]}${f[4]}</button>`).join('')}</div>
    <div class="o114-acc o114-in" style="--d:260ms">${acc.map(a => `<button type="button" onclick="hacer57('${a.k}')"><i>${typeof svg57 === 'function' ? svg57(a.k) : ''}</i><span>${esc(a.t.replace(' de cosecha', '').replace(' surco a surco', '').replace('Compra, gasto o ingreso', 'Gasto').replace(' de trabajo', ''))}</span></button>`).join('')}<button type="button" class="mas" onclick="centroRegistro57()"><i><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></i><span>Todo</span></button></div>
    <article class="o114-sem o114-in" style="--d:340ms"><header><span>Esta semana en la finca</span><button type="button" class="o114-lk" onclick="ir('panel')">Cosecha ›</button></header>
      <div class="o114-sem-v"><b id="o114-kg">${num(Math.round(kS))}</b><small>kg de cereza</small>${pc != null ? `<em class="${pc >= 0 ? 'up' : 'dn'}">${pc >= 0 ? '▲' : '▼'} ${num(redondear(Math.abs(pc), 0))} % frente a la semana pasada</em>` : ''}</div>
      <div class="o114-barras"><i style="--w:${(kS / meta * 100).toFixed(1)}%"><span>Esta semana</span></i><i class="a" style="--w:${(kA / meta * 100).toFixed(1)}%"><span>Semana pasada · ${num(Math.round(kA))} kg</span></i></div>
      <ul class="o114-filas">
        <li onclick="hacer57('pago')"><span>Por pagar a recolectores</span><b>$${num(Math.round(n0(C.rec)))}</b><small>${n0(C.nRec)} persona${n0(C.nRec) === 1 ? '' : 's'}</small></li>
        <li onclick="ir('planeacion')"><span>Órdenes de trabajo abiertas</span><b>${(C.ab || []).length}</b><small>${(C.venc || []).length ? (C.venc || []).length + ' vencidas' : 'al día'}</small></li>
        <li onclick="ir('panel')"><span>Rendimiento reciente</span><b>${C.kh != null ? num(redondear(C.kh, 1)) : '—'}</b><small>kg por hora</small></li>
      </ul>
      <button type="button" class="o114-sec" onclick="exportarPlanSemanalPDF()">Plan semanal en PDF</button></article>`;
  v.insertBefore(s, v.firstChild);
  contar114(document.getElementById('o114-kg'), kS, x => num(Math.round(x)));
}
function hoy114() { document.documentElement.dataset.vista = typeof vistaActual === 'string' ? vistaActual : ''; if (!movil114()) { const h = document.getElementById('o114-hero'); if (h) h.innerHTML = ''; const s = document.getElementById('o114-hoja'); if (s) s.remove(); return; }
  try { heroHoy114(); } catch (e) { dlog && dlog('✗ hoy 114: ' + e.message, 'err'); } try { hojaHoy114(); } catch (e) { dlog && dlog('✗ hoja 114: ' + e.message, 'err'); } }
const _renderHoy114 = renderHoy; renderHoy = function () { const r = _renderHoy114.apply(this, arguments); try { hoy114(); } catch (e) {} return r; };
const _showView114 = showView; showView = function () { const r = _showView114.apply(this, arguments); try { document.documentElement.dataset.vista = vistaActual; if (vistaActual === 'hoy' && movil114() && !document.getElementById('o114-hoja')) hoy114(); } catch (e) {} return r; };
window.addEventListener('resize', () => { clearTimeout(H114.t); H114.t = setTimeout(() => { try { if (vistaActual === 'hoy') hoy114(); } catch (e) {} }, 250); });

/* ================= v114 · La misma forma en las demás pantallas del celular =================
   Cada pantalla abre con su cifra principal en grande y su serie de tiempo táctil en la portada. */
const anio114 = () => hoyLocal().slice(0, 4);
const deAnio114 = f => String(f || '').slice(0, 4) === anio114();
function agrupa114(items, fF, fV) { const m = new Map(); items.forEach(x => { const f = String(fF(x) || '').slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(f)) return; const v = n0(fV(x)); if (!isFinite(v)) return; m.set(f, (m.get(f) || 0) + v); }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])); }
function semanal114(D, prom) { const m = new Map(); D.forEach(([f, v]) => { const k = typeof lunes46 === 'function' ? lunes46(f) : f; const o = m.get(k) || { s: 0, n: 0 }; o.s += v; o.n++; m.set(k, o); }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, o]) => [k, prom ? o.s / o.n : o.s, 'Semana del ' + fechaCorta(k)]); }
function acumula114(D) { let a = 0; return D.map(([f, v]) => [f, a += v]); }
function cfgPortada114(vista) {
  const R = (typeof registros !== 'undefined' ? registros : []) || [];
  const kgFmt = v => num(Math.round(v)), pesos = v => '$' + num(Math.round(v)), corto = v => { if (typeof fmtCorto !== 'function' || !v) return pesos(v); const t = String(fmtCorto(v)); return /\$/.test(t) ? t : '$' + t; };
  switch (vista) {
    case 'panel': { const D = agrupa114(R, r => r.fecha, r => r.kg); return { k: 'Cereza recolectada · ' + anio114(), v: D.filter(d => deAnio114(d[0])).reduce((s, d) => s + d[1], 0), fmt: kgFmt, u: 'kg', D, modo: 'suma', ir: null }; }
    case 'tablero': { const D = agrupa114(R.filter(r => deAnio114(r.fecha)), r => r.fecha, r => r.kg); return { k: 'Cereza acumulada del año', v: D.reduce((s, d) => s + d[1], 0), fmt: kgFmt, u: 'kg', D, modo: 'acum' }; }
    case 'analisis': { const Ds = typeof dias45 === 'function' ? dias45(R) : []; const D = Ds.filter(d => d.h > 0).map(d => [d.f, d.kg / d.h]); const ult = D.slice(-10); return { k: 'Rendimiento de la cuadrilla', v: ult.length ? ult.reduce((s, d) => s + d[1], 0) / ult.length : 0, fmt: v => num(redondear(v, 1)), u: 'kg por hora', D, modo: 'prom', nota: 'promedio de los últimos días' }; }
    case 'personal': { const D = agrupa114(R, r => r.fecha, r => (typeof costoRegistro === 'function' ? costoRegistro(r) : 0)); return { k: 'Recolección pagada y por pagar · ' + anio114(), v: D.filter(d => deAnio114(d[0])).reduce((s, d) => s + d[1], 0), fmt: corto, fmtD: pesos, u: '', D, modo: 'suma' }; }
    case 'finanzas': case 'comercial': { const V = (typeof ventas !== 'undefined' ? ventas : []) || []; const D = agrupa114(V, v => v.fecha, v => (typeof ingresoVenta97 === 'function' ? ingresoVenta97(v) : n0(v.kg) * n0(v.precio)));
      return { k: vista === 'finanzas' ? 'Ingresos del año' : 'Ventas del año', v: D.filter(d => deAnio114(d[0])).reduce((s, d) => s + d[1], 0), fmt: corto, fmtD: pesos, u: '', D: vista === 'finanzas' ? D : D, modo: vista === 'finanzas' ? 'acum' : 'suma' }; }
    case 'planeacion': { const O = (typeof ordenes !== 'undefined' ? ordenes : []) || []; const ab = O.filter(o => !['Cerrada', 'Cancelada'].includes(o.estado)); const D = agrupa114(O, o => o.fechaProgramada, o => n0((o.presupuesto || {}).total));
      return { k: 'Presupuesto de órdenes abiertas', v: ab.reduce((s, o) => s + n0((o.presupuesto || {}).total), 0), fmt: corto, fmtD: pesos, u: '', D, modo: 'suma', nota: ab.length + ' orden' + (ab.length === 1 ? '' : 'es') + ' abierta' + (ab.length === 1 ? '' : 's') }; }
    case 'operacion': { const L = (typeof labores !== 'undefined' ? labores : []) || []; const D = agrupa114(L, l => l.fecha, l => l.costo); return { k: 'Costo de labores · ' + anio114(), v: D.filter(d => deAnio114(d[0])).reduce((s, d) => s + d[1], 0), fmt: corto, fmtD: pesos, u: '', D, modo: 'suma' }; }
    case 'poscosecha': { const Bn = (typeof beneficios !== 'undefined' ? beneficios : []) || []; const D = agrupa114(Bn, b => b.fecha, b => b.kgSalida); const kc = R.filter(r => deAnio114(r.fecha)).reduce((s, r) => s + n0(r.kg), 0);
      if (!D.some(d => d[1] > 0) && kc > 0) return { k: 'Cereza para beneficiar · ' + anio114(), v: kc, fmt: kgFmt, u: 'kg', D: agrupa114(R, r => r.fecha, r => n0(r.kg)), modo: 'suma', nota: 'Aún no hay pergamino seco registrado este año' };
      return { k: 'Pergamino seco beneficiado · ' + anio114(), v: D.filter(d => deAnio114(d[0])).reduce((s, d) => s + d[1], 0), fmt: kgFmt, u: 'kg', D, modo: 'suma', nota: num(Math.round(kc)) + ' kg de cereza recogida en el año' }; }
    case 'inventario': { if (typeof existencias80 !== 'function') return null; const all = Object.values(existencias80() || {}); const val = all.reduce((s, r) => s + n0(r.val), 0); const bajo = all.filter(r => n0(r.it.minimo) && r.q < n0(r.it.minimo)).length;
      let falt = 0; try { falt = pidePlan80(60).filter(x => x.falta > 0).length; } catch (e) {}
      return { k: 'Valor en bodega', v: val, fmt: corto, D: [], sinGraf: true, nota: all.length + (all.length === 1 ? ' insumo con existencias' : ' insumos con existencias'), extra: [['Insumos', num(all.length)], ['Bajo el mínimo', num(bajo)], ['Faltan para el plan', num(falt)]] }; }
    case 'agronomia': { if (typeof actividadesAnio !== 'function' || typeof agSt === 'undefined') return null; const a = agSt.anio, fi = agSt.fincaId; const acts = actividadesAnio(a, fi); const tot = acts.map(x => ({ c: costoActividad(x), s: estadoActividad(x) }));
      const presu = tot.reduce((s, x) => s + n0(x.c.total), 0); const ej = tot.filter(x => x.s.e === 'Ejecutada').length; const ven = tot.filter(x => x.s.e === 'Vencida').length; const L = (typeof labores !== 'undefined' ? labores : []) || [];
      return { k: 'Plan agronómico · ' + a, v: presu, fmt: corto, D: agrupa114(L, l => l.fecha, l => n0(l.costo)), modo: 'suma', fmtD: corto, nota: acts.length + ' actividades en el año', extra: [['Actividades', num(acts.length)], ['Hechas', num(ej)], ['Vencidas', num(ven)]] }; }
    case 'reportes': { if (typeof REPORTES === 'undefined') return null; const n = c => REPORTES.filter(r => r.cat === c).length;
      return { k: 'Centro de reportes', v: REPORTES.length, fmt: v => num(Math.round(v)), u: 'informes', D: [], sinGraf: true, nota: 'Listos para imprimir, enviar o archivar en PDF', extra: [['Financieros', num(n('Finanzas'))], ['De campo', num(n('Campo'))], ['De cosecha', num(n('Cosecha y personal'))]] }; }
    default: return null;
  }
}
function barras114(M, f, u) {
  const LET = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']; const mx = Math.max(...M.map(p => p[1])) || 1; const mh = M.length;
  const col = LET.map((l, i) => { const p = M[i]; const v = p ? p[1] : 0; const hh = p && v > 0 ? Math.max(6, Math.round(v / mx * 92)) : 0;
    return `<div class="o114-bm${i === mh - 1 ? ' act' : ''}${i >= mh ? ' fut' : ''}"${p ? ` title="${esc(p[2] + ': ' + f(v) + (u ? ' ' + u : ''))}"` : ''}><i style="height:${hh}px"></i><s></s><b>${l}</b></div>`; }).join('');
  return `<div class="o114-barras" role="img" aria-label="Total por mes en ${anio114()}">${col}</div><p class="o114-nm">Mes a mes en ${anio114()}</p>`;
}
function portada114(vista) {
  const tb = document.getElementById('topbar'); if (!tb) return; let h = document.getElementById('o114-hero');
  if (!h) { h = document.createElement('section'); h.id = 'o114-hero'; h.className = 'o114-hero'; tb.insertBefore(h, document.getElementById('cinta60') || null); }
  const C = cfgPortada114(vista); document.documentElement.dataset.portada = C ? '1' : '';
  if (!C) { h.innerHTML = ''; return; }
  const rg = (H114.rgV = H114.rgV || {})[vista] || '3M';
  let D = C.D.slice(); if (rg !== 'Todo' && D.length) { const ult = parseFecha(D[D.length - 1][0]); const d = new Date(ult.getTime()); d.setUTCMonth(d.getUTCMonth() - (rg === '1M' ? 1 : 3)); const lim = d.toISOString().slice(0, 10); D = D.filter(p => p[0] >= lim); }
  let P = C.modo === 'acum' ? acumula114(D) : (rg === '1M' || D.length <= 16 ? D : semanal114(D, C.modo === 'prom'));
  let mensual = false; const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  if (!C.sinGraf && C.D.filter(d => deAnio114(d[0])).length < 4 && C.modo !== 'prom') { mensual = true; const a = anio114(), mh = +hoyLocal().slice(5, 7); const M = [];
    for (let m = 1; m <= mh; m++) { const k = a + '-' + String(m).padStart(2, '0'); M.push([k + '-01', C.D.filter(d => d[0].slice(0, 7) === k).reduce((s, d) => s + d[1], 0), MES[m - 1] + ' de ' + a]); }
    P = M; }
  const fD = C.fmtD || C.fmt; const vTxt = C.fmt(C.v) + (C.u ? '' : '');
  let dlt = ''; if (C.D.length >= 2) { const h0 = hoyLocal(); const a7 = sumaDias46(h0, -7), a14 = sumaDias46(h0, -14); const s7 = C.D.filter(d => d[0] > a7).reduce((s, d) => s + d[1], 0), s14 = C.D.filter(d => d[0] > a14 && d[0] <= a7).reduce((s, d) => s + d[1], 0);
    if (C.modo === 'prom') { const u = C.D.slice(-5), a = C.D.slice(-10, -5); const mu = u.reduce((s, d) => s + d[1], 0) / (u.length || 1), ma = a.reduce((s, d) => s + d[1], 0) / (a.length || 1); if (a.length) { const pc = (mu / ma - 1) * 100; dlt = `<em class="${pc >= 0 ? 'up' : 'dn'}">${pc >= 0 ? '▲' : '▼'} ${num(redondear(Math.abs(pc), 1))} %</em><span>frente a los días anteriores</span>`; } }
    else if (s7 || s14) { dlt = `<em class="${s7 >= s14 ? 'up' : 'dn'}">${s7 >= s14 ? '▲' : '▼'} ${esc(fD(s7))}${C.u ? ' ' + C.u : ''}</em><span>en los últimos 7 días</span>`; } }
  if (!dlt && C.nota) dlt = `<span>${esc(C.nota)}</span>`;
  const G = mensual || C.sinGraf ? null : P.length >= 2 ? grande114(P.map(p => [p[0], p[1]])) : null;
  const B = mensual && P.some(p => p[1] > 0) ? barras114(P, fD, C.u) : '';
  h.innerHTML = `<span class="o114-k">${esc(C.k)}</span>
    <b class="o114-v" id="o114-v">${esc(vTxt)}</b>${C.u ? `<small class="o114-u">${esc(C.u)}</small>` : ''}
    <div class="o114-d" id="o114-d">${dlt}</div>
    ${G ? `<div class="o114-graf" id="o114-graf">${G.svg}<i class="o114-pt" id="o114-pt"></i></div><div class="o114-ej"><span>${esc(mensual ? P[0][2].split(' de ')[0] : (P[0][2] || fechaCorta(P[0][0])))}</span><span>${esc(mensual ? P[P.length - 1][2].split(' de ')[0] : fechaCorta(P[P.length - 1][0]))}</span></div>
    ${mensual ? `<p class="o114-nm">Mes a mes en ${anio114()}</p>` : `<div class="o114-rg" role="tablist" aria-label="Periodo de la gráfica">${['1M', '3M', 'Todo'].map(r => `<button type="button" role="tab" aria-selected="${r === rg}" class="${r === rg ? 'on' : ''}" onclick="H114.rgV['${vista}']='${r}';portada114('${vista}')">${r === 'Todo' ? 'Todo' : r === '1M' ? '1 mes' : '3 meses'}</button>`).join('')}</div>`}`
      : B ? B : C.extra ? `<div class="o114-ext">${C.extra.map(x => `<div><b>${esc(x[1])}</b><span>${esc(x[0])}</span></div>`).join('')}</div>` : `<p class="o114-vacia">La gráfica aparece cuando haya registros en más de un día.</p>`}`;
  contar114(document.getElementById('o114-v'), C.v, C.fmt);
  if (G) tactil114(P, G, v => fD(v) + (C.u && C.u.length < 4 ? ' ' + C.u : ''), vTxt);
}
(function () {
  const pinta = () => { try { if (!movil114()) { document.documentElement.dataset.portada = ''; return; } if (vistaActual === 'hoy') return; portada114(vistaActual); } catch (e) { try { dlog('✗ portada 114: ' + e.message, 'err'); } catch (x) {} } };
  const _sv = showView; showView = function () { const r = _sv.apply(this, arguments); pinta(); return r; };
  let t = null; const pedir = () => { clearTimeout(t); t = setTimeout(pinta, 350); };
  const ini = () => { const c = document.getElementById('content'); if (c) new MutationObserver(m => { if (m.some(x => !(x.target.closest && x.target.closest('#o114-hero')))) pedir(); }).observe(c, { childList:true, subtree:true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
  window.addEventListener('resize', pedir);
})();
