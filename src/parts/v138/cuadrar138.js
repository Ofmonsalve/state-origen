/* ================= v138 · Cuadrar una foto con el plano georreferenciado =================
   El usuario elige su foto (la más cenital posible) y marca en ella cuatro o más puntos que también están en el plano
   (vértices, puntos del lindero, Punto A, Punto Principal). Con esos pares la app calcula una homografía por mínimos
   cuadrados normalizados (DLT con normalización de Hartley), informa el error de cada punto en metros, endereza la foto
   con el norte arriba sobre las coordenadas del plano y la guarda en los datos de la finca (no en el código de la app).
   El mapa 2D la usa como imagen ubicada y la maqueta realista la pone sobre el terreno. */
const IDS138 = ['1', '1a', '1b', '1c', '2', '2a', '9', '9a', '9b', '9c', '3', '3a', '3b', '3c', '3d', '3e', '3f', '3g', '3h', '3i', '3j', '4'];
const VERT138 = ['1', '2', '9', '3', '4'];
// Punto A y Punto Principal de las vistas de Google Earth, en el mismo marco del plano (ajuste lineal del plano a WGS84)
const GE138 = { 'Punto A': [-65.9, 20.6], 'Punto principal': [-9.6, -0.8] };
const LLFIT138 = { lat: [6.317490950402132, -1.7081683526623123e-08, 9.04095985812567e-06], lon: [-73.10267897321226, 9.036284112350045e-06, 1.6587955503323767e-08] };
function puntos138() { const P = TESORO128.borde.map((p, i) => ({ id: IDS138[i], lat: p[1], lon: p[0], z: p[2] == null ? null : p[2], tipo: VERT138.includes(IDS138[i]) ? 'v' : 'b' }));
  Object.entries(GE138).forEach(([k, [x, y]]) => P.push({ id: k, lat: LLFIT138.lat[0] + LLFIT138.lat[1] * x + LLFIT138.lat[2] * y, lon: LLFIT138.lon[0] + LLFIT138.lon[1] * x + LLFIT138.lon[2] * y, z: null, tipo: 'g' })); return P; }
/* ---------- álgebra ---------- */
function resolver138(A, b) { const n = b.length; A = A.map(r => r.slice()); b = b.slice();
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; if (Math.abs(A[p][i]) < 1e-12) return null; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < n; r++) { if (r === i) continue; const f = A[r][i] / A[i][i]; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  return b.map((v, i) => v / A[i][i]); }
function norm138(P) { const n = P.length, cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n; const d = P.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / n || 1; const k = Math.SQRT2 / d; return { T: [[k, 0, -k * cx], [0, k, -k * cy], [0, 0, 1]], k, cx, cy }; }
const mul3 = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
function inv3(M) { const [a, b, c] = M[0], [d, e, f] = M[1], [g, h, i] = M[2]; const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, D = a * A + b * B + c * C; if (Math.abs(D) < 1e-18) return null;
  return [[A / D, -(b * i - c * h) / D, (b * f - c * e) / D], [B / D, (a * i - c * g) / D, -(a * f - c * d) / D], [C / D, -(a * h - b * g) / D, (a * e - b * d) / D]]; }
const aplicarH138 = (H, p) => { const w = H[2][0] * p[0] + H[2][1] * p[1] + H[2][2]; return [(H[0][0] * p[0] + H[0][1] * p[1] + H[0][2]) / w, (H[1][0] * p[0] + H[1][1] * p[1] + H[1][2]) / w, w]; };
// homografía de la foto (u, v en píxeles) al plano (x, y en metros); con 4 pares es exacta, con más es de mínimos cuadrados
function homografia138(src, dst) { if (src.length < 4) return null; const Ns = norm138(src), Nd = norm138(dst); const s = src.map(p => aplicarH138(Ns.T, p)), d = dst.map(p => aplicarH138(Nd.T, p));
  const AtA = Array.from({ length: 8 }, () => new Array(8).fill(0)), Atb = new Array(8).fill(0);
  s.forEach(([u, v], i) => { const [x, y] = d[i]; [[u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]].forEach(r => { for (let a = 0; a < 8; a++) { Atb[a] += r[a] * r[8]; for (let c = 0; c < 8; c++) AtA[a][c] += r[a] * r[c]; } }); });
  const h = resolver138(AtA, Atb); if (!h) return null; const Hn = [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]]; const iNd = inv3(Nd.T); if (!iNd) return null; const H = mul3(mul3(iNd, Hn), Ns.T); const k = H[2][2]; return H.map(r => r.map(v => v / k)); }
function errores138(H, src, dst) { const e = src.map((p, i) => { const q = aplicarH138(H, p); return Math.hypot(q[0] - dst[i][0], q[1] - dst[i][1]); }); return { e, rms: Math.sqrt(e.reduce((s, v) => s + v * v, 0) / (e.length || 1)), max: Math.max(0, ...e) }; }
/* ---------- estado y pantalla ---------- */
let C138 = null;
function abrirCuadrar138() { const f = fincaTesoro136(); if (!f || !f.geoRef) { toast('Primero la finca necesita su lindero del plano.', 'err'); return; }
  C138 = { fid: f.id, img: null, url: '', pares: {}, sel: '1', zoom: 1, mas: false, res: null };
  openModal(`<div class="c138" id="c138"></div>`, true); pintarCuadrar138(); }
function puntoLocal138(p) { const f = fincas.find(x => x.id === C138.fid); return proyectarLL(p.lat, p.lon, f.geoRef); }
function calc138() { const P = puntos138(); const ks = Object.keys(C138.pares).filter(k => P.some(p => p.id === k)); if (ks.length < 4) return null; const src = ks.map(k => C138.pares[k]), dst = ks.map(k => puntoLocal138(P.find(p => p.id === k)));
  const H = homografia138(src, dst); if (!H) return null; const E = errores138(H, src, dst); return { H, ks, E }; }
function miniPlano138() { const f = fincas.find(x => x.id === C138.fid); const P = puntos138().map(p => Object.assign({}, p, { q: proyectarLL(p.lat, p.lon, f.geoRef) })); const xs = P.map(p => p.q[0]), ys = P.map(p => p.q[1]);
  const x0 = Math.min(...xs) - 8, x1 = Math.max(...xs) + 8, y0 = Math.min(...ys) - 8, y1 = Math.max(...ys) + 8, W = 300, H = Math.round(W * (y1 - y0) / (x1 - x0)); const X = x => ((x - x0) / (x1 - x0) * W).toFixed(1), Y = y => ((y1 - y) / (y1 - y0) * H).toFixed(1);
  const B = P.filter(p => p.tipo !== 'g'); return `<svg viewBox="0 0 ${W} ${H}" class="c138-mp" aria-label="Plano con los puntos"><path d="M${B.map(p => X(p.q[0]) + ' ' + Y(p.q[1])).join('L')}Z" class="lin"/>${P.map(p => { const on = C138.sel === p.id, hecho = !!C138.pares[p.id]; if (p.tipo === 'b' && !C138.mas && !on && !hecho) return ''; return `<g class="${on ? 'on' : ''} ${hecho ? 'ok' : ''} t${p.tipo}" onclick="selPunto138('${p.id}')"><circle cx="${X(p.q[0])}" cy="${Y(p.q[1])}" r="${p.tipo === 'b' ? 4 : 7}"/>${p.tipo !== 'b' ? `<text x="${X(p.q[0])}" y="${(+Y(p.q[1]) - 10).toFixed(1)}">${esc(p.id.replace('Punto ', ''))}</text>` : ''}</g>`; }).join('')}<text x="${W - 14}" y="16" class="n">N</text><path d="M${W - 14} 20 l-5 12 l5 -3 l5 3z" class="n"/></svg>`; }
function pintarCuadrar138() { const h = document.getElementById('c138'); if (!h || !C138) return; const P = puntos138(); const R = calc138(); C138.res = R; const n = Object.keys(C138.pares).length; const sel = P.find(p => p.id === C138.sel);
  const chip = p => `<button class="${C138.sel === p.id ? 'on' : ''} ${C138.pares[p.id] ? 'ok' : ''}" onclick="selPunto138('${p.id}')">${C138.pares[p.id] ? '✓ ' : ''}${esc(p.tipo === 'v' ? 'Vértice ' + p.id : p.tipo === 'b' ? 'Punto ' + p.id : p.id)}</button>`;
  h.innerHTML = `<header class="c138-h"><span class="n130-k">Plano georreferenciado · Puntos de control</span><h3>Cuadrar foto con el plano</h3><small>Elija su foto más cenital, la que mire más de arriba hacia abajo. Luego toque en la foto cada punto que reconozca. Con cuatro o más, la foto queda derecha, con el norte arriba, sobre las coordenadas MAGNA-SIRGAS del plano.</small></header>
    <div class="c138-g"><section class="c138-f"><div class="c138-fb"><label class="btn ghost small c138-file">${C138.url ? 'Cambiar la foto' : 'Elegir la foto'}<input type="file" accept="image/*" onchange="fotoCuadrar138(this.files[0])"></label>${C138.url ? `<label class="c138-z">Acercar <select onchange="C138.zoom=+this.value;pintarCuadrar138()">${[1, 1.5, 2, 3].map(z => `<option value="${z}" ${C138.zoom === z ? 'selected' : ''}>×${num(z)}</option>`).join('')}</select></label>` : ''}</div>
      ${C138.url ? `<div class="c138-w" id="c138-w"><div class="c138-im" style="width:${(C138.zoom * 100).toFixed(0)}%"><img src="${C138.url}" alt="Foto a cuadrar" onclick="tocarFoto138(event,this)" draggable="false">${Object.entries(C138.pares).map(([k, [u, v]]) => { const e = R && R.ks.includes(k) ? R.E.e[R.ks.indexOf(k)] : null; return `<i class="${k === C138.sel ? 'on' : ''}" style="left:${(u / C138.img.w * 100).toFixed(3)}%;top:${(v / C138.img.h * 100).toFixed(3)}%"><b>${esc(k.replace('Punto ', ''))}</b>${e != null ? `<small>${num(redondear(e, 1))} m</small>` : ''}</i>`; }).join('')}</div></div><p class="hint" style="margin:0">Toque en la foto dónde está <b>${esc(sel ? (sel.tipo === 'v' ? 'el vértice ' + sel.id : sel.tipo === 'b' ? 'el punto ' + sel.id + ' del lindero' : sel.id) : '')}</b>. Si se equivoca, tóquelo otra vez en el lugar correcto.</p>` : `<div class="c138-vacio">Aquí aparece su foto. Sirve una captura de Google Earth tomada desde arriba, una foto de dron o una imagen satelital.</div>`}</section>
      <aside class="c138-a"><div class="pc131-st">Dónde está cada punto <span>toque uno para marcarlo</span></div>${miniPlano138()}<div class="c138-ch">${P.filter(p => p.tipo !== 'b').map(chip).join('')}<button class="mas" onclick="C138.mas=!C138.mas;pintarCuadrar138()">${C138.mas ? 'Menos puntos' : 'Más puntos del lindero'}</button>${C138.mas ? P.filter(p => p.tipo === 'b').map(chip).join('') : ''}</div>
        <div class="c138-r">${R ? `<div class="bn134"><div><span>Puntos de control</span><b>${num(R.ks.length)}</b></div><div><span>Error medio (RMS)</span><b class="${R.E.rms <= 3 ? 'pos' : R.E.rms <= 8 ? '' : 'neg'}">${num(redondear(R.E.rms, 1))} m</b><small>${R.E.rms <= 3 ? 'Muy bien cuadrada, dentro de la precisión del plano (±5 m).' : R.E.rms <= 8 ? 'Aceptable. Revise el punto con más error o agregue otro.' : 'Algún punto está mal marcado: revise los que tienen más metros de error.'}</small></div><div><span>Peor punto</span><b>${esc(R.ks[R.E.e.indexOf(R.E.max)] || '')} · ${num(redondear(R.E.max, 1))} m</b></div></div>` : `<p class="hint" style="margin:0">Marque ${num(Math.max(0, 4 - n))} punto${4 - n === 1 ? '' : 's'} más para cuadrar la foto. Lo mejor es usar puntos repartidos en las cuatro esquinas.</p>`}</div></aside></div>
    <div class="modal-actions">${n ? '<button class="btn ghost" onclick="C138.pares={};pintarCuadrar138()">Borrar los puntos</button>' : ''}<button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" ${R ? '' : 'disabled'} onclick="enderezar138()">Enderezar y poner sobre el terreno</button></div>`; }
function selPunto138(id) { if (!C138) return; C138.sel = id; pintarCuadrar138(); }
function fotoCuadrar138(file) { if (!file) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { C138.img = { w: im.naturalWidth, h: im.naturalHeight, el: im }; C138.url = r.result; C138.pares = {}; pintarCuadrar138(); }; im.src = r.result; }; r.readAsDataURL(file); }
function fotoDesdeURL138(url) { return new Promise(ok => { const im = new Image(); im.onload = () => { C138.img = { w: im.naturalWidth, h: im.naturalHeight, el: im }; C138.url = url; C138.pares = {}; pintarCuadrar138(); ok(true); }; im.onerror = () => ok(false); im.src = url; }); }
function tocarFoto138(ev, el) { if (!C138 || !C138.img) return; const r = el.getBoundingClientRect(); const u = (ev.clientX - r.left) / r.width * C138.img.w, v = (ev.clientY - r.top) / r.height * C138.img.h; marcar138(C138.sel, u, v); }
function marcar138(id, u, v) { C138.pares[id] = [u, v]; const P = puntos138(); const orden = P.filter(p => p.tipo !== 'b').map(p => p.id); const sig = orden.find(k => !C138.pares[k]); if (sig) C138.sel = sig; pintarCuadrar138(); }
/* ---------- enderezar y guardar ---------- */
async function enderezar138() { const R = C138 && C138.res; if (!R) return; const f = fincas.find(x => x.id === C138.fid); const Hi = inv3(R.H); if (!Hi) { toast('No se pudo enderezar la foto con esos puntos.', 'err'); return; }
  const B = (f.forma.pts || []).map(p => [n0(p[0]), n0(p[1])]); const M = 45; let x0 = Math.min(...B.map(p => p[0])) - M, x1 = Math.max(...B.map(p => p[0])) + M, y0 = Math.min(...B.map(p => p[1])) - M, y1 = Math.max(...B.map(p => p[1])) + M;
  const btn = document.querySelector('#c138 .modal-actions .btn.primary'); if (btn) { btn.disabled = true; btn.textContent = 'Enderezando…'; } await new Promise(r => setTimeout(r, 30));
  const src = document.createElement('canvas'); src.width = C138.img.w; src.height = C138.img.h; const sg = src.getContext('2d'); sg.drawImage(C138.img.el, 0, 0); const SD = sg.getImageData(0, 0, src.width, src.height).data;
  let res = 0.2, url = '', W = 0, H = 0;
  for (let intento = 0; intento < 4; intento++) { W = Math.round((x1 - x0) / res); H = Math.round((y1 - y0) / res); if (W > 1400 || H > 1400) { res *= Math.max(W, H) / 1400; continue; }
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const out = g.createImageData(W, H), d = out.data;
    for (let j = 0; j < H; j++) { const y = y1 - (j + .5) * res; for (let i = 0; i < W; i++) { const x = x0 + (i + .5) * res; const q = aplicarH138(Hi, [x, y]); if (!(q[2] > 0)) continue; const u = q[0], v = q[1]; if (u < 0 || v < 0 || u >= src.width - 1 || v >= src.height - 1) continue;
      const iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, k = (iv * src.width + iu) * 4, k2 = k + src.width * 4, o = (j * W + i) * 4;
      for (let ch = 0; ch < 3; ch++) d[o + ch] = (SD[k + ch] * (1 - fu) + SD[k + 4 + ch] * fu) * (1 - fv) + (SD[k2 + ch] * (1 - fu) + SD[k2 + 4 + ch] * fu) * fv; d[o + 3] = 255; } }
    g.putImageData(out, 0, 0); url = c.toDataURL('image/webp', 0.86); if (!/^data:image\/webp/.test(url)) url = c.toDataURL('image/png');
    if (url.length < 950000) break; res *= 1.3; }
  try { const id = 'sat-' + f.id + '-' + Date.now().toString(36); await guardarImg32(id, url); if (f.sat && f.sat.id && f.sat.id !== id) { try { SAT105.delete(f.sat.id); borrarImg32(f.sat.id).catch(() => {}); } catch (e) {} }
    const nw = desproyectar(x0, y1, f.geoRef), se = desproyectar(x1, y0, f.geoRef);
    f.sat = { id, t: ahoraISO(), n: redondear(nw[0], 7), w: redondear(nw[1], 7), s: redondear(se[0], 7), e: redondear(se[1], 7), cuadrada138: { puntos: R.ks.length, rms: redondear(R.E.rms, 2), max: redondear(R.E.max, 2), res: redondear(res, 2), fecha: hoyLocal() } }; mapaSt.sat = true;
    registrarCambio('finca', f.id, f.nombre, 'Foto cuadrada con el plano', R.ks.length + ' puntos de control · error medio ' + num(redondear(R.E.rms, 1)) + ' m');
    guardarEstado(); closeModal(); mq137.key = ''; renderMapa(); toast('Foto puesta sobre el terreno: ' + R.ks.length + ' puntos, error medio de ' + num(redondear(R.E.rms, 1)) + ' m.', 'ok');
  } catch (e) { toast('No se pudo guardar la foto: ' + ((e && e.message) || e), 'err'); if (btn) { btn.disabled = false; btn.textContent = 'Enderezar y poner sobre el terreno'; } } }
/* ---------- la foto en el mapa realista ---------- */
const _html137b = html137;
html137 = function (embed, foco) { const h = _html137b.apply(this, arguments); const f = fincaTesoro136(); if (!f || !f.sat || !f.sat.id || !f.sat.cuadrada138) return h; const d = IMG32.get(f.sat.id); if (!d) return h;
  const S = { url: d, n: f.sat.n, s: f.sat.s, w: f.sat.w, e: f.sat.e }; return h.replace('window.__EMB__={', 'window.__EMB__={"sat":' + JSON.stringify(S).replace(/</g, '\\u003c') + ','); };
const _pintarReal138 = pintarReal137;
pintarReal137 = function () { const f = fincaTesoro136(); if (f && f.sat && f.sat.cuadrada138 && !IMG32.has(f.sat.id) && !pintarReal138.pide) { pintarReal138.pide = true; Promise.resolve(leerImg32(f.sat.id)).then(() => { pintarReal138.pide = false; mq137.key = ''; renderMapa(); }).catch(() => { pintarReal138.pide = false; }); }
  const r = _pintarReal138.apply(this, arguments);
  const a = document.getElementById('mq137-a'); if (a && !document.getElementById('c138-b')) a.insertAdjacentHTML('afterbegin', `<button class="btn ghost small" id="c138-b" onclick="abrirCuadrar138()">${f && f.sat && f.sat.cuadrada138 ? 'Cuadrar otra foto' : 'Cuadrar foto con el plano'}</button>`);
  return r; };
function pintarReal138() {}
// la clave del mapa realista incluye la foto, para volver a armarlo cuando cambia
const _lotesLL138 = lotesLL137;
lotesLL137 = function (f) { const L = _lotesLL138.apply(this, arguments); if (f && f.sat && f.sat.cuadrada138) L.foto = f.sat.id; return L; };
