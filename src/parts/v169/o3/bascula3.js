/* ---------- BÁSCULA: registrar la cosecha como se hace en el beneficio, una cosa por pantalla ----------
   1 dónde y cuándo · 2 quién recogió · 3 la báscula, persona por persona, con un teclado grande propio · 4 revisar y guardar.
   Todo se escribe en la misma planilla de jornada de siempre (J, con su borrador, su pase y sus tarifas) y se guarda con su
   mismo guardado; la planilla completa sigue a un toque para horas, comida, clima o forma de pago. */
const B3 = { paso: 1, i: 0, v: '' };
function abrirBascula3() {
  try { abrirJornada44(); } catch (e) { try { dlog('✗ báscula: ' + e.message, 'err'); } catch (x) {} return; }
  document.documentElement.classList.add('o3-bas'); B3.paso = J && J.loteId ? (J.personas.length ? 3 : 2) : 1; B3.i = 0; B3.v = '';
  let d = document.getElementById('b3'); if (!d) { d = document.createElement('section'); d.id = 'b3'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Registrar la cosecha'); document.body.appendChild(d);
    d.addEventListener('keydown', e => { if (B3.paso !== 3) return; if (/^[0-9]$/.test(e.key)) { tecla3(e.key); e.preventDefault(); } else if (e.key === ',' || e.key === '.') { tecla3(','); e.preventDefault(); } else if (e.key === 'Backspace') { tecla3('<'); e.preventDefault(); } else if (e.key === 'Enter') { anotar3(); e.preventDefault(); } }); }
  pintarB3(); setTimeout(() => { try { d.focus(); } catch (e) {} }, 40);
}
function cerrarBascula3(planilla) { document.documentElement.classList.remove('o3-bas'); const d = document.getElementById('b3'); if (d) d.innerHTML = '';
  if (!planilla) { try { cerrarJ44(); } catch (e) {} } else { try { pintarJ44(); } catch (e) {} } }
function irPaso3(n) { if (n === 2 && !J.loteId) return; if (n >= 3 && !J.personas.length) return; toque3(6); transicion3(() => { B3.paso = n; B3.v = ''; pintarB3(); }, n > B3.paso ? 'adelante' : 'atras'); }
function kgP3(p) { return (p.pesadas || []).reduce((s, x) => s + n169(x.kg), 0); }
function pintarB3() {
  const d = document.getElementById('b3'); if (!d || !J) return; const P = ['Dónde', 'Quién', 'Báscula', 'Guardar'];
  const tot = J.personas.reduce((s, p) => s + kgP3(p), 0);
  const seg = `<ol class="b3-pasos">${P.map((t, i) => `<li><button type="button" ${i + 1 === B3.paso ? 'aria-current="step"' : ''} onclick="irPaso3(${i + 1})" ${(i === 1 && !J.loteId) || (i >= 2 && !J.personas.length) ? 'disabled' : ''}><i>${String(i + 1).padStart(2, '0')}</i>${t}</button></li>`).join('')}</ol>`;
  const lt = (() => { try { return loteJ44(); } catch (e) { return null; } })();
  const sub = [lt ? corto152(lt) : '', J.fecha === hoy169() ? 'hoy' : fcorta169(J.fecha), J.pasada ? 'pase ' + J.pasada : ''].filter(Boolean).join(' · ');
  let cuerpo = '';
  if (B3.paso === 1) {
    let ls = []; try { ls = lotes145(finca145()); } catch (e) {} if (!ls.length) try { ls = lotesActivos(); } catch (e) {}
    const f = (() => { try { return finca145(); } catch (e) { return null; } })();
    const ult = id => { const r = (registros || []).filter(x => x.loteId === id).map(x => x.fecha).sort().pop(); return r ? 'Última pesada ' + fcorta169(r) : 'Sin pesadas todavía'; };
    const ayer = dias169(hoy169(), -1);
    cuerpo = `<h2>¿Dónde se recogió?</h2>
      <div class="b3-lotes">${ls.map(l => `<button type="button" aria-pressed="${J.loteId === l.id}" onclick="toque3(6);elegirLote44('${e169(l.id)}');pintarB3()"><b>${e169(corto152 ? corto152(l) : l.nombre)}</b><span>${e169([variedad152 ? variedad152(l) : '', f ? nf145(haLote145(f, l), 2) + ' ha' : ''].filter(Boolean).join(' · '))}</span><small>${e169(ult(l.id))}</small></button>`).join('')}</div>
      <h3>¿Qué día?</h3><div class="b3-chips"><button type="button" aria-pressed="${J.fecha === hoy169()}" onclick="setJ44('fecha','${hoy169()}');pintarB3()">Hoy</button><button type="button" aria-pressed="${J.fecha === ayer}" onclick="setJ44('fecha','${ayer}');pintarB3()">Ayer</button><button type="button" aria-pressed="${J.fecha !== hoy169() && J.fecha !== ayer}" onclick="B3.otros=!B3.otros;pintarB3()">Otro día</button></div>${B3.otros || (J.fecha !== hoy169() && J.fecha !== ayer) ? `<div class="b3-chips b3-dias">${[2, 3, 4, 5, 6, 7, 8].map(n => dias169(hoy169(), -n)).map(d => `<button type="button" aria-pressed="${J.fecha === d}" onclick="setJ44('fecha','${d}');pintarB3()">${diaSem3(d)} ${fcorta169(d)}</button>`).join('')}</div>` : ''}<div style="display:none"></div>
      <h3>Cosecha y pase</h3><div class="b3-chips">${[['Principal', 'Principal'], ['Secundaria', 'Entrecosecha']].map(([t, n]) => `<button type="button" aria-pressed="${J.tipo === t}" onclick="setJ44('tipo','${t}');pintarB3()">${n}</button>`).join('')}<span class="b3-pase">Pase <button type="button" onclick="setJ44('pasada',Math.max(1,(+J.pasada||1)-1));pintarB3()" aria-label="Pase anterior">−</button><b>${e169(J.pasada || 1)}</b><button type="button" onclick="setJ44('pasada',(+J.pasada||1)+1);pintarB3()" aria-label="Pase siguiente">+</button></span></div>`;
    cuerpo += `<div class="b3-pie"><button type="button" class="o3-pri" ${J.loteId ? '' : 'disabled'} onclick="irPaso3(2)"><span>Seguir: quién recogió</span><u>${sv3('fl')}</u></button></div>`;
  } else if (B3.paso === 2) {
    const P = (() => { try { return personasCosecha(); } catch (e) { return []; } })(); const en = new Set(J.personas.map(p => p.pid));
    const c = (() => { try { return cuadrillaAnterior44(); } catch (e) { return {}; } })();
    cuerpo = `<h2>¿Quién recogió?</h2>${c && c.pids && c.pids.length && !J.personas.length ? `<button type="button" class="b3-repite" onclick="toque3(8);repetirCuadrilla44();pintarB3()"><b>La misma cuadrilla del ${fcorta169(c.fecha)}</b><span>${c.pids.length} personas, de un toque</span></button>` : ''}
      <div class="b3-gente">${P.map(x => `<button type="button" aria-pressed="${en.has(x.pid)}" onclick="toque3(5);${en.has(x.pid) ? `quitarPersona44((J.personas.find(p=>p.pid==='${e169(x.pid)}')||{}).id)` : `agregarPersona44('${e169(x.pid)}',true);guardarBorrador44()`};pintarB3()"><i>${e169(ini169(x.nombre))}</i><b>${e169(x.nombre)}</b><span>${x.nomina ? 'Nómina' : x.t && n169(x.t.tarifaPorKg) ? platax169(x.t.tarifaPorKg) + ' el kilo' : ''}</span></button>`).join('')}</div>
      <div class="b3-pie"><button type="button" class="o3-pri" ${J.personas.length ? '' : 'disabled'} onclick="B3.i=0;irPaso3(3)"><span>Seguir: la báscula · ${J.personas.length} ${J.personas.length === 1 ? 'persona' : 'personas'}</span><u>${sv3('fl')}</u></button></div>`;
  } else if (B3.paso === 3) {
    B3.i = Math.max(0, Math.min(J.personas.length - 1, B3.i)); const p = J.personas[B3.i]; const kg = kgP3(p);
    const lista = (p.pesadas || []).map((x, i) => `<button type="button" onclick="quitarPesada44('${e169(p.id)}',${i});pintarB3()" aria-label="Quitar pesada de ${num169(x.kg, 1)} kg"><b>${num169(x.kg, 1)}</b>${x.h ? `<span>${e169(x.h)}</span>` : ''}</button>`).join('');
    const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '<'].map(k => `<button type="button" onpointerdown="event.preventDefault();tecla3('${k}')" aria-label="${k === '<' ? 'Borrar' : k === ',' ? 'Coma' : k}">${k === '<' ? '⌫' : k}</button>`).join('');
    cuerpo = `<div class="b3-quien"><button type="button" class="b3-flecha" ${B3.i ? '' : 'disabled'} onclick="B3.i--;B3.v='';pintarB3()" aria-label="Persona anterior">${sv3('vol')}</button>
        <div><small>${B3.i + 1} de ${J.personas.length}</small><h2>${e169(p.nombre)}</h2><p>${p.pesadas.length ? `${p.pesadas.length} ${p.pesadas.length === 1 ? 'pesada' : 'pesadas'} · <b>${num169(kg, 1)} kg</b>` : 'Primera pesada del día'}</p></div>
        <button type="button" class="b3-flecha" ${B3.i < J.personas.length - 1 ? '' : 'disabled'} onclick="B3.i++;B3.v='';pintarB3()" aria-label="Persona siguiente">${sv3('fl')}</button></div>
      ${tot ? `<img class="b3-monton" src="neblina3d/o3/monton.webp" alt="" style="transform:scale(${Math.min(1, .45 + tot / 600).toFixed(2)})">` : ''}<div class="b3-visor" aria-live="polite"><b class="o3-num">${B3.v ? e169(B3.v) : '0'}</b><span>kg</span></div>
      ${lista ? `<div class="b3-pesadas" aria-label="Pesadas anotadas; toque una para quitarla">${lista}</div>` : '<div class="b3-pesadas vacio">Toque los números y anote la pesada</div>'}
      <div class="b3-teclado">${teclas}</div>
      <div class="b3-pie b3-pie2"><button type="button" class="o3-pri" onclick="anotar3()"><span>${B3.v ? 'Anotar ' + e169(B3.v) + ' kg' : B3.i < J.personas.length - 1 ? 'Siguiente persona' : 'Revisar y guardar'}</span><u>${sv3('fl')}</u></button></div>`;
  } else {
    let A = []; try { A = alertas44(); } catch (e) {} const bl = A.filter(x => x.n === 'bloq'), av = A.filter(x => x.n !== 'bloq');
    const filas = J.personas.map(p => { let r = {}; try { r = regPersona44(p); } catch (e) {} let pg = null; try { pg = pagoRegistro(Object.assign({}, r, { kg: r.kg })); } catch (e) {}
      return `<div class="o3-fila"><span class="l">${e169(p.nombre)}</span><span class="v">${num169(kgP3(p), 1)}<small>kg</small></span><span class="s">${[(p.pesadas || []).length + ((p.pesadas || []).length === 1 ? ' pesada' : ' pesadas'), r.horas ? num169(r.horas, 1) + ' h' : '', pg != null && pg > 0 ? platax169(pg) : ''].filter(Boolean).join(' · ')}</span></div>`; }).join('');
    cuerpo = `<h2>${num169(tot, 1)} kg de cereza</h2><p class="b3-lee">${e169(sub)} · de ${e169(J.hIni || '')} a ${e169(J.hFin || '')}</p>
      ${bl.length ? `<div class="b3-aviso mal">${bl.map(x => `<p><b>${e169(x.t)}</b>${x.d ? ' ' + e169(x.d) : ''}</p>`).join('')}</div>` : ''}
      ${av.length ? `<div class="b3-aviso">${av.map(x => `<p><b>${e169(x.t)}</b>${x.d ? ' ' + e169(x.d) : ''}</p>`).join('')}</div>` : ''}
      <div class="o3-tabla">${filas}</div>
      <div class="b3-pie"><button type="button" class="o3-pri" ${bl.length ? 'disabled' : ''} onclick="guardar3()"><span>Guardar la jornada</span><u>${sv3('fl')}</u></button>
        <button type="button" class="o3-sec2" onclick="cerrarBascula3(true)">Abrir la planilla completa: horas, comida y pago</button></div>`;
  }
  d.innerHTML = `<header class="b3-cab"><div><small>${e169(sub || 'Registrar la cosecha')}</small>${B3.paso === 3 ? '' : '<b>Registrar la cosecha</b>'}</div><span class="b3-total o3-num">${tot ? num169(tot, 1) + ' kg' : ''}</span><button type="button" class="b3-x" onclick="cerrarBascula3()" aria-label="Cerrar; lo anotado queda guardado como borrador">×</button></header>${seg}<div class="b3-cuerpo">${cuerpo}</div>`;
  d.dataset.paso = B3.paso;
}
function tecla3(k) { toque3(4); let v = B3.v; if (k === '<') v = v.slice(0, -1); else if (k === ',') { if (!v.includes(',')) v = (v || '0') + ','; } else { if (v.replace(',', '').length >= 5) return; if (v.includes(',') && v.split(',')[1].length >= 1) return; v = v === '0' ? k : v + k; }
  B3.v = v; const b = document.querySelector('#b3 .b3-visor b'); if (b) b.textContent = v || '0'; const s = document.querySelector('#b3 .b3-pie2 .o3-pri span');
  if (s) s.textContent = v ? 'Anotar ' + v + ' kg' : B3.i < J.personas.length - 1 ? 'Siguiente persona' : 'Revisar y guardar'; }
function anotar3() { const p = J.personas[B3.i]; if (!p) return;
  if (!B3.v) { if (B3.i < J.personas.length - 1) { B3.i++; pintarB3(); } else irPaso3(4); return; }
  const v = n169(String(B3.v).replace(',', '.')); if (!(v > 0) || v > 250) { toast('¿' + B3.v + ' kg en una pesada? Revise el número.', 'err'); return; }
  toque3(14); p.pesadas.push({ h: (() => { try { return horaPesada44(); } catch (e) { return ''; } })(), kg: Math.round(v * 100) / 100 }); p.pesadas.sort((a, b) => String(a.h || '99').localeCompare(String(b.h || '99'))); try { guardarBorrador44(); } catch (e) {}
  B3.v = ''; const sig = J.personas.findIndex((x, i) => i > B3.i && !(x.pesadas || []).length); if (sig > 0) B3.i = sig; pintarB3(); const b = document.querySelector('#b3 .b3-visor'); if (b && !quieto3()) { b.classList.remove('anotado'); void b.offsetWidth; b.classList.add('anotado'); } }
async function guardar3() { toque3(12); try { await guardarJ44(); } catch (e) { toast('No se pudo guardar: ' + e.message, 'err'); return; }
  const o = document.getElementById('j44'); if (o && o.classList.contains('open')) { pintarB3(); return; } document.documentElement.classList.remove('o3-bas'); const d = document.getElementById('b3'); if (d) d.innerHTML = '';
  try { selloOr169('Guardado'); } catch (e) {} if (O3.modo === 'casa') pintarCasa3(); }
(function () { try { const _w = openWizard; openWizard = function () { if (O3.montado) return abrirBascula3(); return _w.apply(this, arguments); }; try { window.openWizard = openWizard; } catch (e) {} } catch (e) {} })();
