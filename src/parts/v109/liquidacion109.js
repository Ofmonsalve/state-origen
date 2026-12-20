/* ================= v109 · Liquidaciones de personas =================
   Una sola liquidación por persona que reúne todo lo que hizo en el corte: la recolección (kilos o jornales) y las demás
   labores (jornales de guadaña, fumigación, abonada…, o trabajos por contrato pagados por unidad), con anticipos,
   préstamos, descuentos y bonificaciones. Cuatro cortes: por pase, semanal, por cosecha (principal o mitaca) y definitiva.
   La definitiva, si la persona tiene contrato laboral, suma un cálculo de cesantías, intereses, prima y vacaciones con las
   reglas y valores a la vista, para que el dueño lo confirme antes de pagar.
   Las labores de una persona se guardan en «labores» con su trabajadorId, así entran a los costos del lote como cualquier
   labor; en la contabilidad quedan por pagar (2505) hasta que se liquidan. */
const CORTES109 = [['pase', 'Por pase'], ['semana', 'Semanal'], ['cosecha', 'Por cosecha'], ['definitiva', 'Definitiva']];
const UNIDADES109 = ['jornal', 'árbol', 'hoyo', 'metro', 'surco', 'kilo', 'hectárea', 'unidad'];
const VINCULOS109 = { jornal: 'Por jornal o a destajo, sin prestaciones', laboral: 'Contrato laboral (obra o labor), con prestaciones' };
let LQ109 = { corte: 'semana', ref: null, tid: null, retiro: null };

/* ---------- Datos ---------- */
function laboresPersona109(tid) { return labores.filter(l => l.trabajadorId && (!tid || l.trabajadorId === tid)); }
function pagoDeLabor109(l) { return l && l.pagoId ? pagos.find(p => p.id === l.pagoId) || null : null; }
function valorLabor109(l) { return Math.round(n0(l.cantidad) * n0(l.valorUnit)); }
function nombreCorte109(c) { return (CORTES109.find(x => x[0] === c) || [c, c])[1]; }
function cicloTxt109(t) { return t === 'Secundaria' ? 'Mitaca' : 'Cosecha principal'; }
function rangoFechas109(fs) { const L = fs.filter(Boolean).sort(); return L.length ? { desde: L[0], hasta: L[L.length - 1] } : null; }

/* Opciones de cada corte */
function opcionesCorte109(c) {
  if (c === 'semana') return semanasLiq().map(s => ({ v: s, t: 'Semana del ' + fechaCorta(sumarDias(s, -6)) + ' al ' + fechaCorta(s) }));
  if (c === 'pase') return pases.filter(p => regsDePase(p).length).sort((a, b) => String(b.anio).localeCompare(String(a.anio)) || String(b.tipo).localeCompare(String(a.tipo)) || b.numero - a.numero)
    .map(p => { const r = rangoFechas109(regsDePase(p).map(x => x.fecha)); return { v: p.id, t: (p.codigo || 'Pase ' + p.numero) + ' · ' + cicloTxt109(p.tipo) + ' ' + p.anio + ' · ' + (p.clase || 'Pase') + ' ' + p.numero + (r ? ' · ' + fechaCorta(r.desde) + ' a ' + fechaCorta(r.hasta) : '') }; });
  if (c === 'cosecha') { const s = new Map(); registros.filter(esPagable).forEach(r => { const k = String(r.fecha).slice(0, 4) + '|' + (r.tipo === 'Secundaria' ? 'Secundaria' : 'Principal'); s.set(k, (s.get(k) || 0) + 1); });
    return [...s.keys()].sort().reverse().map(k => { const [a, t] = k.split('|'); return { v: k, t: cicloTxt109(t) + ' ' + a }; }); }
  return trabajadores.filter(t => registros.some(r => r.trabajadorId === t.id) || laboresPersona109(t.id).length || adelantos.some(a => a.trabajadorId === t.id))
    .sort((a, b) => (a.estado === 'inactivo') - (b.estado === 'inactivo') || a.nombre.localeCompare(b.nombre)).map(t => ({ v: t.id, t: t.nombre + (t.estado === 'inactivo' ? ' (retirado)' : '') }));
}

/* Qué entra en el corte: rango de fechas y filtro de pesadas */
function definicionCorte109(c, ref) {
  if (c === 'semana') { const desde = sumarDias(ref, -6); return { desde, hasta: ref, enCorte: r => r.fecha >= desde && r.fecha <= ref, titulo: 'Semana del ' + fechaCorta(desde) + ' al ' + fechaCorta(ref) }; }
  if (c === 'pase') { const p = pases.find(x => x.id === ref); if (!p) return null; const rs = regsDePase(p); const rg = rangoFechas109(rs.map(r => r.fecha)) || { desde: hoyLocal(), hasta: hoyLocal() }; const ids = new Set(rs.map(r => r.id));
    return Object.assign(rg, { enCorte: r => ids.has(r.id), titulo: (p.codigo || 'Pase ' + p.numero) + ' · ' + cicloTxt109(p.tipo) + ' ' + p.anio, pase: p }); }
  if (c === 'cosecha') { const [a, t] = String(ref).split('|'); const en = r => String(r.fecha).slice(0, 4) === a && (r.tipo === 'Secundaria' ? 'Secundaria' : 'Principal') === t;
    const rg = rangoFechas109(registros.filter(r => esPagable(r) && en(r)).map(r => r.fecha)) || { desde: a + '-01-01', hasta: a + '-12-31' }; return Object.assign(rg, { enCorte: en, titulo: cicloTxt109(t) + ' ' + a }); }
  const t = trabajadores.find(x => x.id === ref); if (!t) return null; const hasta = LQ109.retiro || t.fechaRetiro || hoyLocal();
  return { desde: '0000-01-01', hasta, enCorte: r => r.fecha <= hasta, titulo: 'Liquidación definitiva de ' + t.nombre + ' al ' + fechaCorta(hasta), definitiva: true, tid: t.id };
}

/* Liquidación de una persona en un corte */
function liq109(tid, D) {
  const rs = registros.filter(r => r.trabajadorId === tid && esPagable(r) && D.enCorte(r)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const ls = laboresPersona109(tid).filter(l => l.fecha >= D.desde && l.fecha <= D.hasta).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const rp = rs.filter(r => !pagoDeRegistro(r)), lp = ls.filter(l => !pagoDeLabor109(l));
  const movs = movsPendientes(tid, D.hasta); const S = t => movs.filter(a => tipoMov(a) === t).reduce((s, a) => s + n0(a.valor), 0);
  const recol = rs.reduce((s, r) => s + pagoRegistro(r), 0), otras = ls.reduce((s, l) => s + valorLabor109(l), 0);
  const recolPend = rp.reduce((s, r) => s + pagoRegistro(r), 0), otrasPend = lp.reduce((s, l) => s + valorLabor109(l), 0);
  const pagadoYa = (recol - recolPend) + (otras - otrasPend);
  const deuda = deudaPrestamos(tid, D.hasta); const cuotaSug = D.definitiva ? Math.max(0, deuda - S('Cuota préstamo')) : cuotaSugerida(tid, D.hasta);
  const porLabor = new Map(); ls.forEach(l => { const k = l.tipo || 'Labor'; const o = porLabor.get(k) || { tipo: k, cant: 0, unidad: l.unidad || 'jornal', v: 0, n: 0 }; o.cant += n0(l.cantidad); o.v += valorLabor109(l); o.n++; porLabor.set(k, o); });
  const x = { tid, D, rs, ls, rp, lp, movs, kg: rs.reduce((s, r) => s + n0(r.kg), 0), dias: new Set(rs.map(r => r.fecha).concat(ls.map(l => l.fecha))).size, recol, otras, recolPend, otrasPend, pagadoYa,
    ant: S('Anticipo'), des: S('Descuento'), bon: S('Bonificación'), cuotaMan: S('Cuota préstamo'), cuotaSug, deuda, porLabor: [...porLabor.values()].sort((a, b) => b.v - a.v), prest: null };
  if (D.definitiva) x.prest = prestaciones109(tid, D.hasta);
  x.bruto = recolPend + otrasPend; x.neto = x.bruto - x.ant - x.des - x.cuotaMan - x.cuotaSug + x.bon + (x.prest && x.prest.aplica ? x.prest.total : 0);
  return x;
}
function personasCorte109(D) { const ids = new Set();
  registros.filter(r => esPagable(r) && D.enCorte(r)).forEach(r => ids.add(r.trabajadorId)); laboresPersona109().filter(l => l.fecha >= D.desde && l.fecha <= D.hasta).forEach(l => ids.add(l.trabajadorId));
  if (D.definitiva) return [D.tid];
  return [...ids].filter(id => trabajadores.some(t => t.id === id)).sort((a, b) => nombreTrabajador(a).localeCompare(nombreTrabajador(b))); }

/* ---------- Prestaciones (cálculo para confirmar) ---------- */
function dias360_109(a, b) { const A = parseFecha(a), B = parseFecha(b); return (B.getUTCFullYear() - A.getUTCFullYear()) * 360 + (B.getUTCMonth() - A.getUTCMonth()) * 30 + (Math.min(B.getUTCDate(), 30) - Math.min(A.getUTCDate(), 30)) + 1; }
function ingresoDe109(t) { if (t.fechaIngreso) return t.fechaIngreso; const fs = registros.filter(r => r.trabajadorId === t.id).map(r => r.fecha).concat(laboresPersona109(t.id).map(l => l.fecha)).filter(Boolean).sort(); return fs[0] || hoyLocal(); }
function prestaciones109(tid, retiro) {
  const t = trabajadores.find(x => x.id === tid) || {}; const P = NOM().param; const ing = ingresoDe109(t); const vin = t.vinculo109 || null;
  const devengado = registros.filter(r => r.trabajadorId === tid && esPagable(r) && r.fecha >= ing && r.fecha <= retiro).reduce((s, r) => s + pagoBaseRegistro(r), 0) + laboresPersona109(tid).filter(l => l.fecha >= ing && l.fecha <= retiro).reduce((s, l) => s + valorLabor109(l), 0);
  const diasTot = Math.max(1, dias360_109(ing, retiro)); const base = devengado / diasTot * 30; const aux = base <= 2 * P.smmlv ? n0(P.aux) : 0; const baseAux = base + aux;
  const iniAnio = retiro.slice(0, 4) + '-01-01', iniSem = retiro.slice(0, 4) + (retiro.slice(5, 7) <= '06' ? '-01-01' : '-07-01');
  const dCes = dias360_109(ing > iniAnio ? ing : iniAnio, retiro), dPri = dias360_109(ing > iniSem ? ing : iniSem, retiro);
  const ces = baseAux * dCes / 360, int = ces * 0.12 * dCes / 360, pri = baseAux * dPri / 360, vac = base * diasTot / 720;
  const r = Math.round; const L = [
    { k: 'Cesantías', v: r(ces), regla: 'Salario promedio con auxilio × días del año ÷ 360', ref: 'CST art. 249 y 253', d: dCes },
    { k: 'Intereses sobre cesantías', v: r(int), regla: 'Cesantías × 12 % × días ÷ 360', ref: 'Ley 52 de 1975', d: dCes },
    { k: 'Prima de servicios', v: r(pri), regla: 'Salario promedio con auxilio × días del semestre ÷ 360', ref: 'CST art. 306', d: dPri },
    { k: 'Vacaciones no disfrutadas', v: r(vac), regla: 'Salario promedio sin auxilio × días trabajados ÷ 720', ref: 'CST art. 186 y 189', d: diasTot }];
  return { aplica: vin === 'laboral', vinculo: vin, ing, retiro, devengado: r(devengado), diasTot, base: r(base), aux: r(aux), baseAux: r(baseAux), smmlv: P.smmlv, auxLey: P.aux, anioLey: P.anio, bajoMinimo: base < P.smmlv, L, total: L.reduce((s, x) => s + x.v, 0) };
}

/* ---------- Vista ---------- */
function renderLiq109() {
  const host = document.getElementById('perview-liquidaciones'); if (!host) return;
  const ops = opcionesCorte109(LQ109.corte); if (!ops.some(o => o.v === LQ109.ref)) LQ109.ref = ops.length ? ops[0].v : null;
  const D = LQ109.ref ? definicionCorte109(LQ109.corte, LQ109.ref) : null; const L = D ? personasCorte109(D).map(id => liq109(id, D)) : []; const T = k => L.reduce((s, x) => s + n0(x[k]), 0);
  const seg = CORTES109.map(([k, t]) => `<button class="${k === LQ109.corte ? 'on' : ''}" onclick="LQ109.corte='${k}';LQ109.ref=null;LQ109.retiro=null;renderLiq109()">${t}</button>`).join('');
  const sel = ops.length ? `<label class="lq109-sel"><span>${LQ109.corte === 'definitiva' ? 'Persona' : 'Corte'}</span><select onchange="LQ109.ref=this.value;LQ109.retiro=null;renderLiq109()">${ops.map(o => `<option value="${esc(o.v)}" ${o.v === LQ109.ref ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label>` : '';
  const ret = LQ109.corte === 'definitiva' && D ? `<label class="lq109-sel"><span>Fecha de retiro</span><input type="date" value="${D.hasta}" onchange="LQ109.retiro=this.value;renderLiq109()"></label>` : '';
  const intro = { pase: 'Todo lo que cada persona recogió en el pase, con las labores que hizo en esas mismas fechas.', semana: 'La semana de cada persona: recolección y demás labores, con anticipos, cuotas y bonificaciones.', cosecha: 'La cosecha completa de cada persona, principal o mitaca, sumando recolección y labores.', definitiva: 'Lo pendiente al retiro y, con contrato laboral, las prestaciones calculadas para confirmar.' }[LQ109.corte];
  host.innerHTML = `<section class="lq109">
    <header class="lq109-cab"><div><span class="lq109-ant">Personal</span><h3>Liquidaciones</h3><p>${intro}</p></div><div class="lq109-acc"><button class="btn ghost small" onclick="formLabor109()">+ Labor de una persona</button><button class="btn ghost small" onclick="abrirMovimiento22()">+ Anticipo o descuento</button></div></header>
    <nav class="lq109-seg" aria-label="Corte de la liquidación">${seg}</nav>
    <div class="lq109-filtros">${sel}${ret}</div>
    ${!D ? `<div class="empty">${LQ109.corte === 'pase' ? 'Aún no hay pases con pesadas.' : LQ109.corte === 'cosecha' ? 'Aún no hay recolección registrada.' : 'Aún no hay personas con actividad.'}</div>` : LQ109.corte === 'definitiva' ? vistaDefinitiva109(L[0]) : `
    <div class="lq109-cifras">
      <div><span>Personas</span><b>${L.length}</b><small>${esc(D.titulo)}</small></div>
      <div><span>Recolección</span><b>${fmtCorto(T('recol'))}</b><small>${num(Math.round(T('kg')))} kg de cereza</small></div>
      <div><span>Otras labores</span><b>${fmtCorto(T('otras'))}</b><small>${L.reduce((s, x) => s + x.ls.length, 0)} registros de labor</small></div>
      <div><span>Ya pagado</span><b>${fmtCorto(T('pagadoYa'))}</b><small>en liquidaciones anteriores</small></div>
      <div class="lq109-neto"><span>Neto por pagar</span><b>${fmtCorto(L.filter(x => x.bruto > 0).reduce((s, x) => s + Math.max(0, x.neto), 0))}</b><small>descontados anticipos y cuotas</small></div>
    </div>
    <div class="card lq109-tabla"><div class="tscroll"><table class="dtable"><thead><tr><th>Persona</th><th class="num">Kg</th><th class="num">Recolección</th><th class="num">Otras labores</th><th class="num">Descuentos</th><th class="num">Bonificación</th><th class="num">Ya pagado</th><th class="num">Neto pendiente</th><th></th></tr></thead><tbody>
      ${L.map(x => { const t = trabajadores.find(y => y.id === x.tid) || {}; const desc = x.ant + x.des + x.cuotaMan + x.cuotaSug; return `<tr><td><b>${esc(t.nombre || '—')}</b><br><span class="mono lq109-cod">${esc(codPersona(t))}</span></td>
        <td class="num">${x.kg ? num(redondear(x.kg, 1)) : '—'}</td><td class="num">${x.recol ? fmt(x.recol) : '—'}</td><td class="num">${x.otras ? fmt(x.otras) : '—'}${x.porLabor.length ? `<br><small class="lq109-sub">${esc(x.porLabor.slice(0, 2).map(o => o.tipo.split(' ')[0].toLowerCase()).join(', '))}${x.porLabor.length > 2 ? '…' : ''}</small>` : ''}</td>
        <td class="num">${desc && x.bruto ? '−' + fmt(desc) : '—'}</td><td class="num">${x.bon && x.bruto ? '+' + fmt(x.bon) : '—'}</td><td class="num">${x.pagadoYa ? fmt(x.pagadoYa) : '—'}</td>
        <td class="num"><b>${x.bruto ? fmt(Math.max(0, x.neto)) : '—'}</b>${x.bruto && x.neto < -0.5 ? `<br><small class="lq109-alerta">anticipo mayor que lo ganado</small>` : ''}</td>
        <td class="actions"><button class="btn ${x.bruto ? 'primary' : 'ghost'} small" onclick="detalle109('${x.tid}')">${x.bruto ? 'Liquidar' : 'Ver'}</button></td></tr>`; }).join('') || `<tr><td colspan="9"><div class="empty">Nadie tiene recolección ni labores en este corte.</div></td></tr>`}
    </tbody></table></div><p class="hint">Cada liquidación marca como pagadas las pesadas y labores incluidas, aplica anticipos y cuotas y deja un comprobante con código. Si se equivoca, anule el pago desde el estado de cuenta: todo vuelve a quedar pendiente.</p></div>`}
    ${D ? tablaLabores109(laboresPersona109(D.definitiva ? D.tid : null).filter(l => l.fecha >= D.desde && l.fecha <= D.hasta)) : ''}
  </section>`;
}
function tablaLabores109(ls) {
  ls = ls.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<div class="card lq109-lab"><div class="title">Labores de las personas en este corte <span class="sub">jornales y trabajos por contrato que entran a la liquidación</span></div>
    ${ls.length ? `<div class="tscroll"><table class="dtable"><thead><tr><th>Fecha</th><th>Persona</th><th>Labor</th><th>Lote</th><th class="num">Cantidad</th><th class="num">Valor unitario</th><th class="num">Total</th><th>Estado</th><th></th></tr></thead><tbody>${ls.map(l => { const pg = pagoDeLabor109(l);
      return `<tr><td>${fechaCorta(l.fecha)}</td><td>${esc(nombreTrabajador(l.trabajadorId))}</td><td>${esc(l.tipo)}${l.forma === 'contrato' ? ' <span class="pill">contrato</span>' : ''}${l.nota ? `<br><small class="lq109-sub">${esc(l.nota)}</small>` : ''}</td><td>${esc(nombreLote(l.loteId) || '—')}</td>
        <td class="num">${num(redondear(n0(l.cantidad), 2))} ${esc(plural109(l.unidad || 'jornal', n0(l.cantidad)))}</td><td class="num">${fmt(l.valorUnit)}</td><td class="num"><b>${fmt(valorLabor109(l))}</b></td>
        <td>${pg ? `<span class="pill cerrada" title="${esc(pg.codigo || '')}">Pagada</span>` : '<span class="pill ejecucion">Por pagar</span>'}</td><td class="actions">${pg ? '' : `<button class="btn ghost small" onclick="formLabor109('${l.id}')">Editar</button><button class="btn danger-ghost" onclick="borrarLabor109('${l.id}')" aria-label="Eliminar">✕</button>`}</td></tr>`; }).join('')}</tbody></table></div>`
    : '<div class="empty">No hay labores registradas a nombre de las personas en estas fechas. Use «+ Labor de una persona» para sumar jornales o trabajos por contrato.</div>'}</div>`;
}
function plural109(u, n) { if (Math.abs(n - 1) < 1e-9) return u; return ({ 'árbol': 'árboles', 'unidad': 'unidades', 'jornal': 'jornales' })[u] || (u + 's'); }

/* ---------- Detalle y pago ---------- */
function lineasDetalle109(x) {
  const R = []; const porDia = new Map(); x.rp.forEach(r => { const o = porDia.get(r.fecha) || { kg: 0, v: 0, n: 0 }; o.kg += n0(r.kg); o.v += pagoRegistro(r); o.n++; porDia.set(r.fecha, o); });
  [...porDia.entries()].sort().forEach(([f, o]) => R.push({ g: 'Recolección', c: diaSemana(f) + ' ' + fechaCorta(f), d: num(redondear(o.kg, 1)) + ' kg' + (o.n > 1 ? ' · ' + o.n + ' pesadas' : ''), v: o.v }));
  x.lp.forEach(l => R.push({ g: 'Otras labores', c: (l.tipo || 'Labor') + ' · ' + fechaCorta(l.fecha), d: num(redondear(n0(l.cantidad), 2)) + ' ' + plural109(l.unidad || 'jornal', n0(l.cantidad)) + ' × ' + fmt(l.valorUnit) + (l.loteId ? ' · ' + nombreLote(l.loteId) : ''), v: valorLabor109(l) }));
  return R;
}
function detalle109(tid) {
  const D = definicionCorte109(LQ109.corte, LQ109.ref); if (!D) return; const x = liq109(tid, D); const t = trabajadores.find(y => y.id === tid) || {}; const L = lineasDetalle109(x); const pr = x.prest && x.prest.aplica ? x.prest.total : 0; const hay = x.bruto > 0 || pr > 0;
  const grupos = ['Recolección', 'Otras labores'].map(g => { const ls = L.filter(l => l.g === g); return ls.length ? `<div class="lq109-g"><h5>${g}<span>${fmt(ls.reduce((s, l) => s + l.v, 0))}</span></h5>${ls.map(l => `<div class="lq109-l"><span>${esc(l.c)}<small>${esc(l.d)}</small></span><b>${fmt(l.v)}</b></div>`).join('')}</div>` : ''; }).join('');
  openModal(`<div class="lq109-det"><h3>${hay ? 'Liquidar a' : 'Liquidación de'} ${esc(t.nombre)} <span class="mono lq109-cod">${esc(codPersona(t))}</span></h3><p class="hint">${esc(D.titulo)} · ${nombreCorte109(LQ109.corte).toLowerCase()}${x.pagadoYa ? ' · ya se le pagaron ' + fmt(x.pagadoYa) + ' de este corte' : ''}</p>
    ${hay ? `<div class="lq109-cuerpo">${grupos}${pr ? `<div class="lq109-g"><h5>Prestaciones sociales · cálculo para confirmar<span>${fmt(pr)}</span></h5>${x.prest.L.map(l => `<div class="lq109-l"><span>${l.k}<small>${l.regla} · ${num(l.d)} días</small></span><b>${fmt(l.v)}</b></div>`).join('')}</div>` : ''}</div>
    <div class="fgrid c3" style="margin-top:12px"><label class="f">Cuota del préstamo ($)<input id="lq109-cuota" type="number" min="0" step="1000" value="${Math.round(x.cuotaSug)}" oninput="tot109('${tid}')" ${x.deuda ? '' : 'disabled'}></label>
      <label class="f">Fecha de pago<input id="lq109-fecha" type="date" value="${hoyLocal()}"></label><label class="f">Medio de pago<select id="lq109-medio">${MEDIOS_PAGO.map(m => `<option>${m}</option>`).join('')}</select></label></div>
    <div class="lq109-tot" id="lq109-tot"></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="pagar109('${tid}')">Registrar pago y comprobante</button></div>`
    : `<p>No hay nada pendiente de pago en este corte.</p><div class="modal-actions"><button class="btn ghost" onclick="estadoCuenta22('${tid}')">Estado de cuenta</button><button class="btn primary" onclick="closeModal()">Cerrar</button></div>`}</div>`, true);
  if (hay) tot109(tid);
}
function cuotaElegida109(x) { const e = document.getElementById('lq109-cuota'); return Math.max(0, Math.min(e ? n0(e.value) : x.cuotaSug, Math.max(0, x.deuda - x.cuotaMan))); }
function tot109(tid) { const D = definicionCorte109(LQ109.corte, LQ109.ref); const x = liq109(tid, D); const cu = cuotaElegida109(x); const pr = x.prest && x.prest.aplica ? x.prest.total : 0;
  const neto = x.bruto - x.ant - x.des - x.cuotaMan - cu + x.bon + pr; const f = (t, v, s) => `<div><span>${t}</span><b>${s || ''}${fmt(Math.abs(v))}</b></div>`;
  document.getElementById('lq109-tot').innerHTML = f('Recolección', x.recolPend) + f('Otras labores', x.otrasPend) + (pr ? f('Prestaciones', pr, '+') : '') + (x.bon ? f('Bonificación', x.bon, '+') : '') + (x.ant + x.des ? f('Anticipos y descuentos', x.ant + x.des, '−') : '') + (x.cuotaMan + cu ? f('Cuota de préstamo', x.cuotaMan + cu, '−') : '') + `<div class="lq109-n"><span>Neto a pagar</span><b>${fmt(Math.max(0, neto))}</b></div>` + (neto < -0.5 ? '<p class="lq109-alerta">El anticipo supera lo ganado: la diferencia queda como anticipo para la próxima liquidación.</p>' : ''); }

async function pagar109(tid, silencioso) {
  const D = definicionCorte109(LQ109.corte, LQ109.ref); const x = liq109(tid, D); const t = trabajadores.find(y => y.id === tid); const prA = x.prest && x.prest.aplica ? x.prest.total : 0; if ((!x.bruto && !prA) || !t) return null;
  const g = id => { const e = document.getElementById(id); return e ? e.value : null; }; const cuota = silencioso ? Math.max(0, Math.min(x.cuotaSug, x.deuda - x.cuotaMan)) : cuotaElegida109(x);
  const fecha = (!silencioso && g('lq109-fecha')) || hoyLocal(), medio = (!silencioso && g('lq109-medio')) || 'Caja'; const pr = x.prest && x.prest.aplica ? x.prest.total : 0;
  let ant = x.ant; let neto = x.bruto - x.ant - x.des - x.cuotaMan - cuota + x.bon + pr; let arrastre = 0; if (neto < 0) { arrastre = -neto; ant = x.ant - arrastre; neto = 0; }
  const fs = x.rp.map(r => r.fecha).concat(x.lp.map(l => l.fecha)).sort(); if (!fs.length) fs.push(x.prest ? x.prest.ing : fecha, D.hasta); const tipoLiq = { semana: 'Semanal', pase: 'Pase', cosecha: 'Cosecha', definitiva: 'Retiro' }[LQ109.corte];
  const pago = { id: uid('pg'), tipoLiq, corte109: LQ109.corte, corteRef: LQ109.ref, semana: LQ109.corte === 'semana' ? LQ109.ref : null, trabajadorId: tid, fecha, medio, periodoInicio: fs[0], periodoFin: fs[fs.length - 1],
    kgTotal: redondear(x.rp.reduce((s, r) => s + n0(r.kg), 0), 2), valorRecoleccion: Math.round(x.recolPend), valorLabores: Math.round(x.otrasPend), valorBruto: Math.round(x.bruto), anticipos: Math.round(ant), cuota: Math.round(x.cuotaMan + cuota), descuentos: Math.round(x.des), bonificacion: Math.round(x.bon),
    prestaciones: Math.round(pr), prestacionesDetalle: pr ? x.prest.L.map(l => ({ k: l.k, v: l.v, d: l.d })) : null, adelantosDescontados: Math.round(ant + x.des + x.cuotaMan + cuota), valorNeto: Math.round(neto), registroIds: x.rp.map(r => r.id), laborIds: x.lp.map(l => l.id), adelantoIds: x.movs.map(a => a.id),
    deudaRestante: Math.max(0, Math.round(x.deuda - x.cuotaMan - cuota)), motivo: 'Liquidación ' + nombreCorte109(LQ109.corte).toLowerCase() + ' · ' + D.titulo, creado: ahoraISO() };
  pago.codigo = codigoLiquidacion(pago).replace('-LQ-S', LQ109.corte === 'cosecha' ? '-LQ-C' : '-LQ-S'); pagos.push(pago);
  x.rp.forEach(r => { r.pagoId = pago.id; }); x.lp.forEach(l => { l.pagoId = pago.id; }); x.movs.forEach(a => { a.aplicado = true; a.pagoId = pago.id; });
  if (cuota > 0) { const n = adelantos.filter(a => a.trabajadorId === tid && tipoMov(a) === 'Cuota préstamo' && a.aplicado).length + 1; const m = { id: uid('ad'), trabajadorId: tid, fecha, tipo: 'Cuota préstamo', valor: Math.round(cuota), motivo: 'Cuota ' + n + ' del préstamo', aplicado: true, pagoId: pago.id, generado: true, creado: ahoraISO() }; m.codigo = codigoMovimiento(m); adelantos.push(m); }
  if (arrastre > 0) { const m = { id: uid('ad'), trabajadorId: tid, fecha: sumarDias(fecha, 1), tipo: 'Anticipo', valor: Math.round(arrastre), motivo: 'Saldo del anticipo que superó lo ganado en ' + D.titulo, aplicado: false, arrastre: true, generado: true, origenPago: pago.id, creado: ahoraISO() }; m.codigo = codigoMovimiento(m); adelantos.push(m); }
  if (LQ109.corte === 'definitiva') { t.estado = 'inactivo'; t.fechaRetiro = D.hasta; t.vigenteHasta = D.hasta; }
  registrarCambio('pago', pago.id, 'Pago a ' + t.nombre, 'Creación', pago.codigo + ' · ' + pago.motivo + ' · recolección ' + fmt(pago.valorRecoleccion) + ' · labores ' + fmt(pago.valorLabores) + (pr ? ' · prestaciones ' + fmt(pr) : '') + ' · neto ' + fmt(pago.valorNeto), { trabajadorId: tid });
  if (silencioso) return pago;
  await guardarEstado(); closeModal(); renderTodo(); renderLiq109(); comprobante109(pago); return pago;
}

/* ---------- Definitiva ---------- */
function vistaDefinitiva109(x) {
  if (!x) return ''; const t = trabajadores.find(y => y.id === x.tid) || {}; const p = x.prest; const pr = p.aplica ? p.total : 0;
  const filas = lineasDetalle109(x); const ya = pagos.filter(g => g.trabajadorId === x.tid && g.tipoLiq === 'Retiro');
  return `<div class="lq109-def">
    <div class="card lq109-ficha"><div class="lq109-fh"><div><span class="lq109-ant">${t.estado === 'inactivo' ? 'Retirado el ' + fechaCorta(t.fechaRetiro || x.D.hasta) : 'Activo'}</span><h4>${esc(t.nombre)}</h4><span class="mono lq109-cod">${esc(codPersona(t))}${docPersona(t) ? ' · ' + esc(docPersona(t)) : ''}</span></div>
      <div class="fgrid c2"><label class="f">Vínculo<select onchange="vinculo109('${x.tid}',this.value)"><option value="" ${!p.vinculo ? 'selected' : ''}>Elija el vínculo…</option>${Object.entries(VINCULOS109).map(([k, v]) => `<option value="${k}" ${p.vinculo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f">Fecha de ingreso<input type="date" value="${p.ing}" onchange="ingreso109('${x.tid}',this.value)"></label></div></div></div>
    <div class="lq109-cifras">
      <div><span>Pendiente de pago</span><b>${fmtCorto(x.bruto)}</b><small>${x.rp.length} pesadas · ${x.lp.length} labores</small></div>
      <div><span>Prestaciones</span><b>${p.aplica ? fmtCorto(pr) : '—'}</b><small>${p.aplica ? 'cálculo para confirmar' : p.vinculo === 'jornal' ? 'sin prestaciones por el vínculo' : 'elija el vínculo para calcular'}</small></div>
      <div><span>Descuentos</span><b>${fmtCorto(x.ant + x.des + x.cuotaMan + x.cuotaSug)}</b><small>${x.deuda ? 'incluye el saldo del préstamo ' + fmtCorto(x.deuda) : 'anticipos y descuentos pendientes'}</small></div>
      <div class="lq109-neto"><span>Neto al retiro</span><b>${fmtCorto(Math.max(0, x.neto))}</b><small>al ${fechaCorta(x.D.hasta)}</small></div></div>
    ${p.vinculo === 'laboral' ? `<div class="card lq109-prest"><div class="title">Prestaciones sociales <span class="pill ejecucion">Cálculo para confirmar</span></div>
      <p class="hint">Salario variable: el promedio sale de todo lo devengado entre el ${fechaCorta(p.ing)} y el ${fechaCorta(p.retiro)} (${fmt(p.devengado)} en ${num(p.diasTot)} días de 360 al año), llevado a 30 días: <b>${fmt(p.base)}</b> al mes.${p.aux ? ' Como no pasa de dos salarios mínimos, se suma el auxilio de transporte de ' + fmt(p.aux) + ' para cesantías y prima.' : ''}${p.bajoMinimo ? ' <b class="lq109-alerta">Ese promedio queda por debajo del salario mínimo de ' + fmt(p.smmlv) + ': revise los días de trabajo antes de pagar.</b>' : ''}</p>
      <div class="tscroll"><table class="dtable"><thead><tr><th>Concepto</th><th>Regla</th><th class="num">Días</th><th class="num">Valor</th></tr></thead><tbody>${p.L.map(l => `<tr><td><b>${l.k}</b><br><small class="lq109-sub">${l.ref}</small></td><td>${l.regla}</td><td class="num">${num(l.d)}</td><td class="num">${fmt(l.v)}</td></tr>`).join('')}
      <tr class="tot22"><td>Total prestaciones</td><td></td><td></td><td class="num">${fmt(p.total)}</td></tr></tbody></table></div>
      <p class="hint">Valores de ley usados (${p.anioLey}): salario mínimo ${fmt(p.smmlv)} y auxilio de transporte ${fmt(p.auxLey)}, los de «Parámetros de ley» en Nómina. Se asume que las cesantías de años anteriores ya se consignaron, que la prima de semestres anteriores ya se pagó y que no ha disfrutado vacaciones; si no es así, ajuste antes de pagar. No incluye indemnización por despido ni aportes a seguridad social.</p></div>` : ''}
    <div class="card"><div class="title">Pendiente al retiro</div>${filas.length ? filas.map(l => `<div class="lq109-l"><span>${esc(l.g)} · ${esc(l.c)}<small>${esc(l.d)}</small></span><b>${fmt(l.v)}</b></div>`).join('') : '<div class="empty">No hay pesadas ni labores sin pagar.</div>'}
      <div class="modal-actions" style="margin-top:12px">${ya.map(g => `<button class="btn ghost small" onclick="comprobante109(pagos.find(p=>p.id==='${g.id}'))">Comprobante ${esc(g.codigo || '')}</button>`).join('')}${(x.bruto || pr) && !ya.length ? `<button class="btn primary" onclick="detalle109('${x.tid}')" ${!p.vinculo ? 'disabled title="Elija primero el vínculo"' : ''}>Liquidar al retiro</button>` : ''}</div></div>
  </div>`;
}
function vinculo109(tid, v) { const t = trabajadores.find(x => x.id === tid); if (!t) return; const antes = t.vinculo109 || ''; if (v) t.vinculo109 = v; else delete t.vinculo109; registrarCambio('trabajador', tid, t.nombre, 'Edición', 'Vínculo: ' + (VINCULOS109[antes] || 'sin definir') + ' → ' + (VINCULOS109[v] || 'sin definir')); guardarEstado(); renderLiq109(); }
function ingreso109(tid, f) { const t = trabajadores.find(x => x.id === tid); if (!t || !f) return; t.fechaIngreso = f; registrarCambio('trabajador', tid, t.nombre, 'Edición', 'Fecha de ingreso: ' + f); guardarEstado(); renderLiq109(); }

/* ---------- Labores de una persona ---------- */
function formLabor109(id) {
  const l = id ? labores.find(x => x.id === id) : null; const cfg = cfgCosecha(); const ls = lotes.filter(activo); const tipos = [...new Set(TIPOS_LABOR.concat((typeof catLabores !== 'undefined' && Array.isArray(catLabores) ? catLabores : []).map(c => c && (c.nombre || c.tipo)).filter(Boolean)))];
  const D = LQ109.ref ? definicionCorte109(LQ109.corte, LQ109.ref) : null; const f0 = l ? l.fecha : (D && D.hasta <= hoyLocal() ? D.hasta : hoyLocal());
  openModal(`<h3>${l ? 'Editar labor' : 'Labor de una persona'}</h3><p class="hint">Un jornal de guadaña, una fumigación, la abonada o un trabajo por contrato (por árbol, hoyo o metro). Entra a la liquidación de la persona y a los costos del lote.</p>
    <div class="fgrid c2"><label class="f">Persona<select id="lb109-p">${trabajadores.filter(t => activo(t) || (l && t.id === l.trabajadorId)).map(t => `<option value="${t.id}" ${(l ? l.trabajadorId : LQ109.corte === 'definitiva' ? LQ109.ref : '') === t.id ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('')}</select></label>
      <label class="f">Fecha<input id="lb109-f" type="date" value="${f0}"></label>
      <label class="f">Labor<select id="lb109-t">${tipos.map(x => `<option ${l && l.tipo === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label class="f">Lote<select id="lb109-l"><option value="">Sin lote (general de la finca)</option>${ls.map(x => `<option value="${x.id}" ${l && l.loteId === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>
      <label class="f">Forma de pago<select id="lb109-fm" onchange="formaLabor109()"><option value="jornal" ${!l || l.forma !== 'contrato' ? 'selected' : ''}>Por jornal</option><option value="contrato" ${l && l.forma === 'contrato' ? 'selected' : ''}>Por contrato (por unidad)</option></select></label>
      <label class="f" id="lb109-uw" ${!l || l.forma !== 'contrato' ? 'hidden' : ''}>Unidad<select id="lb109-u">${UNIDADES109.filter(u => u !== 'jornal').map(u => `<option ${l && l.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
      <label class="f"><span id="lb109-cl">${l && l.forma === 'contrato' ? 'Cantidad' : 'Jornales'}</span><input id="lb109-c" type="number" min="0" step="0.5" value="${l ? l.cantidad : 1}" oninput="valorLabor109Form()"></label>
      <label class="f">Valor por ${l && l.forma === 'contrato' ? 'unidad' : 'jornal'} ($)<input id="lb109-v" type="number" min="0" step="500" value="${l ? l.valorUnit : n0(cfg.valorJornal)}" oninput="valorLabor109Form()"></label>
      <label class="f" style="grid-column:1/-1">Nota (opcional)<input id="lb109-n" value="${esc(l && l.nota || '')}" placeholder="Ej. guadaña del lote 3 hasta la quebrada"></label></div>
    <div class="lq109-tot" id="lb109-tot"></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardarLabor109('${l ? l.id : ''}')">Guardar</button></div>`);
  valorLabor109Form();
}
function formaLabor109() { const c = document.getElementById('lb109-fm').value === 'contrato'; document.getElementById('lb109-uw').hidden = !c; document.getElementById('lb109-cl').textContent = c ? 'Cantidad' : 'Jornales'; if (!c) document.getElementById('lb109-v').value = n0(cfgCosecha().valorJornal); valorLabor109Form(); }
function valorLabor109Form() { const e = document.getElementById('lb109-tot'); if (!e) return; const v = Math.round(n0(document.getElementById('lb109-c').value) * n0(document.getElementById('lb109-v').value)); e.innerHTML = `<div class="lq109-n"><span>Total de la labor</span><b>${fmt(v)}</b></div>`; }
function guardarLabor109(id) {
  const g = k => document.getElementById(k).value; const forma = g('lb109-fm'); const cant = n0(g('lb109-c')), vu = n0(g('lb109-v')); const tid = g('lb109-p');
  if (!tid || !g('lb109-f')) { toast('Elija la persona y la fecha.', 'err'); return; } if (!(cant > 0) || !(vu > 0)) { toast('Escriba la cantidad y el valor.', 'err'); return; }
  const d = { trabajadorId: tid, fecha: g('lb109-f'), tipo: g('lb109-t'), loteId: g('lb109-l') || null, forma, unidad: forma === 'contrato' ? g('lb109-u') : 'jornal', cantidad: cant, valorUnit: vu, costo: Math.round(cant * vu), responsable: nombreTrabajador(tid), insumo: '', nota: g('lb109-n').trim(), porPersona: true };
  if (id) { const l = labores.find(x => x.id === id); if (!l || pagoDeLabor109(l)) { toast('Esa labor ya se pagó; anule el pago para editarla.', 'err'); return; } Object.assign(l, d); registrarCambio('labor', id, d.tipo + ' · ' + d.responsable, 'Edición', fmt(d.costo)); }
  else { const l = Object.assign({ id: uid('lb'), creado: ahoraISO() }, d); labores.push(l); registrarCambio('labor', l.id, d.tipo + ' · ' + d.responsable, 'Creación', num(cant) + ' ' + plural109(d.unidad, cant) + ' × ' + fmt(vu) + ' = ' + fmt(d.costo)); }
  guardarEstado(); closeModal(); renderTodo(); renderLiq109(); toast('Labor guardada · ' + fmt(d.costo), 'ok');
}
async function borrarLabor109(id) { const l = labores.find(x => x.id === id); if (!l || pagoDeLabor109(l)) return; if (!confirm('¿Eliminar la labor de ' + nombreTrabajador(l.trabajadorId) + ' del ' + fechaCorta(l.fecha) + '?')) return;
  labores = labores.filter(x => x.id !== id); registrarCambio('labor', id, (l.tipo || 'Labor') + ' · ' + nombreTrabajador(l.trabajadorId), 'Eliminación', fmt(l.costo), { antes: JSON.parse(JSON.stringify(l)) }); guardarEstado(); renderTodo(); renderLiq109(); }

/* ---------- Comprobante ---------- */
function comprobante109(pago) {
  if (!pago) return; if (!window.jspdf) { toast('No se pudo cargar el generador de PDF.', 'err'); return; } const t = trabajadores.find(x => x.id === pago.trabajadorId) || { nombre: nombreTrabajador(pago.trabajadorId) };
  const R = new InformePDF({ titulo: pago.tipoLiq === 'Retiro' ? 'Liquidación definitiva' : 'Comprobante de liquidación', subtitulo: (pago.motivo || 'Liquidación') + (pago.codigo ? ' · ' + pago.codigo : ''), codigo: 'LIQ', periodo: fechaPDF(pago.periodoInicio || pago.fecha) + ' – ' + fechaPDF(pago.periodoFin || pago.fecha), formato: 'a5', margen: 11 });
  R.portada({ alto: 40 });
  R.kv([['Trabajador', t.nombre, true], ['Código', codPersona(t)], ['Documento', docPersona(t) || '—'], ['Fecha de pago', fechaPDF(pago.fecha)], ['Comprobante', pago.codigo || '—'], ['Medio de pago', pago.medio || 'Caja']], 2);
  const rs = registros.filter(r => (pago.registroIds || []).includes(r.id)).sort((a, b) => a.fecha.localeCompare(b.fecha)); const ls = labores.filter(l => (pago.laborIds || []).includes(l.id)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (rs.length) R.tabla({ titulo: 'Recolección', cols: [{ t: 'Fecha', w: 0.8 }, { t: 'Código de la pesada', w: 2.6 }, { t: 'Kilos', a: 'right', w: 0.65 }, { t: 'Valor', a: 'right', w: 0.95 }], fs: 6.6, filas: rs.map(r => [fechaPDF(r.fecha), codigoPesada(r), num(redondear(r.kg, 1)), pdfPesos(pagoRegistro(r))]), total: ['Total', '', num(redondear(pago.kgTotal, 1)), pdfPesos(pago.valorRecoleccion)] });
  if (ls.length) R.tabla({ titulo: 'Otras labores', cols: [{ t: 'Fecha', w: 0.8 }, { t: 'Labor', w: 2.2 }, { t: 'Cantidad', a: 'right', w: 1 }, { t: 'Valor', a: 'right', w: 0.95 }], fs: 6.6, filas: ls.map(l => [fechaPDF(l.fecha), l.tipo + (l.loteId ? ' · ' + nombreLote(l.loteId) : ''), num(redondear(n0(l.cantidad), 2)) + ' × ' + pdfPesos(l.valorUnit), pdfPesos(valorLabor109(l))]), total: ['Total', '', '', pdfPesos(pago.valorLabores)] });
  if (pago.prestaciones) R.tabla({ titulo: 'Prestaciones sociales (cálculo confirmado al pagar)', cols: [{ t: 'Concepto', w: 2.4 }, { t: 'Días', a: 'right', w: 0.6 }, { t: 'Valor', a: 'right', w: 1 }], fs: 7, filas: (pago.prestacionesDetalle || []).map(l => [l.k, num(l.d), pdfPesos(l.v)]), total: ['Total', '', pdfPesos(pago.prestaciones)] });
  const ded = [['Anticipos', pago.anticipos, '−'], ['Cuota de préstamo', pago.cuota, '−'], ['Otros descuentos', pago.descuentos, '−'], ['Bonificación', pago.bonificacion, '+']].filter(x => n0(x[1]));
  if (ded.length) R.tabla({ titulo: 'Descuentos y bonificaciones', cols: [{ t: 'Concepto', w: 2 }, { t: 'Valor', a: 'right' }], fs: 7.4, filas: ded.map(x => [x[0], x[2] + pdfPesos(x[1])]) });
  R.asegurar(22); const d = R.doc; R.fill(PDFC.marcaOsc); d.roundedRect(R.x0, R.y, R.cw, 17, 2, 2, 'F'); R.espaciado(0.6); R.f('bold', 7, PDFC.oro); R.texto('NETO A PAGAR', R.x0 + 5, R.y + 7); R.espaciado(0); R.f('black', 16, PDFC.blanco); R.texto(pdfPesos(pago.valorNeto), R.x1 - 5, R.y + 11.5, { align: 'right' });
  R.f('normal', 6.8, [190, 214, 200]); R.texto((pago.kgTotal ? num(redondear(pago.kgTotal, 1)) + ' kg de cereza · ' : '') + (ls.length ? ls.length + ' labores' : 'sin otras labores') + (n0(pago.deudaRestante) ? ' · deuda restante ' + pdfPesos(pago.deudaRestante) : ''), R.x0 + 5, R.y + 12.5); R.y += 22;
  R.firmas([['Firma del trabajador', t.nombre], ['Entrega', R.finca.nombre]]);
  R.guardar(nombreArchivo('liquidacion-' + (pago.codigo || pago.id)));
}

/* ---------- Integración ---------- */
(function () { const _s = showPer; showPer = function (name) { const v = document.getElementById('perview-liquidaciones'), b = document.getElementById('per-liquidaciones');
  if (name === 'liquidaciones') { document.querySelectorAll('#view-personal .subview').forEach(e => e.classList.toggle('active', e === v)); document.querySelectorAll('#view-personal .subnav button').forEach(e => e.classList.toggle('active', e === b)); try { per81Tab = 'liquidaciones'; } catch (e) {} renderLiq109(); return; }
  if (v) v.classList.remove('active'); if (b) b.classList.remove('active'); return _s.apply(this, arguments); }; })();
(function () { const _r = renderTrabajadores; renderTrabajadores = function () { const r = _r.apply(this, arguments); try { const v = document.getElementById('perview-liquidaciones'); if (v && v.classList.contains('active')) renderLiq109(); } catch (e) {} return r; }; })();
/* Al anular un pago, sus labores vuelven a quedar por pagar */
(function () { const _a = confirmarAnularPago; confirmarAnularPago = function (id) { const antes = pagos.some(p => p.id === id); const r = _a.apply(this, arguments); if (antes && !pagos.some(p => p.id === id)) { labores.forEach(l => { if (l.pagoId === id) delete l.pagoId; }); guardarEstado(); try { renderLiq109(); } catch (e) {} } return r; }; })();
/* Contabilidad: las prestaciones de la definitiva son gasto de personal pagado con la liquidación */
(function () { const _p = asientoPago22; asientoPago22 = function (p, asiento) { const pr = n0(p && p.prestaciones); if (!pr) return _p.apply(this, arguments);
  _p(Object.assign({}, p, { valorNeto: n0(p.valorNeto) - pr }), asiento); asiento(p.fecha, 'Prestaciones', 'Prestaciones al retiro de ' + nombreTrabajador(p.trabajadorId) + (p.codigo ? ' · ' + p.codigo : ''), [['7220', pr, 0], [CTA_MEDIO[p.medio] || '1105', 0, pr]], { tercero: p.trabajadorId, ref: p.id + '-prest' }); }; })();
