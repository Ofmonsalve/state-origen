/* ================= v144 · El Tesoro con su foto real =================
   La vista satelital de Google Earth que Omar subió quedó cuadrada con los 22 puntos del plano (homografía ajustada a todo
   el lindero: error medio 0,9 m, área 7.524 m² contra 7.525 m² del plano), sin el polígono, los rótulos ni el pin, a 25 cm
   por píxel en los metros del plano. Al abrir la app, si El Tesoro ya usa el plano y no tiene una foto cuadrada por él,
   la foto queda de fondo en el mapa de Finca, en el editor de lotes y en la maqueta 3D (la misma ruta de la v138). */
const FOTO144 = '__FOTO144__';
const CAJA144 = { x0: -130, x1: 160, y0: -95, y1: 95 };
async function ponerFoto144(forzar) { const f = typeof fincaTesoro136 === 'function' ? fincaTesoro136() : null; if (!f || !planoAplicado137(f)) return false;
  if (f.sat && f.sat.ge144 === 1 && !forzar) return false; if (f.sat && f.sat.cuadrada138 && !f.sat.ge144 && !forzar) return false;
  const p1 = (f.forma.pts || []).find(p => Math.abs(n0(p[0]) + 71.43) < 0.6 && Math.abs(n0(p[1]) - 17.56) < 0.6); if (!p1) return false;
  if (!f.geoRef || !isFinite(f.geoRef.lat)) { try { f.geoRef = { lat: redondear(T128.ref.lat, 6), lon: redondear(T128.ref.lon, 6) }; } catch (e) { return false; } }
  const id = 'sat-ge144-' + f.id; try { await guardarImg32(id, FOTO144); } catch (e) { return false; }
  if (f.sat && f.sat.id && f.sat.id !== id) f.satAntes144 = f.sat;
  const nw = desproyectar(CAJA144.x0, CAJA144.y1, f.geoRef), se = desproyectar(CAJA144.x1, CAJA144.y0, f.geoRef);
  f.sat = { id, t: ahoraISO(), n: redondear(nw[0], 7), w: redondear(nw[1], 7), s: redondear(se[0], 7), e: redondear(se[1], 7), ge144: 1, fuente: 'Google Earth · imagen Airbus 2026', cuadrada138: { puntos: 22, rms: 0.91, max: 5.06, res: 0.25, fecha: hoyLocal() } };
  try { mapaSt.sat = true; } catch (e) {} try { SAT105.delete(id); } catch (e) {} try { if (typeof mq137 !== 'undefined') mq137.key = ''; } catch (e) {}
  try { registrarCambio('finca', f.id, f.nombre, 'Foto satelital sobre el plano', 'Vista de Google Earth cuadrada con los 22 puntos del plano · error medio 0,9 m'); } catch (e) {}
  guardarEstado(); return true; }
function quitarFoto144() { const f = fincaTesoro136(); if (!f || !f.sat || !f.sat.ge144) return; f.sat = f.satAntes144 || null; delete f.satAntes144; f.noFoto144 = true; try { mq137.key = ''; } catch (e) {} guardarEstado(); try { renderTodo(); } catch (e) {} toast('Quité la foto satelital de El Tesoro.', 'ok'); }
(function () { const ver = ms => setTimeout(async () => { try { const f = fincaTesoro136(); if (f && f.noFoto144) return; if (await ponerFoto144()) { try { renderTodo(); } catch (e) {} toast('Su foto satelital de El Tesoro quedó de fondo en el mapa y en la maqueta, cuadrada con el plano.', 'ok'); } } catch (e) {} }, ms);
  const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); ver(1600); return r; };
  const _e = aplicarEstado; aplicarEstado = function () { const r = _e.apply(this, arguments); clearTimeout(window.__t144); window.__t144 = ver(1800); return r; }; })();
/* Crédito de la imagen en el mapa */
(function () { const _f = dibujarFondoRelieve; dibujarFondoRelieve = function (ctx) { const r = _f.apply(this, arguments); try { if (ctx && ctx.canvas && ctx.canvas.id === 'mapa-canvas' && mapaSt.sat) { const f = fincaMapa(); if (f && f.sat && f.sat.fuente && sat105(f)) { const W = ctx.canvas.clientWidth || ctx.canvas.width, H = ctx.canvas.clientHeight || ctx.canvas.height; ctx.save(); ctx.setTransform && ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0); ctx.font = '500 10px "Figtree", sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 3; ctx.textAlign = 'right'; ctx.fillText(f.sat.fuente, W - 10, H - 8); ctx.restore(); } } } catch (e) {} return r; }; })();
