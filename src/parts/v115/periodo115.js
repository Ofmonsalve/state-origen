/* ================= v115 · APERTURA SERENA Y PERIODOS COMPLETOS =================
   1. Al abrir la app las cifras ya no «corren» desde otro valor ni se repiten las entradas animadas cada vez que llega
      un dato de la nube: la cifra aparece quieta con su valor real y la portada se dibuja una sola vez.
   2. El panel de diagnóstico interno ya no obliga a la pantalla a recalcularse con cada anotación (frenaba el arranque).
   3. La gráfica de la portada muestra el periodo que se elige (1 mes, 3 meses, 1 año o todo) en una escala de fechas real:
      el precio junta el historial que trae la app (desde el 19 oct) con el que guarda la nube (desde el 18 dic), y en las
      demás pantallas los días sin registros cuentan como cero, así se ve cómo se comportó todo el periodo. */
contar114 = function (el, fin, fmt) { if (el) el.textContent = fmt(fin); };
(function () { const t0 = Date.now(); const listo = () => document.documentElement.classList.add('v115-quieto');
  // las entradas animadas se ven una sola vez, en la primera pintura; después todo se actualiza en su sitio
  setTimeout(listo, 2600); addEventListener('pageshow', e => { if (e.persisted) listo(); }); })();
(function () { const _dlog = typeof dlog === 'function' ? dlog : null; if (!_dlog) return; let cola = [], pend = false;
  dlog = function (msg, tipo) { cola.push([msg, tipo, new Date()]); if (cola.length > 400) cola.splice(0, cola.length - 400); if (pend) return; pend = true;
    (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => { pend = false; const body = document.getElementById('debug-body'); if (!body) { cola = []; return; } const fr = document.createDocumentFragment();
      cola.splice(0).forEach(([m, t, d]) => { const l = document.createElement('div'); l.className = 'dp-line' + (t ? ' ' + t : ''); l.textContent = '[' + d.toLocaleTimeString('es-CO') + '] ' + m; fr.appendChild(l); });
      body.appendChild(fr); while (body.childElementCount > 500) body.firstElementChild.remove(); const p = document.getElementById('debug-panel'); if (p && p.classList.contains('open')) body.scrollTop = body.scrollHeight; }); }; })();

/* Historial completo del precio: semilla de la app + lo que guarda la nube (la nube gana en la misma fecha) */
(function () { if (typeof mercado67 !== 'function') return; const _m = mercado67; let cache = { k: null, v: null };
  const une = (a, b) => { const m = new Map(); (a || []).forEach(h => h && h.fecha && m.set(String(h.fecha).slice(0, 10), h)); (b || []).forEach(h => h && h.fecha && m.set(String(h.fecha).slice(0, 10), Object.assign({}, m.get(String(h.fecha).slice(0, 10)) || {}, h))); return [...m.values()].sort((x, y) => String(x.fecha).localeCompare(String(y.fecha))); };
  mercado67 = function () { const r = _m.apply(this, arguments) || {}; const S = typeof PRECIO_FNC_SEMILLA66 !== 'undefined' ? PRECIO_FNC_SEMILLA66 : null; if (!S || r === S) return r;
    const k = (r.historial || []).length + '|' + ((r.historial || []).slice(-1)[0] || {}).fecha + '|' + (r.trmHist || []).length + '|' + r.v;
    if (cache.k !== k) cache = { k, h: une(S.historial, r.historial), t: une(S.trmHist, r.trmHist) };
    return Object.assign({}, r, { historial: cache.h, trmHist: cache.t }); }; })();

const RANGOS115 = [['1M', '1 mes', 1], ['3M', '3 meses', 3], ['1A', '1 año', 12], ['Todo', 'Todo', 0]];
function desde115(r, hasta) { const R = RANGOS115.find(x => x[0] === r); if (!R || !R[2]) return null; const d = parseFecha(hasta); d.setUTCMonth(d.getUTCMonth() - R[2]); return d.toISOString().slice(0, 10); }
const ms115 = f => parseFecha(String(f).slice(0, 10)).getTime();
/* Gráfica grande con escala de fechas: x según el día, no según el orden del dato */
function grande115(P, desde, hasta) { const W = 360, H = 150, T = 14, Bm = 8; const V = P.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const a = ms115(desde || P[0][0]), b = Math.max(ms115(hasta || P[P.length - 1][0]), a + 864e5); const xf = f => (ms115(f) - a) / (b - a) * W;
  const x = i => xf(P[i][0]), y = v => T + (H - T - Bm) * (1 - (v - mn) / rg);
  const d = suave114(P.map((p, i) => [x(i), y(p[1])])); const prom = V.reduce((s, v) => s + v, 0) / V.length; const x0 = x(0), xN = x(P.length - 1);
  return { W, H, x, y, svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="o114-big" aria-hidden="true"><defs><linearGradient id="o114bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D59A" stop-opacity=".26"/><stop offset=".55" stop-color="#F1D59A" stop-opacity=".07"/><stop offset="1" stop-color="#F1D59A" stop-opacity="0"/></linearGradient></defs>
    ${x0 > 6 ? `<rect x="0" y="0" width="${x0.toFixed(1)}" height="${H}" class="o115-sin"/>` : ''}
    <line x1="0" x2="${W}" y1="${y(prom).toFixed(1)}" y2="${y(prom).toFixed(1)}" class="o114-prom" vector-effect="non-scaling-stroke"/>
    <path d="${d} L${xN.toFixed(1)},${H} L${x0.toFixed(1)},${H} Z" fill="url(#o114bg)" class="o114-area"/><path d="${d}" class="o114-linea" pathLength="1" vector-effect="non-scaling-stroke"/>
    <line class="o114-cur" x1="0" x2="0" y1="0" y2="${H}" vector-effect="non-scaling-stroke" style="display:none"/></svg>` }; }
function tactil115(P, G, fmt, vFin) {
  const g = document.getElementById('o114-graf'); if (!g) return; const pt = document.getElementById('o114-pt'), cur = g.querySelector('.o114-cur'), vEl = document.getElementById('o114-v'), dEl = document.getElementById('o114-d'); const dOrig = dEl.innerHTML;
  const marca = ev => { const r = g.getBoundingClientRect(); const cx = Math.max(0, Math.min(r.width, (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left)) / r.width * G.W; let i = 0, best = Infinity; for (let k = 0; k < P.length; k++) { const dd = Math.abs(G.x(k) - cx); if (dd < best) { best = dd; i = k; } } const p = P[i];
    const px = G.x(i) / G.W * r.width, py = G.y(p[1]) / G.H * r.height; pt.style.transform = `translate(${px}px, ${py}px)`; pt.style.opacity = 1; cur.setAttribute('x1', G.x(i)); cur.setAttribute('x2', G.x(i)); cur.style.display = '';
    vEl.textContent = fmt(p[1]); dEl.innerHTML = `<span>${esc(p[2] || fechaLarga(p[0]))}</span>`; };
  const suelta = () => { pt.style.opacity = 0; cur.style.display = 'none'; vEl.textContent = vFin; dEl.innerHTML = dOrig; };
  g.addEventListener('pointerdown', e => { try { g.setPointerCapture(e.pointerId); } catch (x) {} marca(e); }); g.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') marca(e); }); g.addEventListener('pointerup', suelta); g.addEventListener('pointercancel', suelta); g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') suelta(); });
}
const botonesRango115 = (actual, accion) => `<div class="o114-rg o115-rg" role="tablist" aria-label="Periodo de la gráfica">${RANGOS115.map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === actual}" class="${k === actual ? 'on' : ''}" onclick="${accion.replace('#', k)}">${t}</button>`).join('')}</div>`;
const fechaEje115 = f => { const s = fechaCorta(f); return String(f).slice(0, 4) !== hoyLocal().slice(0, 4) ? s + ' de ' + String(f).slice(0, 4) : s; };
function notaDesde115(P, desde) { return desde && P.length && P[0][0] > sumarDias(desde, 6) ? `<p class="o115-nota">Hay datos desde el ${esc(fechaCorta(P[0][0]))} de ${String(P[0][0]).slice(0, 4)}; antes de esa fecha la app no tiene registro.</p>` : ''; }
/* Hoy: precio del café */
heroHoy114 = function () {
  const tb = document.getElementById('topbar'); if (!tb) return; let h = document.getElementById('o114-hero');
  if (!h) { h = document.createElement('section'); h.id = 'o114-hero'; h.className = 'o114-hero'; const ci = document.getElementById('cinta60'); tb.insertBefore(h, ci || null); }
  const { M, P: P0 } = serieFNC114(); if (P0.length < 2 || !M.v) { h.innerHTML = ''; return; }
  const hasta = hoyLocal(); const desde = desde115(H114.rango, hasta); const Pq = desde ? P0.filter(p => p[0] >= desde) : P0; const P = Pq.length >= 2 ? Pq : P0.slice(-2);
  const G = grande115(P, desde || P[0][0], hasta); const pri = P[0];
  const dif = n0(M.v) - pri[1], pc = (n0(M.v) / pri[1] - 1) * 100;
  let fin = null; try { fin = fincasActivas()[0]; } catch (e) {}
  const html = `<p class="o114-sal"><em>${esc(saludo())}</em>${fin ? ' · ' + esc(fin.nombre) : ''}</p>
    <span class="o114-k">Precio interno FNC · por carga</span>
    <b class="o114-v" id="o114-v">$${num(Math.round(M.v))}</b>
    <div class="o114-d" id="o114-d"><em class="${dif >= 0 ? 'up' : 'dn'}">${dif >= 0 ? '▲' : '▼'} $${num(Math.round(Math.abs(dif)))} · ${num(redondear(Math.abs(pc), 1))} %</em><span>desde el ${esc(fechaCorta(pri[0]))}</span></div>
    <div class="o114-graf" id="o114-graf">${G.svg}<i class="o114-pt" id="o114-pt"></i></div>
    <div class="o114-ej"><span>${esc(fechaEje115(desde || pri[0]))}</span><span>${esc(fechaEje115(hasta))}</span></div>${notaDesde115(P, desde)}
    ${botonesRango115(H114.rango, "H114.rango='#';heroHoy114()")}`;
  if (h.dataset.h115 === html) return; h.dataset.h115 = html; h.innerHTML = html;
  tactil115(P, G, v => '$' + num(Math.round(v)), '$' + num(Math.round(M.v)));
};
/* Demás pantallas: la serie de su cifra principal en el periodo elegido */
portada114 = function (vista) {
  const tb = document.getElementById('topbar'); if (!tb) return; let h = document.getElementById('o114-hero');
  if (!h) { h = document.createElement('section'); h.id = 'o114-hero'; h.className = 'o114-hero'; tb.insertBefore(h, document.getElementById('cinta60') || null); }
  const C = cfgPortada114(vista); document.documentElement.dataset.portada = C ? '1' : '';
  if (!C) { h.innerHTML = ''; h.dataset.h115 = ''; return; }
  const rg = (H114.rgV = H114.rgV || {})[vista] || '3M'; const hasta = hoyLocal();
  const fD = C.fmtD || C.fmt; const vTxt = C.fmt(C.v);
  let G = null, P = [], desde = null, B = '';
  const conDatos = C.D.filter(d => d[1]).length;
  if (!C.sinGraf && conDatos) {
    desde = desde115(rg, hasta) || (C.D[0] ? C.D[0][0] : hasta);
    if (C.modo === 'prom') { P = C.D.filter(p => p[0] >= desde); }
    else { // días sin registros cuentan como cero, para ver el comportamiento de todo el periodo
      const m = new Map(C.D.map(d => [d[0], d[1]])); const base = C.modo === 'acum' ? C.D.filter(d => d[0] < desde).reduce((s, d) => s + d[1], 0) : 0; const dias = [];
      for (let f = desde; f <= hasta; f = sumarDias(f, 1)) dias.push([f, m.get(f) || 0]);
      if (C.modo === 'acum') { let a = base; P = dias.map(([f, v]) => [f, a += v]); }
      else if (dias.length <= 45) P = dias;
      else if (dias.length <= 120) P = semanal114(dias.filter(d => true), false);
      else { const mm = new Map(); dias.forEach(([f, v]) => { const k = f.slice(0, 7); mm.set(k, (mm.get(k) || 0) + v); }); const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; P = [...mm.entries()].map(([k, v]) => [k + '-15', v, MES[+k.slice(5, 7) - 1] + ' de ' + k.slice(0, 4)]); }
    }
    if (P.length >= 2) G = grande115(P.map(p => [p[0], p[1]]), desde, hasta);
  }
  let dlt = ''; if (C.D.length >= 2) { const h0 = hoyLocal(); const a7 = sumaDias46(h0, -7), a14 = sumaDias46(h0, -14); const s7 = C.D.filter(d => d[0] > a7).reduce((s, d) => s + d[1], 0), s14 = C.D.filter(d => d[0] > a14 && d[0] <= a7).reduce((s, d) => s + d[1], 0);
    if (C.modo === 'prom') { const u = C.D.slice(-5), a = C.D.slice(-10, -5); const mu = u.reduce((s, d) => s + d[1], 0) / (u.length || 1), ma = a.reduce((s, d) => s + d[1], 0) / (a.length || 1); if (a.length) { const pc = (mu / ma - 1) * 100; dlt = `<em class="${pc >= 0 ? 'up' : 'dn'}">${pc >= 0 ? '▲' : '▼'} ${num(redondear(Math.abs(pc), 1))} %</em><span>frente a los días anteriores</span>`; } }
    else if (s7 || s14) { dlt = `<em class="${s7 >= s14 ? 'up' : 'dn'}">${s7 >= s14 ? '▲' : '▼'} ${esc(fD(s7))}${C.u ? ' ' + C.u : ''}</em><span>en los últimos 7 días</span>`; } }
  if (!dlt && C.nota) dlt = `<span>${esc(C.nota)}</span>`;
  const html = `<span class="o114-k">${esc(C.k)}</span>
    <b class="o114-v" id="o114-v">${esc(vTxt)}</b>${C.u ? `<small class="o114-u">${esc(C.u)}</small>` : ''}
    <div class="o114-d" id="o114-d">${dlt}</div>
    ${G ? `<div class="o114-graf" id="o114-graf">${G.svg}<i class="o114-pt" id="o114-pt"></i></div><div class="o114-ej"><span>${esc(fechaEje115(desde))}</span><span>${esc(fechaEje115(hasta))}</span></div>${C.modo === 'prom' ? notaDesde115(P, desde) : ''}${botonesRango115(rg, "H114.rgV['" + vista + "']='#';portada114('" + vista + "')")}`
      : C.extra ? `<div class="o114-ext">${C.extra.map(x => `<div><b>${esc(x[1])}</b><span>${esc(x[0])}</span></div>`).join('')}</div>` : C.sinGraf ? '' : `<p class="o114-vacia">La gráfica aparece cuando haya registros en más de un día.</p>`}`;
  if (h.dataset.h115 === html) return; h.dataset.h115 = html; h.innerHTML = html;
  if (G) tactil115(P, G, v => fD(v) + (C.u && C.u.length < 4 ? ' ' + C.u : ''), vTxt);
};
