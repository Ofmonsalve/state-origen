/* ================= v110 · Lotes nuevos desde el mapa =================
   Crear un lote nuevo directamente con su forma, de cuatro maneras:
   · Dibujar en pantalla, ahora sobre la imagen satelital de la finca cuando la tiene.
   · Caminar el borde con el GPS del celular (o marcar sus esquinas).
   · Escribir coordenadas: grados decimales, grados-minutos-segundos o planas del Origen Nacional (MAGNA-SIRGAS, CTM12).
   · Importar un archivo KML, GeoJSON o GPX.
   El área del lote sale de la forma medida. Todo funciona sin servicios de mapas pagos. */

/* ---------- Coordenadas planas Origen Nacional (EPSG:9377, CTM12) → latitud y longitud ---------- */
const CTM12 = { a: 6378137, f: 1 / 298.257222101, lat0: 4, lon0: -73, k0: 0.9992, FE: 5000000, FN: 2000000 };
function ctm12_M(phi) { const e2 = CTM12.f * (2 - CTM12.f), e4 = e2 * e2, e6 = e4 * e2; return CTM12.a * ((1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi - (3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * phi) + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * phi) - (35 * e6 / 3072) * Math.sin(6 * phi)); }
function ctm12aLL(este, norte) {
  const { a, f, lat0, lon0, k0, FE, FN } = CTM12; const e2 = f * (2 - f), ep2 = e2 / (1 - e2), rad = Math.PI / 180;
  const M = ctm12_M(lat0 * rad) + (norte - FN) / k0; const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256)); const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const s = Math.sin(p1), c = Math.cos(p1), t = Math.tan(p1); const C1 = ep2 * c * c, T1 = t * t, N1 = a / Math.sqrt(1 - e2 * s * s), R1 = a * (1 - e2) / Math.pow(1 - e2 * s * s, 1.5), D = (este - FE) / (N1 * k0);
  const lat = p1 - (N1 * t / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6 / 720);
  const lon = lon0 * rad + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5 / 120) / c;
  return [lat / rad, lon / rad];
}
function llaCTM12(lat, lon) {   // para verificar y mostrar
  const { a, f, lat0, lon0, k0, FE, FN } = CTM12; const e2 = f * (2 - f), ep2 = e2 / (1 - e2), rad = Math.PI / 180; const p = lat * rad, s = Math.sin(p), c = Math.cos(p), t = Math.tan(p);
  const N = a / Math.sqrt(1 - e2 * s * s), T = t * t, C = ep2 * c * c, A = (lon - lon0) * rad * c;
  return [FE + k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5 / 120),
    FN + k0 * (ctm12_M(p) - ctm12_M(lat0 * rad) + N * t * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6 / 720))];
}

/* ---------- Lectura de coordenadas: decimales, grados-minutos-segundos y Origen Nacional ---------- */
function leerDMS110(li) {
  const re = /(\d{1,3}(?:[.,]\d+)?)\s*[°º]\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*['′’]\s*)?(?:(\d{1,2}(?:[.,]\d+)?)\s*(?:"|″|”|''|′′)\s*)?([NSEWO])?/gi;
  const m = [...li.matchAll(re)]; if (m.length < 2) return null; const n = x => x ? Number(String(x).replace(',', '.')) : 0;
  const val = (x, i) => { let v = n(x[1]) + n(x[2]) / 60 + n(x[3]) / 3600; const h = (x[4] || '').toUpperCase(); const neg = /-\s*$/.test(li.slice(0, x.index)) || h === 'S' || h === 'W' || h === 'O'; if (!h && i === 1 && v > 60) return -v; return neg ? -v : v; };
  let lat = val(m[0], 0), lon = val(m[1], 1); const h0 = (m[0][4] || '').toUpperCase(); if (h0 === 'E' || h0 === 'W' || h0 === 'O') [lat, lon] = [lon, lat];
  const resto = li.slice(m[1].index + m[1][0].length).match(/-?\d+(?:\.\d+)?/); return [lat, lon, resto ? Number(resto[0]) : null];
}
(function () { const _p = parsearCoordenadas; parsearCoordenadas = function (txt) {
  const L = String(txt || '').split(/\n+/).map(s => s.trim()).filter(Boolean); const out = [];
  L.forEach(li => { const d = /[°º]/.test(li) ? leerDMS110(li) : null; if (d) { out.push(d); return; }
    const n = li.replace(/[;\t]/g, ',').split(/[,\s]+/).filter(Boolean).map(Number);
    if (n.length >= 2 && n.slice(0, 2).every(isFinite) && Math.abs(n[0]) > 100000 && Math.abs(n[1]) > 100000) { const este = Math.max(n[0], n[1]), norte = Math.min(n[0], n[1]); const ll = ctm12aLL(este, norte); out.push([ll[0], ll[1], isFinite(n[2]) ? n[2] : null]); return; }
    _p(li).forEach(x => out.push(x)); });
  return out; }; })();

/* ---------- La imagen satelital también de fondo al dibujar la forma ---------- */
function satEditor110(ctx, V) { try { if (typeof sat105 !== 'function' || typeof edF === 'undefined' || !edF) return; const f = fincas.find(x => x.id === edF.fincaId); if (!f || !f.sat) return; const im = sat105(f);
  if (!im) { if (!edF._satEspera) { edF._satEspera = true; setTimeout(() => { if (edF) efPintar(); }, 700); } return; }
  const e = esquinas105(f), p = V.aPantalla(e.a[0], e.a[1]), q = V.aPantalla(e.b[0], e.b[1]); ctx.save(); ctx.globalAlpha = 0.92; ctx.drawImage(im, p[0], p[1], q[0] - p[0], q[1] - p[1]); ctx.restore(); } catch (e) {} }

/* ---------- Lote nuevo con su forma ---------- */
const FORMAS110 = [
  ['dibujo', 'Dibujar en pantalla', 'Toque las esquinas del lote sobre el plano de la finca', 'con la imagen satelital de fondo cuando la finca la tiene'],
  ['gps', 'Caminar el borde con el GPS', 'Recorra el lote con el celular o marque cada esquina parado en ella', 'funciona sin señal de datos; necesita el GPS encendido'],
  ['coordenadas', 'Escribir coordenadas', 'Una esquina por línea, en grados o en coordenadas planas', 'decimales, grados-minutos-segundos u Origen Nacional (Norte y Este)'],
  ['archivo', 'Importar un archivo', 'Desde Google Earth, Avenza, QField u otra app de GPS', 'KML, GeoJSON o GPX']];
let NL110 = null;
function nuevoLoteMapa110(forma) {
  const fs = fincas.filter(activo); if (!fs.length) { toast('Primero cree la finca.', 'err'); return; }
  const f0 = fincaMapa() || fs[0]; NL110 = NL110 || { forma: forma || 'dibujo' }; if (forma) NL110.forma = forma;
  openModal(`<div class="nl110"><span class="nl110-ant">Mapa</span><h3>Lote nuevo</h3><p class="hint">Póngale nombre y elija cómo marcar su borde. El área del lote sale de la forma medida.</p>
    <div class="fgrid c2"><label class="f">Nombre del lote<input id="nl110-n" placeholder="Ej. La Ceiba" value="${esc(NL110.nombre || '')}" oninput="NL110.nombre=this.value"></label>
      <label class="f">Finca<select id="nl110-f">${fs.map(f => `<option value="${f.id}" ${f.id === (NL110.fincaId || f0.id) ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('')}</select></label>
      <label class="f">Variedad (opcional)<select id="nl110-v"><option value="">Sin definir</option>${variedades.map(v => `<option value="${v.id}">${esc(v.nombre)}</option>`).join('')}</select></label></div>
    <div class="nl110-op" role="radiogroup" aria-label="Cómo marcar el borde">${FORMAS110.map(([k, t, d, s]) => `<button role="radio" aria-checked="${NL110.forma === k}" class="${NL110.forma === k ? 'on' : ''}" onclick="NL110.forma='${k}';nuevoLoteMapa110()"><b>${t}</b><span>${d}</span><small>${s}</small></button>`).join('')}</div>
    <div class="modal-actions"><button class="btn ghost" onclick="NL110=null;closeModal()">Cancelar</button><button class="btn primary" onclick="crearLoteMapa110()">Continuar</button></div></div>`);
  setTimeout(() => { const e = document.getElementById('nl110-n'); if (e && !e.value) e.focus(); }, 30);
}
function crearLoteMapa110() {
  const nombre = (document.getElementById('nl110-n').value || '').trim(); const fincaId = document.getElementById('nl110-f').value; const variedadId = document.getElementById('nl110-v').value || '';
  if (!nombre) { toast('Escriba el nombre del lote.', 'err'); return; }
  if (lotes.some(l => activo(l) && l.fincaId === fincaId && String(l.nombre).toLowerCase() === nombre.toLowerCase())) { toast('Ya hay un lote con ese nombre en la finca.', 'err'); return; }
  const l = { id: uid('l'), fincaId, nombre, variedadId, hectareas: '', fechaSiembra: '', densidad: '', cedulaCatastral: '', altitud: '', nuevo110: true, creado: ahoraISO() }; lotes.push(l);
  const forma = NL110 ? NL110.forma : 'dibujo'; NL110 = null; mapaSt.fincaId = fincaId; mapaSt.loteId = l.id; mapaSt.sel = null; closeModal();
  if (forma === 'gps') { gps36('lote', l.id); return; }
  abrirEditorForma('lote'); if (forma === 'coordenadas') efTab('gps'); else if (forma === 'archivo') efTab('archivo');
}
/* El lote nuevo queda solo si se guardó su forma; su área es la medida */
function editando110(l) { try { const ov = document.getElementById('modal-overlay'); if (!ov || !ov.classList.contains('open')) return false; if (typeof edF !== 'undefined' && edF && edF.tipo === 'lote' && edF.id === l.id && document.getElementById('ef-canvas')) return true; if (typeof G36 !== 'undefined' && G36 && G36.tipo === 'lote' && G36.id === l.id && document.getElementById('g36')) return true; } catch (e) {} return false; }
function revisarLoteNuevo110() { const L = lotes.filter(l => l.nuevo110 && !editando110(l)); if (!L.length) return; let cambio = false;
  L.forEach(l => { if (l.forma && l.forma.pts && l.forma.pts.length >= 3) { delete l.nuevo110; if (!n0(l.hectareas)) l.hectareas = String(redondear(areaPoligono(l.forma.pts) / 10000, 3)); registrarCambio('lote', l.id, l.nombre, 'Creación', 'Lote nuevo desde el mapa · ' + l.hectareas + ' ha · forma ' + (l.forma.fuente || 'dibujo')); cambio = true; toast('Lote ' + l.nombre + ' creado · ' + num(n0(l.hectareas)) + ' ha', 'ok'); }
    else { lotes = lotes.filter(x => x !== l); if (mapaSt.loteId === l.id) mapaSt.loteId = ''; cambio = true; } });
  if (cambio) { geoLimpiarCache(); guardarEstado(); try { renderMapa(); renderGestionTablas(); refreshMasterSelects(); } catch (e) {} } }
(function () { const _c = closeModal; closeModal = function () { const r = _c.apply(this, arguments); try { if (lotes.some(l => l.nuevo110)) setTimeout(revisarLoteNuevo110, 0); } catch (e) {} return r; }; })();
/* Ayuda de los formatos en la pestaña de coordenadas */
(function () { const _e = abrirEditorForma; abrirEditorForma = function () { const r = _e.apply(this, arguments); try { const t = document.getElementById('ef-tab-gps'); if (t && !t.querySelector('.nl110-fmt')) t.insertAdjacentHTML('beforeend', `<div class="nl110-fmt"><b>Formatos que entiende</b><span>6.25184, -75.56359, 1720</span><span>6°15'06.6"N 75°33'48.9"O 1720</span><span>Origen Nacional: 2252840, 4838120 (Norte y Este en metros)</span></div>`); } catch (e) {} return r; }; })();
