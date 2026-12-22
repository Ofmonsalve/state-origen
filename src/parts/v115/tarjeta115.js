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
function dibujarTarjeta115(D, estilo) { const T = TEMA115[estilo === 'dia' ? 'dia' : 'noche'], dia = estilo === 'dia';
  const hm = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const conHora = D.pesadas.filter(p => hm(p.h) != null), nPL = Math.min(2, D.porLote.length);
  const yTiles = 944, th = 206, yLiq = yTiles + 2 * th + 22 + 84 + (conHora.length >= 2 ? 200 : 0) + 14 + 54 * nPL + 56;
  const W = 1080, H = yLiq + (D.dias.length >= 2 ? 520 : 340), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Geist, system-ui, sans-serif', M = 76;
  const ls = v => { if ('letterSpacing' in g) g.letterSpacing = (v || 0) + 'px'; };
  const txt = (t, x, y, font, col, al, sp) => { g.font = font; g.fillStyle = col; g.textAlign = al || 'left'; ls(sp); g.fillText(t, x, y); ls(0); };
  const ancho = (t, font, sp) => { g.font = font; ls(sp); const w = g.measureText(t).width; ls(0); return w; };
  const ajusta = (t, font, max) => { g.font = font; let s2 = String(t); while (g.measureText(s2).width > max && s2.length > 3) s2 = s2.slice(0, -2) + '…'; return s2; };
  const caja = (x, y, w, h, r, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  const linea = (x1, y1, x2, y2, col, lw, dash) => { g.save(); g.strokeStyle = col; g.lineWidth = lw || 1.5; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
  const grad = (y0, y1, cs) => { const gg = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => gg.addColorStop(i / (cs.length - 1), c)); return gg; };
  const oroTxt = (t, x, y, font, al) => { g.font = font; g.textAlign = al || 'left'; const gg = g.createLinearGradient(0, y - 80, 0, y); gg.addColorStop(0, T.oroG[0]); gg.addColorStop(1, T.oroG[1]); g.fillStyle = gg; g.fillText(t, x, y); };
  const sombra = (on) => { if (on) { g.shadowColor = dia ? 'rgba(60,45,20,.16)' : 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 14; } else { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; } };
  // ---------- papel o monte de fondo
  g.fillStyle = grad(0, H, T.fondo); g.fillRect(0, 0, W, H);
  let sem = 11; const rnd = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 1800; i++) { g.fillStyle = dia ? 'rgba(80,60,30,.025)' : 'rgba(255,255,255,.016)'; g.fillRect(rnd() * W, rnd() * H, 1.3, 1.3); }
  // ---------- portada: cielo, astro, cordillera con neblina y curvas de nivel
  const PH = 560; g.save(); g.beginPath(); g.roundRect(28, 28, W - 56, PH, [30, 30, 0, 0]); g.clip();
  g.fillStyle = grad(28, PH, T.cielo); g.fillRect(0, 0, W, PH + 30);
  const ax0 = 612, ay0 = 196; const halo = g.createRadialGradient(ax0, ay0, 6, ax0, ay0, 300); halo.addColorStop(0, dia ? 'rgba(255,214,140,.70)' : 'rgba(241,213,154,.32)'); halo.addColorStop(.35, dia ? 'rgba(255,214,140,.18)' : 'rgba(241,213,154,.08)'); halo.addColorStop(1, 'rgba(241,213,154,0)'); g.fillStyle = halo; g.fillRect(0, 0, W, PH);
  g.beginPath(); g.arc(ax0, ay0, dia ? 46 : 40, 0, Math.PI * 2); g.fillStyle = dia ? 'rgba(255,226,160,.95)' : 'rgba(246,232,200,.92)'; g.fill();
  if (!dia) { g.beginPath(); g.arc(ax0 + 16, ay0 - 10, 36, 0, Math.PI * 2); g.fillStyle = T.cielo[0]; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
  if (T.estrellas) for (let i = 0; i < 90; i++) { const sx = rnd() * W, sy = rnd() * 300 + 30, r = rnd() * 1.6 + .3; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fillStyle = `rgba(246,239,226,${.25 + rnd() * .5})`; g.fill(); }
  const sierra = (base, amp, f1, f2, ph, col, nb) => { g.beginPath(); g.moveTo(0, PH + 40); for (let x = 0; x <= W; x += 8) { const y = base - amp * (.55 * Math.sin(x / f1 + ph) + .3 * Math.sin(x / f2 + ph * 2.1) + .15 * Math.sin(x / 37 + ph)); g.lineTo(x, y); } g.lineTo(W, PH + 40); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = dia ? 'rgba(255,253,246,.40)' : 'rgba(241,213,154,.16)'; g.lineWidth = 1.4; g.stroke();
    if (nb) { const ng = g.createLinearGradient(0, base - amp * .4, 0, base + 60); ng.addColorStop(0, 'rgba(0,0,0,0)'); ng.addColorStop(.6, T.niebla); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.fillRect(0, base - amp * .4, W, amp + 100); } };
  sierra(330, 70, 190, 83, 1.3, T.sierra[0], true); sierra(410, 64, 150, 61, 2.6, T.sierra[1], true); sierra(500, 52, 120, 47, .4, T.sierra[2], false);
  g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { g.strokeStyle = dia ? `rgba(154,106,30,${.10 + k * .02})` : `rgba(241,213,154,${.07 + k * .015})`; g.beginPath(); for (let x = 0; x <= W; x += 10) { const y = 470 + k * 18 - 30 * Math.sin(x / 170 + k * .5) - 8 * Math.sin(x / 53 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const vel = g.createLinearGradient(0, 180, 0, PH); vel.addColorStop(0, 'rgba(0,0,0,0)'); vel.addColorStop(1, dia ? 'rgba(20,40,28,.58)' : 'rgba(6,14,10,.58)'); g.fillStyle = vel; g.fillRect(0, 180, W, PH);
  g.restore(); { const lg = g.createLinearGradient(28, 0, W - 28, 0); lg.addColorStop(0, 'rgba(227,185,103,0)'); lg.addColorStop(.5, 'rgba(227,185,103,.85)'); lg.addColorStop(1, 'rgba(227,185,103,0)'); g.fillStyle = lg; g.fillRect(28, PH + 26, W - 56, 2); }
  // marco fino de toda la tarjeta
  caja(28, 28, W - 56, H - 56, 30, null, T.marco, 1.6); caja(40, 40, W - 80, H - 80, 24, null, dia ? 'rgba(154,106,30,.10)' : 'rgba(241,213,154,.07)', 1);
  // ---------- encabezado sobre la portada
  const cab = dia ? '#1B2A20' : '#F7F0E3', cabS = dia ? 'rgba(27,42,32,.62)' : 'rgba(246,239,226,.66)', cabO = dia ? '#8A5E18' : '#F1D59A';
  g.save(); g.translate(M + 16, 110); g.rotate(.5); const gb = g.createLinearGradient(-18, -24, 18, 24); gb.addColorStop(0, '#F3D693'); gb.addColorStop(1, '#A87A2F'); g.fillStyle = gb; g.beginPath(); g.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = dia ? '#F7EBD2' : '#16291F'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(1, -21); g.bezierCurveTo(-8, -7, 8, 7, -1, 21); g.stroke(); g.restore();
  txt(ajusta(D.finca.toUpperCase(), '600 29px ' + SANS, 440), M + 50, 108, '600 29px ' + SANS, cabO, 'left', 6);
  if (D.lugar) txt(ajusta(D.lugar, '500 21px ' + SANS, 440), M + 50, 140, '500 21px ' + SANS, cabS, 'left', 1);
  txt(diaTxt32(D.fecha).replace(/^./, c => c.toUpperCase()), W - M, 108, '500 27px ' + SANS, cab, 'right');
  txt(D.fecha.slice(0, 4) + (D.sem ? '  ·  semana ' + D.sem : ''), W - M, 140, '500 21px ' + SANS, cabS, 'right', 1);
  // nombre sobre la cordillera (zona oscurecida, letra clara en los dos estilos)
  g.save(); g.shadowColor = 'rgba(8,18,12,.45)'; g.shadowBlur = 18; txt('REPORTE DIARIO DE RECOLECCIÓN', M, 372, '600 23px ' + SANS, '#F1D59A', 'left', 7);
  let nomV = D.x.p.nombre; { const MAXN = W - 2 * M - 210; let nom = D.x.p.nombre, fn = 112; while (ancho(nom, '400 ' + fn + 'px ' + SERIF) > MAXN && fn > 76) fn -= 4; const pw = nom.trim().split(/\s+/); if (ancho(nom, '400 ' + fn + 'px ' + SERIF) > MAXN && pw.length >= 3) { nom = pw[0] + ' ' + pw[pw.length >= 4 ? pw.length - 2 : pw.length - 1]; fn = 112; } nomV = nom; while (ancho(nom, '400 ' + fn + 'px ' + SERIF) > MAXN && fn > 56) fn -= 4; txt(ajusta(nom, '400 ' + fn + 'px ' + SERIF, MAXN), M - 4, 470, '400 ' + fn + 'px ' + SERIF, '#FBF6EC'); } g.restore();
  let cx = M; [D.cod, D.ciclo, D.cond && D.cond !== 'Normal' ? D.cond : ''].filter(Boolean).forEach(t => { const w = ancho(t, '500 21px ' + SANS) + 30; if (cx + w > W - 260) return; caja(cx, 500, w, 40, 20, 'rgba(255,248,236,.12)', 'rgba(241,213,154,.45)', 1.3); txt(t, cx + 15, 527, '500 21px ' + SANS, 'rgba(251,246,236,.92)'); cx += w + 10; });
  const ax = W - M - 80, ay = 440; const ra = g.createLinearGradient(ax - 80, ay - 80, ax + 80, ay + 80); ra.addColorStop(0, '#F6DFA6'); ra.addColorStop(1, '#9C6E2A');
  g.beginPath(); g.arc(ax, ay, 80, 0, Math.PI * 2); g.fillStyle = 'rgba(20,34,26,.55)'; g.fill(); g.lineWidth = 4; g.strokeStyle = ra; g.stroke(); g.beginPath(); g.arc(ax, ay, 68, 0, Math.PI * 2); g.lineWidth = 1; g.strokeStyle = 'rgba(241,213,154,.40)'; g.stroke();
  txt(iniciales(nomV), ax, ay + 24, '400 70px ' + SERIF, '#F1D59A', 'center');
  if (D.nPers > 1 && D.puesto <= 3) { const t = D.puesto === 1 ? 'Mejor del día' : 'Puesto ' + D.puesto + ' de ' + D.nPers; const w = ancho(t, '600 19px ' + SANS, 1) + 30; caja(ax - w / 2, ay + 94, w, 34, 17, '#E3B967'); txt(t, ax, ay + 117, '600 19px ' + SANS, '#1A140B', 'center', 1); }
  // ---------- la cuenta del día: kilos × valor del kilo = ganó
  const hy = 612, hh = 306; sombra(true); caja(M - 10, hy, W - 2 * M + 20, hh, 32, dia ? '#FFFFFF' : 'rgba(26,44,34,.92)', T.canto, 1.6); sombra(false);
  const esKilo = D.modo === 'kilo' && D.vKilo > 0; const c1 = M + 24, c2 = esKilo ? M + 372 : null, c3 = esKilo ? M + 610 : M + 470;
  txt('CEREZA RECOLECTADA', c1, hy + 54, '600 19px ' + SANS, T.tenue, 'left', 4);
  const kg = num(redondear(D.R.kg, 1)); let fk = 116; while (ancho(kg, '300 ' + fk + 'px ' + SANS, -3) > (esKilo ? 250 : 330) && fk > 70) fk -= 4; txt(kg, c1 - 4, hy + 168, '300 ' + fk + 'px ' + SANS, T.tinta, 'left', -3); txt('kg', c1 + ancho(kg, '300 ' + fk + 'px ' + SANS, -3) + 8, hy + 168, '500 34px ' + SANS, T.suave);
  if (esKilo) { txt('×', c2 - 34, hy + 150, '400 54px ' + SERIF, T.oro, 'center'); txt('VALOR DEL KILO', c2, hy + 54, '600 19px ' + SANS, T.tenue, 'left', 4); txt(fmt(D.vKilo), c2, hy + 158, '400 76px ' + SERIF, T.tinta); txt('pagado por kilo', c2, hy + 200, '500 21px ' + SANS, T.tenue);
    txt('=', c3 - 30, hy + 150, '400 54px ' + SERIF, T.oro, 'center'); }
  else { linea(c3 - 40, hy + 40, c3 - 40, hy + 210, T.canto2, 1.4); }
  txt('GANÓ HOY', c3, hy + 54, '600 19px ' + SANS, T.tenue, 'left', 4);
  const val = fmt(D.R.valor); let fv = 84; while (ancho(val, '400 ' + fv + 'px ' + SERIF) > W - M - c3 - 4 && fv > 52) fv -= 4; oroTxt(val, c3, hy + 160, '400 ' + fv + 'px ' + SERIF);
  txt(D.alim > 0 ? 'incluye alimentación ' + fmt(D.alim) : D.modo === 'jornal' ? 'jornal de ' + fmt(D.vJornal) : 'valor del día', c3, hy + 200, '500 21px ' + SANS, T.tenue);
  if (D.totFinca > 0 && D.nPers > 1) { const p = D.R.kg / D.totFinca; const bx = c1, bw = W - 2 * M - 48, by = hy + hh - 36; caja(bx, by, bw, 8, 4, T.sep); const gg = g.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, T.oroG[1]); gg.addColorStop(1, T.oroG[0]); caja(bx, by, Math.max(10, bw * p), 8, 4, gg);
    const np = D.R.rs.reduce((s2, r) => s2 + Math.max(1, (r.pesadas || []).length), 0); txt(num(redondear(p * 100, 0)) + ' % de la cosecha de la finca hoy (' + num(Math.round(D.totFinca)) + ' kg)  ·  ' + np + (np === 1 ? ' pesada' : ' pesadas'), bx, by - 18, '500 19px ' + SANS, T.tenue); }
  // ---------- indicadores técnicos con su ícono
  const tw = (W - 2 * M - 22) / 2; const ico = (k, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = T.oro; g.fillStyle = T.oro; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      if (k === 'ren') { g.arc(0, 4, 13, Math.PI, 0); g.moveTo(0, 4); g.lineTo(7, -6); }
      else if (k === 'reloj') { g.arc(0, 0, 13, 0, Math.PI * 2); g.moveTo(0, -7); g.lineTo(0, 0); g.lineTo(6, 4); }
      else if (k === 'grano') { g.ellipse(0, 0, 9, 13, .5, 0, Math.PI * 2); g.moveTo(3, -11); g.bezierCurveTo(-4, -3, 4, 3, -3, 11); }
      else { g.moveTo(-13, 8); g.lineTo(-4, -1); g.lineTo(3, 5); g.lineTo(13, -8); g.moveTo(6, -8); g.lineTo(13, -8); g.lineTo(13, -1); }
      g.stroke(); g.restore(); };
  const tile = (i, j, k, t) => { const x = M + i * (tw + 22), y = yTiles + j * (th + 22); caja(x, y, tw, th, 26, T.vidrio, T.canto2, 1.4); ico(k, x + 44, y + 46); txt(t, x + 72, y + 54, '600 19px ' + SANS, T.tenue, 'left', 4); return [x + 30, y]; };
  const cifra = (v, u, x, y, col) => { txt(v, x, y, '300 62px ' + SANS, col || T.tinta, 'left', -1); if (u) txt(u, x + ancho(v, '300 62px ' + SANS, -1) + 10, y, '500 23px ' + SANS, T.suave); };
  { const [x, y] = tile(0, 0, 'ren', 'RENDIMIENTO'); cifra(D.kgh != null ? num(redondear(D.kgh, 1)) : '—', 'kg/h', x, y + 128);
    if (D.est && D.kgh != null) { const gx = x + tw - 122, gy = y + 136, r = 60, mx = D.est.alto * 1.25; const ang = v => Math.PI + Math.min(1, Math.max(0, v / mx)) * Math.PI;
      [[0, D.est.min, T.mal], [D.est.min, D.est.opt, T.medio], [D.est.opt, D.est.alto, T.bien], [D.est.alto, mx, T.oro]].forEach(([a, b2, c]) => { g.beginPath(); g.arc(gx, gy, r, ang(a) + .03, ang(b2) - .03); g.strokeStyle = c; g.globalAlpha = .85; g.lineWidth = 10; g.lineCap = 'round'; g.stroke(); g.globalAlpha = 1; });
      const an = ang(D.kgh); g.lineCap = 'round'; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(an) * (r - 8), gy + Math.sin(an) * (r - 8)); g.strokeStyle = T.tinta; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(gx, gy, 7, 0, Math.PI * 2); g.fillStyle = T.tinta; g.fill(); }
    txt((D.franja || 'Sin horas registradas') + (D.est ? '  ·  estándar ' + num(D.est.opt) + ' kg/h' : ''), x, y + 178, '500 20px ' + SANS, D.franja === 'Bajo' ? T.mal : D.franja === 'Bajo-óptimo' ? T.medio : D.franja ? T.bien : T.tenue); }
  { const [x, y] = tile(1, 0, 'reloj', 'JORNADA'); cifra(D.R.horas ? num(redondear(D.R.horas, 1)) : '—', 'horas', x, y + 128); txt(D.ini && D.fin ? D.ini + ' a ' + D.fin + (D.pausa ? '  ·  pausa ' + num(D.pausa) + ' min' : '') : 'Horario sin registrar', x, y + 178, '500 20px ' + SANS, T.suave); }
  { const [x, y] = tile(0, 1, 'grano', 'PERGAMINO ESTIMADO'); const pg = D.R.kg / D.factor; cifra(num(redondear(pg, 1)), 'kg', x, y + 128); txt('≈ ' + num(redondear(pg / 12.5, 1)) + ' @  ·  factor ' + num(D.factor) + (D.verdes != null ? '  ·  verdes ' + num(redondear(D.verdes, 1)) + ' %' : ''), x, y + 178, '500 20px ' + SANS, T.suave); }
  { const [x, y] = tile(1, 1, 'tend', 'FRENTE A SU PROMEDIO'); if (D.prom) { const pc = (D.R.kg / D.prom - 1) * 100; cifra((pc >= 0 ? '+' : '−') + num(redondear(Math.abs(pc), 0)) + ' %', '', x, y + 128, pc >= 0 ? T.bien : T.mal); txt('promedio de ' + D.dias.filter(d => d[0] < D.fecha).length + ' días: ' + num(Math.round(D.prom)) + ' kg', x, y + 178, '500 20px ' + SANS, T.suave); }
    else { txt('Primer día', x, y + 126, '400 54px ' + SERIF, T.oroT); txt('aún no hay días anteriores', x, y + 178, '500 20px ' + SANS, T.suave); } }
  // ---------- pesadas en el tiempo
  let y = yTiles + 2 * th + 22 + 84; const tit = (t, yy, der) => { txt(t, M, yy, '600 21px ' + SANS, T.oro, 'left', 6); const w = ancho(t, '600 21px ' + SANS, 6); const wd = der ? ancho(der, '500 19px ' + SANS) + 18 : 0; if (der) txt(der, W - M, yy, '500 19px ' + SANS, T.tenue, 'right'); linea(M + w + 18, yy - 7, W - M - wd, yy - 7, T.sep, 1.2); };
  if (conHora.length >= 2) { tit('PESADAS DEL DÍA', y, D.ini && D.fin ? 'de ' + D.ini + ' a ' + D.fin : ''); const t0 = Math.min(hm(D.ini) ?? 1e9, ...conHora.map(p => hm(p.h))), t1 = Math.max(hm(D.fin) ?? 0, ...conHora.map(p => hm(p.h))); const lx = M + 24, lw = W - 2 * M - 48, ly = y + 96, mk = Math.max(...conHora.map(p => p.kg), 1);
    const gl = g.createLinearGradient(lx, 0, lx + lw, 0); gl.addColorStop(0, T.canto2); gl.addColorStop(.5, T.canto); gl.addColorStop(1, T.canto2); g.strokeStyle = gl; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + lw, ly); g.stroke();
    const xs = conHora.map(p => lx + (hm(p.h) - t0) / ((t1 - t0) || 1) * lw); if (D.ini && !xs.some(v => v - lx < 90)) txt(D.ini, lx, ly + 46, '500 20px ' + SANS, T.tenue); if (D.fin && !xs.some(v => lx + lw - v < 90)) txt(D.fin, lx + lw, ly + 46, '500 20px ' + SANS, T.tenue, 'right');
    conHora.forEach(p => { const px = lx + (hm(p.h) - t0) / ((t1 - t0) || 1) * lw, rr = 9 + p.kg / mk * 15; g.beginPath(); g.arc(px, ly, rr, 0, Math.PI * 2); g.fillStyle = dia ? 'rgba(154,106,30,.14)' : 'rgba(241,213,154,.16)'; g.fill(); g.beginPath(); g.arc(px, ly, 7, 0, Math.PI * 2); g.fillStyle = T.oro; g.fill();
      txt(num(redondear(p.kg, 1)) + ' kg', px, ly - rr - 12, '600 20px ' + SANS, T.tinta, 'center'); txt(p.h, px, ly + 46, '500 18px ' + SANS, T.tenue, 'center'); });
    y += 200; }
  tit('DETALLE POR LOTE', y); y += 14;
  const PL = D.porLote.length > 2 ? [D.porLote[0], ['Otros ' + (D.porLote.length - 1) + ' lotes', D.porLote.slice(1).reduce((a, [, o]) => ({ kg: a.kg + o.kg, v: a.v + o.v, n: a.n + o.n }), { kg: 0, v: 0, n: 0 })]] : D.porLote;
  PL.forEach(([lote, o]) => { y += 54; txt(ajusta(lote + (o.pase ? '  ·  pase ' + o.pase : ''), '500 29px ' + SANS, 420), M, y, '500 29px ' + SANS, T.tinta); txt(o.n + (o.n === 1 ? ' pesada' : ' pesadas'), 620, y, '500 22px ' + SANS, T.tenue, 'right'); txt(num(redondear(o.kg, 1)) + ' kg', 800, y, '500 29px ' + SANS, T.suave, 'right'); txt(fmt(o.v), W - M, y, '600 29px ' + SANS, T.tinta, 'right'); linea(M, y + 20, W - M, y + 20, T.sep, 1.2); });
  // ---------- liquidación
  y += 56; sombra(true); caja(M - 10, y, W - 2 * M + 20, 156, 28, dia ? '#FFFFFF' : 'rgba(26,44,34,.92)', T.canto, 1.6); sombra(false); const cw = (W - 2 * M) / 3;
  [['Sin liquidar · ' + D.R.dias + (D.R.dias === 1 ? ' día' : ' días'), fmt(D.R.bruto), num(redondear(D.R.kgAc, 1)) + ' kg de cereza'], ['Anticipos y préstamos', D.R.ant ? '−' + fmt(D.R.ant) : '$0', 'se descuentan al liquidar'], ['Neto a su favor', fmt(D.R.neto), 'a la fecha']].forEach((c, i) => { const x0 = M + 22 + i * cw; if (i) linea(M + i * cw, y + 28, M + i * cw, y + 128, T.canto2, 1.2);
    txt(c[0], x0, y + 46, '500 20px ' + SANS, T.tenue); if (i === 2) oroTxt(c[1], x0, y + 100, '600 40px ' + SANS); else txt(c[1], x0, y + 100, '500 38px ' + SANS, T.tinta); txt(c[2], x0, y + 132, '500 18px ' + SANS, T.tenue); });
  // ---------- últimos días
  y += 204; if (D.dias.length >= 2) { tit('SUS ÚLTIMOS DÍAS', y, D.prom ? '- - -  promedio ' + num(Math.round(D.prom)) + ' kg' : '');
    const bx = M, bw = W - 2 * M, by = y + 136, bh = 78, mx = Math.max(...D.dias.map(d => d[1]), 1), n = D.dias.length, w = Math.min(58, bw / n - 36);
    if (D.prom) { const yp = by - D.prom / mx * bh; linea(bx, yp, bx + bw, yp, T.canto, 1.4, [5, 7]); }
    D.dias.forEach(([f, k], i) => { const cxx = bx + (i + .5) * bw / n, h2 = Math.max(6, k / mx * bh); const hoy = f === D.fecha; const gb2 = g.createLinearGradient(0, by - h2, 0, by); gb2.addColorStop(0, hoy ? T.oroG[0] : T.barra); gb2.addColorStop(1, hoy ? T.oroG[1] : T.sep); g.fillStyle = gb2; g.beginPath(); g.roundRect(cxx - w / 2, by - h2, w, h2, 8); g.fill();
      txt(num(Math.round(k)), cxx, by - h2 - 10, (hoy ? '600 ' : '500 ') + '20px ' + SANS, hoy ? T.oroT : T.suave, 'center');
      txt(DIAS_LARGOS[(parseFecha(f).getUTCDay() + 6) % 7].slice(0, 3).toLowerCase() + ' ' + parseFecha(f).getUTCDate(), cxx, by + 32, (hoy ? '600 ' : '500 ') + '20px ' + SANS, hoy ? T.oroT : T.tenue, 'center'); }); }
  // ---------- pie: código verificable
  const fy = H - 112; linea(M, fy - 24, W - M, fy - 24, T.canto2, 1.2);
  let qx = M; try { const Q = D.codigo && typeof qrMatriz32 === 'function' ? qrMatriz32(D.codigo) : null; if (Q) { const sz = 66, c = sz / Q.n; caja(M - 7, fy - 7, sz + 14, sz + 14, 9, T.qrF, T.canto2, 1); g.fillStyle = T.qrT; for (let r = 0; r < Q.n; r++) for (let k = 0; k < Q.n; k++) if (Q.d(r, k)) g.fillRect(M + k * c, fy + r * c, Math.ceil(c), Math.ceil(c)); qx = M + sz + 30; } } catch (e) {}
  if (D.codigo) { txt('Código del registro', qx, fy + 24, '500 18px ' + SANS, T.tenue); txt(D.codigo, qx, fy + 56, '600 21px ' + SANS, T.suave, 'left', 1); }
  oroTxt('State Origen', W - M, fy + 26, '400 32px ' + SERIF, 'right'); txt('Si ve alguna diferencia, responda este mensaje', W - M, fy + 56, '500 18px ' + SANS, T.tenue, 'right');
  return cv; }
const estiloInicial115 = () => document.documentElement.getAttribute('data-sol95') === '1' ? 'dia' : 'noche';
async function tarjetaBlob115(D) { await fuentes115(); const cv = dibujarTarjeta115(D, TJ115.estilo || estiloInicial115()); return new Promise(r => cv.toBlob(b => r(b), 'image/png')); }
const archivo115 = D => 'Reporte ' + D.x.p.nombre.replace(/[^\p{L}\p{N} ]/gu, '') + ' ' + D.fecha + '.png';
async function tarjetasDia115(fecha, ids) { fecha = fecha || [...new Set(registros.map(r => r.fecha))].sort().pop(); if (!fecha) { toast('Aún no hay recolección registrada.', 'err'); return; }
  ids = ids || [...new Set(registros.filter(r => r.fecha === fecha).map(r => r.trabajadorId))];
  const L = ids.map(id => datosTarjeta115(id, fecha)).filter(Boolean); if (!L.length) { toast('No hay recolección de esas personas ese día.', 'err'); return; }
  TJ115.urls.forEach(u => URL.revokeObjectURL(u)); TJ115.urls = []; TJ115.L = L; TJ115.b = []; TJ115.estilo = TJ115.estilo || estiloInicial115();
  openModal(`<h3>Tarjetas del día</h3><div class="t115-est" role="radiogroup" aria-label="Estilo de la tarjeta">${[['dia', 'Día'], ['noche', 'Noche']].map(([k, t]) => `<button type="button" role="radio" aria-checked="${TJ115.estilo === k}" class="${TJ115.estilo === k ? 'on' : ''}" onclick="estilo115('${k}')">${k === 'dia' ? '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'}<span>${t}</span></button>`).join('')}</div><p class="hint">${esc(diaTxt32(fecha).replace(/^./, c => c.toUpperCase()))} · ${L.length === 1 ? 'una persona' : L.length + ' personas'}. Cada tarjeta resume el día de recolección y lo que ganó. Al compartirla, el reporte del día queda como enviado.</p>
    <div class="t115">${L.map((D, i) => `<figure class="t115-f"><div class="t115-i" id="t115-i${i}"><span>Preparando la tarjeta…</span></div><figcaption><b>${esc(D.x.p.nombre)}</b><span>${num(redondear(D.R.kg, 1))} kg · ${fmt(D.R.valor)}${(X32().wa[fecha] || {})[D.x.p.id] ? ' · enviada' : ''}</span></figcaption>
      <div class="t115-a"><button class="btn primary small" onclick="compartir115(${i})">Compartir</button><button class="btn ghost small" onclick="descargar115(${i})">Descargar</button></div></figure>`).join('')}</div>
    <div class="modal-actions"><button class="btn primary" onclick="closeModal()">Listo</button></div>`, true);
  await pintarTarjetas115(); }
async function pintarTarjetas115() { const L = TJ115.L || [], est = TJ115.estilo, gen = (TJ115.gen = (TJ115.gen || 0) + 1);
  for (let i = 0; i < L.length; i++) { const b = await tarjetaBlob115(L[i]); if (gen !== TJ115.gen) return; TJ115.b[i] = b; const u = URL.createObjectURL(b); TJ115.urls.push(u); const h = document.getElementById('t115-i' + i); if (h) h.innerHTML = `<img src="${u}" alt="Tarjeta del día de ${esc(L[i].x.p.nombre)}, estilo ${est === 'dia' ? 'día' : 'noche'}">`; } }
function estilo115(k) { if (TJ115.estilo === k) return; TJ115.estilo = k; TJ115.b = []; document.querySelectorAll('.t115-est button').forEach(b => { const on = b.getAttribute('onclick').includes("'" + k + "'"); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); document.querySelectorAll('.t115-i').forEach(h => { h.classList.add('t115-cambio'); }); pintarTarjetas115().then(() => document.querySelectorAll('.t115-i').forEach(h => h.classList.remove('t115-cambio'))); }
async function compartir115(i) { const D = TJ115.L[i]; const b = TJ115.b[i] || await tarjetaBlob115(D); const file = new File([b], archivo115(D), { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Reporte del día', text: msgDia32(D.x.p.id, D.fecha) }); marcarWa32(D.fecha, D.x.p.id); toast('Tarjeta compartida', 'ok'); } catch (e) { if (e && e.name !== 'AbortError') toast('No se pudo compartir: ' + e.message, 'err'); } return; }
  descargar115(i); toast('Este navegador no comparte imágenes: la tarjeta se descargó para enviarla.', 'ok'); }
async function descargar115(i) { const D = TJ115.L[i]; const b = TJ115.b[i] || await tarjetaBlob115(D); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = archivo115(D); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
/* Al guardar recolección nueva, las tarjetas aparecen solas */
(function () { const ini = () => { if (typeof datosCargados !== 'undefined' && datosCargados) { TJ115.conocidos = new Set(registros.map(r => r.id)); return; } setTimeout(ini, 600); }; setTimeout(ini, 600);
  if (typeof guardarEstado !== 'function') return; const _g = guardarEstado;
  guardarEstado = function () { const r = _g.apply(this, arguments);
    try { if (TJ115.conocidos) { const lim = Date.now() - 15 * 60000; const nuevos = registros.filter(x => !TJ115.conocidos.has(x.id) && n0(x.kg) > 0 && (!x.creado || Date.parse(x.creado) > lim)); registros.forEach(x => TJ115.conocidos.add(x.id));
      if (nuevos.length && (W115().waCfg.tarjeta !== false)) { const f = nuevos[nuevos.length - 1].fecha; const ids = [...new Set(nuevos.filter(x => x.fecha === f).map(x => x.trabajadorId))];
        const abrir = (n) => { if (document.querySelector('.modal-overlay.open') && n < 12) return setTimeout(() => abrir(n + 1), 700); tarjetasDia115(f, ids); }; setTimeout(() => abrir(0), 900); } } } catch (e) {}
    return r; }; })();
