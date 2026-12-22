/* ================= v115 · TARJETA DEL DÍA DE CADA RECOLECTOR =================
   Al guardar la recolección del día, la app arma para cada persona una tarjeta con su día: kilos, horas, rendimiento,
   lo que ganó, el detalle por lote, lo acumulado sin liquidar, los anticipos y el neto, y sus últimos días de cosecha.
   Es una imagen de 1080 px de ancho y alto según el contenido para compartir desde el celular; al compartirla
   el reporte del día queda marcado como enviado. También se abre desde «Avisos por WhatsApp». */
const TJ115 = { conocidos: null, urls: [] };
const C115 = { monte: '#16291F', monte2: '#0D1913', oro: '#E3B967', oroC: '#F1D59A', marfil: '#F6EFE2', suave: 'rgba(246,239,226,.66)', tenue: 'rgba(246,239,226,.42)', linea: 'rgba(241,213,154,.22)' };
async function fuentes115() { try { await Promise.all(['400 96px "Instrument Serif"', 'italic 400 60px "Instrument Serif"', '400 40px Geist', '500 40px Geist', '600 40px Geist'].map(f => document.fonts.load(f))); } catch (e) {} }
function datosTarjeta115(tid, fecha) { const x = persona32(tid); if (!x) return null; const R = resumenDia32(tid, fecha); if (!R.rs.length) return null;
  const porLote = new Map(); R.rs.forEach(r => { const k = r.loteNombre || nombreLote(r.loteId); const o = porLote.get(k) || { kg: 0, v: 0, pase: r.pasada, n: 0 }; o.kg += n0(r.kg); o.v += costoRegistro(r); o.n += Math.max(1, (r.pesadas || []).length); porLote.set(k, o); });
  const deDia = registros.filter(r => r.fecha === fecha); const porPers = new Map(); deDia.forEach(r => porPers.set(r.trabajadorId, (porPers.get(r.trabajadorId) || 0) + n0(r.kg)));
  const orden = [...porPers.entries()].sort((a, b) => b[1] - a[1]); const puesto = orden.findIndex(e => e[0] === tid) + 1; const totFinca = [...porPers.values()].reduce((s, v) => s + v, 0);
  const dias = [...new Set(registros.filter(r => r.trabajadorId === tid && r.fecha <= fecha).map(r => r.fecha))].sort().slice(-7).map(f => [f, registros.filter(r => r.trabajadorId === tid && r.fecha === f).reduce((s, r) => s + n0(r.kg), 0)]);
  const prev = dias.filter(d => d[0] < fecha); const prom = prev.length ? prev.reduce((s, d) => s + d[1], 0) / prev.length : null;
  const r0 = R.rs[0]; let est = null; try { est = estandar22(r0.tipo, r0.condicion); } catch (e) {} const kgh = R.horas ? R.kg / R.horas : null; let franja = null; try { franja = franja22(kgh, est); } catch (e) {}
  const ini = R.rs.map(r => r.horaInicio).filter(Boolean).sort()[0] || '', fin = R.rs.map(r => r.horaFin).filter(Boolean).sort().pop() || ''; const pausa = R.rs.reduce((s, r) => s + n0(r.pausaMin), 0);
  const pesadas = R.rs.flatMap(r => (r.pesadas || []).map(p => ({ h: p.h || '', kg: n0(p.kg) }))).filter(p => p.kg > 0).sort((a, b) => String(a.h).localeCompare(String(b.h)));
  let factor = 5; try { factor = n0(metas().metaFactor) || 5; } catch (e) {} const verdes = R.rs.map(r => r.verdes).filter(v => v != null && isFinite(v));
  let tarifa = ''; try { tarifa = txtPagoReg(r0); } catch (e) {}
  let modo = 'kilo', vKilo = 0, base = 0, alim = 0, vJornal = 0; try { modo = modalidadDe(r0); vKilo = tarifaDe(r0); base = R.rs.reduce((s2, r) => s2 + pagoBaseRegistro(r), 0); alim = R.rs.reduce((s2, r) => s2 + alimRegistro(r), 0); vJornal = n0(r0.valorJornal != null ? r0.valorJornal : cfgCosecha().valorJornal); } catch (e) {}
  const f = (fincasActivas()[0] || {}); let sem = ''; try { sem = semanaISO(fecha); } catch (e) {}
  return { modo, vKilo, base, alim, vJornal, x, R, porLote: [...porLote.entries()], dias, prom, puesto, nPers: orden.length, totFinca, est, kgh, franja, ini, fin, pausa, pesadas, factor, verdes: verdes.length ? verdes.reduce((s, v) => s + n0(v), 0) / verdes.length : null,
    ciclo: (typeof CICLO_TXT === 'function' ? CICLO_TXT(r0.tipo) : (r0.tipo || 'Cosecha')) + (r0.pasada ? ' · pase ' + r0.pasada : ''), cond: r0.condicion || '', tarifa, finca: f.nombre || 'La finca', lugar: [f.municipio, f.departamento].filter(Boolean).join(', '), sem, fecha, codigo: r0.codigo || '', cod: codigoPersona32(tid) }; }
const TEMA115 = {
  noche: { cielo: ['#0E1B16', '#183326', '#22412F'], sierra: ['#2C4C39', '#213F2F', '#173223'], niebla: 'rgba(214,226,205,.12)', astro: '#F1D59A', estrellas: true,
    fondo: ['#14281E', '#0F1F17', '#0A140F'], tinta: '#F7F0E3', suave: 'rgba(246,239,226,.68)', tenue: 'rgba(246,239,226,.46)', oro: '#E3B967', oroT: '#F1D59A', oroG: ['#F6DFA6', '#C9973F'],
    vidrio: 'rgba(255,248,236,.05)', canto: 'rgba(241,213,154,.24)', canto2: 'rgba(241,213,154,.14)', sep: 'rgba(246,239,226,.09)', bien: '#9ED0A8', mal: '#EE8A74', medio: '#E6B65A', sello: '#E3B967', selloT: '#1A140B', qrF: '#F7F0E3', qrT: '#12241A', marco: 'rgba(241,213,154,.18)', barra: 'rgba(241,213,154,.34)' },
  dia: { cielo: ['#F7E7C6', '#F3ECDC', '#EEF0E4'], sierra: ['#A9BBA0', '#7F9A80', '#4E6E57'], niebla: 'rgba(255,253,246,.55)', astro: '#F2C66D', estrellas: false,
    fondo: ['#FBF7EF', '#F6F0E4', '#F1E9DA'], tinta: '#1B2A20', suave: 'rgba(27,42,32,.70)', tenue: 'rgba(27,42,32,.50)', oro: '#9A6A1E', oroT: '#8A5E18', oroG: ['#B98A3A', '#7E5414'],
    vidrio: 'rgba(255,255,255,.72)', canto: 'rgba(154,106,30,.30)', canto2: 'rgba(27,42,32,.12)', sep: 'rgba(27,42,32,.10)', bien: '#2F7D4A', mal: '#B23A2E', medio: '#A96F0C', sello: '#1F3B2C', selloT: '#F6EFE2', qrF: '#FFFFFF', qrT: '#1B2A20', marco: 'rgba(154,106,30,.22)', barra: 'rgba(31,59,44,.22)' } };
function dibujarTarjeta115(D, estilo, rev) { const T = TEMA115[estilo === 'dia' ? 'dia' : 'noche'], dia = estilo === 'dia';
  const hm = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const conHora = D.pesadas.filter(p => hm(p.h) != null), PL = D.porLote.length > 3 ? [...D.porLote.slice(0, 2), ['Otros ' + (D.porLote.length - 2) + ' lotes', D.porLote.slice(2).reduce((a, [, o]) => ({ kg: a.kg + o.kg, v: a.v + o.v, n: a.n + o.n }), { kg: 0, v: 0, n: 0 })]] : D.porLote;
  // ---- composición: cada bloque sabe su alto
  const W = 1080, M = 84, F = 28; const Y = {}; let yy = 0;
  Y.portada = F; Y.finPortada = rev ? 380 : 660; yy = Y.finPortada + 40;
  Y.valor = yy; const vh = 500; yy += vh + 156;
  Y.ind = yy; yy += 60 + 360 + 90;
  if (conHora.length >= 2) { Y.jor = yy; yy += 60 + 210 + 40; }
  Y.lote = yy; yy += 40 + 58 * PL.length + 60;
  Y.liq = yy; yy += 60 + 230 + 64;
  if (D.dias.length >= 2) { Y.dias = yy; yy += 60 + 190 + 30; }
  Y.talon = yy + 20; const H = Y.talon + 300;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Geist, system-ui, sans-serif';
  const ls = v => { if ('letterSpacing' in g) g.letterSpacing = (v || 0) + 'px'; };
  const txt = (t, x, y, font, col, al, sp) => { g.font = font; g.fillStyle = col; g.textAlign = al || 'left'; ls(sp); g.fillText(t, x, y); ls(0); };
  const ancho = (t, font, sp) => { g.font = font; ls(sp); const w = g.measureText(t).width; ls(0); return w; };
  const ajusta = (t, font, max) => { g.font = font; let s2 = String(t); while (g.measureText(s2).width > max && s2.length > 3) s2 = s2.slice(0, -2) + '…'; return s2; };
  const encaja = (t, peso, fam, max, desde, hasta) => { let f = desde; while (ancho(t, peso + ' ' + f + 'px ' + fam) > max && f > hasta) f -= 2; return peso + ' ' + f + 'px ' + fam; };
  const caja = (x, y, w, h, r, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  const linea = (x1, y1, x2, y2, col, lw, dash) => { g.save(); g.strokeStyle = col; g.lineWidth = lw || 1.5; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
  const grad = (y0, y1, cs) => { const gg = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => gg.addColorStop(i / (cs.length - 1), c)); return gg; };
  const oroTxt = (t, x, y, font, al, h) => { g.font = font; g.textAlign = al || 'left'; const gg = g.createLinearGradient(0, y - (h || 80), 0, y + 6); gg.addColorStop(0, T.oroG[0]); gg.addColorStop(1, T.oroG[1]); g.fillStyle = gg; g.fillText(t, x, y); };
  const sombra = on => { if (on) { g.shadowColor = dia ? 'rgba(70,52,20,.14)' : 'rgba(0,0,0,.40)'; g.shadowBlur = 44; g.shadowOffsetY = 16; } else { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; } };
  let sem = 17; const rnd = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
  const fondoFuera = dia ? '#E7DECB' : '#060C09';
  const tit = (t, y, der) => { txt(t, M, y, '600 20px ' + SANS, T.oro, 'left', 6); const w = ancho(t, '600 20px ' + SANS, 6); const wd = der ? ancho(der, 'italic 400 24px ' + SERIF) + 18 : 0; if (der) txt(der, W - M, y + 1, 'italic 400 24px ' + SERIF, T.suave, 'right'); linea(M + w + 18, y - 7, W - M - wd, y - 7, T.sep, 1.2); };
  // ---- pliego: fondo exterior, tarjeta con muescas de talón
  g.fillStyle = fondoFuera; g.fillRect(0, 0, W, H);
  const yPerf = Y.talon; g.save(); g.beginPath(); g.roundRect(F, F, W - 2 * F, H - 2 * F, 34); g.clip();
  g.fillStyle = grad(0, H, T.fondo); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = dia ? 'rgba(90,64,24,.028)' : 'rgba(255,255,255,.018)'; g.fillRect(rnd() * W, rnd() * H, 1.2, 1.2); }
  // ---- portada: cielo, astro, cordillera, curvas de nivel y rama de café
  const PH = Y.finPortada; const dN = rev ? -270 : 0; g.save(); g.beginPath(); g.rect(0, 0, W, PH); g.clip(); if (rev) { g.lineWidth = 1.1; for (let k = 0; k < 9; k++) { g.strokeStyle = T.canto2; g.globalAlpha = .5 + k * .05; g.beginPath(); for (let x = 0; x <= W; x += 10) { const y = 150 + k * 26 - 34 * Math.sin(x / 190 + k * .45) - 9 * Math.sin(x / 57 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1; } else {
  g.fillStyle = grad(F, PH, T.cielo); g.fillRect(0, 0, W, PH);
  const ax0 = 520, ay0 = 210; const halo = g.createRadialGradient(ax0, ay0, 8, ax0, ay0, 340); halo.addColorStop(0, dia ? 'rgba(255,212,135,.75)' : 'rgba(241,213,154,.30)'); halo.addColorStop(.3, dia ? 'rgba(255,212,135,.20)' : 'rgba(241,213,154,.07)'); halo.addColorStop(1, 'rgba(241,213,154,0)'); g.fillStyle = halo; g.fillRect(0, 0, W, PH);
  if (T.estrellas) for (let i = 0; i < 120; i++) { const sx = rnd() * W, sy = rnd() * 320 + 30, r = rnd() * 1.5 + .3; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fillStyle = `rgba(246,239,226,${.2 + rnd() * .55})`; g.fill(); }
  g.beginPath(); g.arc(ax0, ay0, dia ? 48 : 40, 0, Math.PI * 2); g.fillStyle = dia ? 'rgba(255,224,156,.96)' : 'rgba(246,232,200,.94)'; g.fill();
  if (!dia) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(ax0 + 17, ay0 - 11, 35, 0, Math.PI * 2); g.globalAlpha = .62; g.fill(); g.restore(); }
  const sierra = (base, amp, f1, f2, ph, col, nb) => { g.beginPath(); g.moveTo(0, PH + 40); for (let x = 0; x <= W; x += 6) g.lineTo(x, base - amp * (.55 * Math.sin(x / f1 + ph) + .3 * Math.sin(x / f2 + ph * 2.1) + .15 * Math.sin(x / 31 + ph))); g.lineTo(W, PH + 40); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = dia ? 'rgba(255,253,246,.45)' : 'rgba(241,213,154,.18)'; g.lineWidth = 1.4; g.stroke();
    if (nb) { const ng = g.createLinearGradient(0, base - amp * .4, 0, base + 70); ng.addColorStop(0, 'rgba(0,0,0,0)'); ng.addColorStop(.6, T.niebla); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.fillRect(0, base - amp * .4, W, amp + 110); } };
  sierra(350, 74, 200, 83, 1.3, T.sierra[0], true); sierra(440, 66, 150, 61, 2.6, T.sierra[1], true); sierra(540, 54, 120, 47, .4, T.sierra[2], false);
  g.lineWidth = 1.1; for (let k = 0; k < 7; k++) { g.strokeStyle = dia ? `rgba(154,106,30,${.09 + k * .02})` : `rgba(241,213,154,${.06 + k * .014})`; g.beginPath(); for (let x = 0; x <= W; x += 10) { const y = 500 + k * 19 - 30 * Math.sin(x / 170 + k * .5) - 8 * Math.sin(x / 53 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const vel = g.createLinearGradient(0, 230, 0, PH); vel.addColorStop(0, 'rgba(0,0,0,0)'); vel.addColorStop(1, dia ? 'rgba(18,36,25,.66)' : 'rgba(5,12,8,.64)'); g.fillStyle = vel; g.fillRect(0, 230, W, PH);
  // rama de café que entra por la derecha: hojas con nervadura y racimos de cereza
  const hoja = (x, y, L2, a, tono) => { g.save(); g.translate(x, y); g.rotate(a); const gl = g.createLinearGradient(0, -L2 * .2, L2, L2 * .2); gl.addColorStop(0, tono[0]); gl.addColorStop(1, tono[1]); g.fillStyle = gl; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L2 * .3, -L2 * .30, L2 * .78, -L2 * .26, L2, 0); g.bezierCurveTo(L2 * .78, L2 * .22, L2 * .3, L2 * .28, 0, 0); g.fill();
    g.strokeStyle = dia ? 'rgba(232,240,214,.55)' : 'rgba(241,213,154,.32)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L2 * .5, -L2 * .03, L2 * .97, 0); g.stroke(); g.lineWidth = 1; for (let i = 1; i < 6; i++) { const t = i / 6.5; g.beginPath(); g.moveTo(L2 * t, -L2 * .015); g.lineTo(L2 * (t + .1), -L2 * .16 * (1 - t * .5)); g.moveTo(L2 * t, L2 * .01); g.lineTo(L2 * (t + .1), L2 * .14 * (1 - t * .5)); g.stroke(); } g.restore(); };
  const cereza = (x, y, r, tipo) => { const c = tipo === 'roja' ? ['#E35A43', '#9E2A22'] : tipo === 'pinton' ? ['#E8A04A', '#B5562A'] : ['#A9C27A', '#5E7E3C']; const gc = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gc.addColorStop(0, c[0]); gc.addColorStop(1, c[1]); g.fillStyle = gc; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.ellipse(x - r * .35, y - r * .38, r * .28, r * .18, -.6, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(40,20,10,.45)'; g.beginPath(); g.arc(x + r * .1, y + r * .72, r * .14, 0, Math.PI * 2); g.fill(); };
  { const tv = dia ? ['#3F6B4A', '#22412E'] : ['#2F5A3F', '#16301F'], tv2 = dia ? ['#5C8A62', '#2E5139'] : ['#3B6A4A', '#1C3A27']; g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
    const P0 = [W + 20, 300], P1 = [940, 336], P2 = [860, 404], P3 = [756, 432]; const bz = t => { const u = 1 - t; return [u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]]; };
    g.strokeStyle = dia ? '#6A4E2E' : '#4A3622'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P0); g.bezierCurveTo(...P1, ...P2, ...P3); g.stroke();
    [[.12, -1.95, 132, tv], [.2, 1.35, 140, tv2], [.42, -2.25, 130, tv2], [.5, 1.05, 128, tv], [.72, -2.6, 112, tv], [.8, .75, 104, tv2], [.98, 2.7, 80, tv]].forEach(([t, a, L2, tn]) => { const [x, y] = bz(t); hoja(x, y, L2, a, tn); });
    g.shadowBlur = 10; g.shadowOffsetY = 4;
    [[.3, ['roja', 'roja', 'pinton', 'roja', 'verde']], [.62, ['roja', 'pinton', 'roja', 'verde']], [.9, ['verde', 'roja', 'pinton']]].forEach(([t, ts]) => { const [x, y] = bz(t); ts.forEach((tp, i) => { const an = -1.1 + i * .62, rr = 13 + (i % 2) * 2; cereza(x + Math.cos(an) * 20 - 4, y + 16 + Math.sin(an) * 12 + i * 2, rr, tp); }); });
    g.restore(); }
  } g.restore();
  { const lg = g.createLinearGradient(F, 0, W - F, 0); lg.addColorStop(0, 'rgba(227,185,103,0)'); lg.addColorStop(.5, 'rgba(227,185,103,.9)'); lg.addColorStop(1, 'rgba(227,185,103,0)'); g.fillStyle = lg; g.fillRect(F, PH - 1, W - 2 * F, 2); }
  // ---- encabezado
  const cab = dia || rev ? T.tinta : '#F7F0E3', cabS = dia ? 'rgba(27,42,32,.64)' : 'rgba(246,239,226,.66)', cabO = dia ? '#8A5E18' : '#F1D59A';
  g.save(); g.translate(M + 16, 112); g.rotate(.5); const gb = g.createLinearGradient(-18, -24, 18, 24); gb.addColorStop(0, '#F3D693'); gb.addColorStop(1, '#A87A2F'); g.fillStyle = gb; g.beginPath(); g.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = dia ? '#F7EBD2' : '#16291F'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(1, -21); g.bezierCurveTo(-8, -7, 8, 7, -1, 21); g.stroke(); g.restore();
  txt(ajusta(D.finca.toUpperCase(), '600 28px ' + SANS, 420), M + 50, 110, '600 28px ' + SANS, cabO, 'left', 7);
  if (D.lugar) txt(ajusta(D.lugar, '500 21px ' + SANS, 420), M + 50, 142, '500 21px ' + SANS, cabS, 'left', 1);
  txt(diaTxt32(D.fecha).replace(/^./, c => c.toUpperCase()), W - M, 110, 'italic 400 34px ' + SERIF, cab, 'right');
  txt(D.fecha.slice(0, 4) + (D.sem ? '  ·  semana ' + D.sem : ''), W - M, 142, '500 21px ' + SANS, cabS, 'right', 1);
  // marcas de registro en las esquinas de la portada
  [[F + 30, F + 30, 1, 1], [W - F - 30, F + 30, -1, 1]].forEach(([x, y, sx, sy]) => { linea(x, y, x + 22 * sx, y, cabS, 1.2); linea(x, y, x, y + 22 * sy, cabS, 1.2); });
  // ---- nombre y distintivos
  g.save(); g.shadowColor = 'rgba(6,14,9,.5)'; g.shadowBlur = 20;
  if (rev) g.shadowColor = 'transparent'; txt(rev ? 'DETALLE DE LA LIQUIDACIÓN' : 'COMPROBANTE DE RECOLECCIÓN', M, 470 + dN, '600 22px ' + SANS, rev ? T.oro : '#F1D59A', 'left', 7);
  let nomV = D.x.p.nombre; { const MAXN = W - 2 * M; const pw = nomV.trim().split(/\s+/); let f = encaja(nomV, '400', SERIF, MAXN, 124, 84); if (ancho(nomV, f) > MAXN && pw.length >= 3) { nomV = pw[0] + ' ' + pw[pw.length >= 4 ? pw.length - 2 : pw.length - 1]; f = encaja(nomV, '400', SERIF, MAXN, 124, 70); } txt(ajusta(nomV, f, MAXN), M - 4, 566 + dN, f, rev ? T.tinta : '#FBF6EC'); }
  g.restore();
  let cx = M; const chips = [D.cod, D.ciclo, D.cond && D.cond !== 'Normal' ? D.cond : ''].filter(Boolean);
  const pues = D.nPers > 1 && D.puesto <= 3 ? (D.puesto === 1 ? 'Mejor del día' : 'Puesto ' + D.puesto + ' de ' + D.nPers) : '';
  if (pues) { const w = ancho(pues, '600 20px ' + SANS, 1) + 34; caja(cx, 594 + dN, w, 40, 20, '#E3B967'); txt(pues, cx + 17, 621 + dN, '600 20px ' + SANS, '#1A140B', 'left', 1); cx += w + 10; }
  chips.forEach(t => { const w = ancho(t, '500 20px ' + SANS) + 32; if (cx + w > W - M) return; caja(cx, 594 + dN, w, 40, 20, rev ? T.vidrio : 'rgba(255,248,236,.10)', rev ? T.canto : 'rgba(241,213,154,.48)', 1.3); txt(t, cx + 16, 621 + dN, '500 20px ' + SANS, rev ? T.tinta : 'rgba(251,246,236,.94)'); cx += w + 10; });
  // ---- panel de valor: la cuenta del día con fondo guilloché
  { const x = M - 14, y = Y.valor, w = W - 2 * M + 28, h = vh; sombra(true); caja(x, y, w, h, 34, dia ? '#FFFFFF' : '#13251B'); sombra(false);
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 34); g.clip();
    const gcx = x + w / 2, gcy = y + h * .66; g.lineWidth = .9; for (let k = 0; k < 26; k++) { g.strokeStyle = dia ? 'rgba(154,106,30,.045)' : 'rgba(241,213,154,.045)'; g.beginPath(); for (let t = 0; t <= Math.PI * 2 + .01; t += .012) { const rr = 190 + 34 * Math.cos(14 * t + k * .185); const px = gcx + rr * 2.1 * Math.cos(t), py = gcy + rr * .5 * Math.sin(t); t ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    for (let k = 0; k < 14; k++) { g.strokeStyle = dia ? 'rgba(31,59,44,.05)' : 'rgba(246,239,226,.035)'; g.beginPath(); for (let px = x; px <= x + w; px += 6) { const py = y + 30 + k * 30 + 9 * Math.sin(px / 38 + k * .9); px === x ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
    g.restore(); caja(x, y, w, h, 34, null, T.canto, 1.6); caja(x + 12, y + 12, w - 24, h - 24, 26, null, T.canto2, 1);
    const micro = ('STATE ORIGEN · ' + D.finca.toUpperCase() + ' · ' + D.fecha + ' · ' + (D.codigo || '') + ' · ').repeat(6); g.save(); g.beginPath(); g.rect(x + 40, y, w - 80, h); g.clip(); txt(micro, x + 40, y + 34, '500 11px ' + SANS, T.tenue, 'left', 2); txt(micro, x + 40, y + h - 24, '500 11px ' + SANS, T.tenue, 'left', 2); g.restore();
    const esKilo = D.modo === 'kilo' && D.vKilo > 0, mid = x + w / 2, c1 = x + 56, c2 = mid + 70;
    txt('CEREZA RECOLECTADA', c1, y + 92, '600 18px ' + SANS, T.tenue, 'left', 4);
    const kg = num(redondear(D.R.kg, 1)); const fk = encaja(kg, '300', SANS, mid - c1 - 140, 104, 64); txt(kg, c1 - 4, y + 196, fk, T.tinta, 'left', -3); txt('kg', c1 + ancho(kg, fk, -3) + 8, y + 196, '500 32px ' + SANS, T.suave);
    if (esKilo || D.modo === 'jornal') { const lab = esKilo ? 'VALOR DEL KILO' : 'VALOR DEL JORNAL', vv = fmt(esKilo ? D.vKilo : D.vJornal);
      txt(esKilo ? '×' : '·', mid + 4, y + 172, '400 60px ' + SERIF, T.oro, 'center');
      txt(lab, c2, y + 92, '600 18px ' + SANS, T.tenue, 'left', 4); const fv = encaja(vv, '400', SERIF, x + w - 56 - c2, 104, 60); txt(vv, c2, y + 192, fv, T.tinta); txt(esKilo ? 'por kilo de cereza' : 'por día trabajado', c2, y + 230, 'italic 400 25px ' + SERIF, T.suave); }
    else { txt('MODALIDAD', c2, y + 92, '600 18px ' + SANS, T.tenue, 'left', 4); txt(D.tarifa || 'Nómina', c2, y + 180, '400 54px ' + SERIF, T.tinta); }
    // signo igual en medallón
    const ey = y + 268; linea(x + 56, ey, mid - 44, ey, T.canto, 1.3); linea(mid + 44, ey, x + w - 56, ey, T.canto, 1.3);
    g.beginPath(); g.arc(mid, ey, 30, 0, Math.PI * 2); g.fillStyle = dia ? '#FBF4E4' : '#1B3125'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = T.canto; g.stroke(); txt('=', mid, ey + 16, '400 46px ' + SERIF, T.oro, 'center');
    txt(D.alim > 0 ? 'GANÓ HOY · CON ALIMENTACIÓN' : 'GANÓ HOY', mid, y + 336, '600 19px ' + SANS, T.tenue, 'center', 6);
    const val = fmt(D.R.valor); const fvv = encaja(val, '400', SERIF, w - 160, 118, 80); oroTxt(val, mid, y + 448, fvv, 'center', 100);
  }
  // participación en la finca, bajo el panel
  { const y = Y.valor + vh + 40; if (D.totFinca > 0 && D.nPers > 1) { const p = D.R.kg / D.totFinca, bx = M, bw = W - 2 * M; caja(bx, y, bw, 6, 3, T.sep); const gg = g.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, T.oroG[1]); gg.addColorStop(1, T.oroG[0]); caja(bx, y, Math.max(8, bw * p), 6, 3, gg); g.beginPath(); g.arc(bx + Math.max(8, bw * p), y + 3, 8, 0, Math.PI * 2); g.fillStyle = T.oroG[0]; g.fill();
      const np = D.R.rs.reduce((s2, r) => s2 + Math.max(1, (r.pesadas || []).length), 0); txt('Aportó el ' + num(redondear(p * 100, 0)) + ' % de los ' + num(Math.round(D.totFinca)) + ' kg de la finca hoy', bx, y + 36, '500 20px ' + SANS, T.suave); txt(np + (np === 1 ? ' pesada' : ' pesadas') + '  ·  ' + D.nPers + ' recolectores', bx + bw, y + 36, '500 20px ' + SANS, T.tenue, 'right'); } }
  // ---- indicadores: anillos concéntricos y su lectura
  { const y = Y.ind; tit('INDICADORES DEL DÍA', y); const ccx = M + 168, ccy = y + 60 + 178;
    const pc = D.prom ? D.R.kg / D.prom : null, rk = D.est && D.kgh != null ? D.kgh / D.est.opt : null, hj = D.R.horas ? D.R.horas / 8 : null;
    const AN = [[150, pc, T.oro], [118, rk, D.franja === 'Bajo' ? T.mal : D.franja === 'Bajo-óptimo' ? T.medio : T.bien], [86, hj, dia ? '#5C7FA0' : '#9DB9D4']];
    AN.forEach(([r, v, c]) => { g.lineCap = 'round'; g.lineWidth = 20; g.strokeStyle = T.sep; g.beginPath(); g.arc(ccx, ccy, r, 0, Math.PI * 2); g.stroke(); if (v == null) return; const f2 = Math.min(1, v); g.strokeStyle = c; g.beginPath(); g.arc(ccx, ccy, r, -Math.PI / 2, -Math.PI / 2 + Math.max(.02, f2) * Math.PI * 2); g.stroke();
      if (v > 1) { g.save(); g.shadowColor = c; g.shadowBlur = 16; g.beginPath(); g.arc(ccx, ccy - r, 6, 0, Math.PI * 2); g.fillStyle = dia ? '#FFFFFF' : '#F7F0E3'; g.fill(); g.restore(); } });
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = 168, r2 = i % 5 ? 174 : 182; linea(ccx + Math.cos(a) * r1, ccy + Math.sin(a) * r1, ccx + Math.cos(a) * r2, ccy + Math.sin(a) * r2, T.canto2, i % 5 ? 1 : 1.6); }
    txt(num(redondear(D.R.kg, 1)), ccx, ccy + 14, encaja(num(redondear(D.R.kg, 1)), '400', SERIF, 110, 60, 36), T.tinta, 'center'); txt('kg hoy', ccx, ccy + 44, '500 18px ' + SANS, T.tenue, 'center');
    const lx = M + 384, filas = [
      [T.oro, 'FRENTE A SU PROMEDIO', pc != null ? ((pc >= 1 ? '+' : '−') + num(redondear(Math.abs(pc - 1) * 100, 0)) + ' %') : 'Primer día', pc != null ? 'promedio de ' + D.dias.filter(d => d[0] < D.fecha).length + ' días: ' + num(Math.round(D.prom)) + ' kg' : 'aún no hay días anteriores', pc == null ? T.oroT : pc >= 1 ? T.bien : T.mal],
      [AN[1][2], 'RENDIMIENTO', D.kgh != null ? num(redondear(D.kgh, 1)) + ' kg/h' : '—', (D.franja || 'Sin horas registradas') + (D.est ? '  ·  estándar ' + num(D.est.opt) + ' kg/h' : ''), T.tinta],
      [AN[2][2], 'JORNADA', D.R.horas ? num(redondear(D.R.horas, 1)) + ' horas' : '—', D.ini && D.fin ? D.ini + ' a ' + D.fin + (D.pausa ? '  ·  pausa ' + num(D.pausa) + ' min' : '') : 'horario sin registrar', T.tinta],
      [T.suave, 'PERGAMINO ESTIMADO', num(redondear(D.R.kg / D.factor, 1)) + ' kg', '≈ ' + num(redondear(D.R.kg / D.factor / 12.5, 1)) + ' @  ·  factor ' + num(D.factor) + (D.verdes != null ? '  ·  verdes ' + num(redondear(D.verdes, 1)) + ' %' : ''), T.tinta]];
    filas.forEach(([c, l, v, s2, cv2], i) => { const fy = y + 60 + 22 + i * 90; g.beginPath(); g.arc(lx + 8, fy + 22, 8, 0, Math.PI * 2); g.fillStyle = c; g.fill(); txt(l, lx + 30, fy + 29, '600 16px ' + SANS, T.tenue, 'left', 3);
      const vf = '300 40px ' + SANS; txt(v, W - M, fy + 34, vf, cv2, 'right', -.5); txt(ajusta(s2, '500 19px ' + SANS, W - M - lx - 30), lx + 30, fy + 64, '500 19px ' + SANS, T.suave); if (i < 3) linea(lx + 30, fy + 84, W - M, fy + 84, T.sep, 1); }); }
  // ---- jornada en el tiempo
  if (Y.jor) { const y = Y.jor; tit('LA JORNADA, PESADA POR PESADA', y, D.ini && D.fin ? D.ini + ' a ' + D.fin : ''); const t0 = Math.min(hm(D.ini) ?? 1e9, ...conHora.map(p => hm(p.h))), t1 = Math.max(hm(D.fin) ?? 0, ...conHora.map(p => hm(p.h)));
    const lx = M + 20, lw = W - 2 * M - 40, ly = y + 60 + 150, mk = Math.max(...conHora.map(p => p.kg), 1), X = m => lx + (m - t0) / ((t1 - t0) || 1) * lw;
    caja(lx - 14, ly - 9, lw + 28, 18, 9, T.sep); const gt = g.createLinearGradient(lx, 0, lx + lw, 0); gt.addColorStop(0, T.canto2); gt.addColorStop(1, T.canto); caja(lx - 14, ly - 9, lw + 28, 18, 9, gt);
    for (let h = Math.ceil(t0 / 60) * 60; h <= t1; h += 60) { const px = X(h); linea(px, ly + 14, px, ly + 22, T.tenue, 1.2); txt(String(h / 60).padStart(2, '0'), px, ly + 46, '500 17px ' + SANS, T.tenue, 'center'); }
    let prev = -1e9; conHora.forEach(p => { const px = X(hm(p.h)), hh2 = 34 + p.kg / mk * 74; linea(px, ly - 9, px, ly - hh2, T.oro, 2); g.beginPath(); g.arc(px, ly - hh2, 9, 0, Math.PI * 2); g.fillStyle = T.oro; g.fill(); g.beginPath(); g.arc(px, ly - hh2, 15, 0, Math.PI * 2); g.strokeStyle = T.canto; g.lineWidth = 1.2; g.stroke();
      const cerca = px - prev < 96; txt(num(redondear(p.kg, 1)) + ' kg', px, ly - hh2 - 26, '600 21px ' + SANS, T.tinta, 'center'); if (!cerca) txt(p.h, px, ly - hh2 - 52, '500 17px ' + SANS, T.tenue, 'center'); prev = px; }); }
  // ---- detalle por lote
  { let y = Y.lote; tit('DETALLE POR LOTE', y); y += 14; PL.forEach(([lote, o]) => { y += 58; txt(ajusta(lote + (o.pase ? '  ·  pase ' + o.pase : ''), '500 28px ' + SANS, 400), M, y, '500 28px ' + SANS, T.tinta); txt(o.n + (o.n === 1 ? ' pesada' : ' pesadas'), 628, y, '500 20px ' + SANS, T.tenue, 'right'); txt(num(redondear(o.kg, 1)) + ' kg', 806, y, '500 28px ' + SANS, T.suave, 'right'); txt(fmt(o.v), W - M, y, '600 28px ' + SANS, T.tinta, 'right'); linea(M, y + 22, W - M, y + 22, T.sep, 1.1); }); }
  // ---- liquidación tipo libro mayor, con puntos guía
  { const y = Y.liq; tit('ESTADO DE CUENTA', y); const fila = (l, s2, v, yy2, fuerte) => { const fl = fuerte ? '500 30px ' + SANS : '500 26px ' + SANS; txt(l, M, yy2, fl, T.tinta); const wl = ancho(l, fl); if (s2) txt(s2, M + wl + 14, yy2, 'italic 400 24px ' + SERIF, T.tenue); const wv = fuerte ? ancho(v, '600 40px ' + SANS) : ancho(v, '500 28px ' + SANS); const x0 = M + wl + (s2 ? ancho(s2, 'italic 400 24px ' + SERIF) + 14 : 0) + 18, x1 = W - M - wv - 18;
      g.fillStyle = T.tenue; for (let px = x0; px < x1; px += 12) { g.beginPath(); g.arc(px, yy2 - 7, 1.4, 0, Math.PI * 2); g.fill(); } if (fuerte) oroTxt(v, W - M, yy2 + 4, '600 40px ' + SANS, 'right', 40); else txt(v, W - M, yy2, '500 28px ' + SANS, T.tinta, 'right'); };
    fila('Ganado sin liquidar', D.R.dias + (D.R.dias === 1 ? ' día' : ' días') + ', ' + num(redondear(D.R.kgAc, 1)) + ' kg', fmt(D.R.bruto), y + 84);
    fila('Anticipos y préstamos', 'se descuentan', D.R.ant ? '−' + fmt(D.R.ant) : '$0', y + 144);
    linea(M, y + 178, W - M, y + 178, T.canto, 1.2); linea(M, y + 184, W - M, y + 184, T.canto, 1.2);
    fila('Neto a su favor', 'a la fecha', fmt(D.R.neto), y + 246, true); }
  // ---- últimos días
  if (Y.dias) { const y = Y.dias; tit('SUS ÚLTIMOS DÍAS', y, D.prom ? 'promedio ' + num(Math.round(D.prom)) + ' kg' : ''); const bx = M, bw = W - 2 * M, by = y + 60 + 120, bh = 86, mx = Math.max(...D.dias.map(d => d[1]), 1), n = D.dias.length, w = Math.min(62, bw / n - 38);
    if (D.prom) { const yp = by - D.prom / mx * bh; linea(bx, yp, bx + bw, yp, T.canto, 1.4, [4, 8]); }
    D.dias.forEach(([f, k], i) => { const cxx = bx + (i + .5) * bw / n, h2 = Math.max(6, k / mx * bh), hoy = f === D.fecha; const gb2 = g.createLinearGradient(0, by - h2, 0, by); gb2.addColorStop(0, hoy ? T.oroG[0] : T.barra); gb2.addColorStop(1, hoy ? T.oroG[1] : T.sep); g.fillStyle = gb2; g.beginPath(); g.roundRect(cxx - w / 2, by - h2, w, h2, [10, 10, 3, 3]); g.fill();
      txt(num(Math.round(k)), cxx, by - h2 - 12, (hoy ? '600 ' : '500 ') + '20px ' + SANS, hoy ? T.oroT : T.suave, 'center');
      txt(DIAS_LARGOS[(parseFecha(f).getUTCDay() + 6) % 7].slice(0, 3).toLowerCase() + ' ' + parseFecha(f).getUTCDate(), cxx, by + 34, (hoy ? '600 ' : '500 ') + '19px ' + SANS, hoy ? T.oroT : T.tenue, 'center'); }); }
  g.restore();
  // ---- perforación del talón
  g.save(); g.setLineDash([2, 12]); g.lineCap = 'round'; g.strokeStyle = T.canto; g.lineWidth = 3; g.beginPath(); g.moveTo(F + 34, yPerf); g.lineTo(W - F - 34, yPerf); g.stroke(); g.restore();
  // marco
  g.save(); g.beginPath(); g.roundRect(F, F, W - 2 * F, H - 2 * F, 34); g.strokeStyle = T.marco; g.lineWidth = 1.6; g.stroke(); g.restore();
  [F, W - F].forEach(nx => { g.beginPath(); g.arc(nx, yPerf, 24, 0, Math.PI * 2); g.fillStyle = fondoFuera; g.fill(); g.beginPath(); g.arc(nx, yPerf, 24, nx === F ? -Math.PI / 2 : Math.PI / 2, nx === F ? Math.PI / 2 : Math.PI * 1.5); g.strokeStyle = T.marco; g.lineWidth = 1.6; g.stroke(); });
  // ---- talón: código verificable, monograma y firma
  { const y = yPerf + 54; let qx = M; try { const Q = D.codigo && typeof qrMatriz32 === 'function' ? qrMatriz32(D.codigo) : null; if (Q) { const sz = 150, c = sz / Q.n; caja(M - 12, y - 12, sz + 24, sz + 24, 16, T.qrF, T.canto2, 1); g.fillStyle = T.qrT; for (let r = 0; r < Q.n; r++) for (let k = 0; k < Q.n; k++) if (Q.d(r, k)) g.fillRect(M + k * c, y + r * c, Math.ceil(c), Math.ceil(c)); qx = M + sz + 44; } } catch (e) {}
    txt('N.º DE REGISTRO', qx, y + 22, '600 16px ' + SANS, T.tenue, 'left', 4); txt(ajusta(D.codigo || D.cod || '', '600 24px ' + SANS, W - M - 190 - qx), qx, y + 56, '600 24px ' + SANS, T.tinta, 'left', 1);
    const ah = new Date(); txt('Emitido el ' + ah.getDate() + ' ' + MESES[ah.getMonth()].slice(0, 3).toLowerCase() + ' ' + ah.getFullYear() + ' a las ' + String(ah.getHours()).padStart(2, '0') + ':' + String(ah.getMinutes()).padStart(2, '0'), qx, y + 92, '500 19px ' + SANS, T.suave);
    txt('Si ve alguna diferencia, responda este mensaje.', qx, y + 124, 'italic 400 23px ' + SERIF, T.suave);
    const mx2 = W - M - 64, my2 = y + 62; const ra = g.createLinearGradient(mx2 - 64, my2 - 64, mx2 + 64, my2 + 64); ra.addColorStop(0, T.oroG[0]); ra.addColorStop(1, T.oroG[1]); g.beginPath(); g.arc(mx2, my2, 62, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = ra; g.stroke(); g.beginPath(); g.arc(mx2, my2, 52, 0, Math.PI * 2); g.lineWidth = 1; g.strokeStyle = T.canto; g.stroke();
    oroTxt(iniciales(nomV), mx2, my2 + 20, '400 56px ' + SERIF, 'center', 50);
    oroTxt('State Origen', W - M, y + 172, 'italic 400 32px ' + SERIF, 'right', 30); }
  return cv; }
/* Anverso de gala: paisaje cafetero ilustrado, el nombre y lo ganado en dorado */
function anverso115(D, estilo) { const dia = estilo === 'dia', W = 1080, H = 1500, F = 36, SC = 800;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Geist, system-ui, sans-serif';
  const ls = v => { if ('letterSpacing' in g) g.letterSpacing = (v || 0) + 'px'; };
  const txt = (t, x, y, font, col, al, sp) => { g.font = font; g.fillStyle = col; g.textAlign = al || 'left'; ls(sp); g.fillText(t, x, y); ls(0); };
  const ancho = (t, font, sp) => { g.font = font; ls(sp); const w = g.measureText(t).width; ls(0); return w; };
  const encaja = (t, peso, fam, max, desde, hasta, sp) => { let f = desde; while (ancho(t, peso + ' ' + f + 'px ' + fam, sp) > max && f > hasta) f -= 2; return peso + ' ' + f + 'px ' + fam; };
  const linea = (x1, y1, x2, y2, col, lw) => { g.strokeStyle = col; g.lineWidth = lw || 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  let sem = 29; const rnd = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
  const P = dia ? { cielo: ['#F4DDB2', '#F6E9CF', '#EEF0E2', '#DCE5D3'], capas: ['#C9D3C0', '#AFC0A9', '#8FA78E', '#6F8D74', '#4F7059', '#355640'], niebla: 'rgba(255,252,243,.34)', base: '#F6F0E4', base2: '#EFE6D3', tinta: '#1B2A20', suave: 'rgba(27,42,32,.66)', tenue: 'rgba(27,42,32,.46)', oro: ['#E6C27A', '#B8862F', '#7A5214', '#C99A45', '#8C6020'], fil: 'rgba(138,94,24,.55)', fil2: 'rgba(138,94,24,.22)', astro: 'rgba(255,226,160,.98)', halo: 'rgba(255,208,128,' }
    : { cielo: ['#07110C', '#0C1C15', '#13291E', '#1C3627'], capas: ['#22392C', '#1E3528', '#1A3023', '#162A1F', '#12241A', '#0D1D14'], niebla: 'rgba(200,218,196,.10)', base: '#0D1A13', base2: '#0A140F', tinta: '#F7F0E3', suave: 'rgba(246,239,226,.70)', tenue: 'rgba(246,239,226,.48)', oro: ['#FBE7B4', '#E3B967', '#A8772C', '#F1D59A', '#C9973F'], fil: 'rgba(241,213,154,.55)', fil2: 'rgba(241,213,154,.20)', astro: 'rgba(246,232,200,.96)', halo: 'rgba(241,213,154,' };
  const oro = (x0, y0, x1, y1) => { const gg = g.createLinearGradient(x0, y0, x1, y1); [0, .28, .52, .74, 1].forEach((s2, i) => gg.addColorStop(s2, P.oro[[0, 1, 2, 3, 4][i]])); return gg; };
  // ---- base y cielo
  g.fillStyle = P.base; g.fillRect(0, 0, W, H);
  { const gc = g.createLinearGradient(0, 0, 0, SC); P.cielo.forEach((c, i) => gc.addColorStop(i / (P.cielo.length - 1), c)); g.fillStyle = gc; g.fillRect(0, 0, W, SC); }
  const ax = 690, ay = 250; { const h = g.createRadialGradient(ax, ay, 10, ax, ay, 520); h.addColorStop(0, P.halo + (dia ? '.85)' : '.30)')); h.addColorStop(.22, P.halo + (dia ? '.30)' : '.08)')); h.addColorStop(1, P.halo + '0)'); g.fillStyle = h; g.fillRect(0, 0, W, SC); }
  if (!dia) { g.save(); g.translate(W * .5, 260); g.rotate(-.32); const vl = g.createLinearGradient(0, -90, 0, 90); vl.addColorStop(0, 'rgba(210,220,230,0)'); vl.addColorStop(.5, 'rgba(210,220,230,.07)'); vl.addColorStop(1, 'rgba(210,220,230,0)'); g.fillStyle = vl; g.fillRect(-900, -90, 1800, 180); g.restore();
    for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * 520, r = rnd() < .94 ? rnd() * 1.1 + .3 : rnd() * 1.6 + 1.2; g.fillStyle = `rgba(246,239,226,${.18 + rnd() * .6})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } }
  else { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -1.9 + i * .42; g.fillStyle = 'rgba(255,226,170,.035)'; g.beginPath(); g.moveTo(ax, ay); g.arc(ax, ay, 900, a, a + .12); g.closePath(); g.fill(); } g.restore(); }
  g.beginPath(); g.arc(ax, ay, dia ? 58 : 48, 0, Math.PI * 2); g.fillStyle = P.astro; g.fill();
  if (!dia) { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .7; g.beginPath(); g.arc(ax + 20, ay - 13, 42, 0, Math.PI * 2); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'destination-over'; g.restore(); }
  // ---- cordillera en seis planos con neblina y palmas de cera
  const cresta = (i, x) => { const b = [400, 446, 496, 548, 600, 660][i], a = [70, 64, 58, 52, 50, 46][i], s = i * 1.7 + .4; return b - a * (.5 * Math.sin(x / (260 - i * 22) + s) + .3 * Math.sin(x / (97 - i * 6) + s * 1.9) + .13 * Math.sin(x / 29 + s) + .07 * Math.sin(x / 11 + s * 3)); };
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, cresta(i, x)); g.lineTo(W, H); g.closePath(); const gc = g.createLinearGradient(0, cresta(i, W / 2) - 70, 0, SC); gc.addColorStop(0, P.capas[i]); gc.addColorStop(1, P.capas[Math.min(5, i + 1)]); g.fillStyle = gc; g.fill();
    if (i < 5) { const b = cresta(i, W / 2) + 40; const ng = g.createLinearGradient(0, b - 60, 0, b + 70); ng.addColorStop(0, 'rgba(0,0,0,0)'); ng.addColorStop(.55, P.niebla); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.fillRect(0, b - 60, W, 130); }
    if (i === 2) [[150, 1], [196, .85], [905, .95]].forEach(([px, s]) => { const by = cresta(i, px) + 6, hh = 120 * s; g.strokeStyle = P.capas[3]; g.lineWidth = 2.4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, by); g.quadraticCurveTo(px + 4, by - hh * .5, px + 2, by - hh); g.stroke(); g.lineWidth = 1.8 * s; for (let k = 0; k < 9; k++) { const an = -Math.PI / 2 + (k - 4) * .38, L = (26 + (k % 2) * 6) * s; g.beginPath(); g.moveTo(px + 2, by - hh); g.quadraticCurveTo(px + 2 + Math.cos(an) * L * .8, by - hh + Math.sin(an) * L * .8 - 6, px + 2 + Math.cos(an) * L * 1.25, by - hh + Math.sin(an) * L * .55 + 14); g.stroke(); } }); }
  // ---- ladera cafetera en primer plano: surcos con matas en perspectiva
  { const lad = x => 630 - 84 * Math.sin((x + 120) / 520) - 20 * Math.sin(x / 140); g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, lad(x)); g.lineTo(W, H); g.closePath(); const gl = g.createLinearGradient(0, 600, 0, SC); gl.addColorStop(0, dia ? '#557A55' : '#1A3424'); gl.addColorStop(1, dia ? '#2F5238' : '#0E2016'); g.fillStyle = gl; g.fill(); g.clip();
    for (let r = 0; r < 16; r++) { const off = 10 + Math.pow(r, 1.55) * 7.5, rr = 2.6 + r * .75, paso = 11 + r * 2.6, tilt = .07; for (let x = -20; x <= W + 20; x += paso) { const y = lad(x) + off + (x - W / 2) * tilt * (r / 16); const gm = g.createRadialGradient(x - rr * .3, y - rr * .4, rr * .1, x, y, rr); gm.addColorStop(0, dia ? '#86A876' : '#2F5A3C'); gm.addColorStop(1, dia ? '#33573A' : '#11281A'); g.fillStyle = gm; g.beginPath(); g.ellipse(x, y, rr * 1.25, rr, 0, 0, Math.PI * 2); g.fill(); if (r > 8 && rnd() < .16) { g.fillStyle = '#C8432F'; g.beginPath(); g.arc(x + rr * .3, y + rr * .1, Math.max(1.2, rr * .18), 0, Math.PI * 2); g.fill(); } } }
    g.restore(); }
  // ---- rama de café en primer plano, esquina superior derecha
  const hoja = (x, y, L2, a, tono) => { g.save(); g.translate(x, y); g.rotate(a); const gl = g.createLinearGradient(0, -L2 * .2, L2, L2 * .2); gl.addColorStop(0, tono[0]); gl.addColorStop(1, tono[1]); g.fillStyle = gl; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L2 * .3, -L2 * .3, L2 * .78, -L2 * .26, L2, 0); g.bezierCurveTo(L2 * .78, L2 * .22, L2 * .3, L2 * .28, 0, 0); g.fill();
    g.strokeStyle = dia ? 'rgba(232,240,214,.55)' : 'rgba(241,213,154,.30)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L2 * .5, -L2 * .03, L2 * .97, 0); g.stroke(); g.lineWidth = 1; for (let i = 1; i < 7; i++) { const t = i / 7.5; g.beginPath(); g.moveTo(L2 * t, -L2 * .015); g.lineTo(L2 * (t + .09), -L2 * .17 * (1 - t * .5)); g.moveTo(L2 * t, L2 * .01); g.lineTo(L2 * (t + .09), L2 * .15 * (1 - t * .5)); g.stroke(); } g.restore(); };
  const cereza = (x, y, r, tipo) => { const c = tipo === 'roja' ? ['#EC6A4E', '#9A2620'] : tipo === 'pinton' ? ['#EDAA52', '#B4542A'] : ['#B2C982', '#5C7C3A']; const gc = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gc.addColorStop(0, c[0]); gc.addColorStop(1, c[1]); g.fillStyle = gc; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.ellipse(x - r * .34, y - r * .38, r * .27, r * .17, -.6, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(40,20,10,.5)'; g.beginPath(); g.arc(x + r * .1, y + r * .72, r * .13, 0, Math.PI * 2); g.fill(); };
  { const tv = dia ? ['#3E6A49', '#1F3D2A'] : ['#2C553B', '#12291A'], tv2 = dia ? ['#5E8C63', '#2C4F37'] : ['#386547', '#173521']; g.save(); g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
    const P0 = [W + 30, 170], P1 = [960, 240], P2 = [880, 300], P3 = [760, 330]; const bz = t => { const u = 1 - t; return [u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]]; };
    g.strokeStyle = dia ? '#6A4E2E' : '#4A3622'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P0); g.bezierCurveTo(...P1, ...P2, ...P3); g.stroke();
    [[.06, -1.7, 170, tv], [.14, 1.45, 176, tv2], [.36, -2.2, 150, tv2], [.44, 1.15, 160, tv], [.66, -2.55, 128, tv], [.74, .85, 132, tv2], [.97, 2.85, 96, tv]].forEach(([t, a, L2, tn]) => { const [x, y] = bz(t); hoja(x, y, L2, a, tn); });
    g.shadowBlur = 12; g.shadowOffsetY = 5;
    [[.25, ['roja', 'roja', 'pinton', 'roja', 'roja', 'verde']], [.56, ['roja', 'pinton', 'roja', 'verde', 'roja']], [.86, ['verde', 'roja', 'pinton', 'roja']]].forEach(([t, ts]) => { const [x, y] = bz(t); ts.forEach((tp, i) => { const an = -1.25 + i * .55, rr = 16 + (i % 2) * 3; cereza(x + Math.cos(an) * 26 - 6, y + 20 + Math.sin(an) * 15 + i * 2, rr, tp); }); });
    g.restore(); }
  // ---- fundido del paisaje al papel
  { const fd = g.createLinearGradient(0, 600, 0, SC + 40); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, P.base); g.fillStyle = fd; g.fillRect(0, 600, W, SC + 40 - 600); g.fillStyle = P.base; g.fillRect(0, SC + 40, W, H); const pb = g.createLinearGradient(0, SC, 0, H); pb.addColorStop(0, P.base); pb.addColorStop(1, P.base2); g.fillStyle = pb; g.fillRect(0, SC + 40, W, H); }
  // viñeta y grano
  { const vg = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dia ? 'rgba(90,64,24,.16)' : 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = (rnd() < .5 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (dia ? .035 : .045) + ')'; g.fillRect(rnd() * W, rnd() * H, 1.2, 1.2); }
  // ---- marco de filete doble con esquinas
  g.strokeStyle = P.fil; g.lineWidth = 1.6; g.strokeRect(F, F, W - 2 * F, H - 2 * F); g.strokeStyle = P.fil2; g.lineWidth = 1; g.strokeRect(F + 10, F + 10, W - 2 * F - 20, H - 2 * F - 20);
  [[F, F], [W - F, F], [F, H - F], [W - F, H - F]].forEach(([x, y]) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = oro(-8, -8, 8, 8); g.fillRect(-7, -7, 14, 14); g.restore(); });
  // ---- encabezado
  const cab = dia ? '#1B2A20' : '#F7F0E3', cabS = dia ? 'rgba(27,42,32,.62)' : 'rgba(246,239,226,.66)';
  g.save(); g.translate(96, 112); g.rotate(.5); g.fillStyle = oro(-18, -24, 18, 24); g.beginPath(); g.ellipse(0, 0, 15, 21, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = dia ? '#F7EBD2' : '#0F1E16'; g.lineWidth = 3; g.beginPath(); g.moveTo(1, -19); g.bezierCurveTo(-7, -6, 7, 6, -1, 19); g.stroke(); g.restore();
  txt(D.finca.toUpperCase(), 128, 121, '600 25px ' + SANS, cab, 'left', 8);
  const fe = D.fecha.split('-'); txt(fe[2] + ' · ' + fe[1] + ' · ' + fe[0], W - 92, 121, '500 23px ' + SANS, cabS, 'right', 4);
  // ---- nombre y lo ganado
  const yN = SC + 40; txt('RECOLECCIÓN DEL ' + diaTxt32(D.fecha).toUpperCase(), W / 2, yN, '600 19px ' + SANS, P.oro[dia ? 2 : 1], 'center', 6);
  let nom = D.x.p.nombre; { const pw = nom.trim().split(/\s+/); let f = encaja(nom, 'italic 400', SERIF, W - 240, 96, 72); if (ancho(nom, f) > W - 240 && pw.length >= 3) { nom = pw[0] + ' ' + pw[pw.length >= 4 ? pw.length - 2 : pw.length - 1]; f = encaja(nom, 'italic 400', SERIF, W - 240, 96, 60); } txt(nom, W / 2, yN + 86, f, P.tinta, 'center'); }
  { const w0 = 120, y0 = yN + 120; linea(W / 2 - w0, y0, W / 2 - 14, y0, P.fil, 1.2); linea(W / 2 + 14, y0, W / 2 + w0, y0, P.fil, 1.2); g.save(); g.translate(W / 2, y0); g.rotate(Math.PI / 4); g.fillStyle = oro(-5, -5, 5, 5); g.fillRect(-4.5, -4.5, 9, 9); g.restore(); }
  { const val = fmt(D.R.valor), y0 = yN + 300; const f = encaja(val, '400', SERIF, W - 220, 212, 120, -2); g.font = f; ls(-2); const w = g.measureText(val).width; g.textAlign = 'center';
    g.fillStyle = dia ? 'rgba(80,52,10,.22)' : 'rgba(0,0,0,.55)'; g.fillText(val, W / 2 + 2, y0 + 4); g.fillStyle = oro(W / 2 - w / 2, y0 - 170, W / 2 + w / 2, y0 + 10); g.fillText(val, W / 2, y0);
    g.save(); g.globalCompositeOperation = dia ? 'source-atop' : 'source-atop'; g.restore(); ls(0); }
  { const y0 = yN + 372, esKilo = D.modo === 'kilo' && D.vKilo > 0; const a = num(redondear(D.R.kg, 1)) + ' kg de cereza', b = esKilo ? fmt(D.vKilo) + ' el kilo' : D.modo === 'jornal' ? 'jornal de ' + fmt(D.vJornal) : (D.tarifa || '');
    const fa = '300 36px ' + SANS, wa = ancho(a, fa), wb = ancho(b, fa), gap = 64, x0 = W / 2 - (wa + gap + wb) / 2; txt(a, x0, y0, fa, P.tinta); txt(esKilo ? '×' : '·', x0 + wa + gap / 2, y0 - 2, 'italic 400 44px ' + SERIF, P.oro[dia ? 2 : 1], 'center'); txt(b, x0 + wa + gap, y0, fa, P.tinta); }
  // ---- tres lecturas
  { const y0 = yN + 418; linea(96, y0, W - 96, y0, P.fil2, 1); const cw = (W - 192) / 3;
    const pc = D.prom ? D.R.kg / D.prom - 1 : null; const L = [['RENDIMIENTO', D.kgh != null ? num(redondear(D.kgh, 1)) + ' kg/h' : '—', D.franja || ''], ['FRENTE A SU PROMEDIO', pc != null ? (pc >= 0 ? '+' : '−') + num(redondear(Math.abs(pc) * 100, 0)) + ' %' : 'Primer día', pc != null ? 'de ' + num(Math.round(D.prom)) + ' kg' : ''], D.nPers > 1 && D.puesto <= 3 ? ['PUESTO EN LA FINCA', D.puesto + ' de ' + D.nPers, D.puesto === 1 ? 'el mejor del día' : 'entre ' + D.nPers + ' recolectores'] : ['JORNADA', D.R.horas ? num(redondear(D.R.horas, 1)) + ' h' : '—', D.ini && D.fin ? D.ini + ' a ' + D.fin : '']];
    L.forEach(([l, v, s2], i) => { const cx = 96 + cw * (i + .5); if (i) linea(96 + cw * i, y0 + 24, 96 + cw * i, y0 + 112, P.fil2, 1); txt(l, cx, y0 + 46, '600 15px ' + SANS, P.tenue, 'center', 3); txt(v, cx, y0 + 90, 'italic 400 40px ' + SERIF, P.tinta, 'center'); if (s2) txt(s2, cx, y0 + 116, '500 16px ' + SANS, P.tenue, 'center'); }); }
  txt('STATE ORIGEN  ·  DE LA FINCA A LA TAZA', W / 2, H - F - 28, '600 13px ' + SANS, P.tenue, 'center', 6);
  return cv; }
const estiloInicial115 = () => document.documentElement.getAttribute('data-sol95') === '1' ? 'dia' : 'noche';
async function caras115(D) { await fuentes115(); const e = TJ115.estilo || estiloInicial115(); const aBlob = cv => new Promise(r => cv.toBlob(b => r(b), 'image/png'));
  return { a: await aBlob(anverso115(D, e)), r: await aBlob(dibujarTarjeta115(D, e, true)) }; }
async function tarjetaBlob115(D) { return (await caras115(D)).a; }
const archivo115 = (D, cara) => 'Reporte ' + D.x.p.nombre.replace(/[^\p{L}\p{N} ]/gu, '') + ' ' + D.fecha + (cara === 'r' ? ' detalle' : '') + '.png';
async function tarjetasDia115(fecha, ids) { fecha = fecha || [...new Set(registros.map(r => r.fecha))].sort().pop(); if (!fecha) { toast('Aún no hay recolección registrada.', 'err'); return; }
  ids = ids || [...new Set(registros.filter(r => r.fecha === fecha).map(r => r.trabajadorId))];
  const L = ids.map(id => datosTarjeta115(id, fecha)).filter(Boolean); if (!L.length) { toast('No hay recolección de esas personas ese día.', 'err'); return; }
  TJ115.urls.forEach(u => URL.revokeObjectURL(u)); TJ115.urls = []; TJ115.L = L; TJ115.b = []; TJ115.cara = []; TJ115.estilo = TJ115.estilo || estiloInicial115();
  const ic = k => k === 'dia' ? '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const mo = typeof momento115 === 'function' ? momento115() : 'pesada';
  openModal(`<h3>Tarjetas del día</h3><div class="t115-est" role="radiogroup" aria-label="Estilo de la tarjeta">${[['dia', 'Día'], ['noche', 'Noche']].map(([k, t]) => `<button type="button" role="radio" aria-checked="${TJ115.estilo === k}" class="${TJ115.estilo === k ? 'on' : ''}" onclick="estilo115('${k}')">${ic(k)}<span>${t}</span></button>`).join('')}</div>
    <p class="hint">${esc(diaTxt32(fecha).replace(/^./, c => c.toUpperCase()))} · ${L.length === 1 ? 'una persona' : L.length + ' personas'}. Cada tarjeta tiene dos caras: el frente con lo que ganó y el detalle de la liquidación. El mensaje lleva un enlace para que cada recolector la acepte o deje una observación.</p>
    <div class="t115">${L.map((D, i) => { const x = D.x.p, tel = tel32(x.telefono), ml = typeof mailto115 === 'function' ? mailto115(x.id, fecha) : ''; return `<figure class="t115-f"><div class="t115-c" role="tablist"><button class="on" onclick="cara115(${i},'a',this)">Frente</button><button onclick="cara115(${i},'r',this)">Detalle</button></div><div class="t115-i" id="t115-i${i}"><span>Preparando la tarjeta…</span></div>
      <figcaption><b>${esc(x.nombre)}</b><span>${num(redondear(D.R.kg, 1))} kg · ${fmt(D.R.valor)}${(X32().wa[fecha] || {})[x.id] ? ' · enviada' : ''}</span><span id="t115-e${i}">${typeof chipEstado115 === 'function' ? chipEstado115(fecha, x.id) : ''}</span></figcaption>
      <div class="t115-a"><button class="btn primary small" onclick="compartir115(${i})">${tel ? 'Enviar por WhatsApp' : 'Compartir'}</button>${ml ? `<a class="btn ghost small" href="${esc(ml)}" onclick="correoEnviado115(${i})">Correo</a>` : `<button class="btn ghost small" onclick="contacto115('${x.id}')">${tel ? 'Agregar correo' : 'Agregar celular y correo'}</button>`}<button class="btn ghost small" onclick="descargar115(${i})">Descargar</button></div></figure>`; }).join('')}</div>
    <div class="t115-m"><span>Abrir las tarjetas</span><div class="t115-est">${[['pesada', 'Al guardar cada pesada'], ['tarde', 'A las 5 p. m.']].map(([k, t]) => `<button type="button" class="${mo === k ? 'on' : ''}" onclick="setMomento115('${k}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))"><span>${t}</span></button>`).join('')}</div></div>
    <div class="modal-actions"><button class="btn primary" onclick="closeModal()">Listo</button></div>`, true);
  await pintarTarjetas115(); }
async function pintarTarjetas115() { const L = TJ115.L || [], gen = (TJ115.gen = (TJ115.gen || 0) + 1);
  for (let i = 0; i < L.length; i++) { const c = await caras115(L[i]); if (gen !== TJ115.gen) return; TJ115.b[i] = c; mostrarCara115(i); } }
function mostrarCara115(i) { const c = TJ115.b[i]; if (!c) return; const k = TJ115.cara[i] || 'a'; const u = URL.createObjectURL(c[k]); TJ115.urls.push(u); const h = document.getElementById('t115-i' + i); const D = TJ115.L[i];
  if (h) h.innerHTML = `<img src="${u}" alt="${k === 'a' ? 'Frente' : 'Detalle'} de la tarjeta del día de ${esc(D.x.p.nombre)}, estilo ${TJ115.estilo === 'dia' ? 'día' : 'noche'}">`; }
function cara115(i, k, el) { TJ115.cara[i] = k; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); mostrarCara115(i); }
function estilo115(k) { if (TJ115.estilo === k) return; TJ115.estilo = k; TJ115.b = []; document.querySelectorAll('.t115-est button[role=radio]').forEach(b => { const on = b.getAttribute('onclick').includes("'" + k + "'"); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); document.querySelectorAll('.t115-i').forEach(h => h.classList.add('t115-cambio')); pintarTarjetas115().then(() => document.querySelectorAll('.t115-i').forEach(h => h.classList.remove('t115-cambio'))); }
function refrescarEstados115() { (TJ115.L || []).forEach((D, i) => { const e = document.getElementById('t115-e' + i); if (e && typeof chipEstado115 === 'function') e.innerHTML = chipEstado115(D.fecha, D.x.p.id); }); }
async function compartir115(i) { const D = TJ115.L[i]; const c = TJ115.b[i] || await caras115(D); const tid = D.x.p.id;
  if (typeof publicarRecibo115 === 'function') await publicarRecibo115(D.fecha, tid);
  const files = [new File([c.a], archivo115(D, 'a'), { type: 'image/png' }), new File([c.r], archivo115(D, 'r'), { type: 'image/png' })], text = msgDia32(tid, D.fecha);
  if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, title: 'Reporte del día', text }); marcarWa32(D.fecha, tid); toast('Tarjeta compartida', 'ok'); refrescarEstados115(); } catch (e) { if (e && e.name !== 'AbortError') toast('No se pudo compartir: ' + e.message, 'err'); } return; }
  const tel = tel32(D.x.p.telefono); descargar115(i); if (tel) { window.open(wa32(tel, text), '_blank', 'noopener'); marcarWa32(D.fecha, tid); toast('Las imágenes se descargaron y WhatsApp se abrió con el mensaje y el enlace: adjunte las dos imágenes.', 'ok'); }
  else toast('Este navegador no comparte imágenes: la tarjeta se descargó para enviarla.', 'ok'); }
function correoEnviado115(i) { const D = TJ115.L[i]; if (!D) return; if (typeof publicarRecibo115 === 'function') publicarRecibo115(D.fecha, D.x.p.id); descargar115(i); toast('Su correo se abre con el mensaje y el enlace. Las dos imágenes se descargaron por si quiere adjuntarlas.', 'ok'); }
async function descargar115(i) { const D = TJ115.L[i]; const c = TJ115.b[i] || await caras115(D); [['a', c.a], ['r', c.r]].forEach(([k, b], j) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = archivo115(D, k); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, j * 400)); }
function contacto115(id) { const x = persona32(id); if (!x) return; openModal(`<h3>Contacto de ${esc(x.p.nombre)}</h3><p class="hint">El celular con WhatsApp recibe la tarjeta y el enlace del visto bueno. El correo es opcional y recibe el mismo mensaje.</p>
    <div class="fgrid"><label class="f">Celular<input id="c115-tel" inputmode="tel" value="${esc(x.p.telefono || '')}" placeholder="310 555 1234"></label><label class="f">Correo<input id="c115-mail" type="email" inputmode="email" autocomplete="off" value="${esc(x.p.correo || '')}" placeholder="nombre@correo.com"></label></div>
    <div class="modal-actions"><button class="btn ghost" onclick="tarjetasDia115(TJ115.L[0].fecha, TJ115.L.map(D => D.x.p.id))">Volver</button><button class="btn primary" onclick="guardarContacto115('${id}')">Guardar</button></div>`); }
function guardarContacto115(id) { const x = persona32(id); if (!x) return; const tel = document.getElementById('c115-tel').value.trim(), mail = document.getElementById('c115-mail').value.trim();
  if (tel && !tel32(tel)) { toast('Escriba un celular de 10 dígitos.', 'err'); return; } if (mail && !(typeof correoOk115 === 'function' ? correoOk115(mail) : /@/.test(mail))) { toast('Revise el correo.', 'err'); return; }
  const cambios = []; if ((x.p.telefono || '') !== tel) cambios.push('Teléfono: ' + (x.p.telefono || '—') + ' → ' + (tel || '—')); if ((x.p.correo || '') !== mail) cambios.push('Correo: ' + (x.p.correo || '—') + ' → ' + (mail || '—'));
  x.p.telefono = tel; x.p.correo = mail; if (cambios.length) { x.p.modificado = ahoraISO(); try { registrarCambio(x.tipo, id, x.p.nombre, 'Edición', cambios.join(' · ')); } catch (e) {} guardarEstado(); try { renderTrabajadores(); } catch (e) {} }
  tarjetasDia115(TJ115.L[0].fecha, TJ115.L.map(D => D.x.p.id)); }
/* Al guardar recolección nueva, las tarjetas aparecen solas */
(function () { const ini = () => { if (typeof datosCargados !== 'undefined' && datosCargados) { TJ115.conocidos = new Set(registros.map(r => r.id)); return; } setTimeout(ini, 600); }; setTimeout(ini, 600);
  if (typeof guardarEstado !== 'function') return; const _g = guardarEstado;
  guardarEstado = function () { const r = _g.apply(this, arguments);
    try { if (TJ115.conocidos) { const lim = Date.now() - 15 * 60000; const nuevos = registros.filter(x => !TJ115.conocidos.has(x.id) && n0(x.kg) > 0 && (!x.creado || Date.parse(x.creado) > lim)); registros.forEach(x => TJ115.conocidos.add(x.id));
      if (nuevos.length && (W115().waCfg.tarjeta !== false) && (typeof momento115 !== 'function' || momento115() === 'pesada')) { const f = nuevos[nuevos.length - 1].fecha; const ids = [...new Set(nuevos.filter(x => x.fecha === f).map(x => x.trabajadorId))];
        const abrir = (n) => { if (document.querySelector('.modal-overlay.open') && n < 12) return setTimeout(() => abrir(n + 1), 700); tarjetasDia115(f, ids); }; setTimeout(() => abrir(0), 900); } } } catch (e) {}
    return r; }; })();
