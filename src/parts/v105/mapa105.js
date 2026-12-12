/* ================= v105 · MAPA: IMAGEN SATELITAL, PERFIL DEL TERRENO Y CAPAS DE PRODUCCIÓN =================
   1. Imagen satelital de fondo: una captura (Google Earth / Maps) ubicada con dos esquinas en latitud y longitud.
      Se guarda como imagen de la finca (img32) y se dibuja bajo los lotes, en la vista de finca y de lote.
   2. Perfil del terreno: dos toques sobre el mapa de la finca trazan un corte; se lee la altitud del relieve
      a lo largo de la línea, con desnivel, pendiente media y máxima, y los lotes que cruza.
   3. Capas Kg/ha y Costo/ha en la vista de finca: cosecha del año (pesadas) y costos del año (libro diario) por hectárea. */
const SAT105 = new Map();       // id -> HTMLImageElement cargada
const CAPAS105 = [['kgha', 'Kg/ha'], ['costoha', 'Costo/ha']];
CAPAS.push(...CAPAS105);
if (mapaSt.sat === undefined) mapaSt.sat = true;

// ---------- 1. imagen satelital
function sat105(f) {
  if (!f || !f.sat || !f.sat.id) return null;
  if (SAT105.has(f.sat.id)) return SAT105.get(f.sat.id);
  SAT105.set(f.sat.id, null);
  leerImg32(f.sat.id).then(d => { if (!d) return; const im = new Image(); im.onload = () => { SAT105.set(f.sat.id, im); if (typeof vistaActual !== 'undefined' && vistaActual === 'mapa') dibujarMapa(); }; im.src = d; }).catch(() => {});
  return null;
}
function esquinas105(f) {
  const s = f.sat, ref = f.geoRef && isFinite(f.geoRef.lat) ? f.geoRef : refGeo(f.id, [[s.n, s.w], [s.s, s.e]]);
  return { a: proyectarLL(s.n, s.w, ref), b: proyectarLL(s.s, s.e, ref) };
}
const _fondo104 = dibujarFondoRelieve;
dibujarFondoRelieve = function (ctx, T, V, pal, opts) {
  const r = _fondo104.apply(this, arguments);
  try {
    if (ctx && ctx.canvas && ctx.canvas.id === 'mapa-canvas' && mapaSt.sat) {
      const f = fincaMapa(), im = sat105(f);
      if (im) { const e = esquinas105(f), p = V.aPantalla(e.a[0], e.a[1]), q = V.aPantalla(e.b[0], e.b[1]); ctx.save(); ctx.globalAlpha = 0.95; ctx.drawImage(im, p[0], p[1], q[0] - p[0], q[1] - p[1]); ctx.restore(); }
    }
  } catch (e) {}
  return r;
};
function mp105Sat() { mapaSt.sat = !mapaSt.sat; const b = document.getElementById('mp105-sat'); if (b) b.setAttribute('aria-pressed', mapaSt.sat); dibujarMapa(); }
function comprimir105(file) {
  return new Promise((ok, mal) => {
    const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => {
      let w = im.naturalWidth, h = im.naturalHeight; const mx = 1800; if (Math.max(w, h) > mx) { const k = mx / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); if (!cx) { mal(new Error('Este navegador no puede procesar la imagen')); return; }
      cx.drawImage(im, 0, 0, w, h); let q = 0.78, d = cv.toDataURL('image/jpeg', q);
      while (d.length > 240000 && q > 0.35) { q -= 0.08; d = cv.toDataURL('image/jpeg', q); }
      if (d.length > 240000) { const k = 0.7; cv.width = Math.round(w * k); cv.height = Math.round(h * k); cx.drawImage(im, 0, 0, cv.width, cv.height); d = cv.toDataURL('image/jpeg', 0.6); }
      ok(d); }; im.onerror = () => mal(new Error('El archivo no es una imagen válida')); im.src = rd.result; };
    rd.onerror = () => mal(new Error('No se pudo leer el archivo')); rd.readAsDataURL(file);
  });
}
function abrirSatelital105() {
  const f = fincaMapa(); if (!f) return; const s = f.sat || {};
  openModal(`<h3>Imagen satelital de ${esc(f.nombre)}</h3>
    <p class="hint">Haga una captura de la finca en Google Earth o Google Maps con el norte hacia arriba. Anote la latitud y longitud de la esquina superior izquierda y de la inferior derecha de la captura: en Google Maps aparecen con clic derecho sobre el punto. La imagen queda debajo de los lotes; los lotes con forma importada del GPS se alinean sobre ella.</p>
    <div class="field"><label for="s105-f">Captura (JPG, PNG o WebP)</label><input id="s105-f" type="file" accept="image/png,image/jpeg,image/webp"></div>
    <div class="form-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
      <div class="field"><label for="s105-n">Superior izquierda · latitud</label><input id="s105-n" inputmode="decimal" value="${esc(s.n ?? '')}" placeholder="6.3412"></div>
      <div class="field"><label for="s105-w">Superior izquierda · longitud</label><input id="s105-w" inputmode="decimal" value="${esc(s.w ?? '')}" placeholder="-73.1215"></div>
      <div class="field"><label for="s105-s">Inferior derecha · latitud</label><input id="s105-s" inputmode="decimal" value="${esc(s.s ?? '')}" placeholder="6.3398"></div>
      <div class="field"><label for="s105-e">Inferior derecha · longitud</label><input id="s105-e" inputmode="decimal" value="${esc(s.e ?? '')}" placeholder="-73.1195"></div>
    </div>
    <p class="hint" id="s105-msg" role="alert" style="color:var(--danger)"></p>
    <div class="modal-actions">${f.sat ? '<button class="btn ghost" onclick="quitarSatelital105()">Quitar imagen</button>' : ''}<button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" id="s105-ok" onclick="guardarSatelital105()">Ubicar imagen</button></div>`);
}
async function guardarSatelital105() {
  const f = fincaMapa(); if (!f) return; const msg = document.getElementById('s105-msg'); const v = id => Number(String(document.getElementById(id).value).replace(',', '.').trim());
  const nb = { n: v('s105-n'), w: v('s105-w'), s: v('s105-s'), e: v('s105-e') };
  if (![nb.n, nb.w, nb.s, nb.e].every(x => isFinite(x) && x !== 0) || nb.n <= nb.s || nb.e <= nb.w || Math.abs(nb.n) > 90 || Math.abs(nb.w) > 180) { msg.textContent = 'Revise las coordenadas: la esquina superior debe tener mayor latitud y la derecha mayor longitud.'; return; }
  const file = document.getElementById('s105-f').files[0];
  if (!file && !(f.sat && f.sat.id)) { msg.textContent = 'Elija la captura de la finca.'; return; }
  const btn = document.getElementById('s105-ok'); btn.disabled = true; btn.textContent = 'Guardando…';
  try {
    let id = f.sat && f.sat.id;
    if (file) { const d = await comprimir105(file); id = 'sat-' + f.id + '-' + Date.now().toString(36); await guardarImg32(id, d); if (f.sat && f.sat.id && f.sat.id !== id) { SAT105.delete(f.sat.id); borrarImg32(f.sat.id).catch(() => {}); } }
    if (!(f.geoRef && isFinite(f.geoRef.lat))) f.geoRef = { lat: redondear((nb.n + nb.s) / 2, 6), lon: redondear((nb.w + nb.e) / 2, 6) };
    f.sat = Object.assign({ id, t: ahoraISO() }, nb); mapaSt.sat = true;
    registrarCambio('finca', f.id, f.nombre, 'Imagen satelital', 'Ubicada entre ' + nb.n + ', ' + nb.w + ' y ' + nb.s + ', ' + nb.e);
    closeModal(); guardarEstado(); renderMapa(); toast('Imagen satelital ubicada en el mapa');
  } catch (e) { msg.textContent = 'No se pudo guardar: ' + ((e && e.message) || e); btn.disabled = false; btn.textContent = 'Ubicar imagen'; }
}
function quitarSatelital105() {
  const f = fincaMapa(); if (!f || !f.sat) return; const id = f.sat.id; delete f.sat; SAT105.delete(id); borrarImg32(id).catch(() => {});
  registrarCambio('finca', f.id, f.nombre, 'Imagen satelital', 'Quitada'); closeModal(); guardarEstado(); renderMapa(); toast('Imagen satelital quitada');
}

// ---------- 2. perfil del terreno
function iniciarPerfil105() { if (mapaSt.modo !== 'finca') mapaModo('finca'); mapaSt.perfil = { pts: [] }; pintarPerfil105(); dibujarMapa(); }
function cerrarPerfil105() { mapaSt.perfil = null; pintarPerfil105(); dibujarMapa(); }
const _loteEn104 = loteEn;
loteEn = function (sx, sy) { return mapaSt.perfil ? null : _loteEn104(sx, sy); };
function perfilDatos105() {
  const P = mapaSt.perfil; if (!P || P.pts.length < 2) return null;
  const T = terrenoFinca(mapaSt.fincaId), dist = distribucionFinca(mapaSt.fincaId); const [a, b] = P.pts; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) return null;
  const n = Math.max(24, Math.min(240, Math.round(L / 2))); const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; const lt = dist.lotes.find(l => dentroPol(x, y, dist.polys.get(l.id).poly)); pts.push({ d: L * t, z: T.z(x, y), lote: lt ? lt.nombre : null }); }
  const zs = pts.map(p => p.z), zmin = Math.min(...zs), zmax = Math.max(...zs);
  let gmax = 0; for (let i = 0, j = 0; i < pts.length; i++) { while (j < pts.length - 1 && pts[j].d - pts[i].d < 10) j++; const dd = pts[j].d - pts[i].d; if (dd >= 8) gmax = Math.max(gmax, Math.abs(pts[j].z - pts[i].z) / dd); }
  const tramos = []; pts.forEach(p => { const u = tramos[tramos.length - 1]; if (!u || u.lote !== p.lote) tramos.push({ lote: p.lote, d0: p.d, d1: p.d }); else u.d1 = p.d; });
  return { pts, L, zmin, zmax, gmed: Math.abs(pts[pts.length - 1].z - pts[0].z) / L, gmax, tramos, sintetico: T.sintetico };
}
function pintarPerfil105() {
  const host = document.getElementById('mp105-perfil'); if (!host) return; const P = mapaSt.perfil;
  if (!P || mapaSt.modo !== 'finca') { host.hidden = true; host.innerHTML = ''; return; }
  host.hidden = false; const D = perfilDatos105();
  if (!D) { host.innerHTML = `<div class="mp105-h"><b>Perfil del terreno</b><span>${P.pts.length ? 'Toque el punto final del corte' : 'Toque el punto inicial del corte sobre el mapa'}</span><button class="btn ghost small" onclick="cerrarPerfil105()">Cerrar</button></div>`; return; }
  const W = Math.max(260, host.clientWidth - 28 || 600), H = 150, X = d => 40 + d / D.L * (W - 52), zr = Math.max(4, D.zmax - D.zmin), Y = z => 10 + (1 - (z - D.zmin) / zr) * (H - 34);
  const line = D.pts.map(p => X(p.d).toFixed(1) + ',' + Y(p.z).toFixed(1)).join(' ');
  const bandas = D.tramos.filter(t => t.lote).map(t => `<rect x="${X(t.d0).toFixed(1)}" y="${H - 22}" width="${Math.max(2, X(t.d1) - X(t.d0)).toFixed(1)}" height="6" rx="2" fill="var(--accent)" opacity=".75"><title>${esc(t.lote)}</title></rect>`).join('');
  const nombres = D.tramos.filter(t => t.lote && X(t.d1) - X(t.d0) > 46).map(t => `<text x="${((X(t.d0) + X(t.d1)) / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="10.5" fill="currentColor" opacity=".75">${esc(t.lote)}</text>`).join('');
  host.innerHTML = `<div class="mp105-h"><b>Perfil del terreno</b><span>${num(Math.round(D.L))} m · desnivel ${num(Math.round(D.zmax - D.zmin))} m · pendiente media ${num(Math.round(D.gmed * 100))}% · máxima ${num(Math.round(D.gmax * 100))}%${D.sintetico ? ' · relieve estimado' : ''}</span><button class="btn ghost small" onclick="iniciarPerfil105()">Nuevo corte</button><button class="btn ghost small" onclick="cerrarPerfil105()">Cerrar</button></div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Perfil de altitud a lo largo del corte">
      <polygon points="${X(0)},${H - 26} ${line} ${X(D.L)},${H - 26}" fill="var(--accent)" opacity=".16"/>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <text x="0" y="${Y(D.zmax) + 4}" font-size="10.5" fill="currentColor" opacity=".7">${num(Math.round(D.zmax))}</text><text x="0" y="${Y(D.zmin) + 4}" font-size="10.5" fill="currentColor" opacity=".7">${num(Math.round(D.zmin))}</text>
      <text x="${X(0)}" y="${H - 28}" font-size="10.5" font-weight="700" fill="currentColor">A</text><text x="${X(D.L) - 8}" y="${H - 28}" font-size="10.5" font-weight="700" fill="currentColor">B</text>
      ${bandas}${nombres}
    </svg>${D.sintetico ? '<p class="hint" style="margin:4px 0 0">El relieve es estimado con las pendientes de los lotes. Importe puntos o recorridos con altitud para un perfil exacto.</p>' : ''}`;
}
let _p105 = null;
function engancharPerfil105() {
  const cv = document.getElementById('mapa-canvas'); if (!cv || cv._p105) return; cv._p105 = true;
  cv.addEventListener('pointerdown', e => { _p105 = posCanvas(e); });
  cv.addEventListener('pointerup', e => {
    const p = posCanvas(e), d = _p105; _p105 = null;
    if (!mapaSt.perfil || mapaSt.modo !== 'finca' || !d || Math.hypot(p[0] - d[0], p[1] - d[1]) > 5 || !_fincaV) return;
    const w = _fincaV.aMundo(p[0], p[1]); const P = mapaSt.perfil; if (P.pts.length >= 2) P.pts = [];
    P.pts.push(w); pintarPerfil105(); dibujarMapa();
  });
}

// ---------- 3. capas Kg/ha y Costo/ha (vista de finca)
const _defCapa104 = defCapa;
defCapa = function (capa) { return CAPAS105.some(c => c[0] === capa) ? null : _defCapa104(capa); };
function prod105(fincaId) {
  const hoy = hoyLocal(), desde = hoy.slice(0, 4) + '-01-01'; let cst = []; try { cst = costosPorLote(desde, hoy); } catch (e) {}
  return lotesDeFinca(fincaId).map(l => { const g = geomLote(l), ha = (g && g.ha) || n0(l.hectareas); const kg = registros.filter(r => r.loteId === l.id && r.fecha >= desde && r.fecha <= hoy).reduce((s, r) => s + n0(r.kg), 0); const c = cst.find(x => x.l && x.l.id === l.id); const costo = c ? c.total : 0;
    return { l, ha, kg, costo, kgha: ha ? kg / ha : 0, costoha: ha ? costo / ha : 0 }; });
}
const _finca104 = dibujarFinca;
dibujarFinca = function (ctx, W, H, fincaId, pal, vista, opts) {
  const r = _finca104.apply(this, arguments);
  try {
    if (!(ctx && ctx.canvas && ctx.canvas.id === 'mapa-canvas')) return r;
    const V = r.V, cap = opts && opts.capa;
    if (cap === 'kgha' || cap === 'costoha') {
      const ps = prod105(fincaId), mx = Math.max(0, ...ps.map(p => p[cap]));
      ps.forEach(p => { const o = r.dist.polys.get(p.l.id); if (!o) return; ctx.save(); trazarPoligono(ctx, o.poly, V); ctx.fillStyle = mx ? rgbTxt(rampaSalud(p[cap] / mx, cap === 'kgha' ? 'bueno' : 'malo', pal)) : pal.bosque; ctx.globalAlpha = mx ? 0.55 : 0.2; ctx.fill(); ctx.restore();
        const c = centroidePol(o.poly), s = V.aPantalla(c[0], c[1]); const t = cap === 'kgha' ? num(Math.round(p.kgha)) + ' kg/ha' : '$' + num(Math.round(p.costoha)) + '/ha';
        ctx.save(); ctx.textAlign = 'center'; ctx.font = '700 11.5px "Figtree", sans-serif'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = pal.bg; ctx.fillStyle = pal.texto; ctx.strokeText(t, s[0], s[1] + 24); ctx.fillText(t, s[0], s[1] + 24); ctx.restore(); });
    }
    const P = mapaSt.perfil;
    if (P && P.pts.length) {
      const q = P.pts.map(w => V.aPantalla(w[0], w[1]));
      ctx.save(); ctx.strokeStyle = pal.acento || '#E9B949'; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.beginPath(); q.forEach((s, i) => i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1])); ctx.stroke(); ctx.setLineDash([]);
      q.forEach((s, i) => { ctx.beginPath(); ctx.arc(s[0], s[1], 9, 0, 7); ctx.fillStyle = pal.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = pal.texto; ctx.font = '700 10.5px "Figtree", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i ? 'B' : 'A', s[0], s[1] + 0.5); }); ctx.restore();
    }
  } catch (e) {}
  return r;
};
const _leyenda104 = renderLeyenda;
renderLeyenda = function () {
  _leyenda104.apply(this, arguments);
  const c = mapaSt.capa; if (c !== 'kgha' && c !== 'costoha') return;
  const ps = prod105(mapaSt.fincaId), mx = Math.max(0, ...ps.map(p => p[c])), pal = paletaMaqueta();
  const stops = [0, 0.25, 0.5, 0.75, 1].map(t => rgbTxt(rampaSalud(t, c === 'kgha' ? 'bueno' : 'malo', pal)));
  const tot = ps.reduce((s, p) => s + (c === 'kgha' ? p.kg : p.costo), 0), ha = ps.reduce((s, p) => s + p.ha, 0);
  document.getElementById('mp-leyenda').innerHTML = mx ? `<span class="hm-esc"><span>0</span><i style="background:linear-gradient(90deg, ${stops.join(',')})"></i><span>${c === 'kgha' ? num(Math.round(mx)) + ' kg/ha' : '$' + num(Math.round(mx)) + '/ha'}</span></span><span class="nota">${c === 'kgha' ? 'Café cereza pesado este año' : 'Costos de producción del año en el libro diario'} · finca ${c === 'kgha' ? num(Math.round(ha ? tot / ha : 0)) + ' kg/ha' : '$' + num(Math.round(ha ? tot / ha : 0)) + '/ha'}</span>`
    : `<span class="nota">${c === 'kgha' ? 'Aún no hay pesadas este año en los lotes de esta finca' : 'Aún no hay costos de producción este año en el libro diario'}</span>`;
};
const _render104 = renderMapa;
renderMapa = function () {
  if (mapaSt.modo === 'lote' && CAPAS105.some(c => c[0] === mapaSt.capa)) mapaSt.capa = 'estructura';
  if (mapaSt.modo !== 'finca' && mapaSt.perfil) mapaSt.perfil = null;
  _render104.apply(this, arguments);
  engancharPerfil105(); pintarPerfil105();
  const b = document.getElementById('mp105-sat'), f = fincaMapa(); if (b) { b.hidden = !(f && f.sat); b.setAttribute('aria-pressed', !!mapaSt.sat); }
};
