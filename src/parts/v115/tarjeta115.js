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
  const f = (fincasActivas()[0] || {}); let sem = ''; try { sem = semanaISO(fecha); } catch (e) {}
  return { x, R, porLote: [...porLote.entries()], dias, prom, puesto, nPers: orden.length, totFinca, est, kgh, franja, ini, fin, pausa, pesadas, factor, verdes: verdes.length ? verdes.reduce((s, v) => s + n0(v), 0) / verdes.length : null,
    ciclo: (typeof CICLO_TXT === 'function' ? CICLO_TXT(r0.tipo) : (r0.tipo || 'Cosecha')) + (r0.pasada ? ' · pase ' + r0.pasada : ''), cond: r0.condicion || '', tarifa, finca: f.nombre || 'La finca', lugar: [f.municipio, f.departamento].filter(Boolean).join(', '), sem, fecha, codigo: r0.codigo || '', cod: codigoPersona32(tid) }; }
function dibujarTarjeta115(D) { const hm = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const conHora = D.pesadas.filter(p => hm(p.h) != null), nPL = Math.min(2, D.porLote.length), yLiq = 1222 + 70 + (conHora.length >= 2 ? 196 : 0) + 12 + 50 * nPL + 54;
  const W = 1080, H = yLiq + (D.dias.length >= 2 ? 510 : 330), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Geist, system-ui, sans-serif', M = 72;
  const ls = v => { if ('letterSpacing' in g) g.letterSpacing = (v || 0) + 'px'; };
  const txt = (t, x, y, font, col, al, sp) => { g.font = font; g.fillStyle = col; g.textAlign = al || 'left'; ls(sp); g.fillText(t, x, y); ls(0); };
  const ancho = (t, font, sp) => { g.font = font; ls(sp); const w = g.measureText(t).width; ls(0); return w; };
  const ajusta = (t, font, max) => { g.font = font; let s = String(t); while (g.measureText(s).width > max && s.length > 3) s = s.slice(0, -2) + '…'; return s; };
  const caja = (x, y, w, h, r, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  const linea = (x1, y1, x2, y2, col, lw, dash) => { g.save(); g.strokeStyle = col; g.lineWidth = lw || 1.5; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
  const vidrio = 'rgba(255,248,236,.05)', canto = 'rgba(241,213,154,.22)';
  // ---- fondo: monte nocturno, resplandor, grano y curvas de nivel
  const fondo = g.createLinearGradient(0, 0, W, H); fondo.addColorStop(0, '#1E3a2B'); fondo.addColorStop(.45, '#142a1f'); fondo.addColorStop(1, '#0B1611'); g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  const sol = g.createRadialGradient(880, 150, 10, 880, 150, 520); sol.addColorStop(0, 'rgba(241,213,154,.24)'); sol.addColorStop(.4, 'rgba(241,213,154,.07)'); sol.addColorStop(1, 'rgba(241,213,154,0)'); g.fillStyle = sol; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(241,213,154,${.028 + (k % 4) * .009})`; g.lineWidth = 1.4; g.beginPath(); const y0 = 40 + k * 22; for (let xx = 520; xx <= W + 20; xx += 16) { const yy = y0 + Math.sin(xx / 120 + k * .55) * 14 + Math.cos(xx / 47 + k) * 4; xx === 520 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); }
  let sem = 7; for (let i = 0; i < 1400; i++) { sem = (sem * 9301 + 49297) % 233280; const rx = sem / 233280 * W; sem = (sem * 9301 + 49297) % 233280; const ry = sem / 233280 * H; g.fillStyle = 'rgba(255,255,255,.018)'; g.fillRect(rx, ry, 1.4, 1.4); }
  caja(22, 22, W - 44, H - 44, 34, null, 'rgba(241,213,154,.16)', 1.5); caja(32, 32, W - 64, H - 64, 28, null, 'rgba(241,213,154,.07)', 1);
  // ---- encabezado
  g.save(); g.translate(M + 18, 106); g.rotate(.5); const gb = g.createLinearGradient(-18, -24, 18, 24); gb.addColorStop(0, '#F3D693'); gb.addColorStop(1, '#B9873A'); g.fillStyle = gb; g.beginPath(); g.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#142a1f'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(1, -21); g.bezierCurveTo(-8, -7, 8, 7, -1, 21); g.stroke(); g.restore();
  txt(ajusta(D.finca.toUpperCase(), '600 30px ' + SANS, 460), M + 54, 104, '600 30px ' + SANS, '#F1D59A', 'left', 6);
  if (D.lugar) txt(ajusta(D.lugar, '500 22px ' + SANS, 460), M + 54, 136, '500 22px ' + SANS, 'rgba(246,239,226,.5)', 'left', 1);
  const dTxt = diaTxt32(D.fecha).replace(/^./, c => c.toUpperCase()); txt(dTxt, W - M, 104, '500 28px ' + SANS, 'rgba(246,239,226,.8)', 'right');
  txt(D.fecha.slice(0, 4) + (D.sem ? '  ·  semana ' + D.sem : ''), W - M, 136, '500 22px ' + SANS, 'rgba(246,239,226,.5)', 'right', 1);
  linea(M, 172, W - M, 172, 'rgba(241,213,154,.24)', 1.5);
  // ---- persona
  txt('REPORTE DIARIO DE RECOLECCIÓN', M, 236, '600 24px ' + SANS, '#E3B967', 'left', 7);
  { let fn = 108; while (ancho(D.x.p.nombre, '400 ' + fn + 'px ' + SERIF) > 700 && fn > 64) fn -= 4; txt(ajusta(D.x.p.nombre, '400 ' + fn + 'px ' + SERIF, 720), M - 4, 340, '400 ' + fn + 'px ' + SERIF, '#F7F0E3'); }
  let cx = M, cy = 372; [D.cod, D.tarifa, D.ciclo, D.cond && D.cond !== 'Normal' ? D.cond : ''].filter(Boolean).forEach(t => { const w = ancho(t, '500 22px ' + SANS) + 32; if (cx + w > W - 250) return; caja(cx, cy, w, 42, 21, 'rgba(241,213,154,.07)', 'rgba(241,213,154,.28)', 1.4); txt(t, cx + 16, cy + 29, '500 22px ' + SANS, 'rgba(246,239,226,.86)'); cx += w + 10; });
  const ax = W - M - 78, ay = 300; const ra = g.createLinearGradient(ax - 80, ay - 80, ax + 80, ay + 80); ra.addColorStop(0, '#F3D693'); ra.addColorStop(1, '#9C6E2A');
  g.beginPath(); g.arc(ax, ay, 78, 0, Math.PI * 2); g.fillStyle = 'rgba(241,213,154,.08)'; g.fill(); g.lineWidth = 4; g.strokeStyle = ra; g.stroke(); g.beginPath(); g.arc(ax, ay, 66, 0, Math.PI * 2); g.lineWidth = 1; g.strokeStyle = 'rgba(241,213,154,.35)'; g.stroke();
  txt(iniciales(D.x.p.nombre), ax, ay + 24, '400 70px ' + SERIF, '#F1D59A', 'center');
  if (D.nPers > 1 && D.puesto <= 3) { const t = D.puesto === 1 ? 'Mejor del día' : 'Puesto ' + D.puesto + ' de ' + D.nPers; const w = ancho(t, '600 20px ' + SANS, 1) + 30; caja(ax - w / 2, ay + 92, w, 36, 18, '#E3B967'); txt(t, ax, ay + 117, '600 20px ' + SANS, '#1A140B', 'center', 1); }
  // ---- cifras del día
  const hy = 452, hh = 312; caja(M - 8, hy, W - 2 * M + 16, hh, 34, vidrio, canto);
  txt('CEREZA RECOLECTADA', M + 34, hy + 62, '600 22px ' + SANS, 'rgba(246,239,226,.5)', 'left', 5);
  const kg = num(redondear(D.R.kg, 1)); txt(kg, M + 26, hy + 196, '300 156px ' + SANS, '#F7F0E3', 'left', -4); txt('kg', M + 34 + ancho(kg, '300 156px ' + SANS, -4), hy + 196, '500 42px ' + SANS, 'rgba(246,239,226,.6)');
  txt((() => { const np = D.R.rs.reduce((s, r) => s + Math.max(1, (r.pesadas || []).length), 0); return np + (np === 1 ? ' pesada' : ' pesadas'); })() + '  ·  ' + D.porLote.length + (D.porLote.length === 1 ? ' lote' : ' lotes'), M + 34, hy + 232, '500 24px ' + SANS, 'rgba(246,239,226,.6)');
  linea(600, hy + 40, 600, hy + 262, 'rgba(241,213,154,.2)', 1.5);
  txt('GANÓ HOY', 640, hy + 62, '600 22px ' + SANS, 'rgba(246,239,226,.5)', 'left', 5);
  const val = fmt(D.R.valor); let fv = 96; while (ancho(val, '400 ' + fv + 'px ' + SERIF) > W - M - 640 - 10 && fv > 60) fv -= 4; const gv = g.createLinearGradient(640, hy + 100, 640, hy + 190); gv.addColorStop(0, '#F6DFA6'); gv.addColorStop(1, '#D3A24E');
  g.font = '400 ' + fv + 'px ' + SERIF; g.fillStyle = gv; g.textAlign = 'left'; g.fillText(val, 636, hy + 186);
  txt(D.tarifa ? 'a ' + D.tarifa.replace('/kg', ' por kilo') : 'valor del día', 640, hy + 244, '500 24px ' + SANS, 'rgba(246,239,226,.6)');
  if (D.totFinca > 0 && D.nPers > 1) { const p = D.R.kg / D.totFinca; const bx = M + 34, bw = W - 2 * M - 60, by = hy + hh - 30; caja(bx, by, bw, 8, 4, 'rgba(246,239,226,.08)'); const gg = g.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, '#B9873A'); gg.addColorStop(1, '#F1D59A'); caja(bx, by, Math.max(10, bw * p), 8, 4, gg);
    txt(num(redondear(p * 100, 0)) + ' % de la cosecha de la finca hoy (' + num(Math.round(D.totFinca)) + ' kg)', bx, by - 14, '500 20px ' + SANS, 'rgba(246,239,226,.5)'); }
  // ---- indicadores técnicos (2 × 2)
  const ty = hy + hh + 26, tw = (W - 2 * M - 20) / 2, th = 196; const tile = (i, j) => { const x = M + i * (tw + 20), y = ty + j * (th + 20); caja(x, y, tw, th, 26, vidrio, 'rgba(241,213,154,.16)', 1.4); return [x + 28, y]; };
  { const [x, y] = tile(0, 0); txt('RENDIMIENTO', x, y + 44, '600 20px ' + SANS, 'rgba(246,239,226,.5)', 'left', 4);
    const v = D.kgh != null ? num(redondear(D.kgh, 1)) : '—'; txt(v, x, y + 118, '300 64px ' + SANS, '#F7F0E3', 'left', -1); txt('kg/h', x + ancho(v, '300 64px ' + SANS, -1) + 10, y + 118, '500 24px ' + SANS, 'rgba(246,239,226,.6)');
    if (D.est && D.kgh != null) { const gx = x + tw - 120, gy = y + 122, r = 64, mx = D.est.alto * 1.25; const ang = v => Math.PI + Math.min(1, Math.max(0, v / mx)) * Math.PI;
      [[0, D.est.min, 'rgba(238,138,116,.55)'], [D.est.min, D.est.opt, 'rgba(230,182,90,.6)'], [D.est.opt, D.est.alto, 'rgba(143,199,154,.7)'], [D.est.alto, mx, 'rgba(241,213,154,.85)']].forEach(([a, b, c]) => { g.beginPath(); g.arc(gx, gy, r, ang(a) + .02, ang(b) - .02); g.strokeStyle = c; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); });
      const an = ang(D.kgh); g.lineCap = 'butt'; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(an) * (r - 4), gy + Math.sin(an) * (r - 4)); g.strokeStyle = '#F7F0E3'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(gx, gy, 8, 0, Math.PI * 2); g.fillStyle = '#F7F0E3'; g.fill(); }
    txt((D.franja ? D.franja : 'Sin horas registradas') + (D.est ? '  ·  estándar ' + num(D.est.opt) + ' kg/h' : ''), x, y + 166, '500 21px ' + SANS, D.franja === 'Bajo' ? '#EE8A74' : D.franja === 'Bajo-óptimo' ? '#E6B65A' : '#9ED0A8'); }
  { const [x, y] = tile(1, 0); txt('JORNADA', x, y + 44, '600 20px ' + SANS, 'rgba(246,239,226,.5)', 'left', 4);
    const hrs = D.R.horas ? num(redondear(D.R.horas, 1)) : '—'; txt(hrs, x, y + 118, '300 64px ' + SANS, '#F7F0E3', 'left', -1); txt('horas', x + ancho(hrs, '300 64px ' + SANS, -1) + 10, y + 118, '500 24px ' + SANS, 'rgba(246,239,226,.6)');
    txt(D.ini && D.fin ? D.ini + ' a ' + D.fin + (D.pausa ? '  ·  pausa ' + num(D.pausa) + ' min' : '') : 'Horario sin registrar', x, y + 166, '500 21px ' + SANS, 'rgba(246,239,226,.66)'); }
  { const [x, y] = tile(0, 1); txt('PERGAMINO ESTIMADO', x, y + 44, '600 20px ' + SANS, 'rgba(246,239,226,.5)', 'left', 4); const pg = D.R.kg / D.factor;
    const v = num(redondear(pg, 1)); txt(v, x, y + 118, '300 64px ' + SANS, '#F7F0E3', 'left', -1); txt('kg', x + ancho(v, '300 64px ' + SANS, -1) + 10, y + 118, '500 24px ' + SANS, 'rgba(246,239,226,.6)');
    txt('≈ ' + num(redondear(pg / 12.5, 1)) + ' @  ·  factor ' + num(D.factor) + (D.verdes != null ? '  ·  verdes ' + num(redondear(D.verdes, 1)) + ' %' : ''), x, y + 166, '500 21px ' + SANS, 'rgba(246,239,226,.66)'); }
  { const [x, y] = tile(1, 1); txt('FRENTE A SU PROMEDIO', x, y + 44, '600 20px ' + SANS, 'rgba(246,239,226,.5)', 'left', 4);
    if (D.prom) { const pc = (D.R.kg / D.prom - 1) * 100; const t = (pc >= 0 ? '+' : '−') + num(redondear(Math.abs(pc), 0)) + ' %'; txt(t, x, y + 118, '300 64px ' + SANS, pc >= 0 ? '#9ED0A8' : '#EE8A74', 'left', -1);
      txt('promedio de ' + D.dias.filter(d => d[0] < D.fecha).length + ' días: ' + num(Math.round(D.prom)) + ' kg', x, y + 166, '500 21px ' + SANS, 'rgba(246,239,226,.66)'); }
    else { txt('Primer día', x, y + 118, '400 56px ' + SERIF, '#F1D59A'); txt('aún no hay días anteriores', x, y + 166, '500 21px ' + SANS, 'rgba(246,239,226,.66)'); } }
  // ---- recorrido del día: pesadas en el tiempo (o detalle por lote si no hay horas)
  let y = ty + 2 * th + 20 + 70;
  if (conHora.length >= 2) { txt('PESADAS DEL DÍA', M, y, '600 22px ' + SANS, '#E3B967', 'left', 6); const t0 = Math.min(hm(D.ini) ?? 1e9, ...conHora.map(p => hm(p.h))), t1 = Math.max(hm(D.fin) ?? 0, ...conHora.map(p => hm(p.h))); const lx = M + 20, lw = W - 2 * M - 40, ly = y + 86, mk = Math.max(...conHora.map(p => p.kg), 1);
    linea(lx, ly, lx + lw, ly, 'rgba(241,213,154,.35)', 2); txt(D.ini || '', lx, ly + 44, '500 20px ' + SANS, 'rgba(246,239,226,.5)', 'left'); txt(D.fin || '', lx + lw, ly + 44, '500 20px ' + SANS, 'rgba(246,239,226,.5)', 'right');
    conHora.forEach(p => { const px = lx + (hm(p.h) - t0) / ((t1 - t0) || 1) * lw, rr = 8 + p.kg / mk * 14; g.beginPath(); g.arc(px, ly, rr, 0, Math.PI * 2); g.fillStyle = 'rgba(241,213,154,.18)'; g.fill(); g.beginPath(); g.arc(px, ly, 6, 0, Math.PI * 2); g.fillStyle = '#F1D59A'; g.fill(); txt(num(redondear(p.kg, 1)), px, ly - rr - 10, '600 20px ' + SANS, '#F7F0E3', 'center'); });
    y += 196; }
  txt('DETALLE POR LOTE', M, y, '600 22px ' + SANS, '#E3B967', 'left', 6); y += 12;
  const PL = D.porLote.length > 2 ? [D.porLote[0], ['Otros ' + (D.porLote.length - 1) + ' lotes', D.porLote.slice(1).reduce((a, [, o]) => ({ kg: a.kg + o.kg, v: a.v + o.v, n: a.n + o.n }), { kg: 0, v: 0, n: 0 })]] : D.porLote;
  PL.forEach(([lote, o]) => { y += 50; txt(ajusta(lote + (o.pase ? '  ·  pase ' + o.pase : ''), '500 30px ' + SANS, 470), M, y, '500 30px ' + SANS, '#F7F0E3'); txt(o.n + (o.n === 1 ? ' pesada' : ' pesadas'), 650, y, '500 24px ' + SANS, 'rgba(246,239,226,.5)', 'right'); txt(num(redondear(o.kg, 1)) + ' kg', 820, y, '500 30px ' + SANS, 'rgba(246,239,226,.75)', 'right'); txt(fmt(o.v), W - M, y, '600 30px ' + SANS, '#F7F0E3', 'right'); linea(M, y + 18, W - M, y + 18, 'rgba(246,239,226,.08)', 1.2); });
  // ---- liquidación
  y += 54; caja(M - 8, y, W - 2 * M + 16, 150, 28, 'rgba(241,213,154,.06)', 'rgba(241,213,154,.3)', 1.6); const cw = (W - 2 * M) / 3;
  [['Sin liquidar · ' + D.R.dias + (D.R.dias === 1 ? ' día' : ' días'), fmt(D.R.bruto), num(redondear(D.R.kgAc, 1)) + ' kg de cereza'], ['Anticipos y préstamos', D.R.ant ? '−' + fmt(D.R.ant) : '$0', 'se descuentan al liquidar'], ['Neto a su favor', fmt(D.R.neto), 'a la fecha']].forEach((c, i) => { const x0 = M + 24 + i * cw; if (i) linea(M + i * cw, y + 26, M + i * cw, y + 124, 'rgba(241,213,154,.18)', 1.2);
    txt(c[0], x0, y + 44, '500 21px ' + SANS, 'rgba(246,239,226,.55)'); txt(c[1], x0, y + 96, i === 2 ? '600 40px ' + SANS : '500 38px ' + SANS, i === 2 ? '#F1D59A' : '#F7F0E3'); txt(c[2], x0, y + 128, '500 19px ' + SANS, 'rgba(246,239,226,.45)'); });
  // ---- últimos días
  y += 196; if (D.dias.length >= 2) { txt('SUS ÚLTIMOS DÍAS DE COSECHA', M, y, '600 20px ' + SANS, 'rgba(246,239,226,.5)', 'left', 5);
    const bx = M, bw = W - 2 * M, by = y + 128, bh = 76, mx = Math.max(...D.dias.map(d => d[1]), 1), n = D.dias.length, w = Math.min(60, bw / n - 34);
    if (D.prom) { const yp = by - D.prom / mx * bh; linea(bx, yp, bx + bw, yp, 'rgba(241,213,154,.38)', 1.4, [6, 6]); }
    D.dias.forEach(([f, k], i) => { const cxx = bx + (i + .5) * bw / n, h2 = Math.max(6, k / mx * bh); const hoy = f === D.fecha; const gb2 = g.createLinearGradient(0, by - h2, 0, by); gb2.addColorStop(0, hoy ? '#F3D693' : 'rgba(241,213,154,.42)'); gb2.addColorStop(1, hoy ? '#B9873A' : 'rgba(241,213,154,.16)'); g.fillStyle = gb2; g.beginPath(); g.roundRect(cxx - w / 2, by - h2, w, h2, 8); g.fill();
      txt(num(Math.round(k)), cxx, by - h2 - 10, (hoy ? '600 ' : '500 ') + '20px ' + SANS, hoy ? '#F1D59A' : 'rgba(246,239,226,.66)', 'center');
      txt(DIAS_LARGOS[(parseFecha(f).getUTCDay() + 6) % 7].slice(0, 3).toLowerCase() + ' ' + parseFecha(f).getUTCDate(), cxx, by + 30, (hoy ? '600 ' : '500 ') + '20px ' + SANS, hoy ? '#F1D59A' : 'rgba(246,239,226,.45)', 'center'); }); }
  // ---- pie: código verificable
  const fy = H - 104; linea(M, fy - 22, W - M, fy - 22, 'rgba(241,213,154,.18)', 1.2);
  let qx = M; try { const Q = D.codigo && typeof qrMatriz32 === 'function' ? qrMatriz32(D.codigo) : null; if (Q) { const sz = 64, c = sz / Q.n; caja(M - 6, fy - 6, sz + 12, sz + 12, 8, '#F7F0E3'); g.fillStyle = '#142a1f'; for (let r = 0; r < Q.n; r++) for (let k = 0; k < Q.n; k++) if (Q.d(r, k)) g.fillRect(M + k * c, fy + r * c, Math.ceil(c), Math.ceil(c)); qx = M + sz + 30; } } catch (e) {}
  if (D.codigo) { txt('Código del registro', qx, fy + 24, '500 19px ' + SANS, 'rgba(246,239,226,.45)'); txt(D.codigo, qx, fy + 56, '600 22px ' + SANS, 'rgba(246,239,226,.8)', 'left', 1); }
  txt('State Origen', W - M, fy + 24, '400 30px ' + SERIF, '#F1D59A', 'right'); txt('Si ve alguna diferencia, responda este mensaje', W - M, fy + 56, '500 19px ' + SANS, 'rgba(246,239,226,.45)', 'right');
  return cv; }
async function tarjetaBlob115(D) { await fuentes115(); const cv = dibujarTarjeta115(D); return new Promise(r => cv.toBlob(b => r(b), 'image/png')); }
const archivo115 = D => 'Reporte ' + D.x.p.nombre.replace(/[^\p{L}\p{N} ]/gu, '') + ' ' + D.fecha + '.png';
async function tarjetasDia115(fecha, ids) { fecha = fecha || [...new Set(registros.map(r => r.fecha))].sort().pop(); if (!fecha) { toast('Aún no hay recolección registrada.', 'err'); return; }
  ids = ids || [...new Set(registros.filter(r => r.fecha === fecha).map(r => r.trabajadorId))];
  const L = ids.map(id => datosTarjeta115(id, fecha)).filter(Boolean); if (!L.length) { toast('No hay recolección de esas personas ese día.', 'err'); return; }
  TJ115.urls.forEach(u => URL.revokeObjectURL(u)); TJ115.urls = []; TJ115.L = L; TJ115.b = [];
  openModal(`<h3>Tarjetas del día</h3><p class="hint">${esc(diaTxt32(fecha).replace(/^./, c => c.toUpperCase()))} · ${L.length === 1 ? 'una persona' : L.length + ' personas'}. Cada tarjeta resume el día de recolección y lo que ganó. Al compartirla, el reporte del día queda como enviado.</p>
    <div class="t115">${L.map((D, i) => `<figure class="t115-f"><div class="t115-i" id="t115-i${i}"><span>Preparando la tarjeta…</span></div><figcaption><b>${esc(D.x.p.nombre)}</b><span>${num(redondear(D.R.kg, 1))} kg · ${fmt(D.R.valor)}${(X32().wa[fecha] || {})[D.x.p.id] ? ' · enviada' : ''}</span></figcaption>
      <div class="t115-a"><button class="btn primary small" onclick="compartir115(${i})">Compartir</button><button class="btn ghost small" onclick="descargar115(${i})">Descargar</button></div></figure>`).join('')}</div>
    <div class="modal-actions"><button class="btn primary" onclick="closeModal()">Listo</button></div>`, true);
  for (let i = 0; i < L.length; i++) { const b = await tarjetaBlob115(L[i]); TJ115.b[i] = b; const u = URL.createObjectURL(b); TJ115.urls.push(u); const h = document.getElementById('t115-i' + i); if (h) h.innerHTML = `<img src="${u}" alt="Tarjeta del día de ${esc(L[i].x.p.nombre)}">`; } }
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
