/* ================= v123 · Terreno del lote =================
   Con la forma del lote y las altitudes medidas (vértices del plano, GPS, puntos de la finca) la app calcula por lote y por finca
   la altitud media, mínima y máxima, la pendiente media (% y grados) y hacia dónde cae el terreno, y lo lleva a:
   ficha del lote y Finca, fertilización (área real y fraccionamiento según pendiente), fenología (días de flor a cosecha con la altitud),
   clima (temperatura estimada y coordenadas listas), diseño y escenarios (área real, curvas de nivel, surco, plantas, factor de sitio),
   Labores (avisos de conservación de suelo), predial (áreas y linderos por vértices) y un sorteo de puntos de muestreo dentro del lindero
   (zigzag o aleatorio, por parte alta y baja, lejos del lindero y de la vía), guardado con fecha y semilla, visible en el mapa 2D y 3D
   y recorrible en el celular con distancia y rumbo. Todo se calcula en el teléfono: sin servicios pagos. */
const TER123 = { gradiente: 0.6, tMar: 28.8, altRef: 1400, diasPor100: 10, pendFuerte: 25, pendMuyFuerte: 50 };
const S123 = { draft: null, watch: null, nav: null };

/* ---------- Cálculo ---------- */
function polyLoteReal123(l) { try { const d = distribucionFinca(l.fincaId); const o = d.polys.get(l.id); return o && !o.esquematico ? o.poly : null; } catch (e) { return null; } }
function polyFinca123(f) { return f && f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null; }
function rumbo123(az) { return ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente'][Math.round(((az % 360) + 360) % 360 / 45) % 8]; }
function tempAlt123(h) { return TER123.tMar - TER123.gradiente * n0(h) / 100; }
function diasFlor123(h) { h = n0(h); if (!h) return null; const base = n0(cfgMapa().diasFloracion) || 224; return Math.max(170, Math.round(base + TER123.diasPor100 * (h - TER123.altRef) / 100)); }   // los días de la configuración valen a 1.400 m; el fruto tarda unos 10 días más por cada 100 m de altura
function factorSitio123(h) { h = n0(h); if (!h) return 1; if (h < 1000) return 0.85; if (h < 1200) return 0.92; if (h <= 1800) return 1; return Math.max(0.75, Math.round((1 - 0.0004 * (h - 1800)) * 100) / 100); }
function terreno123(fid, poly) {
  if (!poly || poly.length < 3) return null; let T = null; try { T = terrenoFinca(fid); } catch (e) { return null; } if (!T || typeof T.z !== 'function') return null;
  const key = 'ter123|' + fid + '|' + poly.map(p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10)).join(';') + '|' + (T.nReales || 0) + (T.sintetico ? 's' : 'r');
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  const b = cajaPts(poly), area = areaPoligono(poly); const paso = Math.max(0.8, Math.sqrt(area / 900)); const h = paso / 2;
  const zs = [], gr = []; for (let y = b.y0 + paso / 2; y < b.y1; y += paso) for (let x = b.x0 + paso / 2; x < b.x1; x += paso) if (dentroPol(x, y, poly)) {
    zs.push(T.z(x, y)); gr.push([(T.z(x + h, y) - T.z(x - h, y)) / (2 * h), (T.z(x, y + h) - T.z(x, y - h)) / (2 * h)]); }
  poly.forEach(p => zs.push(T.z(p[0], p[1]))); if (!gr.length) { const c = centroidePol(poly); gr.push([(T.z(c[0] + 1, c[1]) - T.z(c[0] - 1, c[1])) / 2, (T.z(c[0], c[1] + 1) - T.z(c[0], c[1] - 1)) / 2]); }
  const gx = gr.reduce((s, g) => s + g[0], 0) / gr.length, gy = gr.reduce((s, g) => s + g[1], 0) / gr.length; const mag = gr.reduce((s, g) => s + Math.hypot(g[0], g[1]), 0) / gr.length;
  const az = ((Math.atan2(-gx, -gy) * 180 / Math.PI) + 360) % 360;
  const r = { area, zmed: zs.reduce((s, z) => s + z, 0) / zs.length, zmin: Math.min(...zs), zmax: Math.max(...zs), pend: mag * 100, grados: Math.atan(mag) * 180 / Math.PI, az, rumbo: rumbo123(az),
    sintetico: !!T.sintetico, fuente: T.sintetico ? 'relieve estimado con la pendiente del diseño' : (T.nReales || 0) + ' puntos con altitud medida' };
  GEO_CACHE.set(key, r); return r;
}
function terrenoLote123(l) { const p = l && polyLoteReal123(l); return p ? terreno123(l.fincaId, p) : null; }
function terrenoFinca123(f) { const p = polyFinca123(f); if (p) return terreno123(f.id, p); try { const d = distribucionFinca(f.id); const ps = d.lotes.map(l => d.polys.get(l.id)).filter(o => o && !o.esquematico).map(o => o.poly); return ps.length === 1 ? terreno123(f.id, ps[0]) : null; } catch (e) { return null; } }
function llDe123(f, x, y) { return f && f.geoRef && isFinite(f.geoRef.lat) ? desproyectar(x, y, f.geoRef) : null; }
function fmtLL123(ll) { return ll ? ll[0].toFixed(6) + ', ' + ll[1].toFixed(6) : '—'; }
function pend123(t) { return num(Math.round(t.pend)) + ' % · ' + num(redondear(t.grados, 1)) + '°'; }

/* ---------- Tarjeta «Terreno del lote» ---------- */
function consejoPend123(p) { if (p >= TER123.pendMuyFuerte) return 'Pendiente muy fuerte: no deje el suelo desnudo, mantenga coberturas nobles en las calles, barreras vivas en contorno y desagües con trinchos en las cañadas; plateo solo alrededor del árbol.';
  if (p >= TER123.pendFuerte) return 'Pendiente fuerte: siembre y desyerbe en curvas de nivel, deje coberturas nobles entre calles, barreras vivas cada 10 a 15 m y fertilice en media luna en la parte alta de la planta.'; return ''; }
function tarjetaTerreno123(l) {
  const f = fincas.find(x => x.id === l.fincaId) || {}; const t = terrenoLote123(l);
  if (!t) return `<div class="card t123"><div class="title">Terreno del lote</div><p class="hint" style="margin:0">Marque la forma del lote en el mapa (dibujo, GPS, coordenadas o archivo) para calcular altitud, pendiente y hacia dónde cae.</p></div>`;
  const haReg = n0(l.hectareas), haReal = t.area / 10000; const dif = haReg ? (haReal - haReg) / haReg * 100 : null; const c = centroidePol(polyLoteReal123(l)); const ll = llDe123(f, c[0], c[1]);
  const dias = diasFlor123(t.zmed), dApp = n0(cfgMapa().diasFloracion); const flor = (typeof floraciones !== 'undefined' ? floraciones : []).filter(x => x.loteId === l.id && x.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const planes = planesMuestreo.filter(p => p.loteId === l.id && p.terreno123).slice(-3).reverse(); const consejo = consejoPend123(t.pend);
  return `<div class="card t123"><div class="title">Terreno del lote <span class="sub">${esc(t.fuente)}</span></div>
    <div class="t123-g">
      <div><span>Altitud media</span><b>${num(Math.round(t.zmed))} m</b><small>${num(Math.round(t.zmin))} a ${num(Math.round(t.zmax))} msnm</small></div>
      <div><span>Pendiente media</span><b>${num(Math.round(t.pend))} %</b><small>${num(redondear(t.grados, 1))}°</small></div>
      <div><span>Cae hacia el</span><b>${esc(t.rumbo)}</b><small>${num(Math.round(t.az))}° desde el norte</small></div>
      <div><span>Temperatura media</span><b>${num(redondear(tempAlt123(t.zmed), 1))} °C</b><small>estimada por altitud</small></div>
      <div><span>De flor a cosecha</span><b>${dias ? num(dias) + ' días' : '—'}</b><small>a esta altitud · ${num(dApp)} a 1.400 m</small></div>
      <div><span>Área de la forma</span><b>${num(redondear(haReal, 4))} ha</b><small>${dif == null ? 'sin área registrada' : 'registrada ' + num(haReg) + ' ha' + (Math.abs(dif) > 5 ? ' · difiere ' + num(redondear(dif, 1)) + ' %' : '')}</small></div>
    </div>
    ${flor && dias ? `<p class="hint t123-n">Floración del ${fechaCorta(flor.fecha)} ${flor.fecha.slice(0, 4)}: a esta altitud se espera cosecha hacia el ${fechaCorta(sumarDias(flor.fecha, dias))} ${sumarDias(flor.fecha, dias).slice(0, 4)}. Con los ${num(dApp)} días fijos de la configuración daría ${fechaCorta(sumarDias(flor.fecha, dApp))}; compárelo con la primera recolección que registre.</p>` : ''}
    ${consejo ? `<div class="fl-sug alerta t123-n"><b>Conservación de suelo</b><span>${esc(consejo)}</span></div>` : ''}
    <div class="t123-ll"><span>Centro del lote</span><b class="mono">${fmtLL123(ll)}</b>${ll ? `<button class="btn ghost small" onclick="copiar123('${fmtLL123(ll)}')">Copiar</button>` : ''}<small>Coordenadas listas para traer clima gratis de la zona (IDEAM, NASA POWER u Open-Meteo).</small></div>
    <div class="mp-btns"><button class="btn primary small" onclick="abrirSorteo123('${l.id}')">Sortear puntos de muestreo</button>${planes.map(p => `<button class="btn ghost small" onclick="verPlan123('${p.id}')">${esc(p.tipo)} · ${fechaCorta(p.fecha)} · ${p.puntos.length} puntos</button>`).join('')}</div>
  </div>`;
}
function copiar123(t) { try { navigator.clipboard.writeText(t); toast('Coordenadas copiadas', 'ok'); } catch (e) { prompt('Copie las coordenadas', t); } }

/* ---------- Sorteo de puntos de muestreo dentro del lindero ---------- */
const TIPOS123 = { 'Suelo': { app: null, n: 15, patron: 'zigzag', sep: 6, desc: 'En cada punto tome una submuestra de 0 a 20 cm en la gotera del árbol, retirando la hojarasca. Junte las submuestras de cada parte (alta y baja) en un balde limpio, mezcle y envíe 1 kg de cada parte al laboratorio.' },
  'Broca': { app: 'Broca', n: 30, patron: 'aleatorio', sep: 5, desc: 'En cada planta, una rama productiva del tercio medio: cuente frutos y perforados.' },
  'Roya': { app: 'Roya', n: 30, patron: 'aleatorio', sep: 5, desc: 'En cada planta, las hojas de una rama del tercio medio: cuente las que tienen roya.' },
  'Conteo de frutos': { app: 'Frutos (proyección)', n: 30, patron: 'aleatorio', sep: 5, desc: 'Cuente los frutos de una rama representativa y las ramas productivas.' },
  'Estimación de cosecha': { app: 'Frutos (proyección)', n: 40, patron: 'aleatorio', sep: 5, desc: 'Cuente frutos por rama y ramas productivas; la app proyecta los kilos del lote.' } };
const LADOS123 = { '': 'No hay vía', N: 'Norte', E: 'Oriente', S: 'Sur', W: 'Occidente' };
function distSeg123(x, y, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1e-12; let t = ((x - a[0]) * dx + (y - a[1]) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }
function bordesVia123(f, lado) {   // tramos del límite de la finca cuyo frente mira hacia el costado de la vía
  const B = polyFinca123(f); if (!B || !lado) return []; const ccw = (() => { let a = 0; for (let i = 0; i < B.length; i++) { const p = B[i], q = B[(i + 1) % B.length]; a += p[0] * q[1] - q[0] * p[1]; } return a > 0; })();
  const azL = { N: 0, E: 90, S: 180, W: 270 }[lado]; const out = [];
  for (let i = 0; i < B.length; i++) { const p = B[i], q = B[(i + 1) % B.length]; const dx = q[0] - p[0], dy = q[1] - p[1]; const nx = ccw ? dy : -dy, ny = ccw ? -dx : dx; const az = ((Math.atan2(nx, ny) * 180 / Math.PI) + 360) % 360; let d = Math.abs(az - azL) % 360; if (d > 180) d = 360 - d; if (d <= 50) out.push([p, q]); }
  return out;
}
function sortear123(l, o) {
  const f = fincas.find(x => x.id === l.fincaId) || {}; const poly = polyLoteReal123(l); if (!poly) return { error: 'El lote necesita su forma real en el mapa.' };
  let T = null; try { T = terrenoFinca(l.fincaId); } catch (e) {} const rnd = mulberry32(o.semilla >>> 0 || 1); const via = bordesVia123(f, o.via);
  const edges = poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
  const valido = (x, y) => dentroPol(x, y, poly) && edges.every(([a, b]) => distSeg123(x, y, a, b) >= o.dLind) && via.every(([a, b]) => distSeg123(x, y, a, b) >= o.dVia);
  // malla de celdas válidas
  const b = cajaPts(poly), area = areaPoligono(poly); const paso = Math.max(0.5, Math.sqrt(area / 6000)); const celdas = [];
  for (let y = b.y0 + paso / 2; y < b.y1; y += paso) for (let x = b.x0 + paso / 2; x < b.x1; x += paso) if (valido(x, y)) celdas.push({ x, y, z: T ? T.z(x, y) : null });
  if (!celdas.length) return { error: 'Con esas distancias al lindero y a la vía no queda espacio dentro del lote. Redúzcalas.' };
  let zMed = null; const zs = celdas.map(c => c.z).filter(z => z != null).sort((a, b2) => a - b2); if (o.estratos && zs.length) zMed = zs[Math.floor(zs.length / 2)];
  const grupos = o.estratos && zMed != null && zs[zs.length - 1] - zs[0] >= 1 ? [['Parte alta', celdas.filter(c => c.z >= zMed)], ['Parte baja', celdas.filter(c => c.z < zMed)]] : [['Todo el lote', celdas]];
  const puntos = []; let sepUsada = o.sep;
  grupos.forEach(([estrato, cs], gi) => { const n = Math.round(o.n / grupos.length) + (gi === 0 ? o.n - Math.round(o.n / grupos.length) * grupos.length : 0); if (!cs.length || n < 1) return;
    let elegidos = [];
    if (o.patron === 'zigzag') {   // recorrido en W de un extremo al otro del estrato, alternando el borde alto y bajo de cada columna
      const xs = cs.map(c => c.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
      for (let k = 0; k < n; k++) { const xc = x0 + (x1 - x0) * (n === 1 ? 0.5 : k / (n - 1)); const col = cs.filter(c => Math.abs(c.x - xc) <= paso * 1.6); if (!col.length) continue; const ys = col.map(c => c.y).sort((a, b2) => a - b2);
        const q = k % 2 === 0 ? 0.2 : 0.8; const yq = ys[Math.min(ys.length - 1, Math.floor(q * ys.length))] + (rnd() - 0.5) * paso; const c = col.reduce((m, c2) => Math.abs(c2.y - yq) < Math.abs(m.y - yq) ? c2 : m, col[0]);
        elegidos.push({ x: c.x + (rnd() - 0.5) * paso * 0.6, y: c.y + (rnd() - 0.5) * paso * 0.6, z: c.z }); }
    } else {
      let sep = o.sep; for (let intento = 0; intento < 6 && elegidos.length < n; intento++) { elegidos = []; let guard = 0; const usados = puntos.slice();
        while (elegidos.length < n && guard++ < n * 400) { const c = cs[Math.floor(rnd() * cs.length)]; const p = { x: c.x + (rnd() - 0.5) * paso, y: c.y + (rnd() - 0.5) * paso, z: c.z };
          if (!valido(p.x, p.y)) continue; if (usados.concat(elegidos).some(q => Math.hypot(q.x - p.x, q.y - p.y) < sep)) continue; elegidos.push(p); }
        if (elegidos.length < n) sep = sep * 0.75; }
      sepUsada = Math.min(sepUsada, sep);
      // orden de recorrido: el vecino más cercano desde el punto más alto
      const rest = elegidos.slice(); const ord = []; let cur = rest.sort((a, b2) => (b2.z || 0) - (a.z || 0) || b2.y - a.y).shift(); while (cur) { ord.push(cur); let mi = -1, dm = Infinity; rest.forEach((q, i) => { const d = Math.hypot(q.x - cur.x, q.y - cur.y); if (d < dm) { dm = d; mi = i; } }); cur = mi >= 0 ? rest.splice(mi, 1)[0] : null; }
      elegidos = ord; }
    elegidos.forEach(p => puntos.push(Object.assign(p, { estrato }))); });
  // plantas: cada punto se lleva a la planta más cercana (en suelo, la submuestra va en su gotera)
  let g = null; try { g = geomLote(l); } catch (e) {} const codigos = [];
  puntos.forEach((p, i) => { p.n = i + 1; if (g && typeof plantaCercana === 'function') { const pl = plantaCercana(g, p.x, p.y, Math.max(g.ds, g.dp) * 1.2); if (pl && !codigos.includes(pl.cod)) { p.cod = pl.cod; codigos.push(pl.cod); } }
    if (T && p.z == null) p.z = T.z(p.x, p.y); const ll = llDe123(f, p.x, p.y); if (ll) { p.lat = Math.round(ll[0] * 1e7) / 1e7; p.lon = Math.round(ll[1] * 1e7) / 1e7; } p.x = redondear(p.x, 2); p.y = redondear(p.y, 2); p.z = p.z == null ? null : redondear(p.z, 1); });
  return { puntos, codigos, sepUsada, estratos: grupos.map(g2 => g2[0]), zMed };
}
function abrirSorteo123(loteId, tipo) {
  const ls = lotesActivos().filter(l => polyLoteReal123(l)); if (!ls.length) { toast('Primero marque la forma real de un lote en el mapa.', 'err'); return; }
  const l = ls.find(x => x.id === loteId) || ls[0]; const f = fincas.find(x => x.id === l.fincaId) || {}; const t0 = TIPOS123[tipo] ? tipo : 'Suelo'; const T = TIPOS123[t0];
  S123.draft = { loteId: l.id, tipo: t0, patron: T.patron, n: T.n, estratos: true, dLind: 3, via: f.via123 != null ? f.via123 : '', dVia: 6, sep: T.sep, semilla: (Math.random() * 1e9) >>> 0, fecha: hoyLocal(), resp: '' };
  openModal(`<div class="t123-sr"><h3>Sortear puntos de muestreo</h3><p class="hint">Los puntos caen dentro del lindero real del lote. Cada sorteo queda guardado con su fecha y su semilla: puede repetirlo igual o sacar uno nuevo.</p>
    <div class="t123-lz"><canvas id="s123-cv" aria-label="Lote con los puntos sorteados"></canvas></div><div class="t123-res" id="s123-res" aria-live="polite"></div>
    <p class="hint" id="s123-desc"></p>
    <div class="fgrid c3">
      <label class="f">Lote<select id="s123-l" onchange="cambiarS123('loteId',this.value)">${ls.map(x => `<option value="${x.id}" ${x.id === l.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>
      <label class="f">Para qué<select id="s123-t" onchange="cambiarS123('tipo',this.value)">${Object.keys(TIPOS123).map(k => `<option ${k === t0 ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="f">Patrón<select id="s123-p" onchange="cambiarS123('patron',this.value)"><option value="aleatorio">Aleatorio</option><option value="zigzag">Zigzag (recorrido en W)</option></select></label>
      <label class="f">Número de puntos<input id="s123-n" type="number" min="1" max="200" onchange="cambiarS123('n',+this.value)"></label>
      <label class="f">Estratos<select id="s123-e" onchange="cambiarS123('estratos',this.value==='1')"><option value="1">Parte alta y baja</option><option value="0">Todo el lote junto</option></select></label>
      <label class="f">Separación mínima (m)<input id="s123-s" type="number" min="0" step="0.5" onchange="cambiarS123('sep',+this.value)"></label>
      <label class="f">Lejos del lindero (m)<input id="s123-d" type="number" min="0" step="0.5" onchange="cambiarS123('dLind',+this.value)"></label>
      <label class="f">La vía va por el costado<select id="s123-v" onchange="cambiarS123('via',this.value)">${Object.entries(LADOS123).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <label class="f">Lejos de la vía (m)<input id="s123-dv" type="number" min="0" step="0.5" onchange="cambiarS123('dVia',+this.value)"></label>
      <label class="f">Fecha<input id="s123-f" type="date" onchange="cambiarS123('fecha',this.value)"></label>
      <label class="f">Responsable<input id="s123-r" placeholder="Quién lo hace" onchange="cambiarS123('resp',this.value.trim())"></label>
      <label class="f">Semilla<input id="s123-sem" type="number" onchange="cambiarS123('semilla',+this.value)"></label>
    </div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn ghost" onclick="cambiarS123('semilla',(Math.random()*1e9)>>>0)">Otro sorteo</button><button class="btn primary" onclick="guardarSorteo123()">Guardar puntos</button></div></div>`, true);
  setTimeout(pintarS123, 20);
}
function cambiarS123(k, v) { const D = S123.draft; if (!D) return; D[k] = v; if (k === 'tipo') { const T = TIPOS123[v]; D.patron = T.patron; D.n = T.n; D.sep = T.sep; } pintarS123(); }
function pintarS123() {
  const D = S123.draft; if (!D) return; const set = (id, v) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = v; };
  set('s123-p', D.patron); set('s123-n', D.n); set('s123-e', D.estratos ? '1' : '0'); set('s123-s', D.sep); set('s123-d', D.dLind); set('s123-v', D.via); set('s123-dv', D.dVia); set('s123-f', D.fecha); set('s123-sem', D.semilla);
  const ds = document.getElementById('s123-desc'); if (ds) ds.textContent = TIPOS123[D.tipo].desc;
  const l = lotes.find(x => x.id === D.loteId); const R = sortear123(l, D); D.R = R; const res = document.getElementById('s123-res');
  if (res) res.innerHTML = R.error ? `<p class="lq109-alerta">${esc(R.error)}</p>` : `<div><span>Puntos</span><b>${R.puntos.length}</b></div><div><span>${R.estratos.length > 1 ? 'Alta · baja' : 'Estrato'}</span><b>${R.estratos.length > 1 ? R.puntos.filter(p => p.estrato === 'Parte alta').length + ' · ' + R.puntos.filter(p => p.estrato === 'Parte baja').length : 'uno'}</b></div><div><span>En plantas</span><b>${R.codigos.length}</b></div>${D.patron === 'aleatorio' && R.sepUsada < D.sep - 0.01 ? `<p class="hint" style="grid-column:1/-1;margin:0">No cabían con ${num(D.sep)} m de separación; se usaron ${num(redondear(R.sepUsada, 1))} m.</p>` : ''}`;
  dibujarPlan123(document.getElementById('s123-cv'), l, R.puntos || [], R.zMed);
}
function dibujarPlan123(cv, l, puntos, zMed, actual) {
  if (!cv || !l) return; const ctx = cv.getContext && cv.getContext('2d'); if (!ctx) return; const f = fincas.find(x => x.id === l.fincaId) || {};
  const poly = polyLoteReal123(l); const B = polyFinca123(f) || poly; const todos = (B || []).concat(poly || []); if (!todos.length) return;
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 520, H = cv.clientHeight || 300, m = 18; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const b = cajaPts(todos); const s = Math.min((W - 2 * m) / Math.max(1, b.x1 - b.x0), (H - 2 * m) / Math.max(1, b.y1 - b.y0)); const ox = (W - (b.x1 - b.x0) * s) / 2, oy = (H - (b.y1 - b.y0) * s) / 2;
  const a = p => [ox + (p[0] - b.x0) * s, H - oy - (p[1] - b.y0) * s]; const cam = P => { ctx.beginPath(); P.forEach((p, i) => { const q = a(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
  ctx.fillStyle = '#1b2621'; ctx.fillRect(0, 0, W, H);
  if (B && B !== poly) { cam(B); ctx.fillStyle = '#25332a'; ctx.fill(); ctx.strokeStyle = 'rgba(224,83,58,.55)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  const via = bordesVia123(f, S123.draft && S123.draft.loteId === l.id ? S123.draft.via : f.via123); ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 4; via.forEach(([p, q]) => { const A = a(p), Bq = a(q); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bq[0], Bq[1]); ctx.stroke(); });
  cam(poly); ctx.fillStyle = '#4f7a3a'; ctx.fill(); ctx.strokeStyle = '#e0533a'; ctx.lineWidth = 2; ctx.stroke();
  if (puntos.length > 1) { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(244,236,216,.45)'; ctx.lineWidth = 1; ctx.beginPath(); puntos.forEach((p, i) => { const q = a([p.x, p.y]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.setLineDash([]); }
  ctx.font = '600 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  puntos.forEach((p, i) => { const q = a([p.x, p.y]); const r = i === actual ? 10 : 8; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.fillStyle = p.hecho ? '#7f8f84' : p.estrato === 'Parte baja' ? '#5aa9c9' : '#d9a74a'; ctx.fill(); ctx.lineWidth = i === actual ? 3 : 1.5; ctx.strokeStyle = '#141c17'; ctx.stroke(); ctx.fillStyle = '#141c17'; ctx.fillText(String(p.n || i + 1), q[0], q[1] + 0.5); });
  const bl = 20, mx = Math.pow(10, Math.floor(Math.log10(60 / s))); const metros = [1, 2, 5, 10].map(k => k * mx).find(v => v * s >= 50) || 10 * mx; ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, H - 12); ctx.lineTo(12 + metros * s, H - 12); ctx.stroke(); ctx.fillStyle = '#f4ecd8'; ctx.textAlign = 'left'; ctx.fillText(num(metros) + ' m', 14 + metros * s, H - 12);
  ctx.textAlign = 'center'; ctx.fillText('N', W - 14, bl - 6); ctx.beginPath(); ctx.moveTo(W - 14, bl - 1); ctx.lineTo(W - 10, bl + 8); ctx.lineTo(W - 18, bl + 8); ctx.closePath(); ctx.fillStyle = '#d9a74a'; ctx.fill();
}
function guardarSorteo123() {
  const D = S123.draft; if (!D || !D.R || D.R.error || !D.R.puntos.length) { toast('No hay puntos para guardar.', 'err'); return; } const l = lotes.find(x => x.id === D.loteId); const f = fincas.find(x => x.id === l.fincaId);
  if (f) f.via123 = D.via;
  const plan = { id: uid('pm'), loteId: l.id, tipo: D.tipo, tipoApp: TIPOS123[D.tipo].app, fecha: D.fecha || hoyLocal(), responsable: D.resp, creado: hoyLocal(), terreno123: 1, semilla: D.semilla,
    opciones: { patron: D.patron, n: D.n, estratos: D.estratos, dLind: D.dLind, via: D.via, dVia: D.dVia, sep: D.sep }, puntos: D.R.puntos.map(p => Object.assign({}, p)), codigos: D.R.codigos.slice() };
  if (plan.tipoApp) plan.tipo = plan.tipoApp;   // los muestreos de plantas usan el registro de resultados que ya existe
  plan.nombre123 = D.tipo; planesMuestreo = planesMuestreo.concat(plan).slice(-60);
  registrarCambio('lote', l.id, l.nombre, 'Sorteo de muestreo', D.tipo + ' · ' + plan.puntos.length + ' puntos · semilla ' + D.semilla);
  S123.draft = null; closeModal(); guardarEstado(); mapaSt.loteId = l.id; mapaSt.planId = plan.codigos.length ? plan.id : null;
  toast(plan.puntos.length + ' puntos guardados para ' + D.tipo.toLowerCase(), 'ok', { label: 'Recorrer', fn: () => recorrer123(plan.id) });
  try { if (document.getElementById('fl-root')) renderFichaLote(); } catch (e) {}
}
function planTer123(id) { return planesMuestreo.find(p => p.id === id && p.terreno123); }
function verPlan123(id) {
  const p = planTer123(id); if (!p) return; const l = lotes.find(x => x.id === p.loteId); const o = p.opciones || {}; const nom = p.nombre123 || p.tipo;
  openModal(`<div class="t123-sr"><h3>${esc(nom)} · ${esc(l ? l.nombre : '')}</h3><p class="hint">Sorteado el ${fechaCorta(p.creado || p.fecha)} · ${o.patron === 'zigzag' ? 'zigzag' : 'aleatorio'} · ${p.puntos.length} puntos${o.estratos ? ' en parte alta y baja' : ''} · ${num(o.dLind)} m del lindero${o.via ? ' y ' + num(o.dVia) + ' m de la vía' : ''} · semilla ${p.semilla}</p>
    <div class="t123-lz"><canvas id="s123-cv"></canvas></div>
    <div class="t123-tab"><table><thead><tr><th>#</th><th>Parte</th><th>Planta</th><th>Coordenadas</th><th class="n">Altitud</th><th>Resultado</th></tr></thead><tbody>${p.puntos.map(q => `<tr><td>${q.n}</td><td>${esc((q.estrato || '').replace('Parte ', ''))}</td><td class="mono">${esc(q.cod ? q.cod.split('-').slice(-2).join(' ') : '—')}</td><td class="mono">${q.lat != null ? q.lat.toFixed(6) + ', ' + q.lon.toFixed(6) : num(q.x) + ', ' + num(q.y) + ' m'}</td><td class="n">${q.z != null ? num(Math.round(q.z)) + ' m' : '—'}</td><td>${q.hecho ? esc(q.res || 'hecho') : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button><button class="btn ghost" onclick="repetir123('${p.id}')">Sortear de nuevo</button>${p.codigos && p.codigos.length ? `<button class="btn ghost" onclick="closeModal();abrirLoteEnMapa('${p.loteId}');mapaSt.planId='${p.id}';ir('mapa')">Ver en el mapa</button>` : ''}${p.tipoApp ? `<button class="btn ghost" onclick="closeModal();abrirResultadosPlan('${p.id}')">Registrar resultados</button>` : ''}<button class="btn primary" onclick="recorrer123('${p.id}')">Recorrer en el celular</button></div></div>`, true);
  setTimeout(() => dibujarPlan123(document.getElementById('s123-cv'), l, p.puntos), 20);
}
function repetir123(id) { const p = planTer123(id); if (!p) return; abrirSorteo123(p.loteId, p.nombre123 || 'Suelo'); Object.assign(S123.draft, p.opciones || {}, { semilla: (Math.random() * 1e9) >>> 0 }); pintarS123(); }

/* ---------- Recorrido en el celular: distancia y rumbo al siguiente punto ---------- */
function rumboLL123(a, b) { const R = Math.PI / 180; const f1 = a[0] * R, f2 = b[0] * R, dl = (b[1] - a[1]) * R; const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl); return ((Math.atan2(y, x) / R) + 360) % 360; }
function distLL123(a, b) { const R = Math.PI / 180, r = 6371000; const dф = (b[0] - a[0]) * R, dl = (b[1] - a[1]) * R; const h = Math.sin(dф / 2) ** 2 + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.sin(dl / 2) ** 2; return 2 * r * Math.asin(Math.sqrt(h)); }
function recorrer123(id) {
  const p = planTer123(id); if (!p) return; pararGPS123(); const i0 = Math.max(0, p.puntos.findIndex(q => !q.hecho)); S123.nav = { id, i: i0 === -1 ? 0 : i0, pos: null, prec: null };
  openModal(`<div class="t123-nv"><h3>Recorrer · ${esc(p.nombre123 || p.tipo)}</h3><div class="t123-lz"><canvas id="s123-cv"></canvas></div><div id="n123"></div>
    <div class="modal-actions"><button class="btn ghost" onclick="pararGPS123();closeModal()">Cerrar</button></div></div>`, true);
  if (navigator.geolocation && navigator.geolocation.watchPosition) { try { S123.watch = navigator.geolocation.watchPosition(g => { if (!document.getElementById('n123')) { pararGPS123(); return; } S123.nav.pos = [g.coords.latitude, g.coords.longitude]; S123.nav.prec = g.coords.accuracy; pintarNav123(); }, () => { S123.nav.err = true; pintarNav123(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }); } catch (e) { S123.nav.err = true; } } else S123.nav.err = true;
  setTimeout(pintarNav123, 20);
}
function pararGPS123() { if (S123.watch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(S123.watch); } catch (e) {} } S123.watch = null; }
function pintarNav123() {
  const N = S123.nav; const host = document.getElementById('n123'); if (!N || !host) return; const p = planTer123(N.id); if (!p) return; const l = lotes.find(x => x.id === p.loteId); const q = p.puntos[N.i]; const hechos = p.puntos.filter(x => x.hecho).length;
  let guia = '<p class="hint">Activando el GPS del celular…</p>';
  if (q && q.lat != null && N.pos) { const d = distLL123(N.pos, [q.lat, q.lon]), r = rumboLL123(N.pos, [q.lat, q.lon]); guia = `<div class="t123-gu"><i style="transform:rotate(${Math.round(r)}deg)" aria-hidden="true">↑</i><div><b>${num(Math.round(d))} m</b><span>rumbo ${num(Math.round(r))}° · hacia el ${rumbo123(r)}</span><small>${N.prec ? 'precisión del GPS ±' + num(Math.round(N.prec)) + ' m' : ''}${d <= Math.max(4, (N.prec || 0)) ? ' · ya está en el punto' : ''}</small></div></div>`; }
  else if (N.err || (q && q.lat == null)) guia = `<p class="hint">${q && q.lat == null ? 'La finca no tiene coordenadas de referencia: guíese por el croquis.' : 'El celular no dio la ubicación: permita el GPS o guíese por el croquis y las coordenadas.'}</p>`;
  host.innerHTML = q ? `<div class="t123-nh"><span>Punto ${q.n} de ${p.puntos.length} · ${esc(q.estrato || '')}${q.cod ? ' · planta ' + esc(q.cod.split('-').slice(-2).join(' ')) : ''}</span><span>${hechos} hechos</span></div>${guia}
    <p class="mono t123-c">${q.lat != null ? q.lat.toFixed(6) + ', ' + q.lon.toFixed(6) : ''}${q.z != null ? ' · ' + num(Math.round(q.z)) + ' m' : ''}</p>
    <label class="f">Resultado o nota de este punto<input id="n123-r" value="${esc(q.res || '')}" placeholder="${p.nombre123 === 'Suelo' ? 'Ej. submuestra tomada, suelo húmedo' : 'Ej. 40 frutos, 2 brocados'}"></label>
    <div class="t123-na"><button class="btn ghost" ${N.i ? '' : 'disabled'} onclick="pasoNav123(-1)">Anterior</button><button class="btn primary" onclick="anotarNav123()">Listo, siguiente</button><button class="btn ghost" ${N.i < p.puntos.length - 1 ? '' : 'disabled'} onclick="pasoNav123(1)">Saltar</button></div>` : '<p>Recorrido terminado.</p>';
  dibujarPlan123(document.getElementById('s123-cv'), l, p.puntos, null, N.i);
}
function pasoNav123(d) { const N = S123.nav; const p = N && planTer123(N.id); if (!p) return; N.i = Math.max(0, Math.min(p.puntos.length - 1, N.i + d)); pintarNav123(); }
function anotarNav123() { const N = S123.nav; const p = N && planTer123(N.id); if (!p) return; const q = p.puntos[N.i]; q.res = (document.getElementById('n123-r') || {}).value || ''; q.hecho = true; q.fechaHecho = hoyLocal(); guardarEstado();
  const sig = p.puntos.findIndex((x, k) => k > N.i && !x.hecho); if (sig >= 0) N.i = sig; else { const k = p.puntos.findIndex(x => !x.hecho); if (k >= 0) N.i = k; else { toast('Recorrido completo: ' + p.puntos.length + ' puntos', 'ok'); } } pintarNav123(); }
(function () { const _r = typeof abrirResultadosPlan === 'function' ? abrirResultadosPlan : null; if (_r) abrirResultadosPlan = function (id) { const p = planTer123(id); if (p && !p.tipoApp) return recorrer123(id); return _r.apply(this, arguments); }; })();

/* ---------- Ficha del lote, Finca, Suelo y clima ---------- */
(function () { const _f = flResumen; flResumen = function (l) { const r = _f.apply(this, arguments); try { const c = document.getElementById('fl-cuerpo'); if (c && !c.querySelector('.t123')) c.insertAdjacentHTML('afterbegin', tarjetaTerreno123(l)); } catch (e) { dlog('✗ terreno del lote: ' + e.message, 'err'); } return r; }; })();
if (typeof laminaHTML121 === 'function') (function () { const _l = laminaHTML121; laminaHTML121 = function () { let h = _l.apply(this, arguments); try { const f = fincaLamina121(); const t = f && terrenoFinca123(f); if (t && h) h = h.replace('<footer class="f121-pie">', `<p class="f121-ter">Pendiente ${num(Math.round(t.pend))} % (${num(redondear(t.grados, 1))}°) · cae hacia el ${esc(t.rumbo)} · ${num(Math.round(t.zmin))} a ${num(Math.round(t.zmax))} msnm</p><footer class="f121-pie">`); } catch (e) {} return h; }; })();
(function () { const _s = renderSuelo; renderSuelo = function () { const r = _s.apply(this, arguments); try { const h = document.getElementById('sc-cuerpo'); const ls = lotesDeFinca(scSt.fincaId).filter(l => activo(l) && polyLoteReal123(l)); if (h && ls.length) h.insertAdjacentHTML('afterbegin', `<div class="fl-sug t123-b"><b>Puntos de muestreo de suelo</b><span>La app sortea los puntos en zigzag dentro del lindero real, separando la parte alta y la baja, y los guarda con su ubicación para cada análisis.</span><div class="mp-btns" style="margin-top:8px">${ls.map(l => `<button class="btn ghost small" onclick="abrirSorteo123('${l.id}','Suelo')">${esc(l.nombre)}</button>`).join('')}</div></div>`); } catch (e) {} return r; }; })();
(function () { const _c = renderClima; renderClima = function () { const r = _c.apply(this, arguments); try { const h = document.getElementById('sc-cuerpo'); const f = fincas.find(x => x.id === scSt.fincaId); if (h && f) { const t = terrenoFinca123(f); const z = t ? t.zmed : n0(f.altitud); if (z) { const c = polyFinca123(f) ? centroidePol(polyFinca123(f)) : [0, 0]; const ll = llDe123(f, c[0], c[1]) || (f.geoRef ? [f.geoRef.lat, f.geoRef.lon] : null);
  h.insertAdjacentHTML('afterbegin', `<div class="card t123"><div class="title">Clima esperado por la altitud <span class="sub">${esc(f.nombre)}</span></div><div class="t123-g"><div><span>Altitud media</span><b>${num(Math.round(z))} m</b><small>${t ? esc(t.fuente) : 'dato de la finca'}</small></div><div><span>Temperatura media</span><b>${num(redondear(tempAlt123(z), 1))} °C</b><small>estimada: baja ${num(TER123.gradiente)} °C cada 100 m</small></div><div><span>De flor a cosecha</span><b>${diasFlor123(z) ? num(diasFlor123(z)) + ' días' : '—'}</b><small>unos 10 días más cada 100 m sobre 1.400 m</small></div></div>
    <div class="t123-ll"><span>Coordenadas de la finca</span><b class="mono">${fmtLL123(ll)}</b>${ll ? `<button class="btn ghost small" onclick="copiar123('${fmtLL123(ll)}')">Copiar</button>` : ''}<small>Listas para traer lluvia y temperatura gratis (IDEAM, NASA POWER u Open-Meteo) y compararlas con su pluviómetro.</small></div></div>`); } } } catch (e) {} return r; }; })();

/* ---------- Análisis de suelo con su ubicación ---------- */
(function () { const _a = abrirAnalisisSuelo; abrirAnalisisSuelo = function (loteId, id) { const r = _a.apply(this, arguments); try { const sel = document.getElementById('as-lote'); const a = id ? suelos.find(x => x.id === id) : null; const m = a && a.muestreo123 || {};
  const pinta = () => { const lid = sel ? sel.value : loteId; const ps = planesMuestreo.filter(p => p.loteId === lid && p.terreno123 && (p.nombre123 || p.tipo) === 'Suelo'); const box = document.getElementById('as-123'); if (!box) return; box.innerHTML = ps.length ? `<label class="f">Puntos de muestreo<select id="as-123p"><option value="">Sin vincular</option>${ps.map(p => `<option value="${p.id}" ${m.planId === p.id ? 'selected' : ''}>${fechaCorta(p.fecha)} ${p.fecha.slice(0, 4)} · ${p.puntos.length} puntos</option>`).join('')}</select></label><label class="f">Parte del lote<select id="as-123e"><option value="">Todo el lote</option><option ${m.estrato === 'Parte alta' ? 'selected' : ''}>Parte alta</option><option ${m.estrato === 'Parte baja' ? 'selected' : ''}>Parte baja</option></select></label>` : '<p class="hint" style="margin:0">Sortee los puntos de muestreo de suelo de este lote para guardar el análisis con su ubicación.</p>'; };
  const anc = document.getElementById('as-fecha'); const lab = anc && anc.closest('.fgrid'); if (lab && !document.getElementById('as-123')) { lab.insertAdjacentHTML('afterend', '<div class="fgrid c2" id="as-123" style="margin-top:10px"></div>'); pinta(); if (sel) sel.addEventListener('change', pinta); } } catch (e) {} return r; }; })();
(function () { const _g = guardarAnalisisSuelo; guardarAnalisisSuelo = function (id) { const ps = document.getElementById('as-123p'), es = document.getElementById('as-123e'); const pid = ps ? ps.value : '', est = es ? es.value : ''; const n0s = suelos.length; const r = _g.apply(this, arguments);
  try { const a = id ? suelos.find(x => x.id === id) : (suelos.length > n0s ? suelos[suelos.length - 1] : null); if (a) { if (!pid) delete a.muestreo123; else { const p = planTer123(pid); const qs = p ? p.puntos.filter(q => !est || q.estrato === est) : []; const ll = qs.filter(q => q.lat != null);
    a.muestreo123 = { planId: pid, estrato: est || null, puntos: qs.length, lat: ll.length ? redondear(ll.reduce((s, q) => s + q.lat, 0) / ll.length, 7) : null, lon: ll.length ? redondear(ll.reduce((s, q) => s + q.lon, 0) / ll.length, 7) : null }; } guardarEstado(); } } catch (e) {} return r; }; })();

/* ---------- Fertilización: área real y fraccionamiento según la pendiente ---------- */
(function () { const _f = agFert84; agFert84 = function () { const r = _f.apply(this, arguments); try { const host = document.getElementById('ag-cuerpo'); const l = lotes.find(x => x.id === agSt.lote84); const t = l && terrenoLote123(l); if (host && t && !host.querySelector('.t123-fz')) {
  const haR = t.area / 10000, haReg = n0(l.hectareas); const dif = haReg ? (haR - haReg) / haReg * 100 : null; let P = null; try { P = planLote84(l, agSt.anio); } catch (e) {} const nAp = P ? P.etapas.filter(e => (e.prods || []).length).length : null; const fuerte = t.pend >= TER123.pendFuerte;
  const msgs = []; if (dif != null && Math.abs(dif) > 5) msgs.push(`La forma del lote mide ${num(redondear(haR, 3))} ha y el lote tiene registradas ${num(haReg)} ha (${dif > 0 ? '+' : ''}${num(redondear(dif, 1))} %). La dosis por lote sale del área de la forma.`);
  if (fuerte) msgs.push(`Con ${num(Math.round(t.pend))} % de pendiente (${num(redondear(t.grados, 1))}°): reparta el abono en al menos 3 aplicaciones${nAp != null ? ' (el plan tiene ' + nAp + ')' : ''}, aplíquelo en media luna en la parte alta de la planta y no antes de un aguacero, para que la lluvia no lo arrastre ladera abajo.`);
  else msgs.push(`Pendiente de ${num(Math.round(t.pend))} %: el fraccionamiento normal del plan es suficiente.`);
  host.insertAdjacentHTML('afterbegin', `<div class="fl-sug ${fuerte && nAp != null && nAp < 3 ? 'alerta' : ''} t123-fz"><b>Terreno de ${esc(l.nombre)}</b><span>${msgs.map(esc).join(' ')}</span></div>`); } } catch (e) {} return r; }; })();

/* ---------- Labores: conservación de suelo por pendiente ---------- */
(function () { const _r = renderLabores70; renderLabores70 = function () { const r = _r.apply(this, arguments); try { const box = document.getElementById('lb70'); if (box && !box.querySelector('.t123-cs')) { const ls = lotesActivos().map(l => ({ l, t: terrenoLote123(l) })).filter(x => x.t && x.t.pend >= TER123.pendFuerte);
  if (ls.length) box.insertAdjacentHTML('afterbegin', `<div class="fl-sug alerta t123-cs"><b>Conservación de suelo en ladera</b><span>${ls.map(x => esc(x.l.nombre) + ' ' + num(Math.round(x.t.pend)) + ' %').join(' · ')}. ${esc(consejoPend123(Math.max(...ls.map(x => x.t.pend))))} Programe la revisión de barreras y desagües antes de cada temporada de lluvias.</span></div>`); } } catch (e) {} return r; }; })();

/* ---------- Diseño del cultivo y escenarios ---------- */
function geoDiseno123(l) { let g = null; try { g = geomLote(l); } catch (e) {} if (!g || !g.surcos) return null; const largo = g.surcos.reduce((a, s) => a + n0(s.largo), 0); return { g, largo, surcos: g.surcos.length }; }
(function () { const _d = abrirDisenoLote; abrirDisenoLote = function () { const r = _d.apply(this, arguments); try { const l = loteMapa(); const t = l && terrenoLote123(l); const box = document.getElementById('modal-box'); const h3 = box && box.querySelector('h3'); if (t && h3 && !box.querySelector('.t123-dz')) { const G = geoDiseno123(l); const curvas = t.pend >= 20;
  h3.insertAdjacentHTML('afterend', `<div class="fl-sug ${curvas && l.diseno && l.diseno.trazado && l.diseno.trazado !== 'contorno' ? 'alerta' : ''} t123-dz"><b>Terreno real del lote</b><span>${num(redondear(t.area / 10000, 4))} ha de forma · pendiente ${pend123(t)} · cae hacia el ${esc(t.rumbo)} (${num(Math.round(t.az))}°) · ${num(Math.round(t.zmed))} m.${curvas ? ' Con más de 20 % de pendiente trace los surcos en curvas de nivel, atravesados a la caída.' : ''}${G ? ' Con el diseño actual: ' + num(G.surcos) + ' surcos, ' + num(Math.round(G.largo)) + ' m de surco y ' + num(G.g.total) + ' plantas sobre la forma real.' : ''} Factor de sitio sugerido por altitud: ${num(factorSitio123(t.zmed))}.</span>${curvas ? `<button class="btn ghost small" style="margin-top:8px" onclick="usarTerreno123()">Usar la pendiente y la caída del terreno</button>` : ''}</div>`); } } catch (e) {} return r; }; })();
function usarTerreno123() { const l = loteMapa(); const t = l && terrenoLote123(l); if (!t) return; const set = (sel, v) => { const e = document.querySelector(sel); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } };
  set('#dl-pend', Math.round(t.pend)); set('#dl-ori', Math.round(t.az)); set('#dl-traz', 'contorno'); toast('Pendiente ' + Math.round(t.pend) + ' %, caída ' + Math.round(t.az) + '° y trazado en contorno', 'ok'); }
(function () { const _d = abrirDiseno; abrirDiseno = function () { const r = _d.apply(this, arguments); try { const inp = document.getElementById('dd-fs'); const f = fincasActivas()[0]; const t = f && terrenoFinca123(f); const z = t ? t.zmed : f && n0(f.altitud); if (inp && z && !document.getElementById('dd-fs123')) { const fs = factorSitio123(z);
  inp.closest('label').insertAdjacentHTML('beforeend', `<small id="dd-fs123" class="t123-fs">A ${num(Math.round(z))} m en ${esc(f.nombre)}: sugerido ${num(fs)} <button type="button" class="btn ghost small" onclick="const i=document.getElementById('dd-fs');i.value='${fs}';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))">Usar</button></small>`); } } catch (e) {} return r; }; })();

/* ---------- Predial: linderos por vértices ---------- */
function linderos123(f) {
  const B = polyFinca123(f); if (!B) return null; let a = 0; for (let i = 0; i < B.length; i++) { const p = B[i], q = B[(i + 1) % B.length]; a += p[0] * q[1] - q[0] * p[1]; } const ccw = a > 0;
  const lados = { N: 'Norte', E: 'Oriente', S: 'Sur', W: 'Occidente' }; const segs = B.map((p, i) => { const q = B[(i + 1) % B.length]; const dx = q[0] - p[0], dy = q[1] - p[1]; const nx = ccw ? dy : -dy, ny = ccw ? -dx : dx; const az = ((Math.atan2(nx, ny) * 180 / Math.PI) + 360) % 360;
    const k = ['N', 'E', 'S', 'W'][Math.round(az / 90) % 4]; return { i, j: (i + 1) % B.length, L: Math.hypot(dx, dy), rumbo: ((Math.atan2(dx, dy) * 180 / Math.PI) + 360) % 360, lado: k }; });
  // agrupar tramos seguidos del mismo costado
  const grupos = []; segs.forEach(s => { const g = grupos[grupos.length - 1]; if (g && g.lado === s.lado) { g.segs.push(s); g.L += s.L; } else grupos.push({ lado: s.lado, segs: [s], L: s.L }); });
  if (grupos.length > 1 && grupos[0].lado === grupos[grupos.length - 1].lado) { const u = grupos.pop(); grupos[0].segs = u.segs.concat(grupos[0].segs); grupos[0].L += u.L; }
  // un quiebre corto no es un costado: se une al vecino más largo hasta que cada costado pese al menos el 12 % del perímetro
  const per = segs.reduce((t, x) => t + x.L, 0); let guard = 0;
  while (grupos.length > 4 && guard++ < 50) { let k = 0; grupos.forEach((g, i) => { if (g.L < grupos[k].L) k = i; }); if (grupos[k].L >= per * 0.12) break; const n = grupos.length, ia = (k - 1 + n) % n, ib = (k + 1) % n; const j = grupos[ia].L >= grupos[ib].L ? ia : ib;
    if (j === ia) { grupos[ia].segs = grupos[ia].segs.concat(grupos[k].segs); grupos[ia].L += grupos[k].L; } else { grupos[ib].segs = grupos[k].segs.concat(grupos[ib].segs); grupos[ib].L += grupos[k].L; } grupos.splice(k, 1);
    for (let i = 0; i < grupos.length && grupos.length > 1; i++) { const nx = (i + 1) % grupos.length; if (grupos[i].lado === grupos[nx].lado && i !== nx) { if (nx === 0) { grupos[0].segs = grupos[i].segs.concat(grupos[0].segs); } else grupos[i].segs = grupos[i].segs.concat(grupos[nx].segs); grupos[nx === 0 ? 0 : i].L += grupos[nx === 0 ? i : nx].L; grupos.splice(nx === 0 ? i : nx, 1); i--; } } }
  // cada costado se nombra por hacia dónde mira la cuerda que lo une
  grupos.forEach(g => { const p = B[g.segs[0].i], q = B[g.segs[g.segs.length - 1].j]; const dx = q[0] - p[0], dy = q[1] - p[1]; const nx = ccw ? dy : -dy, ny = ccw ? -dx : dx; const az = ((Math.atan2(nx, ny) * 180 / Math.PI) + 360) % 360; g.lado = ['N', 'E', 'S', 'W'][Math.round(az / 90) % 4]; });
  return { n: B.length, perim: segs.reduce((s, x) => s + x.L, 0), grupos: grupos.map(g => ({ lado: lados[g.lado], desde: g.segs[0].i + 1, hasta: g.segs[g.segs.length - 1].j + 1, L: g.L, tramos: g.segs.length })), segs };
}
(function () { const _p = lgPredios; lgPredios = function (host) { const r = _p.apply(this, arguments); try { const cards = host.querySelectorAll(':scope > .card'); LEG.predios.forEach((p, k) => { const f = fincas.find(x => x.id === p.fincaId); const L = f && linderos123(f); const c = cards[k]; if (!L || !c || c.querySelector('.t123-li')) return;
  c.insertAdjacentHTML('beforeend', `<div class="t123-li"><div class="sec-label">Linderos por vértices · ${esc(f.nombre)}</div><p class="hint" style="margin:0 0 8px">Medidos sobre la forma de la finca: ${L.n} vértices numerados desde el primero del límite, ${num(redondear(L.perim, 1))} m de perímetro. Compárelos con las medidas de la escritura.</p>
    <table><thead><tr><th>Costado</th><th>Vértices</th><th class="n">Por coordenadas</th><th class="n">Tramos</th></tr></thead><tbody>${L.grupos.map(g => `<tr><td>${g.lado}</td><td>${g.desde} a ${g.hasta}</td><td class="n mono">${num(redondear(g.L, 2))} m</td><td class="n">${g.tramos}</td></tr>`).join('')}</tbody></table></div>`); }); } catch (e) {} return r; }; })();

/* ---------- La hoja de campo en PDF también sirve para el muestreo de suelo ---------- */
if (typeof exportarHojaMuestreoPDF === 'function') (function () { const _x = exportarHojaMuestreoPDF; exportarHojaMuestreoPDF = function (id) { const p = planTer123(id); if (p && !TIPOS_MUESTREO[p.tipo]) { TIPOS_MUESTREO[p.tipo] = { campos: ['Submuestra'], unidad: '', calc: a => n0(a), umbral: null, desc: TIPOS123[p.nombre123 || 'Suelo'].desc }; try { return _x.apply(this, arguments); } finally { delete TIPOS_MUESTREO[p.tipo]; } } return _x.apply(this, arguments); }; })();
