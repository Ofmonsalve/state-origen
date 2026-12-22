/* ================= v115 · VISTO BUENO DEL RECOLECTOR =================
   Cada reporte del día lleva un enlace propio (recibo.html#t=…). El recolector ve ahí su liquidación y responde
   «Acepto» o deja una observación. La observación llega a la app; el administrador corrige y reenvía, y el
   recolector vuelve a aceptar. Sin cuentas ni contraseñas: el enlace es largo y al azar, y las reglas de la
   base de datos solo le dejan al recolector responder, nunca cambiar las cifras. */
const RC115 = { lista: new Map(), escuchando: false, vistos: null };
const real115 = () => typeof FB104 !== 'undefined' && FB104 && FB104.fs && FB104.user;
const LS115 = 'so-recibos115';
const leerLocal115 = () => { try { return JSON.parse(localStorage.getItem(LS115) || '{}'); } catch (e) { return {}; } };
function tokenNuevo115() { const A = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(22); crypto.getRandomValues(a); return Array.from(a, b => A[b % A.length]).join(''); }
const mapaRecibos115 = () => { const x = X32(); x.recibos = x.recibos || {}; return x.recibos; };
function tokenRecibo115(fecha, tid, crear) { const m = mapaRecibos115(); let t = (m[fecha] || {})[tid]; if (!t && crear !== false) { m[fecha] = m[fecha] || {}; t = m[fecha][tid] = tokenNuevo115(); Object.keys(m).sort().slice(0, -60).forEach(k => delete m[k]); try { guardarEstado(); } catch (e) {} } return t || null; }
function urlRecibo115(t, q) { const base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, ''); return base + 'recibo.html' + (q ? '?' + q : '') + '#t=' + t; }
function resumenRecibo115(D) { const r1 = v => redondear(n0(v), 1);
  return { nombre: D.x.p.nombre, finca: D.finca, lugar: D.lugar || '', fecha: D.fecha, modo: D.modo, vKilo: n0(D.vKilo), vJornal: n0(D.vJornal), kg: r1(D.R.kg), valor: Math.round(n0(D.R.valor)), alim: Math.round(n0(D.alim)),
    horas: r1(D.R.horas), ini: D.ini || '', fin: D.fin || '', pausa: n0(D.pausa), kgh: D.kgh != null ? r1(D.kgh) : null, franja: D.franja || '',
    pesadas: D.pesadas.map(p => ({ h: p.h || '', kg: r1(p.kg) })), lotes: D.porLote.map(([l, o]) => ({ l, kg: r1(o.kg), v: Math.round(o.v), n: o.n, pase: o.pase || '' })),
    bruto: Math.round(n0(D.R.bruto)), ant: Math.round(n0(D.R.ant)), neto: Math.round(n0(D.R.neto)), dias: D.R.dias, kgAc: r1(D.R.kgAc), codigo: D.codigo || '', cod: D.cod || '',
    prom: D.prom != null ? r1(D.prom) : null, puesto: D.puesto || 0, nPers: D.nPers || 0, perg: r1(D.R.kg / (D.factor || 5)), ultimos: D.dias.map(([f, k]) => [f, r1(k)]) }; }
async function leerRecibo115(t) { if (real115()) { const s = await FB104.fs.collection('recibos').doc(t).get(); return s.exists ? s.data() : null; } return leerLocal115()[t] || null; }
async function escribirRecibo115(t, d) { if (real115()) { await FB104.fs.collection('recibos').doc(t).set(d); } else { const L = leerLocal115(); L[t] = d; localStorage.setItem(LS115, JSON.stringify(L)); } RC115.lista.set(t, d); }
/* Publica (o corrige) la liquidación de una persona en un día. Si las cifras cambiaron, sube la versión y vuelve a pedir el visto bueno. */
async function publicarRecibo115(fecha, tid) { try { const D = datosTarjeta115(tid, fecha); if (!D) return null; const t = tokenRecibo115(fecha, tid); const res = resumenRecibo115(D); const prev = await leerRecibo115(t);
    if (prev && JSON.stringify(prev.resumen) === JSON.stringify(res)) return t;
    const hist = ((prev && prev.historial) || []).slice(); if (prev && prev.estado !== 'pendiente') hist.push({ version: prev.version, estado: prev.estado, respuesta: prev.respuesta || null, en: fechaTxt115(prev.respondidoEn) });
    const d = { dueno: real115() ? FB104.user.uid : 'local', tid, fecha, version: ((prev && prev.version) || 0) + 1, resumen: res, estado: 'pendiente', respuesta: null, respondidoEn: null, actualizado: new Date().toISOString(), historial: hist.slice(-10) };
    await escribirRecibo115(t, d); return t; } catch (e) { dlog && dlog('· No se pudo publicar la liquidación: ' + (e.message || e)); return null; } }
const fechaTxt115 = v => !v ? '' : typeof v === 'string' ? v : v.toDate ? v.toDate().toISOString() : v.seconds ? new Date(v.seconds * 1000).toISOString() : String(v);
function horaTxt115(v) { const s = fechaTxt115(v); if (!s) return ''; const d = new Date(s); return isNaN(d) ? '' : d.getDate() + ' ' + MESES[d.getMonth()] + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function estadoRecibo115(fecha, tid) { const t = tokenRecibo115(fecha, tid, false); return t ? RC115.lista.get(t) || null : null; }
/* Escucha las respuestas de los recolectores */
function escucharRecibos115() { if (RC115.escuchando) return; const aplicar = pares => { const antes = new Map([...RC115.lista].map(([k, v]) => [k, v.estado + v.version])); RC115.lista = new Map(pares); avisoNuevos115(antes); try { pintarWa32(); } catch (e) {} if (document.querySelector('.t115-l')) refrescarEstados115(); };
  if (real115()) { RC115.escuchando = true; FB104.fs.collection('recibos').where('dueno', '==', FB104.user.uid).onSnapshot(q => aplicar(q.docs.map(d => [d.id, d.data()])), e => { RC115.escuchando = false; dlog && dlog('· Visto bueno sin conexión: ' + (e.code || e.message)); }); }
  else { RC115.escuchando = true; aplicar(Object.entries(leerLocal115())); window.addEventListener('storage', ev => { if (ev.key === LS115) aplicar(Object.entries(leerLocal115())); }); } }
function avisoNuevos115(antes) { if (!antes.size) return; RC115.lista.forEach((d, t) => { const a = antes.get(t); if (a && a !== d.estado + d.version && d.estado !== 'pendiente') toast(pn115(d.resumen.nombre) + (d.estado === 'aceptada' ? ' aceptó su liquidación del ' : ' dejó una observación sobre el ') + diaTxt32(d.fecha) + '.', d.estado === 'aceptada' ? 'ok' : 'err'); }); }
const observaciones115 = () => [...RC115.lista.entries()].filter(([, d]) => d.estado === 'observada').sort((a, b) => fechaTxt115(b[1].respondidoEn).localeCompare(fechaTxt115(a[1].respondidoEn)));
/* El mensaje del día lleva el enlace para dar el visto bueno */
(function () { if (typeof msgDia32 !== 'function') return; const base = msgDia32;
  msgDia32 = function (tid, fecha) { const t = tokenRecibo115(fecha, tid); if (!t) return base.apply(this, arguments); const x = persona32(tid), R = resumenDia32(tid, fecha), f = fincasActivas()[0] || {};
    return '*' + (f.nombre || 'Finca') + '*\nHola ' + pn115(x ? x.p.nombre : '') + ', su liquidación del ' + diaTxt32(fecha) + ' está lista: ganó ' + fmt(R.valor) + '.\nÁbrala, revísela y acéptela o escriba su observación ahí mismo:\n' + urlRecibo115(t); }; })();
(function () { if (typeof marcarWa32 !== 'function') return; const base = marcarWa32; marcarWa32 = function (fecha, id) { const r = base.apply(this, arguments); publicarRecibo115(fecha, id); return r; }; })();
/* Etiqueta de estado para listas */
function chipEstado115(fecha, tid) { const d = estadoRecibo115(fecha, tid); if (!d) return ''; const v = d.version > 1 ? ' · versión ' + d.version : '';
  return d.estado === 'aceptada' ? `<em class="r115-e ok">Aceptada ${esc(horaTxt115(d.respondidoEn))}${v}</em>` : d.estado === 'observada' ? `<em class="r115-e obs">Observación: «${esc(String(d.respuesta || '').slice(0, 80))}»</em>` : `<em class="r115-e">Esperando visto bueno${v}</em>`; }
/* Revisar una observación y reenviar la liquidación corregida */
function observacion115(t) { const d = RC115.lista.get(t); if (!d) return; const R = d.resumen, x = persona32(d.tid);
  openModal(`<h3>Observación de ${esc(R.nombre)}</h3><p class="hint">Sobre su liquidación del ${esc(diaTxt32(d.fecha))}, versión ${d.version}. Respondió el ${esc(horaTxt115(d.respondidoEn))}.</p>
    <blockquote class="r115-q">${esc(d.respuesta || '')}</blockquote>
    <div class="r115-k"><span>Liquidación enviada</span><b>${num(R.kg)} kg · ${fmt(R.valor)}</b><span>Neto a su favor</span><b>${fmt(R.neto)}</b></div>
    <ol class="r115-p"><li>Corrija en <b>Registro de cosecha</b> lo que haga falta (una pesada, el lote, la tarifa o un anticipo).</li><li>Vuelva aquí y envíe la liquidación corregida. ${esc(pn115(R.nombre))} recibe el mismo enlace con las cifras nuevas y vuelve a dar su visto bueno.</li></ol>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal();irRegistros115('${esc(d.fecha)}')">Corregir la recolección</button><button class="btn primary" onclick="reenviar115('${t}')">Enviar liquidación corregida</button></div>`); }
function irRegistros115(fecha) { try { if (typeof navegar === 'function') navegar('registro'); else if (typeof cambiarVista === 'function') cambiarVista('registro'); else location.hash = '#registro'; } catch (e) {} toast('Corrija la recolección del ' + diaTxt32(fecha) + ' y vuelva a Avisos por WhatsApp para reenviar.', 'ok'); }
async function reenviar115(t) { const d = RC115.lista.get(t); if (!d) return; const t2 = await publicarRecibo115(d.fecha, d.tid); const n = RC115.lista.get(t);
  if (n && n.version === d.version && n.estado === d.estado) { // las cifras no cambiaron: igual se vuelve a pedir el visto bueno
    const hist = (n.historial || []).concat([{ version: n.version, estado: n.estado, respuesta: n.respuesta || null, en: fechaTxt115(n.respondidoEn) }]).slice(-10); await escribirRecibo115(t, Object.assign({}, n, { version: n.version + 1, estado: 'pendiente', respuesta: null, respondidoEn: null, actualizado: new Date().toISOString(), historial: hist })); }
  closeModal(); tarjetasDia115(d.fecha, [d.tid]); toast('Liquidación corregida lista: envíela de nuevo para su visto bueno.', 'ok'); }
/* Correo: se abre la aplicación de correo con el mensaje y el enlace listos */
const correoOk115 = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(c || '').trim());
function mailto115(tid, fecha) { const x = persona32(tid); if (!x || !correoOk115(x.p.correo)) return ''; const f = fincasActivas()[0] || {}; return 'mailto:' + encodeURIComponent(x.p.correo.trim()) + '?subject=' + encodeURIComponent((f.nombre || 'Finca') + ' · Su liquidación del ' + diaTxt32(fecha)) + '&body=' + encodeURIComponent(msgDia32(tid, fecha).replace(/\*/g, '')); }
/* Momento del envío: al guardar cada pesada, o al final de la tarde */
const momento115 = () => (W115().waCfg.momento === 'tarde' ? 'tarde' : 'pesada');
function setMomento115(v) { W115().waCfg.momento = v; guardarEstado(); toast(v === 'tarde' ? 'Las tarjetas se abrirán a las 5 p. m. para enviarlas.' : 'Las tarjetas se abrirán al guardar cada pesada.', 'ok'); if (document.querySelector('.w115')) centroWa115(); }
setInterval(() => { try { if (momento115() !== 'tarde' || !W115().waCfg.dia || new Date().getHours() < 17) return; const f = hoyLocal(); if (TJ115.tarde === f || document.querySelector('.modal-overlay.open')) return; const env = (X32().wa[f] || {}); const ids = [...new Set(registros.filter(r => r.fecha === f && n0(r.kg) > 0).map(r => r.trabajadorId))].filter(id => !env[id]); TJ115.tarde = f; if (ids.length) tarjetasDia115(f, ids); } catch (e) {} }, 60000);
/* Arranque */
(function () { let n = 0; const go = () => { if ((typeof datosCargados !== 'undefined' && datosCargados) || n > 40) { try { escucharRecibos115(); } catch (e) {} return; } n++; setTimeout(go, 700); }; setTimeout(go, 1500); })();
/* Observaciones: arriba en «Avisos por WhatsApp» y como aviso en Hoy */
function seccionObs115() { const O = observaciones115(); if (!O.length) return '';
  return `<section class="w115-t r115-s"><header><div><b>${O.length === 1 ? 'Una observación' : O.length + ' observaciones'} de los recolectores</b><span>Revise, corrija si hace falta y reenvíe la liquidación para su visto bueno.</span></div></header><div class="w115-l">${O.map(([t, d]) => { const x = persona32(d.tid); return `<div class="w115-r">${x ? avatar32(x.p) : ''}<div class="w115-n"><b>${esc(d.resumen.nombre)}</b><span>${esc(diaTxt32(d.fecha))}: «${esc(String(d.respuesta || '').slice(0, 90))}»</span></div><div class="w115-a"><button class="btn primary small" onclick="observacion115('${t}')">Revisar</button></div></div>`; }).join('')}</div></section>`; }
(function () { if (typeof centroWa115 !== 'function') return; const base = centroWa115; centroWa115 = function () { const r = base.apply(this, arguments); const w = document.querySelector('.w115'); const h = seccionObs115(); if (w && h) w.insertAdjacentHTML('afterbegin', h); return r; }; })();
(function () { if (typeof pintarWa32 !== 'function') return; const base = pintarWa32; pintarWa32 = function () { const r = base.apply(this, arguments); try { const sec = document.getElementById('view-hoy'); if (!sec) return r; const O = observaciones115(); let el = sec.querySelector('.r115-hoy');
      if (!O.length) { if (el) el.remove(); return r; } const [t, d] = O[0]; const html = `<div class="wa32-c r115-c"><span class="r115-i">!</span><div><b>${O.length === 1 ? esc(pn115(d.resumen.nombre)) + ' dejó una observación' : O.length + ' recolectores dejaron observaciones'}</b><span>«${esc(String(d.respuesta || '').slice(0, 70))}»</span></div><button class="btn primary small" onclick="${O.length === 1 ? `observacion115('${t}')` : 'centroWa115()'}">Revisar</button></div>`;
      if (!el) { el = document.createElement('div'); el.className = 'r115-hoy'; sec.insertAdjacentElement('afterbegin', el); } if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } } catch (e) {} return r; }; })();
