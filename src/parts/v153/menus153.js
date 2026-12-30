/* ================= v153 · Menús de la barra de abajo al nivel de Hoy (Mirador) =================
   Pedido de Omar (30 dic): mejorar los menús. Cada menú abre con su propio panel de instrumentos (Hoy con el estado del
   día, Cosecha con la temporada y el equipo, Finca con la vista aérea, Negocio con el precio de la carga y su curva) y cada
   destino es un instrumento con su cifra y una gráfica pequeña hecha con los datos de la finca. Sin datos, no se dibuja
   nada inventado: el instrumento dice que está vacío. Los botones y lo que abren son los mismos. */
const M153 = { k: '' };
function svgBarras153(v, cls) { if (!v || !v.length) return ''; const W = 120, H = 30, mx = Math.max(...v), n = v.length, bw = W / n; if (!(mx > 0)) return `<svg class="u153-mv vacio" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${H - 1}" y2="${H - 1}"/></svg>`;
  return `<svg class="u153-mv ${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${v.map((y, i) => { const h = Math.max(1.5, y / mx * (H - 2)); return `<rect x="${(i * bw + bw * .18).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"/>`; }).join('')}</svg>`; }
function svgCurva153(v, W, H) { W = W || 120; H = H || 30; if (!v || v.length < 3) return ''; const mn = Math.min(...v), mx = Math.max(...v); const X = i => i * W / (v.length - 1), Y = y => H - 2 - (y - mn) / Math.max(1, mx - mn) * (H - 6);
  const l = v.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join(' '); return `<svg class="u153-mv curva" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${l} L${W} ${H} L0 ${H} Z"/><path class="l" d="${l}"/></svg>`; }
function barraPct153(p, tono) { p = Math.max(0, Math.min(100, n0(p))); return `<i class="u153-pb ${tono || ''}"><i style="width:${p.toFixed(0)}%"></i></i>`; }
function meses153(fn) { const A = anio149(); const v = Array(12).fill(0); fn(A, v); return v; }
function celdas153(grande) { let C = { principal: [9, 10, 11, 12], mitaca: [4, 5] }; try { const c = (climaConfig || {}).cosecha; if (c) C = Object.assign({}, C, c); } catch (e) {} const mes = +String(hoyLocal()).slice(5, 7);
  return `<span class="u153-cal${grande ? ' g' : ''}">${P149.MES.map((m, i) => { const k = i + 1; const t = C.principal.includes(k) ? 'pr' : C.mitaca.includes(k) ? 'mi' : ''; return `<span class="${t} ${k === mes ? 'hoy' : ''}"><i></i>${grande ? `<em>${m}</em>` : ''}</span>`; }).join('')}</span>`; }
function iniciales153(n) { return String(n || '?').trim().split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase(); }
function ph153(x) { const v = n0(x); return v < 5 ? 'mal' : v < 5.5 ? 'med' : 'ok'; }
function viz153(v) { const A = anio149(); const ano = x => String(x.fecha || '').startsWith(A); try {
  switch (v) {
    case 'panel': { const D = kgDia117(14).map(x => x[1]); return D.some(x => x > 0) ? svgBarras153(D, 'oro') : celdas153(); }
    case 'personal': { const T = (empleados || []).map(e => [e, 1]).concat((trabajadores || []).map(t => [t, 0])); if (!T.length) return ''; return `<span class="u153-eq">${T.slice(0, 6).map(([p, f]) => `<i class="${f ? 'f' : ''}">${esc(iniciales153(p.nombre))}</i>`).join('')}${T.length > 6 ? `<i class="mas">+${T.length - 6}</i>` : ''}</span>`; }
    case 'vivo': { const f = finca145(); const P = f ? plantas145(f) : null; return P && P.diseno ? barraPct153(P.vivas / P.diseno * 100) : ''; }
    case 'mapa': case 'gestion': { const L = haLotes150(); const t = L.reduce((s, x) => s + x[1], 0); if (!t) return ''; return `<i class="u153-split">${L.map((x, i) => `<i style="flex:${x[1].toFixed(3)}" class="c${i % 3}"></i>`).join('')}</i>`; }
    case 'lote': { const L = haLotes150(); return L.length ? `<span class="u153-chips">${L.slice(0, 4).map(x => `<i>${esc(corto152(x[0]))}</i>`).join('')}</span>` : ''; }
    case 'campo': { const f = finca145(); const S = f ? saludFinca145(f) : null; return S ? barraPct153(S.s, S.s >= 80 ? '' : S.s >= 60 ? 'med' : 'mal') : `<span class="u153-led med"></span>`; }
    case 'agronomia': return svgBarras153(meses153((A, m) => (planesAgro || []).filter(p => +p.anio === +A).forEach(p => { const i = +p.mes - 1; if (i >= 0 && i < 12) m[i]++; })), 'menta');
    case 'suelo': { const u = {}; (suelos || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).forEach(s => { u[s.loteId] = s; }); const L = Object.values(u); if (!L.length) return '';
      return `<span class="u153-chips">${L.slice(0, 3).map(s => { const l = (lotes || []).find(x => x.id === s.loteId); return `<i class="${ph153(s.pH)}">${esc(corto152(l))} ${num(n0(s.pH))}</i>`; }).join('')}</span>`; }
    case 'disenos': { const v = (disenos || []).map(d => n0(d.plantasSitio || 1) * 10000 / Math.max(.1, n0(d.distSurcos) * n0(d.distPlantas))).filter(x => isFinite(x) && x > 0); return v.length ? svgBarras153(v, 'menta') : ''; }
    case 'poscosecha': return svgBarras153(meses153((A, m) => (beneficios || []).filter(ano).forEach(b => { m[+String(b.fecha).slice(5, 7) - 1]++; })), 'oro');
    case 'inventario': { const Ac = activos || []; if (!Ac.length) return ''; const hoy = new Date(hoyLocal()); let c = 0, l = 0; Ac.forEach(a => { const co = n0(a.costo), r = n0(a.valorResidual), vu = Math.max(1, n0(a.vidaUtil) || 10); const an = Math.max(0, (hoy - new Date(a.fecha || hoy)) / (365.25 * 864e5)); c += co; l += Math.max(r, co - (co - r) * Math.min(1, an / vu)); }); return c ? barraPct153(l / c * 100) : ''; }
    case 'planeacion': { const O = ordenes || []; const est = ['Programada', 'Emitida', 'En ejecución', 'Cerrada']; return `<span class="u153-flujo">${est.map(e => { const n = O.filter(o => o.estado === e).length; return `<i class="${n ? 'on' : ''}">${n}</i>`; }).join('<b></b>')}</span>`; }
    case 'operacion': return svgBarras153(meses153((A, m) => (labores || []).filter(ano).forEach(l => { m[+String(l.fecha).slice(5, 7) - 1] += n0(l.costo); })), 'oro');
    case 'comercial': return svgBarras153(meses153((A, m) => (ventas || []).filter(ano).forEach(x => { m[+String(x.fecha).slice(5, 7) - 1] += n0(x.kg) * n0(x.precio); })), 'menta');
    case 'finanzas': { const Pr = ((typeof presupuestos !== 'undefined' && presupuestos) || {})[A]; if (!Pr) return ''; const ti = ['ventas', 'otrosIng'].reduce((s, k) => s + (Pr[k] || []).reduce((a, b) => a + n0(b), 0), 0); const te = Object.keys(Pr).filter(k => !['ventas', 'otrosIng'].includes(k) && Array.isArray(Pr[k])).reduce((s, k) => s + Pr[k].reduce((a, b) => a + n0(b), 0), 0); if (!ti) return '';
      return `<i class="u153-split"><i class="c1" style="flex:${Math.max(1, te)}"></i><i class="c0" style="flex:${Math.max(0, ti - te)}"></i></i>`; }
    case 'analisis': { let S = { P: [] }; try { S = serieFNC114(); } catch (e) {} return svgCurva153(S.P.slice(-30).map(p => p[1])); }
    case 'hoy': { const n = (typeof acc117 !== 'undefined' && acc117.length) || 0; return `<span class="u153-led ${n ? 'med' : ''}"></span>`; }
    default: return ''; } } catch (e) { return ''; } }
function figExtra153(v) { try { switch (v) {
  case 'hoy': { const n = (typeof acc117 !== 'undefined' && acc117.length) || 0; return n ? [String(n), n === 1 ? 'asunto pendiente' : 'asuntos pendientes'] : ['Al día', 'sin pendientes']; }
  case 'tablero': { const n = (lotes || []).length; return [String(n), n === 1 ? 'lote en el tablero' : 'lotes en el tablero']; }
  case 'analisis': { const M = mercado67() || {}; return M.v ? ['$' + num(Math.round(M.v / 1e3)) + ' mil', 'carga FNC'] : null; }
  case 'campo': return null;
  default: return null; } } catch (e) { return null; } }
function heroMenu153(k) { const hoyF = hoyLocal(); const d = new Date(hoyF + 'T12:00:00'); const fecha = d.getDate() + ' ' + M152.MES[d.getMonth()] + ' ' + d.getFullYear(); let C = {}, M = {}; try { C = cifrasHoy46() || {}; } catch (e) {} try { M = mercado67() || {}; } catch (e) {}
  const H = (M.historial || []).map(h => n0(h.v)).filter(x => x > 0); const dP = H.length > 1 ? H[H.length - 1] - H[H.length - 2] : 0; const A = anio149();
  const mini = (k1, v1, s1) => `<div><small>${k1}</small><b>${v1}</b>${s1 ? `<span>${s1}</span>` : ''}</div>`;
  if (k === 'hoy') { const D = kgDia117(14); const kHoy = D.length && D[D.length - 1][0] === hoyF ? D[D.length - 1][1] : 0; const n = (typeof acc117 !== 'undefined' && acc117.length) || 0;
    return `<section class="u153-hero" onclick="cerrar117();ir('hoy')"><header><span class="u153-led ${n ? 'med' : ''}"></span><small>${esc(fecha)}</small></header><div class="u153-tt">${esc(saludo())}</div><p>${n ? n + (n === 1 ? ' asunto necesita' : ' asuntos necesitan') + ' su atención' : 'Todo al día en la finca'}</p>
      <div class="u153-hk">${mini('Cereza hoy', num(Math.round(kHoy)) + '<i>kg</i>', '')}${mini('Por pagar', n0(C.rec) ? '$' + num(Math.round(n0(C.rec))) : '$0', '')}${mini('Carga FNC', M.v ? '$' + num(Math.round(M.v / 1e3)) + '<i>mil</i>' : '—', '')}</div></section>`; }
  if (k === 'cos') { const kg = (registros || []).filter(r => String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n0(r.kg), 0); const n = (trabajadores || []).length + (empleados || []).length;
    return `<section class="u153-hero" onclick="cerrar117();ir('panel')"><header><small>${esc(temporada152())} · ${A}</small></header><div class="u153-big"><b>${num(Math.round(kg))}</b><i>kg de cereza en ${A}</i></div>${celdas153(true)}
      <div class="u153-hk">${mini('Equipo', String(n), n === 1 ? 'persona' : 'personas')}${mini('Por pagar', n0(C.rec) ? '$' + num(Math.round(n0(C.rec))) : '$0', n0(C.nRec) ? C.nRec + ' por liquidar' : 'al día')}${mini('Esta semana', num(Math.round(n0(C.kSem))) + '<i>kg</i>', '')}</div></section>`; }
  if (k === 'neg') { if (!M.v) return ''; let S = { P: [] }; try { S = serieFNC114(); } catch (e) {} const P = S.P.slice(-60); const v = P.map(p => p[1]); const mn = v.length ? Math.min(...v) : 0, mx = v.length ? Math.max(...v) : 0;
    return `<section class="u153-hero neg" onclick="cerrar117();ir('hoy');setTimeout(()=>{const m=document.getElementById('m67');m&&m.scrollIntoView({behavior:'smooth'})},120)"><header><small>Precio FNC · carga</small>${dP ? `<em class="${dP >= 0 ? 'up' : 'dn'}">${dP >= 0 ? '▲' : '▼'} $${num(Math.round(Math.abs(dP)))}</em>` : ''}</header>
      <div class="u153-big"><b>$${num(Math.round(M.v))}</b><i>${M.fecha ? 'precio del ' + esc(fechaCorta(String(M.fecha).slice(0, 10))) : ''}</i></div>${v.length > 2 ? `<div class="u153-cv">${svgCurva153(v, 320, 64)}<span class="mx">$${num(Math.round(mx / 1e3))} mil</span><span class="mn">$${num(Math.round(mn / 1e3))} mil</span></div>` : ''}
      <div class="u153-hk">${mini('Kilo de pergamino', '$' + num(Math.round(M.v / 125)), 'carga entre 125 kg')}${mini('Registros', String(P.length), 'precios guardados')}${mini('Rango', v.length ? '$' + num(Math.round((mx - mn) / 1e3)) + '<i>mil</i>' : '—', 'del más bajo al más alto')}</div></section>`; }
  return ''; }
function menus153(k) { const s = document.querySelector('#u117-ind .u117-sheet'); if (!s || s.classList.contains('u153')) return; s.classList.add('u153', 'u153-' + k);
  const rows = [...s.querySelectorAll('.u117-row')]; const h2 = s.querySelector(':scope > header h2'); if (h2) h2.insertAdjacentHTML('beforebegin', `<small class="u153-ey">Menú · ${rows.length} ${rows.length === 1 ? 'destino' : 'destinos'}</small>`);
  const hd = s.querySelector(':scope > header'); const pr = s.querySelector(':scope > .u117-precio'); const h = heroMenu153(k);
  if (h) { if (pr) pr.outerHTML = h; else if (hd) hd.insertAdjacentHTML('afterend', h); }
  rows.forEach(b => { const m = String(b.getAttribute('onclick') || '').match(/ir\('([a-z0-9]+)'\)/); if (!m) return; const v = m[1]; b.dataset.v153 = v; const rt = b.querySelector('.u117-rt'); if (!rt) return;
    if (!rt.querySelector('.u151-f')) { const F = figExtra153(v); rt.insertAdjacentHTML('beforeend', F ? `<span class="u151-f"><em>${esc(F[0])}</em><i>${esc(F[1])}</i></span>` : `<span class="u151-f vac"><i>Abrir</i></span>`); if (!F) b.classList.add('u153-sinfig'); }
    const z = viz153(v); if (z) rt.insertAdjacentHTML('beforeend', `<span class="u153-z">${z}</span>`); });
  s.querySelectorAll('.u117-list').forEach(l => { const n = l.children.length; l.dataset.n153 = n; if (n % 2 === 1) l.firstElementChild && l.firstElementChild.classList.add('u153-ancho'); const sec = l.closest('section'); const h3 = sec && sec.querySelector(':scope > h3'); if (h3 && !h3.querySelector('i')) h3.insertAdjacentHTML('beforeend', `<i>${n}</i>`); }); }
(function () { try { const _i = indice117; indice117 = function (k) { M153.k = k; const r = _i.apply(this, arguments); try { menus153(k); } catch (e) { try { dlog('✗ menús 153: ' + e.message, 'err'); } catch (x) {} } return r; }; } catch (e) {} })();
