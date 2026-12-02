/* ================= v60 · Noche con detalle =================
   1. Cinta de la finca bajo la cabecera, en todas las vistas: precio de referencia, cereza de la semana, kg/h, lluvia,
      broca, caja y cartera vencida; cada dato lleva a su módulo.
   2. Pulso de la cosecha en Hoy: la cifra de la temporada, su curva día a día con cursor y cuatro indicadores con su
      propia línea de tendencia.
   3. Ficha de la finca en el riel, iniciales en las columnas de personas y detalles de estado. */
const fm60 = (v, d) => num(redondear(v, d || 0));
function serie60(vals, w, h, col) { const V = vals.filter(v => v != null && isFinite(v)); if (V.length < 2) return ''; const mn = Math.min(...V), mx = Math.max(...V); const step = w / (V.length - 1);
  const pts = V.map((v, i) => [i * step, h - 2 - (v - mn) / ((mx - mn) || 1) * (h - 4)]); const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  return `<svg class="spk60" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d} L${w},${h} L0,${h} Z" fill="${col}" fill-opacity=".10"/><path d="${d}" fill="none" stroke="${col}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${pts.at(-1)[0].toFixed(1)}" cy="${pts.at(-1)[1].toFixed(1)}" r="2.2" fill="${col}"/></svg>`; }
function delta60(a, b, inv) { if (b == null || !isFinite(b) || !b || a == null) return ''; const p = (a - b) / Math.abs(b) * 100; if (!isFinite(p)) return ''; const bueno = inv ? p <= 0 : p >= 0; return `<em class="${bueno ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'} ${fm60(Math.abs(p), 1)} %</em>`; }

/* ---------- 1 · Cinta ---------- */
function datosCinta60() { const L = []; let C = null; try { C = cifrasHoy46(); } catch (e) {}
  try { const p = precioRefCarga(); if (p && p.v) L.push({ t: 'Precio de referencia', v: '$' + fm60(p.v), s: 'carga', ir: "ir('comercial')", tip: p.fuente }); } catch (e) {}
  if (C) { L.push({ t: 'Cereza semana', v: fm60(C.kSem), s: 'kg', d: delta60(C.kSem, C.kSemA), ir: "ir('panel')" });
    if (C.kh != null) L.push({ t: 'Kg/h', v: fm60(C.kh, 1), s: '', d: C.MT && C.MT.metaKgH ? `<em class="${C.kh >= C.MT.metaKgH ? 'up' : 'dn'}">meta ${fm60(C.MT.metaKgH, 1)}</em>` : '', ir: "csSt.tab='productividad';ir('panel')" });
    L.push({ t: 'Lluvia 7 días', v: C.nCl ? fm60(C.ll) : '—', s: C.nCl ? 'mm' : '', d: C.ll >= 80 ? '<em class="wa">roya</em>' : '', ir: "scSt.tab='clima';ir('suelo')" }); }
  try { let peor = null; lotesActivos().forEach(l => { const c = ultimaCampana(l.id, 'Broca'); if (c && (!peor || c.prom > peor.c.prom)) peor = { l, c }; }); if (peor) { const u = TIPOS_MUESTREO.Broca.umbral(); L.push({ t: 'Broca ' + (peor.l.nombre || '').replace(/^Lote\s+/i, ''), v: fm60(peor.c.prom, 1), s: '%', d: u != null ? `<em class="${peor.c.prom > u ? 'dn' : 'up'}">umbral ${fm60(u, 1)}</em>` : '', ir: "ir('mapa')" }); } } catch (e) {}
  if (C) { if (C.caja != null) L.push({ t: 'Caja y bancos', v: fmtCorto(C.caja), s: '', ir: "ir('finanzas')" }); if (C.cxcV) L.push({ t: 'Cartera vencida', v: fmtCorto(C.cxcV), s: '', d: '<em class="wa">cobrar</em>', ir: "ir('finanzas')" }); }
  return L; }
function pintarCinta60() { const tb = document.getElementById('topbar'); if (!tb) return; let c = document.getElementById('cinta60'); if (!c) { c = document.createElement('div'); c.id = 'cinta60'; c.className = 'cinta60'; c.setAttribute('role', 'status'); c.setAttribute('aria-label', 'Indicadores de la finca'); tb.appendChild(c); }
  const L = datosCinta60(); c.innerHTML = L.map(x => `<button type="button" onclick="${x.ir}" ${x.tip ? `title="${esc(x.tip)}"` : ''}><span>${esc(x.t)}</span><b>${x.v}${x.s ? `<small>${x.s}</small>` : ''}</b>${x.d || ''}</button>`).join(''); }

/* ---------- 2 · Pulso de la cosecha en Hoy ---------- */
function pulso60() { const v = document.getElementById('view-hoy'); if (!v) return; const ant = document.getElementById('pulso60'); if (ant) ant.remove(); const cab = v.querySelector('.h46-cab'); if (!cab) return;
  const an = hoyLocal().slice(0, 4); let D = dias45(registros.filter(r => String(r.fecha).slice(0, 4) === an)); if (D.length < 3) D = dias45(registros).slice(-30); if (!D.length) return; const D30 = D.slice(-30);
  const tot = D.reduce((s, d) => s + d.kg, 0); const hT = D.reduce((s, d) => s + d.h, 0); const costo = D.reduce((s, d) => s + d.costo, 0); const per = new Set(D.flatMap(d => d.rs.map(r => r.trabajadorId || r.recolector))).size;
  const n = D.length; const ult7 = D.slice(-7), pre7 = D.slice(-14, -7); const av = a => a.length ? a.reduce((s, d) => s + d.kg, 0) / a.length : null;
  /* tendencia: pendiente de mínimos cuadrados en kg por jornada */ const xs = D30.map((_, i) => i), ys = D30.map(d => d.kg); const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; const sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0); const pend = sxx ? sxy / sxx : 0;
  const MT = metas(); const fac = n0(MT.metaFactor) || 5; const kpis = [
    { t: 'Productividad', v: hT ? fm60(tot / hT, 1) : '—', u: 'kg/h', serie: D30.map(d => d.kgh), meta: MT.metaKgH ? `meta ${fm60(MT.metaKgH, 1)}` : '', p: MT.metaKgH && hT ? Math.min(100, tot / hT / MT.metaKgH * 100) : null, col: MT.metaKgH && hT && tot / hT < MT.metaKgH * .8 ? 'var(--danger)' : 'var(--accent)' },
    { t: 'Costo por kilo', v: tot ? '$' + fm60(costo / tot) : '—', u: '', serie: D30.map(d => d.ck), meta: 'de cereza recolectada', p: null, col: 'var(--good)' },
    { t: 'Cereza por persona y día', v: fm60(D.reduce((s, d) => s + d.kg / Math.max(1, d.n), 0) / n, 1), u: 'kg', serie: D30.map(d => d.kg / Math.max(1, d.n)), meta: per + ' recolectores en la temporada', p: null, col: 'var(--info)' },
    { t: 'Pergamino estimado', v: fm60(tot / fac), u: 'kg', serie: D30.map((d, i) => D30.slice(0, i + 1).reduce((s, x) => s + x.kg, 0) / fac), meta: fm60(tot / fac / 125, 1) + ' cargas · factor ' + fm60(fac, 1), p: null, col: 'var(--warn)' }];
  const html = `<section class="pulso60" id="pulso60"><article class="p60-main"><header><span>Cereza recolectada · cosecha ${an}</span><small>${n} día${n === 1 ? '' : 's'} con recolección · ${fm60(hT)} horas-persona</small></header>
      <div class="p60-big"><b class="p60-n">${fm60(tot, tot < 100 ? 1 : 0)}<small>kg</small></b><div><em class="${pend >= 0 ? 'up' : 'dn'}">${pend >= 0 ? '▲' : '▼'} ${fm60(Math.abs(pend), 1)} kg por jornada</em><span>tendencia de las últimas ${D30.length} jornadas</span></div>${av(pre7) ? `<div><em class="${av(ult7) >= av(pre7) ? 'up' : 'dn'}">${fm60(av(ult7))} kg</em><span>promedio de las 7 jornadas más recientes, antes ${fm60(av(pre7))}</span></div>` : ''}</div>
      <div class="p60-curva" id="p60c"></div></article>
    <article class="p60-k">${kpis.map(k => `<div><span>${k.t}</span><b>${k.v}${k.u ? `<small>${k.u}</small>` : ''}</b><div class="p60-r"><i>${k.meta}</i>${serie60(k.serie, 74, 22, k.col)}</div>${k.p != null ? `<div class="p60-bar"><u style="width:${k.p.toFixed(1)}%;background:${k.col}"></u></div>` : ''}</div>`).join('')}</article></section>`;
  cab.insertAdjacentHTML('afterend', html); curva60(document.getElementById('p60c'), D30); }
function curva60(box, D) { if (!box || D.length < 2) return; const W = 760, H = 200, L = 40, R = 14, T = 14, B = 26; const mxV = Math.max(...D.map(d => d.kg)); const top = Math.ceil(mxV / 50) * 50 || 50;
  const x = i => L + i * (W - L - R) / (D.length - 1), y = v => T + (H - T - B) * (1 - v / top); const P = D.map((d, i) => [x(i), y(d.kg)]);
  let p = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i]; const m = (a + c) / 2; p += ` C${m.toFixed(1)},${b.toFixed(1)} ${m.toFixed(1)},${e.toFixed(1)} ${c.toFixed(1)},${e.toFixed(1)}`; }
  const prom = D.reduce((s, d) => s + d.kg, 0) / D.length; const marcas = [0, top / 2, top];
  const et = D.map((d, i) => (i % Math.ceil(D.length / 6) === 0 || i === D.length - 1) ? `<text x="${x(i).toFixed(1)}" y="${H - 7}" text-anchor="${i === D.length - 1 ? 'end' : 'middle'}" class="p60-ax">${fechaCorta(d.f)}</text>` : '').join('');
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kilos de cereza por día de recolección" class="p60-svg"><defs><linearGradient id="p60g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D7A8" stop-opacity=".26"/><stop offset="1" stop-color="#C9D7A8" stop-opacity="0"/></linearGradient></defs>
    ${marcas.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="rgba(214,226,218,.07)"/><text x="${L - 8}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end" class="p60-ax">${num(v)}</text>`).join('')}
    <line x1="${L}" x2="${W - R}" y1="${y(prom).toFixed(1)}" y2="${y(prom).toFixed(1)}" stroke="rgba(201,215,168,.38)" stroke-dasharray="3 5"/><text x="${W - R}" y="${(y(prom) - 6).toFixed(1)}" text-anchor="end" class="p60-ax a">promedio ${fm60(prom)} kg</text>
    <path d="${p} L${P.at(-1)[0].toFixed(1)},${y(0).toFixed(1)} L${P[0][0].toFixed(1)},${y(0).toFixed(1)} Z" fill="url(#p60g)"/><path d="${p}" fill="none" stroke="#C9D7A8" stroke-width="2" pathLength="1" class="p60-l"/><circle cx="${P.at(-1)[0].toFixed(1)}" cy="${P.at(-1)[1].toFixed(1)}" r="4" fill="#0B0E0D" stroke="#C9D7A8" stroke-width="2"/>${et}</svg><i class="p60-cur"></i><i class="p60-pt"></i><div class="p60-tip"></div>`;
  const svg = box.querySelector('svg'), cur = box.querySelector('.p60-cur'), pt = box.querySelector('.p60-pt'), tip = box.querySelector('.p60-tip');
  box.onmousemove = e => { const r = svg.getBoundingClientRect(); const sx = (e.clientX - r.left) / r.width * W; let i = Math.round((sx - L) / ((W - L - R) / (D.length - 1))); i = Math.max(0, Math.min(D.length - 1, i)); const off = r.left - box.getBoundingClientRect().left; const px = off + P[i][0] / W * r.width, py = P[i][1] / H * r.height;
    box.classList.add('vivo'); cur.style.left = px + 'px'; pt.style.left = px + 'px'; pt.style.top = py + 'px'; const d = D[i], dv = i ? d.kg - D[i - 1].kg : 0;
    tip.innerHTML = `<b>${fm60(d.kg, 1)} kg</b><span>${fechaCorta(d.f)} · ${d.n} persona${d.n === 1 ? '' : 's'}${d.kgh != null ? ' · ' + fm60(d.kgh, 1) + ' kg/h' : ''}</span>${i ? `<em class="${dv >= 0 ? 'up' : 'dn'}">${dv >= 0 ? '+' : '−'}${fm60(Math.abs(dv), 1)} kg frente al día anterior</em>` : ''}`; const tw = tip.offsetWidth; tip.style.left = Math.min(box.clientWidth - tw - 4, Math.max(4, px + 14)) + 'px'; };
  box.onmouseleave = () => box.classList.remove('vivo'); box.onclick = () => ir('panel'); }
const _renderHoy60 = renderHoy; renderHoy = function () { _renderHoy60.apply(this, arguments); try { pulso60(); } catch (e) { dlog('✗ pulso 60: ' + e.message, 'err'); } };

/* ---------- 3 · Ficha de la finca en el riel ---------- */
function ficha60() { const sf = document.querySelector('.sidebar .side-foot'); if (!sf) return; let f = document.getElementById('ficha60'); if (!f) { f = document.createElement('div'); f.id = 'ficha60'; f.className = 'ficha60'; sf.insertBefore(f, sf.firstChild); }
  const fi = (typeof fincasActivas === 'function' && fincasActivas()[0]) || (fincas || [])[0] || {}; const ls = typeof lotesActivos === 'function' ? lotesActivos() : []; const ha = ls.reduce((s, l) => s + n0(l.area || l.areaHa || 0), 0);
  const ini = String(fi.nombre || 'Finca').replace(/^(finca|la|el)\s+/i, '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  f.innerHTML = `<i>${esc(ini)}</i><div><b>${esc(fi.nombre || 'Mi finca')}</b><span>${[fi.municipio, ls.length ? ls.length + ' lote' + (ls.length === 1 ? '' : 's') : '', ha ? fm60(ha, 1) + ' ha' : ''].filter(Boolean).map(esc).join(' · ')}</span></div><kbd title="Atajos de teclado" onclick="atajos57()">?</kbd>`; }

/* ---------- 4 · Iniciales en las columnas de personas ---------- */
function iniciales60(root) { (root || document).querySelectorAll('.content table.dtable').forEach(t => { const th = t.tHead && t.tHead.rows[0] ? [...t.tHead.rows[0].cells] : []; const k = th.findIndex(c => /^(persona|recolector|trabajador|nombre)\b/i.test(c.textContent.trim())); if (k < 0) return;
    [...(t.tBodies[0] || { rows: [] }).rows].forEach(r => { const c = r.cells[k]; if (!c || c.dataset.i60 || c.colSpan > 1) return; c.dataset.i60 = '1'; const b = c.querySelector('b, strong') || c; const nm = (b.childNodes[0] && b.childNodes[0].nodeType === 3 ? b.childNodes[0].textContent : b.textContent).trim(); if (!/^[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(nm)) return;
      const ini = nm.split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase(); let h = 0; for (const ch of nm) h = (h * 31 + ch.charCodeAt(0)) % 360; const a = document.createElement('i'); a.className = 'av60'; a.textContent = ini; a.style.setProperty('--h', h); c.classList.add('con-av60'); c.insertBefore(a, c.firstChild); }); }); }

/* ---------- Orquestación ---------- */
const _showView60 = showView; showView = function () { const r = _showView60.apply(this, arguments); try { pintarCinta60(); ficha60(); } catch (e) {} return r; };
(function () { let t = null; const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { try { iniciales60(); } catch (e) {} }, 80); });
  const go = () => { const c = document.getElementById('content'); if (c) obs.observe(c, { childList: true, subtree: true }); try { pintarCinta60(); ficha60(); iniciales60(); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0); if (!/jsdom/i.test(navigator.userAgent || '')) setInterval(() => { if (!document.hidden) try { pintarCinta60(); } catch (e) {} }, 60000); setTimeout(go, 1500); })();

/* Altura viva de la cabecera para lo que se pega debajo de ella */
(function () { let raf = 0; const mide = () => { raf = 0; const t = document.getElementById('topbar'); if (t) document.documentElement.style.setProperty('--top60', t.offsetHeight + 'px'); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(mide); }, { passive: true }); addEventListener('resize', mide, { passive: true }); setTimeout(mide, 300); setTimeout(mide, 1600); })();
