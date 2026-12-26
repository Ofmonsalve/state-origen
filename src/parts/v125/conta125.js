/* ================= v125 · Contabilidad alineada al PUC: plantaciones por lote, centros de costo, costo por carga, comprobantes ================= */
/* Sigue siendo contabilidad de gestión: no reemplaza la contabilidad oficial ni al contador. Base: PUC del Decreto 2650 de 1993.
   La 1580 del PUC es Yacimientos; las plantaciones van en 1564 (156405 cultivos en desarrollo, 156410 cultivos amortizables) con 1597. */
const ALIAS125 = { '1580': '156405' };
const MIGRA125 = [
  ['1580', 'Plantaciones de café', '156405 y 156410', 'En desarrollo hasta la primera cosecha comercial del lote, luego amortizable. En el PUC la 1580 es Yacimientos.'],
  ['', 'Sin cuenta propia', '1597', 'La amortización de las plantaciones tiene su acumulada, aparte de la depreciación de equipos (1592).'],
  ['1405', 'Inventario de insumos agrícolas', '1405 y 1455', 'Materias primas por un lado; materiales, repuestos y herramientas por otro.'],
  ['1410', 'Café en proceso', '1410', 'Productos en proceso: café en el árbol, cereza, húmedo y en secado.'],
  ['1430', 'Café pergamino en bodega', '1430', 'Productos terminados.'],
  ['1540', 'Vehículos', '1540', 'Flota y equipo de transporte. Solo cambia el nombre.'],
  ['', 'Sin cuenta propia', '5315', 'Gastos extraordinarios: lo que queda en libros cuando se renueva o se pierde parte de una plantación.']
];
(function () {
  const at = cod => PUC.findIndex(c => c[0] === cod); const ren = (cod, n) => { const i = at(cod); if (i >= 0) PUC[i][1] = n; };
  const ins = (despues, fila) => { if (at(fila[0]) >= 0) return; const i = at(despues); PUC.splice(i >= 0 ? i + 1 : PUC.length, 0, fila); };
  const i80 = at('1580'); if (i80 >= 0) PUC.splice(i80, 1, ['156405', 'Cultivos en desarrollo · café', 'A'], ['156410', 'Cultivos amortizables · café', 'A']);
  ren('1592', 'Depreciación acumulada'); ins('1592', ['1597', 'Amortización acumulada de plantaciones', 'A']);
  ren('1405', 'Materias primas: fertilizantes, enmiendas y agroquímicos'); ins('1430', ['1455', 'Materiales, repuestos y accesorios', 'A']);
  ren('1410', 'Productos en proceso: café en el árbol, cereza, húmedo y en secado'); ren('1430', 'Productos terminados: café pergamino seco');
  ren('1540', 'Flota y equipo de transporte'); ins('5305', ['5315', 'Gastos extraordinarios: bajas de plantaciones', 'G']);
})();
const CC125 = { BEN: 'Beneficio y secado', GEN: 'Generales de campo', ADM: 'Administración', COM: 'Comercialización', FIN: 'Financieros' };
const COMP125 = { CI: 'Comprobante de ingreso', CE: 'Comprobante de egreso', NC: 'Nota contable', AP: 'Apertura', CC: 'Cierre de costos' };
function cc125(cuenta, loteId) { const c = String(cuenta); if (!/^[4567]/.test(c)) return null; if (loteId && c[0] === '7') return 'L:' + loteId; if (c === '7320') return 'BEN';
  if (c.startsWith('52') || c.startsWith('41') || c[0] === '6') return 'COM'; if (c.startsWith('53') || c === '4210') return 'FIN'; if (c[0] === '5' || c[0] === '4') return loteId && c === '5315' ? 'L:' + loteId : 'ADM'; return 'GEN'; }
function nomCC125(k) { return !k ? 'Sin centro' : k.startsWith('L:') ? (n => /^lote\b/i.test(n) ? n : 'Lote ' + n)(nombreLote(k.slice(2))) : CC125[k] || k; }
function tipoComp125(a) { if (a.cierre) return 'CC'; if (a.origen === 'Saldos iniciales') return 'AP'; const n = a.lineas.filter(l => l.cuenta === '1105' || l.cuenta === '1110').reduce((s, l) => s + l.debe - l.haber, 0);
  return n > 0.5 ? 'CI' : n < -0.5 ? 'CE' : 'NC'; }

/* ---- Plantaciones: en desarrollo, amortizables por cosechas esperadas o en línea recta, bajas parciales ---- */
const esPlant125 = a => cuentaActivo(a) === '1580';
function loteDePlant125(a) { if (a.loteId) return a.loteId; const m = movimientos.find(x => x.id === a.movId); return (m && m.loteId) || null; }
function pesosPlant125(n) { const base = (typeof MOT124 !== 'undefined' && MOT124.FASES) ? MOT124.FASES.siembra.slice(1) : [0.45, 1, 0.9, 0.75, 0.6]; const w = [];
  for (let k = 0; k < n; k++) w.push(k < base.length ? base[k] : Math.max(0.15, w[k - 1] * 0.82)); const s = w.reduce((x, y) => x + y, 0) || 1; return w.map(x => x / s); }
function plan125(a, hoyS) {
  const cf = cfgConta(); hoyS = hoyS || hoyLocal(); const lote = loteDePlant125(a); const costo = Math.max(0, n0(a.costo) - n0(a.valorResidual)); const f0 = a.fecha || hoyS;
  const n = Math.max(1, Math.round(n0(a.vidaUtil) || n0(cf.vidaPlantacion) || 5)); let inicio = null, fuente = '';
  if (a.inicioProd125) { inicio = a.inicioProd125; fuente = 'fecha indicada'; }
  else { const desde = sumarMeses(f0, n0(cf.mesesCosecha125) || 12);
    if (lote) { const r = registros.filter(x => x.loteId === lote && String(x.fecha) >= desde && n0(x.kg) > 0).map(x => String(x.fecha)).sort()[0]; if (r) { inicio = r; fuente = 'primera cosecha registrada en el lote'; } }
    if (!inicio && sumarMeses(f0, 30) <= hoyS) { inicio = sumarMeses(f0, n0(cf.mesesEstimados125) || 18); fuente = 'estimada, sin cosechas registradas en el lote'; } }
  const metodo = cf.amort125 === 'lineal' ? 'lineal' : 'cosechas'; const w = metodo === 'lineal' ? Array(n).fill(1 / n) : pesosPlant125(n);
  const cuotas = []; if (inicio) { const m0 = inicio.slice(0, 7); for (let k = 0; k < n; k++) for (let j = 0; j < 12; j++) { const d = parseFecha(m0 + '-01'); d.setUTCMonth(d.getUTCMonth() + k * 12 + j); cuotas.push({ mes: isoFecha(d).slice(0, 7), v: costo * w[k] / 12, k: k + 1 }); } }
  const b = a.baja125; const baja = b && b.fecha && n0(b.pct) > 0 ? { fecha: b.fecha, pct: Math.min(1, n0(b.pct) / 100), motivo: b.motivo || '' } : null;
  return { lote, costo, inicio, fuente, metodo, n, w, cuotas, baja };
}
/* Se llama dentro del libro diario en lugar de la depreciación lineal de la plantación (ver merge125.py) */
function plant125(a, asiento, ini, hoyS) {
  const P = plan125(a, hoyS); const L = P.lote; const nom = a.nombre || 'plantación'; const ex = { loteId: L, ref: a.id }; const fecha = f => finDeMes(f) > hoyS ? hoyS : finDeMes(f);
  if (!a.movId && n0(a.costo)) asiento(a.fecha || ini, 'Activo', 'Alta de ' + nom + ' (aporte del propietario)', [['156405', n0(a.costo), 0, L], ['3105', 0, n0(a.costo)]], ex);
  let vivo = P.costo, base = n0(a.costo); const txtB = x => ' ' + Math.round(x.pct * 100) + ' % de ' + nom + (x.motivo ? ' · ' + x.motivo : '');
  const bajaAntes = P.baja && (!P.inicio || P.baja.fecha < P.inicio);
  if (bajaAntes && P.baja.fecha <= hoyS) { const v = base * P.baja.pct; asiento(P.baja.fecha, 'Baja de plantación', 'Baja en desarrollo:' + txtB(P.baja), [['5315', v, 0, L], ['156405', 0, v, L]], ex); vivo *= 1 - P.baja.pct; base *= 1 - P.baja.pct; }
  if (!P.inicio || P.inicio > hoyS || base < 0.5) return;
  asiento(P.inicio, 'Plantación', 'Pasa a cultivo amortizable: ' + nom + ' · ' + P.fuente, [['156410', base, 0, L], ['156405', 0, base, L]], ex);
  let acum = 0, previo = 0, escala = 1, bajado = !!bajaAntes; const iniM = ini.slice(0, 7), hoyM = hoyS.slice(0, 7);
  P.cuotas.forEach(q => { if (q.mes > hoyM) return;
    if (!bajado && P.baja && q.mes >= P.baja.fecha.slice(0, 7) && P.baja.fecha <= hoyS) { bajado = true; if (previo > 0.5) { asiento(ini, 'Amortización', 'Amortización acumulada de ' + nom + ' a la apertura', [['3105', previo, 0], ['1597', 0, previo, L]], ex); acum += previo; previo = 0; }
      const p = P.baja.pct; asiento(P.baja.fecha, 'Baja de plantación', 'Baja de' + txtB(P.baja), [['1597', acum * p, 0, L], ['5315', (base - acum) * p, 0, L], ['156410', 0, base * p, L]], ex); acum *= 1 - p; base *= 1 - p; vivo *= 1 - p; escala *= 1 - p; }
    const v = Math.min(q.v * escala, vivo - acum - previo); if (v < 0.5) return;
    if (q.mes < iniM) { previo += v; return; }
    if (previo > 0.5) { asiento(ini, 'Amortización', 'Amortización acumulada de ' + nom + ' a la apertura', [['3105', previo, 0], ['1597', 0, previo, L]], ex); acum += previo; previo = 0; }
    acum += v; asiento(fecha(q.mes), 'Amortización', 'Amortización de ' + nom + ' · cosecha ' + q.k + ' de ' + P.n + (P.metodo === 'lineal' ? ' (línea recta)' : ' (por cosechas esperadas)'), [['7325', v, 0, L], ['1597', 0, v, L]], ex); });
  if (previo > 0.5) asiento(ini, 'Amortización', 'Amortización acumulada de ' + nom + ' a la apertura', [['3105', previo, 0], ['1597', 0, previo, L]], ex);
}
/* Estado de una plantación a una fecha, sacado del libro (lo mismo que ve el contador) */
function estadoPlant125(a, hasta) { const P = plan125(a); const L = libroDiario(); let dev = 0, amz = 0, acu = 0, baja = 0, amAnio = 0; const an = hasta.slice(0, 4);
  L.asientos.forEach(x => { if (x.ref !== a.id && !(a.movId && x.ref === a.movId)) return; if (x.fecha > hasta) return; x.lineas.forEach(l => { const d = l.debe - l.haber;
    if (l.cuenta === '156405') dev += d; else if (l.cuenta === '156410') amz += d; else if (l.cuenta === '1597') acu -= d; else if (l.cuenta === '5315') baja += d; else if (l.cuenta === '7325') { if (x.fecha.slice(0, 4) === an) amAnio += d; } }); });
  const prox = P.cuotas.filter(q => q.mes > hasta.slice(0, 7)).slice(0, 12).reduce((s, q) => s + q.v, 0) * (P.baja ? 1 - P.baja.pct : 1);
  return { P, dev, amz, acu, baja, libros: dev + amz - acu, amAnio, prox, estado: !P.inicio || P.inicio > hasta ? 'En desarrollo' : amz - acu < 1 ? 'Amortizada' : 'Amortizable' }; }

/* ---- Reclasificación, centros de costo y numeración de comprobantes sobre el libro ---- */
const _libroDiario125 = libroDiario;
libroDiario = function () { const L = _libroDiario125.apply(this, arguments); try { if (L && L.asientos && L.asientos.length && !L._v125) post125(L); } catch (e) { dlog('✗ contabilidad 125: ' + e.message, 'err'); } return L; };
function post125(L) {
  L.asientos.forEach(a => a.lineas.forEach(l => { if (l.cuenta === '1580') { l.codAnt = '1580'; l.cuenta = a.origen === 'Saldos iniciales' ? '156410' : '156405'; } l.cc = cc125(l.cuenta, l.loteId); }));
  const cont = {}; L.asientos.forEach(a => { const t = tipoComp125(a); const an = String(a.fecha).slice(0, 4); const k = t + an; cont[k] = (cont[k] || 0) + 1; a.tipoComp = t; a.comp = t + '-' + an + '-' + String(cont[k]).padStart(4, '0'); });
  L._v125 = true;
}
exportarLibroCSV = function () { const r = rangoFin(); const filas = [['comprobante', 'numero', 'fecha', 'origen', 'detalle', 'cuenta', 'nombre_cuenta', 'cuenta_anterior', 'centro_de_costo', 'lote', 'debito', 'credito']];
  libroDiario().asientos.filter(a => a.fecha >= r.desde && a.fecha <= r.hasta).forEach(a => a.lineas.forEach(l => filas.push([a.comp || '', a.n, a.fecha, a.origen, a.desc, l.cuenta, nomCuenta(l.cuenta), l.codAnt || '', l.cc ? nomCC125(l.cc) : '', l.loteId ? nombreLote(l.loteId) : '', String(l.debe).replace('.', ','), String(l.haber).replace('.', ',')])));
  descargarCSV('libro-diario-' + r.desde + '-' + r.hasta + '.csv', filas); };

/* ---- Pantalla: Plan de cuentas y costos ---- */
let pucSt = { sec: 'cuentas', cc: '' };
(function () { const base = renderFinanzas; renderFinanzas = function () { const es = finSt.tab === 'puc'; if (es) finSt.tab = 'libros'; base.apply(this, arguments); if (es) finSt.tab = 'puc';
  try { const nav = document.getElementById('fin-tabs'); if (nav && !nav.querySelector('[data-p125]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.p125 = '1'; b.textContent = 'Plan de cuentas y costos'; b.setAttribute('role', 'tab'); b.onclick = () => finTab('puc');
      const lib = [...nav.querySelectorAll('button')].find(x => x.textContent.trim() === 'Libros'); if (lib) lib.after(b); else nav.appendChild(b); }
    if (es && nav) { nav.querySelectorAll('button').forEach(x => { const on = x.dataset.p125 === '1'; x.classList.toggle('active', on); x.classList.toggle('on', on); x.setAttribute('aria-selected', on); }); vistaPuc125(); } } catch (e) { dlog('✗ plan de cuentas 125: ' + e.message, 'err'); } }; })();
function vistaPuc125() { const host = document.getElementById('fin-cuerpo'); if (!host) return;
  const secs = [['cuentas', 'Plan de cuentas'], ['plantaciones', 'Plantaciones por lote'], ['centros', 'Centros de costo'], ['costo', 'Costo por carga'], ['comprob', 'Comprobantes y cierres']];
  host.innerHTML = `<div class="p125"><div class="capas seg p125-seg">${secs.map(([k, t]) => `<button class="${pucSt.sec === k ? 'on' : ''}" onclick="pucSt.sec='${k}';vistaPuc125()">${t}</button>`).join('')}</div><div id="p125-c"></div></div>`;
  const c = document.getElementById('p125-c'); try { ({ cuentas: pucCuentas125, plantaciones: pucPlant125, centros: pucCentros125, costo: pucCosto125, comprob: pucComp125 })[pucSt.sec](c); }
  catch (e) { c.innerHTML = '<div class="card"><div class="empty">No se pudo calcular esta sección: ' + esc(e.message) + '</div></div>'; dlog('✗ ' + pucSt.sec + ' 125: ' + e.message, 'err'); } }
const td125 = (v, cls) => `<td class="num ${cls || ''}">${Math.abs(v) < 0.5 ? '<span class="p125-0">—</span>' : fmt(v)}</td>`;

function pucCuentas125(host) { const r = rangoFin(); const s = saldosCuentas(null, r.hasta); const ctas = [...cuentas().values()].sort((a, b) => a.cod.localeCompare(b.cod));
  const orden = ['A', 'P', 'K', 'I', 'G', 'C', 'Q']; const usadas = ctas.filter(c => s.get(c.cod)).length;
  host.innerHTML = `<div class="card p125-intro"><div class="title">Plan de cuentas alineado con el PUC <span class="sub">Decreto 2650 de 1993 · ${ctas.length} cuentas, ${usadas} con movimiento</span></div>
    <p class="p125-lead">Las plantaciones dejan la 1580, que en el PUC es <i>Yacimientos</i>, y pasan a la 1564 por lote, con su amortización acumulada en la 1597. Los asientos guardan el código anterior, así el contador puede seguir el cambio. Sigue siendo contabilidad de gestión: la oficial la define el contador.</p>
    <div class="tscroll"><table class="dtable fin p125-mig"><thead><tr><th>Antes</th><th>Ahora</th><th>Por qué</th></tr></thead><tbody>${MIGRA125.map(m => `<tr><td>${m[0] ? `<span class="mono">${m[0]}</span> ` : ''}${esc(m[1])}</td><td class="mono p125-nuevo">${esc(m[2])}</td><td>${esc(m[3])}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><div class="title">Cuentas y saldos <span class="sub">al ${esc(r.hasta)}</span></div>
    ${orden.map(k => { const xs = ctas.filter(c => c.clase === k); if (!xs.length) return ''; return `<div class="sec-label">${esc(CLASE_NOM[k])}</div><div class="tscroll"><table class="dtable fin p125-plan"><tbody>${xs.map(c => { const o = s.get(c.cod); const v = o ? saldoNat(c.cod, o) : 0;
      return `<tr class="${o ? '' : 'p125-sin'}"><td class="mono">${esc(c.cod)}</td><td>${esc(c.nombre)}${c.cod.length === 6 ? ' <span class="p125-tag">6 dígitos</span>' : ''}</td>${td125(v)}</tr>`; }).join('')}</tbody></table></div>`; }).join('')}
    <p class="hint">Para agregar una subcuenta propia de 6 dígitos dentro de su grupo, use Configuración › Cuentas adicionales. El contador puede renombrarlas sin tocar el código.</p></div>`; }

function pucPlant125(host) { const r = rangoFin(); const cf = cfgConta(); const ps = activos.filter(esPlant125); const E = ps.map(a => ({ a, e: estadoPlant125(a, r.hasta) }));
  const porLote = new Map(); E.forEach(({ a, e }) => { const k = e.P.lote || ''; const o = porLote.get(k) || { dev: 0, amz: 0, acu: 0, amAnio: 0, n: 0 }; o.dev += e.dev; o.amz += e.amz; o.acu += e.acu; o.amAnio += e.amAnio; o.n++; porLote.set(k, o); });
  const pol = `<div class="p125-pol"><div><b>Cómo se amortiza</b><div class="capas seg">${[['cosechas', 'Por cosechas esperadas'], ['lineal', 'En línea recta']].map(([k, t]) => `<button class="${(cf.amort125 === 'lineal' ? 'lineal' : 'cosechas') === k ? 'on' : ''}" onclick="politica125('${k}')">${t}</button>`).join('')}</div></div>
    <p>${cf.amort125 === 'lineal' ? 'Partes iguales cada año del ciclo.' : 'Cada año se amortiza en proporción a la cosecha que se espera de él (45 %, 100 %, 90 %, 75 % y 60 % del pico en las cinco cosechas de una siembra). Así el costo cae donde cae la producción.'} La zoca se lleva al gasto del periodo; si el contador prefiere capitalizarla, se registra como inversión de siembra o renovación en el lote.</p></div>`;
  if (!ps.length) { host.innerHTML = `<div class="card"><div class="title">Plantaciones por lote</div>${pol}<div class="empty">No hay siembras ni renovaciones registradas como activo.<br>Regístrelas en Movimientos › Inversión › Siembra o renovación de café, con su lote: el costo se acumula como cultivo en desarrollo y pasa a amortizable con la primera cosecha comercial.<br><button class="btn primary small" style="margin-top:10px" onclick="abrirMovimiento()">+ Registrar una siembra</button></div></div>`; return; }
  const tot = k => E.reduce((s, x) => s + x.e[k], 0);
  host.innerHTML = `<div class="card"><div class="title">Plantaciones por lote <span class="sub">al ${esc(r.hasta)}</span></div>
    <div class="kpis p125-k">${[['En desarrollo', tot('dev'), '156405'], ['Amortizables', tot('amz'), '156410'], ['Amortización acumulada', tot('acu'), '1597'], ['Valor en libros', tot('libros'), 'neto']].map(([t, v, c]) => `<div class="kpi"><div class="l">${t}</div><div class="v">${fmt(v)}</div><div class="s mono">${c}</div></div>`).join('')}</div>
    ${pol}
    <div class="tscroll"><table class="dtable fin p125-pl"><thead><tr><th>Siembra o renovación</th><th>Lote</th><th>Fecha</th><th class="num">Costo</th><th>Estado</th><th class="num">Amortizado</th><th class="num">En libros</th><th class="num">Próximos 12 meses</th><th></th></tr></thead><tbody>
    ${E.map(({ a, e }) => `<tr><td>${esc(a.nombre || 'Plantación')}</td><td>${e.P.lote ? esc(nombreLote(e.P.lote)) : '<span class="p125-warn">Sin lote</span>'}</td><td>${esc(a.fecha || '—')}</td><td class="num">${fmt(n0(a.costo))}</td>
      <td><span class="p125-est ${e.estado === 'En desarrollo' ? 'dev' : 'amz'}">${e.estado}</span><small>${e.P.inicio ? 'desde ' + esc(e.P.inicio) + ' · ' + esc(e.P.fuente) : 'espera la primera cosecha comercial'}${e.P.baja ? ' · baja del ' + Math.round(e.P.baja.pct * 100) + ' % el ' + esc(e.P.baja.fecha) : ''}</small></td>
      ${td125(e.acu)}${td125(e.libros)}${td125(e.prox)}<td><button class="btn ghost small" onclick="ajustarPlant125('${a.id}')">Ajustar</button></td></tr>`).join('')}</tbody></table></div>
    ${gCuotas125(E)}</div>
    <div class="card"><div class="title">Por lote <span class="sub">auxiliar de 1564 y 1597</span></div><div class="tscroll"><table class="dtable fin"><thead><tr><th>Lote</th><th class="num">156405 en desarrollo</th><th class="num">156410 amortizables</th><th class="num">1597 acumulada</th><th class="num">En libros</th><th class="num">Amortización ${esc(r.hasta.slice(0, 4))}</th></tr></thead><tbody>
    ${[...porLote.entries()].map(([k, o]) => `<tr><td>${k ? esc(nombreLote(k)) : 'Sin lote'}</td>${td125(o.dev)}${td125(o.amz)}${td125(o.acu)}${td125(o.dev + o.amz - o.acu)}${td125(o.amAnio)}</tr>`).join('')}</tbody></table></div>
    <p class="hint">Si el plan de renovación arranca o resiembra parte de un lote, registre la baja con su porcentaje en Ajustar: lo que quedaba en libros de esa parte pasa a gastos extraordinarios (5315) y la amortización que sigue baja en la misma proporción.</p></div>`; }
function gCuotas125(E) { const an0 = Number(hoyLocal().slice(0, 4)); const anios = []; for (let k = -1; k < 7; k++) anios.push(String(an0 + k)); const vals = anios.map(an => E.reduce((s, { a, e }) => s + e.P.cuotas.filter(q => q.mes.slice(0, 4) === an).reduce((x, q) => x + q.v, 0) * (e.P.baja && e.P.baja.fecha.slice(0, 4) <= an ? 1 - e.P.baja.pct : 1), 0));
  const mx = Math.max(1, ...vals); if (mx <= 1) return '';
  return `<div class="p125-cuotas"><div class="sec-label">Amortización por año</div><div class="p125-barras">${anios.map((an, i) => `<div class="p125-b ${an === String(an0) ? 'hoy' : ''}" title="${an}: ${fmt(vals[i])}"><span style="height:${Math.round(vals[i] / mx * 100)}%"></span><em>${an.slice(2)}</em></div>`).join('')}</div><small>La misma serie alimenta los estados proyectados.</small></div>`; }
function politica125(k) { contaConfig = Object.assign({}, contaConfig, { amort125: k }); guardarEstado(); vistaPuc125(); toast(k === 'lineal' ? 'Amortización en línea recta' : 'Amortización por cosechas esperadas', 'ok'); }
function ajustarPlant125(id) { const a = activos.find(x => x.id === id); if (!a) return; const P = plan125(a); const b = a.baja125 || {}; const opts = lotesActivos().map(l => `<option value="${l.id}" ${l.id === P.lote ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('');
  openModal(`<h3>${esc(a.nombre || 'Plantación')}</h3><p class="hint">Costo ${fmt(n0(a.costo))} del ${esc(a.fecha || '—')}. ${P.inicio ? 'Amortizable desde ' + esc(P.inicio) + ' (' + esc(P.fuente) + ').' : 'Sigue en desarrollo hasta la primera cosecha comercial del lote.'}</p>
    <div class="grid2"><label class="f">Lote<select id="ap125-l"><option value="">Sin lote</option>${opts}</select></label><label class="f">Cosechas del ciclo<input id="ap125-n" type="number" min="1" max="12" value="${P.n}"></label>
    <label class="f">Inicio de la producción<input id="ap125-i" type="date" value="${esc(a.inicioProd125 || '')}"><small>Vacío: la primera cosecha registrada en el lote</small></label><span></span></div>
    <div class="sec-label">Baja parcial o total</div><div class="grid2"><label class="f">Fecha<input id="ap125-bf" type="date" value="${esc(b.fecha || '')}"></label><label class="f">Porcentaje de la plantación<input id="ap125-bp" type="number" min="0" max="100" value="${b.pct != null ? esc(String(b.pct)) : ''}"></label></div>
    <label class="f">Motivo<input id="ap125-bm" value="${esc(b.motivo || '')}" placeholder="Renovación por siembra de la franja sur"></label>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardarPlant125('${a.id}')">Guardar</button></div>`); }
function guardarPlant125(id) { const a = activos.find(x => x.id === id); if (!a) return; const v = k => document.getElementById(k).value; const pct = n0(v('ap125-bp'));
  if (pct > 0 && !v('ap125-bf')) { toast('Indique la fecha de la baja.', 'err'); return; } if (pct > 100) { toast('El porcentaje va de 0 a 100.', 'err'); return; }
  a.loteId = v('ap125-l') || null; a.vidaUtil = Math.max(1, Math.round(n0(v('ap125-n')) || 5)); a.inicioProd125 = v('ap125-i') || ''; a.baja125 = pct > 0 ? { fecha: v('ap125-bf'), pct, motivo: v('ap125-bm').trim() } : null;
  guardarEstado(); closeModal(); vistaPuc125(); toast('Plantación actualizada', 'ok'); }

function lineasRango125(desde, hasta) { const out = []; libroDiario().asientos.forEach(a => { if (a.cierre || a.fecha < desde || a.fecha > hasta) return; a.lineas.forEach(l => { if (l.cc) out.push({ a, l }); }); }); return out; }
function pucCentros125(host) { const r = rangoFin(); const xs = lineasRango125(r.desde, r.hasta).filter(x => /^[57]/.test(x.l.cuenta));
  const col = c => c.startsWith('71') ? 'mp' : c.startsWith('72') ? 'mo' : c.startsWith('73') ? 'ci' : 'gs'; const M = new Map();
  xs.forEach(({ l }) => { const o = M.get(l.cc) || { mp: 0, mo: 0, ci: 0, gs: 0 }; o[col(l.cuenta)] += l.debe - l.haber; M.set(l.cc, o); });
  const orden = k => k.startsWith('L:') ? '0' + nombreLote(k.slice(2)) : ({ GEN: '1', BEN: '2', ADM: '3', COM: '4', FIN: '5' })[k] || '9';
  const filas = [...M.entries()].map(([k, o]) => ({ k, o, t: o.mp + o.mo + o.ci + o.gs })).sort((a, b) => orden(a.k).localeCompare(orden(b.k))); const T = filas.reduce((s, f) => s + f.t, 0) || 1; const mx = Math.max(1, ...filas.map(f => f.t));
  const S = k => filas.reduce((s, f) => s + f.o[k], 0);
  let aux = ''; if (pucSt.cc && M.has(pucSt.cc)) { const ls = xs.filter(x => x.l.cc === pucSt.cc).sort((a, b) => b.a.fecha.localeCompare(a.a.fecha));
    aux = `<div class="card"><div class="title">Auxiliar · ${esc(nomCC125(pucSt.cc))} <span class="sub">${ls.length} movimientos · ${esc(r.txt)}</span></div><div class="tscroll"><table class="dtable libro"><thead><tr><th>Fecha</th><th>Comprobante</th><th>Cuenta</th><th>Detalle</th><th class="num">Valor</th></tr></thead><tbody>
      ${ls.slice(0, 300).map(({ a, l }) => `<tr><td>${a.fecha}</td><td class="mono">${esc(a.comp || '')}</td><td><span class="mono">${esc(l.cuenta)}</span> ${esc(nomCuenta(l.cuenta))}</td><td>${esc(a.desc)}</td><td class="num">${fmt(l.debe - l.haber)}</td></tr>`).join('')}</tbody></table></div>${ls.length > 300 ? '<p class="hint">Se muestran los 300 más recientes; el CSV del libro trae todos.</p>' : ''}</div>`; }
  host.innerHTML = `<div class="card"><div class="title">Centros de costo <span class="sub">${esc(r.txt)} · costos y gastos causados, sin los traslados del cierre</span></div>
    ${filas.length ? `<div class="tscroll"><table class="dtable fin p125-cc"><thead><tr><th>Centro</th><th class="num">Materia prima · 71</th><th class="num">Mano de obra · 72</th><th class="num">Indirectos · 73</th><th class="num">Gastos · 5</th><th class="num">Total</th><th class="p125-barcol">Peso</th></tr></thead><tbody>
      ${filas.map(f => `<tr class="p125-fila ${pucSt.cc === f.k ? 'sel' : ''}" onclick="pucSt.cc=pucSt.cc==='${f.k}'?'':'${f.k}';vistaPuc125()"><td>${esc(nomCC125(f.k))}</td>${td125(f.o.mp)}${td125(f.o.mo)}${td125(f.o.ci)}${td125(f.o.gs)}<td class="num"><b>${fmt(f.t)}</b></td><td class="p125-barcol"><span class="p125-bar" style="width:${Math.max(2, Math.round(f.t / mx * 100))}%"></span><small>${Math.round(f.t / T * 100)} %</small></td></tr>`).join('')}
      <tr class="tot"><td>Total</td>${td125(S('mp'))}${td125(S('mo'))}${td125(S('ci'))}${td125(S('gs'))}<td class="num">${fmt(T)}</td><td></td></tr></tbody></table></div>
      <p class="hint">Toque un centro para ver su auxiliar. Cada línea toma el lote de su labor, pesada u orden de trabajo; lo que no tiene lote queda en Generales de campo y en Costos por lote se reparte por área.</p>` : '<div class="empty">Sin costos ni gastos en el periodo.</div>'}</div>${aux}`; }

const VAR125 = ['7105', '7205', '7210', '7230', '7320']; const ARROBA125 = 12.5;
function costoUnidad125(an) { const cf = cfgConta(); const fx = n0(cf.factorExcelso125) || 94; const cos = Object.assign({ principal: [9, 10, 11, 12], mitaca: [4, 5] }, climaConfig.cosecha || {});
  const tipoMes = m => cos.principal.includes(m) ? 'principal' : cos.mitaca.includes(m) ? 'mitaca' : 'fuera'; const fc = n0(cfgMapa().factorPergamino) || 5;
  const d = an + '-01-01', h = an + '-12-31'; const base = costosPorLote(d, h > hoyLocal() ? hoyLocal() : h); const rec = new Map(); let vari = 0, fijo = 0;
  lineasRango125(d, h).forEach(({ a, l }) => { if (l.cuenta[0] !== '7') return; const v = l.debe - l.haber; if (VAR125.includes(l.cuenta)) vari += v; else fijo += v;
    if (l.cuenta === '7205' && l.loteId) { const k = l.loteId + '|' + tipoMes(Number(a.fecha.slice(5, 7))); rec.set(k, (rec.get(k) || 0) + v); } });
  const lotesX = base.map(x => { const id = x.l.id; const cer = { principal: 0, mitaca: 0, fuera: 0 }; registros.filter(r2 => r2.loteId === id && String(r2.fecha).slice(0, 4) === an).forEach(r2 => cer[tipoMes(Number(String(r2.fecha).slice(5, 7)))] += n0(r2.kg));
    const cerT = cer.principal + cer.mitaca + cer.fuera; const cps = x.esperado || x.kg || cerT / fc; const recT = ['principal', 'mitaca', 'fuera'].reduce((s, k) => s + (rec.get(id + '|' + k) || 0), 0); const resto = x.total - recT;
    const porCos = ['principal', 'mitaca', 'fuera'].map(k => { const fr = cerT ? cer[k] / cerT : 0; const kgC = cps * fr; const c = (rec.get(id + '|' + k) || 0) + resto * fr; return { k, cer: cer[k], kgC, rec: rec.get(id + '|' + k) || 0, costo: c, carga: kgC ? c / kgC * CARGA : null }; }).filter(o => o.cer > 0);
    const u = cps ? x.total / cps : null; return { l: x.l, total: x.total, cerT, cps, kgCer: cerT ? x.total / cerT : null, kgCps: u, carga: u != null ? u * CARGA : null, arroba: u != null ? u * ARROBA125 : null, excelso: u != null ? u * fx / 70 : null, porCos }; });
  const T = lotesX.reduce((s, x) => s + x.total, 0), C = lotesX.reduce((s, x) => s + x.cps, 0); const vend = ventas.filter(v => String(v.fecha).slice(0, 4) === an); const kgV = vend.reduce((s, v) => s + n0(v.kg), 0);
  const precio = kgV ? vend.reduce((s, v) => s + valorVenta(v).bruto, 0) / kgV * CARGA : null; const cargas = C / CARGA; const cvu = cargas ? vari / cargas : null; const mc = precio != null && cvu != null ? precio - cvu : null;
  return { an, fx, lotes: lotesX, T, C, cargas, vari, fijo, cvu, precio, mc, equilibrio: mc > 0 ? fijo / mc : null, unit: C ? T / C : null }; }
function pucCosto125(host) { const X = costoUnidad125(finSt.anio); const f = v => v == null ? '—' : fmt(v); const nomCos = { principal: 'Principal', mitaca: 'Mitaca', fuera: 'Fuera de temporada' };
  host.innerHTML = `<div class="card"><div class="title">Costo por carga ${esc(X.an)} <span class="sub">costeo por absorción · los costos generales se reparten por área</span></div>
    <div class="kpis p125-k">${[['Por carga de 125 kg', X.unit != null ? X.unit * CARGA : null, 'café pergamino seco'], ['Por arroba', X.unit != null ? X.unit * ARROBA125 : null, '12,5 kg c.p.s.'], ['Por kg de excelso', X.unit != null ? X.unit * X.fx / 70 : null, X.fx + ' kg c.p.s. por 70 kg'], ['Cargas del año', null, 'producidas o esperadas']].map(([t, v, s]) => `<div class="kpi"><div class="l">${t}</div><div class="v">${v == null ? (t === 'Cargas del año' ? num(redondear(X.cargas, 1)) : '—') : fmt(v)}</div><div class="s">${esc(s)}</div></div>`).join('')}</div>
    ${X.lotes.length ? `<div class="tscroll"><table class="dtable fin p125-cu"><thead><tr><th>Lote</th><th class="num">Costo del año</th><th class="num">Kg cereza</th><th class="num">Kg c.p.s.</th><th class="num">Por kg cereza</th><th class="num">Por kg c.p.s.</th><th class="num">Por carga</th><th class="num">Por arroba</th><th class="num">Por kg excelso</th></tr></thead><tbody>
      ${X.lotes.map(x => `<tr><td>${esc(x.l.nombre)}</td>${td125(x.total)}<td class="num">${num(Math.round(x.cerT))}</td><td class="num">${num(Math.round(x.cps))}</td><td class="num">${f(x.kgCer)}</td><td class="num">${f(x.kgCps)}</td><td class="num"><b>${f(x.carga)}</b></td><td class="num">${f(x.arroba)}</td><td class="num">${f(x.excelso)}</td></tr>
        ${x.porCos.length > 1 ? x.porCos.map(o => `<tr class="p125-sub"><td>${nomCos[o.k]}</td>${td125(o.costo)}<td class="num">${num(Math.round(o.cer))}</td><td class="num">${num(Math.round(o.kgC))}</td><td></td><td></td><td class="num">${f(o.carga)}</td><td colspan="2"><small>recolección ${fmt(o.rec)}</small></td></tr>`).join('') : ''}`).join('')}</tbody></table></div>` : '<div class="empty">Sin lotes activos.</div>'}
    <p class="hint">Los kilos de pergamino son los producidos más los que faltan por cosechar según la proyección del lote. En cada cosecha, la recolección se toma de sus propias pesadas y el resto del costo del año se reparte por los kilos de cereza.</p></div>
    <div class="card"><div class="title">Costeo variable <span class="sub">para decidir, en paralelo al de absorción</span></div>
    <div class="p125-var">${[['Precio realizado por carga', X.precio, 'ventas del año'], ['Costo variable por carga', X.cvu, 'insumos, jornales, recolección y beneficio'], ['Margen de contribución por carga', X.mc, X.mc != null && X.precio ? Math.round(X.mc / X.precio * 100) + ' % del precio' : ''], ['Costos fijos de producción', X.fijo, 'nómina fija, depreciación, amortización y mantenimiento'], ['Cargas para cubrir los fijos', X.equilibrio, X.equilibrio != null ? (X.cargas >= X.equilibrio ? 'el año las cubre' : 'el año no las alcanza') : 'sin ventas o margen negativo']].map(([t, v, s], i) => `<div><span>${t}</span><b>${v == null ? '—' : i === 4 ? num(redondear(v, 1)) : fmt(v)}</b><small>${esc(s)}</small></div>`).join('')}</div></div>`; }

function pucComp125(host) { const r = rangoFin(); const as = libroDiario().asientos.filter(a => a.fecha >= r.desde && a.fecha <= r.hasta); const cnt = {}; as.forEach(a => cnt[a.tipoComp] = (cnt[a.tipoComp] || 0) + 1);
  const h = typeof cierreHasta === 'function' ? cierreHasta() : ''; const an = finSt.anio; const hoyM = hoyLocal().slice(0, 7);
  const meses = Array.from({ length: 12 }, (_, i) => an + '-' + String(i + 1).padStart(2, '0')); const cerrados = meses.filter(m => h && m <= h).length;
  const desc = as.filter(a => Math.abs(a.lineas.reduce((s, l) => s + l.debe - l.haber, 0)) > 1).length;
  host.innerHTML = `<div class="card"><div class="title">Comprobantes <span class="sub">${esc(r.txt)} · numerados por tipo y año</span></div>
    <div class="p125-comp">${Object.keys(COMP125).map(k => `<div><b>${cnt[k] || 0}</b><span class="mono">${k}</span><small>${esc(COMP125[k])}</small></div>`).join('')}<div class="${desc ? 'mal' : 'bien'}"><b>${desc ? desc : 'Todo'}</b><span>${desc ? 'descuadrados' : 'cuadra'}</span><small>partida doble</small></div></div>
    <div class="tscroll"><table class="dtable libro"><thead><tr><th>Comprobante</th><th>Fecha</th><th>Origen</th><th>Detalle</th><th class="num">Valor</th></tr></thead><tbody>
      ${as.slice().reverse().slice(0, 40).map(a => `<tr><td class="mono">${esc(a.comp || String(a.n))}</td><td>${a.fecha}</td><td>${esc(a.origen)}</td><td>${esc(a.desc)}</td><td class="num">${fmt(a.lineas.reduce((s, l) => s + l.debe, 0))}</td></tr>`).join('')}</tbody></table></div>
    <p class="hint">Ingreso y egreso según el movimiento de caja y bancos; lo demás es nota contable. Los automáticos se corrigen en su origen (la pesada, la venta, el movimiento), y los manuales con un asiento contrario. El libro completo sale en CSV con comprobante, centro de costo y código anterior.</p></div>
    <div class="card"><div class="title">Cierres ${esc(an)} <span class="sub">${cerrados} de 12 meses cerrados</span></div>
    <div class="p125-meses">${meses.map((m, i) => { const st = h && m <= h ? 'cerrado' : m > hoyM ? 'futuro' : 'abierto'; return `<div class="${st}"><b>${MESES[i]}</b><small>${st === 'cerrado' ? 'Cerrado' : st === 'futuro' ? '—' : 'Abierto'}</small></div>`; }).join('')}</div>
    <p class="hint">Un mes cerrado no deja crear, cambiar ni borrar registros con su fecha; se reabre con un motivo que queda en el historial. ${cerrados === 12 ? 'El año está cerrado: su resultado pasa a resultados acumulados (3705) en el balance del año siguiente.' : 'Cuando los doce meses estén cerrados, el resultado del año pasa a resultados acumulados (3705).'}</p>
    ${typeof abrirCierre24 === 'function' ? '<div class="mp-btns"><button class="btn primary small" onclick="abrirCierre24()">Cerrar o reabrir un mes</button></div>' : ''}</div>`; }
