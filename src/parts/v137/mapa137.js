/* ================= v137 · El Tesoro trazada sola con su plano y mapa realista de finca y lotes =================
   1) Al cargar los datos, si El Tesoro no tiene el lindero del plano georreferenciado (22 puntos MAGNA-SIRGAS con cotas),
      la app lo aplica sola: lindero, georreferencia, altitud, área del título, Lote 1 y Lote 2 y el entorno. Guarda el trazado
      anterior para poder volver a él.
   2) En Finca › Maqueta, El Tesoro se ve con la maqueta realista dentro del mapa (finca y cada lote, con sus linderos sobre
      el terreno y la cámara sobre el lote elegido). Un interruptor vuelve a las capas de datos. */
const planoAplicado137 = f => !!(f && f.forma && f.forma.fuente === TESORO128.fuente && f.forma.pts && f.forma.pts.length >= 20);
function aplicarPlanoTesoro137(silencio) {
  const f = typeof fincaTesoro136 === 'function' ? fincaTesoro136() : null; if (!f || f.plano137 || planoAplicado137(f)) return false;
  const T0 = T128; let bor = null; try { bor = localStorage.getItem('so-traza128'); } catch (e) {}
  try {
    const antes = { forma: f.forma ? clonar(f.forma) : null, geoRef: f.geoRef ? clonar(f.geoRef) : null, lotes: lotes.filter(l => l.fincaId === f.id).map(l => ({ id: l.id, forma: l.forma ? clonar(l.forma) : null, hectareas: l.hectareas })) };
    T128 = { paso: 1, fid: f.id, borde: [], ref: f.geoRef && isFinite(f.geoRef.lat) ? f.geoRef : null, lotes: [], hist: [], zona: 'auto', titulo: n0(f.areaTotal) * 10000 || null, altitud: n0(f.altitud) || null };
    cargarTesoro128(f); const B = T128.borde; if (!B || B.length < 20) return false;
    if (T128.ref) f.geoRef = { lat: redondear(T128.ref.lat, 6), lon: redondear(T128.ref.lon, 6) };
    f.forma = { pts: B.map(p => [r2_128(p[0]), r2_128(p[1]), p[2] == null ? null : n0(p[2])]), fuente: TESORO128.fuente, metodo: 'plano', actualizada: hoyLocal() };
    if (!n0(f.areaTotal)) f.areaTotal = String(redondear(TESORO128.titulo / 10000, 4)); if (!n0(f.altitud)) f.altitud = String(TESORO128.altitud);
    const n = []; T128.lotes.forEach(o => { const l = o.lid ? lotes.find(x => x.id === o.lid) : null; if (!l) return; l.forma = { pts: o.poly.map(p => [r2_128(p[0]), r2_128(p[1]), null]), fuente: 'Plano georreferenciado (división propuesta)', actualizada: hoyLocal() }; l.hectareas = String(redondear(areaPoligono(o.poly) / 10000, 4)); n.push(l.nombre); });
    f.plano137 = { fecha: hoyLocal(), lotes: n, antes };
    registrarCambio('finca', f.id, f.nombre, 'Lindero', 'Plano georreferenciado aplicado al abrir la app: 22 puntos, ' + num(Math.round(areaPoligono(B.map(p => [p[0], p[1]])))) + ' m²');
    try { ponerEntorno128(f.id); } catch (e) {} try { geoLimpiarCache(); } catch (e) {} guardarEstado();
    if (!silencio && typeof toast === 'function') toast('El Tesoro quedó trazada con su plano georreferenciado: 22 puntos, linderos y cotas' + (n.length ? ', y ' + n.join(' y ') : '') + '.', 'ok');
    return true;
  } catch (e) { return false; } finally { T128 = T0; try { if (bor == null) localStorage.removeItem('so-traza128'); else localStorage.setItem('so-traza128', bor); } catch (e) {} }
}
function volverTrazado137() { const f = fincaTesoro136(); const a = f && f.plano137 && f.plano137.antes; if (!a) return;
  f.forma = a.forma; f.geoRef = a.geoRef; (a.lotes || []).forEach(o => { const l = lotes.find(x => x.id === o.id); if (l) { l.forma = o.forma; l.hectareas = o.hectareas; } });
  f.plano137 = { fecha: hoyLocal(), vuelto: true }; registrarCambio('finca', f.id, f.nombre, 'Lindero', 'Volvió al trazado anterior al plano'); try { geoLimpiarCache(); } catch (e) {} guardarEstado(); mq137.key = ''; try { renderTodo(); } catch (e) { renderMapa(); } toast('Volvimos al trazado que tenía antes del plano.', 'ok'); }
const _alCargarDatos137 = alCargarDatos;
alCargarDatos = function () { const r = _alCargarDatos137.apply(this, arguments); setTimeout(() => { if (aplicarPlanoTesoro137()) { try { renderTodo(); } catch (e) {} } }, 400); return r; };
const _aplicarEstado137 = aplicarEstado;
aplicarEstado = function () { const r = _aplicarEstado137.apply(this, arguments); clearTimeout(window.__t137); window.__t137 = setTimeout(() => { if (aplicarPlanoTesoro137()) { try { renderTodo(); } catch (e) {} } }, 600); return r; };

/* ---------- mapa realista dentro de Finca › Maqueta ---------- */
const mq137 = { key: '', foco: null };
function lotesLL137(f) { return lotes.filter(l => l.fincaId === f.id && activo(l) && l.forma && l.forma.pts && l.forma.pts.length >= 3).map(l => ({ id: l.id, n: l.nombre, ha: num(redondear(n0(l.hectareas) || areaPoligono(l.forma.pts.map(p => [n0(p[0]), n0(p[1])])) / 10000, 2)) + ' ha', ll: l.forma.pts.map(p => desproyectar(n0(p[0]), n0(p[1]), f.geoRef)).map(q => [redondear(q[0], 7), redondear(q[1], 7)]) })); }
function html137(embed, foco) { const f = fincaTesoro136(); const base = window.__MAQUETA136__ || ''; if (!f || !base) return base; const E = { embed: !!embed, foco: foco || null, lotes: f.geoRef ? lotesLL137(f) : [] };
  const S = '<scr' + 'ipt'; return base.replace(S + ' src="https://cdnjs', S + '>window.__EMB__=' + JSON.stringify(E).replace(/</g, '\\u003c') + ';<' + '/scr' + 'ipt>' + S + ' src="https://cdnjs'); }
const realOn137 = () => mapaSt.real137 !== false;
function vistaReal137(v) { mapaSt.real137 = !!v; try { guardarUI && guardarUI(); } catch (e) {} renderMapa(); }
function pintarReal137() {
  const v = document.getElementById('view-mapa'), w = document.getElementById('mapa-wrap'); if (!v || !w) return; const f = (typeof fincas !== 'undefined' ? fincas : []).find(x => x.id === mapaSt.fincaId);
  const tb = v.querySelector('.mapa-toolbar'); let t = document.getElementById('mq137-t'); const ok = esTesoro136(f) && f.geoRef && planoAplicado137(f) && ['finca', 'lote', '3d'].includes(mapaSt.modo);
  if (!ok) { if (t) t.remove(); ['mq137-a', 'mq137-pie'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); w.classList.remove('mq137-on'); v.classList.remove('mq137-real'); const o = document.getElementById('mq137'); if (o) o.remove(); mq137.key = ''; return; }
  if (!t && tb) { tb.insertAdjacentHTML('afterbegin', `<div class="seg mq137-t" id="mq137-t" role="tablist" aria-label="Tipo de mapa"><button data-r="1" onclick="vistaReal137(true)">Maqueta real</button><button data-r="0" onclick="vistaReal137(false)">Capas de datos</button></div>`); t = document.getElementById('mq137-t'); }
  if (t) t.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.r === '1') === realOn137()));
  let ac = document.getElementById('mq137-a'); const vuelta = !!(f.plano137 && f.plano137.antes && f.plano137.antes.forma);
  if (realOn137()) { if (!ac && t) { t.insertAdjacentHTML('afterend', `<div class="mq137-a" id="mq137-a">${vuelta ? '<button class="btn ghost small" onclick="volverTrazado137()">Volver al trazado anterior</button>' : ''}<button class="btn ghost small" onclick="abrirMaqueta136()">Pantalla completa</button></div>`); } } else if (ac) ac.remove();
  let pie = document.getElementById('mq137-pie'); if (realOn137()) { if (!pie) w.insertAdjacentHTML('afterend', '<p class="mq137-pie" id="mq137-pie">Lindero y cotas del plano georreferenciado: 22 puntos MAGNA-SIRGAS, ±5 m. Cafetal, sombrío, vía y casas según sus vistas de Google Earth. Toque un vértice para ver sus coordenadas.</p>'); } else if (pie) pie.remove();
  const card = document.getElementById('mq136'); if (card) card.style.display = realOn137() ? 'none' : ''; v.classList.toggle('mq137-real', realOn137());
  if (!realOn137()) { w.classList.remove('mq137-on'); return; }
  w.classList.add('mq137-on'); const foco = mapaSt.modo === 'lote' ? mapaSt.loteId : null; const L = lotesLL137(f); const key = f.id + '|' + JSON.stringify(L.map(l => [l.id, l.n, l.ll.length, l.ll[0]]));
  let o = document.getElementById('mq137');
  if (!o || mq137.key !== key) { if (o) o.remove(); w.insertAdjacentHTML('beforeend', `<div class="mq137" id="mq137"><iframe title="Mapa realista de El Tesoro" sandbox="allow-scripts"></iframe></div>`);
    o = document.getElementById('mq137'); o.querySelector('iframe').srcdoc = html137(true, foco); mq137.key = key; mq137.foco = foco; return; }
  if (mq137.foco !== foco) { mq137.foco = foco; try { o.querySelector('iframe').contentWindow.postMessage({ foco137: foco }, '*'); } catch (e) {} }
}
const _renderMapa137 = renderMapa;
renderMapa = function () { const r = _renderMapa137.apply(this, arguments); try { pintarReal137(); } catch (e) {} return r; };
// la pantalla completa también muestra los lotes y abre sobre el lote elegido
const _abrirMaqueta137 = abrirMaqueta136;
abrirMaqueta136 = function () { const b = window.__MAQUETA136__; try { window.__MAQUETA136__ = html137(false, mapaSt.modo === 'lote' ? mapaSt.loteId : null); return _abrirMaqueta137.apply(this, arguments); } finally { window.__MAQUETA136__ = b; } };
// tocar una capa de datos cambia a las capas de datos
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#mp-capas button'); if (b && realOn137() && document.getElementById('mq137')) { mapaSt.real137 = false; setTimeout(renderMapa, 0); } }, true);
// el 3D descansa cuando no se ve (otra pantalla, fuera de la vista o la maqueta a pantalla completa), para ahorrar batería
function pausa137(v) { const i = document.querySelector('#mq137 iframe'); if (i && i.contentWindow) try { i.contentWindow.postMessage({ pausa137: !!v }, '*'); } catch (e) {} }
let vis137 = true; const io137 = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(e => { vis137 = e.isIntersecting; pausa137(!vis137 || document.hidden || !!document.getElementById('mq136-o')); })) : null;
const _pintarReal137b = pintarReal137; pintarReal137 = function () { const r = _pintarReal137b.apply(this, arguments); const o = document.getElementById('mq137'); if (o && io137 && !o.__io) { o.__io = 1; io137.observe(o); } return r; };
document.addEventListener('visibilitychange', () => pausa137(document.hidden || !vis137));
const _abrir137b = abrirMaqueta136; abrirMaqueta136 = function () { pausa137(true); return _abrir137b.apply(this, arguments); };
const _cerrar137b = cerrarMaqueta136; cerrarMaqueta136 = function () { const r = _cerrar137b.apply(this, arguments); pausa137(!vis137 || document.hidden); return r; };
