/* ================= v44 · Planilla de jornada de recolección =================
   Reemplaza el asistente de 4 pasos por una planilla de campo en una sola pantalla:
   01 lugar y pase · 02 jornada (inicio, fin, pausa, responsable) · 03 condiciones y clima · 04 pago
   05 cuadrilla con pesadas por persona (hora y kilos) y ronda de pesaje · 06 calidad y notas.
   Un panel lateral calcula en vivo kilos, horas, kg/h frente al estándar, costo, pergamino estimado y alertas.
   El borrador se guarda en el teléfono para no perder nada si se cierra la app en el campo. */
const J44_BORRADOR = 'so-jornada44';
const CIELOS44 = ['Soleado', 'Nublado', 'Llovizna', 'Lluvia fuerte'];
const CARGAS44 = ['Poca (graneo)', 'Media', 'Alta (pico)'];
let J = null;

function min44(h) { const m = String(h || '').match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
function hhmm44(m) { if (m == null) return '—'; m = Math.round(m); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function dur44(m) { if (m == null || m < 0) return '—'; const h = Math.floor(m / 60), r = Math.round(m % 60); return h + ' h' + (r ? ' ' + String(r).padStart(2, '0') + ' min' : ''); }
function ahoraHM44() { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function nkg44(v) { const x = Number(String(v == null ? '' : v).replace(',', '.').trim()); return isFinite(x) ? x : NaN; }
function f44(v, d) { return v == null || !isFinite(v) ? '—' : num(redondear(v, d == null ? 1 : d)); }

/* ---------- Cálculos de la planilla ---------- */
function minutosPersona44(p) { const a = min44(p.ent || J.hIni), b = min44(p.sal || J.hFin); if (a == null || b == null || b <= a) return 0; const span = b - a; return Math.max(0, span - (span >= 300 && !p.sinPausa ? n0(J.pausa) : 0)); }
function horasPersona44(p) { return redondear(minutosPersona44(p) / 60, 2); }
function kgPersona44(p) { return redondear((p.pesadas || []).reduce((s, x) => s + n0(x.kg), 0), 2); }
function regPersona44(p) { const r = { kg: kgPersona44(p), horas: horasPersona44(p), modalidad: p.modalidad || J.modalidad, tarifa: p.tarifa != null ? p.tarifa : J.tarifa, valorJornal: J.valorJornal, alim: J.alim, alimValor: cfgCosecha().alimentacion, tipo: J.tipo, condicion: J.cond };
  if (p.esNomina && p.modalidad == null && esNominaConSalario(p.pid)) r.modalidad = 'nomina'; return r; }
function totales44() { let kg = 0, h = 0, pago = 0, costo = 0, alim = 0; J.personas.forEach(p => { const r = regPersona44(p); kg += r.kg; h += r.horas; pago += pagoRegistro(r); costo += costoRegistro(r); alim += alimRegistro(r); });
  const MT = metas(); const factor = n0(MT.metaFactor) || 5; const perg = kg / factor; const pr = precioRefCarga(); const valor = pr && pr.v ? perg * pr.v / 125 : null;
  return { kg, h, pago, costo, alim, kgh: h ? kg / h : null, ck: kg ? costo / kg : null, perg, valor, factor, pr, n: J.personas.length }; }
function loteJ44() { return lotes.find(l => l.id === J.loteId) || null; }
function paseJ44() { return pases.find(p => p.clave === clavePase({ fecha: J.fecha, tipo: J.tipo, pasada: J.pasada })) || null; }
function pasesCiclo44() { const a = String(J.fecha).slice(0, 4); const nums = new Set(pases.filter(p => String(p.anio) === a && p.tipo === J.tipo).map(p => p.numero));
  registros.filter(r => String(r.fecha).slice(0, 4) === a && (r.tipo || 'Principal') === J.tipo).forEach(r => nums.add(Number(r.pasada) || 1));
  return [...nums].sort((x, y) => x - y).map(n => { const p = pases.find(z => z.clave === a + '|' + J.tipo + '|' + n); const rs = registros.filter(r => String(r.fecha).slice(0, 4) === a && (r.tipo || 'Principal') === J.tipo && (Number(r.pasada) || 1) === n);
    const fs = [...new Set(rs.map(r => r.fecha))].sort(); return { n, p, kg: rs.reduce((s, r) => s + n0(r.kg), 0), dias: fs.length, ult: fs[fs.length - 1] || null, estado: p ? p.estado : 'Abierto', codigo: p ? p.codigo : codCosecha(a, J.tipo) + '-P' + String(n).padStart(2, '0') }; }); }
function paseSugerido44() { const L = pasesCiclo44(); const ab = L.filter(x => x.estado !== 'Cerrado').sort((a, b) => String(b.ult || '').localeCompare(String(a.ult || '')))[0]; if (ab) return ab.n; return L.length ? Math.max(...L.map(x => x.n)) + 1 : 1; }
function ultimoDiaLote44(loteId) { const rs = registros.filter(r => r.loteId === loteId && r.fecha < J.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha)); if (!rs.length) return null; const f = rs[0].fecha; const d = rs.filter(r => r.fecha === f);
  const kg = d.reduce((s, r) => s + n0(r.kg), 0), h = d.reduce((s, r) => s + n0(r.horas), 0); return { fecha: f, kg, h, kgh: h ? kg / h : null, n: d.length, dias: Math.round((parseFecha(J.fecha) - parseFecha(f)) / 864e5), pasada: rs[0].pasada, tipo: rs[0].tipo }; }
function climaDia44() { const l = loteJ44(); const fid = J.fincaId || (l && l.fincaId); return clima.find(c => c.fecha === J.fecha && (!fid || !c.fincaId || c.fincaId === fid)) || null; }
function estandarJ44() { return estandar22(J.tipo, J.cond); }

/* ---------- Abrir, borrador y cierre ---------- */
function nuevaJ44() { const c = cfgCosecha(); const prev = registros.filter(r => r.horaInicio).sort((a, b) => String(b.creado || b.fecha).localeCompare(String(a.creado || a.fecha)))[0];
  const L = lotesActivos(); const ult = registros.slice().sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const J0 = { v: 44, fecha: hoyLocal(), fincaId: '', loteId: '', tipo: 'Principal', pasada: 1, hIni: (prev && prev.horaInicio) || '06:30', hFin: (prev && prev.horaFinJornada) || '15:00', pausa: prev && prev.pausaMin != null ? n0(prev.pausaMin) : 60, sup: '',
    cond: 'Normal', cieloM: '', cieloT: '', lluvia: null, carga: '', modalidad: 'kilo', tarifa: 0, valorJornal: c.valorJornal, alim: !!c.alimRecoleccion, tarifaTocada: false, verdes: null, flotes: null, obs: '', personas: [], hPes: 'ahora', creado: Date.now() };
  const mes = Number(J0.fecha.slice(5, 7)); const cos = Object.assign({ mitaca: [4, 5, 6] }, (climaConfig && climaConfig.cosecha) || {}); if ((cos.mitaca || []).includes(mes)) J0.tipo = 'Secundaria';
  const lr = ult && ult.loteId && L.find(l => l.id === ult.loteId); const l1 = lr || (L.length === 1 ? L[0] : null); if (l1) { J0.loteId = l1.id; J0.fincaId = l1.fincaId || ''; } else if (fincasActivas().length === 1) J0.fincaId = fincasActivas()[0].id;
  return J0; }
function guardarBorrador44() { try { localStorage.setItem(J44_BORRADOR, JSON.stringify(J)); } catch (e) {} }
function leerBorrador44() { try { const b = JSON.parse(localStorage.getItem(J44_BORRADOR) || 'null'); if (b && b.v === 44 && b.personas && b.personas.length && Date.now() - n0(b.creado) < 36 * 3600e3) return b; } catch (e) {} return null; }
function borrarBorrador44() { try { localStorage.removeItem(J44_BORRADOR); } catch (e) {} }
function montarJ44() { let o = document.getElementById('j44'); if (o) return o; o = document.createElement('div'); o.id = 'j44'; o.className = 'j44'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Planilla de jornada de recolección'); document.body.appendChild(o);
  o.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('j44-ronda')) cerrarJ44(); }); return o; }
function abrirJornada44(opc) {
  const b = !opc || !opc.limpio ? leerBorrador44() : null; J = b || nuevaJ44(); if (!b) { J.pasada = paseSugerido44(); J.tarifa = ultimaTarifa(J.tipo); }
  const o = montarJ44(); o.classList.add('open'); document.documentElement.classList.add('j44-on'); pintarJ44(); if (b) toast('Se recuperó la planilla sin guardar del ' + fechaCorta(b.fecha) + ' (' + b.personas.length + ' personas).', '', { label: 'Empezar de cero', fn: () => { borrarBorrador44(); abrirJornada44({ limpio: true }); } });
}
function cerrarJ44(forzar) { const o = document.getElementById('j44'); if (!o) return; if (!forzar && J && J.personas.some(p => (p.pesadas || []).length)) guardarBorrador44(); o.classList.remove('open'); document.documentElement.classList.remove('j44-on'); }
function descartarJ44() { borrarBorrador44(); J = null; cerrarJ44(true); toast('Planilla descartada.'); }

/* ---------- Cambios de estado ---------- */
function setJ44(k, v, repintar) { J[k] = v; if (k === 'tipo' && !J.tarifaTocada) J.tarifa = ultimaTarifa(v); if (k === 'tipo' || k === 'fecha') J.pasada = paseSugerido44(); guardarBorrador44(); if (repintar === false) refrescarJ44(); else pintarJ44(); }
function elegirLote44(id) { const l = lotes.find(x => x.id === id); if (!l) return; J.loteId = id; J.fincaId = l.fincaId || J.fincaId; guardarBorrador44(); pintarJ44(); }
function persona44(id) { return J.personas.find(p => p.id === id); }
function agregarPersona44(pid, sinPintar) { if (J.personas.some(p => p.pid === pid)) return; const x = personasCosecha().find(y => y.pid === pid); if (!x) return;
  J.personas.push({ id: uid('jp'), pid, nombre: x.nombre, esNomina: !!x.nomina, fotoId: x.t && x.t.fotoId, modalidad: null, tarifa: null, ent: null, sal: null, pesadas: [], obs: '' });
  if (x.t && !x.nomina && n0(x.t.tarifaPorKg) && !J.tarifa) J.tarifa = n0(x.t.tarifaPorKg); if (!sinPintar) { guardarBorrador44(); pintarJ44(); setTimeout(() => { const i = document.querySelector('#j44 [data-jkg="' + J.personas[J.personas.length - 1].id + '"]'); if (i) i.focus(); }, 30); } }
function quitarPersona44(id) { const p = persona44(id); if (p && (p.pesadas || []).length && !confirm('¿Quitar a ' + p.nombre + ' y sus ' + p.pesadas.length + ' pesada(s)?')) return; J.personas = J.personas.filter(x => x.id !== id); guardarBorrador44(); pintarJ44(); }
function cuadrillaAnterior44() { const rs = registros.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)); if (!rs.length) return []; const f = rs[0].fecha; const ids = [...new Set(rs.filter(r => r.fecha === f).map(r => r.trabajadorId))];
  return { fecha: f, pids: ids.map(id => { const P = personasCosecha(); const x = P.find(y => y.pid === id) || P.find(y => y.t && y.t.id === id); return x && x.pid; }).filter(Boolean) }; }
function repetirCuadrilla44() { const c = cuadrillaAnterior44(); if (!c.pids || !c.pids.length) return; c.pids.forEach(pid => agregarPersona44(pid, true)); guardarBorrador44(); pintarJ44(); toast('Cuadrilla del ' + fechaCorta(c.fecha) + ': ' + c.pids.length + ' personas.'); }
function horaPesada44() { if (J.hPes === 'ahora' && J.fecha === hoyLocal()) return ahoraHM44(); if (J.hPes === 'ahora') return ''; return J.hPes; }
function anotarPesada44(id, el) { const p = persona44(id); if (!p) return; const inp = el || document.querySelector('#j44 [data-jkg="' + id + '"]'); const v = nkg44(inp && inp.value);
  if (!(v > 0)) { if (inp) { inp.classList.add('j44-err'); inp.focus(); } return; } if (v > 250) { toast('¿' + num(v) + ' kg en una pesada? Revise el número.', 'err'); inp.classList.add('j44-err'); return; }
  p.pesadas.push({ h: horaPesada44(), kg: redondear(v, 2) }); p.pesadas.sort((a, b) => String(a.h || '99').localeCompare(String(b.h || '99'))); guardarBorrador44(); pintarJ44();
  setTimeout(() => { const i = document.querySelector('#j44 [data-jkg="' + id + '"]'); if (i) i.focus(); }, 20); }
function quitarPesada44(id, i) { const p = persona44(id); if (!p) return; p.pesadas.splice(i, 1); guardarBorrador44(); pintarJ44(); }
function setPersona44(id, k, v) { const p = persona44(id); if (!p) return; p[k] = v; guardarBorrador44(); refrescarJ44(); }
function ciclarPago44(id) { const p = persona44(id); if (!p) return; const act = regPersona44(p).modalidad; const o = ['kilo', 'jornal', 'nomina']; p.modalidad = o[(o.indexOf(act) + 1) % 3]; guardarBorrador44(); pintarJ44(); }
function horarioPropio44(id) { const p = persona44(id); if (!p) return; if (p.ent || p.sal) { p.ent = null; p.sal = null; } else { p.ent = J.hIni; p.sal = J.hFin; } guardarBorrador44(); pintarJ44(); }

/* ---------- Validación ---------- */
function alertas44() { const A = []; const T = totales44(); const e = estandarJ44(); const add = (n, t, d) => A.push({ n, t, d });
  if (!J.loteId) add('bloq', 'Falta el lote', 'Elija dónde se recogió.');
  if (!J.fecha) add('bloq', 'Falta la fecha', '');
  if (J.fecha > hoyLocal()) add('bloq', 'Fecha futura', 'La jornada no puede ser posterior a hoy.');
  const a = min44(J.hIni), b = min44(J.hFin); if (a == null || b == null) add('bloq', 'Falta la hora de inicio o de fin', ''); else if (b <= a) add('bloq', 'La hora de fin es anterior al inicio', hhmm44(a) + ' → ' + hhmm44(b));
  else if (b - a > 13 * 60) add('aviso', 'Jornada de más de 13 horas', 'Revise las horas.');
  const pz = paseJ44(); if (pz && pz.estado === 'Cerrado') add('bloq', 'El pase ' + pz.codigo + ' está cerrado', 'Reábralo en Cosecha › Pases o elija otro.');
  if (!J.personas.length) add('bloq', 'Sin personas', 'Agregue la cuadrilla.');
  J.personas.forEach(p => { const r = regPersona44(p); if (r.modalidad === 'kilo' && !(r.kg > 0)) add('bloq', p.nombre + ' sin kilos', 'Anote al menos una pesada.');
    if (r.modalidad === 'kilo' && !n0(r.tarifa)) add('bloq', 'Falta el valor del kilo de ' + p.nombre, '');
    if (!(r.horas > 0)) add('bloq', p.nombre + ' sin horas', 'Revise su entrada y salida.');
    const kh = r.horas ? r.kg / r.horas : null; if (kh && e && kh > e.alto * 1.6) add('aviso', p.nombre + ': ' + f44(kh) + ' kg/h', 'Muy por encima del estándar alto (' + num(e.alto) + '). ¿Error de digitación?');
    if (kh != null && e && r.kg > 0 && kh < e.min * 0.5) add('aviso', p.nombre + ': ' + f44(kh) + ' kg/h', 'Menos de la mitad del mínimo (' + num(e.min) + ').');
    const t = trabajadorDePersonaSinCrear(p.pid); if (t && registros.some(x => x.trabajadorId === t.id && x.fecha === J.fecha && x.loteId === J.loteId)) add('aviso', p.nombre + ' ya tiene registro ese día', 'en este lote; se sumaría otro.'); });
  const c = J.loteId && typeof enCarencia === 'function' && enCarencia(J.loteId, J.fecha); if (c) add('aviso', 'Lote en carencia hasta el ' + fechaCorta(c.c.fin), (c.lb.tipo || '') + (c.lb.insumo ? ' · ' + c.lb.insumo : '') + ' aplicado el ' + fechaCorta(c.lb.fecha) + '.');
  if (J.verdes != null && J.verdes > tolVerdes()) add('aviso', 'Verdes ' + f44(J.verdes) + ' %', 'Sobre la tolerancia de ' + num(tolVerdes()) + ' %.');
  return A; }

/* ---------- Pintado ---------- */
function seg44(op, act, fn) { return `<div class="j44-seg" role="radiogroup">${op.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<button type="button" role="radio" aria-checked="${v === act}" class="${v === act ? 'on' : ''}" onclick="${fn}(${JSON.stringify(v).replace(/"/g, '&quot;')})">${esc(t)}</button>`; }).join('')}</div>`; }
function sec44(n, t, sub, body, extra) { return `<section class="j44-sec" id="j44-s${n}"><header><span class="j44-n">${String(n).padStart(2, '0')}</span><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${extra || ''}</header><div class="j44-sb">${body}</div></section>`; }
function linea44() { const a = min44(J.hIni), b = min44(J.hFin); const L0 = 300, L1 = 1140, W = L1 - L0; const x = m => Math.max(0, Math.min(100, (m - L0) / W * 100));
  const ok = a != null && b != null && b > a; const span = ok ? b - a : 0; const pz = ok && span >= 300 ? n0(J.pausa) : 0; const pm = ok ? a + (span - pz) / 2 : 0; const pIni = Math.max(a || 0, Math.min(pm, 12 * 60));
  const marcas = [6, 9, 12, 15, 18].map(h => `<i style="left:${x(h * 60)}%"><span>${h}:00</span></i>`).join('');
  return `<div class="j44-tl" aria-hidden="true"><div class="j44-tlr">${marcas}${ok ? `<b class="j44-tlj" style="left:${x(a)}%;width:${x(b) - x(a)}%"></b>${pz ? `<b class="j44-tlp" style="left:${x(pIni)}%;width:${x(pIni + pz) - x(pIni)}%" title="Pausa"></b>` : ''}` : ''}</div></div>`; }

function pintarJ44() { const o = document.getElementById('j44'); if (!o || !J) return; const sc = o.querySelector('.j44-main'); const y = sc ? sc.scrollTop : 0; const foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#j44') ? document.activeElement.getAttribute('data-f') : null;
  const c = cfgCosecha(); const L = lotesActivos().filter(l => !J.fincaId || fincasActivas().length < 2 || l.fincaId === J.fincaId); const lt = loteJ44(); const ud = lt ? ultimoDiaLote44(lt.id) : null; const PC = pasesCiclo44(); const nuevo = PC.length ? Math.max(...PC.map(x => x.n)) + 1 : 1;
  const cl = climaDia44(); const e = estandarJ44(); const ya = new Set(J.personas.map(p => p.pid)); const filtro = normalizar(J.filtro || ''); const disp = personasCosecha().filter(x => !ya.has(x.pid) && (!filtro || normalizar(x.nombre).includes(filtro))); const ca = cuadrillaAnterior44(); const faltanCa = ca.pids ? ca.pids.filter(p => !ya.has(p)).length : 0;
  const respOps = [['', 'Sin indicar']].concat(personasCosecha().map(x => [x.nombre, x.nombre]));
  const fincaSel = fincasActivas().length > 1 ? `<label class="f">Finca<select data-f="finca" onchange="J.fincaId=this.value;J.loteId='';guardarBorrador44();pintarJ44()">${fincasActivas().map(f => `<option value="${f.id}" ${f.id === J.fincaId ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('')}</select></label>` : '';

  const s1 = sec44(1, 'Lugar y pase', 'Dónde y en qué pase de la cosecha se recogió.', `
    <div class="j44-g3"><label class="f">Fecha<input type="date" data-f="fecha" value="${esc(J.fecha)}" max="${hoyLocal()}" onchange="setJ44('fecha',this.value)"></label>${fincaSel}<div class="f"><span class="j44-l">Cosecha</span>${seg44([['Principal', 'Principal'], ['Secundaria', 'Mitaca']], J.tipo, "setJ44.bind(null,'tipo')")}</div></div>
    <div class="j44-l">Lote</div><div class="j44-lotes">${L.map(l => { const u = l.id === (lt && lt.id) ? ud : ultimoDiaLote44(l.id); return `<button type="button" class="j44-lote ${l.id === J.loteId ? 'on' : ''}" onclick="elegirLote44('${l.id}')"><b>${esc(l.nombre)}</b><span>${esc(nombreVariedad(l.variedadId) || 'Sin variedad')}${n0(l.hectareas) ? ' · ' + num(n0(l.hectareas)) + ' ha' : ''}</span><small>${u ? 'Última: ' + fechaCorta(u.fecha) + ' · hace ' + u.dias + ' d' : 'Sin recolección previa'}</small></button>`; }).join('') || '<div class="hint">No hay lotes activos. Créelos en Predio.</div>'}</div>
    <div class="j44-l">Pase</div><div class="j44-pases">${PC.map(x => `<button type="button" class="j44-pase ${x.n === Number(J.pasada) ? 'on' : ''} ${x.estado === 'Cerrado' ? 'cerrado' : ''}" onclick="setJ44('pasada',${x.n})"><b>${esc(x.codigo)}</b><span>${x.p && x.p.clase ? esc(x.p.clase) + ' · ' : ''}${x.estado}</span><small>${x.dias} día${x.dias === 1 ? '' : 's'} · ${f44(x.kg, 0)} kg${x.ult ? ' · últ. ' + fechaCorta(x.ult) : ''}</small></button>`).join('')}
      <button type="button" class="j44-pase nuevo ${Number(J.pasada) === nuevo ? 'on' : ''}" onclick="setJ44('pasada',${nuevo})"><b>+ Pase ${nuevo}</b><span>Iniciar uno nuevo</span><small>${codCosecha(String(J.fecha).slice(0, 4), J.tipo)}-P${String(nuevo).padStart(2, '0')}</small></button></div>
    ${ud ? `<p class="j44-ctx">En ${esc(lt.nombre)} se recogió por última vez el ${fechaCorta(ud.fecha)} (hace ${ud.dias} días): ${f44(ud.kg)} kg con ${ud.n} persona${ud.n === 1 ? '' : 's'}${ud.kgh ? ', ' + f44(ud.kgh) + ' kg/h' : ''}.</p>` : ''}`);

  const a = min44(J.hIni), b = min44(J.hFin); const span = a != null && b != null && b > a ? b - a : null; const efec = span != null ? span - (span >= 300 ? n0(J.pausa) : 0) : null;
  const s2 = sec44(2, 'Jornada', 'Horario de la cuadrilla. Cada persona lo hereda; si alguien entró o salió a otra hora, se ajusta en su fila.', `
    <div class="j44-g4"><label class="f">Inicio<input type="time" data-f="hIni" value="${esc(J.hIni)}" onchange="setJ44('hIni',this.value)"></label><label class="f">Fin<input type="time" data-f="hFin" value="${esc(J.hFin)}" onchange="setJ44('hFin',this.value)"></label>
      <div class="f"><span class="j44-l">Pausas (almuerzo y descansos)</span>${seg44([[0, '0'], [30, '30'], [45, '45'], [60, '60'], [90, '90 min']], n0(J.pausa), "setJ44.bind(null,'pausa')")}</div></div>
    ${linea44()}
    <div class="j44-dl"><div><span>Duración</span><b>${dur44(span)}</b></div><div><span>Pausa</span><b>${span != null && span >= 300 ? n0(J.pausa) + ' min' : 'no aplica'}</b></div><div><span>Jornada efectiva</span><b>${dur44(efec)}</b></div><div><span>Jornal de referencia</span><b>${num(n0(c.horasJornal) || 8)} h</b></div></div>
    <label class="f j44-resp">Responsable de la jornada<select data-f="sup" onchange="J.sup=this.value;guardarBorrador44()">${respOps.map(([v, t]) => `<option value="${esc(v)}" ${v === J.sup ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`);

  const s3 = sec44(3, 'Condiciones del día', 'Cambian el estándar de kg/h con que se juzga la productividad.', `
    <div class="f"><span class="j44-l">Condición de recolección</span>${seg44(CONDICIONES, J.cond, "setJ44.bind(null,'cond')")}</div>
    <div class="j44-g3"><div class="f"><span class="j44-l">Cielo en la mañana</span>${seg44(CIELOS44, J.cieloM, "setJ44.bind(null,'cieloM')")}</div><div class="f"><span class="j44-l">Cielo en la tarde</span>${seg44(CIELOS44, J.cieloT, "setJ44.bind(null,'cieloT')")}</div></div>
    <div class="j44-g3"><div class="f"><span class="j44-l">Carga del lote</span>${seg44(CARGAS44, J.carga, "setJ44.bind(null,'carga')")}</div>
      ${cl ? `<div class="f"><span class="j44-l">Pluviómetro del día</span><div class="j44-ro">${cl.lluvia != null && cl.lluvia !== '' ? f44(n0(cl.lluvia)) + ' mm' : '—'}${cl.tmax != null && cl.tmax !== '' ? ' · ' + f44(n0(cl.tmax)) + '° / ' + f44(n0(cl.tmin)) + '°' : ''}<small>ya registrado en Clima</small></div></div>`
        : `<label class="f">Lluvia del día (mm, opcional)<input type="text" inputmode="decimal" data-f="lluvia" value="${J.lluvia != null ? esc(String(J.lluvia).replace('.', ',')) : ''}" placeholder="Pluviómetro" oninput="J.lluvia=this.value===''?null:nkg44(this.value);guardarBorrador44()"><small class="j44-h">Se guarda también en Clima.</small></label>`}</div>
    ${e ? `<div class="j44-est"><span>Estándar ${esc(CICLO_TXT(J.tipo).toLowerCase())} · ${esc(J.cond.toLowerCase())}</span><b>mínimo ${num(e.min)}</b><b>óptimo ${num(e.opt)}</b><b>alto ${num(e.alto)}</b><span>kg/h</span></div>` : ''}`);

  const s4 = sec44(4, 'Pago', 'Se propone la tarifa de la última jornada de esta cosecha.', `
    <div class="j44-g3"><div class="f"><span class="j44-l">Forma de pago</span>${seg44([['kilo', 'Por kilo'], ['jornal', 'Por jornal']], J.modalidad, "setJ44.bind(null,'modalidad')")}</div>
      ${J.modalidad === 'kilo' ? `<label class="f">Valor del kilo de cereza<input type="number" min="0" step="10" data-f="tarifa" value="${J.tarifa || ''}" oninput="J.tarifa=Number(this.value)||0;J.tarifaTocada=true;guardarBorrador44();refrescarJ44()"></label>` : `<label class="f">Valor del jornal (${num(c.horasJornal)} h)<input type="number" min="0" step="1000" data-f="jornal" value="${J.valorJornal || ''}" oninput="J.valorJornal=Number(this.value)||0;guardarBorrador44();refrescarJ44()"></label>`}
      <label class="j44-chk"><input type="checkbox" ${J.alim ? 'checked' : ''} onchange="J.alim=this.checked;guardarBorrador44();refrescarJ44()"><span>Con alimentación<small>${fmt(c.alimentacion)} por jornal, proporcional · ${c.alimModo === 'dinero' ? 'se paga en dinero' : 'la da la finca'}</small></span></label></div>`);

  const mx = Math.max(1, ...J.personas.map(p => kgPersona44(p)));
  const filas = J.personas.map((p, i) => { const r = regPersona44(p); const kh = r.horas ? r.kg / r.horas : null; const fr = franja22(kh, e); const t = (FRANJAS.find(x => x[0] === fr) || [])[1] || ''; const propio = !!(p.ent || p.sal);
    return `<div class="j44-row" data-pid="${p.id}"><div class="j44-who">${typeof avatar32 === 'function' ? avatar32({ nombre: p.nombre, fotoId: p.fotoId }) : ''}<div><b>${esc(p.nombre)}</b><span>${p.esNomina ? '<em>Nómina</em> ' : ''}<button type="button" class="j44-lk" onclick="ciclarPago44('${p.id}')" title="Cambiar la forma de pago de esta persona">${r.modalidad === 'kilo' ? fmt(r.tarifa) + '/kg' : r.modalidad === 'jornal' ? 'Jornal' : 'Sin pago aparte'}</button></span></div></div>
      <div class="j44-hor">${propio ? `<input type="time" aria-label="Entrada de ${esc(p.nombre)}" value="${esc(p.ent || J.hIni)}" onchange="setPersona44('${p.id}','ent',this.value)"><input type="time" aria-label="Salida de ${esc(p.nombre)}" value="${esc(p.sal || J.hFin)}" onchange="setPersona44('${p.id}','sal',this.value)">` : `<span>${esc(J.hIni)}–${esc(J.hFin)}</span>`}<button type="button" class="j44-lk" onclick="horarioPropio44('${p.id}')">${propio ? 'Usar el de la jornada' : 'Otro horario'}</button><small data-jh="${p.id}">${f44(r.horas, 2)} h</small></div>
      <div class="j44-pes"><div class="j44-chips">${p.pesadas.map((x, k) => `<span class="j44-chip">${x.h ? `<i>${esc(x.h)}</i>` : ''}${f44(x.kg)}<button type="button" aria-label="Quitar pesada" onclick="quitarPesada44('${p.id}',${k})">×</button></span>`).join('')}</div>
        <div class="j44-add"><input type="text" inputmode="decimal" placeholder="kg" data-jkg="${p.id}" aria-label="Kilos de la pesada de ${esc(p.nombre)}" onkeydown="if(event.key==='Enter'){event.preventDefault();anotarPesada44('${p.id}',this)}" oninput="this.classList.remove('j44-err')"><button type="button" onclick="anotarPesada44('${p.id}')" aria-label="Anotar pesada">+</button></div></div>
      <div class="j44-tot"><b data-jk="${p.id}">${f44(r.kg)}</b><small>kg</small><i style="width:${(r.kg / mx * 100).toFixed(1)}%"></i></div>
      <div class="j44-kh"><b class="fr22 ${t}" data-jkh="${p.id}">${f44(kh)}</b><small>${fr || 'kg/h'}</small></div>
      <div class="j44-pg"><b data-jp="${p.id}">${fmt(pagoRegistro(r))}</b><small>${alimRegistro(r) ? 'alim. ' + fmtCorto(alimRegistro(r)) : '&nbsp;'}</small></div>
      <button type="button" class="j44-x" onclick="quitarPersona44('${p.id}')" aria-label="Quitar a ${esc(p.nombre)}">×</button>
      <input class="j44-obs" type="text" placeholder="Nota sobre ${esc(p.nombre.split(' ')[0])} (opcional)" value="${esc(p.obs || '')}" oninput="persona44('${p.id}').obs=this.value;guardarBorrador44()"></div>`; }).join('');
  const s5 = sec44(5, 'Cuadrilla y pesadas', 'Anote cada pesada en la báscula: la app guarda la hora y suma. Enter anota y deja listo el siguiente número.', `
    <div class="j44-bar">${faltanCa ? `<button type="button" class="btn ghost small" onclick="repetirCuadrilla44()">${faltanCa === ca.pids.length ? 'Repetir la cuadrilla' : 'Completar la cuadrilla'} del ${fechaCorta(ca.fecha)} (${faltanCa} ${faltanCa === 1 ? 'persona' : 'personas'})</button>` : ''}${J.personas.length ? `<button type="button" class="btn primary small" onclick="ronda44()">Ronda de pesaje</button>` : ''}
      <label class="j44-hp">Hora de cada pesada<select onchange="J.hPes=this.value;guardarBorrador44()"><option value="ahora" ${J.hPes === 'ahora' ? 'selected' : ''}>${J.fecha === hoyLocal() ? 'La del momento' : 'Sin hora'}</option>${['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map(h => `<option ${J.hPes === h ? 'selected' : ''}>${h}</option>`).join('')}</select></label></div>
    ${J.personas.length ? `<div class="j44-thead"><span>Persona · pago</span><span>Horario</span><span>Pesadas</span><span>Kilos</span><span>Kg/h</span><span>Pago</span><span></span></div><div class="j44-rows">${filas}</div>` : ''}
    <div class="j44-pick"><input type="search" placeholder="Buscar persona" value="${esc(J.filtro || '')}" data-f="filtro" oninput="J.filtro=this.value;pintarJ44()" aria-label="Buscar persona">
      <div class="j44-people">${disp.map(x => `<button type="button" onclick="agregarPersona44('${x.pid}')">${typeof avatar32 === 'function' ? avatar32({ nombre: x.nombre, fotoId: x.t && x.t.fotoId }) : ''}<span>${esc(x.nombre)}</span>${x.nomina ? '<em>Nómina</em>' : ''}</button>`).join('') || `<span class="hint">${personasCosecha().length ? (filtro ? 'Nadie coincide con la búsqueda.' : 'Toda la cuadrilla está en la planilla.') : 'No hay personas registradas: agréguelas en Personal.'}</span>`}</div></div>`, `<span class="j44-cnt">${J.personas.length} persona${J.personas.length === 1 ? '' : 's'}</span>`);

  const s6 = sec44(6, 'Calidad y notas', 'La muestra se toma de la cereza recibida en la tolva.', `
    <div class="j44-g3"><label class="f">Verdes en la muestra (%)<input type="text" inputmode="decimal" data-f="verdes" value="${J.verdes != null ? esc(String(J.verdes).replace('.', ',')) : ''}" placeholder="Tolerancia ${num(tolVerdes())} %" oninput="J.verdes=this.value===''?null:nkg44(this.value);guardarBorrador44();refrescarJ44()"></label>
      <label class="f">Flotes / vanos (%)<input type="text" inputmode="decimal" data-f="flotes" value="${J.flotes != null ? esc(String(J.flotes).replace('.', ',')) : ''}" placeholder="Prueba de flotación" oninput="J.flotes=this.value===''?null:nkg44(this.value);guardarBorrador44()"></label></div>
    <label class="f">Observaciones de la jornada<textarea rows="2" data-f="obs" placeholder="Ej. lote con mucha broca en la parte baja; se suspendió 40 min por lluvia" oninput="J.obs=this.value;guardarBorrador44()">${esc(J.obs || '')}</textarea></label>`);

  o.innerHTML = `<div class="j44-top"><button type="button" class="j44-close" onclick="cerrarJ44()" aria-label="Cerrar">×</button><div class="j44-tt"><span>Cosecha · planilla de jornada</span><h2>${esc(lt ? lt.nombre : 'Nueva jornada')} <small>${fechaLarga(J.fecha)}</small></h2></div><nav class="j44-nav">${['Lugar', 'Jornada', 'Condiciones', 'Pago', 'Cuadrilla', 'Calidad'].map((t, i) => `<a href="#j44-s${i + 1}" onclick="event.preventDefault();document.getElementById('j44-s${i + 1}').scrollIntoView({behavior:'smooth',block:'start'})">${t}</a>`).join('')}</nav><button type="button" class="btn ghost small j44-desc" onclick="if(confirm('¿Descartar esta planilla sin guardar?'))descartarJ44()">Descartar</button></div>
    <div class="j44-body"><div class="j44-main">${s1}${s2}${s3}${s4}${s5}${s6}</div><aside class="j44-rail" id="j44-rail"></aside></div><div class="j44-foot" id="j44-foot"></div>`;
  const m2 = o.querySelector('.j44-main'); if (m2) m2.scrollTop = y; if (foco) { const f = o.querySelector('[data-f="' + foco + '"]'); if (f) { f.focus(); if (f.setSelectionRange && f.type === 'search') { const n = f.value.length; f.setSelectionRange(n, n); } } }
  if (typeof hidratar32 === "function") try { hidratar32(o); } catch (e) {}
  refrescarJ44(); }

/* Actualiza cifras sin redibujar los campos (para no perder el foco al escribir) */
function refrescarJ44() { if (!J) return; const T = totales44(); const e = estandarJ44(); const A = alertas44(); const bloq = A.filter(x => x.n === 'bloq'); const ud = J.loteId ? ultimoDiaLote44(J.loteId) : null; const pz = paseJ44(); const xp = pz ? resumenPase(pz) : null;
  J.personas.forEach(p => { const r = regPersona44(p); const kh = r.horas ? r.kg / r.horas : null; const q = s => document.querySelector('#j44 [' + s + '="' + p.id + '"]');
    const h = q('data-jh'); if (h) h.textContent = f44(r.horas, 2) + ' h'; const k = q('data-jkh'); if (k) { k.textContent = f44(kh); const fr = franja22(kh, e); k.className = 'fr22 ' + (((FRANJAS.find(x => x[0] === fr) || [])[1]) || ''); if (k.nextElementSibling) k.nextElementSibling.textContent = fr || 'kg/h'; } const pg = q('data-jp'); if (pg) pg.textContent = fmt(pagoRegistro(r)); });
  const est = e ? (T.kgh == null ? '' : T.kgh >= e.opt ? 'ok' : T.kgh >= e.min ? 'md' : 'bj') : ''; const pos = e && T.kgh != null ? Math.min(100, T.kgh / (e.alto * 1.25) * 100) : 0; const mk = v => (v / (e.alto * 1.25) * 100).toFixed(1);
  const per = J.personas.map(p => { const r = regPersona44(p); return { n: p.nombre, kg: r.kg, kh: r.horas ? r.kg / r.horas : null }; }).sort((a, b) => b.kg - a.kg); const mx = Math.max(1, ...per.map(x => x.kg));
  const kM = J.personas.reduce((s, p) => s + p.pesadas.filter(x => x.h && x.h < '12:00').reduce((a, x) => a + n0(x.kg), 0), 0), kT = J.personas.reduce((s, p) => s + p.pesadas.filter(x => x.h && x.h >= '12:00').reduce((a, x) => a + n0(x.kg), 0), 0);
  const nP = J.personas.reduce((s, p) => s + p.pesadas.length, 0);
  const rail = document.getElementById('j44-rail'); if (rail) rail.innerHTML = `<div class="j44-rh">Resumen en vivo</div>
    <div class="j44-big"><b>${f44(T.kg)}</b><span>kg de cereza</span><small>${nP} pesada${nP === 1 ? '' : 's'} · ${T.n} persona${T.n === 1 ? '' : 's'}${kM || kT ? ' · ' + f44(kM, 0) + ' mañana / ' + f44(kT, 0) + ' tarde' : ''}</small></div>
    <div class="j44-kp"><div><span>Horas-persona</span><b>${f44(T.h)}</b></div><div><span>Kg/h promedio</span><b class="j44-d ${est}">${f44(T.kgh)}</b></div><div><span>Costo del día</span><b>${fmt(T.costo)}</b></div><div><span>Costo por kg</span><b>${T.ck ? fmt(T.ck) : '—'}</b></div><div><span>Pergamino estimado</span><b>${f44(T.perg)} kg</b></div><div><span>Valor estimado</span><b>${T.valor ? fmt(T.valor) : '—'}</b></div></div>
    ${e ? `<div class="j44-gau"><div class="j44-gl"><span>Productividad frente al estándar</span><b>${T.kgh != null ? f44(T.kgh) + ' kg/h' : '—'}</b></div><div class="j44-gb"><i class="z1" style="width:${mk(e.min)}%"></i><i class="z2" style="left:${mk(e.min)}%;width:${(mk(e.opt) - mk(e.min)).toFixed(1)}%"></i><i class="z3" style="left:${mk(e.opt)}%;width:${(mk(e.alto) - mk(e.opt)).toFixed(1)}%"></i><i class="z4" style="left:${mk(e.alto)}%;right:0"></i>${T.kgh != null ? `<b style="left:${pos.toFixed(1)}%"></b>` : ''}</div><div class="j44-gk"><span style="left:${mk(e.min)}%">${num(e.min)}</span><span style="left:${mk(e.opt)}%">${num(e.opt)}</span><span style="left:${mk(e.alto)}%">${num(e.alto)}</span></div></div>` : ''}
    ${per.length ? `<div class="j44-rk">${per.map(x => `<div><span>${esc(x.n.split(' ').slice(0, 2).join(' '))}</span><i><u style="width:${(x.kg / mx * 100).toFixed(1)}%"></u></i><b>${f44(x.kg)}</b></div>`).join('')}</div>` : ''}
    <div class="j44-cmp">${ud ? `<div><span>Último día en el lote · ${fechaCorta(ud.fecha)}</span><b>${f44(ud.kg)} kg${ud.kgh ? ' · ' + f44(ud.kgh) + ' kg/h' : ''}</b></div>` : ''}${xp && xp.dias ? `<div><span>Día promedio del pase ${esc(pz.codigo)}</span><b>${f44(xp.kg / xp.dias)} kg${xp.kgh ? ' · ' + f44(xp.kgh) + ' kg/h' : ''}</b></div>` : ''}<div><span>Factor y precio de referencia</span><b>${num(T.factor)} : 1 · ${T.pr && T.pr.v ? fmt(T.pr.v) + '/carga' : 'sin precio'}</b></div></div>
    ${A.length ? `<ul class="j44-al">${A.map(x => `<li class="${x.n}"><b>${esc(x.t)}</b>${x.d ? `<span>${esc(x.d)}</span>` : ''}</li>`).join('')}</ul>` : `<p class="j44-ok">Todo en orden para guardar.</p>`}
    <button type="button" class="btn primary j44-save" ${bloq.length ? 'disabled' : ''} onclick="guardarJ44()">Guardar jornada</button>${bloq.length ? `<p class="j44-why">Falta: ${esc(bloq[0].t.toLowerCase())}${bloq.length > 1 ? ' y ' + (bloq.length - 1) + ' más' : ''}.</p>` : ''}`;
  const ft = document.getElementById('j44-foot'); if (ft) ft.innerHTML = `<div><b>${f44(T.kg)} kg</b><span>${T.n} pers. · ${f44(T.kgh)} kg/h · ${fmtCorto(T.costo)}</span></div><button type="button" class="btn primary" ${bloq.length ? 'disabled' : ''} onclick="guardarJ44()">Guardar</button>${bloq.length ? `<small>${esc(bloq[0].t)}</small>` : ''}`; }

/* ---------- Ronda de pesaje: una persona a la vez, número grande, Enter pasa a la siguiente ---------- */
let R44 = null;
function ronda44() { if (!J.personas.length) return; R44 = { i: 0, h: J.fecha === hoyLocal() ? ahoraHM44() : (J.hPes !== 'ahora' ? J.hPes : ''), n: 0 }; pintarRonda44(); }
function pintarRonda44() { let d = document.getElementById('j44-ronda'); if (!R44) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'j44-ronda'; d.className = 'j44-ronda'; document.getElementById('j44').appendChild(d); }
  const p = J.personas[R44.i]; const ult = p.pesadas[p.pesadas.length - 1];
  d.innerHTML = `<div class="j44-rb" role="dialog" aria-label="Ronda de pesaje"><div class="j44-rt"><span>Ronda de pesaje · ${R44.i + 1} de ${J.personas.length}</span><label>Hora <input type="time" value="${esc(R44.h)}" onchange="R44.h=this.value"></label><button type="button" class="j44-close" onclick="finRonda44()" aria-label="Terminar ronda">×</button></div>
    <div class="j44-rp"><i style="width:${(R44.i / J.personas.length * 100).toFixed(1)}%"></i></div>
    <div class="j44-rw">${typeof avatar32 === 'function' ? avatar32({ nombre: p.nombre, fotoId: p.fotoId }, 'xl') : ''}<h3>${esc(p.nombre)}</h3><p>${p.pesadas.length ? p.pesadas.length + ' pesada(s) hoy · ' + f44(kgPersona44(p)) + ' kg' + (ult ? ' · última ' + f44(ult.kg) + ' kg' + (ult.h ? ' a las ' + esc(ult.h) : '') : '') : 'Primera pesada del día'}</p></div>
    <div class="j44-rin"><input id="j44-rk" type="text" inputmode="decimal" placeholder="0" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();sigRonda44(true)}"><span>kg</span></div>
    <div class="j44-ra"><button type="button" class="btn ghost" onclick="sigRonda44(false)">Saltar</button><button type="button" class="btn primary" onclick="sigRonda44(true)">${R44.i + 1 < J.personas.length ? 'Anotar y seguir' : 'Anotar y terminar'}</button></div></div>`;
  setTimeout(() => { const i = document.getElementById('j44-rk'); if (i) i.focus(); }, 30); }
function sigRonda44(anotar) { const p = J.personas[R44.i]; if (anotar) { const i = document.getElementById('j44-rk'); const v = nkg44(i && i.value); if (!(v > 0) || v > 250) { if (i) { i.classList.add('j44-err'); i.focus(); } return; } p.pesadas.push({ h: R44.h || '', kg: redondear(v, 2) }); p.pesadas.sort((a, b) => String(a.h || '99').localeCompare(String(b.h || '99'))); R44.n++; guardarBorrador44(); }
  R44.i++; if (R44.i >= J.personas.length) return finRonda44(); pintarRonda44(); }
function finRonda44() { const n = R44 ? R44.n : 0; R44 = null; pintarRonda44(); pintarJ44(); if (n) toast('Ronda anotada: ' + n + ' pesada' + (n === 1 ? '' : 's') + '.'); }

/* ---------- Guardar ---------- */
async function guardarJ44() { const A = alertas44(); const bl = A.filter(x => x.n === 'bloq'); if (bl.length) { toast(bl[0].t + (bl[0].d ? '. ' + bl[0].d : ''), 'err'); return; }
  const lt = loteJ44(); const fincaId = J.fincaId || (lt && lt.fincaId) || ''; const ahora = ahoraISO(); const c = cfgCosecha(); const jid = uid('jr'); const ids = [];
  J.personas.forEach(p => { const t = trabajadorDePersona(p.pid); if (!t) return; const r = regPersona44(p); const conH = p.pesadas.length && p.pesadas.every(x => x.h);
    const km = conH ? redondear(p.pesadas.filter(x => x.h < '12:00').reduce((s, x) => s + n0(x.kg), 0), 2) : null, kt = conH ? redondear(p.pesadas.filter(x => x.h >= '12:00').reduce((s, x) => s + n0(x.kg), 0), 2) : null;
    const reg = { id: uid('g'), fincaId, loteId: J.loteId, loteNombre: lt.nombre, bloqueId: '', bloqueNombre: '', variedadId: lt.variedadId || '', variedadNombre: nombreVariedad(lt.variedadId) || '', lote: lt.nombre, bloque: '', variedad: nombreVariedad(lt.variedadId) || '', finca: nombreFinca(fincaId) || '—',
      anio: Number(String(J.fecha).slice(0, 4)), tipo: J.tipo, pasada: Number(J.pasada), fecha: J.fecha, trabajadorId: t.id, recolector: t.nombre, empleadoId: t.empleadoId || null, horas: r.horas, kg: r.kg,
      modalidad: r.modalidad, tarifa: r.modalidad === 'kilo' ? n0(r.tarifa) : 0, valorJornal: r.modalidad === 'jornal' ? n0(J.valorJornal) : null, alim: !!J.alim, alimValor: J.alim ? c.alimentacion : 0, alimModo: c.alimModo,
      condicion: J.cond || 'Normal', verdes: J.verdes != null && isFinite(J.verdes) ? n0(J.verdes) : null, kgManana: conH && p.pesadas.length > 1 ? km : null, kgTarde: conH && p.pesadas.length > 1 ? kt : null, obs: (p.obs || '').trim(),
      jornadaId: jid, horaInicio: p.ent || J.hIni, horaFin: p.sal || J.hFin, horaFinJornada: J.hFin, pausaMin: n0(J.pausa), pesadas: p.pesadas.map(x => ({ h: x.h || '', kg: n0(x.kg) })), responsable: J.sup || '', cieloM: J.cieloM || '', cieloT: J.cieloT || '', carga: J.carga || '',
      flotes: J.flotes != null && isFinite(J.flotes) ? n0(J.flotes) : null, obsDia: (J.obs || '').trim(), creado: ahora };
    registros.push(reg); ids.push(reg.id); });
  if (!ids.length) { toast('No se pudo crear ningún registro.', 'err'); return; }
  if (J.lluvia != null && isFinite(J.lluvia) && J.lluvia >= 0 && !climaDia44()) clima.push({ id: uid('cl'), fincaId, fecha: J.fecha, lluvia: n0(J.lluvia), tmax: null, tmin: null, hr: null, fuente: 'jornada de cosecha' });
  asegurarCodigos();
  ids.forEach(id => { const reg = registros.find(x => x.id === id); registrarCambio('registro', reg.id, reg.recolector + ' · ' + J.fecha, 'Creación', reg.codigo + ' · ' + num(reg.kg) + ' kg en ' + reg.pesadas.length + ' pesada(s) · ' + reg.horaInicio + '–' + reg.horaFin + ' (' + num(reg.horas) + ' h) · ' + txtPagoReg(reg) + ' · ' + lt.nombre + ' · ' + CICLO_TXT(J.tipo) + ' pasada ' + J.pasada, { loteId: J.loteId }); });
  const kg = ids.reduce((s, id) => s + n0(registros.find(x => x.id === id).kg), 0); const k = grupoDia(registros.find(x => x.id === ids[0]));
  try { await guardarEstado(); } catch (e) { return; }
  borrarBorrador44(); J = null; cerrarJ44(true); render(); if (vistaActual !== 'panel') ir('panel');
  toast('Jornada guardada: ' + ids.length + ' persona' + (ids.length === 1 ? '' : 's') + ' · ' + num(redondear(kg, 1)) + ' kg', 'ok', { label: 'Ver el día', fn: () => ventanaDia39(k) }); }

/* El botón «Registrar día de cosecha» abre la planilla */
openWizard = function () { abrirJornada44(); };
CAMPOS_REG.push(['horaInicio', 'Hora de inicio'], ['horaFin', 'Hora de fin'], ['pausaMin', 'Pausa (min)']);

/* ---------- La ventana del día muestra la jornada ---------- */
const _ventanaDia44 = ventanaDia42;
ventanaDia42 = function (k) { _ventanaDia44.apply(this, arguments); try { const rs = registros.filter(r => grupoDia(r) === k); const r0 = rs.find(r => r.horaInicio); if (!r0) return; const box = document.querySelector('#modal-box .t42-kpis'); if (!box || box.previousElementSibling && box.previousElementSibling.classList.contains('j44-jd')) return;
  const ini = Math.min(...rs.filter(r => r.horaInicio).map(r => min44(r.horaInicio))), fin = Math.max(...rs.filter(r => r.horaFin).map(r => min44(r.horaFin))); const nP = rs.reduce((s, r) => s + (r.pesadas || []).length, 0); const fl = rs.find(r => r.flotes != null); const od = rs.find(r => r.obsDia);
  const it = [['Jornada', hhmm44(ini) + '–' + hhmm44(fin)], ['Pausa', n0(r0.pausaMin) + ' min'], ['Pesadas', nP ? String(nP) : '—'], ['Responsable', r0.responsable || '—'], ['Cielo', [r0.cieloM, r0.cieloT].filter(Boolean).join(' → ') || '—'], ['Carga del lote', r0.carga || '—'], ['Condición', r0.condicion || 'Normal'], ['Flotes', fl ? f44(fl.flotes) + ' %' : '—']];
  const d = document.createElement('div'); d.className = 'j44-jd'; d.innerHTML = it.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('') + (od ? `<p>${esc(od.obsDia)}</p>` : ''); box.parentNode.insertBefore(d, box); } catch (e) { dlog('✗ jornada en el día: ' + e.message, 'err'); } };
ventanaDia39 = ventanaDia42; if (typeof inmersivoDia41 !== 'undefined') inmersivoDia41 = ventanaDia42;
