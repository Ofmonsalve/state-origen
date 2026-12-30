/* ================= v150 · Panel de mando también en Finca, Beneficio, Seguimiento, Plan agronómico, Suelo, Diseño y Tablero =================
   Mismo lenguaje que la v149. Solo con datos que la finca ya tiene; sin metas ni rangos inventados. */
function haLotes150() { try { const f = finca145(); return lotes145(f).map(l => [l, n0(l.hectareas) || (typeof haLote145 === 'function' ? haLote145(f, l) : 0)]); } catch (e) { return []; } }
/* ---- Finca y lotes ---- */
function puenteFinca150() { const f = finca145(); if (!f) return ''; const L = haLotes150(); const ha = L.reduce((s, x) => s + x[1], 0); const tot = n0(f.areaTotal) || ha;
  let P = null; try { P = plantas145(f); } catch (e) {} const vars = new Set(L.map(([l]) => { try { return var145(l); } catch (e) { return ''; } }).filter(Boolean));
  return marco149('p149-fin2', 'Finca y lotes', f.nombre + ' · ' + f149.n(tot, 2) + ' ha', ring149(tot ? ha / tot * 100 : 0, f149.n(tot ? ha / tot * 100 : 0) + ' %', 'del predio sembrado en café', 'ok'),
    (L.length ? donut149(L.map(([l, h]) => [corto145(l) + (var145(l) ? ' · ' + var145(l) : ''), h, f149.n(h, 2) + ' ha'])) : `<div class="p149-vac"><b>Aún no hay lotes</b><span>Trace la finca y divídala en lotes para ver aquí el área de cada uno.</span></div>`)
    + kpis149([[P && P.vivas ? f149.n(P.vivas) : '—', 'plantas vivas'], [f.altitud ? f149.n(f.altitud) + ' m' : '—', 'altitud'], [String(vars.size || '—'), vars.size === 1 ? 'variedad' : 'variedades']])); }
/* ---- Beneficio ---- */
function puenteBeneficio150() { const A = anio149(); const B = (beneficios || []).filter(b => String(b.fecha || '').startsWith(A)); const e = B.reduce((s, b) => s + n0(b.kgEntrada), 0), sal = B.reduce((s, b) => s + n0(b.kgSalida), 0);
  const cer = (registros || []).filter(r => String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n0(r.kg), 0); const ven = (ventas || []).filter(v => String(v.fecha || '').startsWith(A)).reduce((s, v) => s + n0(v.kg), 0);
  const pasos = [['Cereza recogida', cer], ['Cereza al beneficio', e], ['Pergamino seco', sal], ['Vendido', ven]]; const mx = Math.max(1, ...pasos.map(p => p[1]));
  const cadena = `<div class="p150-cad">${pasos.map(([t, v]) => `<div><span>${esc(t)}</span><i><em style="width:${Math.max(2, v / mx * 100).toFixed(1)}%"></em></i><b>${f149.n(v)} kg</b></div>`).join('')}</div>`;
  const fac = sal ? e / sal : 0;
  return marco149('p149-ben', 'Beneficio ' + A, B.length ? B.length + (B.length === 1 ? ' bache beneficiado' : ' baches beneficiados') : 'De la cereza al pergamino', ring149(fac ? Math.min(100, 100 / fac * 5) : 0, fac ? f149.n(fac, 2) : '—', 'kg de cereza por kg de pergamino'),
    cadena + (B.length ? '' : `<div class="p149-vac"><b>Sin baches en ${A}</b><span>Cada bache que registre muestra aquí cuánta cereza entró, cuánto pergamino salió y cuánto se vendió.</span></div>`)); }
/* ---- Seguimiento ---- */
function puenteSeguimiento150() { const f = finca145(); if (!f) return ''; let P = null, S = null; try { P = plantas145(f); } catch (e) {} try { S = saludFinca145(f); } catch (e) {}
  const M = muestreos || []; const ult = M.reduce((m, x) => x.fecha > m ? x.fecha : m, ''); const marcas = (typeof marcasPlanta !== 'undefined' ? marcasPlanta : []) || [];
  const tot = P ? n0(P.total || P.diseno || P.vivas) : 0; const viv = P ? n0(P.vivas) : 0;
  return marco149('p149-seg', 'Seguimiento del cultivo', S ? 'Sanidad ' + f149.n(S.s) + ' de 100' : 'Plantas y sanidad', S ? ring149(S.s, f149.n(S.s), 'índice de sanidad', S.s >= 80 ? 'ok' : S.s >= 60 ? 'med' : 'mal') : ring149(tot ? viv / tot * 100 : 0, f149.n(tot ? viv / tot * 100 : 0) + ' %', 'plantas vivas del diseño', 'ok'),
    kpis149([[viv ? f149.n(viv) : '—', 'plantas vivas'], [String(marcas.length), marcas.length === 1 ? 'planta marcada' : 'plantas marcadas'], [String(M.length), 'lecturas de muestreo'], [ult ? fechaCorta149(ult) : '—', 'último muestreo']]) + (M.length ? '' : `<div class="p149-vac" style="margin-top:12px"><b>Sin muestreos todavía</b><span>Un recorrido de 30 a 40 plantas por lote da el índice de sanidad, la broca y la roya de cada lote.</span></div>`)); }
/* ---- Plan agronómico ---- */
function puentePlan150() { const A = +anio149(); const P = (planesAgro || []).filter(p => +p.anio === A); const L = haLotes150(); const haDe = id => { const x = L.find(([l]) => l.id === id); return x ? x[1] : 0; };
  const jm = Array(12).fill(0); P.forEach(p => { jm[(+p.mes || 1) - 1] += n0(p.jornalesHa) * haDe(p.loteId); }); const mes = +String(hoyLocal()).slice(5, 7);
  const este = P.filter(p => +p.mes === mes); const tipos = {}; P.forEach(p => { tipos[p.tipo] = (tipos[p.tipo] || 0) + 1; });
  if (!P.length) return marco149('p149-plan', 'Plan agronómico ' + A, 'Calendario de labores', ring149(0, '0', 'labores en el plan'), `<div class="p149-vac"><b>Aún no hay plan para ${A}</b><span>El plan reparte por mes la fertilización, el control de arvenses y la sanidad de cada lote, con sus jornales e insumos.</span></div>`);
  return marco149('p149-plan', 'Plan agronómico ' + A, P.length + ' labores en el año', ring149(este.length / Math.max(1, ...Object.values(P.reduce((m, p) => (m[p.mes] = (m[p.mes] || 0) + 1, m), {}))) * 100, String(este.length), 'labores este mes'),
    barras149(jm.map(v => Math.round(v * 10) / 10), null, P149.MES, 'Jornales del plan por mes') + kpis149([[f149.n(jm.reduce((a, b) => a + b, 0), 1), 'jornales en el año'], [String(Object.keys(tipos).length), 'tipos de labor']])); }
/* ---- Suelo ---- */
function puenteSuelo150() { const S = suelos || []; const L = haLotes150(); const ult = {}; S.forEach(s => { if (!ult[s.loteId] || s.fecha > ult[s.loteId].fecha) ult[s.loteId] = s; });
  const filas = L.filter(([l]) => ult[l.id]).map(([l]) => [l, ult[l.id]]);
  if (!filas.length) return marco149('p149-sue', 'Suelo', 'Análisis de suelo', ring149(0, '—', 'pH'), `<div class="p149-vac"><b>Sin análisis de suelo</b><span>Con el análisis de cada lote verá aquí el pH, la materia orgánica y los nutrientes, lado a lado.</span></div>`);
  const ph = filas.reduce((s, [, x]) => s + n0(x.pH), 0) / filas.length; const vars = [['pH', 'pH', 1], ['MO', 'Materia orgánica %', 1], ['P', 'Fósforo ppm', 0], ['K', 'Potasio cmol', 2], ['Ca', 'Calcio cmol', 1], ['Mg', 'Magnesio cmol', 1]];
  const tabla = `<div class="p150-tab"><div class="h"><span></span>${filas.map(([l]) => `<b>${esc(corto145(l))}</b>`).join('')}</div>${vars.map(([k, t, d]) => `<div><span>${esc(t)}</span>${filas.map(([, x]) => `<b>${x[k] != null && x[k] !== '' ? f149.n(x[k], d) : '—'}</b>`).join('')}</div>`).join('')}</div>`;
  const viejo = filas.reduce((m, [, x]) => x.fecha < m ? x.fecha : m, '9999');
  return marco149('p149-sue', 'Suelo', filas.length + (filas.length === 1 ? ' lote analizado' : ' lotes analizados'), ring149((ph - 4) / 3 * 100, f149.n(ph, 1), 'pH promedio, escala de 4 a 7'), tabla + kpis149([[fechaCorta149(viejo) + ' ' + viejo.slice(0, 4), 'análisis más antiguo', (new Date(hoyLocal()) - new Date(viejo)) / 864e5 > 730 ? 'warn' : '']])); }
/* ---- Diseño ---- */
function puenteDiseno150() { const D = disenos || []; if (!D.length) return '';
  const dens = D.map(d => [d.nombre || 'Diseño', Math.round(10000 / Math.max(0.1, n0(d.distSurcos) * n0(d.distPlantas)) * (n0(d.plantasSitio) || 1))]); const mx = dens.reduce((b, x) => x[1] > b[1] ? x : b, dens[0]);
  const barras = `<div class="p150-cad">${dens.map(([t, v]) => `<div><span>${esc(t)}</span><i><em style="width:${(v / mx[1] * 100).toFixed(1)}%"></em></i><b>${f149.n(v)} pl/ha</b></div>`).join('')}</div>`;
  return marco149('p149-dis', 'Diseño y escenarios', D.length + ' diseños para comparar', ring149(100, f149.n(mx[1]), 'plantas por ha, la mayor densidad'), barras); }
/* ---- Tablero ---- */
function puenteTablero150() { const A = anio149(); const c = Array(12).fill(0), v = Array(12).fill(0); (registros || []).filter(r => String(r.fecha || '').startsWith(A)).forEach(r => { c[+r.fecha.slice(5, 7) - 1] += n0(r.kg); });
  (ventas || []).filter(x => String(x.fecha || '').startsWith(A)).forEach(x => { v[+x.fecha.slice(5, 7) - 1] += n0(x.kg) * n0(x.precio); }); const kg = c.reduce((a, b) => a + b, 0), vt = v.reduce((a, b) => a + b, 0);
  const mes = +String(hoyLocal()).slice(5, 7), dia = +String(hoyLocal()).slice(8, 10);
  return marco149('p149-tab', 'Año ' + A, kg ? f149.n(kg) + ' kg de cereza y ' + f149.m(vt) + ' en ventas' : 'El año de un vistazo', ring149(((mes - 1) + dia / 31) / 12 * 100, f149.n(((mes - 1) + dia / 31) / 12 * 100) + ' %', 'del año transcurrido'),
    kg ? barras149(c, null, P149.MES, 'Cereza por mes (kg)') : calendario149()); }
Object.assign(PUENTES149, { gestion: puenteFinca150, poscosecha: puenteBeneficio150, campo: puenteSeguimiento150, agronomia: puentePlan150, suelo: puenteSuelo150, disenos: puenteDiseno150, tablero: puenteTablero150 });
