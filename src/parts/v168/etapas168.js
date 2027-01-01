/* ================= v168 · Cada insumo con su etapa del cultivo, y cada lote con la etapa en que está =================
   Omar (1 ene): «cada referencia viene para una etapa fenológica… semillero, siembra, crecimiento, prefloración, llenado,
   poscosecha… tenerlo en cuenta en el plan de fertilización, edáfica y foliar, según la necesidad de la planta y la etapa».
   Fuentes de las guías de cada etapa: Sadeghian, «Nutrición de cafetales», Manual del cafetero colombiano, tomo 2, Cenicafé
   (2013), y la guía de nutrición de cafetales de Cenicafé. Las dosis que se muestran son las de esas guías, sin inventar
   ninguna. La etapa de cada referencia sale del uso indicado para el producto cuando lo tiene, y si no, de su composición (por
   ejemplo, fósforo alto para la siembra y el levante). La etapa del lote sale, en este orden, de lo que usted marque, de la
   edad desde la siembra o el zoqueo, del seguimiento fenológico (BBCH), de la floración principal registrada, de las pesadas
   de cosecha y, por último, del calendario de la finca. */
const ETAPAS168 = [
  { k: 'alm', n: 'Germinador y almácigo', c: 'Almácigo', col: '#7FA37A',
    que: 'El sustrato hace casi todo: pulpa descompuesta mezclada con el suelo, 1 parte de pulpa por 2 o 3 de suelo, cubre el potasio por un año o más. Si en el almácigo se aplica fósforo alto (4 g de P₂O₅ por planta), después de la siembra se puede omitir el fósforo los primeros 4 a 6 meses.',
    nut: 'Materia orgánica y fósforo.' },
  { k: 'sie', n: 'Siembra', c: 'Siembra', col: '#5FA58C',
    que: 'La primera abonada va 1 a 2 meses después de sembrar: 20 g por planta de urea y DAP en relación 3:2, según el plan general de Cenicafé sin análisis de suelo. La cal va en el hoyo solo si el análisis la pide, y la roca fosfórica no se recomienda.',
    nut: 'Nitrógeno y fósforo para arrancar la raíz.' },
  { k: 'lev', n: 'Levante', c: 'Levante', col: '#3F9A8C',
    que: 'Se abona cada 3 a 4 meses hasta los 18 meses: a los 6 meses 20 g de urea; a los 10 meses 40 g de urea, DAP y cloruro de potasio (3 : 1,5 : 1) y 2 g de MgO aparte; a los 14 meses 30 g de urea; a los 18 meses 60 g de urea, DAP y cloruro de potasio (3 : 1 : 1,5) y 3 g de MgO aparte. En zoca se empieza 3 meses después del corte.',
    nut: 'Nitrógeno sobre todo; fósforo, potasio y magnesio al crecer.' },
  { k: 'pre', n: 'Prefloración', c: 'Prefloración', col: '#D9B45A',
    que: 'Abonar antes de la floración principal prepara el cuajado: Cenicafé encontró que la fertilización de los 3 meses siguientes a la flor pesa más en el cuajado que la de 2 o 3 meses antes de cosecha. Abonar en plena floración no la daña si no se exceden las dosis.',
    nut: 'Nitrógeno y potasio como base; boro y zinc solo si el análisis o la hoja muestran deficiencia.' },
  { k: 'flo', n: 'Floración y cuajado', c: 'Floración', col: '#E0A24E',
    que: 'En los primeros 60 días después de la flor el fruto acumula apenas el 13 % de sus nutrientes, pero la abonada de estos meses define cuántos frutos cuajan.',
    nut: 'Nitrógeno y potasio en partes parecidas.' },
  { k: 'lle', n: 'Llenado del grano', c: 'Llenado', col: '#B8782E',
    que: 'Entre los 60 y los 180 días después de la flor el fruto acumula el 62 % de su nitrógeno, fósforo y potasio. El potasio es el nutriente que más responde después del nitrógeno; por cada 1.000 kg de café almendra la cosecha se lleva unos 31 kg de N y 37 kg de K.',
    nut: 'Potasio alto y nitrógeno; magnesio y azufre de mantenimiento.' },
  { k: 'cos', n: 'Maduración y cosecha', c: 'Cosecha', col: '#B0523E',
    que: 'En los últimos 2 meses antes de la cosecha el fruto acumula el 25 % restante. Abonar en este tramo rinde menos que hacerlo entre 2 y 6 meses después de la floración; lo usual es esperar a la poscosecha.',
    nut: 'Por lo general no se abona: se prepara la poscosecha.' },
  { k: 'pos', n: 'Poscosecha', c: 'Poscosecha', col: '#8C7A5B',
    que: 'Después de la cosecha la planta repone lo que se llevó el grano y forma las ramas de la próxima cosecha. Si el lote necesita cal o yeso, van separados del fertilizante.',
    nut: 'Nitrógeno para ramas y hojas nuevas; fósforo y magnesio.' }
];
const FUENTE168 = 'Cenicafé: Sadeghian, «Nutrición de cafetales», Manual del cafetero colombiano (2013), y guía de nutrición de cafetales.';
const PROD168 = 'En producción Cenicafé sugiere dos abonadas al año (tres con mucha lluvia): con lluvias bimodales, una al inicio de cada temporada de lluvias; con unimodales, una al inicio de las lluvias y otra dos meses antes de que terminen. Boro y zinc solo si hay deficiencia, unos 2 a 3 kg por hectárea al año.';
const FOLIAR168 = 'Cenicafé comprobó que la hoja absorbe N, P, K, Mg, B y Fe, pero no encontró aumento de cosecha cuando el foliar complementa o reemplaza el abono al suelo: úselo como complemento, sobre todo para menores con deficiencia.';
const et168 = k => ETAPAS168.find(e => e.k === k) || null;
const MAP84_168 = { post: 'pos', pre: 'pre', cuaj: 'flo', llen: 'lle' };

/* ---------- 1 · Etapa de cada referencia del banco: uso indicado y composición ---------- */
function gradoNum168(g) { g = String(g || ''); const nm = s => parseFloat(String(s).replace(',', '.')); const r = { N: 0, P: 0, K: 0, Mg: 0, Ca: 0, S: 0, B: 0, Zn: 0 };
  const m = g.match(/^(\d+(?:,\d+)?)-(\d+(?:,\d+)?)-(\d+(?:,\d+)?)/); if (m) { r.N = nm(m[1]); r.P = nm(m[2]); r.K = nm(m[3]); }
  const un = (re) => { const x = g.match(re); return x ? nm(x[1]) : 0; };
  r.Mg = un(/(\d+(?:,\d+)?) ?MgO/) || (/(^|\W)Mg(\W|$)/.test(g) ? 1 : 0); r.Ca = un(/(\d+(?:,\d+)?) ?CaO/) || (/Calcio/.test(g) ? 1 : 0); r.S = un(/(\d+(?:,\d+)?) ?S\b/);
  r.B = un(/(\d+(?:,\d+)?) ?B\b/) || (/(^|[ ·])B [0-9]/.test(g) ? 1 : 0); r.Zn = un(/(\d+(?:,\d+)?) ?Zn/) || (/Zn [0-9]/.test(g) ? 1 : 0);
  if (!m) { const gl = (re) => { const x = g.match(re); return x ? nm(x[1]) / 10 : 0; }; r.N = r.N || gl(/N (\d+(?:,\d+)?)/); r.P = r.P || gl(/P₂O₅ (\d+(?:,\d+)?)/); r.K = r.K || gl(/K₂O (\d+(?:,\d+)?)/); }
  return r; }
function etapasRef168(p) { if (!p) return { et: [], f: '', por: '' }; if (p._et168) return p._et168; const u = normalizar(p.uso || ''); const G = gradoNum168(p.g); const out = new Set(); let f = 'composición', por = '', nota = '';
  const add = (...k) => k.forEach(x => out.add(x));
  /* el uso indicado para el producto */
  const fab = new Set(); if (/prefloraci/.test(u)) fab.add('pre'); if (/llenado|precosecha/.test(u)) fab.add('lle'); if (/levante/.test(u)) fab.add('lev'); if (/siembra/.test(u)) fab.add('sie'); if (/almacigo|semillero/.test(u)) fab.add('alm');
  if (!fab.size && /produccion|cada fertilizacion|1 bulto por cada/.test(u)) ['pos', 'pre', 'flo', 'lle'].forEach(x => fab.add(x));
  if (['fungicidas', 'insecticidas', 'herbicidas'].includes(p.m)) { p._et168 = { et: [], f: '', por: 'Su momento lo define la plaga, la enfermedad o la arvense, no la etapa de nutrición.' }; return p._et168; }
  if (p.m === 'enmiendas') { add('sie', 'lev', 'pos'); por = 'Corrige la acidez antes de abonar: va separada del fertilizante.'; if (/roca/.test(normalizar(p.n))) nota = 'Cenicafé no la recomienda: no corrige la acidez ni aporta fósforo útil a corto o mediano plazo.'; }
  else if (p.m === 'organicos') { add('alm', 'sie', 'lev', 'pos'); por = 'Materia orgánica: sustrato del almácigo y abono de fondo.'; }
  else { const { N, P, K } = G;
    if (P >= 20) { add('sie', 'lev'); if (P >= 40 || (N <= 18 && K <= 12)) add('alm'); por = 'Fósforo alto: raíz de la siembra y el levante.'; if (P >= 40) add('pos'); }
    else if (N >= 20 && P < 8 && K < 8) { add('lev', 'pos', 'pre', 'flo'); por = 'Nitrógeno: ramas y hojas nuevas.'; }
    else if (N >= 10 && K >= 10) { if (K > N * 1.15) { add('flo', 'lle'); por = 'Potasio alto: llenado y peso del grano.'; } else { add('pos', 'pre', 'flo', 'lle'); por = 'Nitrógeno y potasio parejos: café en producción.'; } }
    else if (K >= 20 && N < 10) { add('lev', 'flo', 'lle'); por = 'Potasio: llenado del grano; en levante, a los 10 y 18 meses.'; }
    else if (G.Ca >= 10 || (G.Ca && G.B)) { add('pre', 'flo'); por = 'Calcio y boro: flor y cuajado.'; }
    else if (G.Mg >= 10 || (G.Mg && G.S && !N && !P && !K)) { add('lev', 'pos', 'lle'); por = 'Magnesio y azufre de mantenimiento.'; }
    else if ((G.B || G.Zn) && N < 10 && !P && !K) { add('pre', 'flo'); por = 'Menores para la flor.'; nota = 'Cenicafé los incluye solo si hay deficiencia.'; }
    else if (N >= 10 && P >= 10 && K >= 10) { add('pos', 'pre', 'flo', 'lle'); por = 'Compuesto completo.'; }
    else if (N >= 10) { add('lev', 'pos'); por = 'Nitrógeno.'; }
  }
  if (fab.size) { fab.forEach(x => out.add(x)); f = ['yara', 'nutrimon', 'colinagro'].includes(p.m) ? 'ficha' : 'guía'; }
  const et = ETAPAS168.map(e => e.k).filter(k => out.has(k)); p._et168 = { et, fab: [...fab], f, por, nota, foliar: /Foliar/.test(p.c || '') }; return p._et168; }
function etTxt168(et) { return (et || []).map(k => (et168(k) || {}).c).filter(Boolean).join(' · '); }

/* ---------- 2 · Etapa de cada lote ---------- */
function ovEt168() { try { climaConfig.etapa168 = climaConfig.etapa168 || {}; return climaConfig.etapa168; } catch (e) { return {}; } }
function diasEntre168(a, b) { try { return Math.round((parseFecha(String(b).slice(0, 10)) - parseFecha(String(a).slice(0, 10))) / 864e5); } catch (e) { return null; } }
function zocaLote168(l) { const f = l.zocaFecha || l.fechaZoca || l.fechaSoqueo || null; if (f) return f; try { const z = labores.filter(x => x.loteId === l.id && /soque|zoque|zoca/.test(normalizar((x.procedimiento || '') + ' ' + (x.tipo || '')))).map(x => x.fecha).sort().pop(); return z || null; } catch (e) { return null; } }
function etapaLote168(l, fecha) { if (!l) return null; fecha = fecha || (typeof PL !== 'undefined' && PL && PL.fecha) || hoyLocal(); const R = (k, fuente, detalle, conf, extra) => Object.assign({ k, E: et168(k), fuente, detalle, conf }, extra || {});
  const ov = ovEt168()[l.id]; if (ov && ov.k && et168(ov.k)) { const d = diasEntre168(ov.f, fecha); if (d != null && d >= 0 && d <= 90) return R(ov.k, 'usted', 'Lo marcó el ' + fechaCorta(ov.f), 'alta', { manual: true }); }
  /* edad desde la siembra o desde el zoqueo */
  const sF = l.fechaSiembra; if (sF) { const m = diasEntre168(sF, fecha) / 30.44; if (m >= 0 && m < 2) return R('sie', 'edad', 'Sembrado el ' + fechaCorta(sF) + ' ' + String(sF).slice(0, 4) + ' · ' + num(Math.round(m * 10) / 10) + ' meses', 'alta', { meses: m });
    if (m >= 0 && m < 18) return R('lev', 'edad', 'Sembrado el ' + fechaCorta(sF) + ' ' + String(sF).slice(0, 4) + ' · ' + num(Math.round(m)) + ' meses', 'alta', { meses: m }); }
  const zF = zocaLote168(l); if (zF) { const m = diasEntre168(zF, fecha) / 30.44; if (m >= 0 && m < 18) return R('lev', 'zoqueo', 'Zoqueado el ' + fechaCorta(zF) + ' ' + String(zF).slice(0, 4) + ' · ' + num(Math.round(m)) + ' meses' + (m < 3 ? ' · aún no se abona: se empieza a los 3 meses' : ''), 'alta', { meses: m, zoca: true }); }
  /* seguimiento fenológico: BBCH de los últimos 45 días */
  try { const o = (typeof fenologia !== 'undefined' ? fenologia : []).filter(x => x.loteId === l.id && x.fecha && x.fecha <= fecha).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
    if (o && diasEntre168(o.fecha, fecha) <= 45) { const c = Number(o.bbch); const k = c >= 90 ? 'pos' : c >= 80 ? 'cos' : c >= 72 ? 'lle' : c >= 60 ? 'flo' : c >= 50 ? 'pre' : 'pos'; return R(k, 'seguimiento', bbchTxt(o.bbch) + ' el ' + fechaCorta(o.fecha), 'alta'); } } catch (e) {}
  /* pesadas de cosecha recientes */
  let ultC = null; try { ultC = (typeof registros !== 'undefined' ? registros : []).filter(r => r.loteId === l.id && r.fecha && r.fecha <= fecha).map(r => r.fecha).sort().pop() || null; } catch (e) {}
  const dC = ultC ? diasEntre168(ultC, fecha) : null;
  if (dC != null && dC <= 20) return R('cos', 'cosecha', 'Último pase de cosecha el ' + fechaCorta(ultC), 'media', { ultC });
  /* floración principal registrada */
  try { const fl = (typeof floraciones !== 'undefined' ? floraciones : []).filter(f => f.fecha && f.fecha <= fecha && (f.loteId === l.id || (!f.loteId && f.fincaId === l.fincaId))).sort((a, b) => (b.principal ? 1 : 0) - (a.principal ? 1 : 0) || b.fecha.localeCompare(a.fecha))[0];
    if (fl) { const d = diasEntre168(fl.fecha, fecha); if (d != null && d >= 0 && d < 300) { const k = d < 60 ? 'flo' : d < 180 ? 'lle' : d < 240 ? (dC != null && dC > 20 && dC <= 90 ? 'pos' : 'cos') : 'pos'; return R(k, 'floración', num(d) + ' días después de la floración del ' + fechaCorta(fl.fecha), 'alta', { dFlor: d }); } } } catch (e) {}
  if (dC != null && dC <= 90) return R('pos', 'cosecha', 'La cosecha terminó el ' + fechaCorta(ultC), 'media', { ultC });
  /* calendario de la finca (plan de fertilización por etapas) */
  try { const C = cicloFinca84(l.fincaId, Number(String(fecha).slice(0, 4))); const m = Number(String(fecha).slice(5, 7)); if ((C.cos.principal || []).includes(m)) return R('cos', 'calendario', 'Mes de cosecha principal en el calendario de la finca', 'baja');
    let best = null; C.etapas.forEach(e => { const d = ((m - e.mes) % 12 + 12) % 12; if (d <= 2 && (!best || d < best.d)) best = { e, d }; }); if (best) return R(MAP84_168[best.e.k] || 'pos', 'calendario', 'Según el calendario de la finca (' + C.fuente + ')', 'baja'); } catch (e) {}
  return R('pos', 'supuesto', 'Sin datos de siembra, floración ni cosecha: márquela usted', 'baja'); }
function marcarEtapa168(loteId, k) { const o = ovEt168(); if (!k) delete o[loteId]; else o[loteId] = { k, f: (typeof PL !== 'undefined' && PL && PL.fecha) || hoyLocal() }; try { guardarEstado(); } catch (e) {} }

/* ---------- 3 · Recomendar: etapa del lote y necesidad según el análisis de suelo ---------- */
function necesidad168(l) { const a = l && typeof ultimoAnalisis === 'function' ? ultimoAnalisis(l.id) : null; if (!a) return null; const lv = k => { try { const v = nivelSuelo(k, a[k]); return v ? v.n : null; } catch (e) { return null; } };
  return { a, K: lv('K'), P: lv('P'), Mg: lv('Mg'), Ca: lv('Ca'), B: lv('B'), Zn: lv('Zn'), pH: lv('pH'), acido: (() => { const v = lv('pH'); return v && /ácido|Extremadamente/.test(v) && !/adecuado|Ligeramente/.test(v); })() }; }
function puntaje168(p, k, nec) { const E = etapasRef168(p); if (!E.et.includes(k)) return -1; let s = E.fab.includes(k) ? 3 : 2; const why = []; const G = gradoNum168(p.g); const mk = marca167(p.m);
  if (E.fab.includes(k) && E.f === 'ficha') why.push('Indicado para ' + (et168(k).c || '').toLowerCase()); else if (E.por) why.push(E.por.replace(/\.$/, ''));
  const bajos = []; if (nec) { if (nec.K === 'Bajo' && G.K >= 18) { s += 1.2; bajos.push('potasio'); } if (nec.P === 'Bajo' && G.P >= 20 && ['alm', 'sie', 'lev', 'pos'].includes(k)) { s += 1; bajos.push('fósforo'); }
    if (nec.Mg === 'Bajo' && G.Mg >= 3) { s += 0.6; bajos.push('magnesio'); } if (nec.B === 'Bajo' && (G.B >= 0.5 || (E.foliar && G.B))) { s += 0.5; bajos.push('boro'); } if (nec.Zn === 'Bajo' && (G.Zn >= 0.5 || (E.foliar && G.Zn))) { s += 0.4; bajos.push('zinc'); }
    if (nec.acido && p.m === 'enmiendas') { s += 1.6; why.push('suelo ácido: va un mes antes del abono'); } }
  if (bajos.length) why.push('aporta ' + bajos.join(', ').replace(/, ([^,]*)$/, ' y $1') + ', ' + (bajos.length === 1 ? 'bajo' : 'bajos') + ' en su análisis');
  if (E.foliar) s -= 0.6; return { s, why }; }
function recomendadas168(k, l, n) { const nec = necesidad168(l); return BANCO167.map(p => ({ p, r: puntaje168(p, k, nec) })).filter(x => x.r !== -1 && x.r.s > 0).sort((a, b) => b.r.s - a.r.s || a.p.n.localeCompare(b.p.n)).slice(0, n || 6); }

/* ---------- 4 · En la planilla: la etapa de cada lote en «Dónde», y las referencias que le sirven en «Insumos» ---------- */
const L168 = { chg: null };
const ETN168 = new Set(['Nutrición y suelos']);
function procNutri168() { try { const P = procDe166(PL.proc); if (!P) return false; return ETN168.has(P.grupo) || /fertiliz|abon|encal|enmienda|foliar/.test(normalizar(P.nombre + ' ' + (P.tipo || ''))); } catch (e) { return false; } }
function etapaPL168() { const Ls = lotesSel166(); if (!Ls.length) return null; const E = Ls.map(l => ({ l, e: etapaLote168(l) })); const ks = [...new Set(E.map(x => x.e.k))]; return { E, k: ks[0], varias: ks.length > 1 }; }
function pillEt168(k, extra) { const E = et168(k); if (!E) return ''; return `<span class="et168 et-${k}" style="--ec:${E.col}">${esc(E.c)}${extra || ''}</span>`; }
function etStripHTML168() { const X = etapaPL168(); if (!X) return ''; return `<div class="pl168-et"><small class="pl-l">Etapa del cultivo<span>${X.varias ? 'los lotes están en etapas distintas' : 'de ella dependen los insumos que sirven'}</span></small>${X.E.map(({ l, e }) => `<div class="pl168-er ${e.conf === 'baja' ? 'baja' : ''}"><b>${esc(cor166(l))}</b>${pillEt168(e.k)}<span>${esc(e.detalle)}</span><button type="button" class="link" onclick="L168.chg=L168.chg==='${l.id}'?null:'${l.id}';pintar166()">${L168.chg === l.id ? 'Listo' : 'Cambiar'}</button>
    ${L168.chg === l.id ? `<div class="pl168-ech">${ETAPAS168.map(E => `<button type="button" class="${E.k === e.k ? 'on' : ''}" style="--ec:${E.col}" onclick="marcarEtapa168('${l.id}','${E.k}');L168.chg=null;pintar166()">${esc(E.c)}</button>`).join('')}${e.manual ? `<button type="button" class="pl168-eau" onclick="marcarEtapa168('${l.id}',null);L168.chg=null;pintar166()">Que la calcule la app</button>` : ''}</div>` : ''}</div>`).join('')}</div>`; }
function recoHTML168() { const X = etapaPL168(); if (!X || !procNutri168()) return ''; const E = et168(X.k); const l = X.E[0].l; const R = recomendadas168(X.k, l, 4); const nec = necesidad168(l);
  return `<div class="pl168-rc" style="--ec:${E.col}"><header><span><small>Para ${esc(E.n.toLowerCase())}${X.varias ? ' en ' + esc(cor166(l)) : ''}</small><b>${esc(E.nut)}</b></span>${pillEt168(X.k)}</header>
    <p>${esc(E.que)}</p>${['pre', 'flo', 'lle', 'pos'].includes(X.k) ? `<p class="pl168-pr">${esc(PROD168)}</p>` : ''}
    ${R.length ? `<div class="pl168-rl">${R.map(({ p, r }) => `<button type="button" onclick="agregarReco168('${p.id}')"><span class="pl167-mk m-${p.m}">${esc((marca167(p.m) || {}).t.slice(0, 3))}</span><span><b>${esc(p.n)}</b><small>${esc(p.g)}</small></span><i>+ Agregar</i><em>${esc(r.why[0] || '')}${r.why[1] ? `<u>${esc(r.why[1].charAt(0).toUpperCase() + r.why[1].slice(1))}</u>` : ''}</em></button>`).join('')}</div>` : ''}
    <p class="pl168-fu">${nec ? 'Tiene en cuenta el análisis de suelo del ' + esc(fechaCorta(nec.a.fecha)) + ' ' + esc(String(nec.a.fecha).slice(0, 4)) + '. ' : 'Sin análisis de suelo del lote: registrarlo afina la sugerencia. '}${esc(FUENTE168)} La dosis final es la de la etiqueta o la de su asistente técnico.</p></div>`; }
function agregarReco168(id) { let k = -1; try { k = PL.insumos.findIndex(i => !i.marca167 && /fertiliz|abono|npk|compuesto|\d+-\d+-\d+/i.test(i.nombre || '')); } catch (e) {} L167.bk = { k: k >= 0 ? k : null, q: '', marca: null }; elegirBanco167(id); }
/* aviso en cada insumo cuando no es para la etapa del lote */
(function () { if (typeof insRow167 !== 'function') return; const _r = insRow167; insRow167 = function (i, k, c, Ls) { let s = _r.apply(this, arguments); try { const p = BANCO167.find(x => normalizar(x.n) === normalizar(i.nombre || '')); if (!p || !Ls || !Ls.length) return s; const E = etapasRef168(p); if (!E.et.length) return s;
  const est = Ls.map(l => ({ l, e: etapaLote168(l) })); const fuera = est.filter(x => !E.et.includes(x.e.k)); const txt = fuera.length ? `<p class="pl168-iw mal">${esc(p.n)} es para ${esc(etTxt168(E.et).toLowerCase())}; ${esc(fuera.map(x => cor166(x.l)).join(', '))} ${fuera.length === 1 ? 'está' : 'están'} en ${esc([...new Set(fuera.map(x => x.e.E.c.toLowerCase()))].join(' y '))}.${E.nota ? ' ' + esc(E.nota) : ''}</p>` : `<p class="pl168-iw ok">Sirve para ${esc([...new Set(est.map(x => x.e.E.c.toLowerCase()))].join(' y '))}${E.f === 'ficha' ? ', según el uso indicado del producto' : E.f === 'guía' ? ', según la guía de Cenicafé' : ', por su composición'}.${E.nota ? ' ' + esc(E.nota) : ''}</p>`;
  return s.replace(/<\/div>\s*$/, txt + '</div>'); } catch (e) { return s; } }; })();
/* inyectar en la planilla ya dibujada */
(function () { if (typeof pintar166 !== 'function') return; const _p = pintar166; pintar166 = function () { const r = _p.apply(this, arguments); try { const w = document.getElementById('pl159'); if (!w || !PL) return r;
  const s2 = w.querySelector('#pl167-02'); if (s2 && !s2.querySelector('.pl168-et')) { const h = etStripHTML168(); if (h) s2.insertAdjacentHTML('beforeend', h); }
  const s4 = w.querySelector('#pl167-04'); if (s4 && !s4.querySelector('.pl168-rc')) { const h = recoHTML168(); if (h) { const h3 = s4.querySelector('h3'); if (h3) h3.insertAdjacentHTML('afterend', h); } } } catch (e) { try { dlog('✗ etapas168: ' + e.message, 'err'); } catch (x) {} } return r; }; })();

/* ---------- 5 · El banco de insumos con la etapa: filtrar, ordenar y explicar ---------- */
bancoHTML167 = function () { const B = L167.bk; if (!B) return ''; const q = B.q || ''; const mk = B.marca ? marca167(B.marca) : null; const P = propios167(); const nq = normB167(q).trim();
  const X = (() => { try { return etapaPL168(); } catch (e) { return null; } })(); if (B.et === undefined) B.et = X ? X.k : null; const k = B.et; const lRef = X ? X.E[0].l : null; const nec = lRef ? necesidad168(lRef) : null;
  const prop = P.filter(x => !nq || normB167(x.n + ' ' + (x.marca ? (marca167(x.marca) || {}).n : '') + ' ' + (x.grado || '')).includes(nq)).slice(0, nq ? 6 : 8);
  const chips = p => { const E = etapasRef168(p); return E.et.length ? `<span class="pl168-bc">${E.et.map(x => `<i class="${x === k ? 'on' : ''}" style="--ec:${et168(x).col}">${esc(et168(x).c)}</i>`).join('')}</span>` : ''; };
  const itemB = (p, why) => `<button type="button" class="pl167-bi ${k && etapasRef168(p).et.includes(k) ? 'pl168-si' : ''}" onclick="elegirBanco167('${p.id}')"><span class="pl167-mk m-${p.m}">${esc((marca167(p.m) || {}).t.slice(0, 3))}</span><span><b>${esc(p.n)}</b><small>${esc(p.g)}</small>${why ? `<em>${esc(why)}</em>` : p.uso ? `<em>${esc(p.uso)}</em>` : ''}${chips(p)}</span><i>${p.p[0]} ${uTxt167(p.u)}</i></button>`;
  const itemP = (x, j) => `<button type="button" class="pl167-bi" onclick="elegirPropio167(${j})"><span class="pl167-mk ${x.marca ? 'm-' + x.marca : 'm-otro'}">${esc(x.marca ? (marca167(x.marca) || {}).t.slice(0, 3) : x.n.slice(0, 2).toUpperCase())}</span><span><b>${esc(x.n)}</b><small>${esc([x.grado, x.bodega ? 'en bodega' : '', x.fecha ? 'usado ' + fechaCorta(x.fecha) : ''].filter(Boolean).join(' · '))}</small></span><i>${x.vb && x.kb ? fmt(x.vb) + ' / ' + cifra166(x.kb, 0) + ' ' + uTxt167(x.u) : x.veces > 1 ? x.veces + ' veces' : ''}</i></button>`;
  const orden = L => k ? L.slice().sort((a, b) => (etapasRef168(b).et.includes(k) ? 1 : 0) - (etapasRef168(a).et.includes(k) ? 1 : 0)) : L;
  const barra = `<div class="pl168-eb"><small>Etapa</small><div>${ETAPAS168.map(E => `<button type="button" class="${E.k === k ? 'on' : ''}" style="--ec:${E.col}" onclick="L167.bk.et=L167.bk.et==='${E.k}'?null:'${E.k}';pintar166()">${esc(E.c)}${X && X.E.some(x => x.e.k === E.k) ? '<i>•</i>' : ''}</button>`).join('')}</div></div>`;
  let cuerpo = '';
  if (mk) { const L = orden(buscar167(q, mk.k)); const cats = CAT167_ORDEN.filter(c => L.some(p => p.c === c)); cuerpo = `<div class="pl167-bh"><button type="button" class="link" onclick="L167.bk.marca=null;L167.bk.q='';pintar166()">${ic167('atras')} Todas las marcas</button><b>${esc(mk.n)}</b><span>${L.length} referencias${k ? ' · ' + L.filter(p => etapasRef168(p).et.includes(k)).length + ' para ' + esc(et168(k).c.toLowerCase()) : ''}</span></div>${cats.map(c => `<h4>${esc(c)}</h4>${L.filter(p => p.c === c).map(p => itemB(p)).join('')}`).join('') || '<p class="pl166-vac">Ninguna referencia coincide.</p>'}`; }
  else if (nq) { const L = orden(buscar167(q)).slice(0, 30); cuerpo = `${prop.length ? `<h4>Sus productos</h4>${prop.map(x => itemP(x, P.indexOf(x))).join('')}` : ''}<h4>En el banco</h4>${L.map(p => itemB(p)).join('') || '<p class="pl166-vac">No está en el banco.</p>'}<button type="button" class="pl167-bn" onclick="elegirTexto167()">${ic167('mas')}<span><b>Usar «${esc(q.trim())}»</b><small>Queda guardado en sus productos para la próxima vez</small></span></button>`; }
  else { const E = k ? et168(k) : null; const R = k ? recomendadas168(k, lRef, 6) : [];
    cuerpo = `${E ? `<div class="pl168-bx" style="--ec:${E.col}"><b>${esc(E.n)}${lRef && X.E.some(x => x.e.k === k) ? ' · ' + esc(X.E.filter(x => x.e.k === k).map(x => cor166(x.l)).join(', ')) : ''}</b><span>${esc(E.nut)}</span></div>${R.length ? `<h4>Para esta etapa</h4>${R.map(({ p, r }) => itemB(p, r.why.map((w, j) => j ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' · '))).join('')}` : ''}` : ''}
      ${prop.length ? `<h4>Sus productos</h4>${prop.map(x => itemP(x, P.indexOf(x))).join('')}` : ''}<h4>Marcas y tipos</h4><div class="pl167-mks">${MARCAS167.map(m => { const n = BANCO167.filter(p => p.m === m.k).length; const nk = k ? BANCO167.filter(p => p.m === m.k && etapasRef168(p).et.includes(k)).length : 0; return `<button type="button" class="pl167-mt m-${m.k}" onclick="L167.bk.marca='${m.k}';L167.bk.q='';pintar166()"><b>${esc(m.t)}</b><span>${esc(m.d)}</span><em>${n} ${n === 1 ? 'referencia' : 'referencias'}${nk ? ' · ' + nk + ' para ' + esc(et168(k).c.toLowerCase()) : ''}</em></button>`; }).join('')}</div>`; }
  return `<div class="pl166-pkw" onclick="if(event.target===this){L167.bk=null;pintar166()}"><div class="pl166-pkb pl167-bk" role="dialog" aria-label="Elegir el producto"><header><b>${mk ? 'Referencias de ' + esc(mk.n) : '¿Qué producto aplicó?'}</b><button type="button" class="pl-x" onclick="L167.bk=null;pintar166()" aria-label="Cerrar">×</button></header>
    <label class="pl166-pks">${ic166('lupa')}<input class="pl167-bq" type="search" placeholder="${mk ? 'Buscar en ' + esc(mk.n) : 'Buscar: Hydran, Agrimins, urea, 17-6-18…'}" value="${esc(q)}" oninput="L167.bk.q=this.value;L167.bk.foco=true;pintar166()" onkeydown="if(event.key==='Enter'&&this.value.trim()){const b=document.querySelector('#pl159 .pl167-bk .pl167-bi');if(b)b.click();else elegirTexto167()}"></label>
    ${barra}<div class="pl166-pkl">${cuerpo}</div><p class="pl167-bl">Etapa según el uso indicado del producto o, si no la indica, según su composición; guías de etapa de Cenicafé. ${esc(FOLIAR168)} Los agroquímicos van por ingrediente activo: la dosis y el registro ICA se confirman en la etiqueta.</p></div></div>`; };

/* ---------- 6 · Al guardar: la etapa de cada lote queda en la labor ---------- */
(function () { if (typeof guardar166 !== 'function') return; const _g = guardar166; guardar166 = function () { const antes = new Set(labores.map(l => l.id)); const est = {}; try { lotesSel166().forEach(l => { const e = etapaLote168(l); est[l.id] = { k: e.k, f: e.fuente, d: e.detalle }; }); } catch (e) {}
  const r = _g.apply(this, arguments); try { let cambio = false; labores.forEach(l => { if (antes.has(l.id)) return; if (l.loteId && est[l.loteId]) { l.etapa168 = est[l.loteId]; cambio = true; } if (l.insumo) { const p = BANCO167.find(x => normalizar(x.n) === normalizar(l.insumo)); if (p) { l.etRef168 = etapasRef168(p).et; cambio = true; } } }); if (cambio) guardarEstado(); } catch (e) {} return r; }; })();

/* ---------- 7 · Plan de fertilización: la etapa de hoy, el levante de Cenicafé y las marcas de cada etapa ---------- */
const LEV168 = [[1.5, 'Primera abonada', '20 g de urea y DAP (3 : 2)'], [6, '6 meses', '20 g de urea'], [10, '10 meses', '40 g de urea, DAP y cloruro de potasio (3 : 1,5 : 1) y 2 g de MgO aparte'], [14, '14 meses', '30 g de urea'], [18, '18 meses', '60 g de urea, DAP y cloruro de potasio (3 : 1 : 1,5) y 3 g de MgO aparte']];
function sumMeses168(f, m) { const d = parseFecha(String(f).slice(0, 10)); d.setUTCDate(d.getUTCDate() + Math.round(m * 30.44)); return d.toISOString().slice(0, 10); }
(function () { if (typeof agFert84 !== 'function') return; const _f = agFert84; agFert84 = function () { const r = _f.apply(this, arguments); try { const host = document.getElementById('ag-cuerpo'); const l = lotes.find(x => x.id === agSt.lote84); if (!host || !l || host.querySelector('.f168-hoy')) return r;
  const e = etapaLote168(l, hoyLocal()); const E = e.E; const nec = necesidad168(l); const hero = host.querySelector('.f84-hero');
  let lev = ''; if (e.k === 'lev' || e.k === 'sie') { const base = e.zoca ? zocaLote168(l) : l.fechaSiembra; const off = e.zoca ? 3 : 0;
    lev = `<section class="card f168-lev"><div class="title">${e.zoca ? 'Zoca en levante' : 'Lote en levante'} <span class="sub">las aplicaciones de producción de abajo todavía no aplican: este es el plan general de Cenicafé por planta, sin análisis de suelo</span></div>
      <div class="f168-lvl">${LEV168.map(([m, t, d]) => { const f = base ? sumMeses168(base, m + off) : null; const ya = f && f < hoyLocal(); const prox = f && !ya && !LEV168.some(([m2]) => m2 < m && base && sumMeses168(base, m2 + off) >= hoyLocal()); return `<div class="${ya ? 'ya' : ''} ${prox ? 'prox' : ''}"><small>${esc(t)}${e.zoca ? ' del rebrote' : ''}</small><b>${esc(d)}</b><span>${f ? (ya ? 'Pasó el ' : prox ? 'Próxima: ' : '') + esc(fechaCorta(f)) + ' ' + f.slice(0, 4) : ''}</span></div>`; }).join('')}</div>
      <p class="hint">${e.zoca ? 'En zoca Cenicafé empieza a abonar 3 meses después del corte y encala a los 8 meses. ' : ''}Con análisis de suelo el nitrógeno va de 5 a 16 g por planta según la materia orgánica. ${esc(FUENTE168)}</p></section>`; }
  const R = recomendadas168(e.k, l, 5);
  const card = `<section class="card f168-hoy" style="--ec:${E.col}"><div class="f168-h"><div><small>Hoy ${esc(l.nombre)} está en</small><h3>${esc(E.n)}</h3><p>${esc(e.detalle)}${e.conf === 'baja' ? ' · dato aproximado' : ''}</p></div><div class="f168-ec"><span>${esc(E.nut)}</span></div></div>
    <p class="f168-q">${esc(E.que)}</p>${R.length ? `<div class="f84-lbl">Referencias que sirven ahora</div><div class="f168-mk">${R.map(({ p, r }) => `<span title="${esc(r.why.join(' · '))}"><i class="pl167-mk m-${p.m}" style="background:rgb(${(MARCA_RGB168[p.m] || MARCA_RGB168.otro).join(',')})">${esc((marca167(p.m) || {}).t.slice(0, 3))}</i><b>${esc(p.n)}</b><small>${esc(p.g)}</small></span>`).join('')}</div>` : ''}
    <p class="hint">${nec ? 'Con el análisis de suelo del ' + esc(fechaCorta(nec.a.fecha)) + '. ' : ''}${esc(FUENTE168)}</p></section>`;
  if (hero) hero.insertAdjacentHTML('afterend', card + lev); else host.insertAdjacentHTML('afterbegin', card + lev);
  /* marcas por etapa dentro de cada tarjeta */
  let P = null; try { P = planLote84(l, agSt.anio); } catch (x) {} const cards = host.querySelectorAll('.f84-et'); if (P) P.etapas.forEach((et, j) => { const c = cards[j]; if (!c) return; const k = MAP84_168[et.k] || (et.unida ? 'pos' : null); if (!k) return; const L = recomendadas168(k, l, 4); if (!L.length) return;
    const dest = c.querySelector('.f84-cu'); const h = `<div class="f84-lbl">Marcas para esta etapa</div><div class="f168-mk">${L.map(({ p, r }) => `<span title="${esc(r.why.join(' · '))}"><i class="pl167-mk m-${p.m}" style="background:rgb(${(MARCA_RGB168[p.m] || MARCA_RGB168.otro).join(',')})">${esc((marca167(p.m) || {}).t.slice(0, 3))}</i><b>${esc(p.n)}</b><small>${esc(p.g)}</small></span>`).join('')}</div>${et.foliar ? `<p class="f168-fol">${esc(FOLIAR168)}</p>` : ''}`;
    if (dest) dest.insertAdjacentHTML('beforebegin', h); }); } catch (e) { try { dlog('✗ plan etapas168: ' + e.message, 'err'); } catch (x) {} } return r; }; })();
