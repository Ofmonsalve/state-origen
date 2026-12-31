/* ================= v162 · Que lo nuevo se vea y que la app diga qué versión tiene =================
   Omar (30 dic, 8:52 p. m.): «Casi no has cargado nada a la app real, me muestras pero no públicas realmente».
   La página sí servía la v161, pero lo nuevo quedaba escondido: el Mapa 3D no tenía entrada en el computador,
   la Lámina seguía con el 3D viejo, los códigos nuevos estaban apagados sin aviso, la ficha de un lote sin diseño
   salía como un recuadro verde vacío y el área en café decía 0 ha. Esta capa:
   1. Muestra la versión (Ajustes, diagnóstico) y avisa cuando hay una más nueva publicada, con un botón para cargarla.
   2. Abre una vez «Lo nuevo» con cada novedad y un botón que lleva a ella; queda en Ajustes y en el menú.
   3. Pone el Mapa 3D, corregir la forma, zoqueo y códigos en el menú lateral del computador y arriba de la Maqueta.
   4. La Lámina abre el Mapa 3D nuevo.
   5. Ficha y Maqueta de un lote sin diseño de siembra: dibuja la forma real del lote y explica qué falta.
   6. Área en café y plantas con lo que sí hay (forma del lote, área registrada, plantas vivas). */
const FECHA162 = '31 dic 2026';
/* La app se ve de noche aunque el teléfono o el computador estén en tema claro. Procesamiento (v160) leía ese tema claro y pintaba
   una tarjeta blanca con letras que no se leían debajo. Mientras usted no elija «Día», la app queda en noche en todas las pantallas. */
function tef162() { const r = document.documentElement; if (r.getAttribute('data-theme') !== 'light' && r.getAttribute('data-sol95') !== '1' && r.getAttribute('data-tef') !== 'dark') r.setAttribute('data-tef', 'dark'); }
tef162(); try { new MutationObserver(tef162).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tef', 'data-theme', 'data-sol95'] }); } catch (e) {}
function verNum162(v) { return parseFloat(String(v || '').replace(/[^\d.]/g, '')) || 0; }
function tieneF162(n) { return typeof window[n] === 'function'; }
function corre162(js) { try { (new Function(js))(); } catch (e) { try { toast('No se pudo abrir: ' + e.message, 'err'); } catch (x) {} } }

/* ---------- 1. versión visible y aviso de actualización ---------- */
function marcaVersion162() { try {
    const h = document.querySelector('#debug-panel .dp-head b'); if (h && !h.dataset.v162) { h.textContent = 'Diagnóstico en vivo · versión ' + APP_VERSION; h.dataset.v162 = '1'; }
    const aj = document.getElementById('view-ajustes'); if (aj && !aj.querySelector('.ver162')) aj.insertAdjacentHTML('beforeend', `<div class="ver162"><div><small>Versión instalada</small><b>State Origen ${APP_VERSION}</b><span>Publicada el ${FECHA162}. Cuando se publique una nueva, la app lo avisa arriba.</span></div><div class="ver162-acc"><button type="button" class="btn ghost" onclick="abrirNovedades162()">Lo nuevo</button><button type="button" class="btn ghost" onclick="buscarVersion162(true)">Buscar actualización</button></div></div>`);
  } catch (e) {} }
let _ultimaBusqueda162 = 0;
async function buscarVersion162(manual) { if (!manual && Date.now() - _ultimaBusqueda162 < 120000) return; _ultimaBusqueda162 = Date.now();
  try { const r = await fetch(location.pathname + '?v162=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); const t = await r.text(); const m = t.match(/APP_VERSION = '([\d.]+)'/); const nueva = m ? m[1] : null;
    if (nueva && verNum162(nueva) > verNum162(APP_VERSION)) avisoVersion162(nueva); else if (manual) toast('Tiene la versión más reciente: ' + APP_VERSION + '.', 'ok');
  } catch (e) { if (manual) toast('No se pudo revisar ahora (sin conexión). Tiene la versión ' + APP_VERSION + '.', 'info'); } }
function avisoVersion162(v) { if (document.getElementById('upd162')) return; document.body.insertAdjacentHTML('beforeend', `<div id="upd162" class="upd162" role="status"><div><b>Hay una versión nueva de State Origen (${v})</b><span>Usted tiene la ${APP_VERSION}. Actualizar toma un segundo y no borra nada.</span></div><button type="button" class="upd162-go" onclick="location.reload()">Actualizar ahora</button><button type="button" class="upd162-x" aria-label="Más tarde" onclick="this.parentElement.remove()">×</button></div>`); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') buscarVersion162(false); });
window.addEventListener('focus', () => buscarVersion162(false));
setInterval(() => buscarVersion162(false), 10 * 60 * 1000);
setTimeout(() => buscarVersion162(false), 15000);

/* ---------- 2. Lo nuevo ---------- */
const NOV162 = [
  { v: '162.4', t: 'Lo nuevo a la vista y códigos nuevos', d: 'Los códigos nuevos de la finca quedan activados y ahora se ven: cada persona lleva su código (R001, E001) en Personal y en las planillas, y cada lote el suyo (TES-L01) en la Maqueta y en las listas de lotes. Los anteriores siguen guardados en cada registro y puede volver a ellos en Códigos de los lotes. La app dice qué versión tiene y avisa cuando hay una más nueva. El Mapa 3D, corregir la forma de un lote, el zoqueo y los códigos quedaron en el menú del computador y arriba de la Maqueta.', b: [] },
  { v: '161', t: 'Informes «Folio de origen»', d: 'Todos los informes y PDF con portada, lectura ejecutiva, tablas y conclusión de nivel profesional.', b: [['Ver los informes', "ir('reportes')"]] },
  { v: '160', t: 'Procesamiento y trazabilidad', d: 'Mandar café a procesar en tres pasos, canecas y secaderos, y el recorrido de cada bache con su código.', b: [['Abrir Procesamiento', "ir('poscosecha')"]] },
  { v: '159', t: 'Planilla de labores y de cosecha', d: 'Labores con cuadrilla, lote, entrada, salida y pausas. Cosecha con varias personas a la vez. Fechas y horas en su propia hoja. Dos variedades por lote. Ventas y pagos por valor del kilo.', b: [['Nueva planilla de labores', 'nuevaLabor70()'], ['Nueva jornada de cosecha', 'abrirJornada44()']] },
  { v: '158', t: 'Mapa 3D y clima automático', d: 'De Colombia a su finca con el relieve real, y una estación de clima que registra sola cada 30 minutos.', b: [['Abrir el Mapa 3D', 'mp156Abrir()'], ['Ver el clima', "ir('suelo')"]] },
  { v: '155', t: 'Zoqueo, forma de los lotes y códigos', d: 'Análisis de zoqueo común, a media altura o renovación con informe PDF. Corregir la forma de un lote con el dedo. Un solo sistema de códigos para toda la finca, que se activa cuando usted lo decida.', b: [['Zoqueo o renovación', 'abrirRZ155()'], ['Corregir la forma de un lote', 'abrirEditarLote155()'], ['Códigos de la finca', 'abrirCodigos155()']] }];
function abrirNovedades162() { try { cerrar117(); } catch (e) {} const on = tieneF162('on155') && on155();
  const filas = NOV162.map(n => `<article class="nov162-i"><header><span class="nov162-v">v${n.v}</span><b>${esc(n.t)}</b></header><p>${esc(n.d)}</p>${n.v === '155' && !on ? '<p class="nov162-ojo">Los códigos nuevos están apagados: sus lotes siguen con los nombres de antes hasta que usted toque «Usar los códigos nuevos».</p>' : ''}${n.b.length ? `<div class="nov162-b">${n.b.filter(([, js]) => tieneF162(js.split('(')[0])).map(([t, js]) => `<button type="button" class="btn ghost small" onclick="closeModal();corre162(${esc(JSON.stringify(js))})">${esc(t)}</button>`).join('')}</div>` : ''}</article>`).join('');
  openModal(`<div class="nov162"><small>State Origen ${APP_VERSION} · ${FECHA162}</small><h3>Lo nuevo en su app</h3><p class="hint">Cada novedad tiene un botón que lo lleva a ella, en el celular y en el computador.</p>${filas}<div class="modal-actions"><button class="btn primary" onclick="closeModal()">Entendido</button></div></div>`);
  try { localStorage.setItem('so-nov-visto', APP_VERSION); } catch (e) {} }
function novedadesUnaVez162() { try { if (verNum162(localStorage.getItem('so-nov-visto')) >= verNum162(APP_VERSION)) return; if (document.querySelector('#modal-overlay.open, #u117-ind.open')) { setTimeout(novedadesUnaVez162, 6000); return; } const lg = document.getElementById('fb104-go'); if (lg && lg.offsetParent) { setTimeout(novedadesUnaVez162, 6000); return; } abrirNovedades162(); } catch (e) {} }
setTimeout(novedadesUnaVez162, 4500);

/* ---------- 3 y 4. entradas en el menú lateral, la Maqueta y la Lámina ---------- */
function boton162(t, js, cls) { return `<button type="button" class="nav-item e162 ${cls || ''}" onclick="corre162(${esc(JSON.stringify(js))})">${t}</button>`; }
function barra162(t, d, js, extra) { return `<div class="e162-bar"><button type="button" class="e162-3d" onclick="corre162(${esc(JSON.stringify(js))})"><span class="e162-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>${extra.length ? `<div class="e162-acc">${extra.map(([a, j]) => `<button type="button" class="btn ghost small" onclick="corre162(${esc(JSON.stringify(j))})">${esc(a)}</button>`).join('')}</div>` : ''}</div>`; }
function puertas162() {
  try { document.querySelectorAll('.f121-3d:not([data-v162])').forEach(b => { b.dataset.v162 = '1'; b.textContent = 'Mapa 3D'; b.setAttribute('onclick', "corre162('mp156Abrir()')"); b.title = 'De Colombia a su finca, con el relieve real'; }); } catch (e) {}
  try {
    const dis = document.querySelector('.area27-l [data-nav="disenos"]'); const gl = dis && dis.parentElement;
    if (gl && !gl.querySelector('.e162')) gl.insertAdjacentHTML('beforeend', boton162('Mapa 3D', 'mp156Abrir()', 'e162-oro') + boton162('Corregir la forma de un lote', 'abrirEditarLote155()') + boton162('Zoqueo o renovación', 'abrirRZ155()') + boton162('Códigos de los lotes', 'abrirCodigos155()'));
    const lab = document.querySelector('.area27-l [data-nav="operacion"], .area27-l [data-nav="planeacion"]'); const gb = lab && lab.parentElement;
    if (gb && !gb.querySelector('.e162')) gb.insertAdjacentHTML('beforeend', boton162('＋ Planilla de labores', 'nuevaLabor70()'));
    const cos = document.querySelector('.area27-l [data-nav="cosecha"]'); const gc = cos && cos.parentElement;
    if (gc && !gc.querySelector('.e162')) gc.insertAdjacentHTML('beforeend', boton162('＋ Jornada de cosecha', 'abrirJornada44()'));
    const com = document.querySelector('.area27-l [data-nav="comercial"]'); const gv = com && com.parentElement;
    if (gv && !gv.querySelector('.e162') && tieneF162('traza160')) gv.insertAdjacentHTML('beforeend', boton162('Trazabilidad por código', "ir('comercial');traza160()"));
    const pos = document.querySelector('.area27 [data-nav="poscosecha"]');
    const nav = document.querySelector('.nav27'); if (nav && !nav.querySelector('.nov162-ent')) nav.insertAdjacentHTML('afterbegin', `<button type="button" class="nov162-ent" onclick="abrirNovedades162()"><span>Lo nuevo</span><b>v${APP_VERSION}</b></button>`);
    const vm = document.getElementById('view-mapa'); if (vm && !vm.querySelector('.e162-bar')) vm.insertAdjacentHTML('afterbegin', `<div class="e162-bar"><button type="button" class="e162-3d" onclick="corre162('mp156Abrir()')"><span class="e162-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 18l5.5-8 3.5 5 2.5-3.5L21 18z"/><circle cx="16" cy="7" r="1.6"/></svg></span><span><b>Mapa 3D</b><small>De Colombia a su finca, con el relieve real</small></span></button><div class="e162-acc"><button type="button" class="btn ghost small" onclick="corre162('abrirEditarLote155()')">Corregir la forma de un lote</button><button type="button" class="btn ghost small" onclick="corre162('abrirRZ155()')">Zoqueo o renovación</button><button type="button" class="btn ghost small" onclick="corre162('abrirCodigos155()')">Códigos de los lotes</button></div></div>`);
    const vo = document.getElementById('view-operacion'); if (vo && !vo.querySelector('.e162-bar')) vo.insertAdjacentHTML('afterbegin', barra162('Planilla de labores', 'La cuadrilla, el lote al que se carga, entrada, salida y pausas de cada persona', 'nuevaLabor70()', [['Plan agronómico', "ir('agronomia')"]]));
    const vc = document.getElementById('view-cosecha'); if (vc && !vc.querySelector('.e162-bar')) vc.insertAdjacentHTML('afterbegin', barra162('Jornada de cosecha', 'Varias personas a la vez, hora inicial y final, y pausas con su hora', 'abrirJornada44()', []));
    const vp = document.getElementById('view-poscosecha'); if (vp && !vp.querySelector('.e162-bar') && tieneF162('abrirTraza160')) vp.insertAdjacentHTML('afterbegin', barra162('Trazabilidad', 'Del árbol a la venta: escriba o lea cualquier código', 'abrirTraza160()', []));
    avisoCodigos162();
  } catch (e) {} }
/* v162.4: corre a lo sumo cada 200 ms y siempre alcanza a correr, aunque la pantalla cambie sin parar (antes esperaba a que dejara de cambiar) */
function cada162(fn, ms) { let t = 0, ult = 0; return () => { if (t) return; t = setTimeout(() => { t = 0; ult = Date.now(); try { fn(); } catch (e) {} }, Math.max(0, ms - (Date.now() - ult))); }; }
(function () { const go = cada162(() => { puertas162(); marcaVersion162(); }, 200); try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); } catch (e) {} go(); setInterval(go, 3000); })();

/* códigos nuevos sin activar: decirlo donde se ven los nombres de los lotes */
function avisoCodigos162() { try { if (!tieneF162('on155') || on155()) { document.querySelectorAll('.cod162').forEach(x => x.remove()); return; }
    const html = `<div class="cod162"><b>Códigos nuevos sin activar</b><span>Sus lotes siguen con los códigos de antes. Con el sistema nuevo cada cosa de la finca queda con un código del mismo formato, y los anteriores se guardan.</span><button type="button" class="btn ghost small" onclick="corre162('abrirCodigos155()')">Ver la propuesta</button></div>`;
    const info = document.getElementById('mp-lote-info'); if (info && mapaSt && mapaSt.modo !== 'lote' && !info.parentElement.querySelector('.cod162')) info.insertAdjacentHTML('afterend', html);
  } catch (e) {} }

/* ---------- 5. ficha de un lote sin diseño de siembra ---------- */
function ptsForma162(l) { return l && l.forma && Array.isArray(l.forma.pts) && l.forma.pts.length >= 3 ? l.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null; }
function haForma162(l) { const p = ptsForma162(l); try { return p ? Math.abs(areaPoligono(p)) / 10000 : 0; } catch (e) { return 0; } }
function dibujarForma162(cv, l) { const pts = ptsForma162(l); const ctx = cv.getContext && cv.getContext('2d'); if (!ctx) return; const dpr = window.devicePixelRatio || 1; const W = cv.width / dpr, H = cv.height / dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16201A'); g.addColorStop(1, '#0E1511'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  if (!pts) return; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = 46, s = Math.min((W - pad * 2) / ((x1 - x0) || 1), (H - pad * 2 - 40) / ((y1 - y0) || 1));
  const ox = (W - (x1 - x0) * s) / 2, oy = (H - 40 - (y1 - y0) * s) / 2; const P = p => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = 'rgba(214,170,92,.14)'; ctx.fill(); ctx.strokeStyle = '#E3BD72'; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(227,189,114,.45)'; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
  pts.forEach(p => { const [x, y] = P(p); ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#F3DDA8'; ctx.fill(); }); }
function fichaSinDiseno162() { try { const cv = document.getElementById('fl-canvas'); if (!cv) return; const l = lotes.find(x => x.id === flSt.loteId); const host = cv.parentElement; const prev = host.querySelector('.fl162'); if (!l || geomLote(l)) { if (prev) prev.remove(); return; }
    dibujarForma162(cv, l); const ha = haForma162(l) || n0(l.hectareas); const tiene = !!ptsForma162(l);
    const html = `<div class="fl162"><small>${tiene ? 'Forma real del lote · ' + num(redondear(ha, 3)) + ' ha' : 'Lote sin forma dibujada'}</small><b>Falta el diseño de siembra</b><span>Con la distancia entre surcos y entre plantas, la app dibuja cada planta en esta forma, cuenta las plantas y le da código a cada una. Sin eso no hay mapa de plantas, broca ni roya por planta.</span><div><button type="button" class="btn primary small" onclick="abrirLoteEnMapa('${l.id}');ir('mapa');setTimeout(abrirDisenoLote,60)">Definir el diseño de siembra</button>${tiene ? '' : `<button type="button" class="btn ghost small" onclick="corre162(${esc(JSON.stringify("abrirEditarLote155('" + l.id + "')"))})">Dibujar la forma</button>`}</div></div>`;
    if (prev) prev.outerHTML = html; else { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.insertAdjacentHTML('beforeend', html); }
    const leg = document.getElementById('fl-leg'); if (leg) leg.innerHTML = '<span class="nota">' + (tiene ? 'Forma real del lote, sin diseño de siembra todavía' : 'Sin forma ni diseño de siembra') + '</span>';
  } catch (e) {} }
if (typeof dibujarFichaMapa === 'function') { const _dfm162 = dibujarFichaMapa; dibujarFichaMapa = function () { const r = _dfm162.apply(this, arguments); fichaSinDiseno162(); return r; }; }

/* ---------- 6. área en café y plantas con lo que sí hay ---------- */
function haLote162(l) { const g = geomLote(l); if (g) return g.ha; return haForma162(l) || n0(l.hectareas); }
function ponerKV162(host, etq, nueva, valor) { host.querySelectorAll('.kv').forEach(k => { const s = k.querySelector('span'), b = k.querySelector('b'); if (s && b && s.textContent.trim() === etq) { if (nueva) s.textContent = nueva; b.textContent = valor; } }); }
if (typeof renderInfoLote === 'function') { const _ril162 = renderInfoLote; renderInfoLote = function () { const r = _ril162.apply(this, arguments); try { if (mapaSt.modo !== 'lote') { const f = fincaMapa(); const host = document.getElementById('mp-lote-info'); if (f && host) { const ls = lotesDeFinca(f.id); const ha = ls.reduce((a, l) => a + haLote162(l), 0); const conD = ls.filter(l => geomLote(l)).length; const pv = ls.reduce((a, l) => a + (plantasL142(l) || 0), 0);
        ponerKV162(host, 'Área en café (forma del lote)', 'Área en café', num(redondear(ha, 2)) + ' ha');
        if (!conD) ponerKV162(host, 'Plantas codificadas', 'Plantas vivas (sin diseño de siembra)', num(pv)); else if (conD < ls.length) ponerKV162(host, 'Plantas codificadas', 'Plantas codificadas (' + conD + ' de ' + ls.length + ' lotes con diseño)', num(ls.reduce((a, l) => { const g = geomLote(l); return a + (g ? g.total : 0); }, 0))); } } } catch (e) {} avisoCodigos162(); return r; }; }
if (typeof renderPlantaSel === 'function') { const _rps162 = renderPlantaSel; renderPlantaSel = function () { const r = _rps162.apply(this, arguments); try { const m = document.querySelector('#mp-planta .i131-mini'); if (m && mapaSt.modo !== 'lote') { const b = m.querySelector('b'), s = m.querySelector('small'); if (b && n0(String(b.textContent).replace(/\D/g, '')) === 0) { const pv = lotesDeFinca(mapaSt.fincaId).filter(l => activo(l)).reduce((a, l) => a + (plantasL142(l) || 0), 0); if (pv) { b.textContent = num(pv); if (s) s.textContent = 'según densidad y área; falta el diseño de siembra'; } } } } catch (e) {} return r; }; }

/* ---------- v162.2 · códigos nuevos activados ----------
   Omar (31 dic, 6:28 a. m.): «Activar los códigos». Se activa una sola vez, en el equipo donde él abra la app con su cuenta, cuando
   sus datos ya bajaron de la nube: usa el mismo paso de «Usar los códigos nuevos» (adoptar155), que guarda en cada registro su
   código anterior y deja el botón «Volver a los anteriores». Si él ya volvió a los anteriores, no se vuelve a activar. */
function codigosAuto162() { try {
    if (typeof datosCargados === 'undefined' || !datosCargados || !dbNS) return false;
    if (!tieneF162('on155') || on155()) return true;
    const C = climaConfig && climaConfig.cod155; if (C && C.volvio) return true;
    const f = fincasActivas()[0] || fincas[0]; if (!f || !lotes.some(l => l.fincaId === f.id)) return true;
    if (localStorage.getItem('so-cod162')) return true; localStorage.setItem('so-cod162', new Date().toISOString());
    adoptar155(siglaPropuesta155(f)); setTimeout(() => { try { abrirCodigos155(); } catch (e) {} }, 400); return true;
  } catch (e) { try { dlog('✗ códigos 162: ' + e.message, 'err'); } catch (x) {} return true; } }
setTimeout(function esperarCod162(n) { n = n || 0; if (codigosAuto162()) return; if (n < 120) setTimeout(() => esperarCod162(n + 1), 1000); }, 20000);

/* ---------- v162.3 · los códigos nuevos a la vista ----------
   Omar (31 dic): activó los códigos y no los veía en la app. Quedaban guardados en cada registro, pero las pantallas seguían
   mostrando iniciales y nombres. Aquí cada persona y cada lote llevan su código donde aparecen: Personal, planillas de labores y
   de cosecha, la Maqueta y las listas de lotes. Solo se muestra; no cambia ningún dato. */
function codOn163() { try { return typeof on155 === 'function' && on155(); } catch (e) { return false; } }
function persona163(id) { try { return (trabajadores || []).concat(typeof empleados !== 'undefined' ? empleados || [] : []).find(x => x && String(x.id) === String(id)); } catch (e) { return null; } }
function personaNombre163(n) { try { n = String(n || '').trim().toLowerCase(); return (trabajadores || []).concat(typeof empleados !== 'undefined' ? empleados || [] : []).find(x => x && String(x.nombre || '').trim().toLowerCase() === n); } catch (e) { return null; } }
function loteCod163(l) { if (!l) return ''; const c = l.codigo155 || l.codigo; if (!c) return ''; try { return typeof codTraza116 === 'function' ? codTraza116(l) : c; } catch (e) { return c; } }
function chip163(c) { return '<i class="cod163" aria-label="código ' + esc(c) + '">' + esc(c) + '</i>'; }
function codigosVista163() {
  if (!codOn163()) return;
  try {
    // planillas de labores y jornadas de cosecha: botones de cada persona
    document.querySelectorAll('button[onclick*="agregarPL159("], button[onclick*="agregarPersona44("]').forEach(b => {
      if (b.querySelector('.cod163')) return; const m = (b.getAttribute('onclick') || '').match(/\(\s*'([^']+)'/); const p = m && persona163(m[1]);
      if (p && p.codigo) b.insertAdjacentHTML('beforeend', chip163(p.codigo)); });
    // jornada de cosecha: tarjetas de lote
    document.querySelectorAll('button[onclick^="elegirLote44("]').forEach(b => { if (b.querySelector('.cod163')) return; const m = (b.getAttribute('onclick') || '').match(/\(\s*'([^']+)'/); const l = m && lotes.find(x => String(x.id) === m[1]); const c = loteCod163(l); const t = b.querySelector('b'); if (c && t) t.insertAdjacentHTML('afterend', chip163(c)); });
    // personas ya agregadas a la planilla o a la jornada
    document.querySelectorAll('button[onclick^="quitarPersona44("], button[onclick^="quitarPL159("]').forEach(b => { const box = b.parentElement; if (!box || box.querySelector('.cod163')) return; const m = (b.getAttribute('onclick') || '').match(/\(\s*'([^']+)'/); let p = m && persona163(m[1]); let n = null;
      [...box.querySelectorAll('b, strong, span, div, h4')].some(e => { if (e.children.length) return false; const q = personaNombre163(e.textContent); if (q) { n = e; p = p && p.codigo ? p : q; return true; } return false; });
      if (p && p.codigo) { if (n) n.insertAdjacentHTML('afterend', chip163(p.codigo)); else b.insertAdjacentHTML('beforebegin', chip163(p.codigo)); } });
    // Personal: el equipo en círculos y la lista con el código como etiqueta
    document.querySelectorAll('#view-personal .p149-eq > span[title]').forEach(s => { if (s.dataset.cod163) return; const p = personaNombre163(s.title); if (p && p.codigo) { s.dataset.cod163 = p.codigo; s.classList.add('eq163'); } });
    document.querySelectorAll('#view-personal .name > span.mono').forEach(s => { if (/^[RE]\d{3}$/.test(s.textContent.trim())) s.classList.add('cod163'); });
    // Maqueta: lista de lotes
    document.querySelectorAll('button.mp-lote-row[onclick*="abrirLoteEnMapa("]').forEach(b => { if (b.querySelector('.cod163')) return; const m = (b.getAttribute('onclick') || '').match(/\(\s*'([^']+)'/); const l = m && lotes.find(x => String(x.id) === m[1]); const c = loteCod163(l); const t = b.querySelector('b'); if (c && t) t.insertAdjacentHTML('afterend', chip163(c)); });
    // listas desplegables de lotes en toda la app
    document.querySelectorAll('select option[value]').forEach(o => { if (o.dataset.cod163 === '1' || !o.value) return; const l = lotes.find(x => String(x.id) === o.value); if (!l) return; const c = loteCod163(l); if (!c) return; o.dataset.cod163 = '1'; if (o.textContent.indexOf(c) < 0) o.textContent = c + ' · ' + o.textContent; });
  } catch (e) { try { dlog('✗ códigos a la vista 163: ' + e.message, 'err'); } catch (x) {} }
}
(function () { const go = cada162(codigosVista163, 200); try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); } catch (e) {} setTimeout(go, 1500); setInterval(go, 3000); })();
