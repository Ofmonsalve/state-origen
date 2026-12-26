/* ================= v127 · Ajustes del primer pase: valor del kilo entre días y pases, comida descontada, mensaje del día y liquidación =================
   Salieron al recorrer la app con la guía del primer pase (26 dic):
   1. El valor del kilo escrito en la planilla quedaba fijo aunque después se le pusiera valor al pase; Tarifas solo dejaba poner valor a pases que ya existían.
   2. La planilla del día siguiente mostraba el valor del día anterior mientras cada fila pagaba el del pase.
   3. El mensaje del día por WhatsApp sumaba la comida que da la finca y no restaba la descontada.
   4. La comida descontada solo existía en el acuerdo de cada persona, no en Parámetros de pago (eso se arregla en merge127.py).
   5. Tarifas quedaba lejos y la liquidación semanal se podía hacer en dos lugares.
   6. La liquidación con comida descontada mostraba dos totales sin explicar la diferencia. */

/* ---------- Valor del kilo de un pase que todavía no existe ---------- */
function futuros127() { if (!planConfig.paseFuturo127) planConfig.paseFuturo127 = {}; return planConfig.paseFuturo127; }
function codFuturo127(clave) { const [a, t, n] = clave.split('|'); try { return codCosecha(a, t) + '-P' + String(n).padStart(2, '0'); } catch (e) { return 'Pase ' + n; } }
(function () { const _p = paseTarifa120; paseTarifa120 = function (r) { const p = _p.apply(this, arguments); if (p) return p; try { const k = clavePase(r); const v = n0(futuros127()[k]); if (v) return { tarifaKg120: v, codigo: codFuturo127(k), futuro: true }; } catch (e) {} return null; }; })();
(function () { const _a = asegurarPases; asegurarPases = function () { const r = _a.apply(this, arguments); try { const F = futuros127(); Object.keys(F).forEach(k => { const p = pases.find(x => x.clave === k); if (p) { if (!n0(p.tarifaKg120)) p.tarifaKg120 = n0(F[k]); delete F[k]; } }); } catch (e) {} return r; }; })();
function siguientesPases127() { try { asegurarPases(); } catch (e) {} const an = hoyLocal().slice(0, 4); return ['Principal', 'Secundaria'].map(t => { const ns = pases.filter(p => String(p.anio) === an && p.tipo === t).map(p => n0(p.numero)); const n = ns.length ? Math.max(...ns) + 1 : 1; return { clave: an + '|' + t + '|' + n, tipo: t, n }; }); }
function tarifaFutura127(clave, v) { const n = n0(v); const F = futuros127(); if (n) F[clave] = n; else delete F[clave]; registrarCambio('parametros', 'pases', codFuturo127(clave), 'Edición', 'Valor del kilo del próximo pase ' + (n ? fmt(n) : 'sin valor propio')); guardarEstado(); toast(codFuturo127(clave) + ': ' + (n ? fmt(n) + '/kg desde que empiece' : 'sin valor propio'), 'ok'); }
(function () { const _t = tarifas120; tarifas120 = function (tab) { const r = _t.apply(this, arguments); try { if ((tab || 'pase') !== 'pase') return r; const box = document.querySelector('#modal-box .p120'); if (!box || box.querySelector('.p127-sig')) return r;
  const F = futuros127(); const filas = siguientesPases127().map(s => `<tr><td><b class="mono">${esc(codFuturo127(s.clave))}</b><br><small class="b119-sub">${s.tipo === 'Secundaria' ? 'Próximo pase de la mitaca' : 'Próximo pase de la cosecha principal'}</small></td><td class="num"><input class="p120-in" type="number" min="0" step="10" value="${n0(F[s.clave]) || ''}" placeholder="${num(n0(cfgCosecha().tarifaKg) || ultimaTarifa(s.tipo) || 0)}" onchange="tarifaFutura127('${s.clave}', this.value)"></td></tr>`).join('');
  const html = `<div class="p127-sig"><h4>Antes de empezar un pase</h4><p class="hint">Ponga aquí el valor del kilo del pase que viene. La planilla lo propone desde el primer día y cada pesada lo toma.</p><div class="tscroll narrow"><table class="dtable p120-t"><tbody>${filas}</tbody></table></div></div>`;
  const acc = box.querySelector('.modal-actions'); if (acc) acc.insertAdjacentHTML('beforebegin', html); } catch (e) { dlog('✗ tarifas 127: ' + e.message, 'err'); } return r; }; })();

/* ---------- Al ponerle valor a un pase, ofrecer pasar las pesadas sin pagar que tienen otro valor escrito en la planilla ---------- */
function pendientesDistintas127(p, v) { return regsDePase(p).filter(r => modalidadDe(r) === 'kilo' && !pagoDeRegistro(r) && r.tarifaManual && r.tarifaOrigen127 !== 'persona' && Math.abs(n0(r.tarifa) - v) > 0.5); }
(function () { const _t = tarifaPase120; tarifaPase120 = function (id, v) { const r = _t.apply(this, arguments); try { const p = pases.find(x => x.id === id); const n = n0(v); if (!p || !n) return r; const L = pendientesDistintas127(p, n); if (!L.length) return r;
  const valores = [...new Set(L.map(x => n0(x.tarifa)))].map(x => fmt(x)).join(', '); const kg = L.reduce((s, x) => s + n0(x.kg), 0); const dias = [...new Set(L.map(x => x.fecha))].sort();
  openModal(`<div class="p120"><span class="r118-ant">Pase ${esc(p.codigo || p.numero)}</span><h3>¿Pasar las pesadas sin pagar a ${fmt(n)} el kilo?</h3><p class="hint">${L.length} pesada${L.length > 1 ? 's' : ''} de ${dias.map(d => fechaCorta(d)).join(', ')} (${num(Math.round(kg))} kg) tienen escrito en la planilla ${valores} el kilo. Si las pasa, se les paga ${fmt(n)}; si no, conservan lo escrito. Lo que se escribió para una persona en particular no cambia.</p>
    <div class="modal-actions"><button class="btn ghost" onclick="tarifas120('pase')">Dejarlas como están</button><button class="btn primary" onclick="aplicarPase127('${p.id}', ${n})">Pasarlas a ${fmt(n)}</button></div></div>`, true); } catch (e) { dlog('✗ pase 127: ' + e.message, 'err'); } return r; }; })();
function aplicarPase127(id, v) { const p = pases.find(x => x.id === id); if (!p) return; const L = pendientesDistintas127(p, v); L.forEach(r => { r.tarifaManual = false; r.tarifa = v; r.tarifaOrigen127 = 'pase'; });
  registrarCambio('pase', p.id, p.codigo || 'Pase', 'Edición', L.length + ' pesada(s) sin pagar pasan a ' + fmt(v) + '/kg'); guardarEstado(); toast(L.length + ' pesada' + (L.length > 1 ? 's' : '') + ' a ' + fmt(v) + ' el kilo', 'ok'); tarifas120('pase'); }

/* ---------- La planilla propone el valor del pase o la etapa del día, y dice de dónde sale ---------- */
function valorDiaJ127() { if (!J) return null; try { return fuenteTarifa120({ fecha: J.fecha, tipo: J.tipo, pasada: J.pasada, loteId: J.loteId, modalidad: 'kilo', anio: Number(String(J.fecha).slice(0, 4)) }); } catch (e) { return null; } }
function proponerJ127() { if (!J || J.tarifaTocada || J.modalidad !== 'kilo') return; const f = valorDiaJ127(); if (f && f.v) { J.tarifa = f.v; J.fuente127 = f.t; } else J.fuente127 = n0(J.tarifa) ? 'último valor usado' : ''; }
function fuenteJ127() { if (!J) return ''; if (J.tarifaTocada) { const f = valorDiaJ127(); return 'Escrito hoy' + (f && f.v && Math.abs(f.v - n0(J.tarifa)) > 0.5 ? ' · el ' + f.t + ' vale ' + fmt(f.v) : ''); } return J.fuente127 ? 'Sale del ' + J.fuente127 : 'Sin valor del pase: póngalo en Tarifas'; }
(function () { const _a = abrirJornada44; abrirJornada44 = function () { const r = _a.apply(this, arguments); try { proponerJ127(); pintarJ44(); } catch (e) {} return r; }; })();
(function () { const _s = setJ44; setJ44 = function (k) { if (['tipo', 'fecha', 'pasada'].includes(k) && J) { const r = _s.apply(this, arguments); try { proponerJ127(); pintarJ44(); } catch (e) {} return r; } return _s.apply(this, arguments); }; })();
(function () { const _e = elegirLote44; elegirLote44 = function () { const r = _e.apply(this, arguments); try { proponerJ127(); pintarJ44(); } catch (e) {} return r; }; })();
function tarifasDesdeJ127() { guardarBorrador44(); tarifas120('pase'); }

/* ---------- Liquidación: de los kilos por precio a la recolección ---------- */
(function () { const _d = detalle109; detalle109 = function (tid) { const r = _d.apply(this, arguments); try { const D = definicionCorte109(LQ109.corte, LQ109.ref); const x = liq109(tid, D); const b = document.querySelector('#modal-box .p120-pp'); if (!b || b.querySelector('.p127-cuadre')) return r;
  const kg = x.rp.filter(y => modalidadDe(y) === 'kilo'); const bruto = kg.reduce((s, y) => s + n0(y.kg) * tarifaDe(y), 0); const desc = x.rp.filter(y => y.alimModo === 'descuento').reduce((s, y) => s + alimRegistro(y), 0);
  const din = x.rp.filter(y => alimEnDinero(y)).reduce((s, y) => s + alimRegistro(y), 0); const otros = x.recolPend - (bruto - desc + din);
  if (Math.abs(x.recolPend - bruto) < 0.5) return r;
  const l = (t, v, s) => `<div class="lq109-l p127-l"><span>${t}${s ? `<small>${s}</small>` : ''}</span><b>${v}</b></div>`;
  b.insertAdjacentHTML('beforeend', `<div class="p127-cuadre">${desc ? l('Comida descontada', '−' + fmt(desc), 'la finca da la comida y la cobra') : ''}${din ? l('Comida pagada en dinero', '+' + fmt(din), '') : ''}${Math.abs(otros) > 0.5 ? l('Jornales y otros', fmt(otros), 'lo que no se paga por kilo') : ''}${l('<b>Recolección por pagar</b>', fmt(x.recolPend), '')}</div>`); } catch (e) { dlog('✗ cuadre 127: ' + e.message, 'err'); } return r; }; })();

/* ---------- Un solo lugar para liquidar, y Tarifas a un toque desde Cosecha ---------- */
(function () { const i = CS_TABS.findIndex(t => t[0] === 'liquidacion'); if (i >= 0) CS_TABS[i] = ['liquidacion', 'Liquidaciones'];
  const _b = barraTabsCosecha; barraTabsCosecha = function () { const h = _b.apply(this, arguments); return h.replace(/csSt\.tab='liquidacion';renderCosecha\(\)[^"]*"/, 'irLiquidaciones127()"').replace(/<\/div>\s*$/, `<button type="button" class="p127-tab" onclick="tarifas120('pase')">Tarifas</button></div>`); };
  const _r = renderCosecha; renderCosecha = function () { if (csSt.tab === 'liquidacion') csSt.tab = 'registros'; return _r.apply(this, arguments); }; })();
function irLiquidaciones127() { try { ir('personal'); setTimeout(() => { try { LQ109.corte = 'semana'; LQ109.ref = null; showPer('liquidaciones'); } catch (e) {} }, 60); } catch (e) {} }
