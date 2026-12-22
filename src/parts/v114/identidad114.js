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
function grande114(P) { const W = 360, H = 150, T = 14, Bm = 8; const V = P.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const x = i => i * W / (P.length - 1), y = v => T + (H - T - Bm) * (1 - (v - mn) / rg);
  const d = P.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ');
  const prom = V.reduce((a, b) => a + b, 0) / V.length;
  return { W, H, x, y, svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="o114-big" aria-hidden="true"><defs><linearGradient id="o114bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D59A" stop-opacity=".42"/><stop offset="1" stop-color="#F1D59A" stop-opacity="0"/></linearGradient></defs>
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
  // tocar y deslizar sobre la gráfica muestra el precio de cada día
  const g = document.getElementById('o114-graf'), pt = document.getElementById('o114-pt'), cur = g.querySelector('.o114-cur'), vEl = document.getElementById('o114-v'), dEl = document.getElementById('o114-d'); const dOrig = dEl.innerHTML;
  const marca = ev => { const r = g.getBoundingClientRect(); const cx = Math.max(0, Math.min(r.width, (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left)); const i = Math.round(cx / r.width * (P.length - 1)); const p = P[i];
    const px = G.x(i) / G.W * r.width, py = G.y(p[1]) / G.H * r.height; pt.style.transform = `translate(${px}px, ${py}px)`; pt.style.opacity = 1; cur.setAttribute('x1', G.x(i)); cur.setAttribute('x2', G.x(i)); cur.style.display = '';
    vEl.textContent = '$' + num(Math.round(p[1])); dEl.innerHTML = `<span>${esc(fechaLarga ? fechaLarga(p[0]) : p[0])}</span>`; };
  const suelta = () => { pt.style.opacity = 0; cur.style.display = 'none'; vEl.textContent = '$' + num(Math.round(M.v)); dEl.innerHTML = dOrig; };
  g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); marca(e); }); g.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') marca(e); }); g.addEventListener('pointerup', suelta); g.addEventListener('pointercancel', suelta); g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') suelta(); });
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
