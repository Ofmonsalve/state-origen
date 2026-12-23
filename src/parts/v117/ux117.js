/* ================= v117 · Experiencia «Bitácora» =================
   Rediseño por método UX (diagnóstico del 22 dic): la app se ordena por lo que se hace, no por módulos.
   1. Arquitectura: cuatro lugares (Hoy, Cosecha, Finca, Negocio) y un solo botón de Registrar; nombres coherentes.
   2. Barra inferior con esos cuatro lugares; Finca y Negocio abren su índice. Menú y ajustes en la cabecera.
   3. Sin portada a pantalla completa: cada pantalla abre con su título y su contenido.
   4. Hoy: banda de la finca con tres cifras, «Necesita su atención» (de las prioridades de la app), cereza por día
      con escala y promedio, y mercado.
   5. Registrar sin opciones repetidas.
   Solo cambia la presentación y la navegación: ningún dato, cálculo, Firebase ni rutina de precios cambia. */
(function () { try { document.documentElement.classList.add('ux117'); } catch (e) {} })();

/* ---------- 1. Arquitectura de la información ---------- */
const SEC117 = { hoy: 'Hoy', cos: 'Cosecha', fin: 'Finca', neg: 'Negocio', emp: 'Administración' };
const LUGARES117 = [
  { k: 'hoy', t: 'Hoy', ic: 'hoy', areas: ['inicio'] },
  { k: 'cos', t: 'Cosecha', ic: 'cosecha', areas: ['cosecha', 'personal'] },
  { k: 'fin', t: 'Finca', ic: 'finca', areas: ['cultivo', 'labores', 'poscosecha', 'bodega', 'finca'] },
  { k: 'neg', t: 'Negocio', ic: 'negocio', areas: ['comercial', 'finanzas', 'reportes'] },
  { k: 'emp', t: 'Administración', ic: 'ajustes', areas: ['admin'] }];
(function () {
  try {
    if (typeof AREAS27 === 'undefined') return;
    Object.keys(SEC95).forEach(k => delete SEC95[k]); Object.assign(SEC95, SEC117);
    const sec = {}; LUGARES117.forEach(L => L.areas.forEach(a => sec[a] = L.k));
    const titulos = { inicio: 'Resumen del día', cultivo: 'Cultivo y lotes', labores: 'Labores y órdenes', poscosecha: 'Beneficio', bodega: 'Bodega y activos', finca: 'Predio y legal', comercial: 'Ventas', finanzas: 'Finanzas', reportes: 'Reportes', admin: 'Administración', cosecha: 'Cosecha', personal: 'Personal' };
    const orden = LUGARES117.flatMap(L => L.areas);
    const nuevo = orden.map(k => AREAS27.find(a => a.k === k)).filter(Boolean).map(a => Object.assign({}, a, { s: sec[a.k], t: titulos[a.k] || a.t }));
    AREAS27.forEach(a => { if (!nuevo.find(n => n.k === a.k)) nuevo.push(Object.assign({}, a, { s: 'emp' })); });
    AREAS27.splice(0, AREAS27.length, ...nuevo);
    nombres117();
  } catch (e) { try { dlog('✗ arquitectura 117: ' + e.message, 'err'); } catch (x) {} }
})();
function nombres117() { try {
    const T = (v, t, c) => { if (VISTAS[v]) VISTAS[v].t = t; if (c) CORTO27[v] = c; };
    T('comercial', 'Ventas de café', 'Ventas'); T('finanzas', 'Finanzas', 'Finanzas'); T('planeacion', 'Plan y órdenes', 'Plan y órdenes');
    T('gestion', 'Finca y lotes', 'Finca y lotes'); 
    T('taza', 'Pedidos y canales', 'Pedidos'); T('legal', 'Predio y cumplimiento', 'Predio'); T('operacion', 'Registro de labores', 'Labores');
  } catch (e) {} }
function lugar117(v) { v = v || (typeof vistaActual === 'string' ? vistaActual : 'hoy'); const a = (typeof AREAS27 !== 'undefined' ? AREAS27 : []).find(x => (x.v || []).includes(v)); return a ? a.s : 'hoy'; }

/* ---------- íconos propios (trazo fino, misma familia) ---------- */
const IC117 = {
  hoy: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  cosecha: '<circle cx="8.5" cy="15" r="4"/><circle cx="15.5" cy="15" r="4"/><path d="M12 11c0-3 1-5 4-7M12 11c-.5-2.5-2-4-4.5-4.5"/>',
  finca: '<path d="M3 19c3-6 6-9 9-9s6 3 9 9M7 19c1.5-3 3-4.5 5-4.5s3.5 1.5 5 4.5M3 19h18"/>',
  negocio: '<path d="M4 19h16M6 16l4-5 3 3 5-7"/><path d="M15 7h3v3"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  dinero: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/>',
  hoja: '<path d="M12 21v-8M12 13c0-4 3-7 8-7 0 5-3 8-8 7zM12 15c0-3-2.5-5.5-7-5.5 0 4 2.5 6 7 5.5z"/>'
};
const ic117 = (k, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ''}>${IC117[k] || ''}</svg>`;

/* ---------- 2. Barra inferior y cabecera ---------- */
function tabbar117() {
  const tb = document.querySelector('.tabbar'); if (!tb || tb.dataset.u117) return; tb.dataset.u117 = '1';
  const fab = tb.querySelector('.fab-tab');
  const b = (k, t, ic, on) => `<button type="button" data-l117="${k}" onclick="${on}"><span class="u117-pill">${ic117(ic)}</span><span class="u117-tl">${t}</span></button>`;
  tb.innerHTML = b('hoy', 'Hoy', 'hoy', "ir('hoy')") + b('cos', 'Cosecha', 'cosecha', "ir('panel')") + '<i class="u117-fabslot"></i>' + b('fin', 'Finca', 'finca', "indice117('fin')") + b('neg', 'Negocio', 'negocio', "indice117('neg')");
  if (fab) { fab.removeAttribute('data-nav'); tb.replaceChild(fab, tb.querySelector('.u117-fabslot')); fab.setAttribute('aria-label', 'Registrar'); }
  marcar117();
}
function marcar117() { const L = lugar117(); document.querySelectorAll('.tabbar [data-l117]').forEach(x => { const on = x.dataset.l117 === L; x.classList.toggle('active', on); x.toggleAttribute('aria-current', on); }); document.documentElement.dataset.lugar117 = L; }
function cabecera117() {
  const ta = document.querySelector('.topbar .top-actions'); if (!ta || document.getElementById('u117-menu')) return;
  const m = document.createElement('button'); m.type = 'button'; m.id = 'u117-menu'; m.className = 'icon-btn u117-menu'; m.setAttribute('aria-label', 'Menú, ajustes y Día o Noche'); m.title = 'Menú y ajustes'; m.innerHTML = ic117('menu');
  m.onclick = () => { try { abrirMas(); } catch (e) {} }; ta.appendChild(m);
}

/* ---------- índice de Finca y Negocio (hoja inferior) ---------- */
function indice117(k) {
  const L = LUGARES117.find(x => x.k === k); if (!L) return;
  const areas = (typeof AREAS27 !== 'undefined' ? AREAS27 : []).filter(a => a.s === k);
  let o = document.getElementById('u117-ind'); if (!o) { o = document.createElement('div'); o.id = 'u117-ind'; o.className = 'u117-ind'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.onclick = e => { if (e.target === o) cerrar117(); }; document.body.appendChild(o); }
  o.setAttribute('aria-label', L.t);
  const fila = v => VISTAS[v] ? `<button type="button" class="u117-row${v === vistaActual ? ' on' : ''}" onclick="cerrar117();ir('${v}')"><span class="u117-rt"><b>${esc(CORTO27[v] || VISTAS[v].t)}</b><small>${esc(String(VISTAS[v].s || '').split(/[,.]/)[0])}</small></span>${ic117('chev')}</button>` : '';
  o.innerHTML = `<div class="u117-sheet"><i class="u117-grab"></i><header><h2>${esc(L.t)}</h2><button type="button" class="u117-x" onclick="cerrar117()" aria-label="Cerrar">×</button></header>
    ${k === 'neg' ? precioFila117() : ''}
    ${(() => { const solos = areas.filter(a => (a.v || []).filter(v => VISTAS[v]).length === 1), grupos = areas.filter(a => (a.v || []).filter(v => VISTAS[v]).length > 1);
      return (solos.length ? `<section><div class="u117-list">${solos.map(a => fila(a.v.find(v => VISTAS[v]))).join('')}</div></section>` : '') + grupos.map(a => `<section><h3>${esc(a.t)}</h3><div class="u117-list">${a.v.map(fila).join('')}</div></section>`).join(''); })()}</div>`;
  document.documentElement.classList.add('u117-ind-on'); requestAnimationFrame(() => o.classList.add('open'));
}
function cerrar117() { const o = document.getElementById('u117-ind'); if (o) o.classList.remove('open'); document.documentElement.classList.remove('u117-ind-on'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('u117-ind-on')) cerrar117(); });
function precioFila117() { let M = {}; try { M = mercado67() || {}; } catch (e) {} if (!M.v) return '';
  const H = (M.historial || []).map(h => n0(h.v)).filter(v => v > 0); const d = H.length > 1 ? H[H.length - 1] - H[H.length - 2] : 0;
  return `<button type="button" class="u117-precio" onclick="cerrar117();ir('hoy');setTimeout(()=>{const m=document.getElementById('m67');m&&m.scrollIntoView({behavior:'smooth'})},120)"><span><small>Precio interno FNC · carga</small><b>$${num(Math.round(M.v))}</b></span>${d ? `<em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'} $${num(Math.round(Math.abs(d)))}</em>` : ''}${ic117('chev')}</button>`; }

/* ---------- 3. Sin portada a pantalla completa ---------- */
(function () {
  try {
    if (typeof portada114 === 'function') portada114 = function () { document.documentElement.dataset.portada = ''; const h = document.getElementById('o114-hero'); if (h) h.innerHTML = ''; };
    if (typeof heroHoy114 === 'function') heroHoy114 = function () { const h = document.getElementById('o114-hero'); if (h) h.innerHTML = ''; };
    if (typeof hojaHoy114 === 'function') hojaHoy114 = function () { const s = document.getElementById('o114-hoja'); if (s) s.remove(); };
  } catch (e) {}
})();

/* ---------- 4. Hoy: banda de la finca, atención, cosecha y mercado ---------- */
const movil117 = () => window.matchMedia('(max-width:760px)').matches;
function corto117(v) { v = n0(v); const a = Math.abs(v); if (a >= 1e6) return '$' + num(redondear(v / 1e6, a >= 1e7 ? 1 : 2)) + '<small>M</small>'; if (a >= 1e3) return '$' + num(Math.round(v / 1e3)) + '<small>mil</small>'; return '$' + num(Math.round(v)); }
function kgDia117(n) { const m = new Map(); (registros || []).forEach(r => { const f = String(r.fecha || '').slice(0, 10); if (f) m.set(f, (m.get(f) || 0) + n0(r.kg)); }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-n); }
function barras117(D, W, H) {
  if (D.length < 2) return '<p class="u117-vacio">La gráfica aparece cuando haya cosecha registrada en más de un día.</p>';
  const L = 34, R = 8, T = 20, B = 22, w = W - L - R, h = H - T - B, mx0 = Math.max(...D.map(d => d[1]), 1);
  const paso = mx0 > 800 ? 500 : mx0 > 400 ? 250 : mx0 > 160 ? 100 : 50; const mx = Math.ceil(mx0 / paso) * paso; const y = v => T + h - v / mx * h, bw = w / D.length;
  const prom = D.reduce((s, d) => s + d[1], 0) / D.length; let g = '';
  for (let t = 0; t <= mx; t += paso) g += `<line class="u117-gr" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="u117-ax" x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${num(t)}</text>`;
  D.forEach((d, i) => { const ult = i === D.length - 1; g += `<rect class="u117-b${ult ? ' u' : ''}" x="${(L + i * bw + bw * .17).toFixed(1)}" y="${y(d[1]).toFixed(1)}" width="${(bw * .66).toFixed(1)}" height="${Math.max(0, h * d[1] / mx).toFixed(1)}" rx="2"><title>${esc(fechaCorta(d[0]))}: ${num(redondear(d[1], 1))} kg</title></rect>`;
    if (ult) g += `<text class="u117-lb" x="${(L + i * bw + bw / 2).toFixed(1)}" y="${(y(d[1]) - 6).toFixed(1)}" text-anchor="middle">${num(Math.round(d[1]))}</text>`; });
  [0, Math.floor((D.length - 1) / 2), D.length - 1].forEach(i => g += `<text class="u117-ax" x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(fechaCorta(D[i][0]))}</text>`);
  g += `<line class="u117-ref" x1="${L}" x2="${W - R}" y1="${y(prom)}" y2="${y(prom)}"/><text class="u117-rt" x="${L + 4}" y="${y(prom) - 5}">promedio ${num(Math.round(prom))} kg</text>`;
  return `<svg class="u117-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cereza por día, últimos ${D.length} días con cosecha"><defs><linearGradient id="u117g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--u-gold)"/><stop offset="1" stop-color="var(--u-gold-ink)"/></linearGradient></defs>${g}</svg>`;
}
function atencion117(C) {
  const it = [];
  if (n0(C.rec) > 0) it.push({ sev: 'warn', ic: 'dinero', t: 'Pagar a los recolectores', s: (C.nRec ? C.nRec + ' persona' + (C.nRec === 1 ? '' : 's') + ' · ' : '') + '$' + num(Math.round(C.rec)) + ' sin liquidar', b: 'Liquidar', pri: true, fn: () => { try { hacer57('pago'); } catch (e) { ir('panel'); } } });
  const filas = [...document.querySelectorAll('#hoy-alertas .alert-row')];
  filas.forEach(r => { if (it.length >= 3) return; const sv = r.querySelector('.sev'); const sev = sv && sv.classList.contains('danger') ? 'danger' : sv && sv.classList.contains('warn') ? 'warn' : 'info';
    const tx = r.querySelector('.tx'); if (!tx) return; const bEl = tx.querySelector('b'); const tit = (bEl ? bEl.textContent : tx.textContent).replace(/\s+/g, ' ').trim(); let resto = tx.textContent.replace(/\s+/g, ' ').trim().slice(tit.length).replace(/^[\s,.·:]+/, '');
    resto = resto.charAt(0).toUpperCase() + resto.slice(1); const btn = r.querySelector('button.btn'); const lbl = btn ? btn.textContent.trim() : 'Ver';
    it.push({ sev, ic: sev === 'info' ? 'info' : 'alerta', t: tit, s: resto, b: lbl === 'Abrir' ? 'Ver' : lbl, fn: () => { if (btn) btn.click(); else r.click(); } }); });
  return { it, total: filas.length + (n0(C.rec) > 0 ? 1 : 0) };
}
let acc117 = [];
function hoy117() {
  const v = document.getElementById('view-hoy'); if (!v || typeof datosCargados === 'undefined' || !datosCargados) return;
  let C = {}, M = {}; try { C = cifrasHoy46() || {}; } catch (e) {} try { M = mercado67() || {}; } catch (e) {}
  const D = kgDia117(14); const hoyF = hoyLocal(); const kHoy = D.length && D[D.length - 1][0] === hoyF ? D[D.length - 1][1] : 0; const kAyer = D.length > 1 && D[D.length - 1][0] === hoyF ? D[D.length - 2][1] : 0;
  const nHoy = new Set((registros || []).filter(r => r.fecha === hoyF).map(r => r.trabajadorId)).size;
  const H = (M.historial || []).map(h => n0(h.v)).filter(x => x > 0); const dP = H.length > 1 ? H[H.length - 1] - H[H.length - 2] : 0;
  let fin = null; try { fin = fincasActivas()[0]; } catch (e) {} let ctx = ''; try { ctx = cosechaEnCurso46(); } catch (e) {}
  const A = atencion117(C); acc117 = A.it.map(x => x.fn);
  const pc = kAyer ? (kHoy / kAyer - 1) * 100 : null;
  const cont = `<svg class="u117-cont" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M-10 ${40 + i * 22} C 80 ${10 + i * 22}, 160 ${80 + i * 20}, 250 ${44 + i * 22} S 380 ${20 + i * 24}, 420 ${60 + i * 20}"/>`).join('')}</svg>`;
  let s = document.getElementById('u117-hoy'); if (!s) { s = document.createElement('div'); s.id = 'u117-hoy'; s.className = 'u117-hoy'; }
  if (s.parentNode !== v || v.firstChild !== s) v.insertBefore(s, v.firstChild);
  s.innerHTML = `<section class="u117-band">${cont}<div class="u117-bh"><p class="u117-hi">${esc(saludo())}${fin ? '<span> · ' + esc(fin.nombre) + '</span>' : ''}</p><p class="u117-ctx">${ctx}</p></div>
      <div class="u117-figs">
        <button type="button" onclick="ir('panel')"><span>Cereza hoy</span><b>${num(Math.round(kHoy))}<small>kg</small></b>${pc != null ? `<em class="${pc >= 0 ? 'up' : 'dn'}">${pc >= 0 ? '▲' : '▼'} ${num(Math.round(Math.abs(pc)))} % vs. ayer</em>` : `<em>${nHoy ? nHoy + ' recolectores' : 'sin pesadas hoy'}</em>`}</button>
        <button type="button" onclick="try{hacer57('pago')}catch(e){ir('panel')}"><span>Por pagar</span><b>${corto117(C.rec)}</b><em class="wa">${n0(C.nRec) ? C.nRec + ' persona' + (C.nRec === 1 ? '' : 's') : 'al día'}</em></button>
        <button type="button" onclick="indice117('neg')"><span>FNC carga</span><b>${M.v ? corto117(M.v) : '—'}</b>${dP ? `<em class="${dP >= 0 ? 'up' : 'dn'}">${dP >= 0 ? '▲' : '▼'} $${num(Math.round(Math.abs(dP)))}</em>` : `<em>${M.fecha ? esc(fechaCorta(String(M.fecha).slice(0, 10))) : ''}</em>`}</button>
      </div></section>
    ${A.it.length ? `<section class="u117-blk u117-att-s"><div class="u117-sh"><h2>Necesita su atención</h2>${A.total > A.it.length ? `<button type="button" class="u117-lk" onclick="const c=document.querySelector('#hoy-alertas');c&&c.closest('.card').scrollIntoView({behavior:'smooth'})">${A.total} en total</button>` : ''}</div>
      <div class="u117-card">${A.it.map((x, i) => `<div class="u117-att ${x.sev}"><span class="u117-dot">${ic117(x.ic)}</span><div class="u117-tx"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div><button type="button" class="u117-btn${x.pri ? ' pri' : ''}" onclick="acc117[${i}]()">${esc(x.b)}</button></div>`).join('')}</div></section>`
      : `<section class="u117-blk"><div class="u117-card u117-ok"><b>Todo al día</b><span>No hay pagos, órdenes atrasadas ni alertas de sanidad pendientes.</span></div></section>`}
    <section class="u117-blk u117-cos"><div class="u117-sh"><h2>Cosecha</h2><button type="button" class="u117-lk" onclick="ir('panel')">Ir a Cosecha</button></div>
      <div class="u117-card"><div class="u117-ch"><h3>Cereza por día</h3><span>esta semana ${num(Math.round(n0(C.kSem)))} kg</span></div>${movil117() ? barras117(D, 380, 168) : barras117(D, 660, 236)}</div></section>`;
}
(function () {
  const _r = renderHoy; renderHoy = function () { const r = _r.apply(this, arguments); try { hoy117(); } catch (e) { try { dlog('✗ hoy 117: ' + e.message, 'err'); } catch (x) {} } return r; };
})();

/* ---------- 5. Registrar sin opciones repetidas ---------- */
(function () {
  if (typeof centroRegistro57 !== 'function') return;
  const _c = centroRegistro57; centroRegistro57 = function () { const r = _c.apply(this, arguments);
    try { const o = document.getElementById('cr57'); if (o) { const top = new Set([...o.querySelectorAll('.cr57-big [data-k]')].map(b => b.dataset.k)); o.querySelectorAll('.cr57-g [data-k]').forEach(b => b.classList.toggle('u117-dup', top.has(b.dataset.k))); o.querySelectorAll('.cr57-g').forEach(g => g.classList.toggle('u117-vac', ![...g.querySelectorAll('[data-k]')].some(b => !b.classList.contains('u117-dup')))); } } catch (e) {}
    return r; };
  try { if (window.abrirRegistrar === _c) { window.abrirRegistrar = centroRegistro57; abrirRegistrar = centroRegistro57; } } catch (e) {}
  if (typeof filtrar57 === 'function') { const _f = filtrar57; filtrar57 = function (q) { const o = document.getElementById('cr57'); if (o) o.classList.toggle('u117-q', !!String(q || '').trim()); return _f.apply(this, arguments); }; }
})();

/* ---------- arranque ---------- */
(function () {
  const _sv = showView; showView = function () { const r = _sv.apply(this, arguments); try { marcar117(); cerrar117(); } catch (e) {} return r; };
  const ini = () => { try { nombres117(); tabbar117(); cabecera117(); marcar117(); } catch (e) { try { dlog('✗ inicio 117: ' + e.message, 'err'); } catch (x) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();
