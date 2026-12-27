/* ================= v140 · Lotes dibujados sobre la finca y vista Mapa | 3D =================
   1) El lote se dibuja encima de la finca elegida: el editor encuadra el lindero de esa finca, la pinta con su textura
      (o con la foto satelital o cuadrada si la tiene), oscurece lo que queda por fuera y marca el lindero.
   2) Las esquinas que caen por fuera del lindero se llevan al borde (a mano, con el GPS del celular, un receptor RTK,
      una estación total o un archivo), y las que quedan a menos de 1,5 m de una esquina de otro lote o del lindero se
      pegan a ella, para que los bordes compartidos coincidan. Se avisa si una esquina cae dentro de otro lote.
   3) Coordenadas de RTK o estación total en CSV o TXT (con número de punto, encabezado, Norte y Este o latitud y longitud).
   4) El lote que se está creando ya no aparece como un cuadro esquemático por fuera de la finca.
   5) Un solo interruptor Mapa | 3D en el mapa: un clic al 3D, otro clic al mapa normal. */
const LEJOS140 = 25, PEGA140 = 1.5;
function fincaEd140() { return typeof edF !== 'undefined' && edF ? fincas.find(x => x.id === edF.fincaId) : null; }
function linderoEd140() { const f = fincaEd140(); return f && f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts : null; }
function masCercanoBorde140(p, poly) { let best = null; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1e-12; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L; t = Math.max(0, Math.min(1, t)); const q = [a[0] + t * dx, a[1] + t * dy]; const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
  if (!best || d < best.d) best = { d, q, z: a[2] != null && b[2] != null ? a[2] + t * (b[2] - a[2]) : null }; } return best; }
// 0. El lote en creación no se reparte en la finca hasta tener forma (así no aparece un cuadro por fuera)
(function () { const _l = lotesDeFinca; lotesDeFinca = function () { const r = _l.apply(this, arguments); return Array.isArray(r) ? r.filter(l => !(l && l.nuevo110 && !(l.forma && l.forma.pts && l.forma.pts.length >= 3))) : r; };
  const _c = crearLoteMapa110; crearLoteMapa110 = function () { try { geoLimpiarCache(); } catch (e) {} const r = _c.apply(this, arguments); try { geoLimpiarCache(); if (typeof edF !== 'undefined' && edF && document.getElementById('ef-canvas')) { edF.caja = cajaEditor(); efPintar(); } } catch (e) {} return r; }; })();
// 1. Encuadre: el lindero de la finca llena el lienzo
(function () { const _c = cajaEditor; cajaEditor = function () { const P = edF && edF.tipo === 'lote' ? linderoEd140() : null; if (!P) return _c.apply(this, arguments);
  let c = null; const add = p => { const x = n0(p[0]), y = n0(p[1]); c = c ? { x0: Math.min(c.x0, x), y0: Math.min(c.y0, y), x1: Math.max(c.x1, x), y1: Math.max(c.y1, y) } : { x0: x, y0: y, x1: x, y1: y }; };
  P.forEach(add); (edF.pts || []).forEach(p => { const b = masCercanoBorde140(p, P); if (!b || b.d < LEJOS140) add(p); }); const m = 0.06 * Math.max(c.x1 - c.x0, c.y1 - c.y0) + 3; return { x0: c.x0 - m, y0: c.y0 - m, x1: c.x1 + m, y1: c.y1 + m }; }; })();
// 2. Fondo: la finca pintada, lo de afuera oscurecido y el lindero marcado
(function () { const _s = satEditor110; satEditor110 = function (ctx, V) { const f = fincaEd140(); if (!f) return _s.apply(this, arguments);
  if (f.sat) _s.apply(this, arguments); else try { const tex = typeof texturaReal === 'function' ? texturaReal(f.id) : null;
      if (tex && tex.cv && tex.caja) { const p = V.aPantalla(tex.caja.x0, tex.caja.y1), q = V.aPantalla(tex.caja.x1, tex.caja.y0); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(tex.cv, p[0], p[1], q[0] - p[0], q[1] - p[1]); ctx.restore(); }
      if ((!tex || tex.prov) && !edF._tex140) { edF._tex140 = true; setTimeout(() => { if (typeof edF !== 'undefined' && edF) { edF._tex140 = false; efPintar(); } }, 900); } } catch (e) {}
  const P = edF.tipo === 'lote' ? linderoEd140() : null; if (!P) return; const W = ctx.canvas.clientWidth || 600, H = ctx.canvas.clientHeight || 420;
  ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); P.forEach((p, i) => { const s = V.aPantalla(p[0], p[1]); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.fillStyle = 'rgba(9,13,11,.62)'; ctx.fill('evenodd');
  trazarPoligono(ctx, P, V); ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(255,248,230,.92)'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; ctx.stroke(); ctx.restore();
  let top = null; P.forEach(p => { const s = V.aPantalla(p[0], p[1]); if (!top || s[1] < top[1]) top = s; });
  if (top) { ctx.save(); ctx.font = '600 11px "Figtree", sans-serif'; ctx.textAlign = 'center'; const t = 'Lindero de ' + (f.nombre || 'la finca'); const w = ctx.measureText(t).width + 16; ctx.fillStyle = 'rgba(15,22,19,.78)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(top[0] - w / 2, Math.max(4, top[1] - 26), w, 19, 9) : ctx.rect(top[0] - w / 2, Math.max(4, top[1] - 26), w, 19); ctx.fill(); ctx.fillStyle = '#f4ecd8'; ctx.fillText(t, top[0], Math.max(4, top[1] - 26) + 13); ctx.restore(); } }; })();
// 3. Ajuste al lindero y a las esquinas vecinas
function ajustar140() { const out = { borde: 0, pegadas: 0, lejos: [], dentro: [] }; if (!edF || edF.tipo !== 'lote') return out; const P = linderoEd140(); const dist = distribucionFinca(edF.fincaId);
  const vecinos = []; (P || []).forEach(p => vecinos.push(p)); const otros = [];
  dist.lotes.forEach(o => { if (o.id === edF.id) return; const pp = dist.polys.get(o.id); if (!pp || pp.esquematico) return; otros.push({ n: o.nombre, poly: pp.poly }); pp.poly.forEach(p => vecinos.push(p)); });
  if (edF.ajuste140 === false) { edF.pts.forEach((p, i) => { if (P && !dentroPol(p[0], p[1], P)) out.lejos.push(i + 1); }); edF._aj140 = out; return out; }
  edF.pts.forEach((p, i) => { let v = null, dv = PEGA140; vecinos.forEach(q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < dv && d > 1e-6) { dv = d; v = q; } });
    if (v) { p[0] = v[0]; p[1] = v[1]; if ((p[2] == null || p[2] === '') && v[2] != null) p[2] = v[2]; out.pegadas++; }
    else if (P && !dentroPol(p[0], p[1], P)) { const b = masCercanoBorde140(p, P); if (b && b.d <= LEJOS140) { p[0] = redondear(b.q[0], 2); p[1] = redondear(b.q[1], 2); if ((p[2] == null || p[2] === '') && b.z != null) p[2] = redondear(b.z, 1); if (b.d > 0.05) out.borde++; } else out.lejos.push(i + 1); }
    otros.forEach(o => { if (dentroPol(p[0], p[1], o.poly) && (masCercanoBorde140(p, o.poly) || { d: 0 }).d > 0.3) out.dentro.push([i + 1, o.n]); }); });
  edF._aj140 = out; return out; }
(function () { const _p = efPintar; efPintar = function () { let a = null; try { a = ajustar140(); } catch (e) {} const r = _p.apply(this, arguments);
  try { const ay = document.getElementById('ef-ayuda'); if (ay && edF && edF.tipo === 'lote' && edF.modo !== 'punto') { const f = fincaEd140(); const nota = [];
      if (a && a.lejos.length) nota.push(`<span class="ef140-mal">La esquina ${a.lejos.join(', ')} queda a más de ${LEJOS140} m por fuera de ${esc(f ? f.nombre : 'la finca')}: revise esas coordenadas.</span>`);
      if (a && a.dentro.length) nota.push(`<span class="ef140-ojo">La esquina ${a.dentro.map(x => x[0] + ' cae dentro de ' + esc(x[1])).join('; la ')}.</span>`);
      ay.innerHTML = `Toque las esquinas del lote dentro del lindero de ${esc(f ? f.nombre : 'la finca')}, en orden. Arrastre una esquina para moverla; toque el punto medio de un lado para agregar otra.` + (nota.length ? '<br>' + nota.join('<br>') : ''); } } catch (e) {} return r; }; })();
// 4. Textos del editor, interruptor de ajuste y CSV de RTK o estación total
(function () { const _e = abrirEditorForma; abrirEditorForma = function (tipo) { const r = _e.apply(this, arguments); try { if (tipo !== 'lote' || !edF) return r; const f = fincaEd140(); const box = document.getElementById('modal-box'); if (!box) return r;
  const h = box.querySelector('p.hint'); if (h) h.textContent = `El lote queda sobre ${f ? f.nombre : 'la finca'}. Dibújelo tocando sus esquinas, camine el borde con el GPS del celular o traiga los puntos de un GPS, un receptor RTK, una estación total o un dron. Lo que caiga por fuera del lindero se lleva al borde.`;
  const tg = box.querySelector('#ef-tabs button[data-t="gps"]'); if (tg) tg.textContent = 'GPS o RTK'; const ta = box.querySelector('#ef-tabs button[data-t="archivo"]'); if (ta) ta.textContent = 'Archivo';
  const btns = box.querySelector('#ef-tab-dibujo .ef-btns'); if (btns && !box.querySelector('#ef140-aj')) btns.insertAdjacentHTML('afterend', `<label class="ef140-aj" id="ef140-aj"><input type="checkbox" ${edF.ajuste140 === false ? '' : 'checked'} onchange="edF.ajuste140=this.checked;efPintar()"><span><b>Ajustar al lindero</b><small>Lleva al borde lo que caiga por fuera y une las esquinas que comparte con otros lotes</small></span></label>`);
  const lg = box.querySelector('#ef-tab-gps label.f'); if (lg && lg.firstChild && lg.firstChild.nodeType === 3) lg.firstChild.textContent = 'Una esquina por línea: latitud y longitud, o Norte y Este del RTK o la estación total, con la altitud si la tiene';
  const fi = box.querySelector('#ef-archivo'); if (fi) fi.setAttribute('accept', fi.getAttribute('accept') + ',.csv,.txt,text/csv,text/plain');
  const ar = box.querySelector('#ef-tab-archivo'); if (ar && !ar.querySelector('.ef140-arch')) ar.insertAdjacentHTML('afterbegin', '<p class="hint ef140-arch">KML de Google Earth, GeoJSON, GPX, o el CSV o TXT que exporta el receptor RTK o la estación total.</p>');
  edF.caja = cajaEditor(); efPintar(); } catch (e) {} return r; }; })();
function limpiarCSV140(txt) { return String(txt || '').split(/\r?\n/).map(li => { const dec = /[;\t]/.test(li) ? /-?\d+(?:[.,]\d+)?/g : /-?\d+(?:\.\d+)?/g; const n = (li.match(dec) || []).map(x => x.replace(',', '.')); if (n.length < 2) return ''; if (n.length >= 3 && /^\d+$/.test(n[0]) && Number(n[0]) < 100000 && (Math.abs(Number(n[1])) > 100000 || /\./.test(n[1]))) n.shift(); return n.slice(0, 3).join(', '); }).filter(Boolean).join('\n'); }
(function () { const _l = efLeerArchivo; efLeerArchivo = function (file) { if (file && /\.(csv|txt)$/i.test(file.name || '')) { const rd = new FileReader(); rd.onload = () => { const t = limpiarCSV140(rd.result); const g = document.getElementById('ef-gps'); if (g) g.value = t; efTab('gps'); if (t.split('\n').length >= 3) efUsarGPS(); else toast('El archivo no trae al menos tres puntos con coordenadas.', 'err'); }; rd.readAsText(file); return; } return _l.apply(this, arguments); }; })();
// 5. Mapa | 3D en un clic
function tesoroReal140(f) { return typeof esTesoro136 === 'function' && esTesoro136(f) && f.geoRef && typeof planoAplicado137 === 'function' && planoAplicado137(f); }
function es3D140() { const f = fincaMapa(); if (tesoroReal140(f)) return realOn137() && ['finca', 'lote', '3d'].includes(mapaSt.modo); return mapaSt.modo === '3d'; }
function ver3D140(on) { const f = fincaMapa(); if (on === es3D140()) return;
  if (on) { if (tesoroReal140(f)) { mapaSt.real137 = true; if (!['finca', 'lote'].includes(mapaSt.modo)) mapaSt.modo = 'finca'; } else { mapaSt.modo2d140 = mapaSt.modo; try { guardarUI && guardarUI(); } catch (e) {} return mapaModo('3d'); } }
  else { mapaSt.real137 = false; if (mapaSt.modo === '3d') { const m = mapaSt.modo2d140 && mapaSt.modo2d140 !== '3d' && mapaSt.modo2d140 !== 'pais' ? mapaSt.modo2d140 : 'finca'; try { guardarUI && guardarUI(); } catch (e) {} return mapaModo(m); } }
  try { guardarUI && guardarUI(); } catch (e) {} renderMapa(); }
function pintarSwitch140() { const v = document.getElementById('view-mapa'); const tb = v && v.querySelector('.mapa-toolbar'); if (!tb) return; let s = document.getElementById('v3d140'); const ver = mapaSt.modo !== 'pais' && !!fincaMapa();
  if (!ver) { if (s) s.remove(); v.classList.remove('v140'); return; } v.classList.add('v140');
  if (!s) { tb.insertAdjacentHTML('afterbegin', `<div class="v3d140" id="v3d140" role="radiogroup" aria-label="Vista del mapa"><button type="button" role="radio" data-v="0" onclick="ver3D140(false)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>Mapa</button><button type="button" role="radio" data-v="1" onclick="ver3D140(true)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>3D</button><i></i></div>`); s = document.getElementById('v3d140'); }
  const on = es3D140(); s.classList.toggle('on3d', on); s.querySelectorAll('button').forEach(b => { const a = (b.dataset.v === '1') === on; b.setAttribute('aria-checked', a ? 'true' : 'false'); b.classList.toggle('on', a); }); }
let enRender140 = false;
(function () { const _r = renderMapa; renderMapa = function () {
  // En El Tesoro el 3D es la maqueta real: el relieve de capas en 3D pasa al mapa normal para que solo haya dos vistas
  try { const f = fincaMapa(); if (!enRender140 && tesoroReal140(f) && mapaSt.modo === '3d' && !realOn137()) { mapaSt.modo = mapaSt.modo2d140 && !['3d', 'pais'].includes(mapaSt.modo2d140) ? mapaSt.modo2d140 : 'finca'; } } catch (e) {}
  enRender140 = true; let r; try { r = _r.apply(this, arguments); } finally { enRender140 = false; } try { pintarSwitch140(); } catch (e) {} try { const w = document.getElementById('mapa-wrap'); if (w && !w.classList.contains('mq137-on') && document.getElementById('mq137') && typeof pausa137 === 'function') pausa137(true); } catch (e) {} return r; }; })();
// 6. Lo que se camina con el GPS del celular también queda dentro del lindero
function ajustarForma140(l) { const f = l && fincas.find(x => x.id === l.fincaId); const P = f && f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts : null; if (!P || !l.forma || !l.forma.pts) return 0; let n = 0;
  l.forma.pts.forEach(p => { if (!dentroPol(p[0], p[1], P)) { const b = masCercanoBorde140(p, P); if (b && b.d <= LEJOS140 && b.d > 0.05) { p[0] = redondear(b.q[0], 2); p[1] = redondear(b.q[1], 2); n++; } } }); return n; }
(function () { if (typeof guardar36 !== 'function') return; const _g = guardar36; guardar36 = function () { const g = typeof G36 !== 'undefined' && G36 ? { tipo: G36.tipo, id: G36.id } : null; const r = _g.apply(this, arguments);
  try { if (g && g.tipo === 'lote') { const l = lotes.find(x => x.id === g.id); const n = ajustarForma140(l); if (n) { l.hectareas = String(redondear(areaPoligono(l.forma.pts) / 10000, 3)); geoLimpiarCache(); guardarEstado(); renderMapa(); toast(n + (n === 1 ? ' esquina quedó' : ' esquinas quedaron') + ' sobre el lindero de la finca', 'ok'); } } } catch (e) {} return r; }; })();
