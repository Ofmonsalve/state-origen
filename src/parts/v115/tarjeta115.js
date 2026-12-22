/* ================= v115 · TARJETA DEL DÍA DE CADA RECOLECTOR =================
   Al guardar la recolección del día, la app arma para cada persona una tarjeta con su día: kilos, horas, rendimiento,
   lo que ganó, el detalle por lote, lo acumulado sin liquidar, los anticipos y el neto, y sus últimos días de cosecha.
   Es una imagen (1080 × 1350, el formato que WhatsApp muestra completo) para compartir desde el celular; al compartirla
   el reporte del día queda marcado como enviado. También se abre desde «Avisos por WhatsApp». */
const TJ115 = { conocidos: null, urls: [] };
const C115 = { monte: '#16291F', monte2: '#0D1913', oro: '#E3B967', oroC: '#F1D59A', marfil: '#F6EFE2', suave: 'rgba(246,239,226,.66)', tenue: 'rgba(246,239,226,.42)', linea: 'rgba(241,213,154,.22)' };
async function fuentes115() { try { await Promise.all(['400 96px "Instrument Serif"', 'italic 400 60px "Instrument Serif"', '400 40px Geist', '500 40px Geist', '600 40px Geist'].map(f => document.fonts.load(f))); } catch (e) {} }
function datosTarjeta115(tid, fecha) { const x = persona32(tid); if (!x) return null; const R = resumenDia32(tid, fecha); if (!R.rs.length) return null;
  const porLote = new Map(); R.rs.forEach(r => { const k = r.loteNombre || nombreLote(r.loteId); const o = porLote.get(k) || { kg: 0, v: 0, pase: r.pasada }; o.kg += n0(r.kg); o.v += costoRegistro(r); porLote.set(k, o); });
  const dias = [...new Set(registros.filter(r => r.trabajadorId === tid && r.fecha <= fecha).map(r => r.fecha))].sort().slice(-7).map(f => [f, registros.filter(r => r.trabajadorId === tid && r.fecha === f).reduce((s, r) => s + n0(r.kg), 0)]);
  let tarifa = ''; try { tarifa = txtPagoReg(R.rs[0]); } catch (e) {}
  const f = (fincasActivas()[0] || {}); return { x, R, porLote: [...porLote.entries()], dias, tarifa, finca: f.nombre || 'La finca', fecha, codigo: (R.rs[0] || {}).codigo || '', cod: codigoPersona32(tid) }; }
function dibujarTarjeta115(D) { const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Geist, system-ui, sans-serif';
  const txt = (t, x, y, font, col, al, ls) => { g.font = font; g.fillStyle = col; g.textAlign = al || 'left'; if ('letterSpacing' in g) g.letterSpacing = ls ? ls + 'px' : '0px'; g.fillText(t, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px'; };
  const caja = (x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
  const ajusta = (t, font, max) => { g.font = font; let s = String(t); while (g.measureText(s).width > max && s.length > 3) s = s.slice(0, -2) + '…'; return s; };
  // fondo: monte de noche, resplandor de oro y curvas de nivel
  const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#1B3326'); fondo.addColorStop(.55, C115.monte); fondo.addColorStop(1, C115.monte2); g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  const sol = g.createRadialGradient(900, 170, 10, 900, 170, 420); sol.addColorStop(0, 'rgba(241,213,154,.26)'); sol.addColorStop(.45, 'rgba(241,213,154,.07)'); sol.addColorStop(1, 'rgba(241,213,154,0)'); g.fillStyle = sol; g.fillRect(0, 0, W, H);
  g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(241,213,154,${.035 + k * .008})`; g.beginPath(); const y0 = 1010 + k * 40; for (let xx = -20; xx <= W + 20; xx += 20) { const yy = y0 + Math.sin(xx / 170 + k * .7) * 18 + Math.sin(xx / 61 + k) * 5; xx < 0 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); }
  // marca y encabezado
  g.save(); g.translate(96, 112); g.rotate(.5); g.fillStyle = C115.oro; g.beginPath(); g.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = C115.monte; g.lineWidth = 3.4; g.beginPath(); g.moveTo(1, -21); g.bezierCurveTo(-8, -7, 8, 7, -1, 21); g.stroke(); g.restore();
  txt(ajusta(D.finca.toUpperCase(), '600 30px ' + SANS, 520), 134, 123, '600 30px ' + SANS, C115.oroC, 'left', 6);
  txt(diaTxt32(D.fecha).replace(/^./, c => c.toUpperCase()) + ' de ' + D.fecha.slice(0, 4), W - 80, 123, '500 30px ' + SANS, C115.suave, 'right');
  g.strokeStyle = C115.linea; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 168); g.lineTo(W - 80, 168); g.stroke();
  // persona
  txt('REPORTE DE RECOLECCIÓN', 80, 250, '600 28px ' + SANS, C115.oro, 'left', 7);
  txt(ajusta(D.x.p.nombre, '400 112px ' + SERIF, 760), 80, 360, '400 112px ' + SERIF, C115.marfil);
  txt([D.cod, D.tarifa].filter(Boolean).join('  ·  '), 80, 414, '500 30px ' + SANS, C115.suave);
  g.beginPath(); g.arc(W - 150, 318, 70, 0, Math.PI * 2); g.fillStyle = 'rgba(241,213,154,.10)'; g.fill(); g.strokeStyle = C115.oro; g.lineWidth = 3; g.stroke();
  txt(iniciales(D.x.p.nombre), W - 150, 340, '400 64px ' + SERIF, C115.oroC, 'center');
  // cifras del día
  caja(64, 462, W - 128, 300, 36, 'rgba(255,248,236,.055)', 'rgba(241,213,154,.24)');
  txt('CEREZA RECOGIDA', 112, 530, '600 26px ' + SANS, C115.tenue, 'left', 5);
  const kg = num(redondear(D.R.kg, 1)); txt(kg, 106, 668, '400 150px ' + SANS, C115.marfil); g.font = '400 150px ' + SANS; const wkg = g.measureText(kg).width; txt('kg', 106 + wkg + 16, 668, '500 44px ' + SANS, C115.suave);
  txt(D.R.horas ? num(redondear(D.R.horas, 1)) + ' h de trabajo · ' + num(redondear(D.R.kg / D.R.horas, 1)) + ' kg por hora' : 'Día de recolección', 112, 724, '500 30px ' + SANS, C115.suave);
  g.strokeStyle = C115.linea; g.beginPath(); g.moveTo(632, 506); g.lineTo(632, 718); g.stroke();
  txt('GANÓ HOY', 676, 530, '600 26px ' + SANS, C115.tenue, 'left', 5);
  txt(fmt(D.R.valor), 672, 640, '400 92px ' + SERIF, C115.oroC);
  txt(D.R.rs.length === 1 ? 'una pesada' : D.R.rs.length + ' pesadas', 676, 700, '500 28px ' + SANS, C115.tenue);
  // detalle por lote (dos filas como máximo; si recogió en más lotes se resumen)
  let y = 820; txt('DETALLE DEL DÍA', 80, y, '600 26px ' + SANS, C115.oro, 'left', 6);
  const PL = D.porLote.length > 2 ? [D.porLote[0], ['Otros ' + (D.porLote.length - 1) + ' lotes', D.porLote.slice(1).reduce((a, [, o]) => ({ kg: a.kg + o.kg, v: a.v + o.v }), { kg: 0, v: 0 })]] : D.porLote;
  PL.forEach(([lote, o]) => { y += 52; txt(ajusta(lote + (o.pase ? '  ·  pase ' + o.pase : ''), '500 33px ' + SANS, 540), 80, y, '500 33px ' + SANS, C115.marfil); txt(num(redondear(o.kg, 1)) + ' kg', 760, y, '500 33px ' + SANS, C115.suave, 'right'); txt(fmt(o.v), W - 80, y, '600 33px ' + SANS, C115.marfil, 'right'); g.strokeStyle = 'rgba(246,239,226,.08)'; g.beginPath(); g.moveTo(80, y + 20); g.lineTo(W - 80, y + 20); g.stroke(); });
  // saldo
  y += 82; const cols = [['Sin liquidar · ' + D.R.dias + (D.R.dias === 1 ? ' día' : ' días'), fmt(D.R.bruto), num(redondear(D.R.kgAc, 1)) + ' kg'], ['Anticipos y préstamos', D.R.ant ? '−' + fmt(D.R.ant) : '$0', 'por descontar'], ['Neto a la fecha', fmt(D.R.neto), D.R.neto >= 0 ? 'a su favor' : 'saldo pendiente']];
  const cw = (W - 160) / 3; cols.forEach((c, i) => { const x0 = 80 + i * cw; txt(c[0], x0, y, '500 25px ' + SANS, C115.tenue); txt(c[1], x0, y + 50, i === 2 ? '600 42px ' + SANS : '500 40px ' + SANS, i === 2 ? C115.oroC : C115.marfil); txt(c[2], x0, y + 84, '500 24px ' + SANS, C115.tenue); });
  // sus últimos días de cosecha
  if (D.dias.length >= 2) { txt('SUS ÚLTIMOS DÍAS DE COSECHA', 80, 1152, '600 22px ' + SANS, C115.tenue, 'left', 5);
    const bx = 80, by = 1266, bw = W - 160, bh = 72, mx = Math.max(...D.dias.map(d => d[1]), 1), n = D.dias.length, w = Math.min(64, bw / n - 30);
    D.dias.forEach(([f, k], i) => { const cx = bx + (i + .5) * bw / n, hh = Math.max(6, k / mx * bh); const hoy = f === D.fecha; g.fillStyle = hoy ? C115.oro : 'rgba(241,213,154,.32)'; g.beginPath(); g.roundRect(cx - w / 2, by - hh, w, hh, 8); g.fill();
      txt(num(Math.round(k)), cx, by - hh - 10, (hoy ? '600 ' : '500 ') + '21px ' + SANS, hoy ? C115.oroC : C115.suave, 'center');
      txt(DIAS_LARGOS[(parseFecha(f).getUTCDay() + 6) % 7].slice(0, 3).toLowerCase() + ' ' + parseFecha(f).getUTCDate(), cx, by + 30, (hoy ? '600 ' : '500 ') + '21px ' + SANS, hoy ? C115.oroC : C115.tenue, 'center'); }); }
  txt('State Origen', W / 2, H - 22, '500 20px ' + SANS, 'rgba(246,239,226,.30)', 'center', 3);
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
