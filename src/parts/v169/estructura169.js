/* ================= v169 · Origen · estructura =================
   Cada pantalla se arma de nuevo con un protagonista: una cifra grande con su gráfica, o la finca y sus lotes como
   objeto de una ficha técnica. Debajo, selectores del contenido real (recolectores, lotes, ventas) y listas limpias.
   Lo demás de cada sección sigue abajo, completo, en «Todo el detalle». No cambia ningún dato ni cálculo. */
const E169 = { MES: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] };
const n169 = v => (typeof n0 === 'function' ? n0(v) : (+v || 0));
const e169 = v => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
const num169 = (v, d) => { const x = n169(v); const k = Math.pow(10, d || 0); const r = Math.round(x * k) / k; try { return num(r); } catch (e) { return String(r); } };
const plata169 = v => { const a = Math.abs(n169(v)), s = n169(v) < 0 ? '−' : ''; return a >= 1e6 ? s + '$' + num169(a / 1e6, a >= 1e8 ? 0 : 1) + ' M' : s + '$' + num169(a); };
const platax169 = v => (n169(v) < 0 ? '−$' : '$') + num169(Math.abs(n169(v)));
const hoy169 = () => (typeof hoyLocal === 'function' ? hoyLocal() : new Date().toISOString().slice(0, 10));
const dias169 = (d, n) => { try { return sumarDias(d, n); } catch (e) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); } };
const fcorta169 = d => { try { return +String(d).slice(8, 10) + ' ' + E169.MES[+String(d).slice(5, 7) - 1]; } catch (e) { return d; } };
const ini169 = t => String(t || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
const ic169 = k => ({
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', mas: '<path d="M12 5v14M5 12h14"/>', peso: '<path d="M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0"/>',
  labor: '<path d="M4 20l7-7M14 4l6 6-5 5-6-6zM9 9l6 6"/>', orden: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>', pago: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  venta: '<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>', caja: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>', hoja: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7"/>',
  gota: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', plano: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'
}[k] || '');
const svg169 = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic169(k)}</svg>`;


/* Lo que se debe: la misma cuenta que la hoja Pagar (todo lo pendiente hasta hoy, neto de anticipos y comida), para que las cifras coincidan en toda la app */
const Q169 = { t: 0, v: null };
function porPagar169() { if (Q169.v && Date.now() - Q169.t < 1500) return Q169.v; let v = null;
  try { const sv = typeof PG164 !== 'undefined' ? PG164 : undefined; PG164 = { corte: 'pendiente', ref: null, hasta: hoy169(), quitados: {}, puestos: {}, cuotas: {}, solo: null, hechos: [] };
    try { const L = listaPG164(defPendiente164(hoy169())).filter(x => netoPG164(x) > 0); v = { tot: L.reduce((a, x) => a + netoPG164(x), 0), n: L.length }; } finally { PG164 = sv; } } catch (e) { v = null; }
  if (!v) { let C = {}; try { C = cifrasHoy46() || {}; } catch (e) {} v = { tot: n169(C.rec), n: n169(C.nRec) }; }
  Q169.t = Date.now(); Q169.v = v; return v; }
function cifras169() { let C = {}; try { C = Object.assign({}, cifrasHoy46() || {}); } catch (e) {} const q = porPagar169(); C.rec = q.tot; C.nRec = q.n; return C; }

/* ---------- piezas ---------- */
function barras169(vals, et, marca) {
  if (!vals || !vals.length) return ''; const W = 600, H = 96, n = vals.length, mx = Math.max(1, ...vals); const bw = W / n;
  const b = vals.map((v, i) => { const h = v ? Math.max(3, (H - 4) * v / mx) : 2; return `<rect x="${(i * bw + bw * .16).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw * .68).toFixed(1)}" height="${h.toFixed(1)}" rx="3" class="${i === (marca == null ? n - 1 : marca) ? 'on' : v ? '' : 'cero'}"/>`; }).join('');
  return `<div class="or2-graf"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${b}</svg>${et ? `<div class="or2-eje">${et.map(x => `<span>${e169(x)}</span>`).join('')}</div>` : ''}</div>`;
}
function linea169(vals, et) {
  if (!vals || vals.length < 3) return ''; const W = 600, H = 96, mn = Math.min(...vals), mx = Math.max(...vals); const X = i => i * W / (vals.length - 1), Y = y => H - 6 - (y - mn) / Math.max(1e-9, mx - mn) * (H - 14);
  const d = vals.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join(' ');
  return `<div class="or2-graf"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${d} L${W} ${H} L0 ${H} Z"/><path class="l" d="${d}"/><circle class="p" cx="${X(vals.length - 1).toFixed(1)}" cy="${Y(vals[vals.length - 1]).toFixed(1)}" r="4"/></svg>${et ? `<div class="or2-eje">${et.map(x => `<span>${e169(x)}</span>`).join('')}</div>` : ''}</div>`;
}
function delta169(a, b, txt) { if (!b) return ''; const p = (a - b) / b * 100; if (!isFinite(p) || Math.abs(p) < 0.5) return ''; const up = p >= 0; return `<span class="or2-delta ${up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${num169(Math.abs(p))} % ${e169(txt || '')}</span>`; }
function cab169(o) {
  const met = (o.met || []).filter(Boolean).map(([v, l, tono]) => `<div class="${tono || ''}"><small>${e169(l)}</small><b>${v}</b></div>`).join('');
  return `<section class="p149 or2 ${o.cls || ''}" data-p149="1">
    ${o.linea ? `<p class="or2-linea">${o.linea}</p>` : ''}
    <div class="or2-cifra"><b>${o.cifra}</b>${o.unidad ? `<span>${o.unidad}</span>` : ''}</div>
    ${o.delta || ''}
    ${o.graf || ''}
    ${met ? `<div class="or2-met">${met}</div>` : ''}
    ${o.sel ? `<div class="or2-sel" role="list">${o.sel}</div>` : ''}
    ${o.lista ? `<div class="or2-lista">${o.lista}</div>` : ''}
    ${o.vacio ? `<p class="or2-vacio">${o.vacio}</p>` : ''}
    ${o.accion ? `<button type="button" class="or2-accion" onclick="${o.accion[1]}">${o.accion[2] ? svg169(o.accion[2]) : ''}<span>${e169(o.accion[0])}</span>${svg169('flecha')}</button>` : ''}
  </section>`;
}
function fila169(t, s, v, pill, fn) {
  return `<button type="button" class="or2-fila" ${fn ? `onclick="${fn}"` : 'tabindex="-1"'}><span class="t"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${v != null ? `<span class="v">${v}</span>` : ''}${pill ? `<em class="or2-pill ${pill[1] || ''}">${e169(pill[0])}</em>` : ''}</button>`;
}
function chip169(a, t, s, fn, on) { return `<button type="button" class="or2-chip${on ? ' on' : ''}" role="listitem" ${fn ? `onclick="${fn}"` : ''}>${a ? `<i>${e169(a)}</i>` : ''}<span><b>${e169(t)}</b>${s ? `<small>${e169(s)}</small>` : ''}</span></button>`; }
function serieDias169(R, n) { const h = hoy169(); const m = {}; R.forEach(r => { m[r.fecha] = (m[r.fecha] || 0) + n169(r.kg); }); const v = [], et = []; for (let i = n - 1; i >= 0; i--) { const d = dias169(h, -i); v.push(m[d] || 0); } et.push(fcorta169(dias169(h, -(n - 1))), fcorta169(dias169(h, -Math.floor(n / 2))), 'hoy'); return { v, et }; }

/* ---------- Cosecha ---------- */
function cabCosecha169() {
  const A = String(hoy169()).slice(0, 4); const R = (registros || []).filter(r => String(r.fecha || '').startsWith(A));
  let C = {}; try { C = cifras169(); } catch (e) {}
  if (!R.length) return cab169({ cls: 'or2-cos', linea: 'Cosecha ' + A, cifra: '0', unidad: 'kg de cereza este año', vacio: 'Cuando registre el primer día de cosecha verá aquí los kilos de la semana, el rendimiento y lo que gana cada recolector.', accion: ['Registrar la cosecha de hoy', 'openWizard()', 'peso'] });
  const kSem = n169(C.kSem), kSemA = n169(C.kSemA); const S = serieDias169(registros || [], 14);
  const kg = R.reduce((s, r) => s + n169(r.kg), 0), h = R.reduce((s, r) => s + n169(r.horas), 0); const ult = R.map(r => r.fecha).sort().pop();
  const tipo = (R.find(r => r.fecha === ult) || {}).tipo || ''; const pasada = (R.find(r => r.fecha === ult) || {}).pasada;
  const lu = dias169(hoy169(), -6); const por = {}; R.filter(r => r.fecha >= lu).forEach(r => { const k = r.trabajadorId || r.recolector; por[k] = por[k] || { kg: 0, nom: r.recolector || '' }; por[k].kg += n169(r.kg); });
  try { (trabajadores || []).forEach(t => { if (por[t.id]) por[t.id].nom = t.nombre; }); } catch (e) {}
  const gente = Object.entries(por).sort((a, b) => b[1].kg - a[1].kg);
  const sel = gente.map(([id, p], i) => chip169(ini169(p.nom), p.nom.split(' ')[0], num169(p.kg) + ' kg', `ir('personal')`, i === 0)).join('');
  return cab169({ cls: 'or2-cos', linea: [tipo ? 'Cosecha ' + tipo.toLowerCase() : 'Cosecha', pasada ? 'pase ' + pasada : '', 'última pesada ' + fcorta169(ult)].filter(Boolean).join(' · '),
    cifra: num169(kSem || S.v.slice(-7).reduce((a, b) => a + b, 0)), unidad: 'kg de cereza esta semana', delta: delta169(kSem, kSemA, 'frente a la semana pasada'),
    graf: barras169(S.v, S.et), met: [[num169(h ? kg / h : 0, 1) + ' <small>kg/h</small>', 'Kg por hora en el año'], [n169(C.rec) ? platax169(C.rec) : '$0', n169(C.nRec) ? 'Por pagar a ' + C.nRec + (C.nRec === 1 ? ' persona' : ' personas') : 'Por pagar', n169(C.rec) ? 'warn' : ''], [num169(kg) + ' <small>kg</small>', 'Cereza en ' + A]],
    sel, accion: n169(C.rec) ? ['Pagar ' + platax169(C.rec), 'abrirPagar164()', 'pago'] : ['Registrar la cosecha de hoy', 'openWizard()', 'peso'] });
}
/* ---------- Personal ---------- */
function cabPersonal169() {
  const T = trabajadores || [], Em = empleados || []; let C = {}; try { C = cifras169(); } catch (e) {}
  const lu = dias169(hoy169(), -6); const kgT = id => (registros || []).filter(r => r.trabajadorId === id && r.fecha >= lu).reduce((s, r) => s + n169(r.kg), 0);
  const lista = T.slice().sort((a, b) => kgT(b.id) - kgT(a.id)).slice(0, 8).map(t => fila169(`<i class="or2-av">${e169(ini169(t.nombre))}</i>${e169(t.nombre)}`, e169([t.codigo, 'recolector'].filter(Boolean).join(' · ')), kgT(t.id) ? num169(kgT(t.id)) + ' kg' : '—', null, null)).join('')
    + Em.slice(0, 4).map(e => fila169(`<i class="or2-av fijo">${e169(ini169(e.nombre))}</i>${e169(e.nombre)}`, e169(e.cargo || 'empleado fijo'), e.salario ? plata169(e.salario) : '', ['Fijo', ''], null)).join('');
  return cab169({ cls: 'or2-per', linea: 'Equipo de la finca', cifra: String(T.length + Em.length), unidad: (T.length + Em.length) === 1 ? 'persona trabajando' : 'personas en la finca',
    met: [[String(T.length), 'Recolectores'], [String(Em.length), 'Empleados fijos'], [n169(C.rec) ? platax169(C.rec) : '$0', 'Por pagar', n169(C.rec) ? 'warn' : '']], lista,
    accion: n169(C.rec) ? ['Pagar ' + platax169(C.rec), 'abrirPagar164()', 'pago'] : null });
}
/* ---------- Labores y órdenes ---------- */
function cabLabores169() {
  const O = (ordenes || []).filter(o => o.estado !== 'Cerrada'); const A = String(hoy169()).slice(0, 4); const L = (labores || []).filter(l => String(l.fecha || '').startsWith(A));
  const gasto = L.reduce((s, l) => s + n169(l.costo || l.valor), 0); const porMes = Array(12).fill(0); L.forEach(l => { porMes[+String(l.fecha).slice(5, 7) - 1] += n169(l.costo || l.valor); });
  const hoy = hoy169(); const est = o => o.fechaProgramada < hoy ? ['Atrasada', 'mal'] : o.fechaProgramada === hoy ? ['Hoy', 'warn'] : [o.estado || 'Programada', ''];
  const lista = O.slice().sort((a, b) => String(a.fechaProgramada).localeCompare(String(b.fechaProgramada))).slice(0, 5).map(o => fila169(e169(o.tipo || 'Orden'), e169([o.numero, (typeof codLote119 === 'function' && o.loteId ? codLote119(o.loteId) : ''), o.fechaProgramada ? fcorta169(o.fechaProgramada) : ''].filter(Boolean).join(' · ')), o.presupuesto && o.presupuesto.total ? plata169(o.presupuesto.total) : '', est(o), `try{verOT('${e169(o.id)}')}catch(e){ir('planeacion')}`)).join('');
  return cab169({ cls: 'or2-lab', linea: 'Labores y órdenes ' + A, cifra: String(O.length), unidad: O.length === 1 ? 'orden abierta' : 'órdenes abiertas',
    graf: L.length ? barras169(porMes, ['ene', 'jun', 'dic'], +String(hoy).slice(5, 7) - 1) : '', met: [[plata169(gasto), 'Gasto en labores ' + A], [String(L.length), L.length === 1 ? 'Labor registrada' : 'Labores registradas']], lista,
    accion: ['Registrar una labor', 'abrirPlanilla166()', 'labor'] });
}
/* ---------- Ventas ---------- */
function cabVentas169() {
  const A = String(hoy169()).slice(0, 4); const V = (ventas || []).filter(v => String(v.fecha || '').startsWith(A)); let S = { P: [] }; try { S = serieFNC114(); } catch (e) {}
  let ref = null; try { const p = precioRefCarga(); ref = p && p.v ? p.v : null; } catch (e) {} const ult = S.P.slice(-60).map(p => n169(p[1])).filter(x => x > 0);
  const val = ref || (ult.length ? ult[ult.length - 1] : 0); const prev = ult.length > 1 ? ult[ult.length - 2] : 0;
  const tot = V.reduce((s, v) => s + n169(v.kg) * n169(v.precio), 0), kg = V.reduce((s, v) => s + n169(v.kg), 0);
  const lista = (ventas || []).slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 5).map(v => fila169(e169(v.comprador || 'Venta'), e169([v.tipo, num169(v.kg) + ' kg', fcorta169(v.fecha)].filter(Boolean).join(' · ')), plata169(n169(v.kg) * n169(v.precio)), v.cobrada === false || v.porCobrar ? ['Por cobrar', 'warn'] : null, `ir('comercial')`)).join('');
  return cab169({ cls: 'or2-ven', linea: 'Precio de referencia de la carga' + (S.P.length ? ' · ' + fcorta169(String(S.P[S.P.length - 1][0]).slice(0, 10)) : ''), cifra: val ? platax169(val) : '—', unidad: 'por carga de 125 kg',
    delta: prev ? delta169(val, prev, 'frente al dato anterior') : '', graf: linea169(ult, ult.length ? ['hace ' + ult.length + ' datos', '', 'hoy'] : null),
    met: [[plata169(tot), 'Vendido en ' + A], [num169(kg) + ' <small>kg</small>', 'Pergamino vendido'], [kg ? plata169(tot / kg * 125) : '—', 'Precio logrado por carga']], lista,
    accion: ['Registrar una venta', `try{nuevaVenta()}catch(e){try{abrirVenta()}catch(x){ir('comercial')}}`, 'venta'] });
}
/* ---------- Finanzas ---------- */
function cabFinanzas169() {
  const A = String(hoy169()).slice(0, 4); const en = x => String(x.fecha || '').startsWith(A); const mes = x => +String(x.fecha).slice(5, 7) - 1;
  const ing = Array(12).fill(0), eg = Array(12).fill(0);
  (ventas || []).filter(en).forEach(v => { ing[mes(v)] += n169(v.kg) * n169(v.precio); });
  (pagos || []).filter(en).forEach(p => { eg[mes(p)] += n169(p.valorNeto); }); (insumos || []).filter(en).forEach(x => { eg[mes(x)] += n169(x.costo || x.valor); }); (labores || []).filter(en).forEach(x => { if (!x.pagoId) eg[mes(x)] += n169(x.costo); });
  const ti = ing.reduce((a, b) => a + b, 0), te = eg.reduce((a, b) => a + b, 0); const res = ti - te; const m = +String(hoy169()).slice(5, 7) - 1;
  const mov = [].concat((ventas || []).filter(en).map(v => ({ f: v.fecha, t: 'Venta · ' + (v.comprador || v.tipo || ''), v: n169(v.kg) * n169(v.precio) })), (pagos || []).filter(en).map(p => ({ f: p.fecha, t: 'Pago · ' + (p.recolector || p.nombre || 'recolección'), v: -n169(p.valorNeto) })), (insumos || []).filter(en).map(x => ({ f: x.fecha, t: 'Insumo · ' + (x.insumo || x.tipo || ''), v: -n169(x.costo || x.valor) })))
    .sort((a, b) => String(b.f).localeCompare(String(a.f))).slice(0, 6);
  const lista = mov.map(x => fila169(e169(x.t), fcorta169(x.f), `<span class="${x.v < 0 ? 'neg' : 'pos'}">${x.v < 0 ? '−' : '+'}${plata169(Math.abs(x.v))}</span>`, null, null)).join('');
  return cab169({ cls: 'or2-fin', linea: 'Resultado de ' + A + ' con lo registrado · ' + E169.MES[m] + ' ' + A, cifra: (res < 0 ? '−' : '') + plata169(Math.abs(res)), unidad: res >= 0 ? 'a favor' : 'en contra',
    graf: (ti || te) ? barras169(ing.map((v, i) => v - eg[i] > 0 ? v - eg[i] : 0).map((v, i) => Math.abs(ing[i] - eg[i])), ['ene', 'jun', 'dic'], m) : '',
    met: [[plata169(ti), 'Ingresos'], [plata169(te), 'Gastos'], [ti ? num169(res / ti * 100) + ' %' : '—', 'Margen']], lista: lista || '',
    vacio: mov.length ? '' : 'Aún no hay movimientos en ' + A + '. Las ventas, los pagos y los insumos que registre se suman aquí solos.',
    accion: ['Registrar un movimiento', `try{nuevoMovimiento()}catch(e){try{abrirMovimiento()}catch(x){}}`, 'mas'] });
}
/* ---------- Bodega ---------- */
function cabBodega169() {
  const I = insumos || [], Ac = activos || []; const A = String(hoy169()).slice(0, 4); const gI = I.filter(x => String(x.fecha || '').startsWith(A)).reduce((s, x) => s + n169(x.costo || x.valor), 0);
  const lista = I.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 5).map(x => fila169(e169(x.insumo || x.tipo || 'Insumo'), e169([x.cantidad ? num169(x.cantidad, 1) + ' ' + (x.unidad || '') : '', x.fecha ? fcorta169(x.fecha) : ''].filter(Boolean).join(' · ')), plata169(x.costo || x.valor), null, null)).join('');
  return cab169({ cls: 'or2-bod', linea: 'Bodega y activos', cifra: plata169(gI), unidad: 'en insumos comprados en ' + A, met: [[String(I.length), 'Movimientos de insumos'], [String(Ac.length), Ac.length === 1 ? 'Activo' : 'Activos']], lista });
}
/* ---------- Procesamiento ---------- */
function cabProceso169() {
  let sin = 0; try { sin = (registros || []).filter(r => !r.bacheId && !r.beneficioId).reduce((s, r) => s + n169(r.kg), 0); } catch (e) {}
  const B = (beneficios || []); const A = String(hoy169()).slice(0, 4); const Ba = B.filter(b => String(b.fecha || '').startsWith(A));
  return cab169({ cls: 'or2-pro', linea: 'Beneficio · de la cereza al pergamino', cifra: num169(sin), unidad: 'kg de cereza esperando proceso', met: [[String(Ba.length), 'Baches en ' + A], [num169(Ba.reduce((s, b) => s + n169(b.kgPergamino || b.pergamino), 0)) + ' <small>kg</small>', 'Pergamino obtenido']] });
}

/* ---------- ficha técnica de la finca y del lote (lámina con líneas guía) ---------- */
function fichaHTML169(tipo, id) {
  let f = null; try { f = finca145(); } catch (e) {} if (!f) return '';
  const ls = (() => { try { return lotes145(f); } catch (e) { return []; } })(); if (!ls.length) return '';
  const l = tipo === 'lote' ? (ls.find(x => x.id === id) || ls[0]) : null;
  const sel = ls.map(x => chip169('', corto152(x), (variedad152(x) || '') + ' · ' + nf145(haLote145(f, x), 2) + ' ha', `E169.lote='${e169(x.id)}';try{mapaSt.loteId='${e169(x.id)}'}catch(e){}ir('lote')`, l && x.id === l.id)).join('');
  let filas = [];
  if (l) { const ed = l.fechaSiembra ? Math.max(0, (new Date(hoy169()) - new Date(l.fechaSiembra)) / (365.25 * 864e5)) : null; const d = l.diseno || {};
    const pl = n169(l.plantas) || (d.distSurcos && d.distPlantas ? Math.round(haLote145(f, l) * 10000 / (n169(d.distSurcos) * n169(d.distPlantas))) : 0);
    const kg = (registros || []).filter(r => r.loteId === l.id && String(r.fecha).startsWith(String(hoy169()).slice(0, 4))).reduce((s, r) => s + n169(r.kg), 0);
    filas = [['Código', (typeof codLote119 === 'function' ? codLote119(l.id) : '') || l.nombre], ['Variedad', variedad152(l) || '—'], ['Área', nf145(haLote145(f, l), 3) + ' ha'], ['Siembra', l.fechaSiembra ? fcorta169(l.fechaSiembra) + ' ' + String(l.fechaSiembra).slice(0, 4) : '—'], ['Edad', ed != null ? num169(ed, 1) + ' años' : '—'],
      ['Plantas', pl ? num169(pl) : '—'], ['Distancias', d.distSurcos ? num169(d.distSurcos, 2) + ' × ' + num169(d.distPlantas, 2) + ' m' : '—'], ['Pendiente', d.pendiente ? num169(d.pendiente) + ' %' : '—'], ['Altitud', f.altitud ? num169(f.altitud) + ' msnm' : '—'], ['Cereza ' + String(hoy169()).slice(0, 4), num169(kg) + ' kg']]; }
  else { const ha = ls.reduce((s, x) => s + haLote145(f, x), 0); const vs = [...new Set(ls.map(x => variedad152(x)).filter(Boolean))];
    filas = [['Finca', String(f.nombre || '')], ['Ubicación', [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ')], ['Área en café', nf145(ha, 3) + ' ha'], ['Lotes', String(ls.length)], ['Variedades', vs.join(', ') || '—'], ['Altitud', f.altitud ? num169(f.altitud) + ' msnm' : '—'], ['Coordenadas', f.geoRef ? num169(f.geoRef.lat, 5) + ', ' + num169(f.geoRef.lon, 5) : '—']]; }
  const tabla = `<table class="or2-tabla">${filas.map(([k, v]) => `<tr><th>${e169(k)}</th><td>${e169(v)}</td></tr>`).join('')}</table>`;
  return `<section class="p149 or2 or2-ficha" data-p149="1" data-ficha="${tipo}" data-id="${l ? e169(l.id) : ''}">
    <p class="or2-linea">${tipo === 'lote' ? 'Ficha técnica del lote' : 'Ficha técnica de la finca'}</p>
    <div class="or2-lamina"><canvas class="or2-cv" aria-label="${l ? 'Lote ' + e169(corto152(l)) : e169(f.nombre || '')}"></canvas></div>
    <div class="or2-sel" role="list">${sel}</div>
    ${tabla}
  </section>`;
}
/* Lámina: la letra grande detrás, la finca (o el lote) recortada de su foto delante, datos en los márgenes con líneas guía y
   textos pequeños en las esquinas. La misma pieza sirve para la ficha técnica (papel) y para la portada de los informes (noche). */
function dibujarLamina169(ctx, W, H, o) {
  o = o || {}; let f = null; try { f = finca145(); } catch (e) {} if (!f) return false;
  const ls = lotes145(f); const l = o.loteId ? (ls.find(x => x.id === o.loteId) || null) : null;
  const pc = o.pad || (W > 700 ? { t: H * .2, r: W * .28, b: H * .18, l: W * .28 } : { t: H * .3, r: W * .25, b: H * .22, l: W * .25 });
  let foco = null; if (l) { const x = (escena145(f, W, H, 1, 0, 0, pc) || { polys: [] }).polys.find(([y]) => y.id === l.id); foco = x ? x[1].poly : null; }
  const T = escena145(f, W, H, 1, 0, 0, pc, foco); if (!T) return false;
  const papel = o.papel || '#ECE3D2', tinta = o.tinta || '#1D241E', u = o.u || 1;
  const F = foto145(f); const im = F && F.im && F.im.complete && F.im.naturalWidth ? F.im : null;
  ctx.fillStyle = papel; ctx.fillRect(0, 0, W, H);
  if (o.fondoFoto && im) { /* la foto de la finca, desenfocada y oscura, como ambiente */
    ctx.save(); const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ww = (b[0] - a[0]) * 2.2, hh = (b[1] - a[1]) * 2.2;
    ctx.filter = `blur(${Math.round(18 * u)}px) brightness(.42) saturate(.9)`; ctx.drawImage(im, cx - ww / 2, cy - hh / 2, ww, hh); ctx.restore();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(18,16,14,.82)'); g.addColorStop(.35, 'rgba(18,16,14,.25)'); g.addColorStop(1, 'rgba(18,16,14,.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const titulo = o.titulo != null ? o.titulo : (l ? corto152(l) : String(f.nombre || '').replace(/^finca\s+/i, ''));
  const fs = Math.min(o.maxLetra || (W > 700 ? 260 : 190) * u, (W * .92) / (Math.max(3, titulo.length) * .56));
  ctx.save(); ctx.fillStyle = tinta; ctx.globalAlpha = o.alfaLetra || .92; ctx.font = `700 ${fs}px "Funnel Display", Geist, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  try { ctx.letterSpacing = '-' + Math.round(fs * .05) + 'px'; } catch (e) {} ctx.fillText(titulo, W / 2, o.yLetra != null ? o.yLetra : H * .46); ctx.restore();
  const polys = l ? T.polys.filter(([x]) => x.id === l.id) : T.polys; const forma = l ? null : T.fp;
  const camino = () => { ctx.beginPath(); if (forma) trazar145(ctx, T, forma); else polys.forEach(([, x]) => trazar145(ctx, T, x.poly)); };
  ctx.save(); camino(); ctx.shadowColor = 'rgba(10,8,6,.5)'; ctx.shadowBlur = 28 * u; ctx.shadowOffsetY = 14 * u; ctx.fillStyle = '#243326'; ctx.fill(); ctx.restore();
  if (im) { ctx.save(); camino(); ctx.clip(); const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); ctx.filter = 'brightness(1.1) saturate(1.08)'; ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); }
  ctx.save(); camino(); ctx.strokeStyle = 'rgba(255,250,240,.9)'; ctx.lineWidth = 1.2 * u; ctx.stroke(); ctx.restore();
  if (!l) T.polys.forEach(([x, q]) => { ctx.save(); ctx.beginPath(); trazar145(ctx, T, q.poly); ctx.setLineDash([4 * u, 4 * u]); ctx.strokeStyle = 'rgba(255,250,240,.7)'; ctx.lineWidth = u; ctx.stroke(); ctx.restore(); });
  const pts = []; polys.forEach(([, q]) => q.poly.forEach(p => pts.push(T.aP(p[0], p[1])))); if (forma) forma.forEach(p => pts.push(T.aP(p[0], p[1]))); if (!pts.length) return true;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  let D = o.datos; if (!D) { if (l) D = [['Variedad', variedad152(l) || '—'], ['Área', nf145(haLote145(f, l), 2) + ' ha'], ['Siembra', l.fechaSiembra ? String(l.fechaSiembra).slice(0, 4) : '—'], ['Altitud', f.altitud ? num169(f.altitud) + ' m' : '—']];
    else D = [['Área', nf145(T.polys.reduce((q, [x]) => q + haLote145(f, x), 0), 2) + ' ha'], ['Lotes', String(T.polys.length)], ['Altitud', f.altitud ? num169(f.altitud) + ' m' : '—'], ['Vereda', f.vereda || f.municipio || '—']]; }
  const mg = (o.margen || 16) * 1; const fk = `500 ${11 * u}px Geist, sans-serif`, fv = `600 ${14 * u}px Geist, sans-serif`;
  const guia = (p, ty, lado, k, v) => { if (!k && !v) return; ctx.save(); ctx.font = fv; const w1 = ctx.measureText(v).width; ctx.font = fk; const w = Math.max(w1, ctx.measureText(k).width);
    const fin = lado < 0 ? mg + w + 8 * u : W - mg - w - 8 * u; ctx.strokeStyle = tinta; ctx.globalAlpha = .5; ctx.lineWidth = u; ctx.beginPath(); ctx.moveTo(p[0], p[1]); const codo = lado < 0 ? Math.min(p[0] - 12 * u, fin + 20 * u) : Math.max(p[0] + 12 * u, fin - 20 * u); ctx.lineTo(codo, ty); ctx.lineTo(fin, ty); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = tinta; ctx.beginPath(); ctx.arc(p[0], p[1], 3 * u, 0, 7); ctx.fill();
    ctx.textAlign = lado < 0 ? 'left' : 'right'; const x = lado < 0 ? mg : W - mg; ctx.font = fk; ctx.globalAlpha = .6; ctx.fillText(k, x, ty - 6 * u); ctx.globalAlpha = 1; ctx.font = fv; ctx.fillText(v, x, ty + 12 * u); ctx.restore(); };
  const cx = (x0 + x1) / 2; const izqs = pts.filter(p => p[0] <= cx), ders = pts.filter(p => p[0] > cx);
  const cerca = (L, y) => (L.length ? L : pts).slice().sort((a, b) => Math.abs(a[1] - y) - Math.abs(b[1] - y))[0];
  const yL = o.yLetra != null ? o.yLetra : H * .46; const yB = Math.min(H - 56 * u, y1 + 8 * u); const yA = Math.min(yB - 52 * u, Math.max(yL + 30 * u, y0 + (y1 - y0) * .5));
  guia(cerca(izqs, yA), yA, -1, D[0][0], D[0][1]); guia(cerca(ders, yA), yA, 1, D[1][0], D[1][1]);
  guia(cerca(izqs, y1), yB, -1, D[2][0], D[2][1]); guia(cerca(ders, y1), yB, 1, D[3][0], D[3][1]);
  if (o.esquinas !== false) { ctx.save(); ctx.fillStyle = tinta; ctx.globalAlpha = .62; ctx.font = fk; const m = mg;
    const cod = l ? ((typeof codLote119 === 'function' ? codLote119(l.id) : '') || l.nombre) : ('Finca ' + String(f.nombre || '').replace(/^finca\s+/i, ''));
    const E = Object.assign({ tl: 'STATE ORIGEN', tr: cod, bl: f.geoRef ? num169(f.geoRef.lat, 4) + ' N · ' + num169(Math.abs(f.geoRef.lon), 4) + ' O' : '', br: [f.municipio, f.departamento].filter(Boolean).join(', ') }, o.esquinas || {});
    ctx.textAlign = 'left'; ctx.fillText(E.tl, m, m + 8 * u); ctx.fillText(E.bl, m, H - m); ctx.textAlign = 'right'; ctx.fillText(E.tr, W - m, m + 8 * u); ctx.fillText(E.br, W - m, H - m); ctx.restore(); }
  return true;
}
function pintarFicha169(sec) {
  const cv = sec && sec.querySelector('.or2-cv'); if (!cv) return;
  const W = cv.clientWidth || 380, H = cv.clientHeight || 460; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const papel = getComputedStyle(sec).getPropertyValue('--or-papel').trim() || '#EEE6D6', tinta = getComputedStyle(sec).getPropertyValue('--or-tinta').trim() || '#1B211C';
  dibujarLamina169(ctx, W, H, { papel, tinta, loteId: sec.dataset.ficha === 'lote' ? (sec.dataset.id || ((lotes145(finca145()) || [])[0] || {}).id) : null });
}
function fichas169(n) { document.querySelectorAll('section.view.active .or2-ficha').forEach(s => { try { pintarFicha169(s); } catch (e) { try { dlog('✗ ficha 169: ' + e.message, 'err'); } catch (x) {} } });
  try { const F = foto145(finca145()); if (F && F.im && !(F.im.complete && F.im.naturalWidth > 0) && (n || 0) < 10) { if (!F.im._o169) { F.im._o169 = 1; F.im.addEventListener('load', () => { fichas169(99); try { pintarPortadas169(99); } catch (e) {} }, { once: true }); } setTimeout(() => fichas169((n || 0) + 1), 800); } } catch (e) {} }

/* ---------- las cabeceras nuevas entran en el lugar de las anteriores ---------- */
(function () {
  try {
    if (typeof PUENTES149 === 'undefined') return;
    const envol = fn => () => { const h = fn(); setTimeout(() => { try { contarOr169(); fichas169(); } catch (e) {} }, 30); return h; };
    Object.assign(PUENTES149, { panel: envol(cabCosecha169), personal: envol(cabPersonal169), planeacion: envol(cabLabores169), operacion: envol(cabLabores169), inventario: envol(cabBodega169), comercial: envol(cabVentas169), finanzas: envol(cabFinanzas169), poscosecha: envol(cabProceso169),
      gestion: envol(() => fichaHTML169('finca')), lote: envol(() => { let id = E169.lote; try { id = id || mapaSt.loteId; } catch (e) {} return fichaHTML169('lote', id); }) });
    document.querySelectorAll('.p149').forEach(e => e.remove());
    let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fichas169, 200); });
    document.addEventListener('change', ev => { try { if (ev.target && ev.target.closest && ev.target.closest('#view-lote') && ev.target.tagName === 'SELECT') { const v = ev.target.value; if ((lotes || []).some(l => l.id === v)) { E169.lote = v; const o = document.querySelector('#view-lote > .p149'); if (o) o.remove(); ponerPuente149(); } } } catch (e) {} }, true);
  } catch (e) { try { dlog('✗ estructura 169: ' + e.message, 'err'); } catch (x) {} }
})();

/* ---------- Hoy: después de la portada, la semana como protagonista y lo que pide atención ---------- */
function bloqueHoy169() {
  const u = document.getElementById('u117-hoy'); if (!u || !document.querySelector('.or-hero')) return; let b = document.getElementById('or2-hoy');
  let C = {}; try { C = cifras169(); } catch (e) {} const A = String(hoy169()).slice(0, 4); const R = (registros || []).filter(r => String(r.fecha || '').startsWith(A));
  const S = serieDias169(registros || [], 14); let M = {}; try { M = mercado67() || {}; } catch (e) {}
  let al = []; try { al = (typeof acc117 !== 'undefined' && acc117.length ? acc117 : []); } catch (e) {}
  let aler = []; try { aler = alertasActuales() || []; } catch (e) {}
  const filas = [];
  if (n169(C.rec)) filas.push(fila169('Pagar a los recolectores', e169((C.nRec || '') + (C.nRec === 1 ? ' persona' : ' personas') + ' con pago pendiente'), platax169(C.rec), ['Pendiente', 'warn'], 'abrirPagar164()'));
  (ordenes || []).filter(o => o.estado !== 'Cerrada' && o.fechaProgramada <= hoy169()).slice(0, 3).forEach(o => filas.push(fila169(e169(o.tipo || 'Orden de trabajo'), e169([o.numero, o.loteId && typeof codLote119 === 'function' ? codLote119(o.loteId) : ''].filter(Boolean).join(' · ')), '', o.fechaProgramada < hoy169() ? ['Atrasada', 'mal'] : ['Hoy', 'warn'], `ir('planeacion')`)));
  aler.slice(0, 3).forEach(a => { const t = typeof a === 'string' ? a : (a.t || a.titulo || a.msg || ''); if (t && !/recolector/i.test(t)) filas.push(fila169(e169(t), e169(a.s || a.detalle || ''), '', ['Revisar', ''], a.fn ? null : null)); });
  const html = `<section class="or2 or2-hoy" id="or2-hoy">
      <p class="or2-linea">Esta semana en la finca</p>
      <div class="or2-cifra"><b>${num169(C.kSem || 0)}</b><span>kg de cereza</span></div>${delta169(n169(C.kSem), n169(C.kSemA), 'frente a la semana pasada')}
      ${(registros || []).length ? barras169(S.v, S.et) : ''}
      <div class="or2-met"><div><small>Carga FNC ${M.fecha ? '· ' + fcorta169(String(M.fecha).slice(0, 10)) : ''}</small><b>${M.v ? platax169(M.v) : '—'}</b></div><div class="${n169(C.rec) ? 'warn' : ''}"><small>Por pagar</small><b>${n169(C.rec) ? platax169(C.rec) : '$0'}</b></div></div>
      <h2 class="or2-h">${filas.length ? 'Pide su atención' : 'Todo al día'}</h2>
      <div class="or2-lista">${filas.join('') || `<p class="or2-vacio">Sin pagos pendientes, órdenes atrasadas ni alertas.</p>`}</div>
      <button type="button" class="or2-accion" onclick="openWizard()">${svg169('peso')}<span>Registrar la cosecha de hoy</span>${svg169('flecha')}</button>
    </section>`;
  if (!b) { const h = document.getElementById('mi152'); if (!h) return; h.insertAdjacentHTML('afterend', html); } else if (b._k !== html) { b.outerHTML = html; }
  const nb = document.getElementById('or2-hoy'); if (nb) nb._k = html;
  /* las piezas anteriores de Hoy pasan a «Todo el día» */
  const d = document.querySelector('#view-hoy details.or-mas-dia .or-mas-cuerpo'); if (d) { const nuevos = [...u.querySelectorAll(':scope > .u117-blk')]; if (nuevos.length) { const ya = [...d.querySelectorAll(':scope > .u117-blk')]; const txt = nuevos.map(x => x.textContent).join('|'); if (ya.length && ya.map(x => x.textContent).join('|') === txt) nuevos.forEach(x => x.remove()); else { ya.forEach(x => x.remove()); nuevos.reverse().forEach(x => d.prepend(x)); } } }
  document.documentElement.classList.add('or2-hoy-on');
}
(function () { try { const _h = hoy152; hoy152 = function () { const r = _h.apply(this, arguments); try { bloqueHoy169(); } catch (e) {} return r; }; } catch (e) {} })();

/* ---------- Registrar: una hoja clara, la cosecha del día como protagonista ---------- */
(function () {
  try {
    hojaAcciones = function (titulo, items) {
      const it = items || []; const pri = it[0];
      openModal(`<div class="or2-hoja"><p class="or2-linea">${e169(fechaLarga169())}</p><h3 class="or2-hoja-t">${e169(titulo)}</h3>
        ${pri ? `<button class="or2-hoja-pri" data-i="0"><span class="ic">${pri.ic ? `<svg viewBox="0 0 24 24"><use href="#${pri.ic}"/></svg>` : ''}</span><span><b>${pri.t}</b>${pri.s ? `<small>${pri.s}</small>` : ''}</span>${svg169('flecha')}</button>` : ''}
        <div class="or2-hoja-l">${it.slice(1).map((x, i) => `<button class="or2-hoja-i" data-i="${i + 1}"><span class="ic">${x.ic ? `<svg viewBox="0 0 24 24"><use href="#${x.ic}"/></svg>` : ''}</span><span><b>${x.t}</b>${x.s ? `<small>${x.s}</small>` : ''}</span></button>`).join('')}</div></div>`);
      document.querySelectorAll('#modal-box [data-i]').forEach(b => b.onclick = () => { closeModal(); try { it[+b.dataset.i].fn(); } catch (e) { try { dlog('✗ registrar: ' + e.message, 'err'); } catch (x) {} } });
    };
  } catch (e) {}
})();
function fechaLarga169() { try { const d = new Date(hoy169() + 'T12:00:00'); return ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][d.getDay()] + ' ' + d.getDate() + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]; } catch (e) { return ''; } }

/* ---------- formularios por pasos: una sección a la vez, con avance ---------- */
/* Vale para el modal y para las hojas grandes (planilla de labor, Pagar): toda sección numerada 01, 02, 03… */
function titPaso169(s) { const h = s.querySelector(':scope > h3, :scope > header'); if (!h) return ''; const c = h.cloneNode(true); c.querySelectorAll('i, small, .n, button').forEach(x => x.remove()); return c.textContent.replace(/^\s*0\d\s*/, '').trim(); }
function numPaso169(s) { const h = s.querySelector(':scope > h3, :scope > header'); return !!h && /^\s*0[1-9]/.test(h.textContent); }
function pasosEn169(root) {
  const L = [...root.querySelectorAll('section')].filter(numPaso169).filter(s => !s.closest('.or2-no-pasos'));
  if (L.length < 3) { root.classList.remove('or2-pasos'); return; }
  const st = root._p169 || (root._p169 = { i: 0, clave: '' });
  const clave = L.map(s => s.id || titPaso169(s)).join('|'); if (st.clave !== clave) { st.clave = clave; st.i = Math.min(st.i, L.length - 1); }
  root.classList.add('or2-pasos'); L.forEach((s, i) => { s.classList.toggle('or2-paso-off', i !== st.i); s.classList.toggle('or2-paso-on', i === st.i); });
  const html = `<div class="or2-pasoseg">${L.map((x, i) => `<button type="button" data-p="${i}" class="${i < st.i ? 'ok' : i === st.i ? 'on' : ''}" aria-label="Paso ${i + 1}: ${e169(titPaso169(x))}"></button>`).join('')}</div><div class="or2-pasotxt"><span>Paso ${st.i + 1} de ${L.length}</span><b>${e169(titPaso169(L[st.i]))}</b></div>
    <ol class="or2-pasoles">${L.map((s, i) => `<li class="${i < st.i ? 'ok' : i === st.i ? 'on' : ''}"><button type="button" data-p="${i}">${e169(titPaso169(s))}</button></li>`).join('')}</ol>
    <div class="or2-pasobtn">${st.i > 0 ? `<button type="button" class="btn ghost" data-d="-1">Atrás</button>` : ''}${st.i < L.length - 1 ? `<button type="button" class="btn primary" data-d="1">Siguiente · ${e169(titPaso169(L[st.i + 1]))}</button>` : ''}</div>`;
  /* los botones de avanzar y volver van también al pie del paso, donde termina de leerse */
  let pie = root.querySelector(':scope .or2-pasopie'); const ult = L[L.length - 1];
  if (!pie || pie.previousElementSibling !== ult) { if (pie) pie.remove(); pie = document.createElement('div'); pie.className = 'or2-pasopie'; ult.after(pie); pie.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const nb = root.querySelector(':scope .or2-pasonav'); const x = nb && nb.querySelector(`.or2-pasobtn button[data-d="${b.dataset.d}"]`); if (x) x.click(); }; }
  const ph = `${st.i > 0 ? `<button type="button" class="btn ghost" data-d="-1">Atrás</button>` : ''}${st.i < L.length - 1 ? `<button type="button" class="btn primary" data-d="1"><span>Siguiente</span><b>${e169(titPaso169(L[st.i + 1]))}</b></button>` : ''}`; if (pie.innerHTML !== ph) pie.innerHTML = ph;
  let nav = root.querySelector(':scope .or2-pasonav');
  if (!nav || nav.nextElementSibling === null && false) { nav = document.createElement('div'); nav.className = 'or2-pasonav'; L[0].parentElement.insertBefore(nav, L[0]); nav.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const go = () => { if (b.dataset.d) st.i = Math.max(0, Math.min(L.length - 1, st.i + +b.dataset.d)); else if (b.dataset.p) st.i = +b.dataset.p; pasosEn169(root); }; const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; if (document.startViewTransition && !quieto) { try { document.startViewTransition(go); } catch (e) { go(); } } else go(); const sc = root.querySelector('.pl-b') || root; try { sc.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }; }
  if (nav.innerHTML !== html) nav.innerHTML = html;
  let todas = root.querySelector('.or2-pasotodo'); if (!todas) { todas = document.createElement('button'); todas.type = 'button'; todas.className = 'or2-pasotodo'; todas.textContent = 'Ver todo el formulario'; todas.onclick = () => { root.classList.toggle('or2-pasos-todo'); todas.textContent = root.classList.contains('or2-pasos-todo') ? 'Ver paso a paso' : 'Ver todo el formulario'; }; nav.after(todas); }
}
function pasos169() { document.querySelectorAll('#modal-box, .pl-w').forEach(r => { if (r.offsetParent !== null || r.getClientRects().length) { try { pasosEn169(r); } catch (e) {} } }); }
(function () { try { setInterval(pasos169, 350);
  const _c = closeModal; closeModal = function () { const b = document.getElementById('modal-box'); if (b) { b._p169 = null; b.classList.remove('or2-pasos', 'or2-pasos-todo'); b.querySelectorAll('.or2-pasonav, .or2-pasotodo').forEach(x => x.remove()); } return _c.apply(this, arguments); }; } catch (e) {} })();

/* ---------- Registrar (centro de registro): una acción protagonista con su contexto de hoy, lo pendiente y el índice ---------- */
function ctxAccion169(k) {
  const h = hoy169();
  try {
    if (k === 'jornada' || k === 'cosecha') { const R = (registros || []).filter(r => r.fecha === h); const kg = R.reduce((s, r) => s + n169(r.kg), 0); const nt = (trabajadores || []).filter(t => t.activo !== false).length; return R.length ? 'Hoy van ' + num169(kg) + ' kg de ' + new Set(R.map(r => r.trabajadorId || r.recolector)).size + ' personas' : 'Hoy no hay pesadas · ' + nt + ' recolectores activos'; }
    if (k === 'pago') { const C = cifras169(); return n169(C.rec) ? platax169(C.rec) + ' por pagar a ' + C.nRec + (C.nRec === 1 ? ' persona' : ' personas') : 'Nada pendiente por pagar'; }
    if (k === 'orden') { const n = (ordenes || []).filter(o => !/cerr|termin|complet/i.test(o.estado || '')).length; return n ? n + (n === 1 ? ' orden abierta' : ' órdenes abiertas') : 'Sin órdenes abiertas'; }
    if (k === 'gasto') { const m = (movimientos || []).map(x => x.fecha).sort().pop(); return m ? 'Último movimiento: ' + fcorta169(m) : ''; }
    if (k === 'venta') { const v = (ventas || []).map(x => x.fecha).sort().pop(); return v ? 'Última venta: ' + fcorta169(v) : ''; }
  } catch (e) {}
  return '';
}
function registrar169() {
  const o = document.getElementById('cr57'); if (!o) return;
  const C = (() => { try { return continuar57(); } catch (e) { return []; } })(); const top = masUsadas57(4); const pri = top[0]; const sec = top.slice(1);
  const grupos = [...new Set(ACC57.map(a => a.g))]; const ya = new Set(top.map(a => a.k));
  const q = a => e169((a.t + ' ' + a.s + ' ' + (a.p || '') + ' ' + a.g).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const ctx = ctxAccion169(pri.k);
  o.classList.add('or2-cr');
  o.innerHTML = `<div class="cr57-p or2-crp">
    <header class="or2-crh"><div><p class="or2-linea">${e169([fechaLarga169(), (() => { try { return 'Finca ' + String(finca145().nombre || '').replace(/^finca\s+/i, ''); } catch (e) { return ''; } })()].filter(x => x && x !== 'Finca ').join(' · '))}</p><h2>¿Qué pasó hoy?</h2></div><button type="button" class="or2-crx" onclick="cerrarCR57()" aria-label="Cerrar">×</button></header>
    <div class="or2-crb">
      <button type="button" class="or2-crpri" onclick="hacer57('${pri.k}')"><span class="or2-crk">Lo que más registra</span><i>${svg57(pri.k)}</i><b>${e169(pri.t)}</b><small>${e169(pri.s)}</small>${ctx ? `<em>${e169(ctx)}</em>` : ''}<u>${svg169('flecha')}</u></button>
      <div class="or2-crsec">${sec.map(a => `<button type="button" onclick="hacer57('${a.k}')"><i>${svg57(a.k)}</i><b>${e169(a.t)}</b>${ctxAccion169(a.k) ? `<small>${e169(ctxAccion169(a.k))}</small>` : ''}</button>`).join('')}</div>
      ${C.length ? `<section class="or2-crsig"><h3 class="or2-h">Siga donde quedó</h3>${C.map(c => `<button type="button" onclick="${c.fn}"><i>${svg57(c.ic)}</i><span><b>${e169(c.t)}</b><small>${e169(c.s)}</small></span>${c.p != null ? `<em style="--p:${c.p}">${c.p} %</em>` : '<u>Seguir</u>'}</button>`).join('')}</section>` : ''}
      <label class="or2-crq"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="cr57-q" type="search" placeholder="Buscar: broca, gasto, venta, floración…" autocomplete="off" oninput="filtrar57(this.value)" onkeydown="teclaCR57(event)"></label>
      ${grupos.map(g => `<section class="cr57-g or2-crg"><h3 class="or2-h">${e169(g)}</h3><div class="cr57-l">${ACC57.filter(a => a.g === g).map(a => `<button type="button" class="${ya.has(a.k) ? 'u117-dup' : ''}" onclick="hacer57('${a.k}')" data-k="${a.k}" data-q="${q(a)}"><i>${svg57(a.k)}</i><span><b>${e169(a.t)}</b><small>${e169(a.s)}</small></span></button>`).join('')}</div></section>`).join('')}
      <p class="cr57-nada" hidden>Nada coincide. Pruebe con otra palabra.</p>
    </div></div>`;
  o.querySelectorAll('.or2-crg').forEach(g => g.classList.toggle('or2-vac', ![...g.querySelectorAll('[data-k]')].some(b => !b.classList.contains('u117-dup'))));
}
(function () { try { const _c = centroRegistro57; centroRegistro57 = function () { const r = _c.apply(this, arguments); try { registrar169(); } catch (e) { try { dlog('✗ registrar 169: ' + e.message, 'err'); } catch (x) {} } return r; };
  try { window.abrirRegistrar = centroRegistro57; abrirRegistrar = centroRegistro57; } catch (e) {} } catch (e) {} })();

/* ---------- más pantallas con su protagonista ---------- */
const MESES169 = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
function lotesHa169() { try { const f = finca145(); return lotes145(f).map(l => [l, haLote145(f, l)]); } catch (e) { return (lotes || []).map(l => [l, n169(l.area)]); } }
function codL169(l) { return (typeof codLote119 === 'function' && codLote119(l.id)) || l.codigo || l.nombre || 'Lote'; }
function cabSeguimiento169() {
  const M = muestreos || []; const L = lotesHa169(); let S = null, P = null; const f = (() => { try { return finca145(); } catch (e) { return null; } })();
  try { S = saludFinca145(f); } catch (e) {} try { P = plantas145(f); } catch (e) {}
  const viv = P ? n169(P.vivas) : 0, tot = P ? n169(P.total || P.diseno || P.vivas) : 0; const ult = M.reduce((m, x) => x.fecha > m ? x.fecha : m, '');
  const lista = L.map(([l, ha]) => { const m = M.filter(x => x.loteId === l.id); const u = m.reduce((a, x) => x.fecha > a ? x.fecha : a, '');
    return fila169(e169(codL169(l)), e169([variedad152(l), nf145(ha, 2) + ' ha'].filter(Boolean).join(' · ')), m.length ? m.length + (m.length === 1 ? ' lectura' : ' lecturas') : null, u ? [fcorta169(u), ''] : ['Sin muestreo', 'warn'], `E169.lote='${l.id}';try{mapaSt.loteId='${l.id}'}catch(e){};ir('lote')`); }).join('');
  if (S && M.length) return cab169({ cls: 'or2-seg', linea: 'Sanidad del cultivo · último muestreo ' + fcorta169(ult), cifra: num169(S.s), unidad: 'de 100 en el índice de sanidad', met: [[viv ? num169(viv) : '—', 'Plantas vivas'], [String(M.length), 'Lecturas'], [tot ? num169(viv / tot * 100) + ' %' : '—', 'Del diseño en pie']], lista, accion: ['Hacer un recorrido', 'nuevoRecorrido55()', 'hoja'] });
  return cab169({ cls: 'or2-seg', linea: 'Sanidad y plantas', cifra: String(L.length), unidad: (L.length === 1 ? 'lote' : 'lotes') + ' sin muestreo de sanidad', met: [[viv ? num169(viv) : '—', 'Plantas vivas'], [nf145(L.reduce((a, [, h]) => a + h, 0), 2) + ' <small>ha</small>', 'En producción']], lista,
    vacio: 'Un recorrido de 30 a 40 plantas por lote da el índice de sanidad, la broca y la roya de cada uno.', accion: ['Hacer el primer recorrido', 'nuevoRecorrido55()', 'hoja'] });
}
function cabPlan169() {
  const A = String(hoy169()).slice(0, 4); let an = A; try { an = String(agSt.anio || A); } catch (e) {} const P = (typeof planesAgro !== 'undefined' ? planesAgro : []).filter(p => String(p.anio) === an); const L = lotesHa169(); const haDe = id => { const x = L.find(([l]) => l.id === id); return x ? x[1] : 0; };
  const jm = Array(12).fill(0), nm = Array(12).fill(0); P.forEach(p => { const m = (+p.mes || 1) - 1; jm[m] += n169(p.jornalesHa) * haDe(p.loteId); nm[m]++; }); const mes = +String(hoy169()).slice(5, 7) - 1;
  if (!P.length) return cab169({ cls: 'or2-plan', linea: 'Plan agronómico ' + an, cifra: '0', unidad: 'labores planeadas para ' + an, graf: barras169(Array(12).fill(0), ['ene', 'jun', 'dic'], mes),
    vacio: 'El plan reparte por mes la fertilización, el control de arvenses y la sanidad de cada lote, con sus jornales e insumos. La app lo arma con las guías de Cenicafé y usted lo ajusta.', accion: ['Generar el plan de ' + an, 'abrirGenerarPlan()', 'plano'] });
  const este = P.filter(p => +p.mes === mes + 1); const tipos = {}; este.forEach(p => { tipos[p.tipo] = (tipos[p.tipo] || 0) + 1; });
  return cab169({ cls: 'or2-plan', linea: 'Plan agronómico ' + an + ' · ' + P.length + ' labores en el año', cifra: String(este.length), unidad: (este.length === 1 ? 'labor' : 'labores') + ' este mes', graf: barras169(jm.map(v => Math.round(v * 10) / 10), ['ene', 'jun', 'dic'], mes),
    met: [[num169(jm.reduce((a, b) => a + b, 0), 1), 'Jornales en el año'], [num169(jm[mes], 1), 'Jornales este mes']], lista: Object.entries(tipos).slice(0, 4).map(([t, n]) => fila169(e169(t), '', String(n), null, null)).join(''), accion: ['Agregar una actividad', 'abrirActividad()', 'mas'] });
}
function cabSuelo169() {
  const S = suelos || []; const L = lotesHa169(); const ult = {}; S.forEach(x => { if (!ult[x.loteId] || x.fecha > ult[x.loteId].fecha) ult[x.loteId] = x; });
  const con = L.filter(([l]) => ult[l.id]); const lista = L.map(([l]) => { const x = ult[l.id]; return fila169(e169(codL169(l)), x ? 'Análisis del ' + fcorta169(x.fecha) : e169(variedad152(l) || ''), x && x.pH != null ? 'pH ' + num169(x.pH, 1) : null, x ? (String(x.fecha) < dias169(hoy169(), -730) ? ['Repetir', 'warn'] : ['Vigente', 'ok']) : ['Sin análisis', 'warn'], `abrirAnalisisSuelo('${l.id}')`); }).join('');
  if (!con.length) return cab169({ cls: 'or2-sue', linea: 'Suelo y nutrición', cifra: '0 <small>de ' + L.length + '</small>', unidad: 'lotes con análisis de suelo', lista, vacio: 'Con el análisis de cada lote la app calcula la fertilización por etapa. Suba el PDF del laboratorio y ella lo lee.', accion: ['Subir el análisis del laboratorio', 'abrirAnalisisSuelo()', 'doc'] });
  const ph = con.reduce((a, [l]) => a + n169(ult[l.id].pH), 0) / con.length; const mo = con.reduce((a, [l]) => a + n169(ult[l.id].MO), 0) / con.length;
  return cab169({ cls: 'or2-sue', linea: 'Suelo · ' + con.length + ' de ' + L.length + ' lotes con análisis', cifra: num169(ph, 1), unidad: 'pH promedio de los lotes', met: [[num169(mo, 1) + ' <small>%</small>', 'Materia orgánica'], [String(con.length), 'Lotes analizados']], lista, accion: ['Registrar un análisis', 'abrirAnalisisSuelo()', 'doc'] });
}
function cabTablero169() {
  const A = String(hoy169()).slice(0, 4); const c = Array(12).fill(0), v = Array(12).fill(0); (registros || []).filter(r => String(r.fecha || '').startsWith(A)).forEach(r => { c[+r.fecha.slice(5, 7) - 1] += n169(r.kg); });
  (ventas || []).filter(x => String(x.fecha || '').startsWith(A)).forEach(x => { v[+x.fecha.slice(5, 7) - 1] += n169(x.kg) * n169(x.precio); }); const kg = c.reduce((a, b) => a + b, 0), vt = v.reduce((a, b) => a + b, 0);
  const mes = +String(hoy169()).slice(5, 7) - 1; const pct = ((mes + (+String(hoy169()).slice(8, 10)) / 31) / 12 * 100);
  return cab169({ cls: 'or2-tab', linea: 'El año ' + A + ' · día ' + (Math.round((new Date(hoy169() + 'T12:00:00') - new Date(A + '-01-01T12:00:00')) / 864e5) + 1) + ' de 365', cifra: num169(kg), unidad: 'kg de cereza en ' + A, graf: barras169(c, ['ene', 'jun', 'dic'], mes), met: [[plata169(vt), 'Ventas del año'], [kg ? num169(kg / Math.max(1, mes + 1)) + ' <small>kg</small>' : '—', 'Promedio por mes']] });
}
function cabReportes169() {
  let n = 0; try { n = document.querySelectorAll('#view-reportes .rep29-l').length || 0; } catch (e) {}
  let f = null; try { f = finca145(); } catch (e) {}
  return `<section class="p149 or2 or2-rep" data-p149="1"><p class="or2-linea">Informes y documentos · ${e169(fechaLarga169())}</p>
    <button type="button" class="or2-portada" onclick="generarReporte('ejecutivo', this)"><canvas class="or2-pcv" aria-hidden="true"></canvas><span class="or2-pt"><small>El más usado</small><b>Informe ejecutivo de la finca</b><span>Resultados, producción, estado del cultivo y decisiones del periodo, con portada de ${e169(f ? String(f.nombre || 'la finca') : 'la finca')}.</span><u>${svg169('doc')} Descargar PDF</u></span></button>
    <p class="or2-vacio">Todos los informes salen con la misma portada: su finca delante de su nombre y los datos del predio. Elija uno abajo para escoger periodo o lote.</p></section>`;
}
function pintarPortadas169(n) { let lista = false; try { const F = foto145(finca145()); lista = !F || !F.im || (F.im.complete && F.im.naturalWidth > 0); } catch (e) { lista = true; } if (!lista && (n || 0) < 8) setTimeout(() => pintarPortadas169((n || 0) + 1), 700);
  document.querySelectorAll('section.view.active .or2-pcv').forEach(cv => { const W = cv.clientWidth || 140, H = cv.clientHeight || 198; if (cv._w === W && cv._ok) return; cv._w = W; cv._ok = lista; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#100D0A'; ctx.fillRect(0, 0, W, H); const h1 = H * .56; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, h1); ctx.clip();
  try { dibujarLamina169(ctx, W, h1, { papel: '#100D0A', tinta: '#F7EEE0', u: W / 420, margen: 8, fondoFoto: true, datos: [['', ''], ['', ''], ['', ''], ['', '']], esquinas: { tl: 'STATE ORIGEN', tr: '', bl: '', br: '' }, pad: { t: h1 * .3, r: W * .16, b: h1 * .16, l: W * .16 } }); } catch (e) {} ctx.restore();
  ctx.fillStyle = '#F7EEE0'; ctx.font = `700 ${Math.round(W * .1)}px "Funnel Display", Geist, sans-serif`; ctx.fillText('Informe', 8, h1 + W * .16); ctx.fillText('ejecutivo', 8, h1 + W * .27);
  ctx.fillStyle = '#E4583B'; ctx.fillRect(8, h1 + W * .33, W * .18, 2); ctx.globalAlpha = .5; ctx.fillStyle = '#F7EEE0'; for (let i = 0; i < 4; i++) ctx.fillRect(8, h1 + W * .42 + i * W * .06, W * (i % 2 ? .6 : .8), 1.5); ctx.globalAlpha = 1; }); }
function cabEUDR169() {
  let L = [], E = []; try { L = lotesEU95(); E = L.map(l => ({ l, e: estadoLote95(l) })); } catch (e) { return ''; }
  const listos = E.filter(x => x.e.pct === 100).length, geo = E.filter(x => x.e.G && x.e.G.ok).length; const h = hoy169(); const dd = fch => Math.round((new Date(fch + 'T00:00:00') - new Date(h + 'T00:00:00')) / 864e5);
  let dG = null, dP = null; try { dG = dd(EUDR95.grandes); dP = dd(EUDR95.pequenos); } catch (e) {}
  const seg = E.map(x => `<i class="${x.e.pct === 100 ? 'ok' : x.e.G && x.e.G.ok ? 'med' : ''}" style="--p:${x.e.pct || 0}%"></i>`).join('');
  return cab169({ cls: 'or2-eudr', linea: 'EUDR · café libre de deforestación', cifra: listos + ' <small>de ' + L.length + '</small>', unidad: 'lotes listos para exportar a Europa', graf: `<div class="or2-segs">${seg}</div>`,
    met: [[geo + ' <small>de ' + L.length + '</small>', 'Geolocalizados'], [dP != null ? (dP > 0 ? dP + ' <small>días</small>' : 'Vigente') : '—', 'Para pequeños productores']],
    lista: E.map(({ l, e }) => fila169(e169(codL169(l)), e169(e.G && e.G.ok ? 'Polígono listo · ' + nf145(n169(e.G.ha), 2) + ' ha' : (e.G && e.G.falta) || 'Falta la geolocalización'), (e.pct || 0) + ' %', e.pct === 100 ? ['Listo', 'ok'] : ['Falta', 'warn'], `verificarEU95('${l.id}')`)).join(''),
    accion: ['Descargar el paquete de debida diligencia', 'pdfEUDR95()', 'doc'] });
}
function cabTaza169() {
  let P = []; try { P = (typeof pedidos !== 'undefined' ? pedidos : []) || []; } catch (e) {} const A = String(hoy169()).slice(0, 7);
  const mes = P.filter(p => String(p.fecha || '').startsWith(A)); const neto = mes.reduce((a, p) => a + n169(p.total || p.valor), 0); const pend = P.filter(p => !/entreg|despach|cerr/i.test(p.estado || '')).length;
  return cab169({ cls: 'or2-taza', linea: 'De la finca a la taza · ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+String(hoy169()).slice(5, 7) - 1], cifra: plata169(neto), unidad: 'en pedidos este mes', met: [[String(mes.length), 'Pedidos del mes'], [String(pend), 'Por despachar']],
    vacio: P.length ? '' : 'Cuando tenga sus presentaciones (bolsas de 250 g, 500 g, café verde) cada pedido conserva el costo y el origen de su lote hasta el consumidor.', accion: ['Configurar presentaciones y precios', 'configTaza26()', 'caja'] });
}
(function () { try { const envol = fn => () => { const h = fn(); setTimeout(() => { try { contarOr169(); fichas169(); pintarPortadas169(); } catch (e) {} }, 30); return h; };
  Object.assign(PUENTES149, { campo: envol(cabSeguimiento169), agronomia: envol(cabPlan169), suelo: envol(cabSuelo169), tablero: envol(cabTablero169), reportes: envol(cabReportes169), sostenibilidad: envol(cabEUDR169), taza: envol(cabTaza169) });
  ['campo', 'agronomia', 'suelo', 'tablero'].forEach(k => { const o = document.querySelector('#view-' + k + ' > .p149:not(.or2)'); if (o) o.remove(); });
  try { ponerPuente149(); } catch (e) {} } catch (e) {} })();
