/* ================= v119 · Recorrido del café en el beneficio, con código en cada caneca y cada tanda de secado =================
   El bache ya registra su método (lavado, honey, natural, anaeróbico…), sus etapas, el flote, las horas y las lecturas.
   Faltaba identificar dónde estuvo físicamente el café: en qué caneca o tanque fermentó y en qué cama, marquesina o
   patio se secó. Ahora:
   1. Canecas y secaderos de la finca, cada uno con su código fijo (CAN-01, TAN-01, CAM-01, MAR-01, PAT-01, SEC-01).
   2. En el proceso de cada bache, el recorrido en orden: pesaje por recolector → flote → fermentación en una o varias
      canecas (kilos, inicio, fin y horas) → método → secado en una o varias tandas (de qué caneca viene, kilos,
      días, humedad final y kilos secos) → lote comercial y venta.
   3. Cada caneca y cada tanda de secado del bache recibe su propio código con dígito verificador
      (código del bache + F1, F2… o S1, S2…). Escribir ese código en Trazabilidad muestra toda la cadena: lote y plantas
      de origen, pesadas de cada recolector, bache, canecas, secado, lote comercial y venta.
   Datos nuevos: planConfig.recip119 (canecas y secaderos) y beneficio.ruta119 { f: [...], s: [...] }. */
const TIPOS_REC119 = { caneca: ['Caneca', 'CAN', 'f'], tanque: ['Tanque', 'TAN', 'f'], cama: ['Cama africana', 'CAM', 's'], marquesina: ['Marquesina', 'MAR', 's'], patio: ['Patio', 'PAT', 's'], secador: ['Secador mecánico o silo', 'SEC', 's'] };
let r119 = null;

/* ---------- Datos ---------- */
function recips119() { if (!planConfig.recip119) planConfig.recip119 = []; return planConfig.recip119; }
function recip119(id) { return recips119().find(r => r.id === id) || null; }
function nombreRec119(id) { const r = recip119(id); return r ? r.nombre + ' · ' + r.cod : '—'; }
function ruta119(b) { if (!b.ruta119) b.ruta119 = { f: [], s: [] }; b.ruta119.f = b.ruta119.f || []; b.ruta119.s = b.ruta119.s || []; return b.ruta119; }
function cuerpo119(b) { return String(b.codigo || codigoBache(b)).replace(/-\d$/, ''); }
function codTramo119(b, k, n) { return conDV(cuerpo119(b) + '-' + k + n); }
function horas119(ini, fin) { if (!ini) return null; const a = Date.parse(ini), z = fin ? Date.parse(fin) : Date.now(); return isFinite(a) && isFinite(z) && z >= a ? (z - a) / 36e5 : null; }
function txtHoras119(h) { return h == null ? '—' : h < 72 ? num(Math.round(h)) + ' h' : num(redondear(h / 24, 1)) + ' días'; }
function enUso119(recId, excepto) { const L = []; beneficios.forEach(b => { const R = b.ruta119; if (!R) return; (R.f || []).concat(R.s || []).forEach(t => { if (t.rec === recId && t.ini && !t.fin && t.id !== excepto) L.push({ b, t }); }); }); return L; }
/* Todos los tramos con código, para buscar por código */
function tramos119() { const L = []; beneficios.forEach(b => { const R = b.ruta119; if (!R) return; (R.f || []).forEach(t => L.push({ b, t, k: 'f' })); (R.s || []).forEach(t => L.push({ b, t, k: 's' })); }); return L; }
function codLote119(id) { const l = lotes.find(x => x.id === id); if (!l) return ''; try { return siglaDeLote(l.id) + '-' + codLoteCorto(l); } catch (e) { return l.nombre; } }

/* ---------- Canecas y secaderos ---------- */
function recipientes119(volver) {
  const L = recips119(); const fila = r => { const T = TIPOS_REC119[r.tipo] || ['', '', '']; const u = enUso119(r.id); return `<tr><td><span class="mono b119-cod">${esc(r.cod)}</span></td><td><b>${esc(r.nombre)}</b><br><small class="b119-sub">${esc(T[0])}${n0(r.cap) ? ' · ' + num(r.cap) + ' kg' : ''}</small></td><td>${u.length ? `<span class="pill ejecucion">En uso · ${esc(u[0].b.codigo || '')}</span>` : '<span class="pill">Libre</span>'}</td><td class="actions"><button class="btn ghost small" onclick="etiqueta119('${esc(r.cod)}','${esc(r.nombre)}','${volver || ''}')">Etiqueta</button></td></tr>`; };
  const grupo = (k, t) => { const G = L.filter(r => (TIPOS_REC119[r.tipo] || [])[2] === k); return `<div class="b119-g"><h4>${t}</h4>${G.length ? `<div class="tscroll narrow"><table class="dtable"><tbody>${G.map(fila).join('')}</tbody></table></div>` : '<p class="hint">Aún no hay.</p>'}</div>`; };
  openModal(`<div class="b119-rec"><span class="r118-ant">Beneficio</span><h3>Canecas y secaderos</h3><p class="hint">Cada uno lleva un código fijo. Péguelo en la caneca o en la cama para saber siempre qué café tiene dentro.</p>
    ${grupo('f', 'Para fermentar')}${grupo('s', 'Para secar')}
    <div class="b119-nuevo"><h4>Agregar</h4><div class="fgrid c3"><label class="f">Tipo<select id="r119-t">${Object.entries(TIPOS_REC119).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
      <label class="f">Nombre (opcional)<input id="r119-n" placeholder="Ej. Caneca azul"></label><label class="f">Capacidad (kg, opcional)<input id="r119-c" type="number" min="0" step="10"></label></div></div>
    <div class="modal-actions"><button class="btn ghost" onclick="${volver ? `protocolo99('${volver}')` : 'closeModal()'}">${volver ? 'Volver al bache' : 'Cerrar'}</button><button class="btn primary" onclick="nuevoRec119('${volver || ''}')">Agregar</button></div></div>`, true);
}
function nuevoRec119(volver, tipo, nombre) {
  const t = tipo || (document.getElementById('r119-t') || {}).value || 'caneca'; const T = TIPOS_REC119[t]; const L = recips119();
  const n = L.filter(r => r.tipo === t).length + 1; const cod = T[1] + '-' + String(n).padStart(2, '0');
  const r = { id: uid('rc'), tipo: t, cod, nombre: String(nombre || (document.getElementById('r119-n') || {}).value || '').trim() || T[0] + ' ' + n, cap: n0((document.getElementById('r119-c') || {}).value) || null, creado: ahoraISO() };
  L.push(r); registrarCambio('recipiente', r.id, r.nombre, 'Creación', r.cod); guardarEstado(); if (tipo) return r; recipientes119(volver); toast(r.nombre + ' · ' + r.cod, 'ok'); return r;
}
function etiqueta119(cod, nombre, volver) {
  const f = (typeof fincasActivas === 'function' ? fincasActivas()[0] : fincas[0]) || {}; const qr = typeof qrSVG32 === 'function' ? qrSVG32('STATE ORIGEN | ' + cod, 180) : '';
  openModal(`<div class="b119-et"><div class="b119-etq">${qr}<div><span>${esc(f.nombre || 'State Origen')}</span><b class="mono">${esc(cod)}</b><small>${esc(nombre || '')}</small></div></div><p class="hint">Imprímala o muéstrela en el celular para pegarla en la caneca o el secadero. El código se puede escribir en Trazabilidad.</p>
    <div class="modal-actions"><button class="btn ghost" onclick="${volver ? `protocolo99('${volver}')` : 'closeModal()'}">Volver</button><button class="btn primary" onclick="window.print()">Imprimir</button></div></div>`);
}

/* ---------- Tramos del bache: canecas de fermentación y tandas de secado ---------- */
function formTramo119(bid, k, tid) {
  const b = beneficios.find(x => x.id === bid); if (!b) return; const R = ruta119(b); const t = tid ? (R[k] || []).find(x => x.id === tid) : null; const n = t ? t.n : (R[k].reduce((m, x) => Math.max(m, x.n), 0) + 1);
  const ops = recips119().filter(r => (TIPOS_REC119[r.tipo] || [])[2] === k); const cod = t ? t.codigo : codTramo119(b, k === 'f' ? 'F' : 'S', n);
  const ahora = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16); const dt = v => v ? String(v).slice(0, 16) : '';
  const x = infoBache(b); const kgSug = k === 'f' ? Math.max(0, x.kgC - R.f.filter(y => !t || y.id !== t.id).reduce((s, y) => s + n0(y.kg), 0)) : 0;
  const tipoNuevo = k === 'f' ? 'caneca' : 'marquesina';
  openModal(`<div class="b119-f"><span class="r118-ant">Bache ${esc(b.codigo || '')}</span><h3>${k === 'f' ? (t ? 'Caneca de fermentación' : 'Fermentación en una caneca') : (t ? 'Tanda de secado' : 'Secado en una tanda')}</h3>
    <div class="b119-codg"><span>Código de este ${k === 'f' ? 'tramo' : 'secado'}</span><b class="mono">${esc(cod)}</b></div>
    <div class="fgrid c2"><label class="f" style="grid-column:1/-1">${k === 'f' ? 'Caneca o tanque' : 'Cama, marquesina o patio'}<select id="t119-r">${ops.map(r => { const u = enUso119(r.id, t && t.id); return `<option value="${r.id}" ${t && t.rec === r.id ? 'selected' : ''}>${esc(r.nombre)} · ${esc(r.cod)}${u.length ? ' · en uso con ' + esc(u[0].b.codigo || '') : ''}</option>`; }).join('')}<option value="__nuevo">+ ${k === 'f' ? 'Caneca nueva' : 'Secadero nuevo'} (${esc(TIPOS_REC119[tipoNuevo][1])}-${String(recips119().filter(r => r.tipo === tipoNuevo).length + 1).padStart(2, '0')})</option></select></label>
      ${k === 's' && R.f.length ? `<label class="f" style="grid-column:1/-1">Viene de<select id="t119-de"><option value="">Todo el bache</option>${R.f.map(y => `<option value="${y.id}" ${t && t.de === y.id ? 'selected' : ''}>${esc(y.codigo)} · ${esc(nombreRec119(y.rec))}</option>`).join('')}</select></label>` : ''}
      <label class="f">${k === 'f' ? 'Kilos que entran' : 'Kilos húmedos que entran'}<input id="t119-kg" type="number" min="0" step="0.1" value="${t ? (t.kg || '') : (kgSug ? redondear(kgSug, 1) : '')}"></label>
      ${k === 'f' ? `<label class="f">Cómo fermenta<select id="t119-m">${['Con aire (aeróbica)', 'Sin aire (anaeróbica)', 'En cereza', 'Sumergida en agua', 'Con inóculo'].map(o => `<option ${t && t.modo === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>` : `<label class="f">Humedad final (%)<input id="t119-h" type="number" min="0" max="70" step="0.1" value="${t && t.hum != null ? t.hum : ''}"></label>`}
      <label class="f">Inicio<input id="t119-i" type="datetime-local" value="${dt(t ? t.ini : ahora)}"></label><label class="f">Fin<input id="t119-z" type="datetime-local" value="${dt(t && t.fin)}"><small class="r118-ayuda">Déjelo vacío si sigue en curso</small></label>
      ${k === 's' ? `<label class="f">Kilos secos que salen<input id="t119-ks" type="number" min="0" step="0.1" value="${t && t.kgSeco != null ? t.kgSeco : ''}"></label>` : ''}
      <label class="f" style="grid-column:1/-1">Nota (opcional)<input id="t119-n" value="${esc(t && t.nota || '')}" placeholder="${k === 'f' ? 'Ej. pH final 4,4, olor frutal' : 'Ej. volteo cada 2 horas'}"></label></div>
    <div class="modal-actions">${t ? `<button class="btn danger-ghost" onclick="quitarTramo119('${b.id}','${k}','${t.id}')">Quitar</button>` : ''}<button class="btn ghost" onclick="protocolo99('${b.id}')">Volver</button><button class="btn primary" onclick="guardarTramo119('${b.id}','${k}','${t ? t.id : ''}')">Guardar</button></div></div>`);
}
async function guardarTramo119(bid, k, tid) {
  const b = beneficios.find(x => x.id === bid); if (!b) return; const R = ruta119(b); const g = i => { const e = document.getElementById(i); return e ? e.value : null; };
  let rec = g('t119-r'); if (rec === '__nuevo' || !rec) rec = nuevoRec119('', k === 'f' ? 'caneca' : 'marquesina').id;
  const ini = g('t119-i') || null, fin = g('t119-z') || null; if (ini && fin && fin < ini) { toast('El fin no puede ser antes del inicio.', 'err'); return; }
  let t = tid ? R[k].find(x => x.id === tid) : null; const nuevo = !t;
  if (!t) { const n = R[k].reduce((m, x) => Math.max(m, x.n), 0) + 1; t = { id: uid(k === 'f' ? 'fe' : 'se'), n, codigo: codTramo119(b, k === 'f' ? 'F' : 'S', n), creado: ahoraISO() }; R[k].push(t); }
  Object.assign(t, { rec, kg: n0(g('t119-kg')) || null, ini, fin, nota: String(g('t119-n') || '').trim() });
  if (k === 'f') t.modo = g('t119-m'); else { t.de = g('t119-de') || ''; const h = g('t119-h'); t.hum = h === '' || h == null ? null : n0(h); const ks = g('t119-ks'); t.kgSeco = ks === '' || ks == null ? null : n0(ks); }
  registrarCambio('beneficio', b.id, 'Bache ' + (b.codigo || ''), nuevo ? 'Creación' : 'Edición', (k === 'f' ? 'Fermentación ' : 'Secado ') + t.codigo + ' en ' + nombreRec119(rec));
  b.modificado = ahoraISO(); await guardarEstado(); protocolo99(b.id); toast((k === 'f' ? 'Caneca ' : 'Secado ') + t.codigo, 'ok');
}
async function quitarTramo119(bid, k, tid) { const b = beneficios.find(x => x.id === bid); if (!b) return; const R = ruta119(b); const t = R[k].find(x => x.id === tid); if (!t || !confirm('¿Quitar ' + t.codigo + ' del bache?')) return;
  R[k] = R[k].filter(x => x.id !== tid); if (k === 'f') R.s.forEach(s => { if (s.de === tid) s.de = ''; }); registrarCambio('beneficio', b.id, 'Bache ' + (b.codigo || ''), 'Edición', 'Quitado ' + t.codigo); await guardarEstado(); protocolo99(b.id); }

/* ---------- Panel «Recorrido del café» dentro del proceso del bache ---------- */
function panelRuta119(b) {
  const R = ruta119(b); const x = infoBache(b); const P = proc99(b); const M = METODOS99[P.m] || {}; const E = P.e || {};
  const fl = (E.flotacion && E.flotacion.v) || (E.recepcion && E.recepcion.v) || {}; const kgFl = n0(fl.flotes); const pctFl = n0(fl.flotesPct) || (kgFl && x.kgC ? kgFl / x.kgC * 100 : 0);
  const pers = new Map(); x.rs.forEach(r => pers.set(r.trabajadorId, (pers.get(r.trabajadorId) || 0) + n0(r.kg)));
  const lotesO = [...new Set(x.rs.map(r => r.loteId).concat(b.loteId ? [b.loteId] : []))].filter(Boolean);
  const lcs = x.lcs || []; const vts = ventas.filter(v => (v.partidas || []).some(p => lcs.some(l => l.id === p.partidaId)));
  const chip = c => `<button type="button" class="b119-chip mono" onclick="abrirTraza22('${esc(c)}')" title="Ver la trazabilidad de ${esc(c)}">${esc(c)}</button>`;
  const paso = (n, t, cuerpo, acc, ok) => `<li class="b119-p${ok ? ' ok' : ''}"><i>${ok ? '✓' : n}</i><div><div class="b119-ph"><b>${t}</b>${acc || ''}</div>${cuerpo}</div></li>`;
  const filaF = f => { const h = horas119(f.ini, f.fin); return `<button type="button" class="b119-t" onclick="formTramo119('${b.id}','f','${f.id}')"><span class="mono">${esc(f.codigo)}</span><b>${esc(nombreRec119(f.rec))}</b><small>${f.kg ? num(redondear(f.kg, 1)) + ' kg · ' : ''}${esc(f.modo || '')}${h != null ? ' · ' + (f.fin ? txtHoras119(h) : 'lleva ' + txtHoras119(h)) : ''}</small>${f.fin ? '' : '<em>En curso</em>'}</button>`; };
  const filaS = s => { const h = horas119(s.ini, s.fin); const de = s.de && R.f.find(y => y.id === s.de); return `<button type="button" class="b119-t" onclick="formTramo119('${b.id}','s','${s.id}')"><span class="mono">${esc(s.codigo)}</span><b>${esc(nombreRec119(s.rec))}</b><small>${de ? 'de ' + esc(de.codigo) + ' · ' : ''}${s.kg ? num(redondear(s.kg, 1)) + ' kg húmedos · ' : ''}${h != null ? (s.fin ? txtHoras119(h) : 'lleva ' + txtHoras119(h)) : ''}${s.hum != null ? ' · ' + num(s.hum) + ' % humedad' : ''}${s.kgSeco != null ? ' · ' + num(redondear(s.kgSeco, 1)) + ' kg secos' : ''}</small>${s.fin ? '' : '<em>En curso</em>'}</button>`; };
  const fermenta = !/natural/i.test(P.m) || R.f.length;
  const pasos = [
    paso(1, 'Pesaje por recolector', `<p>${num(redondear(x.kgC, 1))} kg de cereza de ${pers.size} recolector${pers.size === 1 ? '' : 'es'} en ${x.rs.length} pesadas${lotesO.length ? ' · lote' + (lotesO.length > 1 ? 's' : '') + ' ' + lotesO.map(id => chip(codLote119(id))).join(' ') : ''}</p>${pers.size ? `<div class="b119-pers">${[...pers.entries()].sort((a, c) => c[1] - a[1]).slice(0, 8).map(([id, kg]) => `<span>${esc(nombreTrabajador(id))} <b>${num(redondear(kg, 1))} kg</b></span>`).join('')}${pers.size > 8 ? `<span>y ${pers.size - 8} más</span>` : ''}</div>` : ''}`, '', x.rs.length > 0),
    paso(2, 'Flote', kgFl || pctFl ? `<p>${kgFl ? num(redondear(kgFl, 1)) + ' kg de flotes retirados' : ''}${pctFl ? (kgFl ? ' · ' : '') + num(redondear(pctFl, 1)) + ' % de la cereza' : ''}</p>` : '<p class="b119-vacio">Anote los flotes en la etapa de flotación, más abajo.</p>', '', !!(kgFl || pctFl)),
    paso(3, /natural/i.test(P.m) ? 'Fermentación (si la hubo)' : 'Fermentación por caneca', R.f.length ? `<div class="b119-ts">${R.f.map(filaF).join('')}</div>` : `<p class="b119-vacio">${fermenta ? 'Registre en qué caneca o tanque fermenta, con kilos y horas. Cada caneca recibe su código.' : 'El natural normalmente no se fermenta en caneca. Si lo hizo, regístrelo aquí.'}</p>`, `<button type="button" class="btn ghost small" onclick="formTramo119('${b.id}','f')">+ Caneca</button>`, R.f.length && R.f.every(f => f.fin)),
    paso(4, 'Método: ' + esc(M.t || b.metodo || '—') + (P.v ? ' ' + esc(String(P.v).toLowerCase()) : ''), `<p>${esc(resumenProceso99(b) || M.d || '')}</p>`, '', avance99(b).hechas > 0),
    paso(5, 'Secado por tanda', R.s.length ? `<div class="b119-ts">${R.s.map(filaS).join('')}</div>` : '<p class="b119-vacio">Registre en qué cama, marquesina o patio se seca. Cada tanda recibe su código.</p>', `<button type="button" class="btn ghost small" onclick="formTramo119('${b.id}','s')">+ Tanda de secado</button>`, R.s.length && R.s.every(s => s.fin)),
    paso(6, 'Lote comercial y venta', lcs.length ? `<p>${lcs.map(l => chip(l.codigo)).join(' ')}${vts.length ? ' → ' + vts.map(v => chip(codigoVenta(v))).join(' ') : ' · sin vender'}</p>` : '<p class="b119-vacio">Cuando el pergamino entre a un lote comercial, la cadena llega hasta la venta.</p>', '', vts.length > 0)];
  return `<section class="b119"><div class="b119-h"><div><span class="r118-ant">Recorrido del café</span><h4>Del pesaje a la venta ${chip(b.codigo || codigoBache(b))}</h4></div><button type="button" class="btn ghost small" onclick="recipientes119('${b.id}')">Canecas y secaderos</button></div><ol class="b119-l">${pasos.join('')}</ol></section>`;
}
(function () { const _p = pintarProtocolo99; pintarProtocolo99 = function () { const r = _p.apply(this, arguments); try { const host = document.getElementById('pr99'); const b = bache99(); if (host && b && !host.querySelector('.b119')) { const av = host.querySelector('.pr99-av'); const html = panelRuta119(b); if (av) av.insertAdjacentHTML('beforebegin', html); else host.insertAdjacentHTML('afterbegin', html); } } catch (e) { try { dlog('✗ v119 recorrido: ' + e.message, 'err'); } catch (x) {} } return r; }; })();

/* ---------- Trazabilidad por código de caneca o de secado ---------- */
(function () { const _r = resolverCodigo22; resolverCodigo22 = function (q) { const r = _r.apply(this, arguments); if (r) return r; const Q = String(q || '').trim().toUpperCase(); if (!Q) return null;
  const hit = tramos119().find(x => String(x.t.codigo).toUpperCase() === Q); if (hit) return { tipo: 'bache', o: hit.b, tramo119: hit };
  const rc = recips119().find(x => String(x.cod).toUpperCase() === Q); if (rc) { const u = tramos119().filter(x => x.t.rec === rc.id).sort((a, c) => String(c.t.ini || '').localeCompare(String(a.t.ini || '')))[0]; if (u) return { tipo: 'bache', o: u.b, tramo119: u, recip119: rc }; }
  return null; }; })();
(function () { const _s = sugerencias22; sugerencias22 = function (q) { const L = _s.apply(this, arguments); const Q = String(q || '').trim().toUpperCase(); if (Q.length < 2) return L;
  tramos119().forEach(x => { if (L.length < 14 && String(x.t.codigo).includes(Q)) L.push({ c: x.t.codigo, t: (x.k === 'f' ? 'Caneca' : 'Secado') + ' · ' + nombreRec119(x.t.rec) }); });
  recips119().forEach(r => { if (L.length < 14 && String(r.cod).includes(Q)) L.push({ c: r.cod, t: r.nombre }); }); return L; }; })();
(function () { const _t = coTraza; coTraza = function () { const r = _t.apply(this, arguments); try { trazaRuta119(); } catch (e) { try { dlog('✗ v119 trazabilidad: ' + e.message, 'err'); } catch (x) {} } return r; }; })();
function trazaRuta119() {
  const q = coSt.trazaQ || ''; const ref = resolverCodigo22(q); if (!ref) return; const card = document.querySelector('#co-cuerpo .tz22'); const cad = card && card.querySelector('.tz22-cad'); if (!cad || card.querySelector('.b119-tz')) return;
  const c = cadena22(ref); const Bs = c.B.filter(b => b.ruta119 && (b.ruta119.f.length || b.ruta119.s.length)); const lotesO = [...new Set(c.R.map(r => r.loteId))].filter(Boolean);
  const chip = cd => `<button type="button" class="b119-chip mono" onclick="abrirTraza22('${esc(cd)}')">${esc(cd)}</button>`;
  const dest = ref.tramo119 ? ref.tramo119.t.id : null;
  const filas = Bs.map(b => { const R = b.ruta119; return `<div class="b119-tzb"><b>${chip(b.codigo || codigoBache(b))}</b><div class="b119-tzr">${R.f.map(f => `<span class="${dest === f.id ? 'on' : ''}"><small>Fermentó</small>${chip(f.codigo)} ${esc(nombreRec119(f.rec))} · ${txtHoras119(horas119(f.ini, f.fin))}${f.fin ? '' : ' (en curso)'}</span>`).join('')}${R.s.map(s => `<span class="${dest === s.id ? 'on' : ''}"><small>Se secó</small>${chip(s.codigo)} ${esc(nombreRec119(s.rec))}${s.hum != null ? ' · ' + num(s.hum) + ' %' : ''}${s.fin ? '' : ' (en curso)'}</span>`).join('')}</div></div>`; }).join('');
  const titulo = ref.recip119 ? `${esc(ref.recip119.nombre)} ${chip(ref.recip119.cod)}: su último uso fue en` : ref.tramo119 ? `${ref.tramo119.k === 'f' ? 'Caneca' : 'Secado'} ${chip(ref.tramo119.t.codigo)} del bache` : 'Recorrido en el beneficio';
  cad.insertAdjacentHTML('afterend', `<div class="b119-tz"><div class="b119-tzh">${titulo}${lotesO.length ? `<span>Lote${lotesO.length > 1 ? 's' : ''} de origen ${lotesO.map(id => chip(codLote119(id))).join(' ')}</span>` : ''}</div>${filas || '<p class="hint">Los baches de esta cadena aún no tienen canecas ni secados registrados.</p>'}</div>`);
}
