/* ---------- MAQUETA 3D: la finca como objeto, hecha con su propia foto aérea, su lindero y sus lotes ----------
   Se pinta una vez con Three.js (neblina3d/diorama3.js), se guarda como imagen en el teléfono y solo se vuelve a pintar
   cuando cambia la finca o su foto. Así la portada abre al instante y la GPU queda libre. */
const MQ3 = { prom: {}, mem: {} };
function datosMaqueta3(S, loteId) { const f = finca145(); const F = foto145(f); if (!f || !F || !F.im || !(F.im.complete && F.im.naturalWidth)) return null;
  const T = escena145(f, S, S, 1, 0, 0, { t: S * .125, r: S * .125, b: S * .125, l: S * .125 }); if (!T || !T.fp) return null;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S; const c = cv.getContext('2d'); const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); c.fillStyle = '#2d3a26'; c.fillRect(0, 0, S, S); c.drawImage(F.im, a[0], a[1], b[0] - a[0], b[1] - a[1]);
  let lindero = T.fp.map(p => T.aP(p[0], p[1])); let lotes = (T.polys || []).map(([l, o]) => ({ id: l.id, poly: o.poly.map(p => T.aP(p[0], p[1])) }));
  if (loteId) { const x = lotes.find(l => l.id === loteId); if (!x) return null; lindero = x.poly; lotes = []; }
  const clave = ['mq5', loteId || '', f.id, (f.forma && f.forma.actualizada) || '', F.im.src.length, lindero.length, lotes.map(l => l.id + l.poly.length).join(',')].join('|');
  return { foto: cv, lindero, lotes, lado: S, clave }; }
/* devuelve { url, rot } con la imagen de la maqueta y dónde cae cada lote; null si todavía no hay foto o lindero */
function maqueta3(o) { o = o || {}; const luz = o.luz || 'noche'; const D = (() => { try { return datosMaqueta3(1024, o.lote); } catch (e) { return null; } })(); if (!D) return Promise.resolve(null);
  const k = D.clave + '|' + luz + '|' + (o.w || 900);
  if (MQ3.mem[k]) return Promise.resolve(MQ3.mem[k]);
  const ls = 'so-o3-mq' + (o.lote ? '-' + o.lote : ''); try { const g = JSON.parse(localStorage.getItem(ls) || 'null'); if (g && g.k === k) { MQ3.mem[k] = g.v; return Promise.resolve(g.v); } } catch (e) {}
  if (MQ3.prom[k]) return MQ3.prom[k];
  MQ3.prom[k] = import('./neblina3d/diorama3.js').then(m => m.imagen(Object.assign({ w: o.w || 900, h: o.h || o.w || 900, luz, el: o.el, d: o.d }, D))).then(v => { if (!v) return null; MQ3.mem[k] = v;
    try { localStorage.setItem(ls, JSON.stringify({ k, v })); } catch (e) { try { localStorage.removeItem(ls); } catch (x) {} } return v; })
    .catch(e => { try { dlog('✗ maqueta 3D: ' + e.message, 'err'); } catch (x) {} return null; });
  return MQ3.prom[k]; }
/* pone la maqueta dentro de un contenedor .mq3, con rótulos de vidrio por lote */
function ponerMaqueta3(el, rot, opc) { if (!el) return; const f = finca145(); const ls = (() => { try { return lotes145(f); } catch (e) { return []; } })();
  maqueta3(opc).then(v => { if (!v || !el.isConnected) { if (!v) esperaFoto3(); return; }
    let im = el.querySelector('img'); if (!im) { im = new Image(); im.alt = ''; im.decoding = 'async'; el.prepend(im); } if (im.src !== v.url) im.src = v.url; el.classList.add('listo');
    if (rot === false) return; el.querySelectorAll('.mq3-tag, .mq3-guias').forEach(x => x.remove());
    /* rótulos en una franja por encima del terreno: el primero a la izquierda, el último a la derecha; cada uno con su línea hasta el centro del lote */
    const A = String(hoy169()).slice(0, 4); const W = el.clientWidth, H = el.clientHeight; const vis = el.getBoundingClientRect(); const vw = Math.min(innerWidth, document.documentElement.clientWidth);
    const x0 = Math.max(0, -vis.left) + 16, x1 = Math.min(W, vw - vis.left) - 16; const techo = (v.techo != null ? v.techo : .3) * H;
    const R = v.rot.map(r => ({ r, l: ls.find(x => x.id === r.id) })).filter(x => x.l).sort((a, b) => a.r.x - b.r.x);
    const filas = Math.ceil(R.length / 2); const alto = 56, sep = 8; const y0 = Math.max(8, techo - 24 - filas * (alto + sep));
    const svgNS = 'http://www.w3.org/2000/svg'; const g = document.createElementNS(svgNS, 'svg'); g.setAttribute('class', 'mq3-guias'); g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.setAttribute('aria-hidden', 'true'); el.appendChild(g);
    R.forEach(({ r, l }, i) => { const izq = i % 2 === 0 && !(i === R.length - 1 && R.length > 1 && i % 2 === 0 && r.x > .5); const fila = Math.floor(i / 2); const y = y0 + fila * (alto + sep);
      const kg = (registros || []).filter(x => x.loteId === l.id && String(x.fecha || '').startsWith(A)).reduce((s, x) => s + n169(x.kg), 0);
      const t = document.createElement('button'); t.type = 'button'; t.className = 'mq3-tag vidrio3'; t.style.top = y + 'px'; if (izq) t.style.left = x0 + 'px'; else t.style.right = (W - x1) + 'px'; t.style.setProperty('--i', i);
      t.innerHTML = `<b>${e169(corto152(l))}</b><span>${e169([variedad152(l), num169(kg) + ' kg'].filter(Boolean).join(' · '))}</span>`; t.onclick = ev => { ev.stopPropagation(); loteFinca3(l.id); }; el.appendChild(t);
      requestAnimationFrame(() => { const tb = t.getBoundingClientRect(), eb = el.getBoundingClientRect(); const ax = (izq ? tb.left + 24 : tb.right - 24) - eb.left, ay = tb.bottom - eb.top; const px = r.x * W, py = r.y * H;
        const path = document.createElementNS(svgNS, 'path'); path.setAttribute('d', `M${ax} ${ay} L${ax} ${Math.max(ay + 8, py - 24)} L${px} ${py}`); g.appendChild(path);
        const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', px); c.setAttribute('cy', py); c.setAttribute('r', 4); g.appendChild(c); }); }); }); }
/* en la Finca, la maqueta se puede girar con el dedo: se enciende el 3D solo mientras se toca */
function maquetaViva3(el) { if (!el || el._vivo) return; el._vivo = 1; let s = null, x0 = 0, y0 = 0, az = 0, elv = 0, qued = 0;
  const encender = async () => { if (s) return s; const D = datosMaqueta3(1024); if (!D) return null; const m = await import('./neblina3d/diorama3.js'); const r = el.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1);
    s = m.escena(Object.assign({ w: Math.round(r.width * d), h: Math.round(r.height * d) }, D)); if (!s) return null; s.lienzo.className = 'mq3-vivo'; el.appendChild(s.lienzo); az = s.vista.az; elv = s.vista.el; s.pinta(); return s; };
  el.addEventListener('pointerdown', async e => { x0 = e.clientX; y0 = e.clientY; el.setPointerCapture && el.setPointerCapture(e.pointerId); clearTimeout(qued); await encender(); el.classList.add('girando'); });
  el.addEventListener('pointermove', e => { if (!s || !el.classList.contains('girando')) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY;
    az -= dx * .008; elv = Math.max(.35, Math.min(1.35, elv + dy * .005)); s.apunta(az, elv, s.vista.d); requestAnimationFrame(s.pinta); });
  const soltar = () => { el.classList.remove('girando'); clearTimeout(qued); qued = setTimeout(() => { if (s) { s.lienzo.remove(); s.fin(); s = null; } }, 8000); };
  el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar); }
/* la maqueta de la finca queda lista en memoria para las portadas de los informes */
function precargarMaqueta3() { maqueta3().then(v => { if (v && (!MQ3.img || MQ3.img.src !== v.url)) { MQ3.img = new Image(); MQ3.img.src = v.url; } }); }
(function () { try { const t = () => setTimeout(() => { try { precargarMaqueta3(); } catch (e) {} }, 2500); if (document.readyState === 'complete') t(); else addEventListener('load', t); } catch (e) {} })();
/* portada de los PDF: luz de estudio, el nombre de la finca enorme detrás y la maqueta delante */
(function () { try { const _p = portadaImg169; portadaImg169 = function (wmm, hmm, o) {
  const im = MQ3.img; if (!O3.montado || !im || !im.complete || !im.naturalWidth) { try { precargarMaqueta3(); } catch (e) {} return _p.apply(this, arguments); }
  const k = 8, W = Math.round(wmm * k), H = Math.round(hmm * k); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createRadialGradient(W / 2, H * .25, 10, W / 2, H * .3, W * .75); g.addColorStop(0, '#4a3424'); g.addColorStop(.55, '#1c1511'); g.addColorStop(1, '#0d0b09'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const nom = nomFinca3(); let fs = Math.min(H * .42, W * .92 / Math.max(3, nom.length * .52)); c.fillStyle = 'rgba(246,239,228,.95)'; c.textAlign = 'center'; const fnt = () => { c.font = `800 ${fs}px "Funnel Display", Geist, sans-serif`; try { c.letterSpacing = '-' + Math.round(fs * .06) + 'px'; } catch (e) {} }; fnt(); while (fs > 40 && c.measureText(nom).width > W * .88) { fs *= .95; fnt(); }
  c.fillText(nom, W / 2, H * .44); try { c.letterSpacing = '0px'; } catch (e) {}
  const s = Math.min(W * 1.02, H * 1.35); c.drawImage(im, (W - s) / 2, H * .2, s, s);
  const sf = c.createLinearGradient(0, H * .8, 0, H); sf.addColorStop(0, 'rgba(13,11,9,0)'); sf.addColorStop(1, 'rgba(13,11,9,1)'); c.fillStyle = sf; c.fillRect(0, H * .8, W, H * .2);
  c.font = `500 ${Math.round(3.2 * k)}px "O3 Mono", ui-monospace, monospace`; c.fillStyle = 'rgba(246,239,228,.72)'; const m = 14 * k; const E = Object.assign({ tl: 'STATE ORIGEN', tr: '' }, (o && o.esquinas) || {});
  c.textAlign = 'left'; c.fillText(E.tl, m, m); c.textAlign = 'right'; c.fillText(E.tr || '', W - m, m);
  try { const f = finca145(); c.textAlign = 'left'; c.fillText([f.municipio, f.departamento].filter(Boolean).join(', '), m, H - m * .8); c.textAlign = 'right'; if (f.geoRef) c.fillText(num169(f.geoRef.lat, 4) + ' N · ' + num169(Math.abs(f.geoRef.lon), 4) + ' O', W - m, H - m * .8); } catch (e) {}
  return cv.toDataURL('image/jpeg', .88); }; } catch (e) {} })();
/* la ficha del lote y la miniatura de los informes, con su maqueta 3D */
function fichaLote3() { const v = document.querySelector('#view-lote .or2-ficha'); if (!v || v._o3) return; const lam = v.querySelector('.or2-lamina'); if (!lam) return; v._o3 = 1;
  const id = v.dataset.id || ((lotes145(finca145()) || [])[0] || {}).id; const el = document.createElement('div'); el.className = 'mq3 ficha3'; lam.replaceWith(el); ponerMaqueta3(el, false, { lote: id, w: 800, el: .9 }); }
setInterval(() => { try { if (O3.montado && O3.vista === 'lote') fichaLote3(); } catch (e) {} }, 500);
