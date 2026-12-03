/* ================= v90 · La finca en foco llega a Cosecha, Comercial, Finanzas, Bodega, Personal y Labores ================= */
/* Mientras se dibuja un módulo con una finca en foco, los datos se ven filtrados a esa finca; al terminar se restauran.
   Nada se guarda mientras dura el filtro, para no perder datos de las otras fincas. */
window.__scope90 = ''; let pend90 = false;
const varias90 = () => fincasActivas().length > 1;
function fincaDeMov90(m) { if (m.fincaId) return m.fincaId; if (m.loteId) { const l = lotes.find(x => x.id === m.loteId); if (l) return l.fincaId; } return null; }
function sinFinca90() { if (!varias90()) return { movs: [], act: [], emp: [] }; return { movs: movimientos.filter(m => !fincaDeMov90(m) && m.tipo !== 'traslado'), act: activos.filter(a => !a.fincaId && !(a.loteId && lotes.some(l => l.id === a.loteId))), emp: empleados.filter(e => !e.fincaId && !e.fechaRetiro) }; }
function conFoco90(fn, ctx, args) {
  const F = foco82; if (!F || window.__scope90 || !varias90()) return fn.apply(ctx, args);
  const B = { lotes, registros, beneficios, labores, ordenes, planesAgro, partidas, ventas, movimientos, empleados, activos, insumos, trillas: TZ && TZ.trillas, tz: TZ ? { tostiones: TZ.tostiones, lotesPT: TZ.lotesPT, pedidos: TZ.pedidos, pos: TZ.pos, ajustesPT: TZ.ajustesPT } : null };
  const L = new Set(lotes.filter(l => l.fincaId === F).map(l => l.id)); const benL = new Map(beneficios.map(b => [b.id, b.loteId]));
  const P = new Set(partidas.filter(p => p.fincaId ? p.fincaId === F : (p.beneficioIds || []).some(id => L.has(benL.get(id)))).map(p => p.id));
  const nomL = new Set(lotes.filter(l => L.has(l.id)).map(l => l.nombre));
  window.__scope90 = F;
  try {
    lotes = B.lotes.filter(l => l.fincaId === F); registros = B.registros.filter(r => L.has(r.loteId)); beneficios = B.beneficios.filter(b => L.has(b.loteId)); labores = B.labores.filter(x => L.has(x.loteId));
    ordenes = B.ordenes.filter(o => L.has(o.loteId)); planesAgro = B.planesAgro.filter(a => L.has(a.loteId)); partidas = B.partidas.filter(p => P.has(p.id));
    ventas = B.ventas.filter(v => (v.partidas || []).length ? v.partidas.some(x => P.has(x.partidaId)) : v.fincaId === F);
    movimientos = B.movimientos.filter(m => fincaDeMov90(m) === F); empleados = B.empleados.filter(e => e.fincaId === F); activos = B.activos.filter(a => a.fincaId === F || (a.loteId && L.has(a.loteId)));
    insumos = B.insumos.filter(i => !i.lote || nomL.has(i.lote)); if (TZ && B.trillas) { TZ.trillas = B.trillas.filter(t => P.has(t.partidaId)); const Tr = new Set(TZ.trillas.map(t => t.id)); TZ.tostiones = (B.tz.tostiones || []).filter(t => Tr.has(t.trillaId) || P.has(t.partidaId)); const To = new Set(TZ.tostiones.map(t => t.id)); TZ.lotesPT = (B.tz.lotesPT || []).filter(x => To.has(x.tostionId)); TZ.ajustesPT = []; TZ.pedidos = []; TZ.pos = []; }
    return fn.apply(ctx, args);
  } finally {
    lotes = B.lotes; registros = B.registros; beneficios = B.beneficios; labores = B.labores; ordenes = B.ordenes; planesAgro = B.planesAgro; partidas = B.partidas; ventas = B.ventas; movimientos = B.movimientos; empleados = B.empleados; activos = B.activos; insumos = B.insumos; if (TZ && B.trillas) { TZ.trillas = B.trillas; Object.assign(TZ, B.tz); }
    window.__scope90 = ''; if (pend90) { pend90 = false; try { guardarEstado(); } catch (e) {} }
    setTimeout(() => { try { banda90(); } catch (e) {} }, 0);
  } }
(function () { const _g = guardarEstado; guardarEstado = function () { if (window.__scope90) { pend90 = true; return Promise.resolve(); } return _g.apply(this, arguments); }; })();
const envolver90 = f => function () { return conFoco90(f, this, arguments); };
render = envolver90(render); renderFinanzas = envolver90(renderFinanzas); renderComercial = envolver90(renderComercial); renderInventario80 = envolver90(renderInventario80);
renderTrabajadores = envolver90(renderTrabajadores); renderOperacion = envolver90(renderOperacion); showPer = envolver90(showPer); showOp = envolver90(showOp); renderPlaneacion = envolver90(renderPlaneacion); renderHoy = envolver90(renderHoy);

/* Banda en cada módulo: qué finca se está viendo y qué datos no tienen finca */
const VIEWS90 = { panel: 'Cosecha', finanzas: 'Finanzas', comercial: 'Comercial', inventario: 'Bodega y activos', personal: 'Personal', operacion: 'Labores', planeacion: 'Labores', hoy: 'Inicio' };
function banda90() { document.querySelectorAll('.fo90').forEach(x => x.remove()); if (!foco82 || !varias90() || !VIEWS90[vistaActual]) return; const v = document.getElementById('view-' + vistaActual); if (!v) return; const f = fincas.find(x => x.id === foco82); if (!f) return;
  const S = sinFinca90(); const n = vistaActual === 'finanzas' ? S.movs.length + S.act.length : vistaActual === 'personal' ? S.emp.length : vistaActual === 'inventario' ? S.act.length : 0;
  const notas = { finanzas: 'Resultados de esta finca. Caja, bancos, préstamos y las ventas de la tienda de café tostado son de toda la operación.', panel: 'Pesadas, pases y beneficio de esta finca. Los pagos y adelantos de los recolectores son de toda la operación.', personal: 'Empleados asignados a esta finca. Los recolectores trabajan en todas.', inventario: 'Los insumos de bodega son comunes; los activos se filtran por finca.' };
  v.insertAdjacentHTML('afterbegin', `<div class="fo90"><i></i><span>Viendo solo <b>${esc(f.nombre)}</b>${notas[vistaActual] ? ' · ' + esc(notas[vistaActual]) : ''}</span>${n ? `<button class="btn ghost small" onclick="asignar90()">${n} sin finca: asignar</button>` : ''}<button class="btn ghost small" onclick="enfocar82('')">Ver todas las fincas</button></div>`); }
(function () { const _s = showView; showView = function () { const r = _s.apply(this, arguments); try { banda90(); } catch (e) {} return r; }; })();

/* Asignar a una finca lo que no tiene: movimientos, activos y empleados */
function asignar90() { const S = sinFinca90(); const F = fincasActivas(); const sel = (k, id) => `<select data-k="${k}" data-id="${id}"><option value="">Sin finca</option>${F.map(f => `<option value="${f.id}" ${f.id === foco82 ? '' : ''}>${esc(f.nombre)}</option>`).join('')}</select>`;
  const fila = (k, id, t, s) => `<div class="as90-r"><div><b>${esc(t)}</b><span>${esc(s)}</span></div>${sel(k, id)}</div>`;
  openModal(`<h3>Asignar a cada finca</h3><p class="hint">Para que cada finca muestre sus propios costos, indique a cuál pertenece cada registro. Lo que es de toda la operación (por ejemplo, la contabilidad general) puede quedar sin finca y solo se verá en «Todas las fincas».</p>
    <div class="mp-btns">${F.map(f => `<button class="btn ghost small" onclick="document.querySelectorAll('.as90 select').forEach(s=>s.value='${f.id}')">Todo a ${esc(f.nombre)}</button>`).join('')}</div>
    <div class="as90">${S.movs.length ? `<div class="sec-label">Movimientos de dinero <span class="sub">${S.movs.length}</span></div>${S.movs.map(m => fila('mov', m.id, m.concepto || nomCuenta(m.cuenta), fechaCorta(m.fecha) + ' ' + m.fecha.slice(0, 4) + ' · ' + fmt(m.valor) + ' · ' + (TIPOS_MOV[m.tipo] || m.tipo))).join('')}` : ''}
      ${S.act.length ? `<div class="sec-label">Activos <span class="sub">${S.act.length}</span></div>${S.act.map(a => fila('act', a.id, a.nombre, (a.categoria || '') + ' · ' + fmt(a.costo))).join('')}` : ''}
      ${S.emp.length ? `<div class="sec-label">Empleados <span class="sub">${S.emp.length}</span></div>${S.emp.map(e => fila('emp', e.id, e.nombre, e.cargo || '')).join('')}` : ''}</div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardarAsig90()">Guardar</button></div>`, true); }
function guardarAsig90() { let n = 0; document.querySelectorAll('.as90 select').forEach(s => { if (!s.value) return; const L = { mov: movimientos, act: activos, emp: empleados }[s.dataset.k]; const x = L && L.find(y => y.id === s.dataset.id); if (x) { x.fincaId = s.value; n++; } }); guardarEstado(); closeModal(); showView(vistaActual); toast(n + ' registro' + (n === 1 ? '' : 's') + ' asignado' + (n === 1 ? '' : 's'), 'ok'); }

/* Campo «Finca» en los formularios de movimiento, empleado y activo (solo con varias fincas) */
const selFinca90 = (id, val, vacio) => `<label class="f">Finca<select id="${id}">${vacio ? `<option value="">${vacio}</option>` : ''}${fincasActivas().map(f => `<option value="${f.id}" ${f.id === val ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('')}</select></label>`;
(function () { const _p = pintarMovimiento; pintarMovimiento = function () { const r = _p.apply(this, arguments); try { if (!varias90() || _mvDraft.tipo === 'traslado') return r; const m = _mvDraft; const anc = document.querySelector('#modal-box #mv-fecha'); const g = anc && anc.closest('.fgrid'); if (g && !document.getElementById('mv-finca')) g.insertAdjacentHTML('beforeend', selFinca90('mv-finca', m.fincaId || fincaDeMov90(m) || foco82, 'De toda la operación')); } catch (e) {} return r; }; })();
(function () { const _l = leerMovimiento; leerMovimiento = function () { const m = _l.apply(this, arguments); const e = document.getElementById('mv-finca'); if (e) m.fincaId = e.value || null; if (m.loteId) { const l = lotes.find(x => x.id === m.loteId); if (l) m.fincaId = l.fincaId; } return m; }; })();
(function () { const _f = empleadoForm81; empleadoForm81 = function (id) { const r = _f.apply(this, arguments); try { if (!varias90()) return r; const e = id ? empleados.find(x => x.id === id) : null; const j = document.getElementById('e81-j'); if (j) j.closest('label').insertAdjacentHTML('afterend', selFinca90('e81-fz', e ? e.fincaId : foco82, 'Todas (rota entre fincas)')); } catch (x) {} return r; }; })();
(function () { const _g = guardarEmp81; guardarEmp81 = function (id) { const e = document.getElementById('e81-fz'); const v = e ? e.value : undefined; const n = empleados.length; const r = _g.apply(this, arguments); if (v !== undefined) { const x = id ? empleados.find(y => y.id === id) : (empleados.length > n ? empleados[empleados.length - 1] : null); if (x) { x.fincaId = v || null; guardarEstado(); } } return r; }; })();
(function () { const _f = activoForm80; activoForm80 = function (id) { const r = _f.apply(this, arguments); try { if (!varias90()) return r; const a = id ? activos.find(x => x.id === id) : null; const n = document.getElementById('a80-n'); const g = n && n.closest('.fgrid'); if (g) g.insertAdjacentHTML('beforeend', selFinca90('a80-fz', a ? a.fincaId : foco82, 'De toda la operación')); } catch (x) {} return r; }; })();
(function () { const _g = guardarActivo80; guardarActivo80 = function (id) { const e = document.getElementById('a80-fz'); const v = e ? e.value : undefined; const n = activos.length; const r = _g.apply(this, arguments); if (v !== undefined) { const x = id ? activos.find(y => y.id === id) : (activos.length > n ? activos[activos.length - 1] : null); if (x) { x.fincaId = v || null; guardarEstado(); } } return r; }; })();
/* Lo nuevo que se registra con una finca en foco queda de esa finca */
(function () { const _a = abrirMovimiento; abrirMovimiento = function (id) { const r = _a.apply(this, arguments); try { if (!id && foco82 && varias90() && window._mvDraft && !_mvDraft.fincaId) { _mvDraft.fincaId = foco82; pintarMovimiento(); } } catch (e) {} return r; }; })();
