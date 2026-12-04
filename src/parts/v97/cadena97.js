/* ================= v97 · Coherencia: una sola casa para cada cosa, la cadena completa y cifras que cuadran =================
   · Beneficio y transformación reúne toda la cadena física del café: resumen, beneficio, catación, trilla, tostión y producto empacado.
   · Comercial queda con lo comercial: venta de pergamino y verde, y pedidos por canal de café tostado.
   · Cosecha y Tablero dejan de repetir pantallas que ya tienen su propio lugar.
   · El Tablero muestra su resultado de gestión junto al resultado contable, con la explicación de la diferencia. */

/* ---------- 1. Áreas y nombres ---------- */
(function () { const a = AREAS27.find(x => x.k === 'poscosecha'); if (a) Object.assign(a, { t: 'Beneficio y transformación', d: 'Beneficio, catación, trilla, tostión y empaque' });
  const c = AREAS27.find(x => x.k === 'comercial'); if (c) Object.assign(c, { t: 'Comercial', d: 'Venta de pergamino y verde, pedidos y canales de café tostado' });
  Object.assign(CORTO27, { poscosecha: 'Beneficio y transformación', comercial: 'Pergamino y verde', taza: 'Pedidos y canales' }); })();
document.addEventListener('DOMContentLoaded', () => { try { const r = (v, t) => { const b = document.querySelector(`.sidebar .nav-item[data-nav="${v}"]`); if (b) { const n = [...b.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if (n) n.textContent = t; } }; r('poscosecha', 'Beneficio y transformación'); r('comercial', 'Pergamino y verde'); r('taza', 'Pedidos y canales'); } catch (e) {} });

/* ---------- 2. La cadena física completa en Beneficio y transformación ---------- */
PC95_TABS.splice(0, PC95_TABS.length, ['cadena', 'Resumen de la cadena'], ['beneficio', 'Beneficio y secado'], ['calidad', 'Calidad y catación'], ['trilla', 'Trilla'], ['tostion', 'Tostión'], ['producto', 'Producto empacado']);
const TZ_PROD97 = { resumen: 'cadena', calidad: 'calidad', trilla: 'trilla', tostion: 'tostion', productos: 'producto' };
const TZ_COM97 = ['pedidos', 'cafeteria', 'exportacion', 'rentabilidad'];
TZ_TABS.splice(0, TZ_TABS.length, ...TZ_TABS.filter(([k]) => TZ_COM97.includes(k)));
if (!TZ_COM97.includes(tzSt.tab)) tzSt.tab = 'pedidos';
function flujoPc97() { const an = csSt.anio || hoyLocal().slice(0, 4); const enA = f => String(f || '').slice(0, 4) === an;
  const R = registros.filter(r => enA(r.fecha)); const B = beneficios.filter(b => enA(b.fecha)); const kgC = R.reduce((s, r) => s + n0(r.kg), 0); let kgB = 0, kgS = 0; B.forEach(b => { try { const x = infoBache(b); kgB += n0(x.kgC); kgS += n0(x.kgS); } catch (e) {} });
  const C = (TZ.cataciones || []).filter(c => enA(c.fecha)); let sca = null; try { if (C.length) sca = C.reduce((s, c) => s + puntajeSCA(c), 0) / C.length; } catch (e) {}
  const T = (TZ.trillas || []).filter(t => enA(t.fecha)); const kgT = T.reduce((s, t) => s + n0(t.kgCPS), 0), kgV = T.reduce((s, t) => s + n0(t.kgExcelso), 0);
  const To = (TZ.tostiones || []).filter(t => enA(t.fecha)); const kgVe = To.reduce((s, t) => s + n0(t.kgVerde), 0), kgTo = To.reduce((s, t) => s + n0(t.kgTostado), 0);
  const P = (TZ.lotesPT || []).filter(p => enA(p.fecha)); const und = P.reduce((s, p) => s + n0(p.unidades), 0); let kgE = 0; try { kgE = P.reduce((s, p) => s + kgDeLotePT(p), 0); } catch (e) {}
  const Pe = (TZ.pedidos || []).filter(o => enA(o.fecha) && o.estado !== 'Anulado'); const desp = Pe.filter(o => /Despach|Entreg/i.test(o.estado || '')).length;
  return [['Cereza', num(Math.round(kgC)) + ' kg', R.length + ' pesadas', 'panel'], ['Pergamino seco', num(Math.round(kgS)) + ' kg', kgB && kgS ? 'factor ' + num(redondear(kgB / kgS, 2)) : num(Math.round(kgB)) + ' kg beneficiados', 'beneficio'],
    ['Calidad', sca == null ? '—' : num(redondear(sca, 1)) + ' pts', C.length + ' cataciones SCA', 'calidad'], ['Café verde', num(Math.round(kgV)) + ' kg', kgT && kgV ? 'factor ' + num(redondear(kgT / kgV * 70, 1)) : num(Math.round(kgT)) + ' kg trillados', 'trilla'],
    ['Tostado', num(redondear(kgTo, 1)) + ' kg', kgVe && kgTo ? 'merma ' + num(redondear((1 - kgTo / kgVe) * 100, 1)) + ' %' : To.length + ' tostiones', 'tostion'], ['Empacado', num(und) + ' und', num(redondear(kgE, 1)) + ' kg', 'producto'],
    ['Pedidos', String(Pe.length), desp + ' despachados', 'pedidos']]; }
renderPoscosecha95 = function () { const root = document.getElementById('pc95-root'); if (!root) return; if (!csSt.anio) csSt.anio = hoyLocal().slice(0, 4); if (!PC95_TABS.some(t => t[0] === pc95.tab)) pc95.tab = 'cadena';
  const anios = [...new Set([hoyLocal().slice(0, 4)].concat(beneficios.map(b => String(b.fecha).slice(0, 4)), registros.map(r => String(r.fecha).slice(0, 4))))].filter(a => /^\d{4}$/.test(a)).sort().reverse();
  const F = flujoPc97(); const tz = pc95.tab !== 'beneficio';
  const ayuda = { cadena: 'Cada kilo conserva su costo y su origen desde la planta hasta el consumidor.', beneficio: 'Cada bache conoce sus pesadas exactas; el lote comercial agrupa baches para vender o trillar.', calidad: 'Cataciones SCA de cada lote comercial, del verde y del tostado.', trilla: 'Del pergamino al verde: factor de rendimiento, mallas y defectos.', tostion: 'Cada tostión con su perfil, curva, merma y costo.', producto: 'Lotes empacados listos para vender, con su tarjeta de origen para la bolsa.' }[pc95.tab] || '';
  root.innerHTML = `<div class="pc95-flujo pc97-flujo" role="list" aria-label="La cadena del café">${F.map(([t, v, s, k], i) => `<button type="button" role="listitem" class="pc95-e${k === pc95.tab ? ' on' : ''}" onclick="${k === 'panel' ? "ir('panel')" : k === 'pedidos' ? "tzSt.tab='pedidos';ir('taza')" : `pc95.tab='${k}';renderPoscosecha95()`}"><span>${t}</span><b>${v}</b><small>${s}</small>${i < F.length - 1 ? '<i aria-hidden="true"></i>' : ''}</button>`).join('')}</div>
    <div class="cs-tabs pc95-tabs" role="tablist">${PC95_TABS.map(([k, t]) => `<button type="button" role="tab" class="${pc95.tab === k ? 'on' : ''}" aria-selected="${pc95.tab === k}" onclick="pc95.tab='${k}';renderPoscosecha95()">${t}</button>`).join('')}</div>
    <div class="cs-bar"><div class="chip-row" style="margin:0">${pc95.tab === 'beneficio' || pc95.tab === 'cadena' ? `<select onchange="csSt.anio=this.value;renderPoscosecha95()" aria-label="Año">${anios.map(a => `<option ${a === csSt.anio ? 'selected' : ''}>${a}</option>`).join('')}</select>` : ''}<span class="hint" style="margin:0">${ayuda}</span></div><div class="mp-actions">${tz ? '<button class="btn ghost small" type="button" onclick="configTaza26()">Costos de la cadena</button>' : ''}<span id="tz-acc95"></span></div></div><div id="pc95-c"></div>`;
  const host = document.getElementById('pc95-c'), acc = document.getElementById('tz-acc95');
  try { ({ cadena: tzResumen, beneficio: renderBeneficio22, calidad: tzCalidad, trilla: tzTrilla, tostion: tzTostion, producto: tzProductos })[pc95.tab](host, acc); } catch (e) { host.innerHTML = `<div class="empty">No se pudo mostrar: ${esc(e.message)}</div>`; dlog('✗ cadena 97: ' + e.message, 'err'); }
  try { host.querySelectorAll('.cs-tabs, .lg-tabs').forEach(b => { if (b.closest('#pc95-c') && [...b.querySelectorAll('button')].some(x => /Pedidos y canales/.test(x.textContent))) b.remove(); }); } catch (e) {} };
if (typeof envolver90 === 'function') renderPoscosecha95 = envolver90(renderPoscosecha95);
/* La vista de pedidos solo muestra lo comercial; si alguien pide una pestaña de la cadena, se abre en su casa */
(function () { const _rt = renderTaza; renderTaza = function () { if (vistaActual === 'taza' && TZ_PROD97[tzSt.tab]) { pc95.tab = TZ_PROD97[tzSt.tab]; tzSt.tab = 'pedidos'; ir('poscosecha'); return; } if (!TZ_COM97.includes(tzSt.tab) && vistaActual === 'taza') tzSt.tab = 'pedidos'; return _rt.apply(this, arguments); }; })();

/* ---------- 3. Cosecha y Tablero sin pantallas repetidas ---------- */
CS_TABS.splice(0, CS_TABS.length, ...CS_TABS.filter(([k]) => k !== 'beneficio'));
(function () { const _r = render; render = function () { if (vistaActual === 'panel' && csSt.tab === 'beneficio') { csSt.tab = 'registros'; pc95.tab = 'beneficio'; ir('poscosecha'); return; } return _r.apply(this, arguments); }; })();
(function () { const i = TB_TABS.findIndex(t => t[0] === 'datos'); if (i >= 0) TB_TABS.splice(i, 1); const a = TB_TABS.find(t => t[0] === 'analisis'); if (a) a[1] = 'Relaciones entre variables'; if (!TB_TABS.some(t => t[0] === tbTab)) tbTab = 'resumen'; })();
masVistas43 = function () { const v = document.querySelector('#view-tablero .v43-mas'); if (v) v.remove(); };

/* ---------- 4. Cifras que cuadran: una sola definición de venta y resultado de gestión frente al contable ---------- */
/* Ingreso por venta = kilos × precio + bonificación − descuentos. La retención en la fuente es un anticipo de impuesto: no resta ingreso. */
function ingresoVenta97(v) { return n0(v.kg) * n0(v.precio) + n0(v.bonificacion) - n0(v.descuentos); }
(function () { const _m = tbMetricas; tbMetricas = function (r, opt) { const m = _m.apply(this, arguments); try { const ing = m.ven.reduce((s, v) => s + ingresoVenta97(v), 0); const d = ing - m.ingresos; if (Math.abs(d) > 0.5) { m.ingresos = ing; m.margen += d; m.ingresoEco += d; m.resultadoEco += d; m.precioCarga = m.kgVend ? ing / m.kgVend * 125 : 0; } } catch (e) {} return m; }; })();
function conciliacion97() { if (typeof tbSt === 'undefined' || tbSt.finca !== 'todas') return null; const r = tbRango(tbSt.periodo); let m, er; try { m = tbMetricas(r); er = estadoResultados(r.desde, r.hasta); } catch (e) { return null; }
  let ventasProd = 0; try { ventasProd = Math.max(0, er.ingresos - m.ingresos); } catch (e) {} return { r, m, er, ventasProd }; }
(function () { const _t = renderTablero; renderTablero = function () { const res = _t.apply(this, arguments); try { decorarTablero97(); } catch (e) { dlog('✗ tablero 97: ' + e.message, 'err'); } return res; }; })();
function decorarTablero97() { const C = conciliacion97(); if (!C) return; const { m, er } = C;
  document.querySelectorAll('#view-tablero .kpi').forEach(k => { const l = k.querySelector('.kpi-l'); if (!l) return; const s = k.querySelector('.kpi-s');
    if (/^Ingresos por ventas/.test(l.textContent)) { l.textContent = 'Ventas de pergamino y verde'; if (s && !s.querySelector('.c97')) s.insertAdjacentHTML('beforeend', `<span class="c97">Ventas netas contables ${fmtPesoCorto(er.ingresos)}${C.ventasProd > 1 ? ' · incluye ' + fmtPesoCorto(C.ventasProd) + ' de café tostado y otros' : ''}</span>`); }
    if (/^Resultado económico/.test(l.textContent)) { l.textContent = 'Resultado de gestión'; if (s && !s.querySelector('.c97')) s.insertAdjacentHTML('beforeend', `<button type="button" class="c97 link" onclick="explicar97()">Contable: ${fmtPesoCorto(er.antes)} antes de impuestos · por qué difieren</button>`); } }); }
function explicar97() { const C = conciliacion97(); if (!C) return; const { m, er, r } = C; const f = v => fmtPesoCorto(v);
  const filas = [['Ventas de pergamino y verde', m.ingresos, er.ventasBrutas - C.ventasProd], ['Ventas de café tostado y otros', 0, C.ventasProd], ['Descuentos y devoluciones', 0, -er.desc], ['Pergamino nuevo en bodega', m.inventarioNuevo, 0], ['Costo del café', -(m.recoleccion + m.labCosto + m.insCosto), -er.costo], ['Nómina fija y depreciación', -(m.nomina + m.deprec), null], ['Gastos de administración y ventas', null, -(er.adm + er.vent)], ['Otros ingresos y financieros', null, er.otrosIng - er.fin]];
  openModal(`<h3>Por qué el Tablero y la Contabilidad dan resultados distintos</h3><p class="hint">Los dos son correctos: miden cosas diferentes del mismo periodo (${fechaCorta(r.desde)} al ${fechaCorta(r.hasta)}). El Tablero mide la <b>gestión de la cosecha</b>; la Contabilidad, el <b>resultado del negocio</b> según las normas contables.</p>
    <div class="tscroll narrow"><table class="dtable c97-t"><thead><tr><th>Concepto</th><th class="num">Gestión (Tablero)</th><th class="num">Contable (Finanzas)</th></tr></thead><tbody>${filas.map(([t, a, b]) => `<tr><td>${t}</td><td class="num">${a == null ? '<span class="tb-na">incluido abajo</span>' : f(a)}</td><td class="num">${b == null ? '<span class="tb-na">incluido arriba</span>' : f(b)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td>Resultado</td><td class="num ${m.resultadoEco < 0 ? 'neg' : 'pos'}">${f(m.resultadoEco)}</td><td class="num ${er.antes < 0 ? 'neg' : 'pos'}">${f(er.antes)}</td></tr></tfoot></table></div>
    <ol class="sv96-l" style="margin-top:14px"><li><b>Costos de producción.</b> La gestión carga en el periodo todo lo que se gastó: recolección, labores, insumos comprados, nómina fija y depreciación. La contabilidad lleva esos costos al inventario de café y solo los reconoce como costo cuando el café se vende; los insumos que siguen en bodega tampoco son costo todavía.</li><li><b>Pergamino sin vender.</b> La gestión lo suma a precio de referencia de la FNC; la contabilidad lo deja en inventario a su costo, sin ganancia.</li><li><b>Café tostado.</b> Las ventas de pedidos y cafetería están en la contabilidad; el Tablero solo mide pergamino y verde.</li></ol>
    <p class="hint">Para decidir sobre la cosecha use el resultado de gestión; para impuestos, bancos y socios, el contable.</p>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button><button class="btn primary" onclick="closeModal();finSt.tab='resumen';ir('finanzas')">Ver la Contabilidad</button></div>`, true); }
/* La Contabilidad muestra de dónde vienen sus ingresos */
(function () { const _f = renderFinanzas; renderFinanzas = function () { const res = _f.apply(this, arguments); try { if (finSt.tab !== 'resumen') return res; const k = [...document.querySelectorAll('#view-finanzas .k19')].find(x => /^Ingresos/.test(((x.querySelector('.k19-l') || {}).textContent || '').trim())); if (!k || k.querySelector('.c97')) return res;
    const an = hoyLocal().slice(0, 4); const per = ventas.filter(v => String(v.fecha).startsWith(an)).reduce((s, v) => s + ingresoVenta97(v), 0); let tos = 0; try { tos = resumenTaza26(an + '-01-01', an + '-12-31').neto || 0; } catch (e) {}
    const ks = k.querySelector('.k19-s'); if (per || tos) (ks || k).insertAdjacentHTML('beforeend', `<small class="c97">pergamino y verde ${fmtCorto(per)}${tos ? ' · café tostado ' + fmtCorto(tos) : ''}</small>`); } catch (e) {} return res; }; })();

/* ---------- 5. Accesos y buscador al día ---------- */
(function () { const _c = catalogoComandos; catalogoComandos = function () { const L = _c.apply(this, arguments); try { const acc = (t, s, fn, ic) => L.push({ sec: 'Ir a', t, s, fn, ic });
  [['cadena', 'Resumen de la cadena'], ['beneficio', 'Beneficio y secado'], ['calidad', 'Calidad y catación'], ['trilla', 'Trilla'], ['tostion', 'Tostión'], ['producto', 'Producto empacado']].forEach(([k, t]) => acc(t, 'Beneficio y transformación', () => { pc95.tab = k; ir('poscosecha'); }, 'i-oper'));
  acc('Por qué difieren el Tablero y la Contabilidad', 'Resultado de gestión frente al contable', () => { ir('tablero'); setTimeout(explicar97, 500); }, 'i-finanzas'); } catch (e) {} return L; }; })();
