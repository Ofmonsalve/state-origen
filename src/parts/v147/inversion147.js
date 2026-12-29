/* ================= v147 · Maquinaria de la finca cafetera en el modelo de inversión =================
   Guadaña, fumigadora de motor, ahoyadora y motosierra con precios de referencia que se pueden sustentar (tiendas en
   Colombia, consultadas el 29 dic 2026). Vida útil, mantenimiento, gasto de operación y rendimientos son supuestos
   editables, y así lo dice cada ficha: la cotización real de Omar reemplaza todo. */
const MAQ147 = ['guad', 'fumot', 'ahoy', 'motos'];
(function () { try {
  const nota = ' Vida útil, mantenimiento, gasto de operación y rendimiento son supuestos que usted puede editar con su cotización.';
  const fija = (k, o) => { const p = CAT134.find(x => x.k === k); if (p) Object.assign(p, o); };
  fija('guad', { mano: D => D.jor.arv, frac: 0.5, lh: 0.6, cons: 180000, consT: 'nylon y cuchillas', uso: 'jornales de control de arvenses', n: 'Guadaña profesional', ref: 'STIHL FS 291', capex: 2750000, fuente: 'STIHL FS 291 en Sumicenter: $2.750.000 con IVA, consultado el 29 dic 2026',
    desc: 'Manejo de arvenses en las calles del cafetal, más rápido que a machete. Precio de referencia: STIHL FS 291 en Sumicenter, $2.750.000 con IVA (29 dic 2026).' + nota });
  fija('fumot', { mano: D => D.jor.fumig, frac: 0.35, lh: 0.9, cons: 60000, consT: 'boquillas y filtros', uso: 'jornales de fumigación', n: 'Fumigadora de espalda a motor', ref: 'STIHL SR 450', capex: 3296000, fuente: 'STIHL SR 450 en Sumicenter: $3.296.000 con IVA, consultado el 29 dic 2026',
    desc: 'Atomizadora de 14 litros: más área por jornal que la bomba manual. Precio de referencia: STIHL SR 450 en Sumicenter, $3.296.000 con IVA (29 dic 2026).' + nota });
  const renov = D => Math.max(0, Math.round((n0(D.vivas) || n0(D.ha) * 5000) / 5));
  if (!CAT134.some(x => x.k === 'ahoy')) CAT134.push({ k: 'ahoy', g: 'maq', mano: D => renov(D) / 100, frac: 0.7, lh: 0.7, cons: 80000, consT: 'bujía y filtro', uso: 'jornales de ahoyado', n: 'Ahoyadora a motor', ref: 'STIHL BT 131', capex: 5570000, vida: 6, mant: 6, opex: 400000, res: 5,
    fuente: 'STIHL BT 131 en Sumicenter: $5.570.000 con IVA, consultado el 29 dic 2026',
    desc: 'Abre los hoyos de siembra y resiembra con barreno, en lugar de pala y barretón. Precio de referencia: STIHL BT 131 en Sumicenter, $5.570.000 con IVA (29 dic 2026).' + nota,
    ben: D => { const h = renov(D); return { jornales: h / 100 * 0.7, texto: `Supuesto editable: renovar un quinto del cafetal al año (${num(h)} hoyos), unos 100 hoyos por jornal a mano y 70 % menos jornales con la ahoyadora.` }; } });
  if (!CAT134.some(x => x.k === 'motos')) CAT134.push({ k: 'motos', g: 'maq', mano: D => renov(D) / 250, frac: 0.6, lh: 0.8, cons: 200000, consT: 'cadena y aceite de cadena', uso: 'jornales de zoqueo y poda', n: 'Motosierra', ref: 'STIHL MS 250', capex: 1610750, vida: 6, mant: 8, opex: 350000, res: 5,
    fuente: 'STIHL MS 250 en Agrotécnico: $1.610.750 (lista $1.895.000), consultado el 29 dic 2026',
    desc: 'Para el zoqueo de la renovación y las podas del sombrío. Precio de referencia: STIHL MS 250 en Agrotécnico, $1.610.750 con descuento sobre $1.895.000 (29 dic 2026).' + nota,
    ben: D => { const z = renov(D); return { jornales: z / 250 * 0.6, texto: `Supuesto editable: zoquear un quinto del cafetal al año (${num(z)} árboles), unos 250 árboles por jornal con serrucho y 60 % menos jornales con motosierra.` }; } });
  if (typeof ICO135 !== 'undefined') { ICO135.ahoy = ICO135.ahoy || 'M12 3v10M9 13h6l-1 8h-4zM7 5h10'; ICO135.motos = ICO135.motos || 'M3 14h11l4-3h3v4h-3l-4 3H3zM6 14v-3h6v3'; }
} catch (e) { try { dlog('✗ maquinaria 147: ' + e.message, 'err'); } catch (x) {} } })();

/* Máquina contra mano: costo de un año de la labor hecha a mano y con la máquina (cuota anual de la compra, mantenimiento y operación) */
function manoMaq147(k) { const P = CAT134.find(x => x.k === k); if (!P || !P.mano) return null; const F = flujos134(k); if (!F) return null; const p = F.p, D = F.D;
  const J = Math.max(0, n0(P.mano(D))); const jm = n0(D.jornal) || 82000; const t = (n0(cfg134().tasa) || 12) / 100; const N = Math.max(1, n0(p.vida) || 5);
  const cuota = (n0(p.capex) - n0(p.capex) * n0(p.res) / 100 / Math.pow(1 + t, N)) * t / (1 - Math.pow(1 + t, -N));
  const mant = n0(p.capex) * n0(p.mant) / 100, op = n0(p.opex); const Jm = J * (1 - P.frac);
  const aMano = J * jm, conMaq = Jm * jm + cuota + mant + op; const porJ = Jm > 0 ? (cuota + mant + op) / Jm : null;
  return { P, det: p.opexDet, J, Jm, jm, aMano, conMaq, cuota, mant, op, porJ, porH: p.opexDet && p.opexDet.h ? (cuota + mant + op) / p.opexDet.h : null, uso: P.uso, fuente: D.fuente && (k === 'guad' ? D.fuente.arv : k === 'fumot' ? D.fuente.fumig : 'supuesto editable') }; }
function bloqueManoMaq147(k) { const M = manoMaq147(k); if (!M) return ''; const mx = Math.max(M.aMano, M.conMaq, 1); const w = v => Math.max(4, Math.round(v / mx * 100));
  const gana = M.aMano - M.conMaq; const $ = v => mp135(v);
  return `<section class="mm147"><h4>A mano o con la máquina</h4><p class="mm147-s">Un año de ${esc(M.uso)}: ${num(Math.round(M.J))} jornales a mano a ${$(M.jm)} (${esc(M.fuente || 'referencia')}).</p>
  <div class="mm147-b"><span>A mano</span><i style="width:${w(M.aMano)}%"></i><b>${$(M.aMano)}</b></div>
  <div class="mm147-b maq"><span>Con máquina</span><i style="width:${w(M.conMaq)}%"></i><b>${$(M.conMaq)}</b></div>
  <dl class="mm147-d"><div><dt>Cuota anual de la compra</dt><dd>${$(M.cuota)}</dd></div><div><dt>Mantenimiento</dt><dd>${$(M.mant)}</dd></div><div><dt>Combustible y repuestos</dt><dd>${$(M.op)}</dd></div><div><dt>Horas de máquina al año</dt><dd>${M.det ? num(Math.round(M.det.h)) : '—'}</dd></div><div><dt>Jornales que siguen</dt><dd>${num(Math.round(M.Jm * 10) / 10)}</dd></div><div><dt>Costo de la máquina por hora</dt><dd>${M.porH != null ? $(M.porH) : '—'}</dd></div></dl>
  <p class="mm147-n">Supuestos que usted puede cambiar en Supuestos: ${num(M.P.lh)} litros por hora, galón de corriente a ${$(GAL147)} (promedio nacional de diciembre de 2026 según Portafolio), 6 horas de máquina por jornal y ${$(M.P.cons)} al año en ${esc(M.P.consT)}.</p>
  <p class="mm147-v ${gana >= 0 ? 'ok' : 'no'}">${gana >= 0 ? `Con la máquina el año le cuesta ${$(gana)} menos.` : `A mano le sale ${$(-gana)} más barato al año con estos supuestos; la máquina conviene si hace más ${esc(M.uso)} o si presta el servicio a vecinos.`}</p></section>`; }
(function () { try { const base = pintarProyecto134; pintarProyecto134 = function () { const r = base.apply(this, arguments); try { const k = st134.sel; if (typeof st135 !== 'undefined' && st135.tab === 'resumen' && MAQ147.includes(k)) { const h = document.getElementById('pj134'); const fr = h && h.querySelector('.pd135-fr'); if (fr && !h.querySelector('.mm147')) fr.insertAdjacentHTML('afterend', bloqueManoMaq147(k)); } } catch (e) {} return r; }; } catch (e) {} })();

/* Operación según el uso: horas de trabajo (6 efectivas por jornal) por litros por hora y el galón de corriente
   ($15.886, promedio nacional de diciembre de 2026 según Portafolio), más la mezcla de aceite y los repuestos del año. */
const GAL147 = 15886;
function opex147(P, D) { const J = Math.max(0, n0(P.mano(D))) * (1 - P.frac); const h = J * 6; const comb = h * P.lh * (GAL147 / 3.785) * 1.08; return { h, comb, cons: P.cons, total: comb + P.cons }; }
(function () { try { const base = proy134; proy134 = function (k) { const r = base.apply(this, arguments); try { const P = CAT134.find(x => x.k === k); const e = (cfg134().edit || {})[k] || {};
  if (r && P && P.lh && (e.opex == null || e.opex === '')) { const O = opex147(P, r.D); r.p.opex = Math.round(O.total / 1000) * 1000; r.p.opexDet = O; } } catch (x) {} return r; }; } catch (e) {} })();
