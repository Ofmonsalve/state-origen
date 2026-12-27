/* ================= v131 · Plantas reales: inventario, revisiones e historial de cada planta; muestreo siempre aleatorio =================
   Cada planta tiene un estado vivo que sale de lo que se vio en campo: el inventario inicial (levantamiento) y cada revisión
   surco a surco la actualizan, planta por planta. El mapa de la finca y el del lote pintan los surcos y cada planta con ese
   estado (sana, con problema, ausente, resembrada, zoca o sin revisar). Al tocar una planta se ve su línea de tiempo: revisiones,
   muestreos, sorteos en los que salió, submuestras de suelo tomadas en su gotera, novedades y diagnósticos.
   Los muestreos se hacen siempre al azar: las plantas y los puntos de suelo se sortean con semilla guardada; ya no hay zigzag
   ni "una de cada N" fija. Un muestreo solo se registra sobre plantas que salieron en un sorteo. */

const EST131 = { S: { t: 'Sana', k: 'ok' }, P: { t: 'Con problema', k: 'pr' }, A: { t: 'Ausente', k: 'fa' }, M: { t: 'Muerta', k: 'fa' }, R: { t: 'Resembrada', k: 're' }, Z: { t: 'Zoca o poda', k: 'zo' }, Y: { t: 'Aplicada', k: 'ok' }, N: { t: 'No aplicada', k: 'pr' }, '': { t: 'Sin revisar', k: 'sr' } };
const MARCA131 = { 'Faltante': 'A', 'Resiembra': 'R', 'Observación': 'P', 'Zoca': 'Z', 'Tratada': 'S' };
let sem131 = 0;

/* ---- Estado vivo de cada planta de un lote ---- */
function recsLote131(loteId) { return (typeof recorridos !== 'undefined' ? recorridos : []).filter(r => r.loteId === loteId && r.estado === 'cerrado').slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.cerrado || '').localeCompare(String(b.cerrado || ''))); }
function idx131(loteId) {
  const m = new Map();
  recsLote131(loteId).forEach(r => { if (r.modo && r.modo !== 'estado') return; (r.surcos || []).forEach(x => { for (let i = 0; i < x.n; i++) { const e = x.e && x.e[i]; if (!e || e === '·') continue; const cod = codSurco55(r, x.s, i + 1); const a = m.get(cod);
    m.set(cod, { e, fecha: r.fecha, rid: r.id, tipo: r.tipo, pr: x.pr && x.pr[i] ? String(x.pr[i]).split('|').filter(Boolean) : [], ob: (x.ob && x.ob[i]) || '', n: (a ? a.n : 0) + 1, primera: a ? a.primera : r.fecha }); } }); });
  marcasPlanta.forEach(mk => { if (mk.loteId !== loteId) return; const a = m.get(mk.codigo); if (a && String(a.fecha) >= String(mk.fecha)) return; const e = MARCA131[mk.estado]; if (!e) return; m.set(mk.codigo, Object.assign({}, a || { n: 0, primera: mk.fecha, pr: [], ob: '' }, { e, fecha: mk.fecha, tipo: 'Marca en el mapa', ob: mk.obs || (a ? a.ob : '') })); });
  return m;
}
function estadoPlanta131(cod) { const l = typeof loteDeCodigo32 === 'function' ? loteDeCodigo32(cod) : null; if (!l) return null; return idx131(l.id).get(cod) || null; }
function resumenLote131(l) {
  const g = (() => { try { return geomLote(l); } catch (e) { return null; } })(); const ix = idx131(l.id); const tot = g ? g.total : 0; const c = { S: 0, P: 0, A: 0, M: 0, R: 0, Z: 0 };
  let rev = 0; ix.forEach((v, cod) => { if (g && g.idx && !g.idx.has(cod)) return; rev++; if (c[v.e] != null) c[v.e]++; }); const rs = recsLote131(l.id).filter(r => !r.modo || r.modo === 'estado'); const ult = rs[rs.length - 1] || null;
  const ini = rs.find(r => r.tipo === 'Levantamiento inicial') || null; const vivas = tot ? tot - c.A - c.M : rev - c.A - c.M;
  return { l, g, tot, rev, c, vivas, ult, ini, dias: ult ? Math.round((new Date(hoyLocal()) - new Date(ult.fecha)) / 864e5) : null, cob: tot ? rev / tot : 0, dens: g && g.ha ? vivas / g.ha : null, enCurso: (typeof recorridos !== 'undefined' ? recorridos : []).find(r => r.loteId === l.id && r.estado === 'en curso') || null };
}

/* ---- Historial completo de una planta ---- */
function historial131(cod) {
  cod = String(cod || '').trim().toUpperCase(); const l = typeof loteDeCodigo32 === 'function' ? loteDeCodigo32(cod) : null; const ev = [];
  if (l && l.fechaSiembra) ev.push({ f: l.fechaSiembra, k: 'si', t: 'Siembra del lote', d: esc(l.nombre) });
  (typeof recorridos !== 'undefined' ? recorridos : []).filter(r => l && r.loteId === l.id && r.estado === 'cerrado').forEach(r => { const pc = parseCodigo(cod); if (!pc) return; const x = (r.surcos || []).find(s => s.s === pc.i); if (!x) return; const i = pc.j - 1; if (i >= x.n) return; const e = x.e && x.e[i];
    if (r.modo === 'medicion') return; // sus valores ya están en los muestreos
    if (!e || e === '·') return; const pr = x.pr && x.pr[i] ? String(x.pr[i]).split('|').filter(Boolean) : [];
    ev.push({ f: r.fecha, k: 'rv', e, t: r.modo === 'control' ? 'Control de aplicación' + (r.producto ? ' · ' + esc(r.producto) : '') : esc(r.tipo || 'Revisión'), d: `<span class="e131 ${EST131[e] ? EST131[e].k : 'sr'}">${esc((EST131[e] || EST131['']).t)}</span>${pr.length ? ' · ' + esc(pr.join(', ')) : ''}${x.ob && x.ob[i] ? ' · ' + esc(x.ob[i]) : ''}`, quien: r.responsable || '' }); });
  const planes = (typeof planesMuestreo !== 'undefined' ? planesMuestreo : []);
  muestreos.filter(m => m.codigo === cod).forEach(m => { const T = TIPOS_MUESTREO[m.tipo] || {}; const p = planes.find(x => x.id === m.campanaId); const rc = (typeof recorridos !== 'undefined' ? recorridos : []).find(x => x.id === m.campanaId);
    const azar = !!(p || (rc && rc.azar131)); ev.push({ f: m.fecha, k: 'mu', t: 'Muestreo de ' + esc(String(m.tipo).toLowerCase()), d: `<b class="mono">${num(redondear(m.valor, 1))}${T.unidad === '%' ? ' %' : T.unidad ? ' ' + esc(T.unidad) : ''}</b>${m.opcion && m.opcion !== 'Ninguna' ? ' · ' + esc(m.opcion) : ''}${m.a != null && T.campos ? ' · ' + esc(T.campos[0]) + ' ' + num(m.a) + (m.b != null && T.campos[1] ? ', ' + esc(T.campos[1]) + ' ' + num(m.b) : '') : ''}${azar ? ' · <span class="a131">sorteada al azar</span>' : ''}`, quien: m.responsable || '', tipo: m.tipo, v: n0(m.valor) }); });
  const conMu = new Set(muestreos.filter(m => m.codigo === cod).map(m => m.campanaId)); planes.forEach(p => { if (conMu.has(p.id)) return; const enP = (p.codigos || []).includes(cod) || (p.puntos || []).some(q => q.cod === cod); if (!enP) return; const suelo = /suelo/i.test(p.tipo || '');
    let d = 'Salió en el sorteo' + (p.semilla ? ' · semilla ' + esc(String(p.semilla)) : '') + (p.responsable ? ' · ' + esc(p.responsable) : '');
    if (suelo) { const q = (p.puntos || []).find(q => q.cod === cod); const an = (typeof suelos !== 'undefined' ? suelos : []).filter(a => a.loteId === p.loteId && String(a.fecha || '') >= String(p.fecha || '')).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))[0];
      d = `Submuestra de suelo de 0 a 20 cm en su gotera${q ? ' · punto ' + q.n + (q.estrato ? ', ' + esc(q.estrato.toLowerCase()) : '') : ''}${an ? ` · análisis del ${fechaCorta(an.fecha)}${an.pH != null ? ': pH ' + num(an.pH) : ''}${an.mo != null ? ', MO ' + num(an.mo) + ' %' : ''}` : ' · análisis pendiente'}`; }
    ev.push({ f: p.fecha, k: suelo ? 'su' : 'so', t: suelo ? 'Muestreo de suelo aleatorio' : 'Sorteo de ' + esc(String(p.tipo || 'muestreo').toLowerCase()), d }); });
  (typeof novedadesPlanta !== 'undefined' ? novedadesPlanta : []).filter(n => n.codigo === cod && !n.recorrido).forEach(n => ev.push({ f: n.fecha, k: 'nv', t: 'Novedad', d: esc([n.estado, n.obs].filter(Boolean).join(' · ') || 'Sin detalle') }));
  try { (X32().diag || []).filter(x => x.codigo === cod).forEach(x => ev.push({ f: x.fecha, k: 'dg', t: 'Diagnóstico con IA', d: esc(x.resumen || x.titulo || x.dx || 'Ver diagnóstico') })); } catch (e) {}
  marcasPlanta.filter(m => m.codigo === cod && !m.recorrido).forEach(m => ev.push({ f: m.fecha, k: 'mk', t: 'Marca en el mapa', d: esc(m.estado + (m.obs ? ' · ' + m.obs : '')) }));
  return ev.sort((a, b) => String(b.f).localeCompare(String(a.f)));
}
const ICO131 = { si: '◦', rv: '◉', mu: '◆', so: '◇', su: '▣', nv: '•', dg: '✦', mk: '▲' };
function lineaTiempo131(ev, max) { const L = max ? ev.slice(0, max) : ev; return L.length ? `<ol class="t131">${L.map(x => `<li class="${x.k}"><i aria-hidden="true">${ICO131[x.k] || '•'}</i><div><span>${fechaCorta(x.f)}${x.quien ? ' · ' + esc(x.quien) : ''}</span><b>${x.t}</b><p>${x.d}</p></div></li>`).join('')}</ol>` : '<p class="hint" style="margin:0">Esta planta aún no tiene revisiones ni muestreos. El inventario inicial del lote le da su primer registro.</p>'; }

/* ---- Tarjeta de la planta en el mapa ---- */
const _renderPlantaSel131 = renderPlantaSel;
renderPlantaSel = function () {
  _renderPlantaSel131.apply(this, arguments); const host = document.getElementById('mp-planta'); if (!host) return;
  if (mapaSt.modo !== 'lote') { try { const ls = lotesDeFinca(mapaSt.fincaId).filter(l => activo(l)); if (!ls.length) return; const R = ls.map(resumenLote131); const tot = R.reduce((s, r) => s + r.tot, 0), rev = R.reduce((s, r) => s + r.rev, 0), viv = R.reduce((s, r) => s + r.vivas, 0);
    host.insertAdjacentHTML('beforeend', `<div class="i131-mini"><div><span>Plantas en la finca</span><b>${num(viv)}</b><small>${tot ? num(Math.round(rev / tot * 100)) + ' % inventariadas' : 'sin diseño'}</small></div><button class="btn ghost small" onclick="abrirInventario131('${mapaSt.fincaId}')">Inventario de plantas</button></div>`); } catch (e) {} return; }
  const cod = mapaSt.sel; if (!cod) return; const l = loteMapa(); if (!l) return; try { host.innerHTML = tarjetaPlanta131(cod, l, host); } catch (e) { dlog('✗ tarjeta planta 131: ' + e.message, 'err'); }
};
function ultMed131(ev, tipo) { const m = ev.find(x => x.k === 'mu' && x.tipo === tipo); return m ? m : null; }
function tarjetaPlanta131(cod, l, host) {
  const g = geomLote(l); const pc = parseCodigo(cod); const st = idx131(l.id).get(cod); const ev = historial131(cod); const K = st ? (EST131[st.e] || EST131['']).k : 'sr';
  let D = null; try { D = datosPlanta83(cod); if (st) { D.est = st.e; D.probs = st.pr || []; } } catch (e) {}
  const marca = host.querySelector('.marca-btns'); const marcaHTML = marca ? marca.outerHTML : ''; const p = g.idx.get(cod); const z = p && g.terreno ? g.terreno.z(p.x, p.y) : null; const s = g.surcos[pc.i - 1];
  let vid = null; try { vid = variedadDePlanta(l, g, pc); } catch (e) {} const edad = D ? D.edad : null; const vigor = D ? Math.max(1, Math.min(5, Math.round(D.vigor))) : null;
  const cfg = (() => { try { return cfgMapa(); } catch (e) { return {}; } })(); const nR = ev.filter(x => x.k === 'rv').length, nM = ev.filter(x => x.k === 'mu').length;
  const dRev = st ? Math.round((new Date(hoyLocal()) - new Date(st.fecha)) / 864e5) : null;
  const med = [['Broca', cfg.umbralBroca], ['Roya', cfg.umbralRoya]].map(([t, u]) => { const m = ultMed131(ev, t); const serie = ev.filter(x => x.k === 'mu' && x.tipo === t).map(x => x.v).reverse(); return `<div class="pc131-v ${m && u != null && m.v > u ? 'al' : ''}"><span>${t}</span><b class="mono">${m ? num(redondear(m.v, 1)) + ' %' : '—'}</b><small>${m ? fechaCorta(m.f) + (u != null ? ' · umbral ' + num(u) + ' %' : '') : 'sin muestreo al azar'}</small>${spark131(serie)}</div>`; }).join('');
  const q = p ? Object.assign({ cod }, posPlanta(g, pc.i, pc.j) || {}) : null; let mapa = ''; try { mapa = q ? miniMapa32(l, g, q) : ''; } catch (e) {}
  const plan = planActivo(); const enPlan = plan && plan.loteId === l.id && (plan.codigos || []).includes(cod);
  return `<div class="pc131 ${K}">
    <div class="pc131-hero"><div class="pc131-fig">${D ? dibujoPlanta83(D, 150) : ''}</div>
      <div class="pc131-id"><span class="pc131-k">Planta</span><b class="mono">${esc(cod)}</b><small>${esc(l.nombre)} · surco ${pc.i} de ${g.nS} · planta ${pc.j}${s ? ' de ' + s.plantas.length : ''}</small>
        <div class="pc131-e"><i></i><b>${esc(st ? EST131[st.e].t : 'Sin revisar')}</b>${st && st.pr.length ? '<span>' + esc(st.pr.join(', ')) + '</span>' : ''}</div>
        <div class="pc131-ch">${vid ? `<span>${esc(nombreVariedad(vid))}</span>` : ''}${edad != null ? `<span>${num(redondear(edad, 1))} años</span>` : ''}${z != null ? `<span>${num(Math.round(z))} msnm</span>` : ''}${p ? `<span>${num(redondear(p.s, 1))} m del inicio</span>` : ''}</div></div></div>
    <div class="pc131-m"><div><span>Vigor</span><b class="pc131-vg">${vigor ? '<i class="on"></i>'.repeat(vigor) + '<i></i>'.repeat(5 - vigor) : '—'}</b><small>${D && D.ia.length ? 'según el último análisis' : 'estimado'}</small></div>
      <div><span>Última revisión</span><b>${st ? (dRev === 0 ? 'hoy' : 'hace ' + num(dRev) + (dRev === 1 ? ' día' : ' días')) : '—'}</b><small>${st ? esc(st.tipo || '') + ' · ' + num(nR) + (nR === 1 ? ' revisión' : ' revisiones') : 'sin inventario'}</small></div>${med}</div>
    ${st && st.ob ? `<p class="pc131-ob">${esc(st.ob)}</p>` : ''}
    ${mapa ? `<div class="pc131-map"><div class="pc131-st">Dónde está en el lote</div>${mapa}</div>` : ''}
    <div class="pc131-st">Historial <span>${num(ev.length)} registros · ${num(nM)} ${nM === 1 ? 'muestreo' : 'muestreos'} al azar</span></div>${lineaTiempo131(ev, 4)}
    <div class="pc131-a"><button class="btn primary small" onclick="abrirHistorial131('${cod}')">Historial completo</button><button class="btn ghost small" onclick="fichaPlanta32('${cod}')">Ficha, QR y fotos</button><button class="btn ghost small" onclick="analizarPlanta83('${cod}')">Foto y análisis con IA</button>
      ${enPlan ? `<button class="btn ghost small" onclick="abrirRegistroMuestreo('${cod}')">Registrar el muestreo de esta planta</button>` : `<button class="btn ghost small" onclick="abrirSorteo123('${l.id}')">Sortear un muestreo del lote</button>`}</div>
    ${enPlan ? '' : '<p class="pc131-nt">Los muestreos se hacen sobre plantas sorteadas al azar. Esta planta no salió en el sorteo activo.</p>'}
    ${marcaHTML ? `<details class="pc131-mk"><summary>Marcar en el mapa</summary>${marcaHTML}</details>` : ''}</div>`;
}

/* ---- Historial completo (modal) ---- */
function spark131(vals) { if (vals.length < 2) return ''; const mx = Math.max(...vals), mn = Math.min(...vals), W = 140, H = 34; const pts = vals.map((v, i) => [i / (vals.length - 1) * W, H - 3 - (mx === mn ? 0.5 : (v - mn) / (mx - mn)) * (H - 6)]);
  return `<svg viewBox="0 0 ${W} ${H}" class="sp131" aria-hidden="true"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}"/><circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="2.6"/></svg>`; }
function abrirHistorial131(cod) {
  cod = String(cod || '').trim().toUpperCase(); const l = loteDeCodigo32(cod); if (!l) { toast('No existe la planta ' + cod, 'err'); return; } const g = geomLote(l), pc = parseCodigo(cod); const st = idx131(l.id).get(cod); const ev = historial131(cod);
  const porTipo = {}; ev.filter(x => x.k === 'mu').slice().reverse().forEach(x => { (porTipo[x.tipo] = porTipo[x.tipo] || []).push(x.v); });
  let vid = null; try { vid = variedadDePlanta(l, g, pc); } catch (e) {} const edad = l.fechaSiembra ? (new Date(hoyLocal()) - new Date(l.fechaSiembra)) / 864e5 / 365.25 : null; const z = g && g.terreno ? (() => { const p = g.idx.get(cod); return p ? g.terreno.z(p.x, p.y) : null; })() : null;
  const filtros = [['', 'Todo'], ['rv', 'Revisiones'], ['mu', 'Muestreos'], ['su', 'Suelo'], ['so', 'Sorteos'], ['nv', 'Novedades']].filter(([k]) => !k || ev.some(x => x.k === k));
  openModal(`<div class="h131"><header><div><span class="n130-k">Historia de la planta</span><h3 class="mono">${esc(cod)}</h3><small>${esc(l.nombre)} · surco ${pc.i} · planta ${pc.j}${z != null ? ' · ' + num(Math.round(z)) + ' msnm' : ''}</small></div>
      <div class="p131-e ${st ? EST131[st.e].k : 'sr'}"><b>${esc(st ? EST131[st.e].t : 'Sin revisar')}</b><span>${st ? fechaCorta(st.fecha) + ' · ' + num(st.n) + (st.n === 1 ? ' revisión' : ' revisiones') : 'sin inventario'}</span></div></header>
    <div class="c130-kpi h131-k"><div><span>Variedad</span><b>${esc(vid ? nombreVariedad(vid) : '—')}</b></div><div><span>Edad</span><b>${edad != null ? num(redondear(edad, 1)) + ' años' : '—'}</b></div><div><span>En inventario desde</span><b>${st ? fechaCorta(st.primera) : '—'}</b></div><div><span>Muestreos al azar</span><b>${num(ev.filter(x => x.k === 'mu').length)}</b></div></div>
    ${Object.keys(porTipo).length ? `<div class="h131-s">${Object.entries(porTipo).map(([t, v]) => `<div><span>${esc(t)}</span><b class="mono">${num(redondear(v[v.length - 1], 1))}${(TIPOS_MUESTREO[t] || {}).unidad === '%' ? ' %' : ''}</b>${spark131(v)}<small>${v.length} ${v.length === 1 ? 'medición' : 'mediciones'}</small></div>`).join('')}</div>` : ''}
    <div class="cs-tabs h131-f" role="tablist">${filtros.map(([k, t], i) => `<button role="tab" class="${i ? '' : 'on'}" onclick="filtro131(this,'${k}')">${t}</button>`).join('')}</div>
    <div id="h131-t">${lineaTiempo131(ev)}</div>
    <div class="modal-actions"><button class="btn ghost" onclick="fichaPlanta32('${cod}')">Ficha y QR</button><button class="btn primary" onclick="closeModal()">Listo</button></div></div>`, true);
}
function filtro131(b, k) { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('#h131-t .t131 li').forEach(li => { li.hidden = !!k && !li.classList.contains(k); }); }

/* ---- Inventario de plantas por finca y lote ---- */
const SEG131 = [['ok', 'S', 'Sanas'], ['pr', 'P', 'Con problema'], ['fa', 'A', 'Ausentes o muertas'], ['re', 'R', 'Resembradas'], ['zo', 'Z', 'Zoca o poda'], ['sr', '', 'Sin revisar']];
function cuentas131(r) { return { ok: r.c.S, pr: r.c.P, fa: r.c.A + r.c.M, re: r.c.R, zo: r.c.Z, sr: Math.max(0, r.tot - r.rev) }; }
function dona131(C, centro, sub) { const tot = Object.values(C).reduce((a, b) => a + b, 0) || 1; let a0 = -Math.PI / 2; const R = 54, r = 40;
  const arcs = SEG131.filter(([k]) => C[k] > 0).map(([k]) => { const a1 = a0 + C[k] / tot * Math.PI * 2 - (C[k] < tot ? 0.012 : 0); const g = a1 - a0 > Math.PI ? 1 : 0; const P = (rr, a) => [60 + rr * Math.cos(a), 60 + rr * Math.sin(a)].map(n => n.toFixed(2)).join(' ');
    const d = C[k] >= tot ? `M ${P(R, -Math.PI / 2)} A ${R} ${R} 0 1 1 ${P(R, Math.PI * 1.4999)} L ${P(r, Math.PI * 1.4999)} A ${r} ${r} 0 1 0 ${P(r, -Math.PI / 2)} Z` : `M ${P(R, a0)} A ${R} ${R} 0 ${g} 1 ${P(R, a1)} L ${P(r, a1)} A ${r} ${r} 0 ${g} 0 ${P(r, a0)} Z`; a0 = a0 + C[k] / tot * Math.PI * 2; return `<path class="${k}" d="${d}"/>`; }).join('');
  return `<svg viewBox="0 0 120 120" class="dn131" role="img" aria-label="Plantas por estado">${arcs}<text x="60" y="58" class="a">${centro}</text><text x="60" y="74" class="b">${sub}</text></svg>`; }
function planoLote131(l, g, ix) { if (!g || !g.plantas) return ''; const P = g.poly && g.poly.length >= 3 ? g.poly : g.plantas.map(p => [p.x, p.y]); const xs = P.map(p => p[0]), ys = P.map(p => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const W = 320, k = W / Math.max(1, x1 - x0), H = Math.max(80, Math.min(260, (y1 - y0) * k)); const kk = Math.min(k, H / Math.max(1, y1 - y0)); const ox = (W - (x1 - x0) * kk) / 2; const X = x => (ox + (x - x0) * kk).toFixed(1), Y = y => (H - (y - y0) * kk).toFixed(1); const rr = Math.max(0.55, Math.min(2.2, Math.min(g.ds, g.dp) * kk * 0.36)).toFixed(2);
  const paso = Math.max(1, Math.ceil(g.plantas.length / 4200)); const grupos = { ok: [], pr: [], fa: [], re: [], zo: [], sr: [] };
  g.plantas.forEach((p, n) => { const st = ix.get(p.cod); const k2 = st ? (EST131[st.e] || EST131['']).k : 'sr'; if (n % paso && k2 === 'ok') return; grupos[k2].push(p); });
  const pts = k2 => grupos[k2].map(p => k2 === 'fa' ? `M${X(p.x)} ${Y(p.y)}m-1.4 -1.4l2.8 2.8m0 -2.8l-2.8 2.8` : `M${X(p.x)} ${Y(p.y)}h0`).join('');
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" class="pl131" role="img" aria-label="Plano de ${esc(l.nombre)} con cada planta"><path class="lin" d="M${P.map(p => X(p[0]) + ' ' + Y(p[1])).join('L')}Z"/>${g.surcos.map(s => `<path class="sur" d="M${s.linea.map(q => X(q[0]) + ' ' + Y(q[1])).join('L')}"/>`).join('')}
    ${['sr', 'ok', 'zo', 're', 'pr'].map(k2 => `<path class="d ${k2}" stroke-width="${(rr * 2).toFixed(2)}" d="${pts(k2)}"/>`).join('')}<path class="x" d="${pts('fa')}"/></svg>`; }
function surcosFalla131(r, ix) { const g = r.g; if (!g) return ''; const F = new Array(g.nS).fill(0), T = new Array(g.nS).fill(0), Pp = new Array(g.nS).fill(0); g.plantas.forEach(p => { T[p.i - 1]++; const st = ix.get(p.cod); if (st && (st.e === 'A' || st.e === 'M')) F[p.i - 1]++; if (st && st.e === 'P') Pp[p.i - 1]++; });
  const mx = Math.max(1, ...F.map((f, i) => f + Pp[i])); const peor = F.map((f, i) => [f, i + 1]).sort((a, b) => b[0] - a[0]).filter(x => x[0] > 0).slice(0, 3);
  return `<div class="sf131"><div class="pc131-st">Faltantes y problemas por surco <span>${peor.length ? 'más fallas en ' + peor.map(x => 'S' + String(x[1]).padStart(2, '0') + ' (' + x[0] + ')').join(', ') : 'sin fallas registradas'}</span></div><div class="sf131-b">${F.map((f, i) => `<i title="Surco ${i + 1}: ${f} faltan, ${Pp[i]} con problema, de ${T[i]}"><u class="fa" style="height:${(f / mx * 100).toFixed(0)}%"></u><u class="pr" style="height:${(Pp[i] / mx * 100).toFixed(0)}%"></u></i>`).join('')}</div><div class="sf131-x"><span>S01</span><span>S${String(g.nS).padStart(2, '0')}</span></div></div>`; }
function abrirInventario131(fincaId) {
  const fid = fincaId || (mapaSt && mapaSt.fincaId) || (fincas[0] || {}).id; const f = fincas.find(x => x.id === fid) || {}; const ls = lotesDeFinca(fid).filter(l => activo(l)); const R = ls.map(resumenLote131);
  const C = { ok: 0, pr: 0, fa: 0, re: 0, zo: 0, sr: 0 }; let tot = 0, rev = 0, viv = 0, ha = 0; R.forEach(r => { const c = cuentas131(r); Object.keys(C).forEach(k => C[k] += c[k]); tot += r.tot; rev += r.rev; viv += r.vivas; ha += r.g ? r.g.ha : 0; });
  const pct = (a, b) => b ? num(redondear(a / b * 100, 1)) + ' %' : '—';
  const ley = C2 => `<div class="lg131">${SEG131.map(([k, , t]) => `<div><u class="${k}"></u><span>${t}</span><b class="mono">${num(C2[k])}</b></div>`).join('')}</div>`;
  const card = r => { const ix = idx131(r.l.id); const c = cuentas131(r); const vid = r.l.variedadId ? nombreVariedad(r.l.variedadId) : '';
    return `<article class="lc131"><header><div><h4>${esc(r.l.nombre)}</h4><small>${[vid, r.g ? num(redondear(r.g.ha, 2)) + ' ha' : '', r.g ? num(r.g.nS) + ' surcos' : '', r.g ? fm131(r.g.ds) + ' × ' + fm131(r.g.dp) + ' m' : ''].filter(Boolean).join(' · ')}</small></div>
        ${r.enCurso ? `<button class="btn primary small" onclick="closeModal();abrirRecorrido55('${r.enCurso.id}')">Seguir recorrido</button>` : `<button class="btn ${r.ini ? 'ghost' : 'primary'} small" onclick="closeModal();inventarioLote131('${r.l.id}','${r.ini ? 'Verificación periódica' : 'Levantamiento inicial'}')">${r.ini ? 'Nueva revisión' : 'Hacer inventario'}</button>`}</header>
      <div class="lc131-g"><div class="lc131-p">${planoLote131(r.l, r.g, ix)}</div><div class="lc131-s">${dona131(c, num(r.vivas), 'plantas vivas')}
        <div class="lc131-k"><div><span>Densidad</span><b>${r.dens != null ? num(Math.round(r.dens)) : '—'}</b><small>plantas/ha</small></div><div><span>Fallas</span><b>${pct(c.fa, r.tot)}</b><small>${num(c.fa)} sitios</small></div><div><span>Inventariado</span><b>${pct(r.rev, r.tot)}</b><small>${num(r.rev)} de ${num(r.tot)}</small></div></div></div></div>
      ${surcosFalla131(r, ix)}
      <footer><span><b>Inventario inicial</b> ${r.ini ? fechaCorta(r.ini.fecha) + (r.ini.responsable ? ' · ' + esc(r.ini.responsable) : '') : 'pendiente'}</span><span><b>Última revisión</b> ${r.ult ? fechaCorta(r.ult.fecha) + ' · hace ' + num(r.dias) + ' días' : '—'}</span><button class="link" onclick="closeModal();try{ir('mapa')}catch(e){};abrirLoteEnMapa('${r.l.id}');mapaCapa('plantas')">Ver en la maqueta</button></footer></article>`; };
  openModal(`<div class="i131"><header class="i131-h"><div><span class="pc131-k">Inventario de plantas</span><h3>${esc(f.nombre || 'Finca')}</h3><small>${num(redondear(ha, 2))} ha en café · ${R.length} ${R.length === 1 ? 'lote' : 'lotes'} · estado de cada planta según el último recorrido surco a surco</small></div></header>
    <section class="i131-hero">${dona131(C, tot ? num(redondear(viv / tot * 100, 1)) + ' %' : num(viv), 'de los sitios con planta')}<div class="i131-hk"><div class="i131-big"><b>${num(viv)}</b><span>plantas vivas de ${num(tot)} sitios del diseño</span></div>
      <div class="i131-kk"><div><span>Inventariadas</span><b>${pct(rev, tot)}</b></div><div><span>Fallas</span><b>${pct(C.fa, tot)}</b></div><div><span>Densidad real</span><b>${ha ? num(Math.round(viv / ha)) : '—'}</b><small>plantas/ha</small></div><div><span>Resiembra pendiente</span><b>${num(C.fa)}</b><small>colinos</small></div></div>${ley(C)}</div></section>
    <div class="i131-l">${R.map(card).join('')}</div>
    <p class="c130-n">El recorrido va surco por surco y planta por planta, con el código de cada una. Al terminarlo, cada planta queda con su estado y su historial, y el mapa se actualiza. Las plantas que no se marquen conservan su estado anterior.</p>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal();mapaCapa131()">Ver en el mapa</button><button class="btn primary" onclick="closeModal()">Listo</button></div></div>`, true);
}
const fm131 = n => num(redondear(n, 2));
function mapaCapa131() { try { ir('mapa'); } catch (e) {} mapaCapa('plantas'); }
function inventarioLote131(loteId, tipo) { nuevoRecorrido55(loteId); setTimeout(() => { const t = document.getElementById('r55-t'); if (t) t.value = tipo; const m = document.getElementById('r55-m'); if (m) { m.value = 'estado'; try { modo55(); } catch (e) {} } }, 0); }

/* ---- Mapa: capa "Plantas" y plantas reales en la vista de la finca ---- */
if (!CAPAS.some(c => c[0] === 'plantas')) CAPAS.splice(1, 0, ['plantas', 'Plantas']);
const _defCapa131 = defCapa; defCapa = function (capa) { if (capa === 'plantas') return null; return _defCapa131.apply(this, arguments); };
function colorEst131(pal, e) { const k = (EST131[e] || EST131['']).k; return { ok: pal.good || pal.planta, pr: pal.warn, fa: pal.danger, re: pal.info, zo: pal.s3 || pal.suave, sr: pal.suave }[k]; }
function plantasFinca131(ctx, l, g, V, pal, opts) {
  if (!g || !g.plantas) return; if (g.ds * V.k < 1.6) return; const r = Math.max(0.75, Math.min(g.ds, g.dp) * V.k * 0.3); const capa = opts && opts.capa; const ix = capa === 'plantas' ? idx131(l.id) : null; const fm = new Set(); if (!ix) marcasPlanta.forEach(m => { if (m.loteId === l.id && m.estado === 'Faltante') fm.add(m.codigo); });
  ctx.save(); for (const p of g.plantas) { const s = V.aPantalla(p.x, p.y); const st = ix ? ix.get(p.cod) : null; const e = st ? st.e : (fm.has(p.cod) ? 'A' : null);
    if (e === 'A' || e === 'M') { ctx.globalAlpha = 0.9; ctx.strokeStyle = pal.danger; ctx.lineWidth = 1; const q = Math.max(1.2, r); ctx.beginPath(); ctx.moveTo(s[0] - q, s[1] - q); ctx.lineTo(s[0] + q, s[1] + q); ctx.moveTo(s[0] + q, s[1] - q); ctx.lineTo(s[0] - q, s[1] + q); ctx.stroke(); continue; }
    ctx.globalAlpha = ix ? (st ? 0.95 : 0.35) : 0.7; ctx.fillStyle = ix ? colorEst131(pal, st ? st.e : '') : pal.planta; if (r < 1.1) ctx.fillRect(s[0] - r, s[1] - r, r * 2, r * 2); else { ctx.beginPath(); ctx.arc(s[0], s[1], r, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
const _dibujarLote131 = dibujarLote;
dibujarLote = function (ctx, W, H, l, g, pal, vista, opts) {
  opts = opts || {}; if (opts.capa !== 'plantas') return _dibujarLote131.apply(this, arguments);
  const R = _dibujarLote131.call(this, ctx, W, H, l, g, pal, vista, Object.assign({}, opts, { capa: 'estructura' })); if (!R || !g || !g.plantas) return R;
  const ix = idx131(l.id); const k = R.k; const r = Math.max(1, Math.min(g.ds, g.dp) * k * 0.3);
  ctx.save(); trazarPoligono(ctx, g.poly, { aPantalla: R.aPantalla }); ctx.clip();
  for (const p of g.plantas) { const s = R.aPantalla(p.x, p.y); if (s[0] < -10 || s[1] < -10 || s[0] > W + 10 || s[1] > H + 10) continue; const st = ix.get(p.cod); const e = st ? st.e : '';
    if (e === 'A' || e === 'M') { ctx.globalAlpha = 1; ctx.fillStyle = pal.lote; ctx.beginPath(); ctx.arc(s[0], s[1], r + 0.6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = pal.danger; ctx.lineWidth = 1.4; const q = Math.max(r, 2.2); ctx.beginPath(); ctx.moveTo(s[0] - q, s[1] - q); ctx.lineTo(s[0] + q, s[1] + q); ctx.moveTo(s[0] + q, s[1] - q); ctx.lineTo(s[0] - q, s[1] + q); ctx.stroke(); continue; }
    ctx.globalAlpha = st ? 1 : 0.4; ctx.fillStyle = colorEst131(pal, e); ctx.beginPath(); ctx.arc(s[0], s[1], st ? r : r * 0.8, 0, Math.PI * 2); ctx.fill();
    if (e === 'R' && r >= 2) { ctx.globalAlpha = 1; ctx.strokeStyle = pal.info; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s[0], s[1], r + 2.2, 0, Math.PI * 2); ctx.stroke(); } }
  ctx.restore();
  [[opts.hover, 1.5, 0.6], [opts.sel, 2.5, 1]].forEach(([cod, lw, a]) => { const p = cod && g.idx.get(cod); if (!p) return; const s = R.aPantalla(p.x, p.y); ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = lw; ctx.strokeStyle = pal.texto; ctx.beginPath(); ctx.arc(s[0], s[1], Math.max(7, r * 2.6), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
  return R;
};
function leyendaPlantas131() { return `<div class="i131-ley m">${[['ok', 'Sana'], ['pr', 'Con problema'], ['fa', 'Ausente o muerta'], ['re', 'Resembrada'], ['zo', 'Zoca'], ['sr', 'Sin revisar']].map(([k, t]) => `<span><u class="${k}"></u>${t}</span>`).join('')}<button class="link" onclick="abrirInventario131()">Inventario</button></div>`; }
const _renderMapa131 = renderMapa;
renderMapa = function () { const r = _renderMapa131.apply(this, arguments); try { const c = document.getElementById('mp-capas'); const old = document.getElementById('i131-ley'); if (mapaSt.capa === 'plantas') { if (c && !old) c.insertAdjacentHTML('afterend', `<div id="i131-ley">${leyendaPlantas131()}</div>`); } else if (old) old.remove(); } catch (e) {} return r; };

/* ---- Muestreo siempre aleatorio ---- */
TIPOS123['Suelo'].patron = 'aleatorio';
const _sortear131 = sortear123; sortear123 = function (l, o) { return _sortear131.call(this, l, Object.assign({}, o, { patron: 'aleatorio' })); };
function muestra55(r, i, x) {   // nuevos recorridos de medición: plantas sorteadas al azar con la semilla del recorrido
  if (r.azar131) { if ((r.cada || 1) <= 1) return true; const s = x ? x.s : 0; let h = (r.azar131 ^ Math.imul(s + 1, 0x9E3779B1) ^ Math.imul(i + 1, 0x85EBCA6B)) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x7FEB352D) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x846CA68B) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296 < 1 / r.cada; }
  return (r.cada || 1) <= 1 || i % r.cada === 0;
}
const _crearRec131 = crearRecorrido55; crearRecorrido55 = function () { const n0r = recorridos.length; _crearRec131.apply(this, arguments); const r = recorridos[recorridos.length - 1]; if (recorridos.length > n0r && r && r.modo === 'medicion') { r.azar131 = ((Math.random() * 4294967295) >>> 0) || 1; guardarEstado(); try { abrirRecorrido55(r.id); } catch (e) {} } };
const _modo131 = modo55; modo55 = function () { _modo131.apply(this, arguments); const h = document.getElementById('r55-mh'); const m = (document.getElementById('r55-m') || {}).value || ''; if (h && m.startsWith('med:')) h.textContent += ' Las plantas a medir se sortean al azar; en promedio, una de cada N.'; };
const _abrirRegMu131 = abrirRegistroMuestreo;
abrirRegistroMuestreo = function (codigo) { const l = loteMapa(); const p = planActivo(); const ok = p && l && p.loteId === l.id && (!codigo || (p.codigos || []).includes(codigo)); if (ok) return _abrirRegMu131.apply(this, arguments);
  toast(codigo ? 'Esta planta no salió en el sorteo. Los muestreos se hacen sobre plantas sorteadas al azar.' : 'Primero se sortean las plantas del muestreo, al azar.', 'info'); try { abrirSorteo123(l ? l.id : '', TIPOS_MUESTREO[mapaSt.capa] ? Object.keys(TIPOS123).find(k => TIPOS123[k].app === mapaSt.capa) : undefined); } catch (e) {} };

/* ---- Maqueta 3D: las plantas ausentes o muertas no se dibujan, y la capa Plantas colorea cada árbol con su estado ---- */
function firma131() { const rs = (typeof recorridos !== 'undefined' ? recorridos : []).filter(r => r.estado === 'cerrado'); return rs.length + '|' + rs.reduce((m, r) => String(r.cerrado || '') > m ? String(r.cerrado || '') : m, '') + '|' + marcasPlanta.length; }
const COL3D131 = { ok: '#4FAE6A', pr: '#E3A13B', fa: '#D9553F', re: '#5AA7D6', zo: '#C29A5E', sr: '#5E6B60' };
(function () { const _k = nb113Claves; nb113Claves = function (f) { const k = _k.apply(this, arguments); try { k.geo = String(hashTxt(k.geo + '|p131' + firma131())); } catch (e) {} return k; }; })();
(function () { const _p = nb113Plantas; nb113Plantas = function (dist) { const out = _p.apply(this, arguments); try { const ix = new Map(); return out.filter(p => { if (!ix.has(p.lid)) ix.set(p.lid, idx131(p.lid)); const st = ix.get(p.lid).get(p.cod); return !(st && (st.e === 'A' || st.e === 'M')); }); } catch (e) { return out; } }; })();
(function () { const _c = nb113ColorPlantas; nb113ColorPlantas = function () { if (mapaSt.capa !== 'plantas') return _c.apply(this, arguments);
  const gl = NB113.gl, D = NB113.datos; if (!gl || !D || !D.plantas) return; const k = ['p131', mapaSt.modo, mapaSt.loteId, mapaSt.sel, firma131()].join('|'); if (k === NB113.claveCol) return; NB113.claveCol = k;
  const ix = new Map(); D.dist.lotes.forEach(l => ix.set(l.id, idx131(l.id)));
  gl.colorPlantas(p => { if (p.cod === mapaSt.sel) return '#E0442A'; const st = (ix.get(p.lid) || new Map()).get(p.cod); return COL3D131[st ? (EST131[st.e] || EST131['']).k : 'sr']; });
  gl.selPlanta(mapaSt.sel || null); }; })();
