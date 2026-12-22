/* ================= v115 · WHATSAPP CON UN PROPÓSITO CLARO =================
   La app usa WhatsApp para cuatro avisos, nada más, y cada uno tiene a quién va, cuándo y qué lleva:
     1. Reporte del día      → a cada recolector con pesadas ese día: sus kilos, el valor, lo acumulado y el neto.
     2. Comprobante de pago  → a cada persona liquidada: periodo, kilos, valor, descuentos y lo que recibió.
     3. Orden de trabajo     → a cada persona asignada a una orden: la labor, el lote, la fecha y cómo hacerla.
     4. Pendientes del jefe  → al jefe de campo, una vez al día: órdenes por alistar, en ejecución y por revisar.
   La app prepara el mensaje y el usuario lo envía desde su propio WhatsApp (nada sale solo). Todo vive en una sola
   ventana, «Avisos por WhatsApp». En Hoy la tarjeta aparece solo cuando hay avisos listos para enviar; en Personal
   queda siempre, con el modo trabajador y los carnés aparte, porque no son WhatsApp. Cada aviso se puede apagar. */
const TIPOS115 = [
  { k: 'dia', t: 'Reporte del día', a: 'Cada recolector', c: 'al cerrar el día de cosecha', q: 'kilos, valor, acumulado sin liquidar y neto' },
  { k: 'pago', t: 'Comprobante de pago', a: 'Cada persona liquidada', c: 'al liquidar', q: 'periodo, kilos, valor, descuentos y valor recibido' },
  { k: 'ot', t: 'Orden de trabajo', a: 'Las personas asignadas', c: 'al enviar la orden', q: 'labor, lote, fecha, insumos y cómo hacerla' },
  { k: 'jefe', t: 'Pendientes del jefe de campo', a: 'El jefe de campo', c: 'una vez al día', q: 'órdenes por alistar, en ejecución y por revisar' }];
const W115 = () => { const x = X32(); x.waCfg = Object.assign({ dia: true, pago: true, ot: true, jefe: true }, x.waCfg || {}); x.waPago = x.waPago || {}; x.waJefe = x.waJefe || ''; return x; };
const pn115 = n => String(n || '').trim().split(/\s+/)[0] || '';
function msgPago115(p) { const x = persona32(p.trabajadorId) || { p: { nombre: nombreTrabajador ? nombreTrabajador(p.trabajadorId) : '' } }; const f = fincasActivas()[0] || {};
  const L = ['*' + (f.nombre || 'Finca') + ' · Comprobante de pago*' + (p.codigo ? ' ' + p.codigo : ''), 'Hola ' + pn115(x.p.nombre) + ', este es el detalle de su pago del ' + diaTxt32(p.fecha) + ':', ''];
  if (p.periodoInicio && p.periodoFin) L.push('• Periodo: ' + diaTxt32(p.periodoInicio) + ' al ' + diaTxt32(p.periodoFin));
  if (n0(p.kgTotal)) L.push('• Cereza recogida: ' + num(redondear(p.kgTotal, 1)) + ' kg');
  L.push('• Valor ganado: ' + fmt(n0(p.valorBruto)));
  if (n0(p.adelantosDescontados)) L.push('• Anticipos y descuentos: −' + fmt(n0(p.adelantosDescontados)));
  L.push('', '*Valor pagado: ' + fmt(n0(p.valorNeto)) + '*'); if (n0(p.deudaRestante)) L.push('Saldo que aún debe: ' + fmt(n0(p.deudaRestante)));
  L.push('', 'Si encuentra alguna diferencia, responda este mensaje.'); return L.join('\n'); }
function pendientes115() { const W = W115(), C = W.waCfg, hoy = hoyLocal(), out = { dia: [], pago: [], ot: [], jefe: [], fecha: null };
  const dias = [...new Set(registros.map(r => r.fecha))].sort(); const f = dias[dias.length - 1];
  if (C.dia && f && f >= sumarDias(hoy, -2)) { out.fecha = f; const env = W.wa[f] || {}; [...new Set(registros.filter(r => r.fecha === f).map(r => r.trabajadorId))].forEach(id => { const x = persona32(id); if (x) { const R = resumenDia32(id, f); out.dia.push({ id, x, ok: env[id], det: num(redondear(R.kg, 1)) + ' kg · ' + fmt(R.valor), msg: () => msgDia32(id, f), marcar: () => marcarWa32(f, id) }); } }); }
  if (C.pago) pagos.filter(p => !p.anulado && p.fecha && p.fecha >= sumarDias(hoy, -14) && persona32(p.trabajadorId)).forEach(p => out.pago.push({ id: p.trabajadorId, x: persona32(p.trabajadorId), ok: W.waPago[p.id], det: fmt(n0(p.valorNeto)) + ' · ' + diaTxt32(p.fecha), msg: () => msgPago115(p), marcar: () => { W115().waPago[p.id] = ahoraISO(); guardarEstado(); } }));
  if (C.ot) ordenes.filter(o => !['Cerrada', 'Cancelada'].includes(o.estado) && (o.asignados || []).length && String(o.fechaProgramada || '') >= sumarDias(hoy, -7)).forEach(o => (o.asignados || []).forEach(pid => { const x = persona32(pid); if (x) out.ot.push({ id: pid, x, ok: (o.avisos32 || {})[pid], det: o.numero + ' · ' + o.tipo, msg: () => msgOT32(o, pid), marcar: () => avisoOT32(o.id, pid) }); }));
  if (C.jefe && typeof jefe85 === 'function') { const J = jefe85(); let tot = 0; try { const g = centro85().g; tot = g.alist.length + g.env.length + g.ejec.length + g.rev.length; } catch (e) {}
    if (J && tot) out.jefe.push({ id: J.id, x: { p: J, tipo: 'empleado', rol: J.cargo || 'Jefe de campo' }, ok: W.waJefe === hoy ? hoy : '', det: tot + (tot === 1 ? ' orden por atender' : ' órdenes por atender'), msg: () => msgJefe85(), marcar: () => { W115().waJefe = hoyLocal(); guardarEstado(); } }); }
  out.por = TIPOS115.reduce((s, T) => s + out[T.k].filter(r => !r.ok).length, 0); return out; }
let wa115 = {};
function centroWa115() { const P = pendientes115(), W = W115(); wa115 = {};
  const fila = (T, r, i) => { const tel = tel32(r.x.p.telefono); const key = T.k + i; wa115[key] = r;
    return `<div class="w115-r ${r.ok ? 'ok' : ''}">${avatar32(r.x.p)}<div class="w115-n"><b>${esc(r.x.p.nombre)}</b><span>${esc(r.det || '')}${r.ok ? (r.det ? ' · ' : '') + 'enviado ' + esc(String(r.ok).length > 10 ? String(r.ok).slice(11, 16) : 'hoy') : ''}</span></div>
      <div class="w115-a">${tel ? `<a class="btn ${r.ok ? 'ghost' : 'primary'} small" target="_blank" rel="noopener" href="${wa32(tel, r.msg())}" onclick="enviado115('${key}')">${r.ok ? 'Reenviar' : 'Enviar'}</a>` : `<button class="btn ghost small" onclick="telefono115('${r.id}')">Agregar celular</button>`}${T.k === 'dia' && P.fecha ? `<button class="btn ghost small" onclick="tarjetasDia115('${P.fecha}',['${r.id}'])">Tarjeta</button>` : ''}<button class="btn ghost small" onclick="ver115('${key}')">Ver</button></div></div>`; };
  const bloques = TIPOS115.map(T => { const xs = P[T.k]; const on = W.waCfg[T.k]; const por = xs.filter(r => !r.ok).length;
    const det = T.k === 'dia' && P.fecha ? ' del ' + diaTxt32(P.fecha) : '';
    return `<section class="w115-t ${on ? '' : 'off'}"><header><div><b>${T.t}${det}</b><span>${T.a}, ${T.c}: ${T.q}.</span></div><label class="w115-sw" title="${on ? 'Apagar' : 'Encender'} este aviso"><input type="checkbox" ${on ? 'checked' : ''} onchange="tipo115('${T.k}', this.checked)"><i></i></label></header>
      ${on ? (xs.length ? `<div class="w115-l">${xs.map((r, i) => fila(T, r, i)).join('')}</div>` : `<p class="w115-v">${{ dia: 'No hay pesadas recientes por reportar.', pago: 'No hay pagos de las últimas dos semanas.', ot: 'No hay órdenes con personas asignadas.', jefe: typeof jefe85 === 'function' && jefe85() ? 'El jefe no tiene órdenes pendientes.' : 'Elija un jefe de campo en Personal para usar este aviso.' }[T.k]}</p>`) + (por ? `<p class="w115-c">${por} por enviar</p>` : '') : '<p class="w115-v">Apagado.</p>'}</section>`; }).join('');
  openModal(`<h3>Avisos por WhatsApp</h3><p class="hint">La app prepara cada mensaje con los datos de la finca; usted lo revisa y lo envía desde su WhatsApp. Nada se envía solo.</p>
    <div class="w115">${bloques}</div>
    <div class="modal-actions"><button class="btn ghost" onclick="reportesDia32()">Reportes de otro día</button><button class="btn primary" onclick="closeModal()">Listo</button></div>`, true); hidratar32(document.getElementById('modal-box')); }
function enviado115(key) { const r = wa115[key]; if (!r) return; try { r.marcar(); } catch (e) {} setTimeout(() => { if (document.querySelector('.w115')) centroWa115(); try { pintarWa32(); } catch (e) {} }, 450); }
function ver115(key) { const r = wa115[key]; if (!r) return; openModal(`<h3>Mensaje para ${esc(pn115(r.x.p.nombre))}</h3><div class="w115-m">${esc(r.msg())}</div><div class="modal-actions"><button class="btn ghost" onclick="centroWa115()">Volver</button><button class="btn primary" onclick="copiar115('${key}')">Copiar</button></div>`); }
function copiar115(key) { const r = wa115[key]; if (!r) return; const t = r.msg(); try { navigator.clipboard.writeText(t).then(() => toast('Mensaje copiado: péguelo en WhatsApp.', 'ok'), () => toast('No se pudo copiar; selecciónelo y cópielo.', 'err')); } catch (e) {} }
function tipo115(k, on) { W115().waCfg[k] = !!on; guardarEstado(); centroWa115(); try { pintarWa32(); } catch (e) {} }
function telefono115(id) { const x = persona32(id) || (typeof jefe85 === 'function' && jefe85() && jefe85().id === id ? { p: jefe85(), tipo: 'empleado' } : null); if (!x) return;
  openModal(`<h3>Celular de ${esc(x.p.nombre)}</h3><p class="hint">Número con WhatsApp, de 10 dígitos (por ejemplo 310 555 1234). El indicativo de Colombia (+57) se agrega solo.</p><div class="fgrid"><label class="f">Celular<input id="t115-tel" inputmode="tel" value="${esc(x.p.telefono || '')}" placeholder="310 555 1234"></label></div>
    <div class="modal-actions"><button class="btn ghost" onclick="centroWa115()">Volver</button><button class="btn primary" onclick="guardarTel115('${id}')">Guardar</button></div>`); }
function guardarTel115(id) { const x = persona32(id) || (typeof jefe85 === 'function' && jefe85() && jefe85().id === id ? { p: jefe85(), tipo: 'empleado' } : null); if (!x) return; const v = document.getElementById('t115-tel').value.trim(); if (!tel32(v)) { toast('Escriba un celular de 10 dígitos.', 'err'); return; }
  const antes = x.p.telefono || '—'; x.p.telefono = v; x.p.modificado = ahoraISO(); registrarCambio(x.tipo, id, x.p.nombre, 'Edición', 'Teléfono: ' + antes + ' → ' + v); guardarEstado(); try { renderTrabajadores(); } catch (e) {} centroWa115(); }
/* Tarjeta: en Hoy solo con avisos por enviar; en Personal siempre, con sus herramientas aparte. */
pintarWa32 = function () { const P = pendientes115(); const ico = '<span class="wa32-i"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Zm-3 5.2c.2 0 .5 0 .7.5l.7 1.7c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.7 2.6l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 1-.9 1.8-1.9 1.8-3.3 0-6.4-3.3-6.4-6.3 0-1 .7-1.9 1.5-1.9Z" fill="currentColor"/></svg></span>';
  const partes = TIPOS115.map(T => { const n = P[T.k].filter(r => !r.ok).length; return n ? n + ' ' + { dia: n === 1 ? 'reporte del día' : 'reportes del día', pago: n === 1 ? 'comprobante de pago' : 'comprobantes de pago', ot: n === 1 ? 'aviso de orden' : 'avisos de orden', jefe: 'resumen para el jefe' }[T.k] : ''; }).filter(Boolean);
  const tarjeta = (conHerr) => `<div class="wa32-c w115-card">${ico}<div><b>${P.por ? P.por + (P.por === 1 ? ' aviso listo' : ' avisos listos') + ' para WhatsApp' : 'Avisos por WhatsApp al día'}</b><span>${P.por ? esc(partes.join(' · ')) : 'Reportes del día, comprobantes de pago, órdenes y pendientes del jefe.'}</span></div>
    <button class="btn ${P.por ? 'primary' : 'ghost'} small" onclick="centroWa115()">${P.por ? 'Revisar y enviar' : 'Abrir'}</button></div>${conHerr ? `<div class="w115-h"><span>Herramientas del personal</span><button class="btn ghost small" onclick="modoTrabajador32()">Modo trabajador</button><button class="btn ghost small" onclick="repCarnes32()">Carnés (PDF)</button></div>` : ''}`;
  ['view-personal', 'view-hoy'].forEach(v => { const sec = document.getElementById(v); if (!sec) return; const hs = sec.querySelectorAll('.wa32-h'); let h = hs[0] || null; for (let i = 1; i < hs.length; i++) hs[i].remove();
    const html = v === 'view-hoy' ? (P.por ? tarjeta(false) : '') : tarjeta(true);
    if (!html) { if (h) { const c = h.querySelector('#c85-hoy'); if (c) h.replaceWith(c); else h.remove(); } return; }
    if (!h) { h = document.createElement('div'); h.className = 'wa32-h'; sec.insertAdjacentElement('afterbegin', h); }
    if (h.dataset.h !== html) { const c = h.querySelector('#c85-hoy'); h.dataset.h = html; h.innerHTML = html; if (c) h.insertAdjacentElement('afterbegin', c); } }); };
