/* ================= v152 · Mirador: la finca vista desde arriba con sus instrumentos =================
   Omar eligió juntar dos direcciones (30 dic): Cabina, con la vista aérea de El Tesoro a pantalla completa y los lotes
   marcados en oro, e Instrumento, con cifras en letra de medición, medidores, cuadrícula y capas. Hoy abre con la finca
   desde arriba y, debajo, un tablero de instrumentos con los datos que la app ya tiene. Cada sección arranca con la
   misma vista de la finca de fondo. Sin cifras inventadas: lo que no existe se muestra como vacío. */
const M152 = { MES: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], intentos: 0, fotoLista: false };
function corto152(l) { const m = String((l && l.nombre) || '').match(/L\s?-?\d+/i); return m ? m[0].replace(/[\s-]/g, '').toUpperCase() : String((l && l.nombre) || 'Lote'); }
function variedad152(l) { try { const v = (variedades || []).find(x => x.id === l.variedadId); return v ? v.nombre : ''; } catch (e) { return ''; } }
function temporada152() { let C = { principal: [9, 10, 11, 12], mitaca: [4, 5] }; try { const c = (climaConfig || {}).cosecha; if (c) C = Object.assign({}, C, c); } catch (e) {} const m = +String(hoyLocal()).slice(5, 7);
  return C.principal.includes(m) ? 'Cosecha principal' : C.mitaca.includes(m) ? 'Mitaca' : 'Entre cosechas'; }
/* Lotes en oro y cuadrícula de medición sobre toda vista aérea pequeña (Hoy, menú Finca) */
function brillo152(ctx, T, opts) { const { W, H } = T; ctx.save();
  ctx.strokeStyle = 'rgba(92,225,198,.075)'; ctx.lineWidth = 1; const st = 26; for (let x = (W % st) / 2; x < W; x += st) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); } for (let y = (H % st) / 2; y < H; y += st) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  (T.polys || []).forEach(([l, o]) => { ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.fillStyle = 'rgba(233,199,126,.08)'; ctx.fill(); ctx.shadowColor = 'rgba(240,200,120,.85)'; ctx.shadowBlur = 16; ctx.strokeStyle = '#F2D28F'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,240,205,.9)'; ctx.lineWidth = 1; ctx.stroke(); });
  if (opts && opts.etq) { const f = opts.etq; (T.polys || []).forEach(([l, o]) => { let sx = 0, sy = 0; o.poly.forEach(p => { const q = T.aP(p[0], p[1]); sx += q[0]; sy += q[1]; }); const cx = sx / o.poly.length, cy = sy / o.poly.length;
      const t1 = corto152(l), t2 = [variedad152(l), nf145(haLote145(f, l), 2) + ' ha'].filter(Boolean).join(' · ');
      ctx.font = '600 12.5px Geist, system-ui, sans-serif'; const w1 = ctx.measureText(t1).width; ctx.font = '500 11px Geist, system-ui, sans-serif'; const w2 = ctx.measureText(t2).width; const w = w1 + w2 + 38, h = 26, x = Math.max(6, Math.min(W - w - 6, cx - w / 2)), y = cy - h / 2;
      ctx.fillStyle = 'rgba(10,13,17,.72)'; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, 13); else ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E9C77E'; ctx.beginPath(); ctx.arc(x + 12, y + h / 2, 3.2, 0, 7); ctx.fill(); ctx.fillStyle = '#F4EFE4'; ctx.font = '600 12.5px Geist, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillText(t1, x + 21, y + h / 2 + .5);
      ctx.fillStyle = 'rgba(232,238,242,.72)'; ctx.font = '500 11px Geist, system-ui, sans-serif'; ctx.fillText(t2, x + 27 + w1, y + h / 2 + .5); }); }
  ctx.restore(); }
(function () { try { const _p = pintar145; pintar145 = function (ctx, f, T, opts) { const r = _p.apply(this, arguments); try { if (opts && opts.mini) brillo152(ctx, T, opts); } catch (e) {} return r; }; } catch (e) {} })();

/* La misma vista de la finca, de fondo en la cabecera de cada sección */
function fotoSecciones152() { if (M152.fotoLista) return; try { const f = finca145(); if (!f) return; const F = foto145(f); if (!F || !F.im) return; const W = 900, H = 320; const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const T = escena145(f, W, H, 1, 0, 0, { t: 30, r: 120, b: 40, l: 120 }); if (!T) return; const ctx = cv.getContext('2d'); pintar145(ctx, f, T, { mini: true }); const d = cv.toDataURL('image/jpeg', .78);
  document.documentElement.style.setProperty('--mi152-foto', `url(${d})`); M152.fotoLista = true; } catch (e) {} }

/* Hoy: la finca desde arriba y el tablero de instrumentos */
function chispa152(v, W, H) { if (!v || v.length < 3) return ''; const mn = Math.min(...v), mx = Math.max(...v); const X = i => i * W / (v.length - 1), Y = y => H - 3 - (y - mn) / Math.max(1, mx - mn) * (H - 8);
  const l = v.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join(' ');
  return `<svg class="mi152-sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mi152-sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5CE1C6" stop-opacity=".32"/><stop offset="1" stop-color="#5CE1C6" stop-opacity="0"/></linearGradient></defs><path d="${l} L${W} ${H} L0 ${H} Z" fill="url(#mi152-sg)"/><path d="${l}" class="l"/></svg>`; }
function hoy152() { const v = document.getElementById('view-hoy'); const u = document.getElementById('u117-hoy'); if (!v || !u || typeof datosCargados === 'undefined' || !datosCargados) return; const f = finca145(); if (!f || !lotes145(f).length) { u.classList.remove('mi152-on'); const o = document.getElementById('mi152'); if (o) o.remove(); return; }
  let C = {}, M = {}; try { C = cifrasHoy46() || {}; } catch (e) {} try { M = mercado67() || {}; } catch (e) {}
  const D = kgDia117(14); const hoyF = hoyLocal(); const kHoy = D.length && D[D.length - 1][0] === hoyF ? D[D.length - 1][1] : 0;
  const modo = VV145.modo; VV145.modo = 'finca'; let P = null, O = [], S = null, Cl = null; try { P = plantas145(f); O = ordenes145(f) || []; S = saludFinca145(f); Cl = clima145(f); } catch (e) {} finally { VV145.modo = modo; }
  const ls = lotes145(f), ha = ls.reduce((s, l) => s + haLote145(f, l), 0); const a = Cl && Cl.M && Cl.M.ahora && Cl.M.ahora.t != null ? Cl.M.ahora : null;
  let Sr = { P: [] }; try { Sr = serieFNC114(); } catch (e) {} const sp = Sr.P.slice(-30).map(p => p[1]); const H0 = (M.historial || []).map(h => n0(h.v)).filter(x => x > 0); const dP = H0.length > 1 ? H0[H0.length - 1] - H0[H0.length - 2] : 0;
  const A = anio149(); const Pr = ((typeof presupuestos !== 'undefined' && presupuestos) || {})[A]; let ti = 0, te = 0;
  if (Pr) { ti = ['ventas', 'otrosIng'].reduce((s, k) => s + (Pr[k] || []).reduce((x, y) => x + n0(y), 0), 0); te = Object.keys(Pr).filter(k => !['ventas', 'otrosIng'].includes(k) && Array.isArray(Pr[k])).reduce((s, k) => s + Pr[k].reduce((x, y) => x + n0(y), 0), 0); }
  const hoyD = new Date(hoyF + 'T12:00:00'); const fecha = 'Hoy · ' + hoyD.getDate() + ' ' + M152.MES[hoyD.getMonth()];
  const nombre = String(f.nombre || 'La finca').replace(/^finca\s+/i, ''); const meta = [f.vereda, f.municipio, nf145(ha, 2) + '\u00a0ha', f.altitud ? num(n0(f.altitud)) + '\u00a0m' : ''].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('<i>·</i>');
  const capas = CAPAS145.filter(c => ['foto', 'salud', 'Broca', 'Roya'].includes(c[0])).map(c => `<button type="button" class="${c[0] === 'foto' ? 'on' : ''}" onclick="event.stopPropagation();VV145.capa='${c[0]}';ir('vivo')">${esc(c[1])}</button>`).join('');
  const pctP = P && P.diseno ? Math.min(100, P.vivas / P.diseno * 100) : null; const att = (typeof acc117 !== 'undefined' && acc117.length) || 0;
  const tile = (cls, k, v, d, extra, fn) => `<button type="button" class="mi152-t ${cls}" ${fn ? `onclick="${fn}"` : ''}><span class="k">${k}</span><b class="v">${v}</b>${d ? `<span class="d">${d}</span>` : ''}${extra || ''}</button>`;
  const res = ti - te, mg = ti ? res / ti * 100 : 0;
  const g = [
    tile('c4 fnc', `<span>Carga FNC</span>${dP ? `<em class="${dP >= 0 ? 'up' : 'dn'}">${dP >= 0 ? '▲' : '▼'} ${num(Math.round(Math.abs(dP)))}</em>` : ''}`, M.v ? '$' + num(Math.round(M.v)) : '—', M.fecha ? 'precio del ' + esc(fechaCorta(String(M.fecha).slice(0, 10))) : 'sin precio guardado', chispa152(sp, 240, 46), "indice117('neg')"),
    tile('c2', '<span>Plantas</span>', P && P.vivas ? num(P.vivas) : '—', pctP != null ? num(Math.round(pctP)) + ' % vivas' : 'sin inventario', pctP != null ? `<i class="bar"><i style="width:${pctP.toFixed(0)}%"></i></i>` : '', "ir('vivo')"),
    tile('c2', '<span>Cereza hoy</span>', num(Math.round(kHoy)) + '<small>kg</small>', kHoy ? 'esta semana ' + num(Math.round(n0(C.kSem))) + ' kg' : 'sin pesadas', '', "ir('panel')"),
    tile('c2' + (n0(C.rec) > 0 ? ' warn' : ''), '<span>Por pagar</span>', n0(C.rec) ? '$' + num(Math.round(n0(C.rec))) : '$0', n0(C.nRec) ? C.nRec + (C.nRec === 1 ? ' persona' : ' personas') : 'al día', '', "try{hacer57('pago')}catch(e){ir('panel')}"),
    tile('c2', '<span>Órdenes</span>', String(O.length), O.length === 1 ? 'abierta' : 'abiertas', '', "ir('planeacion')"),
    Pr ? tile('c6 pre', `<span>Presupuesto ${A}</span><em class="${mg >= 0 ? 'up' : 'dn'}">margen ${num(Math.round(mg))} %</em>`, (res < 0 ? '−$' : '$') + num(Math.round(Math.abs(res) / 1e5) / 10) + '<small>M resultado</small>', `ingresos $${num(Math.round(ti / 1e5) / 10)} M · gastos $${num(Math.round(te / 1e5) / 10)} M`, ti ? `<i class="dual"><i style="flex:${Math.max(1, te)}"></i><i style="flex:${Math.max(0, res)}"></i></i>` : '', "ir('finanzas')")
      : tile('c6', '<span>Sanidad</span>', S ? nf145(S.s) + '<small>de 100</small>' : '—', S ? 'último muestreo de la finca' : 'sin muestreo todavía', '', "ir('campo')"),
    att ? '' : `<div class="mi152-t c6 st"><i class="led"></i><span><b>Todo al día.</b> Sin pagos pendientes, órdenes atrasadas ni alertas de sanidad.</span></div>`
  ].join('');
  let s = document.getElementById('mi152'); if (!s) { s = document.createElement('div'); s.id = 'mi152'; s.className = 'mi152'; }
  if (u.firstElementChild !== s) u.insertBefore(s, u.firstChild);
  s.innerHTML = `<section class="mi152-h"><div class="mi152-v" role="button" tabindex="0" onclick="ir('vivo')" aria-label="Abrir ${esc(f.nombre)} en vivo"><canvas id="mi152-cv" aria-hidden="true"></canvas><i class="mi152-fade"></i>
      <div class="mi152-top"><span class="mi152-chip"><i class="led"></i>${esc(fecha)}</span>${a ? `<span class="mi152-chip">${nf145(a.t, 0)}° · ${esc(COD_TIEMPO145(n0(a.cod)).toLowerCase())}</span>` : ''}<span class="mi152-chip">${esc(temporada152())}</span></div>
      <div class="mi152-id"><p>${esc(saludo())}</p><h1>${esc(nombre)}</h1><p class="mi152-meta">${meta}</p></div></div>
    <div class="mi152-capas" aria-label="Capas de la finca">${capas}</div></section>
    <div class="mi152-g">${g}</div>`;
  u.classList.add('mi152-on'); pintarHoy152(); }
function pintarHoy152() { try { const f = finca145(); const cv = document.getElementById('mi152-cv'); if (!f || !cv) return; const W = cv.clientWidth || 380, H = cv.clientHeight || 420; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const pc = W > 700; const T = escena145(f, W, H, 1, 0, 0, pc ? { t: 70, r: 40, b: 70, l: Math.round(W * .42) } : { t: 74, r: 22, b: 150, l: 22 }); const ctx = cv.getContext && cv.getContext('2d'); if (!T || !ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pintar145(ctx, f, T, { mini: true, etq: f });
  const F = foto145(f); if ((!F || !F.im) && M152.intentos < 12) { M152.intentos++; setTimeout(pintarHoy152, 700); } else if (F && F.im) fotoSecciones152(); } catch (e) {} }
(function () {
  const go = () => { try { if (vistaActual === 'hoy') hoy152(); fotoSecciones152(); } catch (e) { try { dlog('✗ mirador 152: ' + e.message, 'err'); } catch (x) {} } };
  try { const _rh = renderHoy; renderHoy = function () { const r = _rh.apply(this, arguments); go(); return r; }; } catch (e) {}
  try { const _sv = showView; showView = function () { const r = _sv.apply(this, arguments); go(); return r; }; } catch (e) {}
  try { const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); setTimeout(go, 500); setTimeout(go, 1600); return r; }; } catch (e) {}
  window.addEventListener('resize', () => { clearTimeout(window.__mi152r); window.__mi152r = setTimeout(() => { try { if (vistaActual === 'hoy') pintarHoy152(); } catch (e) {} }, 200); });
})();
