/* ================= v66 · Formularios con panel vivo =================
   Las ventanas de registro principales pasan a dos columnas: a la izquierda lo que se escribe, ordenado por secciones;
   a la derecha un panel que se actualiza mientras escribe y muestra lo que el registro va a producir:
   · Venta: liquidación completa, comparación con el precio FNC y margen sobre el costo de producción.
   · Compra, gasto o ingreso: el asiento contable que se va a generar y cómo quedan caja y bancos.
   · Tercero: dígito de verificación del NIT calculado, datos completos y qué se usará en ventas y compras. */
function lado66(titulo, html, cls) { const box = document.getElementById('modal-box'); if (!box) return null; let side = box.querySelector('.fx66-side');
  if (!side) { const h3 = box.querySelector(':scope > h3'); const act = box.querySelector(':scope > .modal-actions'); const main = document.createElement('div'); main.className = 'fx66-main';
    [...box.children].filter(c => c !== h3 && c !== act).forEach(c => main.appendChild(c)); const wrap = document.createElement('div'); wrap.className = 'fx66'; side = document.createElement('aside'); side.className = 'fx66-side ' + (cls || '');
    wrap.appendChild(main); wrap.appendChild(side); if (act) box.insertBefore(wrap, act); else box.appendChild(wrap); box.classList.add('fx66-box'); }
  side.innerHTML = `<h4>${titulo}</h4>${html}`; return side; }
const fil66 = (t, v, c) => `<div class="fx66-l ${c || ''}"><span>${t}</span><b>${v}</b></div>`;

/* ---------- Venta ---------- */
function ladoVenta66() { const g = k => document.getElementById(k); if (!g('vt-fecha')) return; const v = leerVenta(); const x = valorVenta(Object.assign({}, v, { cobros: [] }));
  const cargas = v.kg / CARGA; const pc = n0(v.precio) * CARGA; const ref = precioRefCarga(); let costo = 0; try { const m = tbMetricas(tbRango('anio')); costo = m.cargas ? m.costo / m.cargas : 0; } catch (e) {}
  const dif = ref.v && pc ? pc - ref.v : null; const marg = costo && pc ? pc - costo : null;
  const tot = g('vt-tot'); if (tot) tot.style.setProperty('display', 'none', 'important');
  lado66('Liquidación', `<div class="fx66-big"><span>${v.formaPago === 'Crédito' ? 'Por cobrar' : 'Neto a recibir'}</span><b>${fmt(x.neto)}</b><small>${num(redondear(cargas, 2))} cargas · ${num(redondear(v.kg, 1))} kg</small></div>
    ${fil66('Valor bruto', fmt(x.bruto))}${v.bonificacion ? fil66('+ Bonificaciones', fmt(v.bonificacion), 'up') : ''}${v.descuentos ? fil66('− Descuentos', fmt(v.descuentos), 'dn') : ''}${fil66('− Retención (' + num(v.retencionPct || 0) + ' %)', fmt(v.retencion || 0), v.retencion ? 'dn' : '')}
    <h5>Frente al mercado</h5>${fil66('Precio pactado por carga', pc ? fmt(pc) : '—')}${ref.v ? fil66(ref.fecha ? 'Precio FNC del ' + fechaCorta(ref.fecha) : 'Precio de referencia', fmt(ref.v)) : ''}${dif != null ? fil66('Diferencia', (dif >= 0 ? '+' : '') + fmt(dif) + ' (' + (dif >= 0 ? '+' : '') + num(redondear(dif / ref.v * 100, 1)) + ' %)', dif >= 0 ? 'up' : 'dn') : ''}
    ${costo ? `<h5>Frente al costo</h5>${fil66('Costo de producción por carga', fmt(costo))}${marg != null ? fil66('Margen por carga', fmt(marg), marg >= 0 ? 'up' : 'dn') : ''}${marg != null && cargas ? fil66('Margen de esta venta', fmt(marg * cargas), marg >= 0 ? 'up' : 'dn') : ''}` : ''}
    ${v.formaPago === 'Crédito' ? `<p class="fx66-n">${v.vence ? 'Vence el ' + fechaLarga(v.vence) + '.' : 'Anote la fecha de vencimiento para que aparezca en la cartera y en Prioridades.'}</p>` : ''}`); }
(function () { const base = totVenta; totVenta = function () { const r = base.apply(this, arguments); try { ladoVenta66(); } catch (e) {} return r; }; })();

/* ---------- Movimiento: asiento contable en vivo ---------- */
function asiento66() { const g = k => { const e = document.getElementById(k); return e ? e.value : ''; }; const m = window._mvDraft || {}; const t = m.tipo; const val = n0(g('mv-val')); const med = g('mv-med') || 'Caja';
  const cc = med === 'Banco' ? '1110' : med === 'Crédito' ? '2205' : '1105'; const cta = g('mv-cta'); const L = [];
  if (t === 'egreso' || t === 'inversion') L.push([cta, val, 0], [cc, 0, val]); else if (t === 'ingreso') L.push([cc, val, 0], [cta, 0, val]);
  else if (t === 'prestamo') L.push([cc, val, 0], ['2105', 0, val]); else if (t === 'abono') { const i = n0(g('mv-int')); L.push(['2105', val - i, 0]); if (i) L.push(['5305', i, 0]); L.push([cc, 0, val]); }
  else if (t === 'aporte') L.push([cc, val, 0], ['3105', 0, val]); else if (t === 'retiro') L.push(['3105', val, 0], [cc, 0, val]);
  else if (t === 'traslado') { const d = g('mv-dest') === 'Caja' ? '1105' : '1110'; L.push([d, val, 0], [d === '1105' ? '1110' : '1105', 0, val]); }
  return { L, val, med, t }; }
function ladoMov66() { if (!document.getElementById('mv-fecha') || (window._mvDraft || {}).tipo === 'manual') return; const A = asiento66(); const C = cuentas();
  const caja0 = (() => { try { return cifrasHoy46().caja; } catch (e) { return null; } })(); const efecto = A.L.filter(l => ['1105', '1110'].includes(l[0])).reduce((s, l) => s + l[1] - l[2], 0);
  const nom = c => (C.get(c) || {}).nombre || 'Elija la categoría';
  lado66('Lo que se registra', `<div class="fx66-big"><span>${esc(TIPOS_MOV[A.t] || '')}</span><b>${fmt(A.val)}</b><small>${A.med === 'Crédito' ? 'a crédito: queda como cuenta por pagar' : 'pagado con ' + A.med.toLowerCase()}</small></div>
    <h5>Asiento contable</h5><table class="fx66-as"><thead><tr><th>Cuenta</th><th class="n">Débito</th><th class="n">Crédito</th></tr></thead><tbody>${A.L.map(l => `<tr><td><span class="mono">${esc(l[0] || '—')}</span>${esc(nom(l[0]))}</td><td class="n">${l[1] ? fmt(l[1]) : ''}</td><td class="n">${l[2] ? fmt(l[2]) : ''}</td></tr>`).join('')}</tbody></table>
    ${caja0 != null && efecto ? `<h5>Caja y bancos</h5>${fil66('Hoy', fmt(caja0))}${fil66('Después de guardar', fmt(caja0 + efecto), efecto < 0 ? 'dn' : 'up')}` : ''}
    <p class="fx66-n">Débitos y créditos siempre suman lo mismo. El asiento se guarda solo; puede verlo en Finanzas › Libro diario.</p>`); }
(function () { const base = pintarMovimiento; pintarMovimiento = function () { const r = base.apply(this, arguments); try { ladoMov66(); const b = document.getElementById('modal-box'); b.querySelectorAll('input, select').forEach(e => { if (!e.dataset.m66) { e.dataset.m66 = 1; e.addEventListener('input', ladoMov66); e.addEventListener('change', ladoMov66); } }); } catch (e) {} return r; }; })();

/* ---------- Tercero: NIT con dígito de verificación ---------- */
function dvNit66(n) { const d = String(n || '').replace(/\D/g, ''); if (!d) return null; const P = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]; let s = 0; d.split('').reverse().forEach((c, i) => { s += Number(c) * (P[i] || 0); }); const r = s % 11; return r > 1 ? 11 - r : r; }
function ladoTer66() { const g = k => (document.getElementById(k) || {}).value || ''; if (!document.getElementById('te-n')) return; const raw = g('te-nit'); const [base, dv] = raw.split('-'); const calc = dvNit66(base);
  const okDv = dv == null || dv === '' ? null : Number(dv) === calc; const campos = [['Nombre', g('te-n')], ['NIT o cédula', raw], ['Teléfono', g('te-tel')], ['Ciudad', g('te-c')], ['Correo', g('te-e')]]; const llenos = campos.filter(c => c[1].trim()).length;
  lado66('Revisión', `<div class="fx66-big"><span>Datos completos</span><b>${llenos} de ${campos.length}</b><div class="fx66-bar"><i style="width:${llenos / campos.length * 100}%"></i></div></div>
    <h5>NIT</h5>${calc == null ? '<p class="fx66-n">Escriba el NIT o la cédula para calcular el dígito de verificación.</p>' : `${fil66('Dígito de verificación', String(calc))}${okDv === false ? `<p class="fx66-n wa">El dígito escrito (${esc(dv)}) no coincide con el calculado (${calc}). Revise el número.</p>` : okDv ? '<p class="fx66-n up">El dígito coincide.</p>' : `<button type="button" class="btn ghost small" onclick="const e=document.getElementById('te-nit');e.value=e.value.replace(/-.*$/,'')+'-${calc}';ladoTer66()">Agregar -${calc}</button>`}`}
    <h5>Se usa en</h5><p class="fx66-n">${/Proveedor/.test(g('te-t')) ? 'Compras, cuentas por pagar y certificados de retención.' : /financiera/i.test(g('te-t')) ? 'Préstamos, abonos e intereses.' : 'Ventas, cuentas por cobrar y trazabilidad de cada partida.'}</p>`); }
(function () { const base = abrirTercero; abrirTercero = function (id, editar) { const r = base.apply(this, arguments); try { if (document.getElementById('te-n')) { ladoTer66(); document.querySelectorAll('#modal-box input, #modal-box select').forEach(e => e.addEventListener('input', ladoTer66)); } } catch (e) {} return r; }; })();

/* ---------- Precio FNC automático: la app lee el documento «mercado/fnc» de su base en la nube, que una tarea programada
   actualiza con el precio interno de referencia publicado por la Federación. Se escucha en vivo: si cambia, la cinta,
   los formularios y los informes se actualizan sin recargar. Lo anotado a mano solo se usa si es más reciente. */
let mercado66 = (typeof PRECIO_FNC_SEMILLA66 !== 'undefined') ? PRECIO_FNC_SEMILLA66 : null;
(function () { let tries = 0; const go = () => { if (typeof dbNS !== 'undefined' && dbNS) { try { dbNS.doc('mercado/fnc').onSnapshot(s => { if (s && s.exists) { mercado66 = s.data(); try { pintarCinta60(); } catch (e) {} } }, () => {}); } catch (e) {} return; } if (++tries < 40) setTimeout(go, 500); }; setTimeout(go, 800); })();
precioFNC64 = function () { const man = (climaConfig && climaConfig.precioFNC && n0(climaConfig.precioFNC.v) > 0) ? climaConfig.precioFNC : null; const au = mercado66 && n0(mercado66.v) > 0 ? Object.assign({}, mercado66, { auto: true }) : null;
  if (au && (!man || String(au.fecha) >= String(man.fecha))) return au; return man; };
(function () { const base = datosCinta60; datosCinta60 = function () { const L = base.apply(this, arguments); const p = precioFNC64(); const it = L.find(x => x.t === 'Precio FNC'); if (it && p) { it.tip = 'Precio interno de referencia de la Federación del ' + fechaLarga(p.fecha) + (p.bolsaNY ? ' · Bolsa de Nueva York ' + num(p.bolsaNY) + ' ¢/lb' : '') + (p.auto ? ' · se actualiza solo' : ' · anotado a mano'); if (p.auto) it.ir = "window.open('https://federaciondecafeteros.org/wp-content/uploads/2026/03/precio_cafe.pdf','_blank')"; }
    if (p && p.bolsaNY) { const i = L.indexOf(it); L.splice(i + 1, 0, { t: 'Bolsa NY', v: num(p.bolsaNY), s: '¢/lb', ir: it ? it.ir : '', tip: 'Contrato C, cierre del ' + fechaCorta(p.fecha) }); } return L; }; })();
setTimeout(() => { try { pintarCinta60(); } catch (e) {} }, 300);
