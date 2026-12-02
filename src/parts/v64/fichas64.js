/* ================= v64 · Ver antes de editar, precio del día, marca y cinta a lo ancho =================
   1. Tocar un comprador o proveedor, o un registro de cosecha, abre primero su ficha (lo que es, lo que ha pasado, en qué
      estado está) y desde ahí «Editar». Antes saltaba directo al formulario.
   2. Precio interno de referencia de la Federación con su fecha: se anota el del día y la app avisa cuando está viejo.
      La página no puede consultar sitios externos por su cuenta (el visor lo bloquea), así que el dato lo trae usted
      o Claude, y siempre se ve de qué día es.
   3. alert() tampoco se muestra dentro de la app publicada: sus mensajes pasan a avisos visibles. */
try { window.alert = m => { try { toast(String(m), 'err'); } catch (e) {} }; } catch (e) {}

const ini64 = n => String(n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const hue64 = n => { let h = 0; for (const c of String(n || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
function cab64(o) { return `<header class="f64-cab"><i class="f64-av" style="--h:${hue64(o.nombre)}">${esc(ini64(o.nombre))}</i><div><span>${esc(o.k)}</span><h3>${esc(o.nombre)}</h3><small>${o.sub || ''}</small></div>${o.chip ? `<em class="f64-chip ${o.chipT || ''}">${esc(o.chip)}</em>` : ''}</header>`; }
function kp64(L) { return `<div class="f64-k">${L.map(([t, v, s, c]) => `<div><span>${t}</span><b class="${c || ''}">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`; }

/* ---------- Ficha de tercero ---------- */
const _abrirTercero64 = abrirTercero;
abrirTercero = function (id, editar) { if (!id || editar) return _abrirTercero64.call(this, id); return verTercero64(id); };
function verTercero64(id) { const t = terceros.find(x => x.id === id); if (!t) return;
  const vs = ventas.filter(v => v.terceroId === id).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const cs = movimientos.filter(m => m.terceroId === id).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const vTot = vs.reduce((s, v) => s + valorVenta(v).neto, 0), kg = vs.reduce((s, v) => s + n0(v.kg), 0), cxc = vs.reduce((s, v) => s + saldoVenta(v), 0);
  const cTot = cs.filter(m => m.tipo === 'egreso' || m.tipo === 'compra' || m.tipo === 'inversion').reduce((s, m) => s + n0(m.valor), 0), cxp = cs.reduce((s, m) => s + saldoMovimiento(m), 0);
  const ult = [vs[0] && vs[0].fecha, cs[0] && cs[0].fecha].filter(Boolean).sort().pop();
  const precio = kg ? vTot / kg * 125 : null; const esCli = /cliente/i.test(t.tipo || ''), esProv = /proveedor/i.test(t.tipo || '');
  const datos = [['NIT o cédula', t.nit], ['Teléfono', t.telefono], ['Ciudad', t.ciudad], ['Correo', t.correo]];
  openModal(`<div class="f64">${cab64({ k: 'Comprador o proveedor', nombre: t.nombre, sub: [t.nit && 'NIT ' + esc(t.nit), t.ciudad && esc(t.ciudad)].filter(Boolean).join(' · ') || 'Sin datos de contacto', chip: t.tipo || 'Otro' })}
    ${kp64([[esCli || vs.length ? 'Ventas' : 'Compras', fmtCorto(esCli || vs.length ? vTot : cTot), esCli || vs.length ? (vs.length + ' venta' + (vs.length === 1 ? '' : 's') + (kg ? ' · ' + num(Math.round(kg)) + ' kg' : '')) : cs.length + ' movimiento(s)'], [cxc ? 'Le debe a la finca' : 'La finca le debe', fmtCorto(cxc || cxp), cxc || cxp ? 'saldo pendiente' : 'al día', cxc || cxp ? 'wa' : 'ok'], ['Precio promedio', precio ? fmtCorto(precio) : '—', precio ? 'por carga de 125 kg' : 'sin ventas'], ['Última operación', ult ? fechaCorta(ult) : '—', ult ? ult.slice(0, 4) : 'sin movimientos']])}
    <div class="f64-g"><section><h4>Datos</h4><dl class="f64-dl">${datos.map(([k, v]) => `<dt>${k}</dt><dd>${v ? esc(v) : '<i>Falta</i>'}</dd>`).join('')}</dl>${datos.some(d => !d[1]) ? `<p class="f64-falta">Faltan ${datos.filter(d => !d[1]).length} dato(s). Complételos con «Editar».</p>` : ''}</section>
      <section><h4>${vs.length ? 'Ventas' : 'Movimientos'}</h4>${vs.length ? `<table class="f64-t"><thead><tr><th>Fecha</th><th class="n">Kg</th><th class="n">Neto</th><th class="n">Saldo</th></tr></thead><tbody>${vs.slice(0, 6).map(v => `<tr><td>${fechaCorta(v.fecha)} ${String(v.fecha).slice(0, 4)}</td><td class="n">${num(n0(v.kg))}</td><td class="n">${fmt(valorVenta(v).neto)}</td><td class="n ${saldoVenta(v) ? 'wa' : ''}">${saldoVenta(v) ? fmt(saldoVenta(v)) : 'pagada'}</td></tr>`).join('')}</tbody></table>`
        : cs.length ? `<table class="f64-t"><thead><tr><th>Fecha</th><th>Concepto</th><th class="n">Valor</th></tr></thead><tbody>${cs.slice(0, 6).map(m => `<tr><td>${fechaCorta(m.fecha)}</td><td>${esc(m.concepto || m.tipo || '')}</td><td class="n">${fmt(n0(m.valor))}</td></tr>`).join('')}</tbody></table>` : '<p class="f64-vac">Todavía no hay operaciones con este tercero.</p>'}</section></div></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button>${esCli ? `<button class="btn ghost" onclick="closeModal();ir('comercial');abrirVenta()">+ Venta</button>` : ''}${esProv ? `<button class="btn ghost" onclick="closeModal();ir('finanzas');abrirMovimiento()">+ Compra</button>` : ''}<button class="btn primary" onclick="abrirTercero('${id}', true)">Editar</button></div>`, true); }

/* ---------- Ficha de registro de cosecha ---------- */
const _abrirEditarRegistro64 = abrirEditarRegistro;
abrirEditarRegistro = function (id, editar) { if (editar) return _abrirEditarRegistro64.call(this, id); return verRegistro64(id); };
function verRegistro64(id) { const r = registros.find(x => x.id === id); if (!r) return; const pg = pagoDeRegistro(r), bn = beneficioDeRegistro(r);
  const kgh = n0(r.horas) ? n0(r.kg) / n0(r.horas) : null; const meta = n0(metas().metaKgH) || null; const dia = registros.filter(x => x.fecha === r.fecha && x.loteId === r.loteId); const kgDia = dia.reduce((s, x) => s + n0(x.kg), 0);
  const rank = dia.slice().sort((a, b) => n0(b.kg) - n0(a.kg)).findIndex(x => x.id === id) + 1;
  const pes = Array.isArray(r.pesadas) ? r.pesadas : []; const pago = pagoRegistro(r);
  const linea = (t, v) => `<div class="f64-l"><span>${t}</span><b>${v}</b></div>`;
  openModal(`<div class="f64">${cab64({ k: 'Registro de cosecha · ' + esc(codigoPesada(r)), nombre: r.recolector || 'Recolector', sub: fechaLarga(r.fecha) + ' · ' + esc(r.loteNombre || r.lote || '') + ' · pase ' + esc(r.pasada || 1), chip: pg ? 'Pagado' : 'Por pagar', chipT: pg ? 'ok' : 'wa' })}
    ${kp64([['Cereza', num(redondear(n0(r.kg), 1)) + '<small> kg</small>', rank ? 'puesto ' + rank + ' de ' + dia.length + ' ese día' : ''], ['Productividad', kgh != null ? num(redondear(kgh, 1)) + '<small> kg/h</small>' : '—', meta ? (kgh >= meta ? 'sobre' : 'bajo') + ' la meta de ' + num(meta) : num(n0(r.horas)) + ' horas', meta && kgh != null ? (kgh >= meta ? 'ok' : 'dn') : ''], ['A pagar', fmt(pago), r.formaPago === 'Por jornal' ? 'por jornal' : '$' + num(n0(r.valorKg || r.tarifa || 0)) + ' por kilo'], ['Aporte al día', kgDia ? num(Math.round(n0(r.kg) / kgDia * 100)) + '<small> %</small>' : '—', 'de ' + num(Math.round(kgDia)) + ' kg del lote']])}
    <div class="f64-g"><section><h4>Jornada</h4>${linea('Horario', r.horaInicio && r.horaFin ? esc(r.horaInicio) + ' – ' + esc(r.horaFin) : num(n0(r.horas)) + ' h')}${linea('Mañana / tarde', r.kgManana != null || r.kgTarde != null ? num(n0(r.kgManana)) + ' / ' + num(n0(r.kgTarde)) + ' kg' : '—')}${linea('Ciclo', esc(r.tipo || 'Principal'))}${linea('Variedad', esc(r.variedadNombre || r.variedad || '—'))}${linea('Responsable', esc(r.responsable || '—'))}${r.obsDia || r.obs ? `<p class="f64-obs">${esc(r.obsDia || r.obs)}</p>` : ''}</section>
      <section><h4>Estado</h4>${linea('Pago', pg ? 'Pagado el ' + fechaCorta(pg.fecha) : '<span class="wa">Pendiente</span>')}${linea('Beneficio', bn ? 'Beneficiado el ' + fechaCorta(bn.fecha) : '<span class="wa">Sin beneficiar</span>')}${linea('Código', `<span class="mono">${esc(codigoPesada(r))}</span>`)}
        ${pes.length ? `<h4 style="margin-top:14px">Pesadas</h4><div class="f64-pes">${pes.map(p => `<span><i>${esc(p.h || '—')}</i>${num(n0(p.kg))} kg</span>`).join('')}</div>` : ''}</section></div></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button><button class="btn primary" onclick="abrirEditarRegistro('${id}', true)">Editar registro</button></div>`, true); }

/* ---------- Precio interno de referencia del día ---------- */
function precioFNC64() { const p = (climaConfig && climaConfig.precioFNC) || null; return p && n0(p.v) > 0 ? p : null; }
const _precioRefCarga64 = precioRefCarga;
precioRefCarga = function () { const p = precioFNC64(); if (p) return { v: n0(p.v), fuente: 'Precio interno de referencia FNC del ' + fechaCorta(p.fecha) + ' ' + String(p.fecha).slice(0, 4), fecha: p.fecha }; return _precioRefCarga64.apply(this, arguments); };
async function anotarPrecio64() { const p = precioFNC64(); const d = document.createElement('div'); d.className = 'dlg61'; d.innerHTML = `<div class="dlg61-c"><h3>Precio interno de referencia</h3><p>El que publica la Federación Nacional de Cafeteros para la carga de 125 kg de pergamino seco. Se usa en valores de inventario, proyecciones y en la cinta.</p>
    <div class="f64-pf"><label class="f">Precio por carga<input id="p64-v" inputmode="numeric" value="${p ? Math.round(n0(p.v)) : ''}" placeholder="Ej. 2070000"></label><label class="f">Fecha del precio<input id="p64-f" type="date" value="${p ? p.fecha : hoyLocal()}"></label></div>
    <p class="f64-nota">Consúltelo en federaciondecafeteros.org (Precio del café) o pídaselo a Claude en el chat.</p><div class="dlg61-a"><button type="button" class="btn ghost" data-r="0">Cancelar</button><button type="button" class="btn primary" data-r="1">Guardar precio</button></div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => { d.classList.add('on'); document.getElementById('p64-v').focus(); });
  const fin = ok => { if (ok) { const v = n0(nkg44(String(document.getElementById('p64-v').value).replace(/\.(?=\d{3}(\D|$))/g, ''))); const f = document.getElementById('p64-f').value; if (!(v > 100000)) { toast('Escriba el precio por carga, por ejemplo 2070000.', 'err'); return; } climaConfig.precioFNC = { v, fecha: f || hoyLocal(), fuente: 'FNC' }; guardarEstado(); toast('Precio de referencia: $' + num(v) + ' del ' + fechaCorta(f)); try { pintarCinta60(); } catch (e) {} } d.remove(); };
  d.querySelectorAll('[data-r]').forEach(b => b.onclick = () => fin(b.dataset.r === '1')); d.onclick = e => { if (e.target === d) fin(false); }; d.addEventListener('keydown', e => { if (e.key === 'Escape') fin(false); if (e.key === 'Enter') fin(true); }); }
/* Cinta: el precio muestra su fecha y avisa si está viejo; tocarlo permite actualizarlo */
(function () { const base = datosCinta60; datosCinta60 = function () { const L = base.apply(this, arguments); const i = L.findIndex(x => x.t === 'Precio de referencia'); const p = precioFNC64();
    const it = { t: 'Precio FNC', v: p ? '$' + num(Math.round(n0(p.v))) : 'Anotar', s: p ? 'carga' : '', ir: 'anotarPrecio64()', tip: p ? 'Precio interno de referencia del ' + fechaLarga(p.fecha) + '. Toque para actualizar.' : 'Toque para anotar el precio interno de referencia del día' };
    if (p) { const dd = Math.round((parseFecha(hoyLocal()) - parseFecha(p.fecha)) / 864e5); it.d = dd <= 0 ? '<em class="up">hoy</em>' : `<em class="${dd > 3 ? 'wa' : ''}">${dd === 1 ? 'ayer' : 'hace ' + dd + ' días'}</em>`; } else it.d = '<em class="wa">sin dato del día</em>';
    if (i >= 0) L.splice(i, 1, it); else L.unshift(it); return L; }; })();
