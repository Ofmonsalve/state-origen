/* ================= v101 · Más rápida: solo se dibuja la pantalla abierta, el terreno se calcula por partes y queda guardado en el teléfono ================= */
function rendersActivos101() {
  const M = { panel: [render], gestion: [renderGestionTablas], personal: [renderTrabajadores, renderOperacion], operacion: [renderOperacion], finanzas: [renderFinanzas],
    analisis: [renderAnalisis], planeacion: [renderPlaneacion], hoy: [renderHoy], mapa: [renderMapa], tablero: [renderTablero], suelo: [renderSueloClima],
    disenos: [renderDisenos], agronomia: [renderAgronomia], comercial: [renderComercial] };
  return M[vistaActual] || [];
}
function raizPase101() {
  const c = document.getElementById('content'); if (!c) return null;
  return c.querySelector('.view.active') || c;
}

/* Terreno realista: primero una versión liviana al instante; la detallada se calcula en ratos libres y se guarda en el teléfono */
const TEXIDB101 = new Map(); let texListo101 = false; const texEnCurso101 = new Set();
function hashTex101(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'tex101:' + (h >>> 0).toString(36) + ':' + s.length; }
function correrTex101(g) { let r; do { r = g.next(); } while (!r.done); return r.value; }
const cargaTex101 = (async function () {
  try {
    const idx = await IDB96.get('tex101:idx'); if (!Array.isArray(idx)) return;
    for (const k of idx) { const o = await IDB96.get(k); if (o && o.blob && window.createImageBitmap) { try { TEXIDB101.set(k, { bm: await createImageBitmap(o.blob), mpp: o.mpp }); } catch (e) {} } }
  } catch (e) {} finally { texListo101 = true; if (TEXIDB101.size) redibujarTerreno101(); }
})();
function redibujarTerreno101() {
  try { if (vistaActual === 'tablero' && typeof tbMaqueta === 'function') tbMaqueta(); } catch (e) {}
  try { if (vistaActual === 'mapa' && typeof dibujarMapa === 'function') dibujarMapa(); } catch (e) {}
}
function texturaReal(fincaId) {
  const key = correrTex101(texGen101(fincaId, 0, true)); if (key == null) return null;
  const t = TEX_REAL.get(key); if (t && !t.prov) return t;
  const h = hashTex101(key); const g = TEXIDB101.get(h);
  if (g) { const cv = document.createElement('canvas'); cv.width = g.bm.width; cv.height = g.bm.height; const cx = cv.getContext && cv.getContext('2d'); if (cx) { cx.drawImage(g.bm, 0, 0);
    const r = { cv, caja: cajaRealFinca(fincaId), mpp: g.mpp }; TEX_REAL.set(key, r); return r; } }
  if (t) return t;
  const liv = correrTex101(texGen101(fincaId, 520)); if (!liv) return liv; liv.prov = true; TEX_REAL.set(key, liv);
  if (TEX_REAL.size > 6) TEX_REAL.delete(TEX_REAL.keys().next().value);
  detallarTex101(fincaId, key, h);
  return liv;
}
function detallarTex101(fincaId, key, h) {
  if (texEnCurso101.has(key)) return; texEnCurso101.add(key);
  const arrancar = () => {
    if (!texListo101) { setTimeout(arrancar, 300); return; }
    if (TEXIDB101.has(h)) { TEX_REAL.delete(key); texEnCurso101.delete(key); redibujarTerreno101(); return; }
    const gen = texGen101(fincaId, 2200);
    const paso = (dl) => {
      const fin = performance.now() + (dl && dl.timeRemaining ? Math.max(4, Math.min(12, dl.timeRemaining())) : 8); let r;
      do { r = gen.next(); } while (!r.done && performance.now() < fin);
      if (!r.done) { (window.requestIdleCallback || (f => setTimeout(f, 16)))(paso, { timeout: 200 }); return; }
      const res = r.value; texEnCurso101.delete(key); if (!res) return;
      TEX_REAL.set(key, res); redibujarTerreno101();
      try { res.cv.toBlob(blob => { if (!blob) return; IDB96.set(h, { blob, mpp: res.mpp }); IDB96.get('tex101:idx').then(idx => { idx = Array.isArray(idx) ? idx.filter(x => x !== h) : []; idx.push(h); while (idx.length > 4) IDB96.del(idx.shift()); IDB96.set('tex101:idx', idx); }); }, 'image/png'); } catch (e) {}
    };
    setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 16)))(paso, { timeout: 400 }), 900);
  };
  arrancar();
}
/* Pestañas: la activa se marca con estilo fijo, sin medir y mover un indicador en cada cambio (evita recalcular la página entera) */
indicadores58 = function () {};
/* Guía de puesta al día: el paso se marca como completado aunque la pantalla se haya repintado antes */
(function () { const _g = guardarEstado; guardarEstado = function () { const antes = (typeof G30 !== 'undefined' && G30.activo) ? G30.actual : null; const r = _g.apply(this, arguments);
  if (antes) setTimeout(() => { try { if (!G30.activo) return; if (!pasos30().some(x => x.k === antes)) { G30.actual = null; pintarGuia30(true); } } catch (e) {} }, 320); return r; }; })();
/* Datos incompletos: en palabras, no un porcentaje de "confiabilidad" */
function faltan101(cd) { return (cd && cd.items || []).filter(i => i.pctv < 99.5).sort((a, b) => a.pctv - b.pctv); }
function corto101(t) { const M = { 'Cosecha con horas registradas': 'horas en las jornadas de cosecha', 'Cosecha vinculada a un lote': 'el lote de algunas pesadas', 'Lotes con área registrada': 'el área de los lotes',
  'Cereza recolectada que ya pasó por beneficio': 'el beneficio de la cereza recogida', 'Ventas con precio': 'el precio de algunas ventas', 'Lotes con muestreo de broca en los últimos 45 días': 'el muestreo de broca' }; return M[t] || String(t).toLowerCase(); }
function faltanTexto101(cd) { const f = faltan101(cd); if (!cd || !cd.items || !cd.items.length) return 'Sin datos en este periodo'; if (!f.length) return 'Datos completos';
  return 'Falta ' + f.slice(0, 2).map(i => corto101(i.t)).join(' y ') + (f.length > 2 ? ' y ' + (f.length - 2) + ' más' : ''); }
/* Cinta: Nueva York con la cotización del día cuando la hay */
(function () { const base = datosCinta60; datosCinta60 = function () { const L = base.apply(this, arguments); try { const M = mercado67(); const it = L.find(x => x.t === 'Bolsa NY');
  if (it && M.nyVivo && M.nyHora && String(M.nyHora).slice(0, 10) >= String(M.fecha || '')) { it.v = num(redondear(M.nyVivo, 2)); it.tip = 'Contrato C ' + haceTxt67(M.nyHora) + (M.nyFuente ? ' · ' + M.nyFuente : ''); } } catch (e) {} return L; }; })();
