/* ================= v129 · Diseño del cultivo según el terreno =================
   Pedido de Omar (26 dic): con el mapa, la información de la finca y sus curvas de nivel, diseñar el cultivo acorde al terreno,
   con modelos para elegir, proyectar cada uno en toda su producción y elegir financieramente el más rentable; recomendar la distribución
   de los lotes según el terreno; y comparar como negocio las variedades de alta calidad con las tradicionales.
   Usa el motor de Siembra nueva (v53: curva de producción, costos, flujo, VPN, TIR) y le agrega el terreno de cada zona:
   altitud media, pendiente y hacia dónde baja, medidos en el modelo de terreno de la finca (el mismo de las curvas de nivel). */
const VAR129 = [{ n: 'Bourbon rosado', res: false, f: 0.7, prima: 35 }, { n: 'Sidra', res: false, f: 0.72, prima: 40 }, { n: 'Típica', res: false, f: 0.6, prima: 25 }];
const ALTA129 = /geisha|bourbon|sidra|t[ií]pica/i;
const SOMBRA129 = { sol: { t: 'A plena exposición', f: 1, ins: 1, q: 1, arb: 0 }, semi: { t: 'Semisombra con guamo', f: 0.88, ins: 0.9, q: 1.12, arb: 70 } };
const SUP129 = { costoArbol: 3500, extraRecoleccion: 0.15, extraBeneficioKg: 250, lotesJornales: 2 };
let st129 = { fid: '', tab: 'modelos', sel: 0, filtro: 'todas', dist: null };
const cache129 = new Map();
const tipo129 = v => ALTA129.test(v) ? 'alta' : 'tradicional';

/* ---------- Lectura del terreno de una zona ---------- */
function clasePend129(p) { return p < 15 ? 'suave' : p < 35 ? 'moderada' : p < 60 ? 'fuerte' : 'muy fuerte'; }
function zona129(fid, poly, nombre) { const R = terreno123(fid, poly); if (!R) return null; const pend = R.pend, z = R.zmed;
  const traz = pend < 15 ? ['curvas', 'traves'] : pend < 25 ? ['curvas', 'traves'] : ['curvas'];
  const fAlt = z < 1200 ? 0.85 : z <= 1800 ? 1 : Math.max(0.75, 1 - (z - 1800) / 1000 * 0.9);
  return { poly, nombre: nombre || '', ha: R.area / 10000, z, zmin: R.zmin, zmax: R.zmax, pend, clase: clasePend129(pend), az: R.az, rumbo: R.rumbo, sintetico: R.sintetico, fuente: R.fuente,
    traz, fAlt, fPend: pend > 60 ? 0.94 : 1, q: Math.max(0.2, Math.min(1.15, (z - 1300) / 500)), labor: 1 + 0.006 * Math.max(0, pend - 15) }; }

/* ---------- Un modelo evaluado sobre el terreno ---------- */
function evalModelo129(o, Z) { const key = [o.v, o.d, o.t, o.s, Z.ha.toFixed(4), Z.z.toFixed(1), Z.pend.toFixed(1)].join('|'); if (cache129.has(key)) return cache129.get(key);
  const _e = sup53, _d = supDiseno; const So = SOMBRA129[o.s] || SOMBRA129.sol; const alta = tipo129(o.v) === 'alta'; let R = null;
  sup53 = function () { const E = _e.apply(this, arguments); VAR129.forEach(v => { if (!E.variedades.some(x => x.n === v.n)) E.variedades.push(Object.assign({}, v)); });
    E.variedades = E.variedades.map(v => Object.assign({}, v, { f: v.f * Z.fAlt * Z.fPend * So.f, prima: n0(v.prima) * (ALTA129.test(v.n) ? Z.q * So.q : 1) })); E.primaEspecial = true; return E; };
  supDiseno = function () { const S = _d.apply(this, arguments); return Object.assign({}, S, { tarifaKgCereza: S.tarifaKgCereza * Z.labor * (alta ? 1 + SUP129.extraRecoleccion : 1), insumosPorPlanta: S.insumosPorPlanta * So.ins, beneficioKg: S.beneficioKg + (alta ? SUP129.extraBeneficioKg : 0) }); };
  try { R = evalSiembra53({ v: o.v, d: o.d, t: o.t, m: 'colino' }, Z.ha); if (So.arb) { R.fl[0].inv += Z.ha * So.arb * SUP129.costoArbol; R.fl[0].neto -= Z.ha * So.arb * SUP129.costoArbol; Object.assign(R, finanzas53(R.fl, supDiseno())); } }
  catch (e) { R = null; } finally { sup53 = _e; supDiseno = _d; }
  if (R) { R.s = o.s; R.So = So; R.alta = alta; R.nombre = `${o.v} · ${DIS53[o.d].n} · ${(sup53().trazados[o.t] || {}).t || o.t} · ${So.t}`; R.cargasHaPico = Math.max(...R.fl.map(f => f.cargas)) / (Z.ha || 1); }
  cache129.set(key, R); return R; }
function variedades129() { const E = sup53(); const n = E.variedades.map(v => v.n); VAR129.forEach(v => { if (!n.includes(v.n)) n.push(v.n); }); return n; }
function modelos129(Z) { const out = []; variedades129().forEach(v => DIS53.forEach((_, d) => Z.traz.forEach(t => ['sol', 'semi'].forEach(s => { const r = evalModelo129({ v, d, t, s }, Z); if (r) out.push(r); })))); out.sort((a, b) => b.vpn - a.vpn); const vistos = new Set(); return out.filter(m => { const k = m.V.n + '|' + m.o.t + '|' + m.s + '|' + Math.round(m.vpn); if (vistos.has(k)) return false; vistos.add(k); return true; }); }

/* ---------- Distribuciones de lotes según el terreno ---------- */
function franjas129(poly, n, az) { const dir = [Math.sin(az * Math.PI / 180), Math.cos(az * Math.PI / 180)], perp = [-dir[1], dir[0]]; const proy = p => p[0] * dir[0] + p[1] * dir[1]; const tot = areaPoligono(poly); let resto = poly; const partes = [];
  for (let k = 0; k < n - 1; k++) { const meta = tot / n; const vs = resto.map(proy); let lo = Math.min(...vs), hi = Math.max(...vs), mejor = null;
    for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; const A = [dir[0] * m - perp[0] * 1e4, dir[1] * m - perp[1] * 1e4], B = [dir[0] * m + perp[0] * 1e4, dir[1] * m + perp[1] * 1e4]; const r = cortarPoligono121(resto, A, B); if (!r) break;
      const [arriba, abajo] = proy(centroidePol(r[0])) <= proy(centroidePol(r[1])) ? r : [r[1], r[0]]; mejor = [arriba, abajo]; if (areaPoligono(arriba) > meta) hi = m; else lo = m; }
    if (!mejor) break; partes.push(mejor[0]); resto = mejor[1]; } partes.push(resto); return partes; }
function distribuciones129(f) { const B = f.forma.pts.map(p => [n0(p[0]), n0(p[1])]); const Zf = zona129(f.id, B, 'Toda la finca'); if (!Zf) return []; const jornal = costoJornalTotal() || 75000; const S = supDiseno(); const r = S.tasa / 100;
  const anual = t => { let s = 0; for (let k = 1; k <= S.horizonte; k++) s += t / Math.pow(1 + r, k); return s; };
  const nombres = n => n === 1 ? ['Un solo lote'] : n === 2 ? ['Lote alto', 'Lote bajo'] : n === 3 ? ['Lote alto', 'Lote medio', 'Lote bajo'] : ['Lote alto', 'Lote medio alto', 'Lote medio bajo', 'Lote bajo'];
  const ops = [{ k: 'una', t: 'Un solo lote', polys: [B], nombres: nombres(1) }];
  [2, 3, 4].forEach(n => { const P = franjas129(B, n, Zf.az); if (P.length === n) ops.push({ k: 'franjas' + n, t: n + ' franjas a curva de nivel', polys: P, nombres: nombres(n) }); });
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id && l.forma && l.forma.pts && l.forma.pts.length >= 3); if (ls.length) ops.unshift({ k: 'actual', t: 'Los lotes de hoy', polys: ls.map(l => l.forma.pts.map(p => [n0(p[0]), n0(p[1])])), nombres: ls.map(l => l.nombre) });
  return ops.map(op => { const zonas = op.polys.map((p, i) => { const Z = zona129(f.id, p, op.nombres[i]); if (!Z) return null; const M = modelos129(Z); return Object.assign(Z, { mejor: M[0], mejorTrad: M.find(m => !m.alta), mejorAlta: M.find(m => m.alta) }); }).filter(Boolean);
    const extra = Math.max(0, zonas.length - 1) * SUP129.lotesJornales * jornal; const vpn = zonas.reduce((s, z) => s + (z.mejor ? z.mejor.vpn : 0), 0) - anual(extra);
    return Object.assign({}, op, { zonas, vpn, extra, cargasPico: zonas.reduce((s, z) => s + (z.mejor ? Math.max(...z.mejor.fl.map(x => x.cargas)) : 0), 0) }); }).sort((a, b) => b.vpn - a.vpn); }

/* ---------- Variedades como negocio ---------- */
function negocio129(Z) { const M = modelos129(Z); const porV = {}; M.forEach(m => { if (!porV[m.V.n]) porV[m.V.n] = m; });
  const filas = Object.values(porV).map(m => { const mitad = evalPrima129(m, 0.5, Z); return { m, tipo: m.alta ? 'alta' : 'tradicional', vpnMitad: mitad }; }).sort((a, b) => b.m.vpn - a.m.vpn);
  const bT = filas.find(x => x.tipo === 'tradicional'), bA = filas.find(x => x.tipo === 'alta'); let eq = null;
  if (bT && bA) { let lo = 0, hi = 4; const f = k => evalPrima129(bA.m, k, Z) - bT.m.vpn; if (f(lo) < 0 && f(hi) > 0) { for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; } eq = (lo + hi) / 2 * bA.m.prima * 100; } }
  return { filas, bT, bA, eq }; }
function evalPrima129(m, k, Z) { const S = supDiseno(); const fl = m.fl.map(f => { const base = f.ingreso / (1 + m.prima); const ing = base * (1 + m.prima * k); return Object.assign({}, f, { ingreso: ing, neto: f.neto - f.ingreso + ing }); }); return finanzas53(fl, S).vpn; }

/* ---------- Pantalla ---------- */
function fincasConForma129() { return fincas.filter(f => activo(f) && f.forma && f.forma.pts && f.forma.pts.length >= 3); }
function abrirDiseno129(fid) { st129.fid = fid || st129.fid; es53.tab = 'terreno'; ir('disenos'); }
function mny129(v) { const m = Math.round(Math.abs(v) / 1e5) / 10; return (v < 0 && m > 0 ? '−' : '') + '$' + num(m) + ' M'; }
function vista129() { const fs = fincasConForma129(); if (!fs.length) return `<div class="d129"><div class="a45-vacio">Primero trace el lindero de la finca con Trazar la finca: el diseño sale de su terreno y sus curvas de nivel.<br><button class="btn primary small" onclick="trazar128()">Trazar la finca</button></div></div>`;
  if (!fs.some(f => f.id === st129.fid)) st129.fid = (fs.find(f => esTesoro128(f)) || fs[0]).id; const f = fincas.find(x => x.id === st129.fid); const B = f.forma.pts.map(p => [n0(p[0]), n0(p[1])]); const Z = zona129(f.id, B, 'Toda la finca');
  if (!Z) return '<div class="a45-vacio">No se pudo leer el terreno de la finca.</div>';
  const rec = recomendacion129(Z); const tabs = [['modelos', 'Modelos'], ['lotes', 'Distribución de lotes'], ['variedades', 'Variedades como negocio']];
  let cuerpo = ''; try { cuerpo = st129.tab === 'lotes' ? vistaLotes129(f) : st129.tab === 'variedades' ? vistaVariedades129(Z) : vistaModelos129(Z); } catch (e) { cuerpo = `<div class="a45-vacio">No se pudo calcular: ${esc(e.message)}</div>`; dlog('✗ diseño 129: ' + e.message, 'err'); }
  return `<div class="d129"><header class="d129-h"><div><span class="d129-k">Diseño según el terreno</span><h3>${fs.length > 1 ? `<select onchange="st129.fid=this.value;st129.sel=0;renderDisenos()" aria-label="Finca">${fs.map(x => `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select>` : esc(f.nombre)}</h3></div>
    <div class="d129-ter">${[['Área', num(redondear(Z.ha, 3)) + ' ha'], ['Altitud', num(Math.round(Z.zmin)) + '–' + num(Math.round(Z.zmax)) + ' m'], ['Pendiente', num(Math.round(Z.pend)) + ' % · ' + Z.clase], ['Baja hacia el', esc(Z.rumbo || '')]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div></header>
    <div class="d129-rec">${rec.map(r => `<p><b>${esc(r[0])}:</b> ${esc(r[1])}</p>`).join('')}</div>
    <div class="cs-tabs d129-tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" class="${st129.tab === k ? 'on' : ''}" onclick="st129.tab='${k}';renderDisenos()">${t}</button>`).join('')}</div>${cuerpo}
    <p class="d129-sup">Precio de la carga ${'$' + num(Math.round(supDiseno().precioCarga))}, tasa ${num(supDiseno().tasa)} %, horizonte ${supDiseno().horizonte} años, colinos listos para sembrar. Las variedades de alta calidad llevan su prima de precio ajustada por la altitud (${num(Math.round(Z.q * 100))} % aquí), recolección selectiva +${SUP129.extraRecoleccion * 100} % y beneficio cuidadoso +$${num(SUP129.extraBeneficioKg)} por kilo. La pendiente encarece la recolección ${num(Math.round((Z.labor - 1) * 100))} %. Los supuestos generales se cambian en Supuestos del modelo.</p></div>`; }
function recomendacion129(Z) { const r = [];
  r.push(['Trazado', Z.pend >= 15 ? `surcos a curva de nivel: con ${num(Math.round(Z.pend))} % de pendiente, los surcos a favor de la pendiente se descartan por la erosión${Z.pend >= 60 ? '; además, barreras vivas o terrazas individuales' : ''}` : 'en esta pendiente suave sirven curvas de nivel o surcos rectos a través']);
  r.push(['Altitud', Z.z >= 1800 ? `a ${num(Math.round(Z.z))} m la maduración es lenta y la taza gana: el terreno favorece variedades de alta calidad; la producción por planta baja cerca de ${num(Math.round((1 - Z.fAlt) * 100))} %` : Z.z >= 1400 ? `a ${num(Math.round(Z.z))} m la producción y la calidad están en buen punto` : `a ${num(Math.round(Z.z))} m conviene una variedad resistente y productiva`]);
  r.push(['Ladera', `baja hacia el ${Z.rumbo || ''}: ${/^(este|oriente|noreste|sureste)/i.test(Z.rumbo || '') ? 'recibe sol de la mañana' : /^(oeste|occidente|noroeste|suroeste)/i.test(Z.rumbo || '') ? 'recibe sol de la tarde, más calor' : 'la luz es pareja durante el día'}`]);
  if (Z.sintetico) r.push(['Relieve', 'sin altitudes medidas, el terreno es estimado; con el plano o el GPS el diseño queda con su relieve real']);
  return r; }
function vistaModelos129(Z) { const M = modelos129(Z).filter(m => st129.filtro === 'todas' || (st129.filtro === 'alta') === m.alta); const top = M.slice(0, 8); const sel = top[Math.min(st129.sel, top.length - 1)] || top[0];
  const chips = [['todas', 'Todas'], ['alta', 'Alta calidad'], ['tradicional', 'Tradicionales']].map(([k, t]) => `<button class="t128-chip ${st129.filtro === k ? 'on' : ''}" onclick="st129.filtro='${k}';st129.sel=0;renderDisenos()">${t}</button>`).join('');
  return `<div class="d129-chips">${chips}<span>${num(M.length)} modelos medidos en este terreno</span></div>
   <div class="d129-mod"><ol class="d129-lista">${top.map((m, i) => `<li class="${m === sel ? 'on' : ''}" onclick="st129.sel=${i};renderDisenos()"><span class="d129-n">${i + 1}</span><div><b>${esc(m.V.n)}</b><small>${esc(DIS53[m.o.d].n)} · ${esc((sup53().trazados[m.o.t] || {}).t || '')} · ${esc(m.So.t)}</small></div><em>${mny129(m.vpn)}</em></li>`).join('')}</ol>
   ${sel ? detalleModelo129(sel, Z) : ''}</div>`; }
function detalleModelo129(m, Z) { const fl = m.fl; const W = 520, H = 150, P = 26; const maxK = Math.max(1, ...fl.map(f => f.cargas)); let ac = 0; const cum = fl.map(f => (ac += f.neto)); const mn = Math.min(0, ...cum), mx = Math.max(1, ...cum); const x = t => P + t * (W - 2 * P) / Math.max(1, fl.length - 1);
  const barras = fl.map((f, t) => { const h = (f.cargas / maxK) * (H - 2 * P); return `<rect x="${x(t) - 7}" y="${H - P - h}" width="14" height="${h}" rx="2" class="d129-bar"/>`; }).join('');
  const yC = v => H - P - (v - mn) / (mx - mn || 1) * (H - 2 * P); const linea = 'M' + cum.map((v, t) => `${x(t).toFixed(1)} ${yC(v).toFixed(1)}`).join('L'); const cero = yC(0);
  const kv = [['Inversión de siembra', mny129(m.invInicial)], ['Primera cosecha', m.mesesPrimera + ' meses'], ['Producción en pico', num(redondear(maxK, 1)) + ' cargas al año'], ['Valor presente neto', mny129(m.vpn)], ['Tasa interna de retorno', m.tir == null ? '—' : num(redondear(m.tir, 1)) + ' %'], ['Se recupera en', m.pay == null ? 'no se recupera' : num(redondear(m.pay, 1)) + ' años'], ['Costo por carga', m.costoCarga ? mny129(m.costoCarga) : '—'], ['Plantas', num(m.plantas)]];
  return `<div class="d129-det"><b>${esc(m.nombre)}</b><svg viewBox="0 0 ${W} ${H}" class="d129-svg" role="img" aria-label="Producción y caja acumulada por año"><line x1="${P}" x2="${W - P}" y1="${cero}" y2="${cero}" class="d129-0"/>${barras}<path d="${linea}" class="d129-cum"/>${fl.map((f, t) => t % 2 ? '' : `<text x="${x(t)}" y="${H - 8}" class="d129-ax">${t}</text>`).join('')}<text x="${P}" y="14" class="d129-lg">Cargas por año</text><text x="${W - P}" y="14" class="d129-lg r">Caja acumulada</text></svg>
    <div class="d129-kv">${kv.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>${m.alta ? `<p class="t128-ayuda">Prima de calidad aplicada: ${num(Math.round(m.prima * 100))} % sobre el precio de la carga.</p>` : ''}</div>`; }
function miniZonas129(op) { const all = op.polys.flat(); const b = cajaPts(all); const s = 120 / Math.max(1, b.x1 - b.x0, b.y1 - b.y0); const P = q => ((q[0] - b.x0) * s + 6).toFixed(1) + ' ' + (126 - (q[1] - b.y0) * s).toFixed(1);
  return `<svg viewBox="0 0 132 132" class="d129-mini" aria-hidden="true">${op.zonas.map((z, i) => `<path d="M${z.poly.map(P).join('L')}Z" fill="${z.mejor && z.mejor.alta ? '#c9a45c' : COL128[i % COL128.length]}" stroke="#1b2621" stroke-width="1"/>`).join('')}</svg>`; }
function vistaLotes129(f) { const D = st129.dist && st129.dist.fid === f.id ? st129.dist.D : (st129.dist = { fid: f.id, D: distribuciones129(f) }).D; if (!D.length) return '<div class="a45-vacio">No se pudo partir la finca.</div>'; const best = D[0];
  return `<p class="t128-ayuda">Cada distribución parte la finca en franjas que siguen las curvas de nivel, y a cada franja le pone su mejor modelo. Cada lote de más cuesta ${SUP129.lotesJornales} jornales al año de manejo aparte. En dorado, las franjas donde gana una variedad de alta calidad.</p>
   <div class="d129-dist">${D.map((op, i) => `<div class="d129-op ${i === 0 ? 'mejor' : ''}">${miniZonas129(op)}<div><b>${esc(op.t)}${i === 0 ? ' <em>La más rentable</em>' : ''}</b><span>Valor presente ${mny129(op.vpn)} · ${num(redondear(op.cargasPico, 1))} cargas en pico</span>
     <ul>${op.zonas.map(z => `<li>${esc(z.nombre)}: ${num(redondear(z.ha, 3))} ha, ${num(Math.round(z.z))} m, ${num(Math.round(z.pend))} % → ${esc(z.mejor ? z.mejor.V.n + ' · ' + DIS53[z.mejor.o.d].n + ' · ' + z.mejor.So.t : '—')}</li>`).join('')}</ul>
     ${op.k !== 'actual' ? `<button class="btn ${i === 0 ? 'primary' : 'ghost'} small" onclick="llevarDist129('${op.k}')">Llevar esta división a Trazar la finca</button>` : ''}</div></div>`).join('')}</div>
   <p class="t128-ayuda">La diferencia entre la mejor y la de hoy es ${mny129(best.vpn - ((D.find(o => o.k === 'actual') || best).vpn))} en valor presente.</p>`; }
function llevarDist129(k) { const f = fincas.find(x => x.id === st129.fid); const op = st129.dist && st129.dist.D.find(o => o.k === k); if (!f || !op) return; trazar128(f.id); if (!T128) return;
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id); T128.lotes = op.zonas.map((z, i) => ({ poly: z.poly.map(p => [r2_128(p[0]), r2_128(p[1])]), lid: (ls[i] || {}).id || '', nombre: (ls[i] || {}).nombre || z.nombre, nota: z.mejor ? z.mejor.V.n : '' }));
  T128.paso = 3; guardarBorrador128(); pantalla128(); toast('Revise los lotes y guarde: nada cambia hasta que guarde.', ''); }
function vistaVariedades129(Z) { const N = negocio129(Z); const fila = x => { const m = x.m; return `<tr class="${x.tipo}"><td><b>${esc(m.V.n)}</b><small>${x.tipo === 'alta' ? 'alta calidad' : 'tradicional'}${m.V.res ? ' · resistente a roya' : ' · necesita control de roya'}</small></td><td>${num(redondear(m.cargasHaPico, 1))}</td><td>${m.prima ? '+' + num(Math.round(m.prima * 100)) + ' %' : '—'}</td><td><b>${mny129(m.vpn)}</b></td><td>${mny129(x.vpnMitad)}</td></tr>`; };
  const conc = N.bT && N.bA ? (N.bA.m.vpn > N.bT.m.vpn ? `En este terreno, ${esc(N.bA.m.V.n)} rinde más como negocio que ${esc(N.bT.m.V.n)}: ${mny129(N.bA.m.vpn - N.bT.m.vpn)} más en valor presente${N.bA.vpnMitad < N.bT.m.vpn ? ', pero solo si se vende con su prima; si la prima cae a la mitad, gana ' + esc(N.bT.m.V.n) : ', y sigue ganando aunque la prima caiga a la mitad'}.` : `En este terreno, ${esc(N.bT.m.V.n)} rinde más como negocio que ${esc(N.bA.m.V.n)}: ${mny129(N.bT.m.vpn - N.bA.m.vpn)} más en valor presente.`) + (N.eq != null ? ` ${esc(N.bA.m.V.n)} empata cuando su prima es de ${num(Math.round(N.eq))} % sobre la carga.` : '') : '';
  return `<p class="d129-conc">${conc}</p><div class="d129-tw"><table class="d129-t"><thead><tr><th>Variedad, con su mejor diseño</th><th>Cargas por ha en pico</th><th>Prima</th><th>Valor presente</th><th>Si la prima cae a la mitad</th></tr></thead><tbody>${N.filas.map(fila).join('')}</tbody></table></div>
   <p class="t128-ayuda">La prima solo se cobra si el café se vende como especial: lote separado, recolección selectiva, beneficio cuidadoso y un comprador que la pague. La de Geisha, Bourbon rosado, Sidra y Típica sube con la altitud.</p>`; }

/* ---------- Entradas ---------- */
(function () { const _v = vistaEscenarios53; vistaEscenarios53 = function (root) { _v.apply(this, arguments); try { const bar = root.querySelector('.e53-tabs'); if (bar && !bar.querySelector('[data-t129]')) { const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.dataset.t129 = '1'; b.textContent = 'Según el terreno'; b.className = es53.tab === 'terreno' ? 'on' : ''; b.onclick = () => { es53.tab = 'terreno'; renderDisenos(); }; const sup = bar.querySelector('.e53-sup'); bar.insertBefore(b, sup); }
  if (es53.tab === 'terreno') { bar.querySelectorAll('[role=tab]').forEach(x => x.classList.toggle('on', !!x.dataset.t129)); [...root.children].forEach(c => { if (c !== bar) c.remove(); }); root.insertAdjacentHTML('beforeend', vista129()); } } catch (e) { dlog('✗ pestaña 129: ' + e.message, 'err'); } }; })();
