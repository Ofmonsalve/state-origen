/* ================= v169 · Origen =================
   Solo cambia cómo se ve y se recorre la app: ningún dato, cálculo, Firebase, agente, pago ni registro cambia.
   1. Portada de Hoy: la foto aérea de El Tesoro a todo el ancho; el nombre de la finca pasa por detrás de la finca (capas:
      foto · titular · la finca recortada encima · linderos y rótulos); abajo, un selector con los lotes reales.
   2. Hoy con un orden: portada, la cifra del mercado y lo del día; lo que necesita atención y la cosecha; el resto del día
      en «Todo el día», sin borrar nada.
   3. Sin fondos de foto repetidos en cada sección ni anillos vacíos.
   4. Movimiento con medida: el titular entra por máscara, las cifras cuentan y las líneas se dibujan; sello «Pagado». */
(function () { try { document.documentElement.classList.add('or169'); } catch (e) {} })();
const OR169 = { cont: new WeakSet() };

/* ---------- 3. sin foto de fondo repetida en cada sección ---------- */
(function () {
  try { fotoSecciones152 = function () { try { M152.fotoLista = true; document.documentElement.style.removeProperty('--mi152-foto'); } catch (e) {} }; document.documentElement.style.removeProperty('--mi152-foto'); } catch (e) {}
})();

/* ---------- 1. portada de Hoy ---------- */
function heroOr169() {
  const h = document.querySelector('#mi152 .mi152-h'); if (!h) return; const v = h.querySelector('.mi152-v'); if (!v) return;
  h.classList.add('or-hero');
  let f = null; try { f = finca145(); } catch (e) {} if (!f) return;
  const nombre = String(f.nombre || 'La finca').replace(/^finca\s+/i, '');
  let t = v.querySelector('.or-titular'); if (!t) { t = document.createElement('h1'); t.className = 'or-titular'; if (OR169.visto) t.style.animation = 'none'; else setTimeout(() => { OR169.visto = true; }, 1200); t.setAttribute('aria-hidden', 'true'); const cv = v.querySelector('#mi152-cv'); cv ? cv.after(t) : v.prepend(t); }
  t.textContent = nombre;
  let fr = v.querySelector('#or169-cv'); if (!fr) { fr = document.createElement('canvas'); fr.id = 'or169-cv'; fr.setAttribute('aria-hidden', 'true'); t.after(fr); }
  /* selector de lotes reales, en lugar de las capas del mapa */
  const id = v.querySelector('.mi152-id');
  if (id && !id.querySelector('.or-lotes')) {
    let ls = []; try { ls = lotes145(f); } catch (e) {}
    const lotes = ls.map(l => { let ha = ''; try { ha = nf145(haLote145(f, l), 2) + ' ha'; } catch (e) {} const vr = (typeof variedad152 === 'function' ? variedad152(l) : '');
      return `<button type="button" class="or-lote" onclick="event.stopPropagation();try{ir('vivo');setTimeout(()=>abrirLote145('${esc(l.id)}'),60)}catch(e){ir('vivo')}"><b>${esc(corto152(l))}</b><span>${esc([vr, ha].filter(Boolean).join(' · '))}</span></button>`; }).join('');
    const d = document.createElement('div'); d.className = 'or-lotes'; d.setAttribute('aria-label', 'Lotes de la finca');
    d.innerHTML = lotes + `<button type="button" class="or-lote mas" onclick="event.stopPropagation();ir('vivo')"><span>Ver la finca</span></button>`;
    id.appendChild(d);
  }
}
/* fondo de la portada: la foto entera, oscura y suave; encima la foto alineada con el plano, con bordes que se funden */
function fondoOr169(ctx, f, T, W, H) {
  ctx.fillStyle = '#0C0B0A'; ctx.fillRect(0, 0, W, H);
  const F = foto145(f); const im = F && F.im; if (!im) { if (T.fp) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, T.fp); ctx.fillStyle = '#1B231D'; ctx.fill(); ctx.restore(); } return; }
  try { const k = W + 'x' + H; if (!OR169.fondo || OR169.fondo.k !== k || OR169.fondo.im !== im) { const o = document.createElement('canvas'); o.width = Math.round(W / 2); o.height = Math.round(H / 2); const g = o.getContext('2d'); const r = Math.max(o.width / im.width, o.height / im.height) * 1.25; g.filter = 'blur(5px) brightness(.55) saturate(.9)'; g.drawImage(im, (o.width - im.width * r) / 2, (o.height - im.height * r) / 2, im.width * r, im.height * r); OR169.fondo = { k, im, cv: o }; }
    ctx.drawImage(OR169.fondo.cv, 0, 0, W, H); } catch (e) {}
  try { const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
    const o = document.createElement('canvas'); const dp = ctx.getTransform().a || 1; o.width = Math.max(1, Math.round(W * dp)); o.height = Math.max(1, Math.round(H * dp)); const g = o.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0);
    g.filter = 'brightness(.82) saturate(1.04)'; g.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); g.filter = 'none';
    const fe = Math.min(72, w * .18, h * .18); g.globalCompositeOperation = 'destination-in';
    const lx = g.createLinearGradient(x, 0, x + w, 0); lx.addColorStop(0, 'rgba(0,0,0,0)'); lx.addColorStop(fe / w, '#000'); lx.addColorStop(1 - fe / w, '#000'); lx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lx; g.fillRect(x, y, w, h);
    const ly = g.createLinearGradient(0, y, 0, y + h); ly.addColorStop(0, 'rgba(0,0,0,0)'); ly.addColorStop(fe / h, '#000'); ly.addColorStop(1 - fe / h, '#000'); ly.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ly; g.fillRect(x, y, w, h);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(o, 0, 0); ctx.restore(); } catch (e) {}
  /* afuera del lindero, un poco más oscuro: la finca manda */
  if (T.fp) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); trazar145(ctx, T, T.fp); ctx.fillStyle = 'rgba(8,7,6,.32)'; ctx.fill('evenodd'); ctx.restore(); }
}
function frenteOr169(f, T, W, H, dpr) {
  const cv = document.getElementById('or169-cv'); if (!cv || !T) return; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const ctx = cv.getContext('2d'); if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const F = foto145(f); const im = F && F.im;
  const contorno = T.fp || null;
  /* la finca por delante del titular: la misma foto recortada al lindero */
  if (im && contorno) { try { const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); ctx.save(); ctx.beginPath(); trazar145(ctx, T, contorno); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.filter = 'brightness(1.12) saturate(1.08)'; ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); } catch (e) {} }
  else if (im) { (T.polys || []).forEach(([l, o]) => { try { const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.clip(); ctx.filter = 'brightness(1.12) saturate(1.08)'; ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); } catch (e) {} }); }
  /* linderos y lotes: trazo fino de pergamino */
  if (contorno) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, contorno); ctx.strokeStyle = 'rgba(244,238,226,.92)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
  (T.polys || []).forEach(([l, o]) => { ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.strokeStyle = 'rgba(244,238,226,.62)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.restore(); });
  /* rótulo de cada lote: solo su código, pequeño */
  (T.polys || []).forEach(([l, o]) => { let sx = 0, sy = 0; o.poly.forEach(p => { const q = T.aP(p[0], p[1]); sx += q[0]; sy += q[1]; }); const cx = sx / o.poly.length, cy = sy / o.poly.length;
    const t = corto152(l); ctx.font = '600 12px Geist, system-ui, sans-serif'; const w = ctx.measureText(t).width + 16, hh = 22;
    const x = Math.max(8, Math.min(W - w - 8, cx - w / 2)), y = cy - hh / 2;
    ctx.fillStyle = 'rgba(18,16,14,.62)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, hh, 11); else ctx.rect(x, y, w, hh); ctx.fill();
    ctx.fillStyle = '#F4EEE2'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + 8, y + hh / 2 + .5); });
}
(function () {
  try {
    pintarHoy152 = function () { cancelAnimationFrame(OR169.raf || 0); OR169.raf = requestAnimationFrame(pintarOr169); };
    function pintarOr169() { try {
      const f = finca145(); const cv = document.getElementById('mi152-cv'); if (!f || !cv) return; heroOr169();
      const W = cv.clientWidth || 380, H = cv.clientHeight || 520; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const pc = W > 700;
      const pad = pc ? { t: Math.round(H * .34), r: Math.round(W * .1), b: Math.round(H * .16), l: Math.round(W * .3) } : { t: Math.round(H * .36), r: 20, b: Math.round(H * .25), l: 20 };
      const T = escena145(f, W, H, 1, 0, 0, pad); const ctx = cv.getContext && cv.getContext('2d'); if (!T || !ctx) return;
      const F0 = foto145(f); const clave = [W, H, dpr, F0 && F0.im ? F0.im.src.length : 0, (f.forma && f.forma.actualizada) || ''].join('|');
      if (!OR169.cache || OR169.cache.k !== clave) { const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; const bx = b.getContext('2d'); bx.setTransform(dpr, 0, 0, dpr, 0, 0); fondoOr169(bx, f, T, W, H); OR169.cache = { k: clave, b, fr: null }; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OR169.cache.b, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* titular: tan grande como quepa; su parte de abajo queda detrás del borde de arriba de la finca */
      const t = document.querySelector('.or-hero .or-titular');
      if (t) { const n = (t.textContent || '').length || 8; const fs = Math.max(56, Math.min(pc ? 150 : 124, (pc ? W * .52 : W - 32) / (n * .5)));
        let top = H * .3; const pts = []; try { (T.fp || []).forEach(p => pts.push(T.aP(p[0], p[1])[1])); (T.polys || []).forEach(([, o]) => o.poly.forEach(p => pts.push(T.aP(p[0], p[1])[1]))); } catch (e) {}
        if (pts.length) top = Math.min(...pts);
        const h = v => t.parentElement && t.parentElement.style.setProperty(v[0], v[1]);
        h(['--or-tf', fs.toFixed(0) + 'px']); h(['--or-ty', Math.max(44, top - fs * .56).toFixed(0) + 'px']); }
      const fr = document.getElementById('or169-cv');
      if (fr) { if (!OR169.cache.fr) { frenteOr169(f, T, W, H, dpr); const c2 = document.createElement('canvas'); c2.width = fr.width; c2.height = fr.height; c2.getContext('2d').drawImage(fr, 0, 0); OR169.cache.fr = c2; }
        else { fr.width = OR169.cache.fr.width; fr.height = OR169.cache.fr.height; fr.getContext('2d').drawImage(OR169.cache.fr, 0, 0); } }
      const F = foto145(f); if ((!F || !F.im) && M152.intentos < 12) { M152.intentos++; setTimeout(pintarHoy152, 700); }
    } catch (e) { try { dlog('✗ portada 169: ' + e.message, 'err'); } catch (x) {} } }
  } catch (e) {}
  try { const _h = hoy152; hoy152 = function () { const r = _h.apply(this, arguments); try { heroOr169(); ordenHoy169(); } catch (e) {} return r; }; } catch (e) {}
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { try { if (document.querySelector('.or-hero')) pintarHoy152(); } catch (e) {} }, 180); });
})();

/* ---------- 2. Hoy con orden: lo demás del día en «Todo el día» ---------- */
function ordenHoy169() {
  const v = document.getElementById('view-hoy'); if (!v) return;
  let d = v.querySelector('details.or-mas-dia');
  if (!d) { d = document.createElement('details'); d.className = 'or-mas-dia'; d.innerHTML = '<summary>Todo el día<span>mercado, agenda, tareas y más</span></summary><div class="or-mas-cuerpo"></div>'; v.appendChild(d); }
  const c = d.querySelector('.or-mas-cuerpo');
  ['#hoy46-top', '.h65-grid', '#pulso60', '#h65-pie', '#perfil98'].forEach(sel => { const e = v.querySelector(':scope > ' + sel); if (!e) return; c.querySelectorAll(':scope > ' + sel).forEach(o => { if (o !== e) o.remove(); }); if (e.parentElement !== c) c.appendChild(e); });
  if (d.parentElement !== v || v.lastElementChild !== d) v.appendChild(d);
}

/* ---------- anillos y medidores sin dato ---------- */
function vaciosOr169(raiz) {
  (raiz || document).querySelectorAll('.p149 header h2').forEach(h => { if (/^1 órdenes abiertas$/.test(h.textContent.trim())) h.textContent = '1 orden abierta'; });
  (raiz || document).querySelectorAll('.p149-ring').forEach(r => { const b = r.querySelector('.p149-rt b'); const t = b ? b.textContent.trim() : ''; r.classList.toggle('or-vacio', /^(—|-|–|0|0 %|0%|0 kg|\$0)$/.test(t)); });
}

/* ---------- movimiento: cifras que cuentan al entrar ---------- */
function contarOr169(raiz) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  (raiz || document).querySelectorAll('.mi152-t.fnc .v, .p149 header h2, .k19-v').forEach(el => {
    if (OR169.cont.has(el)) return; OR169.cont.add(el);
    const tn = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent)); if (!tn) return;
    const txt = tn.textContent; const m = txt.match(/(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/); if (!m) return;
    const fin = parseFloat(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2].slice(1) : '')); if (!isFinite(fin) || fin <= 0) return;
    const dec = m[2] ? m[2].length - 1 : 0; const t0 = performance.now(), dur = 700;
    const fmt = x => { const s = x.toFixed(dec).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + s[1] : ''); };
    const paso = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); tn.textContent = txt.replace(m[0], fmt(fin * e)); if (k < 1) requestAnimationFrame(paso); else tn.textContent = txt; };
    requestAnimationFrame(paso);
  });
}

/* ---------- sello «Pagado» ---------- */
function selloOr169(t) { try { const s = document.createElement('div'); s.className = 'or-sello'; s.textContent = t || 'Pagado'; document.body.appendChild(s); setTimeout(() => s.remove(), 1500); } catch (e) {} }

(function () { try { const _pg = pagarPG164; pagarPG164 = async function () { const antes = ((typeof PG164 !== 'undefined' && PG164 && PG164.hechos) || []).join(); const r = await _pg.apply(this, arguments); try { if (PG164 && PG164.fase === 'hecho' && (PG164.hechos || []).join() !== antes) selloOr169('Pagado'); } catch (e) {} return r; }; } catch (e) {} })();

/* ---------- se aplica en cada vista ---------- */
function cabeceraOr169() { try { const eb = document.getElementById('eyebrow27'); const h1 = document.querySelector('section.view.active h1:not(.or-titular), .content > h1'); const t1 = h1 && h1.offsetParent ? h1.textContent.trim().toLowerCase() : ''; const te = eb ? (eb.querySelector('.o114-eb') || eb).textContent.trim().toLowerCase() : '';
  if (eb) eb.classList.toggle('or-sin-eb', !!t1 && (te === t1 || t1.startsWith(te) || te.startsWith(t1)));
  const sn = document.getElementById('subnav27'); if (sn) sn.classList.toggle('or-uno', [...sn.children].filter(b => b.offsetParent !== null || getComputedStyle(b).display !== 'none').length <= 1); } catch (e) {} }
function aplicarOr169() { try { cabeceraOr169(); vaciosOr169(); contarOr169(); if (typeof vistaActual === 'undefined' || vistaActual === 'hoy') { heroOr169(); ordenHoy169(); } } catch (e) {} }
(function () {
  try { const _sv = showView; showView = function () { const r = _sv.apply(this, arguments); setTimeout(aplicarOr169, 30); setTimeout(aplicarOr169, 400); return r; }; } catch (e) {}
  try { const _pp = ponerPuente149; ponerPuente149 = function () { const r = _pp.apply(this, arguments); try { vaciosOr169(); contarOr169(); } catch (e) {} return r; }; } catch (e) {}
  try { const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); setTimeout(aplicarOr169, 700); setTimeout(aplicarOr169, 1800); return r; }; } catch (e) {}
  try { const m = document.querySelector('meta[name="theme-color"]'); const pon = () => { if (m) m.content = document.documentElement.hasAttribute('data-dia') ? '#F3EDE3' : '#12100E'; }; pon(); new MutationObserver(pon).observe(document.documentElement, { attributes: true, attributeFilter: ['data-dia'] }); } catch (e) {}
  setTimeout(aplicarOr169, 1200);
})();
