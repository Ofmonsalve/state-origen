/* ================= v118 · El propietario con dos papeles y la mano de obra familiar =================
   El dueño se registra una sola vez, como una persona, con uno o los dos papeles:
   1. Propietario y director: su gestión y administración van como administración de la finca. No entra en
      liquidaciones. Si quiere, le asigna un valor mensual: cada mes entra al costo de producción (cuenta 7335,
      repartido por lotes como los costos comunes) contra su capital (3105), sin salida de caja.
   2. Trabajador: sus kilos y sus jornales se registran como los de cualquier recolector, a la misma tarifa, y se
      liquidan con pago normal (pedido de Omar, 23 dic). Si un día prefiere no pagarse, puede elegir mano de obra
      familiar: queda con comprobante, entra al costo por kilo y no sale dinero de caja (se abona a su capital, 3105).
   3. La ficha del propietario en Predio queda enlazada con su registro en Personal: una sola persona en toda la app.
   Cualquier otra persona de la familia puede marcarse también como mano de obra familiar.
   Los datos nuevos viven en la ficha de la persona: propietario118 { director, trabajador, pago, valorMes, desde, legalId } y familiar118;
   la ficha de Predio guarda trabajadorId118. */
const MEDIO_FAM118 = 'Mano de obra familiar';
try { CTA_MEDIO[MEDIO_FAM118] = '3105'; } catch (e) {}

/* ---------- Datos ---------- */
function dueno118() { return trabajadores.find(t => t.propietario118 && (t.propietario118.director || t.propietario118.trabajador)) || null; }
function esFam118(tid) { const t = trabajadores.find(x => x.id === tid); return !!(t && (t.familiar118 || (t.propietario118 && t.propietario118.trabajador && t.propietario118.pago === 'familiar'))); }
function tarifaComun118() { const c = new Map(); trabajadores.filter(t => !esFam118(t.id) && n0(t.tarifaPorKg) && (typeof activo !== 'function' || activo(t))).forEach(t => c.set(n0(t.tarifaPorKg), (c.get(n0(t.tarifaPorKg)) || 0) + 1));
  const top = [...c.entries()].sort((a, b) => b[1] - a[1])[0]; return top ? top[0] : n0((cfgCosecha() || {}).tarifaKg || (cfgCosecha() || {}).tarifa); }
function valorPersona118(tid, an) { const rs = registros.filter(r => r.trabajadorId === tid && esPagable(r) && (!an || String(r.fecha).slice(0, 4) === an)); const ls = (typeof laboresPersona109 === 'function' ? laboresPersona109(tid) : []).filter(l => !an || String(l.fecha).slice(0, 4) === an);
  return { kg: rs.reduce((s, r) => s + n0(r.kg), 0), recol: rs.reduce((s, r) => s + pagoRegistro(r), 0), jornales: ls.filter(l => (l.unidad || 'jornal') === 'jornal').reduce((s, l) => s + n0(l.cantidad), 0) + rs.filter(r => modalidadDe(r) === 'jornal').length, otras: ls.reduce((s, l) => s + valorLabor109(l), 0), nLab: ls.length }; }
/* Costo de recolección por kilo del año, con y sin la mano de obra familiar */
function costoKgReal118(an) { const rs = registros.filter(r => String(r.fecha).slice(0, 4) === an); const kg = rs.reduce((s, r) => s + n0(r.kg), 0); if (!kg) return null;
  const tot = rs.reduce((s, r) => s + costoRegistro(r), 0), fam = rs.filter(r => esFam118(r.trabajadorId)).reduce((s, r) => s + costoRegistro(r), 0); return { kg, real: tot / kg, sinFam: (tot - fam) / kg, fam }; }
function mesesAdmin118(P) { if (!P || !P.director || !n0(P.valorMes)) return 0; const d = P.desde || hoyLocal().slice(0, 7), h = hoyLocal().slice(0, 7); const an = h.slice(0, 4); const ini = d > an + '-01' ? d : an + '-01'; if (ini > h) return 0;
  return (Number(h.slice(0, 4)) - Number(ini.slice(0, 4))) * 12 + Number(h.slice(5, 7)) - Number(ini.slice(5, 7)) + 1; }

/* ---------- Registro único con dos papeles ---------- */
function registro118(tid) {
  const t = tid ? trabajadores.find(x => x.id === tid) : dueno118(); const P = (t && t.propietario118) || { director: true, trabajador: true };
  const f0 = (fincas || [])[0] || {}; const tc = tarifaComun118(); const jor = n0((cfgCosecha() || {}).valorJornal);
  const otros = trabajadores.filter(x => !t || x.id !== t.id).filter(x => typeof activo !== 'function' || activo(x));
  const emps = (empleados || []).filter(e => !trabajadores.some(x => x.empleadoId === e.id));
  const elegir = t ? '' : `<label class="f" style="grid-column:1/-1">¿Ya está en la app?<select id="r118-q" onchange="elegir118(this.value)"><option value="">No, soy una persona nueva</option>${otros.length ? `<optgroup label="Recolectores y jornaleros">${otros.map(x => `<option value="t:${x.id}">${esc(x.nombre)}</option>`).join('')}</optgroup>` : ''}${emps.length ? `<optgroup label="Nómina">${emps.map(e => `<option value="e:${e.id}">${esc(e.nombre)}${e.cargo ? ' · ' + esc(e.cargo) : ''}</option>`).join('')}</optgroup>` : ''}</select><small class="r118-ayuda">Si ya aparece, elíjase para no quedar repetido.</small></label>`;
  openModal(`<div class="r118">
    <span class="r118-ant">Una sola persona, dos papeles</span><h3>${t ? 'Sus papeles en la finca' : 'Regístrese una sola vez'}</h3>
    <p class="hint">Queda una ficha con su nombre y su código. Usted decide qué papeles tiene.</p>
    <input type="hidden" id="r118-id" value="${t ? t.id : ''}"><input type="hidden" id="r118-emp" value="${t && t.empleadoId ? t.empleadoId : ''}">
    <div class="fgrid c2">${elegir}
      <label class="f" style="grid-column:1/-1">Nombre<input id="r118-n" oninput="papeles118()" value="${esc(t ? t.nombre : (f0.propietario || ''))}" placeholder="Nombre completo"></label>
      <label class="f">Cédula<input id="r118-d" inputmode="numeric" oninput="papeles118()" value="${esc(t ? docPersona(t) : '')}"></label>
      <label class="f">Teléfono<input id="r118-t" inputmode="tel" value="${esc(t && t.telefono || '')}"></label></div>
    <div class="r118-papel">
      <label class="r118-sw"><input type="checkbox" id="r118-dir" ${P.director ? 'checked' : ''} onchange="papeles118()"><span><b>Propietario y director</b><small>Su gestión y administración van como administración de la finca. No entra en liquidaciones.</small></span></label>
      <div class="fgrid c2 r118-sub" id="r118-dirx"><label class="f">Valor mensual de su administración ($, opcional)<input id="r118-v" type="number" min="0" step="10000" value="${P.valorMes ? Math.round(P.valorMes) : ''}" placeholder="Sin valor" oninput="papeles118()"></label>
        <label class="f">Desde<input id="r118-m" type="month" value="${P.desde || hoyLocal().slice(0, 7)}"></label>
        <p class="r118-nota" id="r118-vn" style="grid-column:1/-1"></p></div></div>
    <div class="r118-papel">
      <label class="r118-sw"><input type="checkbox" id="r118-tra" ${P.trabajador ? 'checked' : ''} onchange="papeles118()"><span><b>Trabajador</b><small>Sus jornales de labores y sus kilos de recolección se registran como los de cualquier recolector, a la misma tarifa.</small></span></label>
      <div class="fgrid c2 r118-sub" id="r118-trax"><label class="f">Tarifa por kilo ($)<input id="r118-k" type="number" min="0" step="10" value="${t && n0(t.tarifaPorKg) ? n0(t.tarifaPorKg) : (tc || '')}"><small class="r118-ayuda">${tc ? 'La de los recolectores: ' + fmt(tc) + '/kg' : 'La misma de los recolectores'}</small></label>
        <label class="f">Jornal ($)<input value="${jor ? fmt(jor) : 'El de la finca'}" disabled><small class="r118-ayuda">El mismo de todos, en Ajustes de cosecha</small></label>
        <label class="f" style="grid-column:1/-1">Cómo se le paga<select id="r118-pg" onchange="papeles118()"><option value="normal" ${P.pago !== 'familiar' ? 'selected' : ''}>Pago normal, como a cualquier recolector</option><option value="familiar" ${P.pago === 'familiar' ? 'selected' : ''}>Mano de obra familiar, sin pago en efectivo</option></select></label>
        <p class="r118-nota" id="r118-pn" style="grid-column:1/-1"></p></div></div>
    ${predioSel118(t)}
    <div id="r118-av"></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardar118()">${t ? 'Guardar cambios' : 'Registrarme'}</button></div></div>`, true);
  papeles118();
}
function elegir118(v) {
  const [k, id] = String(v || '').split(':'); const S = (i, x) => { const e = document.getElementById(i); if (e) e.value = x == null ? '' : x; };
  S('r118-id', ''); S('r118-emp', '');
  if (k === 't') { const t = trabajadores.find(x => x.id === id); if (t) { S('r118-id', t.id); S('r118-emp', t.empleadoId || ''); S('r118-n', t.nombre); S('r118-d', docPersona(t)); S('r118-t', t.telefono || ''); if (n0(t.tarifaPorKg)) S('r118-k', n0(t.tarifaPorKg)); } }
  if (k === 'e') { const e = empleados.find(x => x.id === id); if (e) { S('r118-emp', e.id); S('r118-n', e.nombre); S('r118-d', e.cedula || e.documento || ''); S('r118-t', e.telefono || ''); } }
  papeles118();
}
function papeles118() {
  const g = i => document.getElementById(i); if (!g('r118-dir')) return;
  g('r118-dirx').hidden = !g('r118-dir').checked; g('r118-trax').hidden = !g('r118-tra').checked;
  const v = n0(g('r118-v').value); g('r118-vn').innerHTML = v ? `Cada mes suma <b>${fmt(v)}</b> al costo de producción como administración de la finca (${fmt(v * 12)} al año), repartido entre los lotes. No sale dinero de caja.` : 'Sin valor, su administración no suma al costo. Póngale uno si quiere ver el costo real de la finca con su trabajo de dirección.';
  const pg = g('r118-pg'); if (pg && g('r118-pn')) g('r118-pn').innerHTML = pg.value === 'familiar' ? 'En la liquidación sale como <b>mano de obra familiar, sin pago en efectivo</b>: queda con comprobante y entra al costo, para que el costo por kilo sea real.' : 'Se liquida como a cualquier recolector, por pase, semana o cosecha, con su comprobante y <b>pago en efectivo</b>. Entra al costo igual que los demás.';
  const lg = g('r118-lg'); if (lg && !lg.dataset.tocado) { const doc = sinT118(g('r118-d').value), nom = sinT118(g('r118-n').value); const L = propsLegal118(); const m = L.find(p => doc && sinT118(p.documento) === doc) || L.find(p => nom && sinT118(nombreLegal118(p)) === nom); if (m) lg.value = m.id; }
  const eid = g('r118-emp').value; const e = eid && empleados.find(x => x.id === eid);
  g('r118-av').innerHTML = e && n0(e.salario) ? `<div class="r118-aviso"><b>También figura en Nómina</b> como ${esc(e.cargo || 'empleado')} con salario de ${fmt(e.salario)} al mes. La app suma ese salario al costo y lo da por pagado de caja cada mes. Si su valor de administración lo reemplaza, retire ese registro en Nómina; aquí no lo cambio.</div>` : '';
}
async function guardar118() {
  const g = i => (document.getElementById(i) || {}).value; const nombre = String(g('r118-n') || '').trim(); if (!nombre) { toast('Escriba su nombre.', 'err'); return; }
  const dir = document.getElementById('r118-dir').checked, tra = document.getElementById('r118-tra').checked; if (!dir && !tra) { toast('Elija al menos un papel.', 'err'); return; }
  const otro = dueno118(); const id = g('r118-id'); let t = id && trabajadores.find(x => x.id === id); const nuevo = !t;
  if (otro && (!t || otro.id !== t.id)) { if (!confirm(otro.nombre + ' ya está registrado como propietario. ¿Pasar los papeles a ' + nombre + '?')) return; delete otro.propietario118; }
  if (!t) { t = { id: uid('t'), nombre, tarifaPorKg: 0, creado: ahoraISO() }; trabajadores.push(t); }
  t.nombre = nombre; const doc = String(g('r118-d') || '').trim(); if (doc) t.documento = doc; const tel = String(g('r118-t') || '').trim(); if (tel) t.telefono = tel;
  if (g('r118-emp')) t.empleadoId = g('r118-emp');
  if (tra && n0(g('r118-k'))) t.tarifaPorKg = n0(g('r118-k'));
  const legalId = g('r118-lg') || ''; ligarPredio118(t, legalId);
  t.propietario118 = { director: dir, trabajador: tra, pago: tra ? (g('r118-pg') || 'normal') : null, legalId: legalId || null, valorMes: dir ? Math.round(n0(g('r118-v'))) : 0, desde: dir ? (g('r118-m') || hoyLocal().slice(0, 7)) : null, desdeRegistro: (t.propietario118 && t.propietario118.desdeRegistro) || hoyLocal() };
  registrarCambio('trabajador', t.id, t.nombre, nuevo ? 'Creación' : 'Edición', 'Papeles: ' + [dir ? 'propietario y director' + (t.propietario118.valorMes ? ' (administración ' + fmt(t.propietario118.valorMes) + ' al mes)' : '') : '', tra ? 'trabajador, ' + (t.propietario118.pago === 'familiar' ? 'mano de obra familiar' : 'pago normal') : ''].filter(Boolean).join(' y ') + (legalId ? ' · enlazado con su ficha de propietario en Predio' : ''), { trabajadorId: t.id });
  await guardarEstado(); closeModal(); renderTodo(); try { if (document.getElementById('perview-liquidaciones') && document.getElementById('perview-liquidaciones').classList.contains('active')) renderLiq109(); } catch (e) {}
  toast(nuevo ? 'Quedó registrado con sus papeles' : 'Papeles actualizados', 'ok');
}
async function familiar118(tid, on) { const t = trabajadores.find(x => x.id === tid); if (!t || t.propietario118) return; if (on) t.familiar118 = true; else delete t.familiar118;
  registrarCambio('trabajador', t.id, t.nombre, 'Edición', on ? 'Marcado como mano de obra familiar (sin pago en efectivo)' : 'Ya no es mano de obra familiar', { trabajadorId: t.id }); await guardarEstado(); renderTodo(); toast(on ? t.nombre + ': mano de obra familiar' : t.nombre + ': se le paga en efectivo', 'ok'); }

/* ---------- Tarjeta «Usted en la finca» ---------- */
function tarjetaDueno118() {
  const t = dueno118(); const an = hoyLocal().slice(0, 4);
  if (!t) return `<section class="d118 d118-vacio"><div><span class="r118-ant">Usted en la finca</span><h4>Regístrese una sola vez, con sus dos papeles</h4><p><b>Propietario y director:</b> su administración va como administración de la finca, sin liquidaciones. <b>Trabajador:</b> sus kilos y jornales a la misma tarifa y con pago normal. Su ficha de Predio queda enlazada.</p></div><button class="btn primary" onclick="registro118()">Registrarme</button></section>`;
  const P = t.propietario118; const V = valorPersona118(t.id, an); const C = costoKgReal118(an); const nm = mesesAdmin118(P);
  const dir = P.director ? `<div class="d118-p"><span>Propietario y director</span><b>${n0(P.valorMes) ? fmt(P.valorMes) + ' <small>al mes</small>' : 'Sin valor mensual'}</b><small>${n0(P.valorMes) ? 'Administración de la finca en el costo: ' + fmt(P.valorMes * nm) + ' en ' + an + '. Sin liquidación ni salida de caja.' : 'Su administración no suma al costo. Puede ponerle un valor.'}</small></div>` : '';
  const fam = P.pago === 'familiar'; const tra = P.trabajador ? `<div class="d118-p"><span>Trabajador · ${fam ? 'mano de obra familiar' : 'pago normal'}</span><b>${fmt(V.recol + V.otras)} <small>en ${an}</small></b><small>${num(redondear(V.kg, 1))} kg recogidos${V.jornales ? ' · ' + num(redondear(V.jornales, 1)) + ' jornales' : ''}. ${fam ? 'Entra al costo, sin pago en efectivo.' : 'Se liquida como a cualquier recolector.'}</small></div>` : '';
  const lp = legal118(t); const pre = `<div class="d118-p"><span>Propietario en Predio</span>${lp ? `<b>${num(n0(lp.pct))} % <small>${esc(typeof nombrePredio25 === 'function' ? nombrePredio25(lp.predioId) : '')}</small></b><small>${esc(lp.derecho || 'Propiedad')}${lp.desde ? ' desde ' + fechaCorta(lp.desde) : ''}. Es la misma persona en Predio y en Personal. <button type="button" class="link" onclick="verPredio118()">Ver en Predio</button></small>` : `<b><small>Sin enlazar</small></b><small>${propsLegal118().length ? 'Su ficha de Predio aún no está enlazada. <button type="button" class="link" onclick="registro118(\'' + t.id + '\')">Enlazar</button>' : 'Aún no hay propietarios en Predio.'}</small>`}</div>`;
  const ck = C && C.fam > 0 ? `<p class="d118-ck">Costo de recolección por kilo en ${an}: <b>${fmt(C.real)}</b> con su trabajo. Sin contarlo parecería ${fmt(C.sinFam)}.</p>` : '';
  return `<section class="d118"><div class="d118-h"><div><span class="r118-ant">Usted en la finca</span><h4>${esc(t.nombre)} <span class="mono lq109-cod">${esc(codPersona(t))}</span></h4></div><button class="btn ghost small" onclick="registro118('${t.id}')">Editar sus papeles</button></div><div class="d118-g">${dir}${tra}${pre}</div>${ck}</section>`;
}

/* ---------- Integración: Personal (tarjetas de cada persona) ---------- */
(function () { const _r = renderTrabajadores; renderTrabajadores = function () { const r = _r.apply(this, arguments); try { deco118(); } catch (e) { try { dlog('✗ v118 personal: ' + e.message, 'err'); } catch (x) {} } return r; }; })();
function deco118() {
  const host = document.getElementById('lista-trabajadores'); if (!host) return;
  const prev = document.getElementById('d118-host'); if (prev) prev.remove();
  host.insertAdjacentHTML('beforebegin', `<div id="d118-host">${tarjetaDueno118()}</div>`);
  const cards = host.querySelectorAll(':scope > .worker-card'); if (cards.length !== trabajadores.length) return;
  cards.forEach((c, i) => { const t = trabajadores[i]; const fam = esFam118(t.id); c.classList.toggle('fam118', fam); c.dataset.tid = t.id;
    const nm = c.querySelector('.name'); if (nm && !nm.querySelector('.tag118')) nm.insertAdjacentHTML('beforeend', ' ' + (t.propietario118 ? [t.propietario118.director ? 'Propietario y director' : '', t.propietario118.trabajador ? (fam ? 'Mano de obra familiar' : 'Trabajador') : ''] : fam ? ['Mano de obra familiar'] : []).filter(Boolean).map(x => `<span class="tag118">${x}</span>`).join(' '));
    if (fam) { c.querySelectorAll('.worker-stats .l').forEach(l => { if (/^Neto a pagar$/.test(l.textContent.trim())) l.textContent = 'Neto a pagar · mano de obra familiar, sin efectivo'; if (/^Recolección por pagar/.test(l.textContent)) l.textContent = 'Recolección sin liquidar'; });
      const b = [...c.querySelectorAll('.worker-actions button')].find(x => /Liquidar/.test(x.textContent)); if (b) b.textContent = 'Registrar sin pago en efectivo'; }
    fixW27_118(c, fam);
    const acc = c.querySelector('.worker-actions'); if (acc && !acc.querySelector('.b118')) acc.insertAdjacentHTML('beforeend', t.propietario118 ? `<button class="btn ghost small b118" onclick="registro118('${t.id}')">Sus papeles</button>` : `<button class="btn ghost small b118" onclick="familiar118('${t.id}', ${fam ? 'false' : 'true'})">${fam ? 'Pagarle en efectivo' : 'Es de la familia (sin efectivo)'}</button>`); });
}

/* En celular la fila compacta de cada persona muestra «Neto a pagar»: para la familia dice que es sin efectivo */
function fixW27_118(c, fam) { if (!fam) return; c.querySelectorAll('.w27-res small').forEach(s => { if (/^Neto a pagar/.test(s.textContent)) s.textContent = 'Familiar, sin efectivo'; }); }
(function () { if (typeof personas27 !== 'function') return; const _p = personas27; personas27 = function (root) { const r = _p.apply(this, arguments); try { (root || document).querySelectorAll('#lista-trabajadores .worker-card').forEach(c => { const t = trabajadores.find(x => x.id === c.dataset.tid); if (t) fixW27_118(c, esFam118(t.id)); }); } catch (e) {} return r; }; })();

/* ---------- Integración: liquidaciones ---------- */
(function () { const _l = liq109; liq109 = function (tid) { const x = _l.apply(this, arguments); if (x) x.fam118 = esFam118(tid); return x; }; })();
(function () { const _l = liqPersona; liqPersona = function (tid) { const x = _l.apply(this, arguments); if (x) x.fam118 = esFam118(tid); return x; }; })();
function aviso118(sel, btnTxt) { const s = document.getElementById(sel); if (!s) return; s.innerHTML = `<option>${MEDIO_FAM118}</option>`; s.value = MEDIO_FAM118; s.disabled = true;
  const box = s.closest('.modal-box') || document.getElementById('modal-box'); if (!box) return; const f = s.closest('.fgrid'); if (f && !box.querySelector('.r118-aviso.liq')) f.insertAdjacentHTML('afterend', '<div class="r118-aviso liq"><b>Mano de obra familiar, sin pago en efectivo.</b> Queda registrada con comprobante y entra al costo por kilo, igual que la de cualquier recolector. No sale dinero de caja: se abona a su capital.</div>');
  const b = [...box.querySelectorAll('.modal-actions .btn.primary')].pop(); if (b && btnTxt) b.textContent = btnTxt;
  const tit = () => { const raiz = document.getElementById('modal-overlay') || box; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (/^\s*Liquidar a /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Liquidar a /, 'Registrar el trabajo de '); } }; tit(); setTimeout(tit, 60); setTimeout(tit, 300);
  box.querySelectorAll('.lq109-n span, #lq-tot .l').forEach(e => { if (/Neto a pagar/i.test(e.textContent)) e.textContent = 'Valor de su trabajo (sin efectivo)'; }); }
(function () { const _d = detalle109; detalle109 = function (tid) { const r = _d.apply(this, arguments); try { if (esFam118(tid)) aviso118('lq109-medio', 'Registrar sin pago en efectivo'); } catch (e) {} return r; }; })();
(function () { const _t = tot109; tot109 = function (tid) { const r = _t.apply(this, arguments); try { if (esFam118(tid)) document.querySelectorAll('#lq109-tot .lq109-n span').forEach(e => e.textContent = 'Valor de su trabajo (sin efectivo)'); } catch (e) {} return r; }; })();
(function () { const _a = abrirLiquidar22; abrirLiquidar22 = function (tid) { const r = _a.apply(this, arguments); try { if (esFam118(tid)) aviso118('lq-medio', 'Registrar sin pago en efectivo'); } catch (e) {} return r; }; })();

/* Cifra «Mano de obra familiar» en la liquidación del corte y aviso si el propietario no se ha registrado */
(function () { const _r = renderLiq109; renderLiq109 = function () { const r = _r.apply(this, arguments); try { extra109_118(); } catch (e) { try { dlog('✗ v118 liquidaciones: ' + e.message, 'err'); } catch (x) {} } return r; }; })();
function extra109_118() {
  const host = document.getElementById('perview-liquidaciones'); if (!host) return; const sec = host.querySelector('.lq109'); if (!sec) return;
  if (!dueno118() && !sec.querySelector('.d118')) { const cab = sec.querySelector('.lq109-cab'); if (cab) cab.insertAdjacentHTML('afterend', tarjetaDueno118()); }
  const D = LQ109.ref ? definicionCorte109(LQ109.corte, LQ109.ref) : null; if (!D || D.definitiva) return;
  const L = personasCorte109(D).filter(esFam118).map(id => liq109(id, D)); if (!L.length) return;
  const v = L.reduce((s, x) => s + x.recol + x.otras, 0); const kg = L.reduce((s, x) => s + x.kg, 0);
  const neto = sec.querySelector('.lq109-cifras .lq109-neto'); if (neto) neto.insertAdjacentHTML('beforebegin', `<div class="fam118-c"><span>Mano de obra familiar</span><b>${fmtCorto(v)}</b><small>en el costo, sin efectivo</small></div>`);
}

/* Lo que la app da «por pagar» no incluye la mano de obra familiar */
(function () { const _p = porPagarRecolectores; porPagarRecolectores = function () { if (!trabajadores.some(t => esFam118(t.id))) return _p.apply(this, arguments); const T = trabajadores; try { trabajadores = T.filter(t => !esFam118(t.id)); return _p.apply(this, arguments); } finally { trabajadores = T; } }; })();


/* ---------- Predio: la ficha del propietario enlazada con su registro en Personal ---------- */
function propsLegal118() { try { return (LEG.propietarios || []).filter(p => !p.hasta || p.hasta >= hoyLocal()); } catch (e) { return []; } }
function nombreLegal118(p) { try { return nombreTercero25(p.terceroId, p.nombreLibre); } catch (e) { return p.nombreLibre || '—'; } }
function legal118(t) { const L = propsLegal118(); return (t && t.propietario118 && L.find(p => p.id === t.propietario118.legalId)) || (t && L.find(p => p.trabajadorId118 === t.id)) || null; }
function sinT118(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
function predioSel118(t) {
  const L = propsLegal118(); if (!L.length) return `<div class="r118-papel r118-pre"><p class="r118-nota"><b>Predio:</b> aún no hay propietarios en Predio y cumplimiento. Cuando lo registre allí, enlácelo aquí para ser una sola persona en toda la app.</p></div>`;
  const ya = legal118(t); const doc = t ? sinT118(docPersona(t)) : ''; const nom = t ? sinT118(t.nombre) : '';
  const sug = ya || L.find(p => doc && sinT118(p.documento) === doc) || L.find(p => nom && sinT118(nombreLegal118(p)) === nom) || null;
  return `<div class="r118-papel r118-pre"><label class="f">Su ficha de propietario en Predio<select id="r118-lg" onchange="this.dataset.tocado='1'"><option value="">No estoy en Predio</option>${L.map(p => `<option value="${p.id}" ${sug && sug.id === p.id ? 'selected' : ''}>${esc(nombreLegal118(p))} · ${esc(typeof nombrePredio25 === 'function' ? nombrePredio25(p.predioId) : '')} · ${num(n0(p.pct))} %</option>`).join('')}</select><small class="r118-ayuda">Así es una sola persona en Predio y en Personal. La propiedad sigue en Predio; aquí no cambia.</small></label></div>`;
}
function ligarPredio118(t, legalId) { propsLegal118().concat((LEG && LEG.propietarios) || []).forEach(p => { if (p.trabajadorId118 === t.id && p.id !== legalId) delete p.trabajadorId118; }); const p = ((LEG && LEG.propietarios) || []).find(x => x.id === legalId); if (p) p.trabajadorId118 = t.id; }
function verPredio118() { try { lgSt.tab = 'propiedad'; } catch (e) {} ir('legal'); }
/* En Predio > Propiedad, el propietario enlazado muestra su código de Personal */
(function () { if (typeof lgPropiedad !== 'function') return; const _l = lgPropiedad; lgPropiedad = function (host) { const r = _l.apply(this, arguments); try { marcarPredio118(host); } catch (e) {} return r; }; })();
function marcarPredio118(host) { if (!host) return; ((LEG && LEG.propietarios) || []).filter(p => p.trabajadorId118).forEach(p => { const t = trabajadores.find(x => x.id === p.trabajadorId118); if (!t) return; const nm = nombreLegal118(p);
  host.querySelectorAll('td b').forEach(b => { if (b.textContent.trim() === nm && !b.parentNode.querySelector('.tag118')) b.insertAdjacentHTML('afterend', `<br><button type="button" class="tag118 tag118-b" onclick="ir('personal');setTimeout(()=>showPer('recolectores'),60)">En Personal · ${esc(codPersona(t))}</button>`); }); }); }
