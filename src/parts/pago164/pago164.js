/* ================= v164 · Pagar: un solo lugar, pocos toques =================
   Pedido de Omar (31 dic): «para hacer el pago de las labores, el pago de los recolectores, etcétera, no es fácil, eso tiene un
   enredo… debería ser muy intuitivo y fácil». Al recorrer la app publicada se vio por qué:
   · Había cinco puertas para pagar (Hoy, Cosecha › Liquidaciones, Personal › Liquidaciones, la ficha de cada persona y la
     semana de la v22) y no todas hacían lo mismo: desde la ficha de la persona se pagaba solo la recolección, sin las labores.
   · Se pagaba de a una persona, eligiendo primero un «corte»; la semana va de domingo a sábado y partía el pase en dos.
   · El detalle repetía la misma cifra dos veces, no mostraba el anticipo ni la comida descontada y después de pagar había que
     ir a otra pantalla para mandar el comprobante; el enlace que recibía el recolector daba error (no se publicaba).
   Ahora hay un solo «Pagar», igual en el celular y en el computador:
   1. Qué se paga: por defecto todo lo pendiente hasta hoy (recolección y labores de cada persona); también un pase, una
      semana o una cosecha.
   2. A quién: todas las personas con algo pendiente ya vienen marcadas, cada una con su neto y de dónde sale (kilos por su
      valor, labores, comida descontada según su acuerdo, anticipos y la cuota del préstamo, que se puede cambiar).
   3. Cómo: fecha y medio, y un solo botón «Pagar a N personas». Se confirma una vez.
   4. Hecho: cada persona con su comprobante listo para WhatsApp, con enlace para que lo acepte o deje su observación,
      el PDF de todos en una hoja y «Deshacer» por si hubo un error.
   La liquidación es la misma de la v109 (pagar109): marca pagadas las pesadas y labores incluidas, aplica anticipos y cuotas,
   deja comprobante con código y asiento contable. La definitiva (retiro con prestaciones) sigue en Personal › Liquidaciones. */
const CORTES164 = [['pendiente', 'Todo lo pendiente'], ['pase', 'Un pase'], ['semana', 'Una semana'], ['cosecha', 'Una cosecha']];
let PG164 = null;

/* ---------- La liquidación «todo lo pendiente» sobre la misma lógica de la v109 ---------- */
function defPendiente164(hasta) { return { desde: '0000-01-01', hasta, enCorte: r => r.fecha <= hasta, titulo: 'Todo lo pendiente al ' + fechaCorta(hasta), pendiente164: true }; }
(function () { const _d = definicionCorte109; definicionCorte109 = function (c, ref) { if (c === 'pendiente') return defPendiente164(ref || hoyLocal()); return _d.apply(this, arguments); }; })();
(function () { const _n = nombreCorte109; nombreCorte109 = function (c) { return c === 'pendiente' ? 'Todo lo pendiente' : _n.apply(this, arguments); }; })();
/* La cuota del préstamo que se escoge en Pagar manda mientras Pagar está abierto */
(function () { const _l = liq109; liq109 = function (tid, D) { const x = _l.apply(this, arguments); try { if (PG164 && PG164.cuotas && PG164.cuotas[tid] != null && x && x.deuda > 0) { const c = Math.max(0, Math.min(n0(PG164.cuotas[tid]), Math.max(0, x.deuda - x.cuotaMan))); x.neto += x.cuotaSug - c; x.cuotaSug = c; } } catch (e) {} return x; }; })();

/* Lo que hay por pagar en un corte, persona por persona */
function defPG164() { const P = PG164; if (!P) return null; if (P.corte === 'pendiente') return defPendiente164(P.hasta || hoyLocal());
  const ops = opcionesCorte109(P.corte); if (!ops.some(o => o.v === P.ref)) P.ref = ops.length ? ops[0].v : null; return P.ref ? definicionCorte109(P.corte, P.ref) : null; }
function comidaRec164(x) { return (x.rp || []).filter(r => r.alimModo === 'descuento').reduce((s, r) => s + alimRegistro(r), 0); }
function comida164(x) { return comidaRec164(x) + n0(x.comidaLab164); }
function esFamPG164(tid) { try { return typeof esFam118 === 'function' && esFam118(tid); } catch (e) { return false; } }
function listaPG164(D) { if (!D) return []; return personasCorte109(D).map(id => liq109(id, D)).filter(x => x && (x.bruto > 0)).sort((a, b) => nombreTrabajador(a.tid).localeCompare(nombreTrabajador(b.tid))); }
function marcado164(tid) { const P = PG164; if (P.solo) return P.solo === tid ? !P.quitados[tid] : !!P.puestos[tid]; return !P.quitados[tid]; }
function netoPG164(x) { return Math.max(0, Math.round(x.neto)); }
/* Lo que se le muestra a cada persona: de dónde sale su pago */
function partesPG164(x) { const com = comida164(x); const kilos = x.recolPend + comidaRec164(x); const alimDin = n0(x.alimDinLab164); const labBruto = x.otrasPend + n0(x.comidaLab164) - alimDin; const P = [];
  const porTar = new Map(); (x.rp || []).forEach(r => { const m = modalidadDe(r); const k = m === 'jornal' ? 'j' : 'k' + tarifaDe(r); const o = porTar.get(k) || { m, kg: 0, v: 0, tar: tarifaDe(r), n: 0, j: 0 }; o.kg += n0(r.kg); o.v += pagoBaseRegistro(r) + (alimEnDinero(r) ? alimRegistro(r) : 0); o.n++; o.j += factorHoras(r); porTar.set(k, o); });
  [...porTar.values()].forEach(o => P.push(o.m === 'jornal' ? { g: 'rec', t: 'Recolección por jornal', d: num(redondear(o.j, 2)) + ' jornal' + (Math.abs(o.j - 1) < 1e-9 ? '' : 'es'), v: o.v } : { g: 'rec', t: 'Recolección', d: num(redondear(o.kg, 1)) + ' kg × ' + fmt(o.tar), v: o.v }));
  const porLab = new Map(); (x.lp || []).forEach(l => { const k = (l.tipo || 'Labor') + '|' + (l.unidad || 'jornal') + '|' + n0(l.valorUnit); const o = porLab.get(k) || { t: l.tipo || 'Labor', u: l.unidad || 'jornal', vu: n0(l.valorUnit), c: 0, v: 0 }; o.c += n0(l.cantidad); o.v += valorLabor109(l); porLab.set(k, o); });
  [...porLab.values()].forEach(o => P.push({ g: 'lab', t: o.t, d: num(redondear(o.c, 2)) + ' ' + plural109(o.u, o.c) + ' × ' + fmt(o.vu), v: o.v }));
  if (alimDin) { const dd = (x.lp || []).reduce((s, l) => { const a = alimLab164(l); return s + (a && a.modo === 'dinero' ? a.dias : 0); }, 0); const vds = [...new Set((x.lp || []).map(l => alimLab164(l)).filter(a => a && a.modo === 'dinero').map(a => a.valorDia))]; P.push({ g: 'lab', t: 'Alimentación en dinero', d: num(redondear(dd, 2)) + ' ' + (Math.abs(dd - 1) < 1e-9 ? 'día' : 'días') + ' de labor' + (vds.length === 1 ? ' × ' + fmt(vds[0]) : ''), v: alimDin }); }
  const D = []; if (com) D.push({ t: 'Comida que da la finca', d: 'según su acuerdo', v: com }); if (x.ant) D.push({ t: 'Anticipos', d: x.movs.filter(a => tipoMov(a) === 'Anticipo').length + ' sin descontar', v: x.ant }); if (x.des) D.push({ t: 'Descuentos', v: x.des });
  if (x.cuotaMan + x.cuotaSug) D.push({ t: 'Cuota del préstamo', d: 'debe ' + fmt(x.deuda), v: x.cuotaMan + x.cuotaSug });
  const B = x.bon ? [{ t: 'Bonificación', v: x.bon }] : [];
  return { gana: P, kilos, labores: labBruto, alimDin, menos: D, mas: B, comida: com, comidaLab: n0(x.comidaLab164) }; }

/* ---------- Abrir ---------- */
function abrirPagar164(o) { o = o || {};
  PG164 = { corte: o.corte || 'pendiente', ref: o.ref || null, hasta: hoyLocal(), quitados: {}, puestos: {}, abierto: o.solo || null, fase: 'lista', fecha: hoyLocal(), medio: (typeof MEDIOS_PAGO !== 'undefined' && MEDIOS_PAGO[0]) || 'Caja', cuotas: {}, hechos: [], solo: o.solo || null, confirmar: false };
  if (o.solo) PG164.puestos[o.solo] = true;
  let w = document.getElementById('pg164'); if (!w) { w = document.createElement('div'); w.id = 'pg164'; w.className = 'pl159 pg164'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Pagar'); document.body.appendChild(w); }
  try { closeModal(); } catch (e) {} document.documentElement.classList.add('rz155-on'); pintarPG164(); }
function cerrarPG164() { const w = document.getElementById('pg164'); if (w) w.remove(); const hechos = PG164 && PG164.fase === 'hecho'; PG164 = null;
  if (!document.getElementById('pl159') && !document.getElementById('rz155') && !document.getElementById('ed155') && !document.getElementById('cd155')) document.documentElement.classList.remove('rz155-on');
  if (hechos) { try { renderTodo(); } catch (e) {} try { renderLiq109(); } catch (e) {} } }
function setPG164(k, v) { if (!PG164) return; PG164[k] = v; if (k === 'corte') { PG164.ref = null; PG164.quitados = {}; } PG164.confirmar = false; pintarPG164(); }
function marcarPG164(tid) { const P = PG164; if (!P) return; if (P.solo) { if (P.solo === tid) P.quitados[tid] = !P.quitados[tid]; else P.puestos[tid] = !P.puestos[tid]; } else P.quitados[tid] = !P.quitados[tid]; P.confirmar = false; pintarPG164(); }
function todosPG164(on) { const P = PG164; if (!P) return; const L = listaPG164(defPG164()); if (P.solo) { L.forEach(x => { if (x.tid === P.solo) P.quitados[x.tid] = !on; else P.puestos[x.tid] = on; }); } else L.forEach(x => { P.quitados[x.tid] = !on; }); P.confirmar = false; pintarPG164(); }
function abrirDetPG164(tid) { if (!PG164) return; PG164.abierto = PG164.abierto === tid ? null : tid; pintarPG164(); }
function cuotaPG164(tid, v) { if (!PG164) return; PG164.cuotas[tid] = Math.max(0, n0(String(v).replace(/\D/g, ''))); PG164.confirmar = false; pintarPG164(); }

/* ---------- Pintar ---------- */
function pintarPG164() { const w = document.getElementById('pg164'); if (!w || !PG164) return; const P = PG164;
  const sc = w.querySelector('.pl-b') && w.dataset.fase === P.fase ? w.querySelector('.pl-b').scrollTop : 0; w.dataset.fase = P.fase;
  w.innerHTML = P.fase === 'hecho' ? vistaHechoPG164() : vistaListaPG164();
  const b = w.querySelector('.pl-b'); if (b) b.scrollTop = sc; try { if (typeof hidratar32 === 'function') hidratar32(w); } catch (e) {} }

function vistaListaPG164() { const P = PG164; const D = defPG164(); const L = listaPG164(D); const sel = L.filter(x => marcado164(x.tid)); const tot = sel.reduce((s, x) => s + netoPG164(x), 0);
  const totAll = L.reduce((s, x) => s + netoPG164(x), 0); const ops = P.corte === 'pendiente' ? [] : opcionesCorte109(P.corte);
  const intro = { pendiente: 'Todo lo que cada persona ha ganado y no se le ha pagado, hasta la fecha que escoja: recolección y labores.', pase: 'Lo recogido en un pase, con las labores de esas mismas fechas.', semana: 'De domingo a sábado, con las labores de esa semana.', cosecha: 'La cosecha principal o la mitaca completa.' }[P.corte];
  const fila = x => { const t = trabajadores.find(y => y.id === x.tid) || {}; const on = marcado164(x.tid); const pa = partesPG164(x); const abierto = P.abierto === x.tid; const fam = esFamPG164(x.tid); const neto = netoPG164(x);
    const chips = []; pa.gana.forEach(g => chips.push(`<span class="pg-c ${g.g}">${esc(g.g === 'rec' ? g.d : g.t + ' · ' + g.d)}</span>`)); pa.menos.forEach(m => chips.push(`<span class="pg-c menos">${esc(m.t === 'Comida que da la finca' ? 'Comida' : m.t)} −${fmt(m.v)}</span>`)); pa.mas.forEach(m => chips.push(`<span class="pg-c mas">${esc(m.t)} +${fmt(m.v)}</span>`));
    return `<article class="pg-p${on ? ' on' : ''}${abierto ? ' ab' : ''}">
      <div class="pg-ph"><button type="button" class="pg-ck" role="checkbox" aria-checked="${on}" aria-label="${on ? 'Quitar a ' : 'Incluir a '}${esc(t.nombre)}" onclick="marcarPG164('${x.tid}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg></button>
        <button type="button" class="pg-pn" onclick="abrirDetPG164('${x.tid}')" aria-expanded="${abierto}">${typeof avatar32 === 'function' ? avatar32(t) : ''}<span class="pg-nm"><b>${esc(t.nombre || '—')}</b><small>${esc(codPersona(t))}${fam ? ' · familia, sin efectivo' : ''}</small></span><span class="pg-nt"><b>${fmt(neto)}</b><small>${abierto ? 'Ocultar' : 'Ver detalle'}</small></span></button></div>
      <div class="pg-cs">${chips.join('')}</div>
      ${x.neto < -0.5 ? `<p class="pg-al">El anticipo es mayor que lo ganado: se paga $0 y el saldo, ${fmt(-x.neto)}, queda para el próximo pago.</p>` : ''}
      ${abierto ? detallePG164(x, pa) : ''}</article>`; };
  const vacio = !L.length ? `<div class="pg-vacio"><b>${P.corte === 'pendiente' ? 'No hay nada pendiente por pagar' : 'En este corte no queda nada por pagar'}</b><span>${P.corte === 'pendiente' ? 'Cuando registre un día de cosecha o una labor a nombre de una persona, aparece aquí con su valor.' : 'Pruebe con «Todo lo pendiente» o escoja otro corte.'}</span></div>` : '';
  return `<div class="pl-w"><header class="pl-h"><button type="button" class="pl-cl" onclick="cerrarPG164()" aria-label="Cerrar">×</button><div><small>Pagos · recolección y labores</small><h2>Pagar</h2><span>${L.length ? L.length + ' ' + (L.length === 1 ? 'persona' : 'personas') + ' con pago pendiente · ' + fmt(totAll) : 'Todo al día'}</span></div></header>
    <div class="pl-b">
      <section class="pl-s pg-s1"><h3><i>01</i>Qué se paga<small>${esc(intro)}</small></h3>
        <div class="pl-seg pl-seg-l pg-seg">${CORTES164.map(([k, t]) => `<button type="button" class="${P.corte === k ? 'on' : ''}" onclick="setPG164('corte','${k}')">${t}</button>`).join('')}</div>
        ${P.corte === 'pendiente' ? `<label class="f pg-f">Hasta el día<input type="date" value="${esc(P.hasta)}" max="${hoyLocal()}" onchange="setPG164('hasta',this.value||hoyLocal())"></label>`
          : ops.length ? `<label class="f pg-f">${P.corte === 'pase' ? 'Pase' : P.corte === 'semana' ? 'Semana' : 'Cosecha'}<select onchange="setPG164('ref',this.value)">${ops.map(o => `<option value="${esc(o.v)}" ${o.v === P.ref ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label>` : `<p class="hint">No hay ${P.corte === 'pase' ? 'pases con pesadas' : 'cosecha registrada'} todavía.</p>`}</section>
      <section class="pl-s pg-s2"><h3><i>02</i>A quién<small>${L.length ? sel.length + ' de ' + L.length + ' marcadas. Toque el nombre para ver de dónde sale su pago o cambiar la cuota de un préstamo.' : 'Las personas con pago pendiente aparecen aquí, ya marcadas.'}</small></h3>
        ${L.length > 1 ? `<div class="pl-chips pg-todos"><button type="button" onclick="todosPG164(true)" ${sel.length === L.length ? 'disabled' : ''}>Marcar todas</button><button type="button" onclick="todosPG164(false)" ${!sel.length ? 'disabled' : ''}>Quitar todas</button></div>` : ''}
        <div class="pg-ps">${L.map(fila).join('')}</div>${vacio}</section>
      <section class="pl-s pg-s3"><h3><i>03</i>Cómo se paga<small>Queda en la caja o en el banco del día que escoja, con su asiento en la contabilidad.</small></h3>
        <div class="pl-f2"><label class="f">Fecha del pago<input type="date" value="${esc(P.fecha)}" max="${hoyLocal()}" onchange="setPG164('fecha',this.value||hoyLocal())"></label><div class="f"><span class="pg-lb">Medio</span><div class="pl-seg pl-seg-l">${(typeof MEDIOS_PAGO !== 'undefined' ? MEDIOS_PAGO : ['Caja', 'Banco']).map(m => `<button type="button" class="${P.medio === m ? 'on' : ''}" onclick="setPG164('medio','${esc(m)}')">${esc(m === 'Caja' ? 'Efectivo · caja' : m === 'Banco' ? 'Transferencia · banco' : m)}</button>`).join('')}</div></div></div>
        <p class="pg-nota">Al pagar, cada persona queda con su comprobante y un mensaje listo para WhatsApp con su detalle y un enlace para aceptarlo.</p></section>
    </div>
    ${P.confirmar && sel.length ? `<div class="pg-conf" role="alertdialog" aria-label="Confirmar el pago"><div><b>¿Registrar el pago de ${fmt(tot)}?</b><span>${sel.length} ${sel.length === 1 ? 'persona' : 'personas'} · ${esc(fechaCorta(P.fecha))} · ${esc(P.medio === 'Caja' ? 'efectivo de la caja' : P.medio === 'Banco' ? 'transferencia del banco' : P.medio)}</span></div><div class="pg-ca"><button type="button" class="btn ghost" onclick="PG164.confirmar=false;pintarPG164()">Volver</button><button type="button" class="btn primary" onclick="pagarPG164()">Sí, registrar el pago</button></div></div>` : ''}
    <footer class="pl-f"><div><b>${fmt(tot)}</b><span>${sel.length ? sel.length + ' ' + (sel.length === 1 ? 'persona' : 'personas') + ' · ' + esc(P.corte === 'pendiente' ? 'al ' + fechaCorta(P.hasta) : D ? D.titulo : '') : 'Marque a quién va a pagar'}</span></div><button type="button" class="btn primary" onclick="PG164.confirmar=true;pintarPG164()" ${sel.length ? '' : 'disabled'}>${sel.length ? 'Pagar a ' + sel.length + ' ' + (sel.length === 1 ? 'persona' : 'personas') : 'Pagar'}</button></footer></div>`; }

function detallePG164(x, pa) { const porDia = new Map(); (x.rp || []).forEach(r => { const o = porDia.get(r.fecha) || { kg: 0, v: 0 }; o.kg += n0(r.kg); o.v += pagoBaseRegistro(r) + (alimEnDinero(r) ? alimRegistro(r) : 0); porDia.set(r.fecha, o); });
  const dias = [...porDia.entries()].sort().map(([f, o]) => `<div class="pg-l"><span>${esc(diaSemana(f) + ' ' + fechaCorta(f))}<small>${num(redondear(o.kg, 1))} kg</small></span><b>${fmt(o.v)}</b></div>`).join('');
  const labs = (x.lp || []).slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map(l => `<div class="pg-l"><span>${esc((l.tipo || 'Labor') + ' · ' + diaSemana(l.fecha) + ' ' + fechaCorta(l.fecha))}<small>${num(redondear(n0(l.cantidad), 2))} ${esc(plural109(l.unidad || 'jornal', n0(l.cantidad)))} × ${fmt(l.valorUnit)}${l.loteId ? ' · ' + esc(corto152(lotes.find(y => y.id === l.loteId))) : ''}${(a => a && a.v && a.modo === 'descuento' ? ` · <span class="pg164-nw">comida −${fmt(a.v)}</span>` : '')(alimLab164(l))}</small></span><b>${fmt(valorLabor109(l))}</b></div>`).join('');
  const bruto = pa.kilos + pa.labores + n0(pa.alimDin);
  return `<div class="pg-det">
    ${dias ? `<div class="pg-g"><h5>Recolección<span>${fmt(pa.kilos)}</span></h5>${dias}</div>` : ''}
    ${labs ? `<div class="pg-g"><h5>Labores<span>${fmt(pa.labores + n0(pa.alimDin))}</span></h5>${labs}${pa.alimDin ? `<div class="pg-l"><span>Alimentación en dinero<small>${esc((pa.gana.find(g => g.t === 'Alimentación en dinero') || {}).d || '')} · según su acuerdo</small></span><b>${fmt(pa.alimDin)}</b></div>` : ''}</div>` : ''}
    <div class="pg-g pg-cta"><div class="pg-l"><span>Ganado</span><b>${fmt(bruto)}</b></div>${pa.menos.map(m => `<div class="pg-l menos"><span>${esc(m.t)}${m.d ? `<small>${esc(m.d)}</small>` : ''}</span><b>−${fmt(m.v)}</b></div>`).join('')}${pa.mas.map(m => `<div class="pg-l mas"><span>${esc(m.t)}</span><b>+${fmt(m.v)}</b></div>`).join('')}<div class="pg-l neto"><span>Se le paga</span><b>${fmt(netoPG164(x))}</b></div></div>
    ${x.deuda > 0 ? `<label class="f pg-cuota">Cuota del préstamo en este pago<input type="text" inputmode="numeric" value="${Math.round(x.cuotaSug)}" onchange="cuotaPG164('${x.tid}',this.value)"><small>Debe ${fmt(x.deuda)}. Escriba 0 para no descontar esta vez.</small></label>` : ''}
    <div class="pg-dacc"><button type="button" class="link" onclick="cerrarPG164();abrirMovimiento22('${x.tid}')">+ Anticipo o descuento</button>${typeof estadoCuenta22 === 'function' ? `<button type="button" class="link" onclick="cerrarPG164();estadoCuenta22('${x.tid}')">Estado de cuenta</button>` : ''}</div></div>`; }

/* ---------- Pagar a todas las marcadas de una vez ---------- */
async function pagarPG164() { const P = PG164; if (!P || P.pagando) return; const D = defPG164(); const L = listaPG164(D).filter(x => marcado164(x.tid)); if (!L.length) return;
  P.pagando = true; const antes = { corte: LQ109.corte, ref: LQ109.ref, retiro: LQ109.retiro }; const hechos = [];
  try { LQ109.corte = P.corte; LQ109.ref = P.corte === 'pendiente' ? (P.hasta || hoyLocal()) : P.ref; LQ109.retiro = null;
    for (const x of L) { const pago = await pagar109(x.tid, true); if (!pago) continue;
      if (P.fecha && P.fecha !== pago.fecha) { pago.fecha = P.fecha; adelantos.forEach(a => { if (a.pagoId === pago.id && a.generado) a.fecha = P.fecha; if (a.origenPago === pago.id && a.arrastre) a.fecha = sumarDias(P.fecha, 1); }); delete pago.codigo; pago.codigo = codigoLiquidacion(pago); }
      pago.medio = P.medio; pago.via164 = true;
      if (P.corte === 'pendiente') { pago.tipoLiq = 'Pendiente'; pago.motivo = 'Pago de lo pendiente al ' + fechaCorta(P.hasta || hoyLocal()); }
      pago.partes164 = partesPG164(x); hechos.push(pago.id); }
  } catch (e) { dlog && dlog('✗ pagar 164: ' + e.message, 'err'); toast('No se pudo registrar el pago: ' + e.message, 'err'); }
  finally { LQ109.corte = antes.corte; LQ109.ref = antes.ref; LQ109.retiro = antes.retiro; P.pagando = false; }
  if (!hechos.length) return;
  await guardarEstado(); P.hechos = hechos; P.fase = 'hecho'; P.confirmar = false; pintarPG164();
  toast(hechos.length === 1 ? 'Pago registrado.' : hechos.length + ' pagos registrados.', 'ok');
  for (const id of hechos) { const p = pagos.find(y => y.id === id); if (p) { try { await publicarPago164(p); } catch (e) {} } }
  pintarPG164(); try { renderTodo(); } catch (e) {} }

/* ---------- Comprobante en línea: el recolector lo abre desde WhatsApp y lo acepta ---------- */
const mapaPagos164 = () => { const x = X32(); x.recibosPago164 = x.recibosPago164 || {}; return x.recibosPago164; };
function tokenPago164(id, crear) { const m = mapaPagos164(); if (!m[id] && crear !== false) m[id] = tokenNuevo115(); return m[id] || null; }
function resumenPago164(p) { const t = trabajadores.find(y => y.id === p.trabajadorId) || {}; const f = fincasActivas()[0] || {}; const pa = p.partes164 || null;
  const gana = pa ? pa.gana.map(g => ({ t: g.t, d: g.d, v: Math.round(g.v) })) : [n0(p.valorRecoleccion) ? { t: 'Recolección', d: num(redondear(n0(p.kgTotal), 1)) + ' kg', v: Math.round(n0(p.valorRecoleccion)) } : null, n0(p.valorLabores) ? { t: 'Labores', d: '', v: Math.round(n0(p.valorLabores)) } : null].filter(Boolean);
  const menos = []; if (pa && pa.comida) menos.push({ t: 'Comida que da la finca', v: Math.round(pa.comida) }); if (n0(p.anticipos)) menos.push({ t: 'Anticipos', v: Math.round(n0(p.anticipos)) }); if (n0(p.descuentos)) menos.push({ t: 'Descuentos', v: Math.round(n0(p.descuentos)) }); if (n0(p.cuota)) menos.push({ t: 'Cuota del préstamo', v: Math.round(n0(p.cuota)) });
  const ganado = gana.reduce((s, g) => s + g.v, 0);
  return { tipo: 'pago', nombre: t.nombre || nombreTrabajador(p.trabajadorId), cod: codPersona(t), finca: f.nombre || 'Finca', lugar: [f.vereda, f.municipio].filter(Boolean).join(' · '), fecha: p.fecha, desde: p.periodoInicio || p.fecha, hasta: p.periodoFin || p.fecha, codigo: p.codigo || '', medio: p.medio || 'Caja',
    kg: redondear(n0(p.kgTotal), 1), valor: ganado, gana, menos, bono: Math.round(n0(p.bonificacion)), prest: Math.round(n0(p.prestaciones)), neto: Math.round(n0(p.valorNeto)), debe: Math.round(n0(p.deudaRestante)), motivo: p.motivo || '' }; }
async function publicarPago164(p) { if (!p || p.anulado || typeof escribirRecibo115 !== 'function') return null; const t = tokenPago164(p.id); const res = resumenPago164(p); const prev = await leerRecibo115(t);
  if (prev && JSON.stringify(prev.resumen) === JSON.stringify(res)) return t;
  const hist = ((prev && prev.historial) || []).slice(); if (prev && prev.estado !== 'pendiente') hist.push({ version: prev.version, estado: prev.estado, respuesta: prev.respuesta || null, en: fechaTxt115(prev.respondidoEn) });
  const d = { dueno: real115() ? FB104.user.uid : 'local', tid: p.trabajadorId, fecha: p.fecha, tipo: 'pago', pagoId: p.id, version: ((prev && prev.version) || 0) + 1, resumen: res, estado: 'pendiente', respuesta: null, respondidoEn: null, actualizado: new Date().toISOString(), historial: hist.slice(-10) };
  await escribirRecibo115(t, d); try { guardarEstado(); } catch (e) {} return t; }
function estadoPago164(id) { const t = tokenPago164(id, false); return t ? (RC115.lista.get(t) || null) : null; }
function chipPago164(id) { const d = estadoPago164(id); const env = W115().waPago[id]; if (!d || (d.estado === 'pendiente' && !env)) return '<em class="pg-e">Por enviar</em>'; return d.estado === 'aceptada' ? `<em class="pg-e ok">Aceptado ${esc(horaTxt115(d.respondidoEn))}</em>` : d.estado === 'observada' ? `<em class="pg-e obs">Observación: «${esc(String(d.respuesta || '').slice(0, 70))}»</em>` : `<em class="pg-e">Esperando que lo acepte</em>`; }

/* El comprobante por WhatsApp: el detalle completo y el enlace para aceptarlo */
function msgPago164(p) { const x = persona32(p.trabajadorId) || { p: { nombre: nombreTrabajador(p.trabajadorId) } }; const f = fincasActivas()[0] || {}; const R = resumenPago164(p); const t = tokenPago164(p.id, false);
  const L = ['*' + (f.nombre || 'Finca') + ' · Comprobante de pago*' + (p.codigo ? ' ' + p.codigo : ''), 'Hola ' + pn115(x.p.nombre) + ', este es su pago del ' + diaTxt32(p.fecha) + (R.desde && R.hasta && R.desde !== R.hasta ? ', por lo trabajado del ' + diaTxt32(R.desde) + ' al ' + diaTxt32(R.hasta) : R.desde ? ', por lo trabajado el ' + diaTxt32(R.desde) : '') + ':', ''];
  R.gana.forEach(g => L.push('• ' + g.t + (g.d ? ' (' + g.d + ')' : '') + ': ' + fmt(g.v)));
  if (R.bono) L.push('• Bonificación: +' + fmt(R.bono)); if (R.prest) L.push('• Prestaciones: +' + fmt(R.prest));
  R.menos.forEach(m => L.push('• ' + m.t + ': −' + fmt(m.v)));
  L.push('', '*Recibió: ' + fmt(R.neto) + '*' + (R.medio === 'Banco' ? ' por transferencia' : R.medio === 'Caja' ? ' en efectivo' : ''));
  if (R.debe) L.push('Saldo del préstamo: ' + fmt(R.debe));
  L.push('', t ? 'Revíselo y acéptelo, o escriba su observación, aquí:\n' + urlRecibo115(t) : 'Si encuentra alguna diferencia, responda este mensaje.'); return L.join('\n'); }
(function () { if (typeof msgPago115 !== 'function') return; msgPago115 = function (p) { try { if (p && !tokenPago164(p.id, false) && !p.anulado) publicarPago164(p); } catch (e) {} return msgPago164(p); }; })();

function enviarPG164(id) { const W = W115(); W.waPago[id] = ahoraISO(); try { guardarEstado(); } catch (e) {} setTimeout(() => { try { pintarPG164(); } catch (e) {} }, 400); }
function guardarTelPG164(tid) { const i = document.getElementById('pgtel-' + tid); const v = i ? i.value.trim() : ''; if (!tel32(v)) { toast('Escriba un celular de 10 dígitos.', 'err'); if (i) i.focus(); return; } const x = persona32(tid); if (!x) return;
  const antes = x.p.telefono || '—'; x.p.telefono = v; x.p.modificado = ahoraISO(); try { registrarCambio(x.tipo, tid, x.p.nombre, 'Edición', 'Teléfono: ' + antes + ' → ' + v); } catch (e) {} guardarEstado(); pintarPG164(); }
function pdfTodosPG164() { const ids = new Set((PG164 && PG164.hechos) || []); const ps = pagos.filter(p => ids.has(p.id)); if (!ps.length) return; const T = pagos; const f0 = ps.map(p => p.fecha).sort()[0];
  try { pagos = ps; repComprobantesLote28({ periodo: f0 >= sumarDias(hoyLocal(), -29) ? 'ult30' : 'todo' }); } catch (e) { toast('No se pudo armar el PDF: ' + e.message, 'err'); } finally { pagos = T; } }
function deshacerPG164(id) { const p = pagos.find(y => y.id === id); if (!p) return; anularPago(id); }

function vistaHechoPG164() { const P = PG164; const ps = P.hechos.map(id => pagos.find(y => y.id === id)).filter(Boolean); const tot = ps.reduce((s, p) => s + n0(p.valorNeto), 0); const anulados = P.hechos.length - ps.length; const W = W115();
  const fila = p => { const x = persona32(p.trabajadorId) || { p: { nombre: nombreTrabajador(p.trabajadorId) } }; const tel = tel32(x.p.telefono); const env = W.waPago[p.id]; const tk = tokenPago164(p.id, false); const R = resumenPago164(p);
    return `<article class="pg-p pg-h${env ? ' env' : ''}"><div class="pg-ph">${typeof avatar32 === 'function' ? avatar32(x.p) : ''}<span class="pg-nm"><b>${esc(x.p.nombre)}</b><small class="mono">${esc(p.codigo || '')}</small></span><span class="pg-nt"><b>${fmt(n0(p.valorNeto))}</b><small>${esc(R.gana.map(g => g.g === 'rec' || g.t === 'Recolección' ? g.d : g.t).join(' · ') || '')}</small></span></div>
      <div class="pg-est">${chipPago164(p.id)}${env ? `<em class="pg-e env">Enviado ${esc(horaTxt115(env))}</em>` : ''}</div>
      <div class="pg-acc">${tel ? `<a class="btn ${env ? 'ghost' : 'primary'} small pg-wa" target="_blank" rel="noopener" href="${esc(wa32(tel, msgPago164(p)))}" onclick="enviarPG164('${p.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z"/></svg>${env ? 'Reenviar por WhatsApp' : 'Enviar por WhatsApp'}</a>` : `<span class="pg-tel"><input id="pgtel-${p.trabajadorId}" inputmode="tel" placeholder="Celular de ${esc(pn115(x.p.nombre))}" aria-label="Celular de ${esc(x.p.nombre)}"><button type="button" class="btn ghost small" onclick="guardarTelPG164('${p.trabajadorId}')">Guardar</button></span>`}
</div>
      <div class="pg-mini">${tk ? `<a target="_blank" rel="noopener" href="${esc(urlRecibo115(tk, 'vista' + (real115() ? '' : '&local')))}">Ver como lo recibe</a>` : ''}<button type="button" onclick="comprobante109(pagos.find(y=>y.id==='${p.id}'))">PDF</button><button type="button" class="pg-un" onclick="deshacerPG164('${p.id}')">Deshacer</button></div></article>`; };
  const faltan = ps.filter(p => !tel32((persona32(p.trabajadorId) || { p: {} }).p.telefono)).length; const sinEnviar = ps.filter(p => !W.waPago[p.id]).length;
  return `<div class="pl-w"><header class="pl-h"><button type="button" class="pl-cl" onclick="cerrarPG164()" aria-label="Cerrar">×</button><div><small>Pagos · listo</small><h2>Pago registrado</h2><span>${ps.length} ${ps.length === 1 ? 'persona' : 'personas'} · ${fmt(tot)} · ${esc(fechaCorta(P.fecha))} · ${esc(P.medio === 'Caja' ? 'efectivo' : P.medio === 'Banco' ? 'transferencia' : P.medio)}</span></div></header>
    <div class="pl-b pg-hb">
      <section class="pl-s pg-ok"><div class="pg-sello"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg></div><div><h3 class="pg-okt">${fmt(tot)} pagados</h3><p>Las pesadas y labores incluidas quedaron pagadas, los anticipos descontados y cada comprobante con su código.${anulados ? ' ' + anulados + ' pago(s) se deshicieron.' : ''}</p></div></section>
      <section class="pl-s pg-s2"><h3><i>✓</i>Comprobantes<small>${sinEnviar ? 'Toque «Enviar por WhatsApp» en cada persona: el mensaje lleva su detalle y un enlace para que lo acepte o escriba su observación.' : 'Todos enviados. Cuando cada persona lo acepte, aquí lo verá.'}${faltan ? ' ' + faltan + (faltan === 1 ? ' persona no tiene' : ' personas no tienen') + ' celular: escríbalo y queda guardado.' : ''}</small></h3>
        ${ps.length > 1 ? `<div class="pl-chips"><button type="button" onclick="pdfTodosPG164()">PDF de todos los comprobantes</button></div>` : ''}<div class="pg-ps">${ps.map(fila).join('') || '<div class="pg-vacio"><b>Se deshicieron todos los pagos</b><span>Lo pendiente volvió a quedar por pagar.</span></div>'}</div></section>
    </div>
    <footer class="pl-f"><div><b>${fmt(tot)}</b><span>${sinEnviar ? sinEnviar + ' por enviar' : 'Todos enviados'}</span></div><button type="button" class="btn primary" onclick="cerrarPG164()">Listo</button></footer></div>`; }

/* Si se deshace un pago desde Pagar, la pantalla se actualiza */
(function () { const _a = confirmarAnularPago; confirmarAnularPago = function (id) { const r = _a.apply(this, arguments); try { if (PG164 && PG164.fase === 'hecho' && !pagos.some(p => p.id === id)) { const t = tokenPago164(id, false); if (t) { const m = mapaPagos164(); delete m[id]; try { if (real115()) FB104.fs.collection('recibos').doc(t).delete(); else { const L = leerLocal115(); delete L[t]; localStorage.setItem(LS115, JSON.stringify(L)); } } catch (e) {} } pintarPG164(); } } catch (e) {} return r; }; })();

/* Observación sobre un pago: se corrige y se vuelve a pagar */
(function () { if (typeof observacion115 !== 'function') return; const _o = observacion115; observacion115 = function (t) { const d = RC115.lista.get(t); if (!d || d.tipo !== 'pago') return _o.apply(this, arguments); const R = d.resumen;
  openModal(`<h3>Observación de ${esc(R.nombre)}</h3><p class="hint">Sobre su pago del ${esc(diaTxt32(d.fecha))}${R.codigo ? ' · ' + esc(R.codigo) : ''}. Respondió el ${esc(horaTxt115(d.respondidoEn))}.</p><blockquote class="r115-q">${esc(d.respuesta || '')}</blockquote>
    <div class="r115-k"><span>Ganado</span><b>${fmt(R.valor)}</b><span>Recibió</span><b>${fmt(R.neto)}</b></div>
    <ol class="r115-p"><li>Si hay que corregir, deshaga el pago: las pesadas, labores y anticipos vuelven a quedar pendientes.</li><li>Corrija lo que haga falta y vuelva a pagar desde <b>Pagar</b>. Le llega un comprobante nuevo.</li></ol>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button>${pagos.some(p => p.id === d.pagoId) ? `<button class="btn danger-ghost" onclick="anularPago('${esc(d.pagoId)}')">Deshacer el pago</button>` : ''}</div>`); }; })();

/* ---------- Todas las puertas llevan a Pagar ---------- */
try { const i = CS_TABS.findIndex(t => t[0] === 'liquidacion'); if (i >= 0) CS_TABS[i] = ['liquidacion', 'Pagar']; } catch (e) {}
irLiquidaciones127 = function () { abrirPagar164(); };
abrirModalPago = function (tid) { abrirPagar164({ solo: tid }); };
abrirLiquidar22 = function (tid) { abrirPagar164({ solo: tid }); };
liquidarTodos22 = function (C) { abrirPagar164(C ? { corte: 'semana', ref: C } : {}); };
(function () { const _d = detalle109; detalle109 = function (tid) { if (LQ109.corte === 'definitiva') return _d.apply(this, arguments); abrirPagar164({ solo: tid, corte: LQ109.corte, ref: LQ109.ref }); }; })();
try { const a = ACC57.find(x => x.k === 'pago'); if (a) Object.assign(a, { t: 'Pagar recolectores y labores', s: 'Todo lo pendiente, con comida y anticipos, y comprobante por WhatsApp', p: 'liquidacion liquidar nomina pago pagar semana pase recolectores labores jornal jornales', fn: () => abrirPagar164() }); } catch (e) {}
(function () { const _c = catalogoComandos; catalogoComandos = function () { const L = _c.apply(this, arguments) || []; try { L.unshift({ sec: 'Acciones', t: 'Pagar recolectores y labores', s: 'Liquidar y pagar lo pendiente, con comprobante por WhatsApp', fn: () => abrirPagar164(), ic: 'i-personal' }); } catch (e) {} return L; }; })();

/* «Por pagar» en Hoy cuenta también las labores de las personas, no solo la recolección */
function laboresPend164() { return labores.filter(l => l.trabajadorId && !l.pagoId && !esFamPG164(l.trabajadorId) && trabajadores.some(t => t.id === l.trabajadorId)); }
(function () { if (typeof cifrasHoy46 !== 'function') return; const _c = cifrasHoy46; cifrasHoy46 = function () { const C = _c.apply(this, arguments); try { const L = laboresPend164(); if (L.length) { const ids = new Set(trabajadores.filter(t => pendientesPago(t.id).length).map(t => t.id)); C.rec = n0(C.rec) + L.reduce((s, l) => s + netoLabor164(l), 0); L.forEach(l => ids.add(l.trabajadorId)); C.nRec = ids.size; } } catch (e) {} return C; }; })();
(function () { if (typeof porPagarRecolectores !== 'function') return; const _p = porPagarRecolectores; porPagarRecolectores = function () { const R = _p.apply(this, arguments); try { const v = laboresPend164().reduce((s, l) => s + netoLabor164(l), 0); if (v && R) { R.bruto += v; R.neto += v; R.labores164 = v; } } catch (e) {} return R; }; })();

/* Personal › Liquidaciones: arriba, la entrada a Pagar; abajo queda el historial y la definitiva */
(function () { const _r = renderLiq109; renderLiq109 = function () { const r = _r.apply(this, arguments); try { const host = document.getElementById('perview-liquidaciones'); const sec = host && host.querySelector('.lq109'); if (sec && !sec.querySelector('.pg164-ent') && LQ109.corte !== 'definitiva') { const L = listaPG164(defPendiente164(hoyLocal())); const v = L.reduce((s, x) => s + netoPG164(x), 0);
  const d = document.createElement('div'); d.className = 'pg164-ent'; d.innerHTML = `<div><span>Pagar</span><b>${L.length ? fmt(v) : 'Todo al día'}</b><small>${L.length ? L.length + ' ' + (L.length === 1 ? 'persona tiene' : 'personas tienen') + ' pago pendiente, entre recolección y labores' : 'No hay recolección ni labores pendientes de pago'}</small></div><button type="button" class="btn primary" onclick="abrirPagar164()" ${L.length ? '' : 'disabled'}>${L.length ? 'Pagar a ' + L.length : 'Pagar'}</button>`;
  const cab = sec.querySelector('.lq109-cab'); if (cab) cab.insertAdjacentElement('afterend', d); else sec.prepend(d); } } catch (e) {} return r; }; })();

/* ---------- La comida en los jornales de labores (pedido de Omar: el acuerdo de comida vale también para las labores) ----------
   El acuerdo de pago de cada persona (v120) dice si la comida va incluida, se le paga en dinero o se le descuenta, y cuánto vale el día.
   Hasta ahora eso solo corría en la recolección; las labores pagadas al jornal no lo tenían en cuenta. Ahora cada labor de una persona
   lleva su comida según el acuerdo vigente ese día: se descuenta o se suma al pago, proporcional a los jornales, y nunca más de un día
   de comida por persona y fecha (si ese día también recogió con comida, la comida ya quedó en la recolección). Al pagar, cada labor
   guarda la comida con que se pagó; si el pago se anula, vuelve a calcularse con el acuerdo. */
function acuerdoLab164(tid, fecha) { const t = trabajadores.find(x => x.id === tid); const L = ((t && t.acuerdos120) || []).filter(a => (!a.desde || a.desde <= fecha) && (!a.hasta || a.hasta >= fecha));
  const todoAnio = L.filter(a => !a.ciclo); return todoAnio[todoAnio.length - 1] || L[L.length - 1] || null; }
function diasLab164(l) { return (l.unidad || 'jornal') === 'jornal' ? Math.max(0, n0(l.cantidad)) : 1; }
function calcAlimLab164(l) { if (!l || !l.trabajadorId || !l.fecha || esFamPG164(l.trabajadorId)) return null; const a = acuerdoLab164(l.trabajadorId, l.fecha); if (!a || (a.alim !== 'descuento' && a.alim !== 'dinero')) return null;
  const vd = n0(a.alimValor) || n0(cfgCosecha().alimentacion); if (!vd) return null;
  const rec = registros.filter(r => r.trabajadorId === l.trabajadorId && r.fecha === l.fecha && r.alim).reduce((s, r) => s + factorHoras(r), 0);
  let libre = rec > 0 ? 0 : 1; const orden = (p, q) => String(p.creado || p.id).localeCompare(String(q.creado || q.id)) || String(p.id).localeCompare(String(q.id));
  const otras = labores.filter(y => y !== l && y.id !== l.id && y.trabajadorId === l.trabajadorId && y.fecha === l.fecha && y.porPersona !== false); const mismas = labores.includes(l) ? otras.concat([l]).sort(orden) : otras.sort(orden).concat([l]);
  for (const y of mismas) { const d = Math.min(libre, diasLab164(y)); if (y.id === l.id) { if (d <= 1e-9) return null; return { modo: a.alim, valorDia: vd, dias: redondear(d, 3), v: Math.round(vd * d), acuerdo: a.id }; } libre -= d; }
  return null; }
function alimLab164(l) { if (!l) return null; if (l.alim164) return l.alim164.v ? l.alim164 : null; if (pagoDeLabor109(l)) return null; return calcAlimLab164(l); }
function ajusteLab164(l) { const a = alimLab164(l); return !a ? 0 : a.modo === 'descuento' ? -a.v : a.v; }
function netoLabor164(l) { return valorLabor109(l) + ajusteLab164(l); }
(function () { const _l = liq109; liq109 = function (tid, D) { const x = _l.apply(this, arguments); try { if (!x) return x; const aT = (x.ls || []).reduce((s, l) => s + ajusteLab164(l), 0); const aP = (x.lp || []).reduce((s, l) => s + ajusteLab164(l), 0);
  x.comidaLab164 = (x.lp || []).reduce((s, l) => { const a = alimLab164(l); return s + (a && a.modo === 'descuento' ? a.v : 0); }, 0); x.alimDinLab164 = (x.lp || []).reduce((s, l) => { const a = alimLab164(l); return s + (a && a.modo === 'dinero' ? a.v : 0); }, 0);
  if (aT || aP) { x.otras += aT; x.otrasPend += aP; x.pagadoYa += aT - aP; x.bruto += aP; x.neto += aP; } } catch (e) {} return x; }; })();
/* Al pagar, cada labor guarda la comida con que se pagó; al anular, se suelta */
(function () { const _a = pagar109; pagar109 = async function (tid) { const lib = laboresPersona109(tid).filter(l => !pagoDeLabor109(l)).map(l => [l, calcAlimLab164(l)]); const p = await _a.apply(this, arguments);
  try { if (p) lib.forEach(([l, a]) => { if (l.pagoId === p.id) l.alim164 = a ? a : { modo: 'ninguna', v: 0 }; }); } catch (e) {} return p; }; })();
(function () { const _a = confirmarAnularPago; confirmarAnularPago = function (id) { const ls = labores.filter(l => l.pagoId === id); const r = _a.apply(this, arguments); try { if (!pagos.some(p => p.id === id)) ls.forEach(l => { if (!l.pagoId) delete l.alim164; }); } catch (e) {} return r; }; })();
/* El comprobante en PDF muestra cada labor con lo que se pagó, igual que la recolección (que ya va neta de comida) */
(function () { if (typeof comprobante109 !== 'function') return; const _c = comprobante109; comprobante109 = function () { const v = valorLabor109; valorLabor109 = l => v(l) + ajusteLab164(l); try { return _c.apply(this, arguments); } finally { valorLabor109 = v; } }; })();
/* Donde se registra una labor, se ve la comida que le corresponde */
function notaAlimLab164(tid, fecha, cant, forma) { if (!tid || !fecha) return ''; const a = calcAlimLab164({ id: '__nueva', trabajadorId: tid, fecha, unidad: forma === 'contrato' ? 'otra' : 'jornal', cantidad: n0(cant) || 1, porPersona: true }); if (!a) return '';
  return `<p class="pg164-al">${a.modo === 'descuento' ? 'Al pagar se le descuentan ' : 'Al pagar se le suman '}${fmt(a.v)} de comida (${num(a.dias)} ${Math.abs(a.dias - 1) < 1e-9 ? 'día' : 'días'} × ${fmt(a.valorDia)}), según su acuerdo de pago.</p>`; }
(function () { if (typeof valorLabor109Form !== 'function') return; const _v = valorLabor109Form; valorLabor109Form = function () { const r = _v.apply(this, arguments); try { const e = document.getElementById('lb109-tot'); const g = k => (document.getElementById(k) || {}).value; if (e) e.insertAdjacentHTML('beforeend', notaAlimLab164(g('lb109-p'), g('lb109-f'), g('lb109-c'), g('lb109-fm'))); } catch (x) {} return r; }; })();
(function () { if (typeof formLabor109 !== 'function') return; const _f = formLabor109; formLabor109 = function () { const r = _f.apply(this, arguments); try { ['lb109-p', 'lb109-f'].forEach(k => { const e = document.getElementById(k); if (e) e.addEventListener('change', () => valorLabor109Form()); }); valorLabor109Form(); } catch (e) {} return r; }; })();
(function () { if (typeof resumenPL159 !== 'function') return; const _r = resumenPL159; resumenPL159 = function (T) { const h = _r.apply(this, arguments); try { if (!PL || !PL.fecha) return h; let dsc = 0, din = 0, nd = 0, nn = 0;
  (PL.personas || []).forEach(p => { const t = typeof trabajadorDePersonaSinCrear === 'function' ? trabajadorDePersonaSinCrear(p.pid) : null; if (!t) return; const k = costoPers159(p); const a = calcAlimLab164({ id: '__nueva', trabajadorId: t.id, fecha: PL.fecha, unidad: k.unidad === 'jornal' ? 'jornal' : 'otra', cantidad: k.cant || 1, porPersona: true }); if (!a) return; if (a.modo === 'descuento') { dsc += a.v; nd++; } else { din += a.v; nn++; } });
  const L = []; if (nd) L.push('a ' + nd + (nd === 1 ? ' persona' : ' personas') + ' se le' + (nd === 1 ? '' : 's') + ' descuentan ' + fmt(dsc) + ' de comida'); if (nn) L.push('a ' + nn + (nn === 1 ? ' persona' : ' personas') + ' se le' + (nn === 1 ? '' : 's') + ' suman ' + fmt(din) + ' de comida en dinero');
  return L.length ? h + `<p class="pl-nota pg164-al">Al pagar, ${L.join(' y ')}, según su acuerdo.</p>` : h; } catch (e) { return h; } }; })();
/* El acuerdo de pago dice que la comida vale también para las labores */
(function () { if (typeof acuerdos120 !== 'function') return; const _a = acuerdos120; acuerdos120 = function () { const r = _a.apply(this, arguments); try { const s = document.querySelector('#modal-box .p120 #a120-a'); const f = s && s.closest('label'); if (f && !document.querySelector('#modal-box .pg164-ah')) f.insertAdjacentHTML('afterend', '<p class="hint pg164-ah">La alimentación vale para la recolección y para los jornales de labores: si se le descuenta o se le paga en dinero, Pagar lo aplica en los dos.</p>'); } catch (e) {} return r; }; })();

// Las novedades de Pagar van de primeras en «Lo nuevo»: otras partes agregan la suya al principio cuando la app arranca
try { if (typeof NOV162 !== 'undefined') ['Pagar en pocos toques', 'La comida también en las labores'].forEach(t => { const i = NOV162.findIndex(n => n.t === t); if (i > 0) NOV162.unshift(NOV162.splice(i, 1)[0]); }); } catch (e) {}
