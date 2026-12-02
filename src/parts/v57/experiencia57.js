/* ================= v57 · Experiencia: registrar en dos toques, inicio como centro de mando, atajos y navegación clara =================
   Todo lo que se registra en la finca, en un solo lugar, buscable y ordenado por tarea; lo que más usa, siempre primero;
   lo que quedó a medias, a un toque para continuar. Mismas funciones de siempre por debajo: solo cambia cómo se llega. */
const IC57 = {
  jornada: '<path d="M7 4c3 0 5 2 5 5s-2 5-5 5-5-2-5-5 2-5 5-5z"/><path d="M7 4c1.5 2 1.5 8 0 10"/><path d="M15 9h6M15 13h6M15 17h6M9 20h12"/>',
  pago: '<circle cx="12" cy="12" r="8"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.7 0-2.8.8-2.8 2s1.1 1.7 2.8 2 2.8.8 2.8 2-1.1 2-2.8 2c-1.3 0-2.3-.5-2.9-1.3M12 6.5V8M12 16v1.5"/>',
  anticipo: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  persona: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/><path d="M19 4v4M17 6h4"/>',
  recorrido: '<circle cx="5" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="18" r="1.6"/><circle cx="12" cy="18" r="1.6"/><path d="M16 18h5M19 15.5l2 2.5-2 2.5"/>',
  muestreo: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8.5 11h5M11 8.5v5"/>',
  flor: '<circle cx="12" cy="10" r="2.2"/><path d="M12 7.8c0-2.5 1-4 2.4-4s2 2.2.4 4.2M14.2 10c2.5 0 4 1 4 2.4s-2.2 2-4.2.4M12 12.2c0 2.5-1 4-2.4 4s-2-2.2-.4-4.2M9.8 10c-2.5 0-4-1-4-2.4s2.2-2 4.2-.4M12 16.5V21"/>',
  frutos: '<circle cx="9" cy="14" r="3.3"/><circle cx="15.5" cy="15.5" r="3"/><circle cx="13" cy="9" r="2.8"/><path d="M13 6.2c0-1.6.8-2.7 2.2-3.2"/>',
  arvenses: '<path d="M4 20h16M7 20c0-4 1-7 3-9M12 20c0-5-.5-8-2-11M17 20c0-3.5-1.5-6-4-8M10 11c-2-.2-3.5-1.4-4-3.5 2.2.1 3.6 1.3 4 3.5zM13 12c1.4-1.6 3.2-2.2 5-1.8-.8 2-2.6 2.6-5 1.8z"/>',
  lluvia: '<path d="M7 15a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8a3.5 3.5 0 0 1 .5 7"/><path d="M9 18l-1 2.5M13 17l-1 3M17 18l-1 2.5"/>',
  suelo: '<path d="M3 9h18M3 14h18M3 19h18"/><path d="M8 4c0 2-2 3-2 5M15 4c0 2 2 3 2 5"/><circle cx="9" cy="16.5" r=".8"/><circle cx="15" cy="11.5" r=".8"/>',
  orden: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  labor: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12.5 5.5l6 6"/>',
  beneficio: '<path d="M4 7h16l-2 11H6z"/><path d="M9 7V4h6v3M8 11h8"/>',
  venta: '<path d="M4 12l8-8h8v8l-8 8z"/><circle cx="16" cy="8" r="1.4"/>',
  gasto: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  catacion: '<path d="M5 8h12v5a6 6 0 0 1-12 0z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17M9 3c0 1.5 1 1.5 1 3M13 3c0 1.5 1 1.5 1 3"/>'
};
const svg57 = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC57[k] || ''}</svg>`;
const sec57 = (fn, vista) => () => { try { if (vista) ir(vista); fn(); } catch (e) { dlog('✗ acción 57: ' + e.message, 'err'); toast('No se pudo abrir: ' + e.message, 'err'); } };
const ACC57 = [
  { k: 'jornada', g: 'Cosecha y personas', t: 'Jornada de cosecha', s: 'Kilos, horas y pago de cada recolector', p: 'recoleccion pesada kilos cereza dia', fn: () => (typeof abrirJornada44 === 'function' ? abrirJornada44() : openWizard()) },
  { k: 'pago', g: 'Cosecha y personas', t: 'Pagar a los recolectores', s: 'Liquidación de la semana con anticipos y descuentos', p: 'liquidacion nomina pago semana', fn: () => { csSt.tab = 'liquidacion'; ir('panel'); try { renderCosecha(); } catch (e) {} } },
  { k: 'anticipo', g: 'Cosecha y personas', t: 'Anticipo o préstamo', s: 'Se descuenta solo en la próxima liquidación', p: 'adelanto prestamo descuento bonificacion', fn: () => abrirMovimiento22() },
  { k: 'persona', g: 'Cosecha y personas', t: 'Persona nueva', s: 'Recolector o trabajador con su tarifa', p: 'recolector trabajador empleado', fn: () => { ir('personal'); setTimeout(() => { const e = document.getElementById('nt-nombre'); if (e) { e.scrollIntoView({ block: 'center' }); e.focus(); } }, 80); } },
  { k: 'recorrido', g: 'Campo', t: 'Recorrido surco a surco', s: 'Censo, sanidad o control, planta por planta', p: 'censo plantas surco faltantes resiembra control fitosanitario broca roya floracion frutos aplicacion', fn: () => nuevoRecorrido55() },
  { k: 'muestreo', g: 'Campo', t: 'Muestreo rápido', s: 'Broca, roya, sanidad, nutrición o desarrollo', p: 'broca roya sanidad muestra', fn: sec57(() => abrirRegistroMuestreo(), 'mapa') },
  { k: 'flor', g: 'Campo', t: 'Floración', s: 'Fecha e intensidad: proyecta la cosecha', p: 'flor floracion florada', fn: sec57(() => abrirFloracion(), 'campo') },
  { k: 'frutos', g: 'Campo', t: 'Conteo de frutos', s: 'Estimación de la cosecha del lote', p: 'frutos conteo proyeccion estimacion', fn: sec57(() => abrirConteo(), 'campo') },
  { k: 'arvenses', g: 'Campo', t: 'Arvenses', s: 'Cobertura y tipo de malezas', p: 'malezas arvenses plateo', fn: sec57(() => abrirArvenses(), 'campo') },
  { k: 'lluvia', g: 'Campo', t: 'Lluvia y temperatura', s: 'Lectura del pluviómetro', p: 'clima lluvia pluviometro temperatura', fn: () => { scSt.tab = 'clima'; ir('suelo'); try { renderSueloClima(); } catch (e) {} abrirRegistroClima(); } },
  { k: 'suelo', g: 'Campo', t: 'Análisis de suelo', s: 'Desde el PDF del laboratorio o a mano', p: 'laboratorio suelo fertilizacion', fn: () => { scSt.tab = 'suelo'; ir('suelo'); abrirAnalisisSuelo(); } },
  { k: 'orden', g: 'Labores', t: 'Orden de trabajo', s: 'Programar una labor con su presupuesto', p: 'ot orden labor programar', fn: () => abrirNuevaOT() },
  { k: 'labor', g: 'Labores', t: 'Labor realizada', s: 'Jornales e insumos de una labor sin orden', p: 'labor jornal insumo fertilizacion', fn: () => irLabores() },
  { k: 'beneficio', g: 'Beneficio y venta', t: 'Beneficio', s: 'Cereza que entra y pergamino que sale', p: 'beneficio despulpado secado pergamino bache', fn: () => { ir('operacion'); showOp('beneficio'); } },
  { k: 'venta', g: 'Beneficio y venta', t: 'Venta de café', s: 'Comprador, partida, precio y pago', p: 'venta cafe comprador cooperativa', fn: () => { ir('comercial'); abrirVenta(); } },
  { k: 'gasto', g: 'Dinero', t: 'Compra, gasto o ingreso', s: 'Insumos, servicios, impuestos y pagos', p: 'gasto compra factura ingreso pago proveedor', fn: () => { ir('finanzas'); abrirMovimiento(); } }
];
function usos57() { try { return JSON.parse(localStorage.getItem('so-acc57') || '{}'); } catch (e) { return {}; } }
function masUsadas57(n) { const u = usos57(); const base = ['jornada', 'recorrido', 'gasto', 'orden', 'muestreo', 'pago']; return ACC57.slice().sort((a, b) => ((u[b.k] || 0) - (u[a.k] || 0)) || (base.indexOf(a.k) + 99 * (base.indexOf(a.k) < 0)) - (base.indexOf(b.k) + 99 * (base.indexOf(b.k) < 0))).slice(0, n || 4); }
function hacer57(k) { const a = ACC57.find(x => x.k === k); if (!a) return; try { const u = usos57(); u[k] = (u[k] || 0) + 1; localStorage.setItem('so-acc57', JSON.stringify(u)); } catch (e) {} cerrarCR57(); setTimeout(() => { try { a.fn(); } catch (e) { dlog('✗ acción 57 ' + k + ': ' + e.message, 'err'); toast('No se pudo abrir: ' + e.message, 'err'); } }, 30); }
/* Lo que quedó a medias */
function continuar57() { const L = [];
  try { (recorridos || []).filter(r => r.estado === 'en curso').forEach(r => { const s = stats55(r); const p = s.tot ? Math.round((r.modo === 'medicion' ? s.med : s.hechas) / s.tot * 100) : 0; L.push({ ic: 'recorrido', t: 'Recorrido de ' + nombreLote(r.loteId), s: (r.modo === 'medicion' ? 'Muestreo de ' + r.variable.toLowerCase() : r.modo === 'control' ? 'Control fitosanitario' : r.tipo) + ' · ' + p + ' % hecho', p, fn: `cerrarCR57();abrirRecorrido55('${r.id}')` }); }); } catch (e) {}
  try { const d = JSON.parse(localStorage.getItem('so-jornada44') || 'null'); const np = d && Array.isArray(d.personas) ? d.personas.length : 0; if (np) L.push({ ic: 'jornada', t: 'Jornada de cosecha sin guardar', s: (d.fecha ? fechaCorta(d.fecha) + ' · ' : '') + np + ' persona' + (np === 1 ? '' : 's') + ' anotada' + (np === 1 ? '' : 's'), p: null, fn: `cerrarCR57();abrirJornada44()` }); } catch (e) {}
  try { (ordenes || []).filter(o => o.estado === 'En ejecución').slice(0, 2).forEach(o => L.push({ ic: 'orden', t: (o.codigo || 'Orden') + ' · ' + (o.tipo || o.labor || 'labor'), s: 'En ejecución · ' + nombreLote(o.loteId), p: null, fn: `cerrarCR57();ir('operacion');showOp('ordenes')` })); } catch (e) {}
  return L; }

/* ---------- Centro de registro ---------- */
function centroRegistro57() { let o = document.getElementById('cr57'); if (!o) { o = document.createElement('div'); o.id = 'cr57'; o.className = 'cr57'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Registrar'); o.onclick = e => { if (e.target === o) cerrarCR57(); }; document.body.appendChild(o); }
  const C = continuar57(); const top = masUsadas57(4); const grupos = [...new Set(ACC57.map(a => a.g))];
  o.innerHTML = `<div class="cr57-p"><header class="cr57-h"><div><span>Registrar</span><h2>¿Qué pasó en la finca?</h2></div><button type="button" class="cr57-x" onclick="cerrarCR57()" aria-label="Cerrar">×</button>
      <label class="cr57-q"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="cr57-q" type="search" placeholder="Busque: cosecha, broca, gasto, venta…" autocomplete="off" oninput="filtrar57(this.value)" onkeydown="teclaCR57(event)"><kbd>Esc</kbd></label></header>
    <div class="cr57-b">${C.length ? `<section class="cr57-s cr57-sigue"><h3>Siga donde quedó</h3><div class="cr57-cont">${C.map(c => `<button type="button" onclick="${c.fn}"><i>${svg57(c.ic)}</i><span><b>${esc(c.t)}</b><small>${esc(c.s)}</small></span>${c.p != null ? `<em style="--p:${c.p}"></em>` : '<u>Continuar ›</u>'}</button>`).join('')}</div></section>` : ''}
      <section class="cr57-s cr57-top"><h3>Lo que más registra</h3><div class="cr57-big">${top.map(a => `<button type="button" onclick="hacer57('${a.k}')" data-k="${a.k}"><i>${svg57(a.k)}</i><b>${a.t}</b><small>${a.s}</small></button>`).join('')}</div></section>
      ${grupos.map(g => `<section class="cr57-s cr57-g"><h3>${g}</h3><div class="cr57-l">${ACC57.filter(a => a.g === g).map(a => `<button type="button" onclick="hacer57('${a.k}')" data-k="${a.k}" data-q="${esc((a.t + ' ' + a.s + ' ' + a.p + ' ' + a.g).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))}"><i>${svg57(a.k)}</i><span><b>${a.t}</b><small>${a.s}</small></span></button>`).join('')}</div></section>`).join('')}
      <p class="cr57-nada" hidden>Nada coincide. Pruebe con otra palabra o use el buscador general (Ctrl K).</p></div>
    <footer class="cr57-f"><span><kbd>N</kbd> abre esta ventana desde cualquier parte</span><span><kbd>Ctrl</kbd><kbd>K</kbd> buscar en toda la finca</span><span><kbd>?</kbd> atajos</span></footer></div>`;
  document.documentElement.classList.add('cr57-on'); requestAnimationFrame(() => o.classList.add('open')); setTimeout(() => { const q = document.getElementById('cr57-q'); if (q && window.matchMedia('(min-width: 761px)').matches) q.focus(); }, 60); }
function cerrarCR57() { const o = document.getElementById('cr57'); if (!o) return; o.classList.remove('open'); document.documentElement.classList.remove('cr57-on'); }
function filtrar57(v) { const q = String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); const o = document.getElementById('cr57'); if (!o) return; o.classList.toggle('buscando', !!q); let n = 0;
  o.querySelectorAll('.cr57-l button').forEach(b => { const ok = !q || q.split(/\s+/).every(w => b.dataset.q.includes(w)); b.hidden = !ok; if (ok) n++; b.classList.remove('pri'); });
  o.querySelectorAll('.cr57-g').forEach(s => s.hidden = ![...s.querySelectorAll('button')].some(b => !b.hidden)); const f = o.querySelector('.cr57-l button:not([hidden])'); if (q && f) f.classList.add('pri'); o.querySelector('.cr57-nada').hidden = !q || n > 0; }
function teclaCR57(e) { if (e.key === 'Escape') { cerrarCR57(); return; } if (e.key === 'Enter') { const b = document.querySelector('#cr57 .cr57-l button.pri') || document.querySelector('#cr57.buscando .cr57-l button:not([hidden])'); if (b) { e.preventDefault(); b.click(); } } }
window.abrirRegistrar = centroRegistro57; try { abrirRegistrar = centroRegistro57; } catch (e) {}

/* ---------- Hoy: accesos grandes y lo pendiente, arriba de todo ---------- */
function pintarHoy57() { const v = document.getElementById('view-hoy'); if (!v) return; const ant = document.getElementById('hoy57'); if (ant) ant.remove(); const cab = v.querySelector('.h46-cab'); if (!cab) return;
  const C = continuar57(); const top = masUsadas57(4);
  cab.insertAdjacentHTML('afterend', `<section class="hoy57" id="hoy57"><div class="hoy57-acc">${top.map(a => `<button type="button" onclick="hacer57('${a.k}')"><i>${svg57(a.k)}</i><span><b>${a.t}</b><small>${a.s}</small></span></button>`).join('')}<button type="button" class="todo" onclick="centroRegistro57()"><i><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></i><span><b>Todo lo que puede registrar</b><small>16 tipos de registro · tecla N</small></span></button></div>
    ${C.length ? `<div class="hoy57-sigue"><span>Siga donde quedó</span>${C.map(c => `<button type="button" onclick="${c.fn.replace('cerrarCR57();', '')}"><i>${svg57(c.ic)}</i><b>${esc(c.t)}</b><small>${esc(c.s)}</small></button>`).join('')}</div>` : ''}</section>`); }
const _renderHoy57 = renderHoy; renderHoy = function () { _renderHoy57.apply(this, arguments); try { pintarHoy57(); } catch (e) { dlog('✗ hoy 57: ' + e.message, 'err'); } };

/* ---------- Atajos de teclado ---------- */
function atajos57() { openModal(`<h3>Atajos de teclado</h3><p class="hint">Para moverse por la app sin buscar en los menús.</p><div class="at57">${[['N', 'Registrar algo nuevo'], ['Ctrl K', 'Buscar o ejecutar en toda la finca'], ['G luego H', 'Ir a Hoy'], ['G luego C', 'Ir a Cosecha'], ['G luego P', 'Ir a Personal'], ['G luego L', 'Ir a Labores'], ['G luego S', 'Ir al seguimiento del cultivo'], ['G luego M', 'Ir a la Maqueta'], ['G luego F', 'Ir a Finanzas'], ['G luego V', 'Ir a Ventas'], ['G luego R', 'Ir a Reportes'], ['Esc', 'Cerrar cualquier ventana'], ['?', 'Ver estos atajos']].map(([k, t]) => `<div><span>${k.split(' ').map(x => x === 'luego' ? '<i>luego</i>' : `<kbd>${x}</kbd>`).join(' ')}</span><b>${t}</b></div>`).join('')}</div><div class="modal-actions"><button class="btn primary" onclick="closeModal()">Entendido</button></div>`); }
(function () { let g = 0; const IR = { h: 'hoy', c: 'panel', p: 'personal', l: 'planeacion', s: 'campo', m: 'mapa', f: 'finanzas', v: 'comercial', r: 'reportes', t: 'tablero' };
  document.addEventListener('keydown', e => { const t = e.target; if (e.ctrlKey || e.metaKey || e.altKey) return; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector('.modal-overlay.open, .j44.open, #i41') || document.documentElement.classList.contains('cr57-on')) { return; }
    const k = e.key.toLowerCase(); if (g && Date.now() - g < 1200 && IR[k]) { e.preventDefault(); g = 0; ir(IR[k]); return; } g = 0;
    if (k === 'n') { e.preventDefault(); centroRegistro57(); } else if (k === 'g') { g = Date.now(); } else if (e.key === '?') { e.preventDefault(); atajos57(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('cr57-on')) cerrarCR57(); }); })();

/* ---------- Encabezado: el área es un enlace para volver a su primera vista ---------- */
function migas57() { const eb = document.getElementById('eyebrow27'); if (!eb || eb.dataset.v57) return; eb.dataset.v57 = '1'; eb.setAttribute('role', 'link'); eb.tabIndex = 0; eb.title = 'Volver al inicio de esta área';
  const go = () => { try { const v = (document.querySelector('.view.active') || {}).id || ''; const a = areaDe27(v.replace('view-', '')); if (a && a.v[0]) ir(a.v[0]); } catch (e) {} }; eb.onclick = go; eb.onkeydown = e => { if (e.key === 'Enter') go(); }; }
setTimeout(migas57, 400);

/* ---------- Pestañas siempre a la vista: nada escondido en «Más»; la barra se desliza y la pestaña activa queda centrada ---------- */
try { pestanas27 = function () {}; desborde29 = function () {}; } catch (e) {}
function pestanasVisibles57() { document.querySelectorAll('.p27-mas').forEach(m => m.remove()); document.querySelectorAll('.p27-oculto').forEach(b => b.classList.remove('p27-oculto'));
  document.querySelectorAll('.subnav, .cs-tabs, [role=tablist]').forEach(bar => { if (bar.closest('.modal-box')) return; const on = bar.querySelector('.on, .active, [aria-selected="true"]'); if (on && bar.scrollWidth > bar.clientWidth) { const x = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2; bar.scrollLeft = Math.max(0, x); } }); }
(function () { let t = null; const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(pestanasVisibles57, 60); }); const go = () => { const c = document.getElementById('content'); if (c) obs.observe(c, { childList: true, subtree: true }); pestanasVisibles57(); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0); })();
