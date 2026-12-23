/* ================= v120 · Formas de pago: por kilo según el pase o la etapa, jornal en mitaca, alimentación y tarifas por labor =================
   Pedido de Omar (23 dic): en la finca se paga de muchas maneras y la app debe llevarlas todas.
   1. Valor del kilo por pase (cada pase de la misma cosecha puede valer distinto) y, dentro del pase, precios por día,
      por lote y por recolector. También por etapa con fechas (inicio, pico, final, repase). Orden de prioridad de una
      pesada: lo escrito a mano > precio del pase para ese recolector > acuerdo de la persona > precio del pase para ese
      lote o día > valor del pase > etapa > valor general. Cada pesada guarda el precio con que se liquidó.
   2. Acuerdo de pago de cada persona (él incluido) por período o por cosecha: por kilo o por jornal, con su valor si es
      distinto, y la alimentación:
        · Incluida: la finca da la comida; es costo de la finca y no se le descuenta.
        · Aparte, se le paga en dinero, además del kilo o del jornal.
        · Aparte, se le descuenta: la finca da la comida y la cobra en la liquidación.
        · Sin alimentación.
      (Jornal con alimentación completa = jornal con alimentación incluida.)
   3. Tarifas por labor: guadaña, motosierra, asesorías… con su valor; la de una persona puede ser propia.
   Las pesadas sin pagar toman el valor vigente; al liquidar se congela en la pesada lo que se pagó.
   Lo que se escribe a mano en la jornada manda sobre todo esto. Todo entra a la liquidación y al costo por kilo. */
const ALIM120 = { especie: 'Incluida: la finca da la comida', dinero: 'Aparte, se le paga en dinero', descuento: 'Aparte, se le descuenta', no: 'Sin alimentación' };
const CICLOS120 = [['', 'Todo el año'], ['Principal', 'Cosecha principal'], ['Secundaria', 'Mitaca o entrecosecha']];
const LABORES_EXTRA120 = ['Guadaña', 'Motosierra', 'Asesoría técnica'];
try { LABORES_EXTRA120.forEach(x => { if (!TIPOS_LABOR.includes(x)) TIPOS_LABOR.splice(TIPOS_LABOR.length - 1, 0, x); }); } catch (e) {}

/* ---------- Datos ---------- */
function etapas120() { if (!planConfig.etapas120) planConfig.etapas120 = []; return planConfig.etapas120; }
function tarLabor120() { if (!planConfig.tarifasLabor120) planConfig.tarifasLabor120 = {}; return planConfig.tarifasLabor120; }
const ciclo120 = t => t === 'Secundaria' ? 'Secundaria' : 'Principal';
const vale120 = (x, fecha, tipo) => (!x.ciclo || x.ciclo === ciclo120(tipo)) && (!x.desde || x.desde <= fecha) && (!x.hasta || x.hasta >= fecha);
function etapaDe120(fecha, tipo) { const L = etapas120().filter(e => vale120(e, fecha, tipo)); return L[L.length - 1] || null; }
function acuerdo120(tid, fecha, tipo) { const t = trabajadores.find(x => x.id === tid); const L = ((t && t.acuerdos120) || []).filter(a => vale120(a, fecha, tipo)); return L[L.length - 1] || null; }
/* Precios dentro de un pase: por día, por lote y por recolector; gana el más específico */
function tramoDe120(pa, r) { const L = (pa.tramos120 || []).filter(t => n0(t.tarifaKg) && (!t.fecha || t.fecha === r.fecha) && (!t.loteId || t.loteId === r.loteId) && (!t.trabajadorId || t.trabajadorId === r.trabajadorId));
  const w = t => (t.trabajadorId ? 4 : 0) + (t.loteId ? 2 : 0) + (t.fecha ? 1 : 0); return L.sort((a, b) => w(b) - w(a))[0] || null; }
function paseTarifa120(r) { try { const p = paseDe(r); return p && n0(p.tarifaKg120) ? p : null; } catch (e) { return null; } }
/* De dónde sale el valor del kilo de una pesada */
function fuenteTarifa120(r) {
  if (!r || !r.fecha || r.modalidad && r.modalidad !== 'kilo') return null; if (r.tarifaManual) return { v: n0(r.tarifa), t: 'escrito a mano' };
  const a = acuerdo120(r.trabajadorId, r.fecha, r.tipo);
  let pa = null; try { pa = paseDe(r); } catch (e) {} const tr = pa ? tramoDe120(pa, r) : null;
  if (tr && tr.trabajadorId) return { v: n0(tr.tarifaKg), t: 'precio del pase para esta persona' };
  if (a && a.modalidad === 'kilo' && n0(a.tarifaKg)) return { v: n0(a.tarifaKg), t: 'acuerdo de la persona' };
  if (tr) return { v: n0(tr.tarifaKg), t: 'precio del pase' + (tr.loteId ? ' en ' + nombreLote(tr.loteId) : '') + (tr.fecha ? ' el ' + fechaCorta(tr.fecha) : '') };
  const p = paseTarifa120(r); if (p) return { v: n0(p.tarifaKg120), t: 'pase ' + (p.codigo || p.numero) };
  const e = etapaDe120(r.fecha, r.tipo); if (e && n0(e.tarifaKg)) return { v: n0(e.tarifaKg), t: 'etapa ' + e.nombre };
  return null;
}
(function () { const _t = tarifaDe; tarifaDe = function (r) { try { if (r && r.fecha && !(typeof pagoDeRegistro === 'function' && pagoDeRegistro(r))) { const f = fuenteTarifa120(r); if (f && f.v) return f.v; } } catch (e) {} return _t.apply(this, arguments); }; })();
/* Alimentación que se descuenta: la finca da la comida y la cobra */
(function () { const _p = pagoRegistro; pagoRegistro = function (r) { const v = _p.apply(this, arguments); return r && r.alimModo === 'descuento' ? v - alimRegistro(r) : v; }; })();
(function () { const _c = costoRegistro; costoRegistro = function (r) { const v = _c.apply(this, arguments); return r && r.alimModo === 'descuento' ? v - alimRegistro(r) : v; }; })();
(function () { const _e = alimEnDinero; alimEnDinero = function (r) { return r && r.alimModo === 'descuento' ? false : _e.apply(this, arguments); }; })();
/* Al liquidar, cada pesada guarda el valor con que se pagó */
function congelar120(tid) { registros.filter(r => r.trabajadorId === tid && !pagoDeRegistro(r)).forEach(r => { const f = fuenteTarifa120(r); if (f && f.v && !r.tarifaManual) { r.tarifa = f.v; r.tarifaFuente120 = f.t; } }); }
(function () { const _a = pagar109; pagar109 = function (tid) { try { congelar120(tid); } catch (e) {} return _a.apply(this, arguments); }; })();
(function () { const _a = confirmarLiquidar22; confirmarLiquidar22 = function (tid) { try { congelar120(tid); } catch (e) {} return _a.apply(this, arguments); }; })();

/* La jornada de cosecha propone a cada persona su acuerdo y el valor del pase o la etapa */
(function () { const _r = regPersona44; regPersona44 = function (p) { const r = _r.apply(this, arguments); try { if (!J) return r; const t = typeof trabajadorDePersonaSinCrear === 'function' ? trabajadorDePersonaSinCrear(p.pid) : null; const tid = t && t.id;
  const a = tid ? acuerdo120(tid, J.fecha, J.tipo) : null; if (a && p.modalidad == null && r.modalidad !== 'nomina') { r.modalidad = a.modalidad; if (a.modalidad === 'jornal' && n0(a.valorJornal)) r.valorJornal = n0(a.valorJornal); if (a.alim) { r.alim = a.alim !== 'no'; r.alimModo = a.alim === 'no' ? null : a.alim; if (n0(a.alimValor)) r.alimValor = n0(a.alimValor); } r.acuerdo120 = a.id; }
  if (r.modalidad === 'kilo' && p.tarifa == null && !J.tarifaTocada) { const f = fuenteTarifa120({ fecha: J.fecha, tipo: J.tipo, pasada: J.pasada, loteId: J.loteId, trabajadorId: tid, modalidad: 'kilo', anio: Number(String(J.fecha).slice(0, 4)) }); if (f && f.v) r.tarifa = f.v; } } catch (e) {} return r; }; })();

/* ---------- Tarifas de la finca: kilo por pase y por etapa, y valor por labor ---------- */
function tarifas120(tab) {
  const an = hoyLocal().slice(0, 4); const ps = (pases || []).filter(p => String(p.anio) === an || regsDePase(p).some(r => String(r.fecha).slice(0, 4) === an)).sort((a, b) => String(a.tipo).localeCompare(String(b.tipo)) || n0(a.numero) - n0(b.numero));
  const gen = n0(cfgCosecha().tarifaKg); const jor = n0(cfgCosecha().valorJornal); tab = tab || 'pase';
  const seg = [['pase', 'Kilo por pase'], ['etapa', 'Kilo por etapa'], ['labor', 'Por labor']].map(([k, t]) => `<button type="button" class="${k === tab ? 'on' : ''}" onclick="tarifas120('${k}')">${t}</button>`).join('');
  const cuerpo = tab === 'pase' ? (ps.length ? `<div class="tscroll narrow"><table class="dtable p120-t"><thead><tr><th>Pase</th><th>Fechas</th><th class="num">Kilos</th><th class="num">Valor del kilo del pase</th></tr></thead><tbody>${ps.map(p => { const rs = regsDePase(p); const f = rs.map(r => r.fecha).sort(); return `<tr><td><b class="mono">${esc(p.codigo || 'Pase ' + p.numero)}</b><br><small class="b119-sub">${esc(cicloTxt109(p.tipo))} · pase ${esc(String(p.numero))}</small></td><td>${f.length ? fechaCorta(f[0]) + (f.length > 1 ? ' a ' + fechaCorta(f[f.length - 1]) : '') : '—'}</td><td class="num">${num(Math.round(rs.reduce((s, r) => s + n0(r.kg), 0)))}</td><td class="num"><input class="p120-in" type="number" min="0" step="10" value="${n0(p.tarifaKg120) || ''}" placeholder="${gen ? num(gen) : 'Sin valor'}" onchange="tarifaPase120('${p.id}',this.value)"><br><button type="button" class="link p120-tr" onclick="tramos120('${p.id}')">${(p.tramos120 || []).length ? (p.tramos120.length + ' precio' + (p.tramos120.length > 1 ? 's' : '') + ' dentro del pase') : 'Precios dentro del pase'}</button></td></tr>`; }).join('')}</tbody></table></div><p class="hint">Cada pesada toma el valor de su pase. Vacío: usa la etapa o el valor general${gen ? ' (' + fmt(gen) + '/kg)' : ''}.</p>` : '<div class="empty">Aún no hay pases este año.</div>')
    : tab === 'etapa' ? `<div class="p120-lista">${etapas120().map(e => `<div class="p120-f"><b>${esc(e.nombre)}</b><span>${esc((CICLOS120.find(c => c[0] === (e.ciclo || '')) || [])[1] || '')} · ${e.desde ? fechaCorta(e.desde) : 'desde siempre'} a ${e.hasta ? fechaCorta(e.hasta) : 'sin fin'}</span><em>${fmt(e.tarifaKg)}/kg</em><button class="btn danger-ghost" aria-label="Quitar" onclick="quitarEtapa120('${e.id}')">✕</button></div>`).join('') || '<p class="hint">Aún no hay etapas.</p>'}</div>
      <div class="fgrid c3 p120-nueva"><label class="f">Etapa<select id="e120-n">${['Inicio', 'Pico', 'Final', 'Repase', 'Graneo'].map(x => `<option>${x}</option>`).join('')}</select></label><label class="f">Cosecha<select id="e120-c">${CICLOS120.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label><label class="f">Valor del kilo ($)<input id="e120-v" type="number" min="0" step="10"></label>
        <label class="f">Desde<input id="e120-d" type="date"></label><label class="f">Hasta<input id="e120-h" type="date"></label><div class="f p120-btn"><button class="btn primary" onclick="nuevaEtapa120()">Agregar etapa</button></div></div><p class="hint">Si un pase tiene su propio valor, ese manda sobre la etapa.</p>`
    : `<div class="tscroll narrow"><table class="dtable p120-t"><thead><tr><th>Labor</th><th class="num">Valor del jornal o de la visita</th></tr></thead><tbody>${[...new Set(LABORES_EXTRA120.concat(TIPOS_LABOR.filter(x => x !== 'Otro')))].map(x => `<tr><td><b>${esc(x)}</b></td><td class="num"><input class="p120-in" type="number" min="0" step="1000" value="${n0(tarLabor120()[x]) || ''}" placeholder="${num(jor)}" onchange="tarifaLabor120(${esc(JSON.stringify(x))},this.value)"></td></tr>`).join('')}</tbody></table></div><p class="hint">Vacío: el jornal general de ${fmt(jor)}. Una persona puede tener su propio valor en su acuerdo de pago.</p>`;
  openModal(`<div class="p120"><span class="r118-ant">Cómo se paga</span><h3>Tarifas de la finca</h3><nav class="lq109-seg p120-seg">${seg}</nav>${cuerpo}<div class="modal-actions"><button class="btn primary" onclick="closeModal();renderTodo()">Listo</button></div></div>`, true);
}
function tarifaPase120(id, v) { const p = pases.find(x => x.id === id); if (!p) return; const n = n0(v); if (n) p.tarifaKg120 = n; else delete p.tarifaKg120; registrarCambio('pase', p.id, p.codigo || 'Pase', 'Edición', 'Valor del kilo ' + (n ? fmt(n) : 'sin valor propio')); guardarEstado(); toast((p.codigo || 'Pase') + ': ' + (n ? fmt(n) + '/kg' : 'sin valor propio'), 'ok'); }
function nuevaEtapa120() { const g = i => (document.getElementById(i) || {}).value; const v = n0(g('e120-v')); if (!v) { toast('Escriba el valor del kilo.', 'err'); return; } const e = { id: uid('et'), nombre: g('e120-n'), ciclo: g('e120-c') || '', tarifaKg: v, desde: g('e120-d') || null, hasta: g('e120-h') || null };
  if (e.desde && e.hasta && e.hasta < e.desde) { toast('La fecha final va después de la inicial.', 'err'); return; } etapas120().push(e); registrarCambio('parametros', 'etapas', 'Etapa ' + e.nombre, 'Creación', fmt(v) + '/kg'); guardarEstado(); tarifas120('etapa'); }
function quitarEtapa120(id) { planConfig.etapas120 = etapas120().filter(e => e.id !== id); guardarEstado(); tarifas120('etapa'); }
function tarifaLabor120(tipo, v) { const n = n0(v); if (n) tarLabor120()[tipo] = n; else delete tarLabor120()[tipo]; guardarEstado(); toast(tipo + ': ' + (n ? fmt(n) : 'jornal general'), 'ok'); }
function valorLaborDe120(tid, tipo) { const t = trabajadores.find(x => x.id === tid); const own = t && t.tarifasLabor120 && n0(t.tarifasLabor120[tipo]); return own || n0(tarLabor120()[tipo]) || n0(cfgCosecha().valorJornal); }
/* El formulario de labor propone el valor de esa labor (o el propio de la persona) */
(function () { const _f = formLabor109; formLabor109 = function (id) { const r = _f.apply(this, arguments); try { const v = document.getElementById('lb109-v'), p = document.getElementById('lb109-p'), t = document.getElementById('lb109-t'); if (!v || !p || !t) return r; let tocado = !!id;
  v.addEventListener('input', () => { tocado = true; }); const pon = () => { if (tocado || document.getElementById('lb109-fm').value === 'contrato') return; v.value = valorLaborDe120(p.value, t.value); valorLabor109Form(); };
  p.addEventListener('change', pon); t.addEventListener('change', pon); pon(); } catch (e) {} return r; }; })();

/* ---------- Acuerdo de pago de cada persona ---------- */
function acuerdos120(tid) {
  const t = trabajadores.find(x => x.id === tid); if (!t) return; const L = t.acuerdos120 || []; const own = t.tarifasLabor120 || {};
  const txt = a => `${a.modalidad === 'jornal' ? 'Jornal' + (n0(a.valorJornal) ? ' de ' + fmt(a.valorJornal) : ' general') : 'Por kilo' + (n0(a.tarifaKg) ? ' a ' + fmt(a.tarifaKg) : ', al valor del pase o la etapa')} · alimentación ${esc((ALIM120[a.alim] || ALIM120.especie).toLowerCase())}${n0(a.alimValor) ? ' (' + fmt(a.alimValor) + ')' : ''}`;
  openModal(`<div class="p120"><span class="r118-ant">${esc(t.nombre)} · ${esc(codPersona(t))}</span><h3>Acuerdo de pago</h3><p class="hint">Cómo se le paga en cada cosecha o período. La jornada lo propone solo; lo que escriba a mano en la jornada manda.</p>
    <div class="p120-lista">${L.map(a => `<div class="p120-f"><b>${esc((CICLOS120.find(c => c[0] === (a.ciclo || '')) || [])[1])}</b><span>${txt(a)}${a.desde || a.hasta ? ' · ' + (a.desde ? fechaCorta(a.desde) : '') + ' a ' + (a.hasta ? fechaCorta(a.hasta) : 'sin fin') : ''}</span><button class="btn danger-ghost" aria-label="Quitar" onclick="quitarAcuerdo120('${tid}','${a.id}')">✕</button></div>`).join('') || '<p class="hint">Sin acuerdo propio: se le paga con los valores de la finca.</p>'}</div>
    <div class="p120-nueva"><h4>Agregar</h4><div class="fgrid c3"><label class="f">Para<select id="a120-c">${CICLOS120.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label>
      <label class="f">Se le paga<select id="a120-m" onchange="document.getElementById('a120-kw').hidden=this.value!=='kilo';document.getElementById('a120-jw').hidden=this.value!=='jornal'"><option value="kilo">Por kilo</option><option value="jornal">Por día o jornal</option></select></label>
      <label class="f" id="a120-kw">Valor del kilo ($, opcional)<input id="a120-k" type="number" min="0" step="10" placeholder="El del pase o la etapa"></label><label class="f" id="a120-jw" hidden>Valor del jornal ($)<input id="a120-j" type="number" min="0" step="1000" placeholder="${num(n0(cfgCosecha().valorJornal))}"></label>
      <label class="f">Alimentación<select id="a120-a">${Object.entries(ALIM120).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><label class="f">Valor de la alimentación por día ($)<input id="a120-av" type="number" min="0" step="500" placeholder="${num(n0(cfgCosecha().alimentacion))}"></label>
      <label class="f">Desde (opcional)<input id="a120-d" type="date"></label><label class="f">Hasta (opcional)<input id="a120-h" type="date"></label></div>
      <h4 style="margin-top:14px">Valores propios por labor (opcional)</h4><div class="fgrid c3">${LABORES_EXTRA120.map(x => `<label class="f">${esc(x)} ($)<input data-l120="${esc(x)}" type="number" min="0" step="1000" value="${n0(own[x]) || ''}" placeholder="${num(valorLaborDe120('', x))}"></label>`).join('')}</div></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button><button class="btn primary" onclick="guardarAcuerdo120('${tid}')">Guardar</button></div></div>`, true);
}
async function guardarAcuerdo120(tid) {
  const t = trabajadores.find(x => x.id === tid); if (!t) return; const g = i => (document.getElementById(i) || {}).value; const m = g('a120-m');
  const own = {}; document.querySelectorAll('[data-l120]').forEach(i => { if (n0(i.value)) own[i.dataset.l120] = n0(i.value); }); t.tarifasLabor120 = own;
  const quiere = n0(g('a120-k')) || n0(g('a120-j')) || g('a120-a') !== 'especie' || g('a120-c') || g('a120-d') || g('a120-h') || m === 'jornal' || n0(g('a120-av'));
  if (quiere) { const a = { id: uid('ac'), ciclo: g('a120-c') || '', modalidad: m, tarifaKg: m === 'kilo' ? n0(g('a120-k')) || null : null, valorJornal: m === 'jornal' ? n0(g('a120-j')) || null : null, alim: g('a120-a'), alimValor: n0(g('a120-av')) || null, desde: g('a120-d') || null, hasta: g('a120-h') || null, creado: ahoraISO() };
    if (a.desde && a.hasta && a.hasta < a.desde) { toast('La fecha final va después de la inicial.', 'err'); return; } t.acuerdos120 = (t.acuerdos120 || []).concat([a]);
    registrarCambio('trabajador', t.id, t.nombre, 'Edición', 'Acuerdo de pago: ' + (a.modalidad === 'jornal' ? 'jornal' : 'por kilo') + ' · ' + (CICLOS120.find(c => c[0] === a.ciclo) || [])[1] + ' · alimentación ' + ALIM120[a.alim].toLowerCase(), { trabajadorId: t.id }); }
  await guardarEstado(); acuerdos120(tid); toast('Acuerdo guardado', 'ok');
}
async function quitarAcuerdo120(tid, id) { const t = trabajadores.find(x => x.id === tid); if (!t) return; t.acuerdos120 = (t.acuerdos120 || []).filter(a => a.id !== id); await guardarEstado(); acuerdos120(tid); }

/* ---------- Personal: tarjeta «Cómo se paga» y botón de acuerdo en cada persona ---------- */
function tarjetaPagos120() { const n = etapas120().length, np = (pases || []).filter(p => n0(p.tarifaKg120)).length, nl = Object.keys(tarLabor120()).length, na = trabajadores.filter(t => (t.acuerdos120 || []).length).length;
  return `<section class="d118 p120-card"><div class="d118-h"><div><span class="r118-ant">Cómo se paga</span><h4>Tarifas y acuerdos</h4><p>${np ? np + ' pase' + (np > 1 ? 's' : '') + ' con valor del kilo' : 'Valor del kilo general'}${n ? ' · ' + n + ' etapa' + (n > 1 ? 's' : '') : ''} · ${nl ? nl + ' labor' + (nl > 1 ? 'es' : '') + ' con valor propio' : 'labores al jornal general'} · ${na ? na + ' persona' + (na > 1 ? 's' : '') + ' con acuerdo' : 'sin acuerdos por persona'}</p></div><button class="btn ghost small" onclick="tarifas120()">Tarifas</button></div></section>`; }
(function () { const _d = deco118; deco118 = function () { const r = _d.apply(this, arguments); try { const h = document.getElementById('d118-host'); if (h && !h.querySelector('.p120-card')) h.insertAdjacentHTML('beforeend', tarjetaPagos120());
  const host = document.getElementById('lista-trabajadores'); host && host.querySelectorAll(':scope > .worker-card').forEach(c => { const tid = c.dataset.tid; const acc = c.querySelector('.worker-actions'); if (tid && acc && !acc.querySelector('.b120')) { const t = trabajadores.find(x => x.id === tid); acc.insertAdjacentHTML('beforeend', `<button class="btn ghost small b120" onclick="acuerdos120('${tid}')">Acuerdo de pago${t && (t.acuerdos120 || []).length ? ' (' + t.acuerdos120.length + ')' : ''}</button>`); } }); } catch (e) {} return r; }; })();

/* ---------- Liquidación: de dónde sale cada valor ---------- */
(function () { const _l = lineasDetalle109; lineasDetalle109 = function (x) { const R = _l.apply(this, arguments); try { const porDia = new Map(); x.rp.forEach(r => { const f = fuenteTarifa120(r); const o = porDia.get(r.fecha) || { t: new Set(), al: 0 }; if (f && f.v && modalidadDe(r) === 'kilo') o.t.add(fmt(f.v) + '/kg · ' + f.t); else if (modalidadDe(r) === 'kilo') o.t.add(fmt(tarifaDe(r)) + '/kg'); else o.t.add(txtPagoReg(r)); if (r.alim) o.al += (r.alimModo === 'descuento' ? -1 : alimEnDinero(r) ? 1 : 0) * alimRegistro(r); porDia.set(r.fecha, o); });
  R.forEach(l => { if (l.g !== 'Recolección') return; const f = [...porDia.keys()].find(k => l.c.endsWith(fechaCorta(k))); const o = f && porDia.get(f); if (o) l.d += ' · ' + [...o.t].join(', ') + (o.al ? (o.al < 0 ? ' · comida −' + fmt(-o.al) : ' · comida +' + fmt(o.al)) : ''); }); } catch (e) {} return R; }; })();


/* ---------- Precios dentro de un pase ---------- */
function tramos120(pid) {
  const p = pases.find(x => x.id === pid); if (!p) return; const rs = regsDePase(p); const fechas = [...new Set(rs.map(r => r.fecha))].sort(); const ls = [...new Set(rs.map(r => r.loteId))].filter(Boolean); const ts = [...new Set(rs.map(r => r.trabajadorId))].filter(Boolean);
  const T = p.tramos120 || []; const desc = t => [t.fecha ? fechaCorta(t.fecha) : '', t.loteId ? nombreLote(t.loteId) : '', t.trabajadorId ? nombreTrabajador(t.trabajadorId) : ''].filter(Boolean).join(' · ') || 'Todo el pase';
  const kgDe = t => rs.filter(r => (!t.fecha || r.fecha === t.fecha) && (!t.loteId || r.loteId === t.loteId) && (!t.trabajadorId || r.trabajadorId === t.trabajadorId)).reduce((s, r) => s + n0(r.kg), 0);
  openModal(`<div class="p120"><span class="r118-ant">Pase ${esc(p.codigo || p.numero)} · ${esc(cicloTxt109(p.tipo))}</span><h3>Precios dentro del pase</h3><p class="hint">El pase vale ${n0(p.tarifaKg120) ? fmt(p.tarifaKg120) + '/kg' : 'lo de la etapa o el valor general'}. Aquí cambia el precio para un día, un lote o un recolector; si varios aplican, gana el más específico.</p>
    <div class="p120-lista">${T.map(t => `<div class="p120-f"><b>${esc(desc(t))}</b><span>${num(Math.round(kgDe(t)))} kg en el pase</span><em>${fmt(t.tarifaKg)}/kg</em><button class="btn danger-ghost" aria-label="Quitar" onclick="quitarTramo120('${pid}','${t.id}')">✕</button></div>`).join('') || '<p class="hint">Todo el pase va al mismo precio.</p>'}</div>
    <div class="p120-nueva"><h4>Agregar un precio</h4><div class="fgrid c2"><label class="f">Día<select id="tr120-f"><option value="">Todos los días</option>${fechas.map(f => `<option value="${f}">${esc(diaSemana(f))} ${fechaCorta(f)}</option>`).join('')}</select></label>
      <label class="f">Lote<select id="tr120-l"><option value="">Todos los lotes</option>${ls.map(id => `<option value="${id}">${esc(nombreLote(id))}</option>`).join('')}</select></label>
      <label class="f">Recolector<select id="tr120-t"><option value="">Todos</option>${ts.map(id => `<option value="${id}">${esc(nombreTrabajador(id))}</option>`).join('')}</select></label>
      <label class="f">Valor del kilo ($)<input id="tr120-v" type="number" min="0" step="10"></label></div></div>
    <div class="modal-actions"><button class="btn ghost" onclick="tarifas120('pase')">Volver</button><button class="btn primary" onclick="nuevoTramo120('${pid}')">Agregar</button></div></div>`, true);
}
function nuevoTramo120(pid) { const p = pases.find(x => x.id === pid); if (!p) return; const g = i => (document.getElementById(i) || {}).value; const v = n0(g('tr120-v')); if (!v) { toast('Escriba el valor del kilo.', 'err'); return; }
  const t = { id: uid('tr'), fecha: g('tr120-f') || null, loteId: g('tr120-l') || null, trabajadorId: g('tr120-t') || null, tarifaKg: v }; if (!t.fecha && !t.loteId && !t.trabajadorId) { tarifaPase120(pid, v); return tramos120(pid); }
  p.tramos120 = (p.tramos120 || []).concat([t]); registrarCambio('pase', p.id, p.codigo || 'Pase', 'Edición', 'Precio dentro del pase: ' + fmt(v) + '/kg'); guardarEstado(); tramos120(pid); }
function quitarTramo120(pid, id) { const p = pases.find(x => x.id === pid); if (!p) return; p.tramos120 = (p.tramos120 || []).filter(t => t.id !== id); guardarEstado(); tramos120(pid); }

/* ---------- La liquidación muestra los kilos por precio (kilos × valor en cada tramo) ---------- */
function porPrecio120(rs) { const m = new Map(); rs.filter(r => modalidadDe(r) === 'kilo').forEach(r => { const v = tarifaDe(r); const f = fuenteTarifa120(r); const k = String(v); const o = m.get(k) || { v, kg: 0, t: new Set() }; o.kg += n0(r.kg); o.t.add(f ? f.t : (r.tarifaFuente120 || 'valor general')); m.set(k, o); }); return [...m.values()].sort((a, b) => b.kg - a.kg); }
(function () { const _d = detalle109; detalle109 = function (tid) { const r = _d.apply(this, arguments); try { const D = definicionCorte109(LQ109.corte, LQ109.ref); const x = liq109(tid, D); const P = porPrecio120(x.rp); const c = document.querySelector('#modal-box .lq109-cuerpo');
  if (c && P.length) c.insertAdjacentHTML('afterbegin', `<div class="lq109-g p120-pp"><h5>Kilos por precio<span>${fmt(P.reduce((s, o) => s + o.kg * o.v, 0))}</span></h5>${P.map(o => `<div class="lq109-l"><span>${num(redondear(o.kg, 1))} kg × ${fmt(o.v)}<small>${esc([...o.t].join(', '))}</small></span><b>${fmt(o.kg * o.v)}</b></div>`).join('')}</div>`); } catch (e) {} return r; }; })();
