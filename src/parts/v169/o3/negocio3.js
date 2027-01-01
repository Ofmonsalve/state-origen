/* ---------- NEGOCIO: el precio que se lee con el dedo, el resultado del año y los documentos ---------- */
const vv3 = v => { try { return n169(valorVenta(v).neto); } catch (e) { return n169(v.kg) * n169(v.precio); } };
function resultado3() { const d0 = dias169(hoy169(), -364); const A = 'los últimos doce meses'; const en = x => String(x.fecha || '') >= d0 && String(x.fecha || '') <= hoy169();
  const ing = (ventas || []).filter(en).reduce((s, v) => s + vv3(v), 0);
  const rec = (pagos || []).filter(en).reduce((s, p) => s + n169(p.valorNeto), 0); const ins = (insumos || []).filter(en).reduce((s, x) => s + n169(x.costo || x.valor), 0);
  const lab = (labores || []).filter(en).filter(x => !x.pagoId).reduce((s, x) => s + n169(x.costo), 0);
  return { A, ing, rec, ins, lab, res: ing - rec - ins - lab }; }
function casaNegocio3() {
  let P = null; try { P = precioRefCarga(); } catch (e) {} let S = { P: [] }; try { S = serieFNC114() || S; } catch (e) {}
  const pts = (S.P || []).map(p => [String(p[0]).slice(0, 10), n169(p[1])]).filter(p => p[1] > 0); const v = P && P.v ? n169(P.v) : (pts.length ? pts[pts.length - 1][1] : 0);
  const prev = pts.length > 1 ? pts[pts.length - 2][1] : 0; const dd = prev ? v - prev : 0; const uf = P && P.fecha ? P.fecha : (pts.length ? pts[pts.length - 1][0] : '');
  const viejo = uf ? Math.round((new Date(hoy169() + 'T12:00:00') - new Date(uf + 'T12:00:00')) / 864e5) : 0;
  const R = resultado3(); const mx = Math.max(1, R.ing, R.rec + R.ins + R.lab);
  const fila = (t, val, cls, tot) => `<div class="${tot ? 'tot' : ''}"><span>${t}</span><b>${val < 0 ? '−' : ''}${plata169(Math.abs(val))}</b>${tot ? '' : `<i class="${cls}" style="width:${Math.max(1, Math.abs(val) / mx * 100).toFixed(1)}%"></i>`}</div>`;
  const V = (ventas || []).slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 4);
  const filasV = V.map(x => `<button type="button" class="o3-fila" onclick="abrir3('comercial')"><span class="l">${e169(x.comprador || 'Venta')}</span><span class="v">${plata169(vv3(x))}</span><span class="s">${e169([x.tipo, num169(x.kg) + ' kg', fcorta169(x.fecha)].filter(Boolean).join(' · '))}</span></button>`).join('');
  const docs = [['ejecutivo', 'Informe ejecutivo', 'Resultados y decisiones'], ['cosecha', 'Informe de cosecha', 'Kilos, pases y recolectores'], ['origen', 'Ficha de origen', 'La finca y sus lotes']];
  const portadas = docs.map(([id, t, s]) => `<button type="button" onclick="docNeg3('${id}', this)"><canvas data-t="${e169(t)}" aria-hidden="true"></canvas><b>${e169(t)}</b><span>${e169(s)}</span></button>`).join('')
    + `<button type="button" onclick="abrir3('reportes')"><canvas data-t="Todos los informes" data-todos="1" aria-hidden="true"></canvas><b>Todos</b><span>Más de 50 documentos</span></button>`;
  return `<header class="n3-cab n3i"><div class="luz3"></div><img class="n3-rama" src="neblina3d/o3/rama.webp" alt="" decoding="async"><p class="c3-esp"><span>Carga de 125 kg · pergamino seco</span><span class="o3-num">${uf ? fcorta169(uf) : ''}</span></p>
      <p class="n3-precio o3-num" id="n3-precio">${v ? platax169(v) : '—'}</p>
      <p class="n3-cambio ${viejo > 3 ? 'gris' : dd > 0 ? 'up' : dd < 0 ? 'dn' : 'gris'}" id="n3-cambio">${viejo > 3 ? `Precio de referencia del ${fcorta169(uf)}, hace ${viejo} días` : dd ? `${dd > 0 ? '▲' : '▼'} ${platax169(Math.abs(dd))} frente al dato anterior` : 'Sin cambio frente al dato anterior'}</p>
      <div class="n3-graf vidrio3" id="n3-graf" data-n="${pts.length}"></div></header>
    <div class="o3-cols">
      <section class="o3-sec"><h2>El resultado del año</h2><p class="o3-lectura">${R.ing || R.rec || R.ins || R.lab ? `En ${R.A}, con lo registrado, la finca va <b>${R.res >= 0 ? 'a favor' : 'en contra'} por ${plata169(Math.abs(R.res))}</b>.` : 'Aún no hay ventas ni gastos registrados en los últimos doce meses.'}</p>
        <div class="n3-res vidrio3">${fila('Ventas', R.ing, 'mas')}${fila('Recolección pagada', -R.rec, 'menos')}${fila('Insumos', -R.ins, 'menos')}${fila('Labores sin liquidar', -R.lab, 'menos')}${fila('Resultado', R.res, '', true)}</div></section>
      <section class="o3-sec"><h2>Ventas</h2>${filasV ? `<div class="o3-tabla">${filasV}</div>` : '<p class="o3-lectura">Todavía no hay ventas registradas.</p>'}
        <div class="o3-acciones"><button type="button" class="o3-sec2" onclick="try{nuevaVenta()}catch(e){try{abrirVenta()}catch(x){abrir3('comercial')}}">${sv3('mas')}<span>Registrar una venta</span></button></div></section></div>
    <section class="o3-sec"><h2>Documentos</h2><div class="n3-portadas">${portadas}</div></section>
    <section class="o3-sec"><h2>Todo lo de Negocio</h2>${indice3('negocio')}</section>`;
}
function docNeg3(id, b) { toque3(8); try { if (id === 'origen') { abrir3('reportes'); return; } generarReporte(id, b); } catch (e) { abrir3('reportes'); } }
function grafPrecio3() {
  const el = document.getElementById('n3-graf'); if (!el) return; let S = { P: [] }; try { S = serieFNC114() || S; } catch (e) {}
  const pts = (S.P || []).map(p => [String(p[0]).slice(0, 10), n169(p[1])]).filter(p => p[1] > 0).slice(-90); if (pts.length < 3) { el.style.display = 'none'; return; }
  const W = el.clientWidth || 380, H = el.clientHeight || 220, pt = 20, pb = 24; const ys = pts.map(p => p[1]); const mn = Math.min(...ys), mx = Math.max(...ys); const rg = Math.max(1, mx - mn);
  const X = i => i * (W - 2) / (pts.length - 1) + 1, Y = v => pt + (H - pt - pb) * (1 - (v - mn) / rg);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' '); const sube = ys[ys.length - 1] >= ys[0]; const col = '#F6EFE4';
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(X(i) - X(i - 1), Y(pts[i][1]) - Y(pts[i - 1][1]));
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio de referencia de la carga">
    <defs><linearGradient id="n3g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <path class="area" fill="url(#n3g)" d="${d} L${X(pts.length - 1)} ${H - pb} L${X(0)} ${H - pb}Z"/><path class="lin" stroke="${col}" style="--len:${len.toFixed(0)}" d="${d}"/>
    <line class="cursor" x1="0" x2="0" y1="${pt - 8}" y2="${H - pb}"/><circle class="pto" r="6" fill="#E4583B" cx="0" cy="0"/>
    <text class="eje" x="8" y="${H - 6}" style="font:500 11px var(--f-m);fill:var(--e-t3)">${fcorta169(pts[0][0])}</text><text x="${W - 8}" y="${H - 6}" text-anchor="end" style="font:500 11px var(--f-m);fill:var(--e-t3)">${fcorta169(pts[pts.length - 1][0])}</text>
    <text x="${W - 8}" y="${pt - 6}" text-anchor="end" style="font:500 11px var(--f-m);fill:var(--e-t3)">máx ${plata169(mx)}</text></svg>`;
  const sv = el.querySelector('svg'), cu = sv.querySelector('.cursor'), po = sv.querySelector('.pto'); const pr = document.getElementById('n3-precio'), ca = document.getElementById('n3-cambio');
  const t0 = pr ? pr.textContent : '', c0 = ca ? ca.textContent : '', k0 = ca ? ca.className : ''; let ult = -1;
  const mover = e => { const r = sv.getBoundingClientRect(); const i = Math.max(0, Math.min(pts.length - 1, Math.round((e.clientX - r.left) / r.width * (pts.length - 1)))); if (i === ult) return; ult = i; toque3(3);
    el.classList.add('leyendo'); cu.setAttribute('x1', X(i)); cu.setAttribute('x2', X(i)); po.setAttribute('cx', X(i)); po.setAttribute('cy', Y(pts[i][1]));
    if (pr) pr.textContent = platax169(pts[i][1]); if (ca) { const dv = pts[i][1] - pts[pts.length - 1][1]; ca.className = 'n3-cambio gris'; ca.textContent = `${diaSem3(pts[i][0])} ${fcorta169(pts[i][0])} ${pts[i][0].slice(0, 4)}${dv ? ' · ' + (dv > 0 ? platax169(dv) + ' más' : platax169(-dv) + ' menos') + ' que el último' : ''}`; } };
  const fin = () => { ult = -1; el.classList.remove('leyendo'); if (pr) pr.textContent = t0; if (ca) { ca.textContent = c0; ca.className = k0; } };
  sv.addEventListener('pointerdown', mover); sv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) mover(e); }); sv.addEventListener('pointerleave', fin); sv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(fin, 1800); });
}
/* portadas de los documentos: la misma lámina de la finca sobre tostado, con su título */
function portada3(cv) { const { c, W, H } = lienzo3(cv); const t = cv.dataset.t || ''; c.fillStyle = '#100D0A'; c.fillRect(0, 0, W, H); const h1 = H * .58;
  if (!cv.dataset.todos) { c.save(); c.beginPath(); c.rect(0, 0, W, h1); c.clip(); try { dibujarLamina169(c, W, h1, { papel: '#100D0A', tinta: '#F7EEE0', u: W / 420, margen: 8, fondoFoto: true, titulo: t.split(' ').pop(), alfaLetra: .22, datos: [['', ''], ['', ''], ['', ''], ['', '']], esquinas: { tl: 'STATE ORIGEN', tr: '', bl: '', br: '' }, pad: { t: h1 * .2, r: W * .14, b: h1 * .14, l: W * .14 } }); } catch (e) {} c.restore(); }
  else { c.fillStyle = '#E4583B'; c.font = `800 ${Math.round(W * .62)}px "Funnel Display", Geist, sans-serif`; c.fillText('52', 6, h1 - 6); }
  const w = t.split(' '); c.fillStyle = '#F7EEE0'; c.font = `700 ${Math.round(W * .105)}px "Funnel Display", Geist, sans-serif`; c.fillText(w.slice(0, 1).join(' '), 8, h1 + W * .15); c.fillText(w.slice(1).join(' '), 8, h1 + W * .26);
  c.fillStyle = '#E4583B'; c.fillRect(8, h1 + W * .32, W * .18, 2); c.globalAlpha = .4; c.fillStyle = '#F7EEE0'; for (let i = 0; i < 3; i++) c.fillRect(8, h1 + W * .41 + i * W * .06, W * (i % 2 ? .55 : .78), 1.5); c.globalAlpha = 1; }
function lienzosNegocio3() { grafPrecio3(); document.querySelectorAll('.n3-portadas canvas').forEach(cv => { try { portada3(cv); } catch (e) {} }); esperaFoto3(); }
