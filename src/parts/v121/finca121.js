/* ================= v121 · La lámina de la finca en Finca =================
   Arriba en Finca, una lámina de la finca dibujada con sus lotes reales (sin 3D, así abre al instante) y un botón
   «Abrir en 3D» que lleva al mapa 3D que la app ya tiene; el 3D solo carga cuando se abre.
   Al tocar un lote se abre su hoja con plantas, kilos del año y costo por hectárea.
   «Mover la división»: el dueño traza sobre el límite de la finca la línea que separa dos lotes y la guarda;
   las formas y las áreas de los dos lotes salen de esa línea. */
const F121 = { div: null };

/* ---------- Datos de la lámina ---------- */
function fincaLamina121() { const fs = fincas.filter(activo); return (typeof fincaMapa === 'function' && fincaMapa() && activo(fincaMapa())) ? fincaMapa() : fs[0] || null; }
function polysFinca121(f) { let dist = null; try { dist = distribucionFinca(f.id); } catch (e) { return null; }
  const ls = dist.lotes.filter(l => activo(l) && dist.polys.get(l.id)); const borde = f.forma && f.forma.pts && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  return { dist, ls: ls.map(l => ({ l, poly: dist.polys.get(l.id).poly, esq: dist.polys.get(l.id).esquematico })), borde }; }
function haLote121(l, poly) { const h = n0(l.hectareas); return h > 0 ? h : poly && poly.length >= 3 ? areaPoligono(poly) / 10000 : 0; }
function kgAnio121(id, an) { return registros.filter(r => r.loteId === id && String(r.fecha).slice(0, 4) === an).reduce((s, r) => s + n0(r.kg), 0); }
function costoAnio121(id, an) { const rc = registros.filter(r => r.loteId === id && String(r.fecha).slice(0, 4) === an).reduce((s, r) => s + (typeof costoRegistro === 'function' ? costoRegistro(r) : 0), 0);
  const lc = labores.filter(l => l.loteId === id && String(l.fecha).slice(0, 4) === an).reduce((s, l) => s + n0(l.costo != null ? l.costo : n0(l.manoObra) + n0(l.insumosCosto)), 0); return rc + lc; }
function alturas121(f, P) {   // altura media de cada lote con las altitudes medidas dentro de él (GPS, plano o muestreos); sin medidas no se dice «alto» ni «bajo»
  const out = new Map(); let pts = []; try { pts = puntosAltitud(f.id).filter(p => p && p[2] != null && isFinite(p[2])); } catch (e) {}
  P.ls.forEach(o => { if (o.esq) return; const dentro = pts.filter(p => dentroPol(p[0], p[1], o.poly)); if (dentro.length >= 2) out.set(o.l.id, dentro.reduce((s, p) => s + n0(p[2]), 0) / dentro.length); });
  return out; }

/* ---------- Dibujo ---------- */
function laminaSVG121(f, P) {
  const todos = (P.borde ? [P.borde] : []).concat(P.ls.map(o => o.poly)); const pts = [].concat(...todos); if (!pts.length) return '';
  const b = cajaPts(pts), W = 340, H = 230, esp = 12; const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const s = Math.min((W - 120) / Math.max(1, b.x1 - b.x0), (H - 70) / Math.max(1, (b.y1 - b.y0) * 0.58));
  const pr = p => [W / 2 + (p[0] - cx) * s, H / 2 + 6 - (p[1] - cy) * s * 0.58]; const d = poly => poly.map((p, i) => (i ? 'L' : 'M') + pr(p).map(v => v.toFixed(1)).join(' ')).join('') + 'Z';
  const contorno = P.borde || (P.ls.length === 1 ? P.ls[0].poly : null); const Z = alturas121(f, P); const zs = [...Z.values()];
  const nivel = id => { if (zs.length < 2) return ''; const z = Z.get(id), mn = Math.min(...zs), mx = Math.max(...zs); return mx - mn < 1 ? '' : z >= (mn + mx) / 2 ? 'alto' : 'bajo'; };
  const orden = P.ls.slice().sort((a, b2) => centroidePol(b2.poly)[1] - centroidePol(a.poly)[1]);
  const etiquetas = orden.map((o, i) => { const c = pr(centroidePol(o.poly)); const izq = i % 2 === 0; const lx = izq ? 10 : W - 132, ly = izq ? Math.max(12, c[1] - 58) : Math.min(H - 52, c[1] + 22);
    const n = nivel(o.l.id); return `<g class="f121-et"><line x1="${(izq ? lx + 122 : lx).toFixed(1)}" y1="${(ly + 20).toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.2"/>
      <rect x="${lx}" y="${ly}" width="122" height="40" rx="9"/><text x="${lx + 61}" y="${ly + 17}" class="f121-et-n">${esc(o.l.nombre)}</text><text x="${lx + 61}" y="${ly + 32}" class="f121-et-s">${num(redondear(haLote121(o.l, o.poly), 3))} ha${n ? ' · ' + n : ''}</text></g>`; }).join('');
  return `<svg class="f121-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lámina de ${esc(f.nombre)} con sus lotes">
    <defs><pattern id="f121-surco" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="6" height="6" fill="#4f7a3a"/><line x1="0" y1="1" x2="6" y2="1" stroke="#8fb36a" stroke-width=".7" opacity=".55"/></pattern>
      <linearGradient id="f121-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a33"/><stop offset="1" stop-color="#1b2621"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#f121-cielo)"/><path d="M0 ${H * .62} C ${W * .25} ${H * .5}, ${W * .55} ${H * .7}, ${W} ${H * .55} L ${W} ${H} L 0 ${H}Z" fill="#17211c" opacity=".9"/>
    ${contorno ? `<path d="${d(contorno)}" transform="translate(0 ${esp})" fill="#2b1d14"/>` : P.ls.map(o => `<path d="${d(o.poly)}" transform="translate(0 ${esp})" fill="#2b1d14"/>`).join('')}
    ${P.ls.map(o => `<path class="f121-lote" data-id="${o.l.id}" d="${d(o.poly)}" fill="url(#f121-surco)" ${o.esq ? 'stroke-dasharray="4 3"' : ''} tabindex="0" role="button" aria-label="Abrir ${esc(o.l.nombre)}" onclick="hojaLote121('${o.l.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();hojaLote121('${o.l.id}')}"/>`).join('')}
    ${contorno ? `<path d="${d(contorno)}" fill="none" stroke="#e0533a" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>` : ''}
    ${etiquetas}<g class="f121-norte" transform="translate(${W - 22} 14)"><text y="9" text-anchor="middle">N</text><path d="M0 13 L4 22 L-4 22Z"/></g></svg>`;
}
function laminaHTML121() {
  const f = fincaLamina121(); if (!f) return '';
  const P = polysFinca121(f); const sinForma = !P || (!P.borde && !P.ls.some(o => !o.esq));
  const areaPlano = n0(f.areaTotal) > 0 ? n0(f.areaTotal) * 10000 : P && P.borde ? areaPoligono(P.borde) : P ? P.ls.reduce((s, o) => s + haLote121(o.l, o.poly) * 10000, 0) : 0;
  const lugar = [f.vereda && 'Vda. ' + f.vereda, f.municipio, f.departamento].filter(Boolean).join(' · ');
  const puedeDividir = P && P.borde && P.ls.length === 2;   // por ahora: fincas de dos lotes, que se reparten todo el límite
  return `<section class="f121" aria-label="Lámina de la finca">
    <header class="f121-cab"><div><h3>${esc(f.nombre)}</h3>${lugar ? `<p>${esc(lugar)}</p>` : ''}</div></header>
    <div class="f121-lienzo">${P && P.ls.length ? laminaSVG121(f, P) : `<p class="f121-vacio">Aún no hay lotes para dibujar. Cree el primero en el mapa.</p>`}</div>
    ${sinForma && P && P.ls.length ? '<p class="f121-nota">Los lotes se ven como rectángulos hasta que marque su forma en el mapa.</p>' : ''}
    <footer class="f121-pie"><div><b>${areaPlano ? num(Math.round(areaPlano)) + ' m²' : '—'}</b><span>${n0(f.areaTotal) > 0 ? 'área del plano' : 'área medida'}</span></div>
      <div><b>${n0(f.altitud) ? num(Math.round(n0(f.altitud))) + ' m' : '—'}</b><span>sobre el mar</span></div>
      <button type="button" class="f121-3d" onclick="abrir3D121('${f.id}')">Abrir en 3D</button></footer>
    ${puedeDividir ? `<button type="button" class="f121-div" onclick="cerrar117();dividir121('${f.id}')">Mover la división entre lotes</button>` : ''}
  </section>`;
}
function abrir3D121(fid) { try { cerrar117(); requestAnimationFrame(() => requestAnimationFrame(cerrar117)); } catch (e) {} mapaSt.fincaId = fid; mapaSt.modo = (typeof nb113Puede === 'function' && nb113Puede()) ? '3d' : 'finca'; mapaSt.sel = null; ir('mapa'); try { renderMapa(); } catch (e) {} }

/* ---------- Hoja de un lote ---------- */
function hojaLote121(id) {
  const l = lotes.find(x => x.id === id); if (!l) return; const f = fincas.find(x => x.id === l.fincaId) || fincaLamina121(); const P = f && polysFinca121(f); const o = P && P.ls.find(x => x.l.id === id);
  const an = hoyLocal().slice(0, 4); const ha = haLote121(l, o && o.poly); const kg = kgAnio121(id, an), costo = costoAnio121(id, an); const pl = typeof plantasLote37 === 'function' ? plantasLote37(l) : 0;
  let nivel = ''; if (P) { const Z = alturas121(f, P); const zs = [...Z.values()]; if (zs.length >= 2) { const mn = Math.min(...zs), mx = Math.max(...zs), z = Z.get(id); if (mx - mn >= 1) nivel = z >= (mn + mx) / 2 ? 'Parte alta del cafetal' : 'Parte baja del cafetal'; } }
  let h = document.getElementById('f121-hoja'); if (!h) { h = document.createElement('div'); h.id = 'f121-hoja'; h.className = 'f121-hoja'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.onclick = e => { if (e.target === h) cerrarHoja121(); }; document.body.appendChild(h); }
  h.setAttribute('aria-label', l.nombre);
  h.innerHTML = `<div class="f121-hs"><i class="f121-grab"></i><button type="button" class="f121-x" onclick="cerrarHoja121()" aria-label="Cerrar">×</button>
    <h2>${esc(l.nombre)}</h2><p>${[nivel, ha ? num(redondear(ha, 3)) + ' ha' : ''].filter(Boolean).join(' · ') || 'Sin área registrada'}</p>
    <div class="f121-cif"><div><span>Plantas</span><b>${pl ? num(Math.round(pl)) : '—'}</b></div><div><span>Kilos ${an}</span><b>${kg ? num(Math.round(kg)) : '—'}</b></div><div><span>Costo por ha</span><b>${costo && ha ? fmtCorto(costo / ha) : '—'}</b></div></div>
    <p class="f121-fuente">Las cifras salen de lo que registra en la app para este lote: pesadas, labores e insumos de ${an}.</p>
    <div class="f121-acc"><button type="button" class="btn primary" onclick="cerrarHoja121();try{cerrar117()}catch(e){};abrirFichaLote('${id}')">Abrir el lote</button><button type="button" class="btn ghost" onclick="registrarLabor121('${id}')">Registrar labor</button></div></div>`;
  document.documentElement.classList.add('f121-hoja-on'); requestAnimationFrame(() => h.classList.add('open'));
}
function cerrarHoja121() { const h = document.getElementById('f121-hoja'); if (h) h.classList.remove('open'); document.documentElement.classList.remove('f121-hoja-on'); }
function registrarLabor121(id) { cerrarHoja121(); try { cerrar117(); } catch (e) {} nuevaLabor70(); const s = document.getElementById('n70-l'); if (s) { s.value = id; try { calc70(); } catch (e) {} } }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('f121-hoja-on')) cerrarHoja121(); });

/* ---------- Mover la división entre dos lotes ---------- */
function cortarPoligono121(poly, A, B) {   // parte el polígono con la recta que pasa por A y B; devuelve [izquierda, derecha] o null
  const lado = p => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]); const izq = [], der = []; let cortes = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], sp = lado(p), sq = lado(q);
    if (sp >= 0) izq.push(p); if (sp <= 0) der.push(p);
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) { const t = sp / (sp - sq); const x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; izq.push(x); der.push(x); cortes++; } }
  if (cortes !== 2 || izq.length < 3 || der.length < 3) return null; return [izq, der];
}
function lineaInicial121(f, A, B) {   // la división actual: los vértices que comparten los dos lotes, o una recta oriente-occidente por el centro
  const la = A && A.forma && A.forma.pts, lb = B && B.forma && B.forma.pts;
  if (la && lb) { const k = p => Math.round(n0(p[0]) * 10) + ',' + Math.round(n0(p[1]) * 10); const sb = new Set(lb.map(k)); const com = la.filter(p => sb.has(k(p))).map(p => [n0(p[0]), n0(p[1])]);
    if (com.length >= 2) { let best = [com[0], com[1]], dmax = 0; com.forEach(p => com.forEach(q => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > dmax) { dmax = d; best = [p, q]; } })); return best; } }
  const bp = f.forma.pts.map(p => [n0(p[0]), n0(p[1])]); const b = cajaPts(bp), c = centroidePol(bp); return [[b.x0 - 2, c[1]], [b.x1 + 2, c[1]]];
}
function dividir121(fid) {
  const f = fincas.find(x => x.id === fid); if (!f || !f.forma || !f.forma.pts || f.forma.pts.length < 3) { toast('Primero marque el límite de la finca en el mapa.', 'err'); return; }
  const ls = lotes.filter(l => activo(l) && l.fincaId === fid); if (ls.length !== 2) { toast(ls.length < 2 ? 'La finca necesita dos lotes para dividirla.' : 'Por ahora la división se traza en fincas de dos lotes. Edite la forma de cada lote en el mapa.', 'err'); return; }
  const borde = f.forma.pts.map(p => [n0(p[0]), n0(p[1])]); const c0 = centroidePol(borde);
  const conForma = ls.filter(l => l.forma && l.forma.pts && l.forma.pts.length >= 3).sort((a, b) => centroidePol(b.forma.pts.map(p => [n0(p[0]), n0(p[1])]))[1] - centroidePol(a.forma.pts.map(p => [n0(p[0]), n0(p[1])]))[1]);
  const L1 = conForma[0] || ls[0], L2 = conForma.find(l => l !== L1) || ls.find(l => l !== L1);
  F121.div = { fid, borde, linea: lineaInicial121(f, L1, L2), a: L1.id, b: L2.id, arr: null, caja: null };
  openModal(`<div class="f121-dv"><h3>División entre lotes</h3><p class="hint">Arrastre los dos puntos dorados para mover o girar la línea, o toque el plano para llevar ahí el punto más cercano. La línea parte el límite de ${esc(f.nombre)} en dos y las áreas se calculan solas.</p>
    <div class="f121-dv-l"><canvas id="f121-cv" aria-label="Límite de la finca con la línea de división"></canvas></div>
    <div class="f121-dv-res" id="f121-res" aria-live="polite"></div>
    <div class="fgrid c2"><label class="f">Lado norte (arriba)<select id="f121-a" onchange="F121.div.a=this.value;pintarDiv121()">${ls.map(l => `<option value="${l.id}" ${l.id === L1.id ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select></label>
      <label class="f">Lado sur (abajo)<select id="f121-b" onchange="F121.div.b=this.value;pintarDiv121()">${ls.map(l => `<option value="${l.id}" ${l.id === L2.id ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select></label></div>
    <div class="modal-actions"><button class="btn ghost" onclick="F121.div=null;closeModal()">Cancelar</button><button class="btn primary" onclick="guardarDiv121()">Guardar la división</button></div></div>`, true);
  setTimeout(() => { enlazarDiv121(); pintarDiv121(); }, 30);
}
function partesDiv121() { const D = F121.div; if (!D) return null; const r = cortarPoligono121(D.borde, D.linea[0], D.linea[1]); if (!r) return null;
  const cy = p => centroidePol(p)[1]; return cy(r[0]) >= cy(r[1]) ? { norte: r[0], sur: r[1] } : { norte: r[1], sur: r[0] }; }
function vistaDiv121(cv) { const D = F121.div; const pts = D.borde.concat(D.linea); const b = cajaPts(pts); const W = cv.clientWidth || 520, H = cv.clientHeight || 320, m = 24;
  const s = Math.min((W - 2 * m) / Math.max(1, b.x1 - b.x0), (H - 2 * m) / Math.max(1, b.y1 - b.y0)); const ox = (W - (b.x1 - b.x0) * s) / 2, oy = (H - (b.y1 - b.y0) * s) / 2;
  return { W, H, a: p => [ox + (p[0] - b.x0) * s, H - oy - (p[1] - b.y0) * s], m: (x, y) => [b.x0 + (x - ox) / s, b.y0 + (H - oy - y) / s] }; }
function pintarDiv121() {
  const D = F121.div, cv = document.getElementById('f121-cv'); if (!D || !cv) return; const P = partesDiv121(); const res = document.getElementById('f121-res');
  const nom = id => (lotes.find(l => l.id === id) || {}).nombre || '—';
  if (res) res.innerHTML = !P ? '<p class="lq109-alerta">La línea tiene que cruzar el límite de la finca de un lado al otro.</p>' : D.a === D.b ? '<p class="lq109-alerta">Elija un lote distinto para cada lado.</p>'
    : `<div><span>${esc(nom(D.a))} · norte</span><b>${num(Math.round(areaPoligono(P.norte)))} m²</b><small>${num(redondear(areaPoligono(P.norte) / 10000, 3))} ha</small></div><div><span>${esc(nom(D.b))} · sur</span><b>${num(Math.round(areaPoligono(P.sur)))} m²</b><small>${num(redondear(areaPoligono(P.sur) / 10000, 3))} ha</small></div>`;
  const ctx = cv.getContext && cv.getContext('2d'); if (!ctx) return; const dpr = window.devicePixelRatio || 1; const V = vistaDiv121(cv); cv.width = V.W * dpr; cv.height = V.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#1b2621'; ctx.fillRect(0, 0, V.W, V.H); const camino = poly => { ctx.beginPath(); poly.forEach((p, i) => { const q = V.a(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
  if (P) { camino(P.norte); ctx.fillStyle = '#5c8a42'; ctx.fill(); camino(P.sur); ctx.fillStyle = '#3f6a33'; ctx.fill(); } else { camino(D.borde); ctx.fillStyle = '#3f5a36'; ctx.fill(); }
  camino(D.borde); ctx.strokeStyle = '#e0533a'; ctx.lineWidth = 2; ctx.stroke();
  const a = V.a(D.linea[0]), b = V.a(D.linea[1]); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, k = (V.W + V.H) / L;   // la división es la recta que pasa por los dos puntos
  ctx.setLineDash([7, 5]); ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0] - dx * k, a[1] - dy * k); ctx.lineTo(b[0] + dx * k, b[1] + dy * k); ctx.stroke(); ctx.setLineDash([]);
  [a, b].forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, Math.PI * 2); ctx.fillStyle = '#d9a74a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1b2621'; ctx.stroke(); });
  if (P) { ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f4ecd8'; const tn = V.a(centroidePol(P.norte)), ts = V.a(centroidePol(P.sur)); ctx.fillText(nom(D.a), tn[0], tn[1]); ctx.fillText(nom(D.b), ts[0], ts[1]); }
}
function enlazarDiv121() {
  const cv = document.getElementById('f121-cv'); if (!cv || cv._f121) return; cv._f121 = true;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { const D = F121.div; if (!D) return; const V = vistaDiv121(cv); const p = pos(e); const d = D.linea.map(q => { const s = V.a(q); return Math.hypot(s[0] - p[0], s[1] - p[1]); });
    D.arr = d[0] <= d[1] ? 0 : 1; D.linea[D.arr] = V.m(p[0], p[1]); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pintarDiv121(); });
  cv.addEventListener('pointermove', e => { const D = F121.div; if (!D || D.arr == null) return; const V = vistaDiv121(cv); const p = pos(e); D.linea[D.arr] = V.m(p[0], p[1]); pintarDiv121(); });
  const fin = () => { if (F121.div) F121.div.arr = null; }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
}
function guardarDiv121() {
  const D = F121.div; if (!D) return; const P = partesDiv121(); if (!P) { toast('La línea tiene que cruzar el límite de lado a lado.', 'err'); return; } if (D.a === D.b) { toast('Elija un lote distinto para cada lado.', 'err'); return; }
  const r2 = v => Math.round(v * 100) / 100; const asignar = (id, poly) => { const l = lotes.find(x => x.id === id); const antes = l.hectareas;
    l.forma = { pts: poly.map(p => [r2(p[0]), r2(p[1]), null]), fuente: 'división', actualizada: hoyLocal() }; l.hectareas = String(redondear(areaPoligono(poly) / 10000, 3));
    registrarCambio('lote', l.id, l.nombre, 'Forma del lote', 'División de la finca: ' + (antes || '—') + ' ha → ' + l.hectareas + ' ha'); return l; };
  const a = asignar(D.a, P.norte), b = asignar(D.b, P.sur); F121.div = null; geoLimpiarCache(); guardarEstado(); closeModal(); try { renderMapa(); renderGestionTablas(); } catch (e) {}
  toast('División guardada: ' + a.nombre + ' ' + num(n0(a.hectareas)) + ' ha · ' + b.nombre + ' ' + num(n0(b.hectareas)) + ' ha', 'ok');
}

/* ---------- La lámina arriba en Finca ---------- */
(function () { const _i = indice117; indice117 = function (k) { const r = _i.apply(this, arguments); try { if (k === 'fin') { const s = document.querySelector('#u117-ind .u117-sheet'); const h = s && s.querySelector('header');
  if (h && !s.querySelector('.f121')) { const html = laminaHTML121(); if (html) h.insertAdjacentHTML('afterend', html); } } } catch (e) { dlog('✗ lámina de la finca: ' + e.message, 'err'); } return r; }; })();
/* Desde el mapa de la finca también se puede mover la división */
(function () { const _r = renderMapa; renderMapa = function () { const r = _r.apply(this, arguments); try { const f = fincaMapa(); const box = mapaSt.modo !== 'lote' && document.querySelector('#view-mapa .mp-btns'); if (f && box && !box.querySelector('.f121-mb') && f.forma && f.forma.pts && f.forma.pts.length >= 3 && lotes.filter(l => activo(l) && l.fincaId === f.id).length === 2) box.insertAdjacentHTML('beforeend', `<button class="btn ghost small f121-mb" onclick="dividir121('${f.id}')">Mover la división entre lotes</button>`); } catch (e) {} return r; }; })();
