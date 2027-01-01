/* ================= v166 · Registro de labores directo, por lotes y con jornal por horas =================
   Pedido de Omar (1 ene 2027), al registrar una fertilización del 28 de diciembre:
   1. «Labor realizada» lo mandaba primero a un bloque con todos los procesos (el catálogo de plantillas) y el formulario quedaba al
      fondo. Ahora abre la planilla de una vez; el catálogo queda recogido en una tarjeta. En la planilla se elige el procedimiento
      (por ejemplo, fertilización edáfica) y se llenan solos los insumos con su dosis para los lotes elegidos, las herramientas, la
      protección, los pasos y el valor del jornal de esa labor. Todo se puede cambiar.
   2. Uno o varios lotes, o toda la finca, en el mismo registro, y en cada persona en qué lotes trabajó. Las horas de cada persona
      se reparten entre sus lotes según el área (o se escriben a mano), y los insumos según la dosis de cada lote. Se guarda una
      labor por persona y por lote, y un insumo por lote, así la liquidación, la bodega y el costo de cada lote lo leen tal cual.
   3. El jornal se paga según las horas: menos de la jornada (Parámetros de cosecha, 8 h) se paga proporcional. La comida del
      acuerdo de cada persona sigue esas mismas horas, o el día completo, o ninguna, según se marque.
   Una labor ya pagada no cambia: solo se crean labores nuevas. */
const PL166_BORR = 'so-planilla-labor166';
const L166 = { pk: null };

/* ---------- Procedimientos: las plantillas propias, las del catálogo y las labores sin plantilla ---------- */
function procs166() { if (L166.pc) return L166.pc; let T = []; try { T = todas164(); } catch (e) {} const vistos = new Set(T.map(t => normalizar(t.p.tipo || ''))).add('');
  const sueltas = TIPOS_LABOR.filter(t => !/^recolecci/i.test(t) && !vistos.has(normalizar(t))).map(t => ({ key: 'tipo:' + t, p: { nombre: t, tipo: t, grupo: 'Otras labores' }, suelta: true }));
  L166.pc = T.filter(t => !/^recolecci/i.test(t.p.tipo || '') && t.p.grupo !== 'Cosecha').concat(sueltas); setTimeout(() => { L166.pc = null; }, 0); return L166.pc; }
function procDe166(key) { if (!key) return null; if (String(key).startsWith('tipo:')) { const t = String(key).slice(5); return { nombre: t, tipo: t, grupo: 'Otras labores', _suelta: true }; } if (key === 'tmp164') return (PL && PL.tmp) || L166.tmp || null; try { return plDe164(key) || null; } catch (e) { return null; } }
/* La plantilla que mejor corresponde a un tipo de labor: la suya primero, luego la del catálogo con ese tipo */
function procPorTipo166(tipo) { if (!tipo) return null; const n = normalizar(tipo); const P = procs166();
  const x = P.find(t => t.mia && normalizar(t.p.nombre) === n) || P.find(t => t.mia && normalizar(t.p.tipo) === n) || P.find(t => normalizar(t.p.nombre) === n) || P.filter(t => normalizar(t.p.tipo) === n).map(t => ({ t, s: normalizar(tipo).split(/[^a-z0-9ñ]+/).filter(w => w.length > 3).reduce((s, w) => s + (normalizar(t.p.nombre).includes(w) ? 1 : 0), 0) })).sort((a, b) => b.s - a.s || a.t.p.nombre.length - b.t.p.nombre.length).map(x => x.t)[0] || P.find(t => t.suelta && normalizar(t.p.tipo) === n);
  return x ? x.key : 'tipo:' + tipo; }
function recientes166() { const vistas = [], tipos = new Set(); for (const l of labores.slice().sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')))) { if (vistas.length >= 4) break; const id = l.proc166 || 't:' + (l.tipo || ''); if (tipos.has(id) || (!l.proc166 && !l.tipo)) continue; tipos.add(id); const k = l.proc166 || procPorTipo166(l.tipo); if (k && !vistas.includes(k) && procDe166(k)) vistas.push(k); } return vistas; }
function dosisTxt166(i) { if (i.dosis === '' || i.dosis == null) return 'sin dosis: escríbala de la etiqueta'; const u = i.unidad || '';
  return num(n0(i.dosis)) + ' ' + (i.base === 'planta' ? (i.factor == 1000 ? 'g' : u) + ' por planta' : i.base === 'litro' ? (i.factor == 1000 || /cm/.test(u) ? 'cm³' : u) + ' por litro de mezcla' : u + ' por hectárea'); }
function llenaTxt166(p) { if (!p || p._suelta) return 'Sin plantilla: usted escribe los insumos'; let D = { herr: [], epp: [] }; try { D = det164(p); } catch (e) {} const ni = (p.insumos || []).filter(i => i.nombre).length;
  return [ni ? ni + (ni === 1 ? ' insumo' : ' insumos') : '', D.herr.length ? D.herr.length + (D.herr.length === 1 ? ' herramienta' : ' herramientas') : '', D.epp.length ? D.epp.length + ' de protección' : ''].filter(Boolean).join(' · ') || 'Solo mano de obra'; }

/* ---------- Lotes ---------- */
function cor166(l) { if (!l) return 'General'; try { return corto164(l) || corto152(l); } catch (e) { return corto152(l); } }
function lotes166() { return lotesActivos().filter(l => n0(l.hectareas) > 0 || plantasL142(l) > 0); }
function lotesSel166() { const L = lotes166(); return PL.donde === 'general' ? [] : PL.lotesSel.map(id => L.find(l => l.id === id) || lotes.find(l => l.id === id)).filter(Boolean); }
function pesoLote166(l) { return n0(l && l.hectareas) || (plantasL142(l) / 5000) || 1; }

/* ---------- Estado de la planilla ---------- */
function nuevaPL166(o) { o = o || {}; const c = cfgL159();
  const P = { v: 166, fecha: o.fecha || hoyLocal(), proc: null, tipo: '', nombre: '', donde: 'lotes', lotesSel: [], forma: 'jornal', vj: null, unidad: 'árbol', valorUnit: 0,
    hIni: '06:30', hFin: '15:00', pausas: PAUSAS159.slice(1, 2).map(([t, a, b]) => ({ id: uid('pz'), t, ini: a, fin: b })), personas: [], insumos: [], herr: [], epp: [], pasos: [], verPasos: false,
    carencia: '', nota: '', resp: '', filtro: '', enCurso: null, horasJornal: c.horasJornal };
  PL = P; if (o.loteId) P.lotesSel = [o.loteId]; if (o.tipo || o.proc) elegirProc166(o.proc || procPorTipo166(o.tipo), true); if (o.persona) agregarPL159(o.persona, true); return P; }
function guardarBorr166() { try { if (PL && PL.v === 166) localStorage.setItem(PL166_BORR, JSON.stringify(PL)); } catch (e) {} }
function leerBorr166() { try { const b = JSON.parse(localStorage.getItem(PL166_BORR) || 'null'); return b && b.v === 166 && Array.isArray(b.personas) && (b.personas.length || b.proc || b.insumos.length) ? b : null; } catch (e) { return null; } }
/* Una planilla de la versión anterior sin guardar pasa a la nueva, con su gente, horario, lote e insumos */
function migrar159() { let v = null; try { v = leerBorr159(); } catch (e) {} if (!v || !(v.personas || []).length) return null; const keep = PL; try { nuevaPL166({ tipo: v.tipo, loteId: v.loteId || null }); const P = PL;
  Object.assign(P, { fecha: v.fecha || P.fecha, hIni: v.hIni || P.hIni, hFin: v.hFin || P.hFin, pausas: v.pausas || P.pausas, resp: v.resp || '', nota: v.nota || '', carencia: v.carencia || '', donde: v.loteId ? 'lotes' : 'general' });
  P.personas = v.personas.map(x => ({ id: x.id || uid('pp'), pid: x.pid, nombre: x.nombre, fotoId: x.fotoId, ent: x.ent || null, sal: x.sal || null, cant: v.forma === 'jornal' && n0(x.cant) && n0(x.cant) !== 1 ? n0(x.cant) : null, cantU: v.forma === 'contrato' ? n0(x.cant) : 0, lotes: null, hl: {}, comida: '', obs: x.obs || '' }));
  if (v.forma === 'contrato') { P.forma = 'contrato'; P.unidad = v.unidad || P.unidad; P.valorUnit = n0(v.valorUnit); }
  if ((v.insumos || []).some(i => (i.nombre || '').trim())) P.insumos = []; (v.insumos || []).filter(i => (i.nombre || '').trim()).forEach(i => { const q = parseFloat(String(i.cantidad || '').replace(',', '.')); P.insumos.push({ id: uid('in'), nombre: i.nombre, unidad: String(i.cantidad || '').replace(/^[\d.,\s]+/, ''), q: q > 0 ? q : null, pu: q > 0 && n0(i.costo) ? n0(i.costo) / q : null, man: true }); });
  try { localStorage.removeItem(PL159_BORR); } catch (e) {} guardarBorr166(); return P; } catch (e) { PL = keep; return null; } }
function abrirPlanilla166(o) { try { cerrar117(); } catch (e) {} try { closeModal(); } catch (e) {} try { if (typeof cerrarCR57 === 'function') cerrarCR57(); } catch (e) {}
  let b = !(o && o.limpio) ? leerBorr166() : null; if (!b && !(o && o.limpio)) b = migrar159(); if (b) PL = b; else nuevaPL166(o && !o.limpio ? o : null);
  let w = document.getElementById('pl159'); if (!w) { w = document.createElement('div'); w.id = 'pl159'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); document.body.appendChild(w); }
  w.className = 'pl159 pl166'; w.setAttribute('aria-label', 'Registrar labor'); document.documentElement.classList.add('rz155-on'); pintar166(); const sb = w.querySelector('.pl-b'); if (sb) sb.scrollTop = 0;
  if (b) toast('Se recuperó la labor sin guardar del ' + fechaCorta(b.fecha) + '.', '', { label: 'Empezar de cero', fn: () => { try { localStorage.removeItem(PL166_BORR); } catch (e) {} abrirPlanilla166({ limpio: true }); } }); }

/* Al elegir el procedimiento se llena lo que trae su plantilla */
function elegirProc166(key, sinPintar) { const p = procDe166(key); if (!p) return; PL.proc = key; PL.tmp = key === 'tmp164' ? clonar(p) : null; PL.procBase = key === 'tmp164' ? L166.tmpKey : key; PL.nombre = p.nombre; PL.tipo = p.tipo || p.nombre; L166.pk = null;
  let D = { herr: [], epp: [], sst: [] }; if (!p._suelta) { try { D = det164(p); } catch (e) {} }
  PL.herr = D.herr.map(x => ({ n: x.nombre, ok: true })); PL.epp = D.epp.map(x => ({ n: x.nombre, ok: true })).concat((D.sst || []).slice(0, 3).map(x => ({ n: x.nombre, ok: true, sst: true })));
  PL.pasos = (p.pasos || []).map(x => x.t).filter(Boolean);
  PL.insumos = PL.insumos.filter(i => i.man && !i.auto).concat((p.insumos || []).filter(i => i.nombre).map(i => ({ id: uid('in'), nombre: i.nombre, unidad: i.unidad || '', auto: true, man: false, src: clonar(i), q: null, pu: null })));
  PL.carencia = String(Math.max(0, ...(p.insumos || []).map(i => n0(i.carencia))) || ''); if (PL.carencia === '0') PL.carencia = '';
  if (!PL.vjTocado) PL.vj = null; if (p.base === 'fijo' && !n0(p.jornalesFijos)) PL.forma = 'jornal';
  guardarBorr166(); if (!sinPintar) { pintar166(); try { toast(p._suelta ? PL.nombre + ': escriba los insumos que usó.' : 'Se llenó ' + PL.nombre.toLowerCase() + ': ' + llenaTxt166(p) + '.', 'ok'); } catch (e) {} } }

/* ---------- Insumos: la dosis de la plantilla para cada lote elegido ---------- */
function insCalc166(i) { const L = lotesSel166(); const base = L.length ? L : PL.donde === 'general' ? lotes166() : []; const P = procDe166(PL.proc) || { insumos: [] };
  const por = base.map(l => { let q = 0, pu = 0; if (i.src) { try { const C = costoPl142(Object.assign({}, P, { insumos: [i.src] }), l); const r = C.ins[0]; if (r) { q = n0(r.q); pu = n0(r.pu); } } catch (e) {} } return { l, q, pu }; });
  const qAuto = por.reduce((s, x) => s + x.q, 0); const puAuto = (por.find(x => x.pu) || {}).pu || (i.src ? (() => { try { return n0(precio142(i.src)); } catch (e) { return 0; } })() : 0);
  const q = i.q != null && i.q !== '' ? n0(i.q) : qAuto; const pu = i.pu != null && i.pu !== '' ? n0(i.pu) : puAuto;
  const wAuto = por.map(x => x.q); const sw = wAuto.reduce((s, v) => s + v, 0); const w = sw > 0 ? wAuto : por.map(x => pesoLote166(x.l)); const sW = w.reduce((s, v) => s + v, 0) || 1;
  const reparto = L.length ? por.map((x, k) => ({ l: x.l, q: q * w[k] / sW })) : [{ l: null, q }];
  return { q, pu, v: Math.round(q * pu), reparto, qAuto, puAuto, sinDosis: !!i.src && (i.src.dosis === '' || i.src.dosis == null) && i.q == null }; }

/* ---------- Horas, jornales y pago de cada persona, lote por lote ---------- */
function vjPers166(p) { if (PL.vj != null && PL.vj !== '') return n0(PL.vj); const t = trabajadorDePersonaSinCrear(p.pid); try { return valorLaborDe120(t ? t.id : null, PL.tipo) || cfgL159().valorJornal; } catch (e) { return cfgL159().valorJornal; } }
function hj166() { return n0(PL.horasJornal) || cfgL159().horasJornal || 8; }
function lotesPers166(p) { const L = lotesSel166(); if (!L.length) return [null]; const ids = Array.isArray(p.lotes) ? p.lotes : L.map(l => l.id); const r = L.filter(l => ids.includes(l.id)); return r.length ? r : []; }
function costo166(p) { const h = horasPers159(PL, p); const H = h || 0; const hj = hj166(); const vj = vjPers166(p); const Ls = lotesPers166(p);
  /* horas por lote: las escritas a mano se respetan y el resto se reparte según el área */
  const hl = p.hl || {}; const man = Ls.filter(l => l && hl[l.id] != null && hl[l.id] !== ''); const Hm = man.reduce((s, l) => s + n0(hl[l.id]), 0); const libres = Ls.filter(l => !man.includes(l)); const pw = libres.reduce((s, l) => s + pesoLote166(l), 0) || 1;
  const filas = Ls.map(l => ({ l, h: l && man.includes(l) ? n0(hl[l.id]) : Math.max(0, H - Hm) * (l ? pesoLote166(l) / pw : 1), man: !!(l && man.includes(l)) }));
  const hT = filas.reduce((s, f) => s + f.h, 0);
  let cant, auto = false; if (PL.forma === 'contrato') cant = n0(p.cantU); else if (p.cant != null) cant = n0(p.cant); else { auto = true; cant = Math.min(1, hT / hj); }
  const vu = PL.forma === 'contrato' ? n0(PL.valorUnit) : vj;
  filas.forEach(f => { f.cant = hT > 0 ? cant * f.h / hT : (filas.length ? cant / filas.length : 0); }); const costo = Math.round(cant * vu);
  reparto166(costo, filas.map(f => f.cant)).forEach((v, i) => { filas[i].costo = v; }); const extra = PL.forma !== 'contrato' && auto && hT > hj + 1e-9 ? hT - hj : 0;
  return { h, hT, cant, auto, vu, vj, filas, costo, extra, unidad: PL.forma === 'contrato' ? PL.unidad : 'jornal' }; }
/* Reparte un valor entero en partes enteras proporcionales que suman exacto (el residuo va a las partes más grandes) */
function reparto166(total, pesos) { const sw = pesos.reduce((s, v) => s + Math.max(0, v), 0); if (!pesos.length) return []; if (!(sw > 0)) return pesos.map((_, i) => i === 0 ? total : 0);
  const raw = pesos.map(v => total * Math.max(0, v) / sw); const base = raw.map(Math.floor); let r = total - base.reduce((s, v) => s + v, 0); raw.map((v, i) => [v - base[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (r > 0) { base[i]++; r--; } }); return base; }
/* La comida según el acuerdo de la persona: sigue sus horas, el día completo o ninguna */
function comida166(p, k) { const t = trabajadorDePersonaSinCrear(p.pid); if (!t || typeof calcAlimLab164 !== 'function' || !PL.fecha) return null; k = k || costo166(p);
  const dias = p.comida === 'no' ? 0 : p.comida === 'dia' ? 1 : (PL.forma === 'contrato' ? 1 : Math.min(1, k.cant)); if (!(dias > 0)) { const a0 = calcAlimLab164({ id: '__n166', trabajadorId: t.id, fecha: PL.fecha, unidad: 'jornal', cantidad: 1, porPersona: true }); return a0 ? { modo: a0.modo, valorDia: a0.valorDia, dias: 0, v: 0, hay: true } : null; }
  const a = calcAlimLab164({ id: '__n166', trabajadorId: t.id, fecha: PL.fecha, unidad: 'jornal', cantidad: 1, porPersona: true, comidaDias166: dias }); return a ? Object.assign({ hay: true }, a) : null; }
function totales166() { const T = PL.personas.map(p => ({ p, c: costo166(p) })); const mo = T.reduce((s, x) => s + x.c.costo, 0); const hs = T.reduce((s, x) => s + (x.c.hT || 0), 0); const jor = T.reduce((s, x) => s + (PL.forma === 'contrato' ? 0 : x.c.cant), 0);
  const I = PL.insumos.filter(i => (i.nombre || '').trim()).map(i => ({ i, c: insCalc166(i) })); const ins = I.reduce((s, x) => s + x.c.v, 0);
  const L = lotesSel166(); const porLote = (L.length ? L : [null]).map(l => { const id = l ? l.id : null; const m = T.reduce((s, x) => s + x.c.filas.filter(f => (f.l ? f.l.id : null) === id).reduce((a, f) => a + f.costo, 0), 0); const hh = T.reduce((s, x) => s + x.c.filas.filter(f => (f.l ? f.l.id : null) === id).reduce((a, f) => a + f.h, 0), 0);
    const ii = I.reduce((s, x) => { const vs = reparto166(x.c.v, x.c.reparto.map(r => r.q)); return s + x.c.reparto.reduce((a, r, ri) => a + ((r.l ? r.l.id : null) === id ? vs[ri] : 0), 0); }, 0); const ha = l ? n0(l.hectareas) : L.length ? 0 : lotes166().reduce((s, y) => s + n0(y.hectareas), 0);
    const np = T.filter(x => x.c.filas.some(f => (f.l ? f.l.id : null) === id && f.h > 0)).length; return { l, mo: m, ins: ii, total: m + ii, h: hh, ha, porHa: ha ? (m + ii) / ha : null, np }; });
  const ha = porLote.reduce((s, r) => s + n0(r.ha), 0); return { T, I, mo, hs, jor, ins, total: mo + ins, porLote, ha, porHa: ha ? (mo + ins) / ha : null }; }
function alertas166() { const A = []; if (!PL.proc) A.push('Elija la labor que hizo'); if (!PL.fecha) A.push('Falta la fecha'); if (PL.donde !== 'general' && !lotesSel166().length) A.push('Elija el lote, varios lotes o toda la finca');
  if (!PL.personas.length && !PL.insumos.some(i => (i.nombre || '').trim())) A.push('Agregue quién trabajó o un insumo');
  if (mins159(PL.hFin) != null && mins159(PL.hIni) != null && mins159(PL.hFin) <= mins159(PL.hIni)) A.push('La hora final va antes de la inicial');
  PL.personas.forEach(p => { const k = costo166(p); if (k.h == null) A.push(p.nombre + ': revise su horario'); else if (!lotesPers166(p).length) A.push(p.nombre + ': marque en qué lote trabajó'); if (PL.forma === 'contrato' && !(n0(p.cantU) > 0)) A.push(p.nombre + ': escriba cuántas unidades hizo'); });
  if (PL.forma === 'contrato' && !(n0(PL.valorUnit) > 0) && PL.personas.length) A.push('Falta el valor por ' + PL.unidad); return A; }

/* ---------- Dibujo ---------- */
const ICO166 = { labor: '<path d="M12 21c-4-3-7-6.5-7-10.5C5 6.9 8.1 4 12 4s7 2.9 7 6.5C19 14.5 16 18 12 21z"/><path d="M12 8v6M9 11h6"/>', lote: '<path d="M4 7l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>', reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', gente: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3 2.5-5.5 5.5-5.5S14.5 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14c2.8.2 5 2.3 5 5"/>', ins: '<path d="M7 4h10l-1 4H8z"/><path d="M8 8l1.2 12h5.6L16 8"/><path d="M10 13h4"/>', eq: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', chev: '<path d="M9 6l6 6-6 6"/>', lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>' };
const ic166 = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO166[k] || ''}</svg>`;
const q166 = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
function cifra166(v, d) { return num(redondear(v, d == null ? 2 : d)); }
function jorTxt166(c) { return cifra166(c, 3) + (Math.abs(c - 1) < 1e-9 ? ' jornal' : ' jornales'); }
function hhmm166(h) { const m = Math.round(n0(h) * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
function hTxt166(h) { return h == null ? '—' : durTxt159(h * 60); }
function sec166(n, ico, titulo, sub, cuerpo, extra) { return `<section class="pl-s pl166-s ${extra || ''}"><h3><i>${n}</i>${titulo}<small>${sub}</small></h3>${cuerpo}</section>`; }

function pintar166() { const w = document.getElementById('pl159'); if (!w || !PL) return; if (PL.v !== 166) { nuevaPL166(); }
  const sc = w.querySelector('.pl-b') ? w.querySelector('.pl-b').scrollTop : 0; const P = procDe166(PL.proc); const L = lotes166(); const Ls = lotesSel166(); const T = totales166(); const A = alertas166(); const hj = hj166();
  const ya = new Set(PL.personas.map(p => p.pid)); const filtro = normalizar(PL.filtro || ''); const disp = personasCosecha().filter(x => !ya.has(x.pid) && (!filtro || normalizar(x.nombre).includes(filtro)));
  const a = mins159(PL.hIni), b = mins159(PL.hFin); const span = a != null && b != null && b > a ? b - a : null; const pz = span != null ? pausaDentro159(PL.pausas, PL.hIni, PL.hFin) : 0;
  const rec = recientes166().filter(k => k !== PL.proc); const haSel = Ls.reduce((s, l) => s + n0(l.hectareas), 0); const plSel = Ls.reduce((s, l) => s + plantasL142(l), 0);
  const todaFinca = L.length && Ls.length === L.length;
  const vjs = [...new Set(PL.personas.map(p => vjPers166(p)))]; const vjRef = PL.vj != null && PL.vj !== '' ? n0(PL.vj) : (vjs.length === 1 ? vjs[0] : (() => { try { return valorLaborDe120(null, PL.tipo); } catch (e) { return cfgL159().valorJornal; } })());
  const vjFuente = PL.vj != null && PL.vj !== '' ? 'escrito para esta labor' : vjs.length > 1 ? 'cada persona con su tarifa' : (() => { try { const t0 = PL.personas[0] && trabajadorDePersonaSinCrear(PL.personas[0].pid); if (t0 && t0.tarifasLabor120 && n0(t0.tarifasLabor120[PL.tipo])) return 'tarifa propia de ' + t0.nombre.split(' ')[0]; if (n0(tarLabor120()[PL.tipo])) return 'tarifa de la finca para esta labor'; } catch (e) {} return 'jornal de la finca'; })();

  /* 01 · La labor */
  const s1 = sec166('01', 'labor', 'Qué labor hizo', 'Al elegirla se llenan los insumos, las herramientas y la protección. Todo se puede cambiar.', `
    <button type="button" class="pl166-proc ${P ? 'on' : ''}" onclick="abrirPk166()">${ic166('labor')}<span><small>${P ? esc(P.grupo || 'Labor') : 'Procedimiento'}</small><b>${P ? esc(P.nombre) : 'Elegir la labor'}</b><em>${P ? esc(llenaTxt166(P)) : 'Fertilización, guadaña, fumigación, poda…'}</em></span>${ic166('chev')}</button>
    ${!P && rec.length ? `<div class="pl166-rec"><small>Las últimas</small><div class="pl-chips">${rec.map(k => `<button type="button" onclick="elegirProc166('${q166(k)}')">${esc(procDe166(k).nombre)}</button>`).join('')}</div></div>` : ''}
    <div class="pl-f2"><label class="f">Fecha<input type="date" value="${esc(PL.fecha)}" max="${hoyLocal()}" onchange="PL.fecha=this.value;guardarBorr166();pintar166()"></label><label class="f">Responsable<select onchange="PL.resp=this.value;guardarBorr166()"><option value="">Sin indicar</option>${personasCosecha().map(x => `<option ${PL.resp === x.nombre ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label></div>
    ${PL.pasos.length ? `<div class="pl166-pasos ${PL.verPasos ? 'ab' : ''}"><button type="button" class="link" onclick="PL.verPasos=!PL.verPasos;guardarBorr166();pintar166()">${PL.verPasos ? 'Ocultar los pasos' : 'Ver los ' + PL.pasos.length + ' pasos de la plantilla'}</button>${PL.verPasos ? `<ol>${PL.pasos.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}</div>` : ''}`);

  /* 02 · Dónde */
  const s2 = sec166('02', 'lote', 'Dónde', 'Uno o varios lotes, o toda la finca. El costo se carga a cada lote.', `
    <div class="pl-lotes pl166-lotes">${L.map(l => { const on = PL.donde !== 'general' && PL.lotesSel.includes(l.id); return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" onclick="lote166('${l.id}')"><i class="pl166-ck">${on ? ic166('ok') : ''}</i><b>${esc(cor166(l))}</b><span>${esc(l.nombre !== cor166(l) ? l.nombre : (variedadesTxt159(l) || ''))}</span><span>${n0(l.hectareas) ? nf145(n0(l.hectareas), 2) + ' ha' : ''}${plantasL142(l) ? ' · ' + num(plantasL142(l)) + ' pl' : ''}</span></button>`; }).join('')}</div>
    <div class="pl-chips"><button type="button" class="${todaFinca && PL.donde !== 'general' ? 'on' : ''}" onclick="PL.donde='lotes';PL.lotesSel=${todaFinca ? '[]' : 'lotes166().map(l=>l.id)'};guardarBorr166();pintar166()">Toda la finca</button><button type="button" class="${PL.donde === 'general' ? 'on' : ''}" onclick="PL.donde=PL.donde==='general'?'lotes':'general';guardarBorr166();pintar166()">General, sin lote</button></div>
    ${Ls.length ? `<p class="pl166-sum"><b>${Ls.length} ${Ls.length === 1 ? 'lote' : 'lotes'}</b> · ${nf145(haSel, 3)} ha${plSel ? ' · ' + num(plSel) + ' plantas' : ''}${Ls.length > 1 ? ' · las horas y los insumos se reparten por lote' : ''}</p>` : PL.donde === 'general' ? '<p class="pl166-sum">Queda como gasto general de la finca, sin cargarlo a un lote.</p>' : ''}`);

  /* 03 · Horario y pago */
  const s3 = sec166('03', 'reloj', 'Horario y pago', `El jornal es de ${num(hj)} h: quien trabaja menos se le paga proporcional a sus horas.`, `
    <div class="pl-vivo">${PL.enCurso ? `<span class="pl-dot"></span><b>Jornada en curso</b><span>desde las ${esc(txtHora159(PL.hIni))}</span>${PL.enCurso.pausa ? `<button type="button" class="btn primary small" onclick="finPausaPL159()">Terminar la pausa</button>` : `<button type="button" class="btn ghost small" onclick="pausaYaPL159()">Pausa ahora</button>`}<button type="button" class="btn primary small" onclick="terminarPL159()">Terminar ahora</button>` : `<button type="button" class="btn primary small" onclick="empezarPL159()">Empezar la jornada ahora</button><span>o escriba las horas</span>`}</div>
    <div class="pl-f2"><label class="f">Hora inicial<input type="time" value="${esc(PL.hIni)}" onchange="PL.hIni=this.value;guardarBorr166();pintar166()"></label><label class="f">Hora final<input type="time" value="${esc(PL.hFin)}" onchange="PL.hFin=this.value;guardarBorr166();pintar166()"></label></div>
    ${lineaPL159()}
    <div class="pl-pz">${(PL.pausas || []).map(p => `<div class="pl-pzi"><select onchange="pausaPL159('${p.id}','t',this.value)">${['Media mañana', 'Almuerzo', 'Media tarde', 'Hidratación', 'Lluvia', 'Otra'].map(t => `<option ${p.t === t ? 'selected' : ''}>${t}</option>`).join('')}</select><input type="time" value="${esc(p.ini || '')}" onchange="pausaPL159('${p.id}','ini',this.value)"><span>a</span><input type="time" value="${esc(p.fin || '')}" onchange="pausaPL159('${p.id}','fin',this.value)"><b>${durTxt159(Math.max(0, (mins159(p.fin) || 0) - (mins159(p.ini) || 0)))}</b><button type="button" class="pl-x" onclick="PL.pausas=PL.pausas.filter(x=>x.id!=='${p.id}');guardarBorr166();pintar166()" aria-label="Quitar la pausa">×</button></div>`).join('')}
      <div class="pl-chips">${PAUSAS159.filter(([t]) => !PL.pausas.some(p => p.t === t)).map(([t, a2, b2]) => `<button type="button" onclick="PL.pausas.push({id:uid('pz'),t:'${t}',ini:'${a2}',fin:'${b2}'});guardarBorr166();pintar166()">+ ${t}</button>`).join('')}<button type="button" onclick="PL.pausas.push({id:uid('pz'),t:'Otra',ini:'10:00',fin:'10:15'});guardarBorr166();pintar166()">+ Otra pausa</button></div></div>
    <div class="pl-dl"><div><small>Jornada</small><b>${durTxt159(span)}</b></div><div><small>Pausas</small><b>${durTxt159(pz)}</b></div><div><small>Trabajo efectivo</small><b>${span != null ? durTxt159(span - pz) : '—'}</b></div><div><small>Equivale a</small><b>${span != null ? jorTxt166(Math.min(1, (span - pz) / 60 / hj)) : '—'}</b></div></div>
    <div class="pl-seg pl-seg-l">${[['jornal', 'Jornal según las horas'], ['contrato', 'Por contrato']].map(([k, t]) => `<button type="button" class="${PL.forma === k ? 'on' : ''}" onclick="PL.forma='${k}';guardarBorr166();pintar166()">${t}</button>`).join('')}</div>
    <div class="pl-f2">${PL.forma === 'contrato' ? `<label class="f">Unidad<select onchange="PL.unidad=this.value;guardarBorr166();pintar166()">${UNIDADES109.filter(u => u !== 'jornal').map(u => `<option ${PL.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label><label class="f">Valor por ${esc(PL.unidad)} ($)<input type="text" inputmode="numeric" value="${PL.valorUnit || ''}" oninput="PL.valorUnit=n0(this.value.replace(/\\D/g,''));guardarBorr166();tot166()"></label>`
      : `<label class="f">Valor del jornal ($)<input type="text" inputmode="numeric" value="${vjRef ? num(vjRef) : ''}" oninput="PL.vj=this.value.replace(/\\D/g,'')===''?null:n0(this.value.replace(/\\D/g,''));PL.vjTocado=PL.vj!=null;guardarBorr166();tot166()"></label><div class="f pl-ref"><small>De dónde sale</small><b id="pl166-vjf">${esc(vjFuente)}</b><span>La hora vale ${fmt(Math.round(vjRef / hj))}${PL.vj != null && PL.vj !== '' ? ` · <button type="button" class="link" onclick="PL.vj=null;PL.vjTocado=false;guardarBorr166();pintar166()">volver a la tarifa</button>` : ''}</span></div>`}</div>`);

  /* 04 · Quién trabajó */
  const varios = Ls.length > 1;
  const fila = p => { const k = costo166(p); const propio = !!(p.ent || p.sal); const com = comida166(p, k); const idsP = lotesPers166(p).map(l => l && l.id);
    return `<article class="pl-p pl166-p"><header>${typeof avatar32 === 'function' ? avatar32({ nombre: p.nombre, fotoId: p.fotoId }) : ''}<b>${esc(p.nombre)}</b><button type="button" class="pl-x" onclick="quitarPL159('${p.id}')" aria-label="Quitar a ${esc(p.nombre)}">×</button></header>
      <div class="pl-ph"><button type="button" class="link" onclick="const p=persPL159('${p.id}');if(p.ent||p.sal){p.ent=null;p.sal=null}else{p.ent=PL.hIni;p.sal=PL.hFin}guardarBorr166();pintar166()">${propio ? 'Horario propio · usar el de la cuadrilla' : 'Horario de la cuadrilla · cambiar el suyo'}</button>${propio ? `<label>Entró<input type="time" value="${esc(p.ent || '')}" onchange="persPL159('${p.id}').ent=this.value;guardarBorr166();pintar166()"></label><label>Salió<input type="time" value="${esc(p.sal || '')}" onchange="persPL159('${p.id}').sal=this.value;guardarBorr166();pintar166()"></label>` : `<span>${esc(txtHora159(PL.hIni))} a ${esc(txtHora159(PL.hFin))}</span>`}</div>
      ${varios ? `<div class="pl166-pl"><small>Dónde trabajó</small>${Ls.map(l => { const on = idsP.includes(l.id); const f = k.filas.find(x => x.l && x.l.id === l.id); return `<div class="pl166-plr ${on ? 'on' : ''}"><button type="button" class="pl166-plb" aria-pressed="${on}" onclick="lotePers166('${p.id}','${l.id}')"><i class="pl166-ck">${on ? ic166('ok') : ''}</i>${esc(cor166(l))}</button>${on ? `<label><input type="text" inputmode="decimal" value="${f && f.man ? hhmm166(f.h) : ''}" placeholder="${f ? hhmm166(f.h) : ''}" aria-label="Horas en ${esc(cor166(l))}" onchange="horasLote166('${p.id}','${l.id}',this.value)"><span>h</span></label><em data-pl166="${p.id}:${l.id}">${f ? fmt(f.costo) : ''}</em>` : '<span class="pl166-no">no trabajó aquí</span>'}</div>`; }).join('')}${p.hl && Object.keys(p.hl).length ? `<button type="button" class="link" onclick="persPL159('${p.id}').hl={};guardarBorr166();pintar166()">Repartir otra vez por área</button>` : ''}</div>` : ''}
      <div class="pl-pk pl166-pk"><div><small>Horas trabajadas</small><b>${hTxt166(k.hT)}</b></div>${PL.forma === 'contrato' ? `<div><small>${esc(plural109(PL.unidad, 2))} hechos</small><input type="text" inputmode="decimal" value="${p.cantU || ''}" placeholder="0" oninput="persPL159('${p.id}').cantU=n0(this.value.replace(',','.'));guardarBorr166();tot166()"></div>`
        : `<div><small>Se paga</small><span class="pl-seg">${[[null, 'Por horas'], [0.5, '½'], [1, '1'], [1.5, '1½']].map(([v, t]) => `<button type="button" class="${(p.cant == null && v == null) || (p.cant != null && n0(p.cant) === v) ? 'on' : ''}" onclick="persPL159('${p.id}').cant=${v == null ? 'null' : v};guardarBorr166();pintar166()">${t}</button>`).join('')}</span></div>`}<div><small>Pago</small><b class="pl-pago" data-pl="${p.id}">${fmt(k.costo)}</b></div></div>
      ${PL.forma !== 'contrato' ? `<p class="pl166-eq" data-ple="${p.id}">${jorTxt166(k.cant)} × ${fmt(k.vu)}${k.auto ? ' · ' + hTxt166(k.hT) + ' de ' + num(hj) + ' h' : ' · escrito a mano'}${k.extra ? ' · ' + hTxt166(k.extra) + ' más de la jornada, sin pago extra' : ''}</p>` : ''}
      ${com && com.hay ? `<div class="pl166-com"><small>Comida (${com.modo === 'descuento' ? 'se le descuenta' : 'se le paga en dinero'})</small><span class="pl-seg">${[['', 'Por horas'], ['dia', 'Día completo'], ['no', 'No comió']].map(([v, t]) => `<button type="button" class="${(p.comida || '') === v ? 'on' : ''}" onclick="persPL159('${p.id}').comida='${v}';guardarBorr166();pintar166()">${t}</button>`).join('')}</span><b>${com.v ? (com.modo === 'descuento' ? '−' : '+') + fmt(com.v) : '$0'}</b></div>` : ''}
      <input class="pl-obs" placeholder="Nota sobre ${esc(p.nombre)} (opcional)" value="${esc(p.obs || '')}" oninput="persPL159('${p.id}').obs=this.value;guardarBorr166()"></article>`; };
  const s4 = sec166('04', 'gente', 'Quién trabajó', varios ? 'Marque en qué lotes trabajó cada persona. Sus horas se reparten según el área, o escríbalas.' : 'Toque para agregar; puede agregar varias de una vez.', `
    <div class="pl-ps">${PL.personas.map(fila).join('')}</div>
    <div class="pl-pick"><input type="search" placeholder="Buscar persona" value="${esc(PL.filtro || '')}" oninput="PL.filtro=this.value;pintar166();const i=document.querySelector('#pl159 .pl-pick input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}"><button type="button" class="btn ghost small" onclick="personaNueva159('pl')">+ Persona nueva</button></div>
    <div class="pl-people">${disp.map(x => `<button type="button" onclick="agregarPL159('${x.pid}')">${typeof avatar32 === 'function' ? avatar32({ nombre: x.nombre, fotoId: x.t && x.t.fotoId }) : ''}<span>${esc(x.nombre)}</span>${x.nomina ? '<em>Nómina</em>' : ''}</button>`).join('') || '<span class="hint">Ya están todos.</span>'}</div>`);

  /* 05 · Insumos */
  const s5 = sec166('05', 'ins', 'Insumos', P && !P._suelta ? 'Con la dosis de la plantilla para ' + (Ls.length ? (Ls.length === 1 ? cor166(Ls[0]) : Ls.length + ' lotes') : 'la finca') + '. Cambie la cantidad o el precio si fue distinto.' : 'Lo que se aplicó y cuánto costó.', `
    <div class="pl166-ins">${T.I.length || PL.insumos.length ? PL.insumos.map((i, k) => { const c = insCalc166(i); const st = (() => { try { const it = itemDe80(i.nombre); if (!it) return null; const E = existencias80()[it.id]; return E ? { q: E.q, u: it.unidad || i.unidad } : null; } catch (e) { return null; } })();
      return `<div class="pl166-ir"><div class="pl166-in"><input value="${esc(i.nombre || '')}" placeholder="Producto" aria-label="Producto" onchange="PL.insumos[${k}].nombre=this.value;PL.insumos[${k}].man=true;guardarBorr166();pintar166()"><button type="button" class="pl-x" onclick="PL.insumos.splice(${k},1);guardarBorr166();pintar166()" aria-label="Quitar el insumo">×</button></div>
        ${i.auto && i.src ? `<p class="pl166-ds"><em>De la plantilla</em>${esc(dosisTxt166(i.src))}</p>` : ''}<div class="pl166-iq"><label><small>Cantidad</small><span><input type="text" inputmode="decimal" value="${i.q != null && i.q !== '' ? cifra166(n0(i.q), 3) : ''}" placeholder="${c.qAuto ? cifra166(c.qAuto, 2) : '0'}" onchange="PL.insumos[${k}].q=this.value.trim()===''?null:n0(this.value.replace(',','.'));guardarBorr166();pintar166()"><input class="pl166-u" value="${esc(i.unidad || '')}" placeholder="kg" aria-label="Unidad" onchange="PL.insumos[${k}].unidad=this.value;guardarBorr166()"></span></label><label><small>Precio por ${esc(i.unidad || 'unidad')}</small><input type="text" inputmode="numeric" value="${i.pu != null && i.pu !== '' ? num(Math.round(n0(i.pu))) : ''}" placeholder="${c.puAuto ? num(Math.round(c.puAuto)) : '0'}" onchange="PL.insumos[${k}].pu=this.value.replace(/\\D/g,'')===''?null:n0(this.value.replace(/\\D/g,''));guardarBorr166();pintar166()"></label><div><small>Costo</small><b>${fmt(c.v)}</b></div></div>
        ${c.sinDosis ? '<p class="pl166-av">La plantilla no trae la dosis: escriba la cantidad que aplicó.</p>' : ''}${Ls.length > 1 && c.q ? `<p class="pl166-rep">${c.reparto.map(r => '<span>' + esc(cor166(r.l)) + ' ' + cifra166(r.q, 2) + ' ' + esc(i.unidad || '') + '</span>').join('')}</p>` : ''}${st ? `<p class="pl166-st ${st.q >= c.q ? 'ok' : ''}">En bodega ${cifra166(st.q, 1)} ${esc(st.u || '')}${st.q < c.q ? ': no alcanza' : ': se descuenta al guardar'}</p>` : ''}</div>`; }).join('') : '<p class="pl166-vac">Sin insumos. Si solo fue mano de obra, déjelo así.</p>'}</div>
    <div class="pl-chips"><button type="button" onclick="PL.insumos.push({id:uid('in'),nombre:'',unidad:'kg',q:null,pu:null,man:true});guardarBorr166();pintar166();setTimeout(()=>{const f=document.querySelectorAll('#pl159 .pl166-ir .pl166-in input');if(f.length)f[f.length-1].focus()},30)">+ Otro insumo</button></div>
    <div class="pl-f2"><label class="f">Carencia (días sin cosechar)<input type="text" inputmode="numeric" value="${esc(PL.carencia || '')}" oninput="PL.carencia=this.value;guardarBorr166()"></label><label class="f">Nota del día<input value="${esc(PL.nota || '')}" placeholder="Ej. calles 1 a 40" oninput="PL.nota=this.value;guardarBorr166()"></label></div>`);

  /* 06 · Herramientas y protección */
  const chipsEq = (lista, key) => lista.map((x, k) => `<button type="button" class="${x.ok ? 'on' : ''}" aria-pressed="${!!x.ok}" onclick="PL.${key}[${k}].ok=!PL.${key}[${k}].ok;guardarBorr166();pintar166()"><i class="pl166-ck">${x.ok ? ic166('ok') : ''}</i>${esc(x.n)}</button>`).join('');
  const s6 = PL.herr.length || PL.epp.length || P ? sec166('06', 'eq', 'Herramientas y protección', 'Lo que se llevó al campo. Queda anotado en la labor; desmarque lo que no se usó.', `
    ${PL.herr.length ? `<small class="pl-l">Herramientas</small><div class="pl166-eqs">${chipsEq(PL.herr, 'herr')}</div>` : ''}
    ${PL.epp.length ? `<small class="pl-l">Protección y seguridad</small><div class="pl166-eqs">${chipsEq(PL.epp, 'epp')}</div>` : ''}
    <div class="pl-chips"><button type="button" onclick="const n=prompt('Herramienta o elemento');if(n&&n.trim()){PL.herr.push({n:n.trim(),ok:true});guardarBorr166();pintar166()}">+ Herramienta</button><button type="button" onclick="const n=prompt('Elemento de protección');if(n&&n.trim()){PL.epp.push({n:n.trim(),ok:true});guardarBorr166();pintar166()}">+ Protección</button></div>`) : '';

  w.innerHTML = `<div class="pl-w"><header class="pl-h"><button type="button" class="pl-cl" onclick="cerrarPL159()" aria-label="Cerrar">×</button><div><small>Registrar labor</small><h2>${esc(PL.nombre || 'Labor nueva')}</h2><span>${esc(PL.donde === 'general' ? 'General' : Ls.length ? (todaFinca && Ls.length > 1 ? 'Toda la finca' : Ls.map(corto152).join(', ')) : 'Sin lote')} · ${esc(txtFecha159(PL.fecha))} · ${PL.personas.length} ${PL.personas.length === 1 ? 'persona' : 'personas'}</span></div><button type="button" class="pl-desc" onclick="if(confirm('¿Descartar esta labor sin guardar?')){try{localStorage.removeItem(PL166_BORR)}catch(e){};cerrarPL159()}">Descartar</button></header>
    <div class="pl-b">${s1}${s2}${s3}${s4}${s5}${s6}<section class="pl-s pl-res pl166-res" id="pl-res">${resumen166(T)}</section></div>
    <footer class="pl-f"><div><b id="pl-tot">${fmt(T.total)}</b><span id="pl-sub">${sub166(T)}</span>${A.length ? `<em id="pl-al">${esc(A[0])}</em>` : '<em id="pl-al" hidden></em>'}</div><button type="button" class="btn primary" onclick="guardar166()" ${A.length ? 'disabled' : ''}>Guardar</button></footer>
    ${L166.pk ? pk166() : ''}</div>`;
  const nb = w.querySelector('.pl-b'); if (nb) nb.scrollTop = sc; try { realzar159(); } catch (e) {} if (L166.pk) { const i = w.querySelector('.pl166-pkq'); if (i && L166.pk.foco) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }
function sub166(T) { return PL.personas.length + ' pers. · ' + durTxt159(T.hs * 60) + (PL.forma !== 'contrato' && T.jor ? ' · ' + jorTxt166(T.jor) : '') + (T.porHa ? ' · ' + fmt(T.porHa) + '/ha' : ''); }
function resumen166(T) { const Ls = lotesSel166(); const prev = labores.filter(l => (l.proc166 ? l.proc166 === PL.proc : l.tipo === PL.tipo) && l.fecha < PL.fecha && (!Ls.length || Ls.some(x => x.id === l.loteId))).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
  let com = ''; try { let dsc = 0, din = 0; PL.personas.forEach(p => { const c = comida166(p); if (c && c.v) { if (c.modo === 'descuento') dsc += c.v; else din += c.v; } }); const X = []; if (dsc) X.push('se descuentan ' + fmt(dsc) + ' de comida'); if (din) X.push('se suman ' + fmt(din) + ' de comida en dinero'); if (X.length) com = `<p class="pl-nota pg164-al">Al pagar ${X.join(' y ')}, según el acuerdo de cada persona.</p>`; } catch (e) {}
  return `<h3><i>·</i>Costo por lote</h3>
    <div class="pl-rk"><div><small>Mano de obra</small><b>${fmt(T.mo)}</b></div><div><small>Insumos</small><b>${fmt(T.ins)}</b></div><div><small>${PL.forma === 'contrato' ? 'Horas-persona' : 'Jornales'}</small><b>${PL.forma === 'contrato' ? cifra166(T.hs, 1) : cifra166(T.jor, 2)}</b></div><div><small>Costo por hectárea</small><b>${T.porHa ? fmt(T.porHa) : '—'}</b></div></div>
    ${T.porLote.length > 1 || (T.porLote[0] && T.porLote[0].l) ? `<div class="pl166-tl" role="table"><div class="pl166-tr th" role="row"><span>Lote</span><span>Horas</span><span>Mano de obra</span><span>Insumos</span><span>Total</span></div>${T.porLote.map(r => `<div class="pl166-tr" role="row"><span><b>${esc(r.l ? cor166(r.l) : 'General')}</b><small>${r.np} ${r.np === 1 ? 'persona' : 'personas'}${r.porHa ? ' · ' + fmt(r.porHa) + '/ha' : ''}</small></span><span>${hTxt166(r.h)}</span><span>${fmt(r.mo)}</span><span>${fmt(r.ins)}</span><span><b>${fmt(r.total)}</b></span></div>`).join('')}</div>` : ''}
    ${com}<p class="pl-nota">${prev ? `La vez anterior fue el ${esc(fechaCorta(prev.fecha))}${prev.loteId ? ' en ' + esc(cor166(lotes.find(x => x.id === prev.loteId))) : ''}.` : PL.proc ? 'Es la primera vez que se registra esta labor.' : ''} Se guarda una labor por persona y por lote, con sus horas y su pago, y cada insumo en su lote.</p>`; }
function tot166() { if (!PL) return; const T = totales166(); const s = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; }; s('pl-tot', fmt(T.total)); s('pl-sub', sub166(T));
  T.T.forEach(x => { const e = document.querySelector('[data-pl="' + x.p.id + '"]'); if (e) e.textContent = fmt(x.c.costo); const q = document.querySelector('[data-ple="' + x.p.id + '"]'); if (q) q.textContent = jorTxt166(x.c.cant) + ' × ' + fmt(x.c.vu) + (x.c.auto ? ' · ' + hTxt166(x.c.hT) + ' de ' + num(hj166()) + ' h' : ' · escrito a mano'); x.c.filas.forEach(f => { if (!f.l) return; const y = document.querySelector('[data-pl166="' + x.p.id + ':' + f.l.id + '"]'); if (y) y.textContent = fmt(f.costo); }); });
  const r = document.getElementById('pl-res'); if (r) r.innerHTML = resumen166(T); const A = alertas166(); const al = document.getElementById('pl-al'); if (al) { al.textContent = A[0] || ''; al.hidden = !A.length; } const g = document.querySelector('#pl159 .pl-f .btn.primary'); if (g) g.disabled = !!A.length; }
function lote166(id) { if (PL.donde === 'general') { PL.donde = 'lotes'; PL.lotesSel = []; } const i = PL.lotesSel.indexOf(id); if (i >= 0) PL.lotesSel.splice(i, 1); else PL.lotesSel.push(id);
  const orden = lotes166().map(l => l.id); PL.lotesSel.sort((a, b) => orden.indexOf(a) - orden.indexOf(b)); PL.personas.forEach(p => { if (Array.isArray(p.lotes)) { if (i < 0) p.lotes.push(id); else p.lotes = p.lotes.filter(x => x !== id); } if (p.hl) delete p.hl[id]; }); guardarBorr166(); pintar166(); }
function lotePers166(pid, lid) { const p = persPL159(pid); if (!p) return; const todos = lotesSel166().map(l => l.id); const cur = Array.isArray(p.lotes) ? p.lotes.slice() : todos.slice(); const i = cur.indexOf(lid); if (i >= 0) cur.splice(i, 1); else cur.push(lid);
  p.lotes = todos.every(x => cur.includes(x)) ? null : cur; if (p.hl && i >= 0) delete p.hl[lid]; guardarBorr166(); pintar166(); }
function horasLote166(pid, lid, v) { const p = persPL159(pid); if (!p) return; p.hl = p.hl || {}; const t = String(v || '').trim().replace(',', '.'); if (t === '') delete p.hl[lid]; else { const m = /^(\d{1,2}):(\d{2})$/.exec(t); p.hl[lid] = m ? +m[1] + +m[2] / 60 : Math.max(0, n0(t)); } guardarBorr166(); pintar166(); }

/* ---------- Hoja para elegir el procedimiento ---------- */
function abrirPk166() { L166.pk = { q: '', foco: !matchMedia('(pointer:coarse)').matches }; pintar166(); }
function pk166() { const q = normalizar(L166.pk.q || ''); const P = procs166(); const vis = P.filter(t => !q || normalizar(t.p.nombre + ' ' + (t.p.tipo || '') + ' ' + (t.p.grupo || '')).includes(q)); const rec = recientes166();
  const grupos = ORDEN_G164.concat(['Otras labores']).filter(g => vis.some(t => (t.p.grupo || 'Otro') === g)); const item = t => `<button type="button" class="pl166-pki ${PL.proc === t.key ? 'on' : ''}" onclick="elegirProc166('${q166(t.key)}')"><span><b>${esc(t.p.nombre)}</b><small>${t.mia ? '<em>Suya</em>' : ''}${esc(llenaTxt166(t.p))}</small></span>${PL.proc === t.key ? ic166('ok') : ic166('chev')}</button>`;
  return `<div class="pl166-pkw" onclick="if(event.target===this){L166.pk=null;pintar166()}"><div class="pl166-pkb" role="dialog" aria-label="Elegir la labor"><header><b>¿Qué labor hizo?</b><button type="button" class="pl-x" onclick="L166.pk=null;pintar166()" aria-label="Cerrar">×</button></header>
    <label class="pl166-pks">${ic166('lupa')}<input class="pl166-pkq" type="search" placeholder="Buscar: fertilización, guadaña, poda…" value="${esc(L166.pk.q || '')}" oninput="L166.pk.q=this.value;L166.pk.foco=true;pintar166()"></label>
    <div class="pl166-pkl">${!q && rec.length ? `<h4>Las últimas</h4>${rec.map(k => P.find(t => t.key === k)).filter(Boolean).map(item).join('')}` : ''}${grupos.map(g => `<h4>${esc(g)}</h4>${vis.filter(t => (t.p.grupo || 'Otro') === g).map(item).join('')}`).join('') || '<p class="pl166-vac">Ninguna labor coincide. Pruebe con otra palabra.</p>'}</div></div></div>`; }

/* ---------- Guardar: una labor por persona y por lote, y cada insumo en su lote ---------- */
function guardar166() { const A = alertas166(); if (A.length) { toast(A[0], 'err'); return; } const jid = uid('jl'); const ahora = ahoraISO(); const nuevas = []; const P = procDe166(PL.proc) || {};
  const herr = PL.herr.filter(x => x.ok).map(x => x.n), epp = PL.epp.filter(x => x.ok).map(x => x.n); const lotesTxt = lotesSel166().map(l => l.id);
  PL.personas.forEach(p => { const t = trabajadorDePersona(p.pid); if (!t) return; const k = costo166(p); const ini = p.ent || PL.hIni, fin = p.sal || PL.hFin; const pzm = pausaDentro159(PL.pausas, ini, fin);
    const filas = k.filas.filter(f => f.h > 1e-9 || k.filas.length === 1); const cT = filas.reduce((s, f) => s + f.cant, 0) || 1;
    const comDia = p.comida === 'no' ? 0 : p.comida === 'dia' ? 1 : null; const com = comida166(p, k); const comV = com && com.v ? reparto166(com.v, filas.map(f => f.cant)) : null;
    filas.forEach((f, fi) => { const contrato = PL.forma === 'contrato'; const cant = k.vu ? Math.round(f.costo / k.vu * 1e6) / 1e6 : redondear(f.cant, 6);
      const lb = { id: uid('lb'), jornadaLaborId: jid, porPersona: true, trabajadorId: t.id, responsable: t.nombre, fecha: PL.fecha, tipo: PL.tipo, proc166: PL.procBase || (PL.proc === 'tmp164' ? null : PL.proc), procedimiento: PL.nombre, loteId: f.l ? f.l.id : null, lotesJornada166: lotesTxt,
        forma: contrato ? 'contrato' : 'jornal', formaPago159: contrato ? 'contrato' : 'horas', unidad: contrato ? PL.unidad : 'jornal', cantidad: cant, valorUnit: k.vu, costo: f.costo, manoObra: f.costo,
        horaInicio: ini, horaFin: fin, pausas: (PL.pausas || []).map(x => ({ t: x.t, ini: x.ini, fin: x.fin })), pausaMin: Math.round(pzm), horas: redondear(f.h, 2), horasDia166: k.h != null ? redondear(k.h, 2) : null, horasJornal166: hj166(), jornalAuto166: k.auto,
        insumo: '', nota: (p.obs || '').trim(), notaDia: (PL.nota || '').trim(), supervisor: PL.resp || '', herr166: herr, epp166: epp, creado: ahora };
      if (comV && com.valorDia) lb.comidaDias166 = Math.round(comV[fi] / com.valorDia * 1e6) / 1e6; else if (comDia != null) lb.comidaDias166 = redondear(comDia * f.cant / cT, 6); labores.push(lb); nuevas.push(lb); }); });
  PL.insumos.filter(i => (i.nombre || '').trim()).forEach(i => { const c = insCalc166(i); if (!(c.q > 0) && !(c.v > 0)) return; const vs = reparto166(c.v, c.reparto.map(r => r.q)); c.reparto.forEach((r, ri) => { if (!(r.q > 1e-9) && c.reparto.length > 1) return; const v = vs[ri]; const q = redondear(r.q, 3);
    const lb = { id: uid('lb'), jornadaLaborId: jid, fecha: PL.fecha, tipo: PL.tipo, proc166: PL.procBase || (PL.proc === 'tmp164' ? null : PL.proc), procedimiento: PL.nombre, loteId: r.l ? r.l.id : null, lotesJornada166: lotesTxt, insumo: i.nombre.trim(), invCant: q, cantidad: num(q) + (i.unidad ? ' ' + i.unidad : ''), unidadInsumo: i.unidad || '', precioUnit166: Math.round(c.pu),
      insumos159: [{ nombre: i.nombre.trim(), cantidad: num(q) + (i.unidad ? ' ' + i.unidad : ''), costo: v }], insumosCosto: v, costo: v, carencia: n0(PL.carencia) || null, responsable: PL.resp || '', nota: (PL.nota || '').trim(), creado: ahora };
    labores.push(lb); nuevas.push(lb); }); });
  if (!nuevas.length) { toast('No se pudo guardar ninguna labor.', 'err'); return; } const T = totales166();
  try { nuevas.forEach(lb => registrarCambio('labor', lb.id, (lb.procedimiento || lb.tipo) + ' · ' + (lb.porPersona ? lb.responsable : lb.insumo) + ' · ' + nombreLote(lb.loteId), 'Creación', (lb.porPersona ? (lb.horaInicio + '–' + lb.horaFin + ' (' + num(lb.horas || 0) + ' h en este lote, ' + num(lb.cantidad) + ' jornal) · ') : '') + fmt(lb.costo), { loteId: lb.loteId })); } catch (e) {}
  try { localStorage.removeItem(PL166_BORR); } catch (e) {} guardarEstado(); cerrarPL159(); try { renderTodo(); } catch (e) {}
  const nl = T.porLote.filter(r => r.l).length; toast(PL.nombre + ' guardada: ' + PL.personas.length + (PL.personas.length === 1 ? ' persona' : ' personas') + ', ' + fmt(T.total) + (nl ? (nl === 1 ? ' en ' + cor166(T.porLote[0].l) : ' en ' + nl + ' lotes') : ''), 'ok'); PL = null; }

/* ---------- La comida marcada a mano (día completo o ninguna) manda sobre las horas ---------- */
(function () { if (typeof diasLab164 !== 'function') return; const _d = diasLab164; diasLab164 = function (l) { if (l && l.comidaDias166 != null) return Math.max(0, n0(l.comidaDias166)); return _d.apply(this, arguments); }; })();

/* ---------- La planilla nueva toma el lugar de la anterior en todas las puertas ---------- */
(function () {
  abrirPlanillaLabor159 = function (o) { abrirPlanilla166(o); };
  pintarPL159 = function () { if (PL && PL.v === 166) return pintar166(); };
  guardarBorr159 = function () { guardarBorr166(); };
  totPL159 = function () { if (PL && PL.v === 166) tot166(); };
  guardarPL159 = function () { guardar166(); };
  setPL159 = function (k, v, sin) { PL[k] = v; guardarBorr166(); if (sin) tot166(); else pintar166(); };
  const _ag = agregarPL159; agregarPL159 = function (pid, sin) { if (!PL || PL.v !== 166) return _ag.apply(this, arguments); if (PL.personas.some(p => p.pid === pid)) return; const x = personasCosecha().find(y => y.pid === pid); if (!x) return;
    PL.personas.push({ id: uid('pp'), pid, nombre: x.nombre, fotoId: x.t && x.t.fotoId, ent: null, sal: null, cant: null, cantU: 0, lotes: null, hl: {}, comida: '', obs: '' }); if (!sin) { guardarBorr166(); pintar166(); } };
  const _cl = cerrarPL159; cerrarPL159 = function () { L166.pk = null; return _cl.apply(this, arguments); };
  try { nuevaLabor70 = function (tipo) { abrirPlanilla166(tipo ? { tipo } : null); }; } catch (e) {}
  try { registrarTipo70 = function (t) { abrirPlanilla166(t ? { tipo: t } : null); }; } catch (e) {}
  try { abrirLabor23 = function () { abrirPlanilla166(); }; } catch (e) {}
  try { const _f = formLabor109; formLabor109 = function (id) { if (id) return _f.apply(this, arguments); const ref = typeof LQ109 !== 'undefined' && LQ109.corte === 'definitiva' ? LQ109.ref : null; abrirPlanilla166(ref ? { persona: ref } : null); }; } catch (e) {}
  /* «Labor realizada» y «Labor agronómica» abren la planilla de una vez */
  try { const a = ACC57.find(x => x.k === 'labor'); if (a) Object.assign(a, { t: 'Labor realizada', s: 'Elija la labor y se llenan insumos, herramientas y jornales; uno o varios lotes', p: 'labor jornal insumo fertilizacion abonada guadaña fumigacion poda plateo horas', fn: () => abrirPlanilla166() }); } catch (e) {}
  try { const _r = abrirRegistrar; abrirRegistrar = function () { const _h = hojaAcciones; hojaAcciones = function (t, L) { hojaAcciones = _h; (L || []).forEach(x => { if (x.fn === irLabores) { x.fn = () => abrirPlanilla166(); x.s = 'Elija la labor: se llenan insumos y jornales'; } }); return _h.apply(this, arguments); }; try { return _r.apply(this, arguments); } finally { hojaAcciones = _h; } }; } catch (e) {}
  /* Desde la hoja de una plantilla, «Planilla» abre el registro con esa labor (con los cambios que tenga la hoja) y su lote */
  try { planillaLab164 = function () { desdePlantilla166(); }; } catch (e) {}
})();
/* La hoja de una plantilla abre la planilla con esa labor y el lote elegido */
function desdePlantilla166() { if (typeof F164 === 'undefined' || !F164) return; const key = F164.sucio || F164.nueva ? 'tmp164' : F164.key; L166.tmp = clonar(F164.W); L166.tmpKey = F164.nueva ? null : F164.key; const esc0 = F164.esc; try { cerrarLab164(true); } catch (e) {}
  if (leerBorr166()) { abrirPlanilla166(); toast('Tenía una labor sin guardar: termínela o descártela antes de empezar otra.', 'err'); return; }
  abrirPlanilla166({ proc: key, loteId: esc0 && esc0 !== 'finca' && esc0 !== 'otra' ? esc0 : null }); if (esc0 === 'finca') { PL.lotesSel = lotes166().map(l => l.id); guardarBorr166(); pintar166(); } }

/* ---------- Labores: el catálogo de plantillas queda recogido y la planilla a la mano ---------- */
(function () { if (typeof htmlSec164 !== 'function') return; const _h = htmlSec164; htmlSec164 = function () { if (st164.abierto || st164.q) return _h.apply(this, arguments).replace('<header class="lb164-h">', '<header class="lb164-h"><button type="button" class="lb166-rec" onclick="st164.abierto=false;st164.q=\'\';pintarSec164()">Recoger</button>');
  let n = 0; try { n = todas164().length; } catch (e) {}
  return `<section class="lb164 lb166" id="lb164"><button type="button" class="lb166-reg" onclick="abrirPlanilla166()"><span class="lb166-i">${ic166('labor')}</span><span><b>Registrar una labor</b><small>Elija la labor y se llenan insumos, herramientas y jornales, en uno o varios lotes.</small></span>${ic166('chev')}</button>
    <button type="button" class="lb166-cat" onclick="st164.abierto=true;pintarSec164()"><span><b>Plantillas de labor</b><small>${n} plantillas · tareas, insumos, protección y costo de cada labor</small></span><em>Ver</em></button></section>`; }; })();
/* En Labores, «Registrar una labor» va de primero, encima del resumen de órdenes, a la vista apenas se abre la pantalla */
(function () { if (typeof pintarSec164 !== 'function') return; const _p = pintarSec164; pintarSec164 = function () { const r = _p.apply(this, arguments); try { const v = document.getElementById('view-operacion'), h = document.getElementById('lb164-w'); if (v && h && v.firstElementChild !== h) v.insertBefore(h, v.firstElementChild); } catch (e) {} return r; }; })();
(function () { if (typeof ponerPuente149 !== 'function') return; const _p = ponerPuente149; ponerPuente149 = function () { const r = _p.apply(this, arguments); try { const v = document.getElementById('view-operacion'), h = document.getElementById('lb164-w'); if (v && h && v.firstElementChild !== h) v.insertBefore(h, v.firstElementChild); } catch (e) {} return r; }; })();
