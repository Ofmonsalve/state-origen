/* ---------- v128 · Curvas de nivel (adenda de Omar, 26 dic): cada 1 m por defecto (0,5 / 1 / 2 / 5), maestras cada 5 m con su cota,
   en el trazado, en el mapa de la finca y en la maqueta 3D; se prenden y apagan. Salen solas del relieve (cotas medidas + modelo de terreno). */
const PASOS_CURVA128 = [0.5, 1, 2, 5];
const mayor128 = p => p <= 1 ? 5 : p * 5;
function curvasCfg128(f) { const c = (f && f.curvas128) || {}; return { paso: PASOS_CURVA128.includes(Number(c.paso)) ? Number(c.paso) : null, on: c.on !== false }; }
function pasoDefecto128(T) { const r = T.zmax - T.zmin; return r > 120 ? 5 : r > 40 ? 2 : 1; }
function curvas128(T, paso) { paso = paso || pasoDefecto128(T); T._c128 = T._c128 || {}; if (T._c128[paso]) return T._c128[paso]; const may = mayor128(paso); const niv = [];
  for (let z = Math.ceil(T.zmin / paso) * paso; z < T.zmax; z = redondear(z + paso, 3)) niv.push(z);
  const cn = curvasNivel({ x0: T.caja.x0, y0: T.caja.y0, c: T.c, nx: T.nx, ny: T.ny, Z: T.Z }, niv).map(o => ({ z: o.z, mayor: Math.abs(o.z / may - Math.round(o.z / may)) < 1e-6, lineas: o.lineas.filter(l => l.length > 1).map(l => suavizar(l, 1)) }));
  return (T._c128[paso] = { paso, mayor: may, curvas: cn }); }
/* El mapa de la finca usa las mismas curvas y el mismo intervalo */
(function () { const _c = curvasFinca; curvasFinca = function (T) { try { const f = fincas.find(x => x.id === T.fincaId); const cfg = curvasCfg128(f); if (!cfg.on) return { paso: cfg.paso || 1, mayor: 5, curvas: [] }; return curvas128(T, cfg.paso); } catch (e) { return _c.apply(this, arguments); } }; })();

/* ---------- En el trazado: el relieve del lindero que se está dibujando, aunque no se haya guardado ---------- */
function terreno128() { const f = T128 && fincas.find(x => x.id === T128.fid); if (!f || !T128.borde || T128.borde.length < 3) return null; const prev = f.forma;
  f.forma = { pts: T128.borde.map(p => [p[0], p[1], p[2] == null ? null : p[2]]) }; try { return terrenoFinca(f.id); } catch (e) { return null; } finally { f.forma = prev; } }
function cfgT128() { if (!T128.curvas) { const c = curvasCfg128(fincas.find(x => x.id === T128.fid)); T128.curvas = { on: c.on, paso: c.paso || 1 }; } return T128.curvas; }
function guardarCfgCurvas128() { const f = fincas.find(x => x.id === T128.fid); if (!f) return; f.curvas128 = { on: T128.curvas.on, paso: T128.curvas.paso }; guardarEstado(); }
function toggleCurvas128() { const c = cfgT128(); c.on = !c.on; guardarCfgCurvas128(); guardarBorrador128(); pintar128(); }
function pasoCurvas128(v) { const c = cfgT128(); c.paso = Number(v) || 1; guardarCfgCurvas128(); guardarBorrador128(); pintar128(); }
function barraCurvas128() { const c = cfgT128();
  return `<div class="t128-cbar"><button type="button" class="t128-chip ${c.on ? 'on' : ''}" aria-pressed="${c.on}" onclick="toggleCurvas128()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17c4-3 7 2 11-1s5-4 7-3M3 12c4-3 7 2 11-1s5-4 7-3M3 7c4-3 7 2 11-1s5-4 7-3"/></svg>Curvas de nivel</button>${c.on ? `<select aria-label="Intervalo de las curvas" onchange="pasoCurvas128(this.value)">${PASOS_CURVA128.map(p => `<option value="${p}" ${p === c.paso ? 'selected' : ''}>cada ${String(p).replace('.', ',')} m</option>`).join('')}</select>` : ''}</div>`; }
function infoCurvas128() { const T = terreno128(); if (!T) return null; const c = cfgT128(); const cf = curvas128(T, c.paso); const B = borde128();
  const dentro = cf.curvas.filter(o => o.lineas.some(l => l.some(p => dentroPol(p[0], p[1], B)))); return { T, cf, dentro, zs: dentro.map(o => o.z) }; }
function capaCurvas128(V) { const c = cfgT128(); if (!c.on || T128.arr) return ''; const I = infoCurvas128(); if (!I) return ''; const B = borde128(); const P = q => V.a(q).map(v => v.toFixed(1)).join(' ');
  const d = o => o.lineas.map(l => 'M' + l.map(P).join('L')).join(''); let h = `<defs><clipPath id="t128-clip"><path d="${camino128(V, B)}"/></clipPath></defs>`;
  h += `<g class="t128-cv-f">${I.cf.curvas.map(o => `<path d="${d(o)}" class="${o.mayor ? 'm' : ''}"/>`).join('')}</g>`;
  h += `<g class="t128-cv" clip-path="url(#t128-clip)">${I.cf.curvas.map(o => `<path d="${d(o)}" class="${o.mayor ? 'm' : ''}"/>`).join('')}</g>`;
  // cota rotulada a lo largo de cada maestra, dentro del lindero
  I.dentro.filter(o => o.mayor).forEach(o => o.lineas.forEach(l => { const ins = l.map((p, i) => [p, i]).filter(([p]) => dentroPol(p[0], p[1], B)); if (ins.length < 4) return; const k = ins[Math.floor(ins.length / 2)][1]; const a = V.a(l[k]), b = V.a(l[Math.min(l.length - 1, k + 1)]);
    let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180; h += `<text transform="translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${ang.toFixed(1)})" class="t128-cl">${num(o.z)}</text>`; }));
  return h; }

/* ---------- Corregir una cota ---------- */
function cotas128() { const B = T128.borde; return `<div class="t128-cotas"><p class="t128-ayuda">Las curvas salen de estas cotas medidas y del modelo del terreno entre ellas. Cambie una cota o agregue otra en una esquina.</p>
  ${B.map((p, i) => p[2] == null ? '' : `<label class="t128-cota"><span>Esquina ${i + 1}</span><input type="number" step="0.1" value="${p[2]}" onchange="cota128(${i}, this.value)"><em>m</em><button type="button" class="btn ghost small" onclick="cota128(${i}, '')" aria-label="Quitar la cota de la esquina ${i + 1}">Quitar</button></label>`).join('')}
  <div class="t128-cota nueva"><select id="t128-ce" aria-label="Esquina">${B.map((p, i) => p[2] == null ? `<option value="${i}">Esquina ${i + 1}</option>` : '').join('')}</select><input id="t128-cz" type="number" step="0.1" placeholder="Altitud"><button type="button" class="btn ghost small" onclick="cota128(Number(document.getElementById('t128-ce').value), document.getElementById('t128-cz').value)">Agregar la cota</button></div></div>`; }
function cota128(i, v) { const f = fincas.find(x => x.id === T128.fid); if (!f || !T128.borde[i]) return; const z = v === '' || v == null ? null : redondear(Number(v), 1); if (z != null && !(z > 0 && z < 6000)) { toast('Escriba una altitud entre 0 y 6.000 m.', 'err'); return; }
  T128.borde[i][2] = z; if (f.forma && f.forma.pts && f.forma.pts[i]) { f.forma.pts[i][2] = z; registrarCambio('finca', f.id, f.nombre, 'Cota', 'Esquina ' + (i + 1) + ': ' + (z == null ? 'sin cota' : num(z) + ' m')); guardarEstado(); try { geoLimpiarCache(); } catch (e) {} }
  T128.verCotas = true; pintar128(); }

/* ---------- Maqueta 3D: las mismas curvas sobre el terreno, fuertes dentro del lindero y con su cota; el botón Curvas de nivel las prende y apaga ---------- */
try { if (!localStorage.getItem('so-curvas128-ini')) { NB113.capas.contour = true; nb113Guardar(); localStorage.setItem('so-curvas128-ini', '1'); } } catch (e) {}
(function () { const _k = nb113Claves; nb113Claves = function (f) { const k = _k.apply(this, arguments); try { const c = curvasCfg128(f); k.tex += '|c' + (NB113.capas.contour && c.on ? 1 : 0) + (c.paso || 0); } catch (e) {} return k; }; })();
(function () { const _e = nb113Enlazar; nb113Enlazar = function (h) { const r = _e.apply(this, arguments); try { const b = h.querySelector('#nb113-cont'); if (b) b.addEventListener('click', () => setTimeout(() => { try { nb113Mostrar(mapaSt.modo); } catch (e) {} }, 0)); } catch (e) {} return r; }; })();
(function () { const _n = nb113Encima; nb113Encima = function (D, opts, ctx, P, poly, forma, ls, mpp) { const r = _n.apply(this, arguments);
  try { const f = D.f, c = curvasCfg128(f); if (!NB113.capas.contour || !c.on) return r; const T = terrenoFinca(f.id), cf = curvas128(T, c.paso);
    const trazo = (alfa, k) => cf.curvas.forEach(o => { ctx.globalAlpha = alfa * (o.mayor ? 1 : .62); ctx.lineWidth = Math.max(o.mayor ? 1.7 : .9, (o.mayor ? .45 : .2) * k / mpp); o.lineas.forEach(l => { ctx.beginPath(); l.forEach((p, i) => { const q = P(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }); });
    // en el suelo, alrededor del lindero; dentro del lindero van flotando sobre el cafetal (motor 3D)
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#F6EBCB'; const caja = forma ? cajaPts(forma) : null;
    if (caja) { const m = 30; const a = P(caja.x0 - m, caja.y1 + m), b = P(caja.x1 + m, caja.y0 - m); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); forma.forEach((p, i) => { const q = P(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.clip('evenodd'); trazo(.34, 1); }
    ctx.restore(); } catch (e) { dlog('✗ curvas en 3D: ' + e.message, 'err'); }
  return r; }; })();
function aplicarCurvas3D128() { const gl = NB113.gl; if (!gl || NB113.tipo !== 'finca' || typeof gl.setCurvas !== 'function') return; const f = (NB113.datos && NB113.datos.f) || fincaMapa(); if (!f) return;
  const c = curvasCfg128(f), on = !!(NB113.capas.contour && c.on); const forma = f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  const firma = [f.id, c.paso, JSON.stringify(forma), NB113.clave].join('|');
  if (gl._f128 !== firma) { gl._f128 = firma; const lista = [];
    if (forma) { const cf = curvas128(terrenoFinca(f.id), c.paso); cf.curvas.forEach(o => o.lineas.forEach(l => { let run = []; const cortar = () => { if (run.length > 1) lista.push({ pts: run, mayor: o.mayor, z: o.z }); run = []; }; l.forEach(p => { if (dentroPol(p[0], p[1], forma)) run.push(p); else cortar(); }); cortar(); }));
      const may = {}; lista.forEach(s => { if (s.mayor && (!may[s.z] || s.pts.length > may[s.z].pts.length)) may[s.z] = s; }); Object.values(may).forEach(s => { if (s.pts.length >= 4) s.rotulo = { p: s.pts[Math.floor(s.pts.length / 2)], t: num(s.z) }; }); }
    try { gl.setCurvas(lista); } catch (e) { dlog('✗ curvas 3D: ' + e.message, 'err'); } }
  try { gl.setCurvasVisible(on); } catch (e) {} }
(function () { const _v = nb113Vista; nb113Vista = function () { const r = _v.apply(this, arguments); try { aplicarCurvas3D128(); } catch (e) {} return r; }; })();
(function () { const _m = nb113Mostrar; nb113Mostrar = function () { const r = _m.apply(this, arguments); try { aplicarCurvas3D128(); } catch (e) {} return r; }; })();
