/* ================= v156 · Mapa 3D en cuatro escalas: Colombia, Santander, el entorno y la finca =================
   Pedido de Omar: un mapa 3D sintético e hiperrealista, al nivel del mapa de Colombia de Neblina, donde pueda elegir
   el mapa de Colombia, el de Santander, el del entorno de la finca y la finca con su diseño.
   Colombia usa el relieve de Neblina (neblina3d/height.png y albedo.jpg). Santander y el entorno usan el relieve real
   SRTM de la NASA (Terrain Tiles, AWS Open Data, gratis y sin clave); si no cargan, el relieve se arma con el modelo
   nacional ampliado y detalle fractal. La textura se pinta en el teléfono con el relieve: bosque en las pendientes y
   cañadas, potreros, cafetales y caña en parcelas, páramo, cañones secos y la red de ríos por acumulación de flujo.
   La finca usa el mismo armado de la vista 3D de la finca (nb113ArmarFinca) con el relieve real.
   El contorno de Santander es una simplificación hecha a mano (aproximada) y se dice así en la pantalla.
   Sin WebGL, o si el motor no carga, se abre la maqueta de la finca de siempre. */
const MP156 = { nivel: null, gl: null, gen: 0, mod: null, cargando: null, cache: {}, abierto: false, ocupado: false, pend: null, hora: 8.3, fuente: {} };
const NIV156 = [
  { k: 'colombia', t: 'Colombia', s: 'El país' },
  { k: 'region', t: 'Santander', s: 'El departamento' },
  { k: 'entorno', t: 'Entorno', s: '13 km alrededor' },
  { k: 'finca', t: 'La finca', s: 'Lotes y diseño' }];
// contorno aproximado de Santander (simplificado a mano: el río Magdalena al occidente, Boyacá al sur, Norte de Santander al oriente)
const SANT156 = [[-73.97, 7.62], [-73.92, 7.9], [-73.7, 8.08], [-73.52, 8.12], [-73.38, 7.98], [-73.24, 7.8], [-73.1, 7.62], [-72.96, 7.52], [-72.82, 7.42], [-72.7, 7.3], [-72.6, 7.12],
  [-72.48, 6.95], [-72.44, 6.8], [-72.52, 6.62], [-72.58, 6.45], [-72.7, 6.3], [-72.88, 6.18], [-73.02, 6.05], [-73.18, 5.96], [-73.34, 5.86], [-73.48, 5.74], [-73.62, 5.7], [-73.78, 5.8],
  [-73.96, 5.98], [-74.15, 6.08], [-74.36, 6.18], [-74.53, 6.28], [-74.44, 6.47], [-74.25, 6.58], [-74.07, 6.68], [-73.93, 6.88], [-73.88, 7.08], [-73.9, 7.32], [-73.95, 7.48]];
// cabeceras municipales (coordenadas aproximadas de la plaza principal)
const PUEBLOS156 = [['Bucaramanga', 7.1193, -73.1227, 3], ['Barrancabermeja', 7.0653, -73.8547, 2], ['San Gil', 6.5555, -73.134, 2], ['Socorro', 6.4683, -73.26, 1], ['Barbosa', 5.9319, -73.615, 1],
  ['Vélez', 6.0128, -73.6733, 1], ['Málaga', 6.6986, -72.7322, 1], ['Barichara', 6.6347, -73.2236, 1], ['Cimitarra', 6.3133, -73.95, 1], ['Zapatoca', 6.8153, -73.2683, 0], ['Mogotes', 6.4756, -72.9708, 0],
  ['Charalá', 6.2869, -73.1478, 0], ['Ocamonte', 6.3397, -73.1222, 0], ['Coromoro', 6.2947, -73.0408, 0], ['Encino', 6.1372, -73.0981, 0], ['Páramo', 6.4161, -73.1717, 0], ['Oiba', 6.2647, -73.2986, 0],
  ['Pinchote', 6.5317, -73.1725, 0], ['Curití', 6.6053, -73.0683, 0], ['Piedecuesta', 6.9878, -73.0497, 0], ['Sabana de Torres', 7.3917, -73.4997, 0], ['Puerto Wilches', 7.3478, -73.8983, 0]];
const sin156 = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// solo pregunta si el navegador dibuja WebGL; un fallo de la maqueta 3D vieja (NB113.falla) ya no apaga este mapa
function mp156Puede() { try { if (!/^https?:$/.test(location.protocol)) return false; if (MP156._gl == null) { const c = document.createElement('canvas'); MP156._gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } return MP156._gl; } catch (e) { return false; } }
function mp156Modulo() {
  if (MP156.mod) return Promise.resolve(MP156.mod);
  // si la descarga falla (red lenta, caché a medias) se intenta otra vez con una dirección nueva antes de rendirse
  const url = new URL('neblina3d/motor156.js', document.baseURI).href;
  if (!MP156.cargando) MP156.cargando = import(url).catch(() => new Promise(r => setTimeout(r, 900)).then(() => import(url + '?r=' + Date.now()))).then(m => (MP156.mod = m)).catch(e => { MP156.cargando = null; throw e; });
  return MP156.cargando;
}
function mp156Finca() { try { return typeof finca145 === 'function' ? finca145() : (fincas || [])[0]; } catch (e) { return (fincas || [])[0] || null; } }
function mp156LL(f) { try { return nb113LLFinca(f); } catch (e) { return null; } }
function mp156EsSantander(f) { const d = sin156(f && f.departamento); return d === 'santander' || (!d && (() => { const ll = mp156LL(f); return ll && ll.lat > 5.6 && ll.lat < 8.2 && ll.lon > -74.6 && ll.lon < -72.4; })()); }
function mp156Fmt(n) { try { return num(Math.round(n)); } catch (e) { return String(Math.round(n)); } }
const mp156Movil = () => matchMedia('(max-width: 760px)').matches;

/* ---------- pantalla ---------- */
function mp156Html() {
  const sel = NIV156.map((n, i) => `<button type="button" role="tab" data-k="${n.k}" aria-selected="false"><i class="tnum">0${i + 1}</i><b></b><small></small></button>`).join('');
  return `<div class="m156-gl" id="m156-gl"></div>
  <div class="m156-veil oscuro" id="m156-veil"><div class="m156-ld"><span class="m156-ld-e" id="m156-ld-e">Mapa 3D</span><b id="m156-ld-t">Levantando la cordillera</b><small id="m156-ld-s">Relieve, neblina y nubes</small><div class="m156-bar"><i id="m156-bar"></i></div></div></div>
  <header class="m156-top"><div class="m156-id"><span class="m156-eye"><i></i>Mapa 3D <em id="m156-eye2"></em></span><h2 id="m156-tit">Colombia</h2><p id="m156-sub"></p></div>
    <button type="button" class="m156-x" id="m156-x" aria-label="Cerrar el mapa 3D"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>
  <div class="m156-rail" role="group" aria-label="Cámara">
    <button type="button" id="m156-in" aria-label="Acercar"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>
    <button type="button" id="m156-out" aria-label="Alejar"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>
    <button type="button" id="m156-tilt" aria-label="Ver desde arriba o inclinado"><svg viewBox="0 0 24 24"><path d="M4 16l8-4 8 4-8 4z"/><path d="M12 12V4"/></svg></button>
    <button type="button" id="m156-n" aria-label="Orientar al norte"><svg viewBox="0 0 24 24" id="m156-comp"><path d="M12 3l3.6 9h-7.2z" fill="#E9C77E" stroke="none"/><path d="M12 21l-3.6-9h7.2z" fill="rgba(238,240,232,.35)" stroke="none"/></svg></button>
    <button type="button" id="m156-pin" aria-label="Ir a la finca"><svg viewBox="0 0 24 24"><circle cx="12" cy="11" r="3"/><path d="M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10z"/></svg></button>
  </div>
  <div class="m156-card" id="m156-card" hidden></div>
  <footer class="m156-bot">
    <p class="m156-hint" id="m156-hint"></p>
    <nav class="m156-sel" id="m156-sel" role="tablist" aria-label="Escala del mapa">${sel}<span class="m156-glide" id="m156-glide" aria-hidden="true"></span></nav>
    <p class="m156-src" id="m156-src"></p>
  </footer>
  <div class="m156-cur tnum" id="m156-cur"></div>`;
}
function mp156Abrir(nivel) {
  if (!mp156Puede()) { try { toast('Este navegador no dibuja 3D: se abre la maqueta de la finca.', 'info'); } catch (e) {} try { mapaSt.modo = 'finca'; NB113.falla = true; ir('mapa'); } catch (e) {} return; }
  let o = document.getElementById('mp156');
  if (!o) { o = document.createElement('section'); o.id = 'mp156'; o.className = 'mp156'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Mapa 3D'); o.innerHTML = mp156Html(); document.body.appendChild(o); mp156Enlazar(o); }
  o.hidden = false; requestAnimationFrame(() => o.classList.add('open')); document.documentElement.classList.add('mp156-on'); MP156.abierto = true;
  const f = mp156Finca(); MP156.f = f;
  const reg = NIV156[1]; reg.t = mp156EsSantander(f) ? 'Santander' : (f && f.departamento) || 'La región';
  o.querySelectorAll('#m156-sel button').forEach(b => { const n = NIV156.find(x => x.k === b.dataset.k); b.querySelector('b').textContent = n.t; b.querySelector('small').textContent = mp156Escala(n.k, f); });
  MP156.nivel = null; mp156Ir(nivel || MP156.ultimo || 'colombia', true);
}
function mp156Escala(k, f) {
  if (k === 'colombia') return '1,14 M km²'; if (k === 'region') return mp156EsSantander(f) ? '30.500 km²' : '300 km';
  if (k === 'entorno') return '13 × 13 km';
  try { const ls = lotesDeFinca(f.id); const ha = ls.reduce((s, l) => s + (typeof haLote145 === 'function' ? haLote145(f, l) : n0(l.hectareas)), 0) || n0(f.areaTotal); return ha ? num(redondear(ha, 2)) + ' ha' : 'Lotes'; } catch (e) { return 'Lotes'; }
}
function mp156Cerrar() {
  const o = document.getElementById('mp156'); MP156.abierto = false; MP156.gen++; MP156.ocupado = false; MP156.pend = null;
  if (MP156.gl) { try { MP156.gl.dispose(); } catch (e) {} MP156.gl = null; } MP156.nivel = null;
  document.documentElement.classList.remove('mp156-on'); if (o) { o.classList.remove('open'); setTimeout(() => { if (!MP156.abierto) o.hidden = true; }, 320); }
}
function mp156Enlazar(o) {
  const $q = id => o.querySelector('#' + id);
  $q('m156-x').onclick = mp156Cerrar;
  o.querySelectorAll('#m156-sel button').forEach(b => b.onclick = () => mp156Ir(b.dataset.k));
  $q('m156-in').onclick = () => MP156.gl && MP156.gl.zoom(.6); $q('m156-out').onclick = () => MP156.gl && MP156.gl.zoom(1.65);
  $q('m156-tilt').onclick = () => MP156.gl && MP156.gl.tilt(); $q('m156-n').onclick = () => MP156.gl && MP156.gl.north();
  $q('m156-pin').onclick = () => { const g = MP156.gl; if (!g) return; if (g.alPin) g.alPin(); else if (g.home) g.home(); };
  document.addEventListener('keydown', e => { if (!MP156.abierto) return; if (e.key === 'Escape') { e.preventDefault(); mp156Cerrar(); }
    const i = NIV156.findIndex(n => n.k === MP156.nivel); if (e.key === 'ArrowDown' && e.altKey && i < 3) mp156Ir(NIV156[i + 1].k); if (e.key === 'ArrowUp' && e.altKey && i > 0) mp156Ir(NIV156[i - 1].k); });
  window.addEventListener('resize', () => mp156Glide());
}
function mp156Glide() {
  const o = document.getElementById('mp156'); if (!o) return; const b = o.querySelector(`#m156-sel button[data-k="${MP156.destino || MP156.nivel}"]`), g = o.querySelector('#m156-glide'); if (!b || !g) return;
  g.style.width = b.offsetWidth + 'px'; g.style.transform = `translateX(${b.offsetLeft}px)`;
}
function mp156Velo(on, modo, t, s, p) {
  const v = document.getElementById('m156-veil'); if (!v) return;
  if (modo) { v.classList.toggle('oscuro', modo === 'oscuro'); v.classList.toggle('nube', modo === 'nube'); }
  if (t != null) document.getElementById('m156-ld-t').textContent = t; if (s != null) document.getElementById('m156-ld-s').textContent = s;
  if (p != null) document.getElementById('m156-bar').style.width = Math.max(4, Math.min(100, p)) + '%';
  v.classList.toggle('on', !!on);
}
function mp156Cab(k) {
  const f = MP156.f || {}, n = NIV156.find(x => x.k === k), lugar = [f.vereda, f.municipio].filter(Boolean).join(', ');
  document.getElementById('m156-tit').textContent = k === 'finca' ? (f.nombre || 'La finca') : k === 'entorno' ? 'Entorno de ' + (f.nombre || 'la finca').replace(/^Finca\s+/i, '') : n.t;
  document.getElementById('m156-eye2').textContent = '· ' + n.s;
  const alt = n0(f.altitud) ? mp156Fmt(n0(f.altitud)) + ' msnm' : '';
  document.getElementById('m156-sub').textContent = k === 'colombia' ? 'La cordillera, la niebla y su finca sobre el mapa' : k === 'region' ? [f.nombre, f.municipio].filter(Boolean).join(' en ') || 'Su finca en el departamento' : k === 'entorno' ? [lugar, alt].filter(Boolean).join(' · ') : [lugar, alt].filter(Boolean).join(' · ');
  const tc = matchMedia('(hover: none)').matches;
  document.getElementById('m156-hint').textContent = k === 'finca' ? (tc ? 'Un dedo gira · dos dedos acercan y mueven' : 'Arrastre para girar · clic derecho para mover · rueda para acercar · clic en un lote')
    : (tc ? 'Un dedo mueve · dos dedos acercan y giran' : 'Arrastre para mover · clic derecho para girar · rueda para acercar · elija otra escala abajo');
  document.querySelectorAll('#m156-sel button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k));
  MP156.destino = k; mp156Glide();
}
function mp156Fuente(txt) { const s = document.getElementById('m156-src'); if (s) s.textContent = txt || ''; }

/* ---------- vuelo entre escalas ---------- */
const ORD156 = k => NIV156.findIndex(n => n.k === k);
const mp156Esp = ms => new Promise(r => setTimeout(r, ms));
async function mp156Ir(k, primero) {
  if (!MP156.abierto) return; if (k === MP156.nivel && MP156.gl && !primero) { MP156.gl.home && MP156.gl.home(); return; }
  if (MP156.ocupado) { MP156.pend = k; mp156Cab(k); return; }
  MP156.ocupado = true; const gen = ++MP156.gen, de = MP156.nivel, baja = !de || ORD156(k) > ORD156(de);
  mp156Cab(k); mp156Tarjeta(null); MP156.ultimo = k;
  const txt = { colombia: ['Levantando la cordillera', 'Relieve de Colombia, neblina y nubes'], region: ['Bajando a ' + NIV156[1].t, 'Relieve real del satélite, ríos y cañones'], entorno: ['Llegando al entorno de la finca', 'Relieve real alrededor, parcelas y quebradas'], finca: ['Aterrizando en la finca', 'Lotes, surcos, sombrío y construcciones'] }[k];
  try {
    if (MP156.gl && de) {
      mp156Velo(false, 'nube');
      const sal = MP156.gl.salir ? MP156.gl.salir(baja ? 'abajo' : 'arriba', 1150) : mp156Esp(250);
      setTimeout(() => { if (gen === MP156.gen) mp156Velo(true, 'nube', txt[0], txt[1], 10); }, MP156.gl.salir ? 520 : 0);
      await Promise.race([sal, mp156Esp(1300)]); await mp156Esp(MP156.gl.salir ? 260 : 380);
    } else mp156Velo(true, 'oscuro', txt[0], txt[1], 6);
    if (gen !== MP156.gen) return;
    if (MP156.gl) { try { MP156.gl.dispose(); } catch (e) {} MP156.gl = null; }
    const mod = await mp156Modulo(); if (gen !== MP156.gen) return; mp156Velo(true, null, null, null, 18);
    const host = document.getElementById('m156-gl'); let gl;
    if (k === 'finca') gl = await mp156CrearFinca(mod, host, gen);
    else { const R = await mp156Datos(mod, k, gen); if (gen !== MP156.gen || !R) return; mp156Velo(true, null, null, 'Dibujando la escena', 92);
      gl = await mod.createRelieve(host, R, { hour: MP156.hora, arriba: mp156Movil() ? 150 : 140, abajo: mp156Movil() ? 170 : 140, onPin: () => { const i = ORD156(k); if (i < 3) mp156Ir(NIV156[i + 1].k); },
        onCursor: (lo, la, hh) => { const c = document.getElementById('m156-cur'); if (c) c.textContent = num(redondear(la, k === 'colombia' ? 2 : 4)) + '°, ' + num(redondear(lo, k === 'colombia' ? 2 : 4)) + '° · ' + (hh > 0 ? mp156Fmt(hh) + ' msnm' : 'mar'); },
        onFrame: () => { const c = document.getElementById('m156-comp'); if (c && MP156.gl && MP156.gl.heading) c.style.transform = 'rotate(' + (MP156.gl.heading() * 180 / Math.PI) + 'deg)'; } });
      mp156Fuente(R.fuente); }
    if (gen !== MP156.gen) { if (gl) gl.dispose(); return; }
    MP156.gl = gl; MP156.nivel = k; const host2 = document.getElementById('mp156'); if (host2) host2.dataset.nivel = k;
    if (gl && gl.entrar) gl.entrar(baja ? 'arriba' : 'abajo', de ? 2100 : 2600);
    await mp156Esp(de ? 140 : 220); if (gen === MP156.gen) mp156Velo(false);
  } catch (e) {
    try { dlog('✗ mapa 3D v156: ' + (e && e.message), 'err'); } catch (e2) {}
    if (gen !== MP156.gen) return;
    if (!MP156.mod) { mp156Velo(true, 'oscuro', 'El mapa 3D no terminó de descargar', 'Toque una escala abajo para intentarlo de nuevo · ' + String((e && e.message) || e).slice(0, 90), 100); return; }
    mp156Velo(true, 'oscuro', 'Esta escala no se pudo dibujar', 'Elija otra escala abajo o vuelva a intentarlo', 100);
  } finally {
    if (gen === MP156.gen || !MP156.abierto) MP156.ocupado = false;
    if (MP156.pend && MP156.abierto) { const p = MP156.pend; MP156.pend = null; if (p !== MP156.nivel) setTimeout(() => mp156Ir(p), 30); }
  }
}

/* ---------- datos de cada escala ---------- */
// el borde occidental de Santander es el río Magdalena: con el relieve real se dibuja sobre el cauce que sale de la red de drenaje
function mp156Magdalena(acc, w, h, B) {
  try { const [L0, B0, L1, B1] = B, pts = []; let prev = null;
    for (let la = 7.9; la >= 6.3; la -= .04) { const j = Math.round((B1 - la) / (B1 - B0) * (h - 1)); let best = -1, bi = -1;
      const i0 = Math.round((-74.72 - L0) / (L1 - L0) * (w - 1)), i1 = Math.round((-73.55 - L0) / (L1 - L0) * (w - 1));
      for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) { const a = acc[j * w + i]; if (a > best) { best = a; bi = i; } }
      const lo = L0 + (L1 - L0) * bi / (w - 1); if (best < 600 || (prev != null && Math.abs(lo - prev) > .12)) break; prev = lo; pts.push([lo, la]); }
    MP156.magda = pts.length; if (pts.length < 20) return SANT156;
    const top = pts[0][1], bot = pts[pts.length - 1][1]; pts.reverse();
    const resto = SANT156.slice(1, 27).filter(p => !(p[0] < -73.8 && p[1] < top + .06 && p[1] > bot - .02));
    return pts.concat(resto);
  } catch (e) { return SANT156; } }
function mp156Pin(f) {
  const ll = mp156LL(f); if (!ll) return null; const alt = n0(f.altitud);
  return { lon: ll.lon, lat: ll.lat, t: (f.nombre || 'La finca').replace(/^Finca\s+/i, ''), s: [f.municipio, alt ? mp156Fmt(alt) + ' msnm' : ''].filter(Boolean).join(' · ') };
}
function mp156Prog(p, s) { mp156Velo(true, null, null, s, p); }
async function mp156Datos(mod, k, gen) {
  const T0 = performance.now(), tm = (e) => { (MP156.tiempos = MP156.tiempos || []).push(k + ' ' + e + ' ' + Math.round(performance.now() - T0) + ' ms'); };
  const f = MP156.f || mp156Finca(), ll = mp156LL(f), clave = k + ':' + (f && f.id) + ':' + JSON.stringify(ll) + ':' + (mp156Movil() ? 'm' : 'd');
  if (MP156.cache[clave]) return MP156.cache[clave];
  const movil = mp156Movil(), seed = (typeof hashTxt === 'function' ? hashTxt((f && f.id) || 'f') : 7) % 997 + 5;
  const N = await mod.nacional156((g, t) => mp156Prog(18 + g / t * 30, 'Relieve de Colombia · ' + num(redondear(g / 1048576, 1)) + ' MB'));
  if (gen !== MP156.gen) return null; await mp156Esp(20);
  const pin = f ? mp156Pin(f) : null, santa = mp156EsSantander(f);
  let R;
  if (k === 'colombia') {
    const cv = document.createElement('canvas'), sc = movil ? .62 : 1; cv.width = Math.round(N.img.width * sc); cv.height = Math.round(N.img.height * sc); cv.getContext('2d').drawImage(N.img, 0, 0, cv.width, cv.height);
    if (santa) mod.trazo156(cv, N.bounds, SANT156, { color: 'rgba(243,213,143,.95)', halo: 'rgba(233,199,126,.9)', ancho: 2.4 * sc, relleno: 'rgba(233,199,126,.10)' });
    const rot = [['Bogotá', 4.711, -74.0721, 3], ['Medellín', 6.2442, -75.5812, 3], ['Cali', 3.4516, -76.532, 3], ['Barranquilla', 10.9685, -74.7813, 2], ['Cartagena', 10.391, -75.4794, 2], ['Bucaramanga', 7.1193, -73.1227, 2]]
      .map(([t, la, lo, p]) => ({ t, lat: la, lon: lo, k: 'ciudad', pri: p }));
    rot.push({ t: 'Mar Caribe', lat: 12.05, lon: -76.9, k: 'mar', pri: 1 }, { t: 'Océano Pacífico', lat: 3.4, lon: -78.75, k: 'mar', pri: 1 });
    if (santa) rot.push({ t: 'Santander', lat: 7.95, lon: -74.45, k: 'dep', pri: 5 });
    R = { w: N.w, h: N.h, H: N.H, bounds: N.bounds, tex: cv, exag: 9, mar: true, caida: 0, fog: .36, seed: 11, nubes: { m: 4400, op: .6, rep: 2.4 }, nieblas: [{ m: 1600, op: .2, rep: 5.5 }, { m: 2500, op: .12, rep: 3.6 }],
      borde: santa ? SANT156 : null, cortina: 16, faro: 120, rotulos: rot, pin, minDist: 25, home: { lon: -74.4, lat: 5.2, dist: 1180, polar: 50, az: -.21, distV: 1.7, polarV: 44 },
      fuente: 'Relieve de Colombia, el mismo de Neblina · contorno de Santander aproximado' };
    MP156.cache[clave] = R; return R;
  }
  if (k === 'region') {
    const B = santa ? [-74.95, 5.4, -72.05, 8.4] : ll ? [ll.lon - 1.45, ll.lat - 1.5, ll.lon + 1.45, ll.lat + 1.5] : [-74.95, 5.4, -72.05, 8.4];
    const lat0 = (B[1] + B[3]) / 2, wkm = (B[2] - B[0]) * 111.32 * Math.cos(lat0 * Math.PI / 180), hkm = (B[3] - B[1]) * 110.57;
    const w = movil ? 352 : 448, h = Math.round(w * hkm / wkm); let H, real = true;
    mp156Prog(50, 'Relieve real del satélite (SRTM de la NASA)');
    try { const fn = await mod.terrarium156(B, 9, { max: 40, ms: 14000, onp: (a, b) => mp156Prog(50 + a / b * 22, 'Relieve real del satélite · ' + a + ' de ' + b + ' teselas') }); H = mod.grilla156(fn, B, w, h); }
    catch (e) { real = false; try { dlog('· Relieve SRTM de la región no disponible: ' + e.message, 'warn'); } catch (e2) {} H = mod.fractal156(mod.grilla156(N.at, B, w, h), w, h, B, seed, { esc: 16, base: 760 }); }
    tm('relieve'); if (gen !== MP156.gen) return null; mp156Prog(76, 'Pintando bosques, potreros, ríos y cañones'); await mp156Esp(30);
    const P = mod.pintar156(H, w, h, B, { TW: movil ? 1536 : 2048, modo: 'region', seed, rio: { umbral: real ? 2.55 : 2.6 } });
    tm('textura'); const borde = santa ? (real ? mp156Magdalena(P.acc, w, h, B) : SANT156) : null;
    if (santa) { const c = P.cv.getContext('2d'); c.save(); c.beginPath(); c.rect(0, 0, P.cv.width, P.cv.height); borde.forEach(([lo, la], i) => { const x = (lo - B[0]) / (B[2] - B[0]) * P.cv.width, y = (B[3] - la) / (B[3] - B[1]) * P.cv.height; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
      c.fillStyle = 'rgba(28,34,40,.26)'; c.fill('evenodd'); c.restore(); mod.trazo156(P.cv, B, borde, { color: 'rgba(246,222,160,.96)', halo: 'rgba(233,199,126,.85)', ancho: movil ? 2.2 : 2.8 }); }
    const rot = PUEBLOS156.filter(p => p[1] > B[1] + .05 && p[1] < B[3] - .05 && p[2] > B[0] + .05 && p[2] < B[2] - .05).map(([t, la, lo, p]) => ({ t, lat: la, lon: lo, k: 'ciudad', pri: p + (sin156(t) === sin156(f && f.municipio) ? 4 : 0), max: p >= 2 ? 0 : p === 1 ? 520 : 300 }));
    const mun = f && f.municipio ? rot.find(r => sin156(r.t) === sin156(f.municipio)) : null; if (mun) { mun.k = 'mun'; mun.max = 0; }
    if (santa) rot.push({ t: 'Santander', lat: 7.62, lon: -73.42, k: 'dep', pri: 6, min: 150 },
      { t: 'Río Magdalena', lat: 6.86, lon: -74.02, k: 'acc', pri: 2 }, { t: 'Cañón del Chicamocha', lat: 6.79, lon: -72.98, k: 'acc', pri: 2 }, { t: 'Serranía de los Yariguíes', lat: 6.88, lon: -73.47, k: 'acc', pri: 1, max: 520 },
      { t: 'Páramo de Santurbán', lat: 7.24, lon: -72.88, k: 'acc', pri: 1, max: 520 }, { t: 'Boyacá', lat: 5.62, lon: -72.95, k: 'vec', pri: 0 }, { t: 'Norte de Santander', lat: 7.98, lon: -72.62, k: 'vec', pri: 0 }, { t: 'Antioquia', lat: 6.75, lon: -74.72, k: 'vec', pri: 0 });
    const S = Math.max(wkm, hkm);
    R = { w, h, H, bounds: B, tex: P.cv, exag: 3, caida: .11, fog: .3, turb: 3.8, rayleigh: 2, seed: seed + 2, nubes: { m: 4300, op: .42, rep: 3.4 }, nieblas: [{ m: 650, op: .24, rep: 5 }, { m: 1650, op: .1, rep: 3 }], sombraNubes: .2,
      borde, cortina: S * .016, faro: S * .07, rotulos: rot, pin, minDist: 4, home: { lon: santa ? -73.36 : (ll ? ll.lon : (B[0] + B[2]) / 2), lat: santa ? 6.78 : (ll ? ll.lat : (B[1] + B[3]) / 2), dist: S * 1.08, polar: 50, az: -.18, distV: 2.05, polarV: 40 },
      fuente: (real ? 'Relieve real: SRTM de la NASA (Terrain Tiles, AWS Open Data)' : 'Relieve estimado con el modelo nacional y detalle fractal: el satélite no respondió') + (santa ? ' · contorno de Santander aproximado' : '') };
    MP156.cache[clave] = R; return R;
  }
  // entorno: 13 km alrededor de la finca
  if (!ll) throw new Error('la finca no tiene coordenadas');
  const dLa = 6.5 / 110.57, dLo = 6.5 / (111.32 * Math.cos(ll.lat * Math.PI / 180)), B = [ll.lon - dLo, ll.lat - dLa, ll.lon + dLo, ll.lat + dLa];
  const w = movil ? 288 : 384, h = w; let H, real = true;
  mp156Prog(50, 'Relieve real alrededor de la finca (SRTM de la NASA)');
  try { const fn = await mod.terrarium156(B, 13, { max: 25, ms: 12000, onp: (a, b) => mp156Prog(50 + a / b * 20, 'Relieve real · ' + a + ' de ' + b + ' teselas') }); H = mod.grilla156(fn, B, w, h); }
  catch (e) { real = false; try { dlog('· Relieve SRTM del entorno no disponible: ' + e.message, 'warn'); } catch (e2) {}
    H = mod.fractal156(mod.grilla156(N.at, B, w, h), w, h, B, seed + 9, { esc: 2.6, base: 620, amp: 1 });
    const alt = n0(f.altitud); if (alt) { const c = H[(h >> 1) * w + (w >> 1)], d = alt - c; for (let i = 0; i < H.length; i++) H[i] += d; } }
  tm('relieve'); if (gen !== MP156.gen) return null; mp156Prog(74, 'Pintando parcelas, cafetales, bosque y quebradas'); await mp156Esp(30);
  const pueblos = PUEBLOS156.filter(p => p[1] > B[1] && p[1] < B[3] && p[2] > B[0] && p[2] < B[2]);
  const P = mod.pintar156(H, w, h, B, { TW: movil ? 1536 : 2048, modo: 'entorno', seed: seed + 4, pueblos: pueblos.map(p => ({ lat: p[1], lon: p[2], r: sin156(p[0]) === sin156(f.municipio) ? 520 : 330 })) });
  tm('textura');
  // la finca sobre el entorno: el límite y los lotes en oro
  try { const ref = nb113RefFinca(f) || ll, dist = distribucionFinca(f.id), polys = []; dist.polys.forEach(o => polys.push(o.poly));
    if (!polys.length && f.forma && f.forma.pts && f.forma.pts.length >= 3) polys.push(f.forma.pts.map(p => [n0(p[0]), n0(p[1])]));
    polys.forEach(pl => { const g = pl.map(([x, y]) => { const [la, lo] = desproyectar(x, y, ref); return [lo, la]; }); mod.trazo156(P.cv, B, g, { color: 'rgba(250,228,170,1)', halo: 'rgba(233,199,126,.9)', ancho: movil ? 1.6 : 2, relleno: 'rgba(233,199,126,.30)' }); }); } catch (e) {}
  let iMax = -1, iMin = -1; for (let j = Math.round(h * .12); j < h * .88; j++) for (let i = Math.round(w * .12); i < w * .88; i++) { const q = j * w + i; if (iMax < 0 || H[q] > H[iMax]) iMax = q; if (iMin < 0 || H[q] < H[iMin]) iMin = q; }
  const llDe = i => [B[0] + (B[2] - B[0]) * (i % w) / (w - 1), B[3] - (B[3] - B[1]) * Math.floor(i / w) / (h - 1)];
  const rot = pueblos.map(([t, la, lo]) => ({ t, lat: la, lon: lo, k: sin156(t) === sin156(f.municipio) ? 'mun' : 'pueblo', pri: sin156(t) === sin156(f.municipio) ? 4 : 2 }));
  const [loM, laM] = llDe(iMax), [lom, lam] = llDe(iMin);
  rot.push({ t: 'Cumbre', s: mp156Fmt(H[iMax]) + ' msnm', lat: laM, lon: loM, k: 'cima', pri: 1 }, { t: 'Fondo del valle', s: mp156Fmt(H[iMin]) + ' msnm', lat: lam, lon: lom, k: 'cima', pri: 0 });
  // la cámara mira la ladera de frente, desde abajo
  const gi = Math.round((ll.lon - B[0]) / (B[2] - B[0]) * (w - 1)), gj = Math.round((B[3] - ll.lat) / (B[3] - B[1]) * (h - 1)), r2 = 10;
  const at = (i, j) => H[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))];
  const gx = at(gi + r2, gj) - at(gi - r2, gj), gn = at(gi, gj - r2) - at(gi, gj + r2); // gx: sube al oriente; gn: sube al norte
  const az = (Math.hypot(gx, gn) > 4 ? Math.atan2(-gx, gn) : .5) + .35; // en escena: x oriente, z sur
  let zMin = H[iMin], zMax = H[iMax]; const S = 13;
  R = { w, h, H, bounds: B, tex: P.cv, exag: 1.35, caida: .075, fog: .34, seed: seed + 6, nubes: { m: Math.max(zMax + 450, 3300), op: .34, rep: 1.5 }, sombraNubes: .26,
    turb: 3.4, rayleigh: 2.1, nieblas: [{ m: zMin + (zMax - zMin) * .24, op: 1, rep: 1.3 }, { m: zMin + (zMax - zMin) * .52, op: .3, rep: 1 }],
    rotulos: rot, pin, faro: S * .065, minDist: .18, home: { lon: ll.lon, lat: ll.lat, dist: 9.6, polar: 58, az },
    fuente: real ? 'Relieve real: SRTM de la NASA (Terrain Tiles, AWS Open Data) · uso del suelo ilustrativo' : 'Relieve estimado (el satélite no respondió), anclado a la altitud de la finca · uso del suelo ilustrativo' };
  MP156.cache[clave] = R; return R;
}
async function mp156CrearFinca(mod, host, gen) {
  const f = MP156.f || mp156Finca(); if (!f || !lotesDeFinca(f.id).length) { mp156Fuente(''); mp156Velo(true, 'oscuro', 'La finca todavía no tiene lotes dibujados', 'Mida o dibuje un lote y aquí aparece en 3D con sus plantas', 100); return null; }
  mp156Velo(true, null, null, 'Relieve real, lotes, surcos y sombrío', 40);
  const movil = mp156Movil(), tx = movil ? 1024 : 1536, prev = NB113.capas.real; NB113.capas.real = true; let D;
  try { D = await nb113ArmarFinca(f, { tx, movil, capa: (typeof mapaSt !== 'undefined' && mapaSt.capa) || 'ninguna', sel: null }); } finally { NB113.capas.real = prev; }
  if (gen !== MP156.gen) return null; mp156Velo(true, null, null, 'Dibujando la finca', 86);
  D.tx = tx; D.movil = movil;
  const gl = await mod.createFinca(host, D, { hour: MP156.hora, exag: (NB113.exag && NB113.exag.finca) || 1.4, contour: false,
    onSelect: id => mp156Lote(id, D, gl), onPick: (x, y) => { const l = D.dist.lotes.find(l => activo(l) && D.dist.polys.get(l.id) && dentroPol(x, y, D.dist.polys.get(l.id).poly)); mp156Lote(l ? l.id : null, D, gl); },
    onCursor: (x, y, z) => { const c = document.getElementById('m156-cur'); if (!c) return; const ref = nb113RefFinca(f); const ll = ref ? desproyectar(x, y, ref) : null; c.textContent = (ll ? num(redondear(ll[0], 5)) + '°, ' + num(redondear(ll[1], 5)) + '° · ' : '') + mp156Fmt(z) + ' msnm'; },
    onFrame: () => { const c = document.getElementById('m156-comp'); if (c && MP156.gl && MP156.gl.heading) c.style.transform = 'rotate(' + (MP156.gl.heading() * 180 / Math.PI) + 'deg)'; } });
  ['mist', 'labels'].forEach(k2 => gl.setLayer(k2, true)); MP156.datosFinca = D;
  const src = { srtm: 'Relieve real: SRTM de la NASA', 'srtm+gps': 'Relieve real: SRTM de la NASA y los puntos medidos con GPS', gps: 'Relieve de los puntos medidos con GPS; alrededor, estimado', estimado: 'Relieve estimado con la pendiente de cada lote', sintetico: 'Relieve sintético alrededor de los lotes' }[D.fuente] || '';
  mp156Fuente(src + (src ? ' · ' : '') + num(D.plantas ? D.plantas.length : 0) + ' plantas dibujadas');
  return gl;
}
function mp156Lote(id, D, gl) {
  const l = id && lotes.find(x => x.id === id); if (!l) { mp156Tarjeta(null); gl && gl.select && gl.select(null); return; }
  gl && gl.select && gl.select(id); const o = D.dist.polys.get(id);
  if (o && gl && gl.flyTo) { const c = centroidePol(o.poly), b = cajaPts(o.poly); gl.flyTo(c[0], c[1], Math.max(80, Math.hypot(b.x1 - b.x0, b.y1 - b.y0) * (mp156Movil() ? 3.4 : 2.6))); }
  const g = geomLote(l), f = MP156.f, ha = (g && g.ha) || n0(l.hectareas), v = (typeof variedades !== 'undefined' ? variedades : []).find(x => x.id === l.variedadId), z = o ? D.H(...centroidePol(o.poly)) : null;
  const filas = [['Variedad', v ? v.nombre : 'Sin variedad'], ['Área', ha ? num(redondear(ha, 2)) + ' ha' : 'Sin medir'], ['Plantas', g ? num(g.total) : 'Sin diseño'], ['Altitud', z != null ? mp156Fmt(z) + ' msnm' : 'Sin dato']];
  mp156Tarjeta(`<header><b></b><button type="button" class="m156-cx" aria-label="Cerrar" onclick="mp156Tarjeta(null)"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>
    <dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd class="tnum">${esc(String(b))}</dd></div>`).join('')}</dl>
    <button type="button" class="m156-go" onclick="mp156Cerrar();abrirLoteEnMapa('${l.id}')">Abrir el lote y sus plantas</button>`, l.nombre);
}
function mp156Tarjeta(html, tit) { const c = document.getElementById('m156-card'); if (!c) return; if (!html) { c.hidden = true; c.innerHTML = ''; return; } c.innerHTML = html; const b = c.querySelector('header b'); if (b) b.textContent = tit || ''; c.hidden = false; }

/* ---------- la puerta de entrada: Finca en vivo y el menú Finca ---------- */
function puertas156() { try {
  const top = document.querySelector('#view-vivo .vv-top'); if (top && !top.querySelector('.m156-door')) (top.querySelector('.vv-wx') || top.querySelector('.vv-chips') || top.lastElementChild || top).insertAdjacentHTML(top.querySelector('.vv-wx, .vv-chips') ? 'afterend' : 'beforeend', `<button type="button" class="m156-door" onclick="mp156Abrir()" aria-label="Abrir el mapa 3D: Colombia, Santander, el entorno y la finca"><span class="m156-door-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 18l5.5-8 3.5 5 2.5-3.5L21 18z"/><path d="M15.5 7.5a1.8 1.8 0 1 0 0-.01"/></svg></span><span class="m156-door-tx"><b>Mapa 3D</b><small>De Colombia a su finca</small></span></button>`);
  const ls = document.querySelector('#u117-ind .vf148-ls'); if (ls && !ls.parentElement.querySelector('.m156-door-m')) ls.insertAdjacentHTML('beforebegin', `<button type="button" class="m156-door m156-door-m" onclick="try{cerrar117()}catch(e){}mp156Abrir()"><span class="m156-door-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 18l5.5-8 3.5 5 2.5-3.5L21 18z"/><path d="M15.5 7.5a1.8 1.8 0 1 0 0-.01"/></svg></span><span class="m156-door-tx"><b>Mapa 3D</b><small>De Colombia a su finca, con el relieve real</small></span></button>`);
} catch (e) {} }
(function () { let t = 0; const go = () => { clearTimeout(t); t = setTimeout(puertas156, 140); }; try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); } catch (e) {} go(); })();
