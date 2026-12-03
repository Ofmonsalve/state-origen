/* ================= v84 · Plan de fertilización por etapas del cultivo ================= */
/* Cada aplicación responde a un momento del cafetal (postcosecha, prefloración, cuajado y llenado):
   cumple una función distinta y reparte de forma distinta los nutrientes del año. */
const ETAPAS84 = [
  { k: 'post', n: 'Postcosecha', s: 'Recuperar la planta', col: '#C9A86A',
    fn: 'Después de la cosecha principal la planta queda agotada: gastó reservas, hojas y raíces finas en llenar el fruto. Esta aplicación repone ese desgaste, estimula las ramas y hojas nuevas (donde nacerá la próxima cosecha) y renueva las raíces.',
    nut: 'Nitrógeno para follaje y ramas nuevas, fósforo para raíces y magnesio para la clorofila.',
    rep: { N: 0.30, P2O5: 0.45, K2O: 0.15, MgO: 0.35, S: 0.30 },
    cuando: 'Apenas termina la cosecha principal, con el suelo húmedo.',
    tips: ['Haga plateo antes de aplicar para que las arvenses no se lleven el abono.', 'En ladera aplique en media luna, en la parte alta de la planta y a la altura de la gotera.', 'Si el lote necesita cal, va un mes antes de esta aplicación.'] },
  { k: 'pre', n: 'Prefloración', s: 'Preparar la flor', col: '#E6DDB0', foliar: true,
    fn: 'Las yemas se están convirtiendo en botones florales. Una planta bien nutrida en este momento florece pareja y cuaja más frutos: aquí se define cuántos granos tendrá la cosecha.',
    nut: 'Fósforo y nitrógeno moderados para la floración; boro y zinc por el follaje para formar y fecundar la flor.',
    rep: { N: 0.20, P2O5: 0.35, K2O: 0.10, MgO: 0.20, S: 0.20 },
    cuando: 'Unas cuatro semanas antes de la floración principal, al volver las lluvias después del verano.',
    tips: ['El boro y el zinc van al follaje: asperje en horas frescas, con boquilla de cono y buen cubrimiento del envés.', 'No aplique urea encima de la flor abierta.', 'Registre la floración en Seguimiento: con esa fecha se ajustan solas las demás etapas.'] },
  { k: 'cuaj', n: 'Cuajado y crecimiento del fruto', s: 'Formar el fruto', col: '#9BC062',
    fn: 'Entre uno y cuatro meses después de la flor el fruto crece rápido en tamaño. La planta necesita nitrógeno para seguir formando las hojas que alimentan el fruto, y el potasio empieza a moverse hacia el grano.',
    nut: 'Nitrógeno y potasio en partes parecidas; magnesio y azufre de mantenimiento.',
    rep: { N: 0.28, P2O5: 0.10, K2O: 0.35, MgO: 0.20, S: 0.25 },
    cuando: 'Unos dos meses después de la floración principal.',
    tips: ['Es la época de mayor caída de frutos si la planta pasa hambre o sed: no deje correr la fecha.', 'Revise la roya: el follaje sano es el que llena el grano.'] },
  { k: 'llen', n: 'Llenado del grano', s: 'Peso y calidad', col: '#4E9A3A',
    fn: 'El fruto ya tiene su tamaño y ahora forma y llena la almendra. El potasio define el peso, la densidad y la calidad en taza; si falta aparecen granos vanos, negros o livianos y el factor de rendimiento se dispara.',
    nut: 'Potasio alto, magnesio y azufre; nitrógeno moderado.',
    rep: { N: 0.22, P2O5: 0.10, K2O: 0.40, MgO: 0.25, S: 0.25 },
    cuando: 'Unos cuatro a cinco meses después de la floración principal.',
    tips: ['Es la aplicación que más pesa en el factor de rendimiento.', 'Evite el exceso de nitrógeno: alarga la maduración y favorece la broca.'] },
];
const NUT84 = [['N', 'N', 'Nitrógeno'], ['P2O5', 'P₂O₅', 'Fósforo'], ['K2O', 'K₂O', 'Potasio'], ['MgO', 'MgO', 'Magnesio'], ['S', 'S', 'Azufre']];
const CFG84_DEF = { precioSA: 120000, precioBoroKg: 9000, precioZnKg: 7000, boroHa: 1.5, zincHa: 2 };
PRODUCTOS_FERT['Sulfato de amonio'] = PRODUCTOS_FERT['Sulfato de amonio'] || { N: 21, S: 24 };
function F84() { const f = climaConfig.fert84 = climaConfig.fert84 || {}; f.meses = f.meses || {}; f.prod = f.prod || {}; f.fotos = f.fotos || {}; return f; }
function cfg84() { return Object.assign({}, CFG84_DEF, F84().cfg || {}); }
const mesW84 = m => ((Math.round(m) - 1) % 12 + 12) % 12 + 1;
const distM84 = (a, b) => { const d = Math.abs(a - b) % 12; return Math.min(d, 12 - d); };

/* ---------- 1 · El ciclo de la finca: floración y cosecha definen las fechas ---------- */
function cicloFinca84(fincaId, anio) {
  const cos = Object.assign({ principal: [9, 10, 11, 12], mitaca: [4, 5] }, climaConfig.cosecha || {}); const ids = lotesDeFinca(fincaId).map(l => l.id);
  const fl = (typeof floraciones !== 'undefined' ? floraciones : []).filter(f => ids.includes(f.loteId) && f.principal && f.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const iniC = (cos.principal || [])[0] || 10; const finC = (cos.principal || []).slice(-1)[0] || 12;
  const mFlor = fl.length ? Number(fl[0].fecha.slice(5, 7)) : mesW84(iniC - 8);
  const fuente = fl.length ? 'floración principal registrada el ' + fechaCorta(fl[0].fecha) + ' ' + fl[0].fecha.slice(0, 4) : 'floración estimada ocho meses antes del inicio de la cosecha (registre la floración para afinar)';
  const base = { post: mesW84(finC + 1), pre: mesW84(mFlor - 1), cuaj: mesW84(mFlor + 2), llen: mesW84(mFlor + 4) }; const ov = F84().meses;
  let et = ETAPAS84.map(E => Object.assign({}, E, { mes: n0(ov[fincaId + '|' + anio + '|' + E.k]) || base[E.k], auto: !ov[fincaId + '|' + anio + '|' + E.k] }));
  const post = et[0], pre = et[1];
  if (post.auto && pre.auto && distM84(post.mes, pre.mes) <= 1) { // la cosecha termina pegada a la floración: una sola aplicación cumple las dos funciones
    const rep = {}; NUT84.forEach(([k]) => rep[k] = post.rep[k] + pre.rep[k]);
    et = [Object.assign({}, post, { k: 'post', n: 'Postcosecha y prefloración', s: 'Recuperar y preparar la flor', rep, foliar: true, unida: true, mes: post.mes,
      fn: post.fn + ' Como la floración llega muy poco después de la cosecha, la misma aplicación prepara la flor.', nut: post.nut + ' Boro y zinc por el follaje para la flor.', tips: post.tips.concat([pre.tips[0]]) })].concat(et.slice(2));
  }
  return { cos, mFlor, fuente, etapas: et.sort((a, b) => ETAPAS84.findIndex(x => x.k === a.k) - ETAPAS84.findIndex(x => x.k === b.k)), finC, iniC, fl: fl[0] || null };
}

/* ---------- 2 · Requerimiento del lote y productos por etapa ---------- */
function reqLote84(l) {
  const cf = cfgSuelo(); const a = ultimoAnalisis(l.id);
  if (a) { const rec = recomendacionSuelo(a); return { req: Object.assign({}, rec.req), rec, a, ha: rec.factores.ha || n0(l.hectareas), plantas: rec.factores.plantas, fuente: 'Análisis de suelo del ' + fechaCorta(a.fecha) + ' ' + a.fecha.slice(0, 4) }; }
  let g = null; try { g = geomLote(l); } catch (e) {} const ha = g ? g.ha : n0(l.hectareas); const edad = edadLote(l); const fE = edad == null ? 1 : edad < 1 ? 0.3 : edad < 2 ? 0.6 : 1;
  const req = { N: cf.N * fE, P2O5: cf.P2O5 * fE, K2O: cf.K2O * fE, MgO: cf.MgO * fE, S: cf.S * fE }; Object.keys(req).forEach(k => req[k] = Math.round(req[k]));
  return { req, rec: null, a: null, ha, plantas: g ? g.total : Math.round(ha * cf.densRef), fuente: 'Dosis de referencia para café en producción: registre un análisis de suelo para ajustarla a su lote' };
}
const r5_84 = v => Math.round(v / 5) * 5;
function productos84(req) {
  const cf = cfgSuelo(); const c4 = cfg84(); const mez = PRODUCTOS_FERT[cf.productoMezcla] || PRODUCTOS_FERT['17-6-18-2']; const out = [];
  let kM = mez.K2O ? req.K2O / (mez.K2O / 100) : 0; if (mez.N) kM = Math.min(kM, req.N / (mez.N / 100)); if (mez.P2O5) kM = Math.min(kM, req.P2O5 / (mez.P2O5 / 100) * 1.6); kM = r5_84(kM);
  const ap = { N: 0, P2O5: 0, K2O: 0, MgO: 0, S: 0 }; const suma = (nom, kg) => { const c = PRODUCTOS_FERT[nom] || {}; Object.keys(ap).forEach(k => ap[k] += kg * n0(c[k]) / 100); };
  const add = (nom, kg, precio) => { kg = r5_84(kg); if (kg < 5) return; out.push({ nombre: nom, kgHa: kg, precio }); suma(nom, kg); };
  if (kM >= 5) add(cf.productoMezcla, kM, cf.precioMezcla);
  add('Cloruro de potasio', (req.K2O - ap.K2O) / 0.6, cf.precioKCl);
  add('DAP', (req.P2O5 - ap.P2O5) / 0.46, cf.precioDAP);
  add('Sulfato de magnesio', (req.MgO - ap.MgO) / 0.16, cf.precioMg);
  if (req.S - ap.S > 4) add('Sulfato de amonio', Math.min((req.S - ap.S) / 0.24, Math.max(0, req.N - ap.N) / 0.21), c4.precioSA);
  add('Urea', (req.N - ap.N) / 0.46, cf.precioUrea);
  return out;
}
function aporte84(prods) { const ap = { N: 0, P2O5: 0, K2O: 0, MgO: 0, S: 0 }; (prods || []).forEach(p => { const c = PRODUCTOS_FERT[p.nombre] || {}; Object.keys(ap).forEach(k => ap[k] += n0(p.kgHa) * n0(c[k]) / 100); }); return ap; }
function foliares84(R) { const c = cfg84(); const a = R.a; const bajo = k => { const nv = a && nivelSuelo(k, a[k]); return nv && nv.n === 'Bajo'; };
  return [{ nombre: 'Ácido bórico (foliar)', kgHa: c.boroHa, precioKg: c.precioBoroKg, por: bajo('B') ? 'boro bajo en el análisis' : 'preventivo para la flor' }, { nombre: 'Sulfato de zinc (foliar)', kgHa: c.zincHa, precioKg: c.precioZnKg, por: bajo('Zn') ? 'zinc bajo en el análisis' : 'preventivo' }]; }
function actsEtapa84(l, anio, k) { return planesAgro.filter(a => a.anio === anio && a.loteId === l.id && a.etapa84 === k); }
function planLote84(l, anio) {
  const R = reqLote84(l); const C = cicloFinca84(l.fincaId, anio); const jc = costoJornalTotal();
  const etapas = C.etapas.map(E => { const reqE = {}; NUT84.forEach(([n]) => reqE[n] = n0(R.req[n]) * E.rep[n]);
    const ov = F84().prod[l.id + '|' + anio + '|' + E.k]; const prods = (ov ? ov.map(p => Object.assign({}, p)) : productos84(reqE));
    prods.forEach(p => { p.kgLote = n0(p.kgHa) * R.ha; p.bultos = p.kgLote / 50; p.costo = p.bultos * n0(p.precio); p.gPlanta = R.plantas ? p.kgLote * 1000 / R.plantas : 0; });
    const fol = E.foliar ? foliares84(R).map(f => Object.assign(f, { kgLote: f.kgHa * R.ha, costo: f.kgHa * R.ha * f.precioKg })) : [];
    const jor = (LABOR_STD['Fertilización edáfica'].jh + (fol.length ? LABOR_STD['Fertilización foliar'].jh : 0)) * R.ha; const ins = prods.reduce((s, p) => s + p.costo, 0) + fol.reduce((s, f) => s + f.costo, 0);
    const acts = actsEtapa84(l, anio, E.k); const st = acts.length ? estadoActividad(acts[0]) : null;
    return Object.assign({}, E, { reqE, prods, fol, ap: aporte84(prods), jor, ins, mo: jor * jc, total: ins + jor * jc, acts, st, propio: !!ov }); });
  const cal = R.rec && R.rec.cal ? { tipo: R.rec.tipoCal, tHa: R.rec.cal, kg: R.rec.cal * 1000 * R.ha, mes: mesW84(etapas[0].mes - 1), anio: etapas[0].mes === 1 ? anio - 1 : anio, costo: R.rec.cal * 1000 * R.ha / 50 * cfgSuelo().precioCal } : null;
  return { l, R, C, etapas, cal, costo: etapas.reduce((s, e) => s + e.total, 0) + (cal ? cal.costo : 0), jor: etapas.reduce((s, e) => s + e.jor, 0) };
}

/* ---------- 3 · Llevar al plan agronómico (y desde ahí a las órdenes de trabajo) ---------- */
const TIPOS_FERT84 = ['Fertilización edáfica', 'Fertilización foliar', 'Encalado / enmienda de suelo'];
function aplicarEtapas84(fincaId, anio, loteIds, silencioso) {
  const ls = lotesDeFinca(fincaId).filter(l => !loteIds || loteIds.includes(l.id)); let n = 0, quit = 0, resp = 0;
  ls.forEach(l => { const P = planLote84(l, anio);
    const viejas = planesAgro.filter(a => a.loteId === l.id && !a.otId && ((a.anio === anio && TIPOS_FERT84.includes(a.tipo) && a.origen !== 'manual') || (a.anio === anio - 1 && a.etapa84 === 'cal' && a.mes === 12))); quit += viejas.length; planesAgro = planesAgro.filter(a => !viejas.includes(a));
    const conOT = new Set(planesAgro.filter(a => a.anio === anio && a.loteId === l.id && a.etapa84 && a.otId).map(a => a.etapa84 + '|' + a.tipo)); resp += conOT.size;
    const push = (o) => { if (conOT.has(o.etapa84 + '|' + o.tipo)) return; planesAgro.push(Object.assign({ id: uid('pa'), anio, loteId: l.id, origen: 'etapa84', jornalesHa: LABOR_STD[o.tipo].jh }, o)); n++; };
    if (P.cal) push({ tipo: 'Encalado / enmienda de suelo', etapa84: 'cal', anio: P.cal.anio, mes: P.cal.mes, semana: 2, nota: 'Enmienda antes de la primera fertilización: ' + P.cal.tipo + ' ' + num(P.cal.tHa) + ' t/ha según el ' + P.R.fuente.toLowerCase() + '. Neutraliza el aluminio y libera el fósforo para que el abono rinda.', insumos: [{ nombre: P.cal.tipo, cantHa: P.cal.tHa * 1000, unidad: 'kg', costoUnit: Math.round(cfgSuelo().precioCal / 50) }] });
    P.etapas.forEach(E => {
      push({ tipo: 'Fertilización edáfica', etapa84: E.k, mes: E.mes, semana: 2, nota: E.n + ' · ' + E.s + '. ' + E.fn + ' Nutrientes: ' + NUT84.map(([k, t]) => t + ' ' + num(Math.round(E.reqE[k])) + ' kg/ha').join(', ') + '. Cuándo: ' + E.cuando,
        insumos: E.prods.map(p => ({ nombre: p.nombre, cantHa: n0(p.kgHa), unidad: 'kg', costoUnit: Math.round(n0(p.precio) / 50) })) });
      if (E.fol.length) push({ tipo: 'Fertilización foliar', etapa84: E.k, mes: E.mes, semana: 3, nota: E.n + ': boro y zinc por el follaje para formar y fecundar la flor. Asperje en horas frescas, con buen cubrimiento del envés.', insumos: E.fol.map(f => ({ nombre: f.nombre, cantHa: f.kgHa, unidad: 'kg', costoUnit: f.precioKg })) });
    }); });
  if (!silencioso) { guardarEstado(); renderAgronomia(); toast(n + ' aplicaciones en el plan ' + anio + (quit ? ' · ' + quit + ' anteriores reemplazadas' : '') + (resp ? ' · ' + resp + ' con orden se respetaron' : '')); }
  return { n, quit, resp };
}
function llevarAlPlan84() { const ls = lotesDeFinca(agSt.fincaId); const an = agSt.anio; const viejas = planesAgro.filter(a => a.anio === an && ls.some(l => l.id === a.loteId) && TIPOS_FERT84.includes(a.tipo) && !a.otId && a.origen !== 'manual').length;
  const ok = () => { aplicarEtapas84(agSt.fincaId, an); };
  if (!viejas) return ok(); confirmar('Se pondrán las aplicaciones por etapa de ' + ls.length + ' lote' + (ls.length === 1 ? '' : 's') + ' en el plan ' + an + ' y se reemplazarán ' + viejas + ' fertilizaciones que aún no tienen orden de trabajo. Las que ya tienen orden y las que usted creó a mano se respetan.', ok); }
(function () { const _g = generarPlanAnual; generarPlanAnual = function () { const fert = (document.getElementById('gp-fert') || {}).checked; const ids = [...document.querySelectorAll('.gp-lote:checked')].map(e => e.value); const r = _g.apply(this, arguments);
  if (fert) { try { aplicarEtapas84(agSt.fincaId, agSt.anio, ids, true); guardarEstado(); renderAgronomia(); } catch (e) { dlog('✗ etapas 84: ' + e.message, 'err'); } } return r; }; })();
(function () { planDesdeSuelo = function (analisisId) { const a = suelos.find(x => x.id === analisisId); if (!a) return; const l = lotes.find(x => x.id === a.loteId); if (!l) return; const an = Number(hoyLocal().slice(0, 4)); const r = aplicarEtapas84(l.fincaId, an, [l.id], true); guardarEstado();
  toast(r.n + ' aplicaciones por etapa en el plan de ' + l.nombre, null, { label: 'Ver plan', fn: () => { agSt.anio = an; agSt.fincaId = l.fincaId; agSt.vista = 'fert'; agSt.lote84 = l.id; ir('agronomia'); } }); }; })();

/* ---------- 4 · Ilustración de cada etapa: una rama de café en ese momento ---------- */
function rama84(k, w) { w = w || 340; const H = Math.round(w * 0.5); const sc = w / 340; let sd = { post: 3, pre: 7, cuaj: 11, llen: 19, flor: 5 }[k] || 2; const R = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }; const f = v => (v * sc).toFixed(1);
  const fondo = { post: ['#2E2719', '#12110D'], pre: ['#2C2D1D', '#121310'], flor: ['#242A20', '#101310'], cuaj: ['#1E2C1A', '#0F140E'], llen: ['#183019', '#0D130D'] }[k] || ['#1C221A', '#101310'];
  const hoja = (x, y, ang, L, gid, seca) => { const W = L * 0.3; return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(0)})"><path d="M0,0 C${(L * 0.12).toFixed(1)},${(-W * 1.05).toFixed(1)} ${(L * 0.62).toFixed(1)},${(-W * 1.1).toFixed(1)} ${(L * 0.9).toFixed(1)},${(-W * 0.22).toFixed(1)} Q${(L * 0.96).toFixed(1)},${(-W * 0.04).toFixed(1)} ${L.toFixed(1)},0 Q${(L * 0.96).toFixed(1)},${(W * 0.04).toFixed(1)} ${(L * 0.9).toFixed(1)},${(W * 0.22).toFixed(1)} C${(L * 0.62).toFixed(1)},${(W * 1.1).toFixed(1)} ${(L * 0.12).toFixed(1)},${(W * 1.05).toFixed(1)} 0,0Z" fill="url(#${gid})"/>
    <path d="M${(L * 0.03).toFixed(1)},0 Q${(L * 0.5).toFixed(1)},${(-W * 0.08).toFixed(1)} ${(L * 0.96).toFixed(1)},0" stroke="${seca ? 'rgba(90,70,30,.7)' : 'rgba(225,245,200,.34)'}" stroke-width="${(0.9 * sc).toFixed(2)}" fill="none"/>${[0.2, 0.34, 0.48, 0.62, 0.76].map(u => `<path d="M${(L * u).toFixed(1)},0 q${(L * 0.08).toFixed(1)},${(-W * 0.5).toFixed(1)} ${(L * 0.17).toFixed(1)},${(-W * 0.72).toFixed(1)} M${(L * u).toFixed(1)},0 q${(L * 0.08).toFixed(1)},${(W * 0.5).toFixed(1)} ${(L * 0.17).toFixed(1)},${(W * 0.72).toFixed(1)}" stroke="rgba(225,245,200,.14)" stroke-width="${(0.6 * sc).toFixed(2)}" fill="none"/>`).join('')}
    <path d="M${(L * 0.12).toFixed(1)},${(-W * 0.45).toFixed(1)} C${(L * 0.32).toFixed(1)},${(-W * 0.9).toFixed(1)} ${(L * 0.58).toFixed(1)},${(-W * 0.8).toFixed(1)} ${(L * 0.78).toFixed(1)},${(-W * 0.35).toFixed(1)}" stroke="rgba(255,255,255,.16)" stroke-width="${(1.6 * sc).toFixed(2)}" fill="none" stroke-linecap="round"/></g>`; };
  const fruto = (x, y, r, col) => `<g><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 0.9).toFixed(1)}" ry="${r.toFixed(1)}" fill="${col}"/><ellipse cx="${x.toFixed(1)}" cy="${(y + r * 0.15).toFixed(1)}" rx="${(r * 0.9).toFixed(1)}" ry="${r.toFixed(1)}" fill="url(#f84sh)"/><ellipse cx="${(x - r * 0.32).toFixed(1)}" cy="${(y - r * 0.42).toFixed(1)}" rx="${(r * 0.3).toFixed(1)}" ry="${(r * 0.2).toFixed(1)}" fill="rgba(255,255,255,.45)"/>${r > 6 * sc ? `<circle cx="${x.toFixed(1)}" cy="${(y + r * 0.82).toFixed(1)}" r="${(r * 0.14).toFixed(1)}" fill="rgba(30,20,10,.6)"/>` : ''}</g>`;
  const rama = (y0, y1, esc0, fondoRama) => { const P = t => ({ x: (-14 + t * 370) * sc, y: (y0 + (y1 - y0) * t + Math.sin(t * 3.1) * 7) * sc }); const tras = [], frente = [], rac = [];
    [0.1, 0.25, 0.4, 0.55, 0.7, 0.84].forEach((t, i) => { const p = P(t); const L = (64 - i * 5) * sc * esc0 * (0.9 + R() * 0.2); const vieja = k === 'post' && i < 2; const amar = k === 'post' && i === 2;
      if (!vieja) { tras.push(hoja(p.x, p.y - 1.5 * sc, -36 - R() * 14, L, amar ? 'f84la' : 'f84l1')); frente.push(hoja(p.x, p.y + 1.5 * sc, 30 + R() * 14, L * 0.95, 'f84l2')); }
      else rac.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${f(3.4 * esc0)}" fill="#3E3122"/>${[-1, 1].map(d => `<path d="M${p.x.toFixed(1)},${(p.y + 2 * sc).toFixed(1)} l${f(d * 4 * esc0)},${f(7 * esc0)}" stroke="#5B4630" stroke-width="${(1.3 * sc).toFixed(2)}" stroke-linecap="round"/>`).join('')}`);
      if (fondoRama || i > 4 || vieja) return; const cx = p.x, cy = p.y + 2 * sc;
      if (k === 'pre') for (let b = 0; b < 12; b++) { const a = b * 30 + R() * 10; const bx = cx + Math.cos(a * Math.PI / 180) * 7.5 * sc, by = cy - Math.sin(a * Math.PI / 180) * 6.5 * sc; rac.push(`<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${f(2.4)}" ry="${f(6.4)}" transform="rotate(${(90 - a).toFixed(0)} ${bx.toFixed(1)} ${by.toFixed(1)})" fill="${R() < 0.5 ? '#E8ECC8' : '#CFDB9E'}" stroke="rgba(60,80,30,.55)" stroke-width="${(0.5 * sc).toFixed(2)}"/>`); }
      if (k === 'flor') for (let b = 0; b < 5; b++) { const fx = cx + (R() - 0.5) * 22 * sc, fy = cy + (R() - 0.1) * 12 * sc; rac.push(`<g transform="translate(${fx.toFixed(1)},${fy.toFixed(1)}) rotate(${Math.round(R() * 70)})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="${f(2.4)}" ry="${f(6.4)}" cy="${f(-5.6)}" transform="rotate(${a})" fill="#FBFAF2"/>`).join('')}<circle r="${f(1.9)}" fill="#E7D77A"/></g>`); }
      if (k === 'cuaj' || k === 'llen') { const big = k === 'llen'; const rr = (big ? 8.4 : 5.2) * sc; const n = big ? 8 : 10; for (let b = 0; b < n; b++) { const a = b * (360 / n) + R() * 14; const d = rr * (big ? 1.3 : 1.45) * (0.9 + R() * 0.2); const fx = cx + Math.cos(a * Math.PI / 180) * d * 1.05, fy = cy - Math.sin(a * Math.PI / 180) * d * 0.85 + rr * 0.25;
        const col = !big ? (R() < 0.5 ? '#A3C866' : '#8DB656') : (i === 0 ? ['#B8262C', '#C9442E', '#E0A23A'][b % 3] : i === 1 && b % 4 === 0 ? '#D9B64A' : (R() < 0.5 ? '#4E9A3A' : '#5FAA46')); rac.push(fruto(fx, fy, rr * (0.9 + R() * 0.18), col)); } rac.push(fruto(cx, cy + rr * 0.2, rr * 0.95, !big ? '#97BF5E' : i === 0 ? '#B8262C' : '#55A23F')); } });
    const tip = P(0.95); const brotes = k === 'post' ? hoja(tip.x, tip.y, -40, 30 * sc * esc0, 'f84ln') + hoja(tip.x, tip.y, 32, 26 * sc * esc0, 'f84ln') + hoja(tip.x - 9 * sc, tip.y, -78, 20 * sc * esc0, 'f84ln') : hoja(tip.x, tip.y, -32, 34 * sc * esc0, 'f84l1') + hoja(tip.x, tip.y, 26, 32 * sc * esc0, 'f84l2');
    const pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(P); let d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1); for (let q = 1; q < pts.length; q++) { const a = pts[q - 1], b = pts[q]; d += ' Q' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ' ' + ((a.x + b.x) / 2).toFixed(1) + ',' + ((a.y + b.y) / 2).toFixed(1); } d += ' L' + pts[pts.length - 1].x.toFixed(1) + ',' + pts[pts.length - 1].y.toFixed(1);
    return tras.join('') + `<path d="${d}" stroke="#4A3826" stroke-width="${f(6.5 * esc0)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#8A6C48" stroke-width="${f(2 * esc0)}" fill="none" stroke-linecap="round" transform="translate(0,${f(-1.6 * esc0)})" opacity=".8"/>` + frente.join('') + rac.join('') + brotes; };
  const atras = rama(48, 18, 0.72, true); const principal = rama(128, 66, 1, false);
  return `<svg viewBox="0 0 ${w} ${H}" class="f84-svg" role="img" aria-label="Rama de café en ${esc(((ETAPAS84.find(e => e.k === k) || {}).n || k).toLowerCase())}" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="f84g${k}" cx=".55" cy=".4" r=".85"><stop offset="0" stop-color="${fondo[0]}"/><stop offset="1" stop-color="${fondo[1]}"/></radialGradient>
    <linearGradient id="f84l1" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#4C8C44"/><stop offset="1" stop-color="#215427"/></linearGradient><linearGradient id="f84l2" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#3F7E3A"/><stop offset="1" stop-color="#1B4720"/></linearGradient>
    <linearGradient id="f84la" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#D2BE58"/><stop offset="1" stop-color="#8E8A34"/></linearGradient><linearGradient id="f84ln" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#B4DC7E"/><stop offset="1" stop-color="#7FB453"/></linearGradient>
    <radialGradient id="f84sh" cx=".5" cy=".8" r=".7"><stop offset="0" stop-color="rgba(0,0,0,.28)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient><filter id="f84bl"><feGaussianBlur stdDeviation="${(1.6 * sc).toFixed(1)}"/></filter></defs>
    <rect width="${w}" height="${H}" fill="url(#f84g${k})"/><g opacity=".38" filter="url(#f84bl)">${atras}</g>${principal}</svg>`; }

/* ---------- 5 · Vista: Plan agronómico › Plan de fertilización ---------- */
function agFert84() {
  const host = document.getElementById('ag-cuerpo'); if (!host) return; const ls = lotesDeFinca(agSt.fincaId).filter(activo);
  if (!ls.length) { host.innerHTML = '<div class="card"><div class="empty">Esta finca no tiene lotes. Cree un lote para armar su plan de fertilización.</div></div>'; return; }
  if (!ls.some(l => l.id === agSt.lote84)) agSt.lote84 = ls[0].id; const l = ls.find(x => x.id === agSt.lote84); const an = agSt.anio; const P = planLote84(l, an); const R = P.R; const C = P.C;
  const hoyM = an === Number(hoyLocal().slice(0, 4)) ? Number(hoyLocal().slice(5, 7)) : 0; const enPlan = P.etapas.filter(e => e.acts.length).length;
  const E80 = typeof existencias80 === 'function' ? existencias80() : null; const nor = normalesFinca(l.fincaId);
  // necesidades del año en bodega
  const nec = {}; P.etapas.forEach(e => { e.prods.forEach(p => { nec[p.nombre] = (nec[p.nombre] || 0) + p.kgLote; }); e.fol.forEach(f => { nec[f.nombre] = (nec[f.nombre] || 0) + f.kgLote; }); }); if (P.cal) nec[P.cal.tipo] = (nec[P.cal.tipo] || 0) + P.cal.kg;
  const bod = Object.entries(nec).map(([nom, kg]) => { const it = E80 && typeof itemDe80 === 'function' ? itemDe80(nom) : null; const hay = it && E80[it.id] ? E80[it.id].q : null; return { nom, kg, it, hay }; });
  const stTxt = e => e.st ? `<span class="pill ${e.st.c}">${esc(e.st.e)}</span>` : '<span class="pill">Sin llevar al plan</span>';
  const tarjeta = (e, i) => { const foto = F84().fotos[e.k]; const maxRep = 0.5;
    const stock = e.prods.concat(e.fol).map(p => { const b = bod.find(x => x.nom === p.nombre); return b && b.hay != null ? (b.hay >= p.kgLote - 0.01 ? null : p.nombre) : null; }).filter(Boolean);
    return `<article class="f84-et" style="--ec:${e.col}">
      <div class="f84-fig">${foto ? `<img data-i32="${esc(foto)}" alt="Foto de la etapa" hidden>` : ''}${rama84(e.k === 'pre' || (e.unida) ? 'pre' : e.k, 340)}
        <span class="f84-n">${i + 1}</span><span class="f84-m">${MESES_L[e.mes - 1]}${e.auto ? '' : ' · ajustado'}</span>
        <button class="f84-cam" onclick="fotoEtapa84('${e.k}')" title="Poner una foto suya de esta etapa" aria-label="Foto de la etapa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button></div>
      <div class="f84-b"><header><h4>${esc(e.n)}</h4><span class="f84-s">${esc(e.s)}</span>${stTxt(e)}</header>
        <p class="f84-fn">${esc(e.fn)}</p>
        <div class="f84-lbl">Qué necesita la planta</div><p class="f84-nut">${esc(e.nut)}</p>
        <div class="f84-bars">${NUT84.map(([k, t]) => `<div><span>${t}</span><i><b style="width:${Math.min(100, e.rep[k] / maxRep * 100)}%"></b></i><em>${num(Math.round(e.reqE[k]))} <small>kg/ha · ${Math.round(e.rep[k] * 100)} %</small></em></div>`).join('')}</div>
        <div class="f84-lbl">Qué aplicar ${e.propio ? '<span class="pill">mezcla propia</span>' : ''}</div>
        <div class="f84-pr">${e.prods.map(p => `<div><b>${esc(p.nombre)}</b><span>${num(Math.round(p.gPlanta))} <small>g/planta</small></span><span>${num(Math.round(n0(p.kgHa)))} <small>kg/ha</small></span><span>${num(redondear(p.bultos, 1))} <small>bultos</small></span></div>`).join('') || '<p class="hint">Sin productos.</p>'}
          ${e.fol.map(f => `<div class="fol"><b>${esc(f.nombre)}</b><span>${num(f.kgHa)} <small>kg/ha</small></span><span>${num(redondear(f.kgHa / 2, 2))} <small>kg/100 L</small></span><span><small>${esc(f.por)}</small></span></div>`).join('')}</div>
        <div class="f84-cob">${NUT84.slice(0, 4).map(([k, t]) => { const c = e.reqE[k] ? e.ap[k] / e.reqE[k] : 1; return `<span class="${c < 0.85 ? 'bajo' : c > 1.6 ? 'alto' : ''}" title="Lo que aportan los productos frente a lo que pide la etapa">${t} ${Math.round(c * 100)} %</span>`; }).join('')}</div>
        <div class="f84-lbl">Cuándo y cómo</div><p class="f84-cu">${esc(e.cuando)}</p><ul class="f84-tips">${e.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <footer><div><b>${fmtCorto(e.total)}</b><small>${num(redondear(e.jor, 1))} jornales · insumos ${fmtCorto(e.ins)}</small></div>
          ${stock.length ? `<span class="f84-bod falta" title="${esc(stock.join(', '))}">Falta en bodega</span>` : bod.some(b => b.hay != null) ? '<span class="f84-bod ok">Hay en bodega</span>' : ''}
          <span class="sp"></span><button class="btn ghost small" onclick="ajustarEtapa84('${l.id}','${e.k}')">Ajustar</button>${e.acts.length && !e.acts[0].otId && e.st && e.st.e !== 'Ejecutada' ? `<button class="btn ghost small" onclick="generarOTDesdePlan('${e.acts[0].id}')">Generar orden</button>` : e.acts[0] && e.acts[0].otId ? `<button class="btn ghost small" onclick="ir('planeacion');verOT('${e.acts[0].otId}')">Ver orden</button>` : ''}</footer></div></article>`; };
  // línea del año
  const enCos = m => (C.cos.principal || []).includes(m); const enMit = m => (C.cos.mitaca || []).includes(m); const maxLl = nor ? Math.max(...nor.vals, 1) : 1;
  const linea = `<div class="f84-tl">${MESES.map((m, i) => { const M = i + 1; const es = P.etapas.map((e, j) => e.mes === M ? j : -1).filter(j => j >= 0); const cal = P.cal && P.cal.mes === M && P.cal.anio === an;
    return `<div class="f84-tm ${M === hoyM ? 'hoy' : ''}"><div class="f84-ll">${nor ? `<i style="height:${Math.round(nor.vals[i] / maxLl * 100)}%" title="${num(Math.round(nor.vals[i]))} mm"></i>` : ''}</div>
      <div class="f84-cy ${enCos(M) ? 'cos' : enMit(M) ? 'mit' : ''}">${M === C.mFlor ? '<span class="fl" title="Floración principal">✿</span>' : ''}</div>
      <div class="f84-pins">${cal ? '<span class="cal" title="Encalado">C</span>' : ''}${es.map(j => `<span style="--ec:${P.etapas[j].col}" title="${esc(P.etapas[j].n)}">${j + 1}</span>`).join('')}</div><b>${m}</b></div>`; }).join('')}</div>
    <div class="f84-ley"><span><i class="cos"></i>Cosecha principal</span><span><i class="mit"></i>Mitaca</span><span><b>✿</b> Floración principal</span>${nor ? '<span><i class="ll"></i>Lluvia normal del mes</span>' : ''}<span class="r">${esc(C.fuente)}</span></div>`;
  const totN = NUT84.map(([k, t]) => ({ k, t, v: n0(R.req[k]) }));
  host.innerHTML = `<div class="f84">
    ${ls.length > 1 ? `<div class="chip-row f84-lotes"><div class="capas seg">${ls.map(x => `<button class="${x.id === l.id ? 'on' : ''}" onclick="agSt.lote84='${x.id}';renderAgronomia()">${esc(x.nombre)}</button>`).join('')}</div></div>` : ''}
    <section class="card f84-hero"><div class="f84-h1"><div class="f84-ey">Plan de fertilización ${an}</div><h3>${esc(l.nombre)} <small>${num(redondear(R.ha, 2))} ha · ${num(R.plantas)} plantas</small></h3>
        <p>${P.etapas.length} aplicaciones, cada una en su momento del cultivo y con los nutrientes que la planta pide en ese momento. ${esc(R.fuente)}.</p>
        <div class="f84-req">${totN.map(x => `<div><b>${num(Math.round(x.v))}</b><span>${x.t} kg/ha/año</span></div>`).join('')}</div></div>
      <div class="f84-h2"><div class="kv"><span>Costo del plan</span><b>${fmt(P.costo)}</b></div><div class="kv"><span>Por planta al año</span><b>${num(Math.round(P.etapas.reduce((s, e) => s + e.prods.reduce((a, p) => a + p.gPlanta, 0), 0)))} g de abono</b></div><div class="kv"><span>Jornales</span><b>${num(redondear(P.jor, 1))}</b></div><div class="kv"><span>En el plan agronómico</span><b>${enPlan} de ${P.etapas.length} etapas</b></div>
        <div class="mp-btns"><button class="btn primary small" onclick="llevarAlPlan84()">${enPlan ? 'Actualizar el plan agronómico' : 'Llevar al plan agronómico'}</button><button class="btn ghost small" onclick="repFert84('${l.id}',${an})">PDF</button><button class="btn ghost small" onclick="abrirAnalisisSuelo('${l.id}')">${R.a ? 'Nuevo análisis' : 'Registrar análisis'}</button></div></div></section>
    <section class="card"><div class="title">El año del cafetal <span class="sub">las aplicaciones siguen a la floración y a la cosecha; toque Ajustar en una etapa para moverla</span></div>${linea}</section>
    ${P.cal ? `<div class="f84-calc"><b>Antes de empezar · ${esc(P.cal.tipo)} ${num(P.cal.tHa)} t/ha en ${MESES_L[P.cal.mes - 1].toLowerCase()}${P.cal.anio !== an ? ' de ' + P.cal.anio : ''}</b><span>${num(Math.round(P.cal.kg))} kg en el lote (${num(Math.ceil(P.cal.kg / 50))} bultos, ${fmtCorto(P.cal.costo)}). Corrige la acidez y el aluminio; sin ella buena parte del abono se pierde.</span></div>` : ''}
    <div class="f84-ets">${P.etapas.map(tarjeta).join('')}</div>
    <div class="grid g2">
      <section class="card"><div class="title">Cómo se reparte el año <span class="sub">kg por hectárea de cada nutriente en cada etapa</span></div><div class="tscroll"><table class="dtable f84-mx"><thead><tr><th>Nutriente</th>${P.etapas.map((e, i) => `<th class="num"><span class="f84-dot" style="--ec:${e.col}">${i + 1}</span> ${MESES[e.mes - 1]}</th>`).join('')}<th class="num">Año</th></tr></thead>
        <tbody>${NUT84.map(([k, t, nom]) => `<tr><td>${nom} <small>${t}</small></td>${P.etapas.map(e => `<td class="num"><span class="f84-cel" style="--w:${Math.round(e.rep[k] * 200)}%">${num(Math.round(e.reqE[k]))}</span></td>`).join('')}<td class="num"><b>${num(Math.round(n0(R.req[k])))}</b></td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="title">Lo que hay que tener en bodega <span class="sub">para todo el año en este lote</span></div><div class="tscroll"><table class="dtable"><thead><tr><th>Producto</th><th class="num">Necesita</th><th class="num">En bodega</th><th>Estado</th></tr></thead><tbody>
        ${bod.map(b => `<tr><td>${esc(b.nom)}</td><td class="num">${num(Math.round(b.kg))} kg${b.kg >= 25 ? ` <small>· ${num(redondear(b.kg / 50, 1))} bultos</small>` : ''}</td><td class="num">${b.hay == null ? '—' : num(Math.round(b.hay)) + ' kg'}</td><td>${b.hay == null ? '<span class="pill">Sin registrar</span>' : b.hay >= b.kg ? '<span class="pill cerrada">Completo</span>' : `<span class="pill cancelada">Faltan ${b.kg - b.hay >= 25 ? num(Math.ceil((b.kg - b.hay) / 50)) + ' bultos' : num(Math.ceil(b.kg - b.hay)) + ' kg'}</span>`}</td></tr>`).join('')}</tbody></table></div>
        <div class="mp-btns"><button class="btn ghost small" onclick="ir('inventario')">Ir a bodega</button></div></section></div>
    <p class="hint">Cálculo orientativo con las dosis y precios de referencia que puede ajustar en Suelo y clima. Confírmelo con su asistente técnico o el extensionista del Comité de Cafeteros antes de comprar.</p></div>`;
  try { hidratar32(host); host.querySelectorAll('.f84-fig img[data-i32]').forEach(im => im.addEventListener('load', () => im.parentElement.classList.add('con-foto'))); } catch (e) {}
}
async function fotoEtapa84(k) { const id = await nuevaFoto32('fe', false, 1000, 0.7); if (!id) return; const F = F84(); if (F.fotos[k]) try { borrarImg32(F.fotos[k]); } catch (e) {} F.fotos[k] = id; guardarEstado(); renderAgronomia(); toast('Foto de la etapa guardada'); }

/* ---------- 6 · Ajustar una etapa: mes y mezcla ---------- */
let _aj84 = null;
function ajustarEtapa84(loteId, k) { const l = lotes.find(x => x.id === loteId); if (!l) return; const an = agSt.anio; const P = planLote84(l, an); const e = P.etapas.find(x => x.k === k); if (!e) return;
  _aj84 = { loteId, k, prods: e.prods.map(p => ({ nombre: p.nombre, kgHa: n0(p.kgHa), precio: n0(p.precio) })), reqE: e.reqE };
  openModal(`<h3>${esc(e.n)} · ${esc(l.nombre)}</h3><p class="hint">Mueva la fecha si su floración o su cosecha van distintas, o cambie la mezcla por la que usted compra. El cálculo muestra si cubre lo que pide la etapa.</p>
    <div class="fgrid"><label class="f">Mes de la aplicación<select id="aj84-m">${MESES_L.map((m, i) => `<option value="${i + 1}" ${i + 1 === e.mes ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label class="f">Requerimiento de la etapa<input disabled value="${NUT84.slice(0, 4).map(([x, t]) => t + ' ' + Math.round(e.reqE[x])).join(' · ')}"></label></div>
    <div class="sec-label">Productos por hectárea <small>(precio por bulto de 50 kg)</small></div><datalist id="aj84-dl">${Object.keys(PRODUCTOS_FERT).map(p => `<option>${esc(p)}</option>`).join('')}</datalist><div id="aj84-p"></div>
    <button class="btn ghost small" onclick="_aj84.prods.push({nombre:'',kgHa:0,precio:0});pintarAj84()">+ Producto</button><div id="aj84-c" class="f84-cob" style="margin-top:12px"></div>
    <div class="modal-actions"><button class="btn danger-ghost" onclick="restablecerEtapa84()">Volver al cálculo</button><span style="flex:1"></span><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardarEtapa84()">Guardar</button></div>`, true); pintarAj84(); }
function pintarAj84() { const h = document.getElementById('aj84-p'); if (!h) return; h.innerHTML = _aj84.prods.map((p, i) => `<div class="ef-pt" style="grid-template-columns:minmax(0,1fr) 90px 120px 30px"><input list="aj84-dl" value="${esc(p.nombre)}" placeholder="Producto" oninput="_aj84.prods[${i}].nombre=this.value;cobAj84()"><input type="number" step="5" value="${p.kgHa}" title="kg por hectárea" oninput="_aj84.prods[${i}].kgHa=Number(this.value);cobAj84()"><input type="number" value="${p.precio}" title="Precio del bulto" oninput="_aj84.prods[${i}].precio=Number(this.value)"><button class="btn danger-ghost" onclick="_aj84.prods.splice(${i},1);pintarAj84()">✕</button></div>`).join(''); cobAj84(); }
function cobAj84() { const c = document.getElementById('aj84-c'); if (!c) return; const ap = aporte84(_aj84.prods); const sin = _aj84.prods.filter(p => p.nombre && !PRODUCTOS_FERT[p.nombre]).map(p => p.nombre);
  c.innerHTML = NUT84.slice(0, 4).map(([k, t]) => { const v = _aj84.reqE[k] ? ap[k] / _aj84.reqE[k] : 1; return `<span class="${v < 0.85 ? 'bajo' : v > 1.6 ? 'alto' : ''}">${t} ${Math.round(v * 100)} %</span>`; }).join('') + (sin.length ? `<small class="hint">Sin composición conocida: ${esc(sin.join(', '))}. Escríbala como N-P-K (ej. 25-4-24) para calcular su aporte.</small>` : ''); }
function guardarEtapa84() { const an = agSt.anio; const l = lotes.find(x => x.id === _aj84.loteId); const F = F84(); const m = Number(document.getElementById('aj84-m').value);
  _aj84.prods.forEach(p => { const mt = String(p.nombre).match(/^\s*(\d+)-(\d+)-(\d+)(?:-(\d+))?\s*$/); if (mt && !PRODUCTOS_FERT[p.nombre.trim()]) PRODUCTOS_FERT[p.nombre.trim()] = { N: +mt[1], P2O5: +mt[2], K2O: +mt[3], MgO: +(mt[4] || 0) }; });
  const C = cicloFinca84(l.fincaId, an); const base = C.etapas.find(x => x.k === _aj84.k); const kM = l.fincaId + '|' + an + '|' + _aj84.k; if (base && base.auto && base.mes === m) delete F.meses[kM]; else F.meses[kM] = m;
  F.prod[l.id + '|' + an + '|' + _aj84.k] = _aj84.prods.filter(p => String(p.nombre).trim() && n0(p.kgHa) > 0).map(p => ({ nombre: p.nombre.trim(), kgHa: n0(p.kgHa), precio: n0(p.precio) }));
  sincronizar84(l, an, _aj84.k); closeModal(); guardarEstado(); renderAgronomia(); toast('Etapa ajustada'); }
function restablecerEtapa84() { const an = agSt.anio; const l = lotes.find(x => x.id === _aj84.loteId); const F = F84(); delete F.meses[l.fincaId + '|' + an + '|' + _aj84.k]; delete F.prod[l.id + '|' + an + '|' + _aj84.k]; sincronizar84(l, an, _aj84.k); closeModal(); guardarEstado(); renderAgronomia(); toast('Etapa con el cálculo original'); }
function sincronizar84(l, an, k) { // las actividades del plan sin orden siguen a la etapa
  const P = planLote84(l, an); const e = P.etapas.find(x => x.k === k); if (!e) return; lotesDeFinca(l.fincaId).forEach(x => planesAgro.filter(a => a.anio === an && a.loteId === x.id && a.etapa84 === k && !a.otId).forEach(a => { a.mes = e.mes; }));
  planesAgro.filter(a => a.anio === an && a.loteId === l.id && a.etapa84 === k && !a.otId && a.tipo === 'Fertilización edáfica').forEach(a => { a.insumos = e.prods.map(p => ({ nombre: p.nombre, cantHa: n0(p.kgHa), unidad: 'kg', costoUnit: Math.round(n0(p.precio) / 50) })); }); }

/* ---------- 7 · PDF del plan ---------- */
function repFert84(loteId, an) { const l = lotes.find(x => x.id === loteId); if (!l) return; const P = planLote84(l, an);
  const R = new InformePDF({ titulo: 'Plan de fertilización ' + an, subtitulo: l.nombre + ' · aplicaciones por etapa del cultivo', codigo: 'FER', periodo: 'Año ' + an, fincaId: l.fincaId }); R.portada();
  R.kv([['Lote', l.nombre, true], ['Área', num(redondear(P.R.ha, 2)) + ' ha'], ['Plantas', num(P.R.plantas)], ['Base del cálculo', P.R.fuente], ['Fechas', P.C.fuente], ['Costo del plan', pdfPesos(P.costo)]], 2);
  R.seccion(1, 'Requerimiento del año', 'Nutrientes que el lote necesita al año y cómo se reparten en las etapas del cultivo.');
  R.kpis(NUT84.map(([k, t]) => ({ t: t + ' kg/ha/año', v: num(Math.round(n0(P.R.req[k]))) })), 5);
  R.tabla({ cols: [{ t: 'Nutriente', w: 1.4 }].concat(P.etapas.map(e => ({ t: e.n + ' (' + MESES[e.mes - 1] + ')', a: 'right' }))).concat([{ t: 'Año', a: 'right', w: 0.7 }]), filas: NUT84.map(([k, t, n]) => [n + ' (' + t + ')'].concat(P.etapas.map(e => num(Math.round(e.reqE[k])))).concat([{ t: num(Math.round(n0(P.R.req[k]))), b: true }])), primeraFuerte: true });
  if (P.cal) R.nota(P.cal.tipo + ': ' + num(P.cal.tHa) + ' t/ha en ' + MESES_L[P.cal.mes - 1].toLowerCase() + (P.cal.anio !== an ? ' de ' + P.cal.anio : '') + ' (' + num(Math.round(P.cal.kg)) + ' kg, ' + num(Math.ceil(P.cal.kg / 50)) + ' bultos), un mes antes de la primera fertilización.', 'alerta', 'Enmienda');
  P.etapas.forEach((e, i) => { R.seccion(i + 2, e.n + ' · ' + MESES_L[e.mes - 1], e.s + '. ' + e.cuando);
    R.nota(e.fn, 'info', 'Para qué sirve'); R.nota(e.nut, 'info', 'Qué necesita la planta');
    R.tabla({ cols: [{ t: 'Producto', w: 1.8 }, { t: 'kg/ha', a: 'right' }, { t: 'g por planta', a: 'right' }, { t: 'kg en el lote', a: 'right' }, { t: 'Bultos', a: 'right', w: 0.8 }, { t: 'Costo', a: 'right' }],
      filas: e.prods.map(p => [p.nombre, num(Math.round(p.kgHa)), num(Math.round(p.gPlanta)), num(Math.round(p.kgLote)), num(redondear(p.bultos, 1)), pdfPesos(p.costo)]).concat(e.fol.map(f => [f.nombre + ' — foliar', num(f.kgHa), '—', num(redondear(f.kgLote, 1)), '—', pdfPesos(f.costo)])), total: ['Costo de la etapa (con ' + num(redondear(e.jor, 1)) + ' jornales)', '', '', '', '', pdfPesos(e.total)], primeraFuerte: true });
    R.nota(e.tips.join(' '), 'info', 'Cómo aplicar'); });
  R.nota('Cálculo orientativo con dosis y precios de referencia. Confírmelo con su asistente técnico o el extensionista del Comité de Cafeteros antes de comprar.', 'alerta');
  R.guardar(nombreArchivo('plan-fertilizacion-' + l.nombre + '-' + an)); }

/* Acceso desde Suelo y clima */
(function () { const _r = renderSuelo; renderSuelo = function () { const r = _r.apply(this, arguments); try { document.querySelectorAll('#view-suelo .card').forEach(c => { const t = c.querySelector('.title'); if (t && /Recomendación orientativa/.test(t.textContent) && !c.querySelector('.f84-ir')) c.insertAdjacentHTML('beforeend', `<div class="mp-btns f84-ir"><button class="btn primary small" onclick="agSt.vista='fert';agSt.fincaId=scSt.fincaId||agSt.fincaId;ir('agronomia')">Ver el plan por etapas del cultivo</button></div>`); }); } catch (e) {} return r; }; })();
