# -*- coding: utf-8 -*-
# v147: tablero de mando oscuro, tarjetas translúcidas alrededor de la vista aérea, y tarjetas llenas con datos reales.
rep_line("const VV145 = {", "const VV145 = { modo: 'finca', d3: (typeof window !== 'undefined' && window.innerWidth >= 1100), hover: '', capa: 'foto', loteId: '', serie: 'salud', z: 1, px: 0, py: 0, img: null, imgKey: '', fotos: {}, ptrs: new Map(), ini: null, movio: false, ro: null, heat: new Map(), tf: null };")

swap('renderVivo145', r'''
function chipsCab145(f, ls, lote, A, O, K, P) {
  const chip = (v, t, cls) => `<span class="vv-chip${cls ? ' ' + cls : ''}"><b>${v}</b>${t}</span>`; const ha = A.reduce((s, l) => s + haLote145(f, l), 0);
  if (lote) { const g = geomLote(lote); const d = lote.diseno || {}; return chip(nf145(ha, 2), 'ha') + (g ? chip(nf145(g.total), 'plantas') + chip(g.nS, 'surcos') : '') + (n0(d.distSurcos) ? chip(nf145(d.distSurcos, 1) + ' × ' + nf145(d.distPlantas, 1), 'm') : '') + (g && isFinite(g.pend) ? chip(nf145(g.pend, 0) + ' %', 'pendiente') : '') + (O.length ? chip(O.length, O.length === 1 ? 'orden abierta' : 'órdenes', 'oro') : ''); }
  const alt = n0(f.altitud) ? chip(nf145(f.altitud), 'm s. n. m.') : '';
  return chip(nf145(ha, 2), 'ha') + chip(ls.length, ls.length === 1 ? 'lote' : 'lotes') + (P.vivas ? chip(nf145(P.vivas), 'plantas') : '') + alt + (O.length ? chip(O.length, O.length === 1 ? 'orden abierta' : 'órdenes abiertas', 'oro') : '') + (K ? chip(nf145(K.kg), 'kg cereza ' + K.an) : '');
}
function renderVivo145() {
  const root = document.getElementById('vv145-root'); if (!root) return;
  const f = finca145();
  if (!f) { root.innerHTML = `<div class="vv-empty"><b>Su finca en vivo aparece aquí</b><span>Registre la finca y sus lotes para ver el mapa, la sanidad, el clima y la cosecha en una sola vista.</span><button class="btn primary" onclick="ir('gestion')">Registrar la finca</button></div>`; return; }
  const ls = lotes145(f); if (!ls.some(l => l.id === VV145.loteId)) { VV145.loteId = (ls[0] || {}).id || ''; if (VV145.modo === 'lote') VV145.modo = 'finca'; }
  const lote = loteVivo145(); const A = ambito145(f);
  const S = saludFinca145(f, null, A), C = clima145(f), K = cosecha145(f), O = ordenes145(f), P = plantas145(f);
  VV145.tf = { f, S: saludFinca145(f) };
  const lugar = [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');
  const id = lote ? `<button type="button" class="vv-back" onclick="volverFinca145()">${IC145.atras}<span>${esc(f.nombre)}</span></button><h2 class="vv-title">${esc(lote.nombre)}</h2><span class="vv-eyebrow">${esc(['Lote', var145(lote), edadTxt145(lote) ? edadTxt145(lote) + ' de sembrado' : ''].filter(Boolean).join(' · '))}</span>`
    : `<span class="vv-eyebrow"><i class="vv-pulse"></i>Finca en vivo${lugar ? ' · ' + esc(lugar) : ''}</span><h2 class="vv-title">${esc(f.nombre)}</h2>`;
  const lotesChips = (lote ? `<button type="button" class="vv-lt vv-lt-f" onclick="volverFinca145()">${IC145.atras}<b>Finca</b><small>${ls.length} lotes</small></button>` : '') + ls.map(l => { const r = VV145.tf.S && VV145.tf.S.por[l.id]; return `<button type="button" class="vv-lt${lote && l.id === lote.id ? ' on' : ''}" data-l="${l.id}" onclick="abrirLote145('${l.id}')"><i class="vv-dot ${tono145(r && r.s)}"></i><b>${esc(corto145(l))}</b><small>${nf145(haLote145(f, l), 2)} ha${r ? ' · ' + nf145(r.s) : ''}</small></button>`; }).join('');
  const muelle = lote ? cardLoteMini145(f, lote, true) + cardLluvia145(C, f) + cardCalendario145(f, C) : ls.map(l => cardLoteMini145(f, l)).join('') + cardLluvia145(C, f);
  const rail = cardGauge145(S, P, f, A, lote) + cardTendencia145(f, C) + cardZonas145(f);
  const abajo = lote ? cardEstructura145(f, lote, P) + cardOrdenes145(O, lote) + cardCosecha145(K) + cardPlantas145(P, f) + cardClima145(C)
    : cardOrdenes145(O) + cardCosecha145(K) + cardCalendario145(f, C) + cardPlantas145(P, f) + cardCuadrilla145(K) + cardClima145(C);
  root.innerHTML = `<div class="vv vv7${lote ? ' vv-modo-lote' : ''}">
    <section class="vv-cockpit">
      <header class="vv-top"><div class="vv-id">${id}</div><div class="vv-chips">${chipsCab145(f, ls, lote, A, O, K, P)}</div>${wx145(C)}</header>
      <div class="vv-cgrid">
        <aside class="vv-rail">${rail}</aside>
        <div class="vv-mapwrap">
          <div class="vv-map${VV145.d3 ? ' d3' : ''}" id="vv-map">
            <div class="vv-plane" id="vv-plane"><canvas id="vv-cv" aria-label="Mapa de ${esc(lote ? lote.nombre : f.nombre)}" role="img"></canvas><div class="vv-tags" id="vv-tags"></div></div>
            <div class="vv-ov-tl"><div class="vv-maptitle"><span>${lote ? esc(corto145(lote)) + ' · ' + esc(var145(lote) || 'Lote') : 'Manejo de lotes'}</span><small id="vv-capa-txt"></small></div></div>
            <div class="vv-layers" role="radiogroup" aria-label="Capa del mapa">${CAPAS145.map(([k, t, d]) => `<button type="button" role="radio" aria-checked="${VV145.capa === k}" class="vv-layer${VV145.capa === k ? ' on' : ''}" data-capa="${k}" title="${esc(d)}" onclick="capa145('${k}')"><i class="vv-sw vv-sw-${k.toLowerCase()}"></i><span>${t}</span></button>`).join('')}</div>
            <div class="vv-zoom"><button type="button" class="vv-3d${VV145.d3 ? ' on' : ''}" aria-pressed="${VV145.d3}" aria-label="Vista inclinada en 3D" onclick="d3_145()">3D</button><button type="button" aria-label="Acercar" onclick="zoom145(1.5)">+</button><button type="button" aria-label="Alejar" onclick="zoom145(1/1.5)">−</button><button type="button" aria-label="Encuadrar" onclick="encuadrar145()"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
            <div class="vv-scale" id="vv-scale"></div>
            <div class="vv-north" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l4 10h-8z" class="n"/><path d="M12 21l-4-8h8z"/></svg><b>N</b></div>
            <div class="vv-legend" id="vv-legend"></div>
            <div class="vv-credit" id="vv-credit"></div>
            <div class="vv-lotes" id="vv-lotes">${lotesChips}</div>
          </div>
          <div class="vv-muelle">${muelle}</div>
        </div>
      </div>
    </section>
    <div class="vv-abajo">${abajo}</div>
  </div>`;
  montarMapa145(f);
}''')

swap('cardEstructura145', r'''
function cardEstructura145(f, l, P) {
  let g = null; try { g = geomLote(l); } catch (e) {} const d = l.diseno || {}; const haP = haLote145(f, l), haR = n0(l.hectareas);
  const k = (t, v, s) => `<div><small>${t}</small><b>${v}</b>${s ? `<span>${s}</span>` : ''}</div>`;
  const alt = g && isFinite(g.zmin) && isFinite(g.zmax) && g.zmax > g.zmin ? nf145(g.zmin, 0) + '–' + nf145(g.zmax, 0) + ' m' : '';
  return `<article class="vv-card vv-est"><header><h3>Estructura del lote</h3><button type="button" class="vv-go" onclick="abrirFichaLote('${l.id}')" aria-label="Abrir la ficha completa del lote">${IC145.flecha}</button></header>
    ${g ? `<div class="vv-kgrid">${k('Plantas del diseño', nf145(g.total), P.vivas ? nf145(P.vivas) + ' vivas' : '')}${k('Surcos', g.nS, g.nS ? 'hasta ' + g.nP + ' plantas cada uno' : '')}${k('Distancias', n0(d.distSurcos) ? nf145(d.distSurcos, 1) + ' × ' + nf145(d.distPlantas, 1) + ' m' : '—', g.trazado ? 'trazado ' + esc(String(g.trazado).replace('contorno', 'en contorno')) : '')}${k('Densidad', haP ? nf145(g.total / haP) : '—', 'plantas por hectárea')}${k('Pendiente media', isFinite(g.pend) ? nf145(g.pend, 0) + ' %' : '—', alt)}${k('Área', nf145(haP, 3) + ' ha', haR && Math.abs(haR - haP) > 0.01 ? 'registrada ' + nf145(haR, 2) + ' ha' : 'según el plano')}</div>`
      : `<div class="vv-none"><b>Sin diseño de siembra</b><span>Con la distancia entre surcos y entre plantas, aquí verá cada planta del lote sobre la foto.</span></div>`}
    <button type="button" class="vv-pill" onclick="abrirFichaLote('${l.id}')">Abrir la ficha completa</button></article>
${''}`;
}
/* ---------- tarjetas del tablero (v147) ---------- */
function arco145(v, tono, centro, sub) {
  const a0 = 150, a1 = 390; const P = (a, r) => [80 + r * Math.cos(a * Math.PI / 180), 84 + r * Math.sin(a * Math.PI / 180)];
  const arco = r => { const p = P(a0, r), q = P(a1, r); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 1 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const ticks = Array.from({ length: 31 }, (_, i) => { const a = a0 + (a1 - a0) * i / 30, p = P(a, 75), q = P(a, i % 5 === 0 ? 68 : 71.5); const on = v != null && i / 30 <= v / 100; return `<line class="${on ? 'on' : ''}" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`; }).join('');
  return `<svg viewBox="0 0 160 124" class="vv-arc ${tono}" role="img" aria-label="${esc(sub)} ${centro}"><defs><linearGradient id="vv-gg7-${tono}" x1="0" x2="1"><stop offset="0" stop-color="#F3866F"/><stop offset=".5" stop-color="#F1C46A"/><stop offset="1" stop-color="#9BE0A8"/></linearGradient></defs>
    <g class="vv-ticks">${ticks}</g><path d="${arco(58)}" class="vv-track"/>${v != null ? `<path d="${arco(58)}" class="vv-val" stroke="url(#vv-gg7-${tono})" pathLength="100" stroke-dasharray="${Math.max(.5, Math.min(100, v)).toFixed(1)} 100"/>` : ''}
    <text x="80" y="86" class="vv-num">${centro}</text><text x="80" y="104" class="vv-of">${esc(sub)}</text></svg>`;
}
function cardGauge145(S, P, f, ls, lote) {
  const haT = ls.reduce((a, l) => a + haLote145(f, l), 0);
  if (S) { const s = Math.round(S.s), t = tono145(S.s); const lab = t === 'good' ? 'Buen estado' : t === 'warn' ? 'Requiere atención' : 'Atención urgente';
    const barra = v => { const u = v.t === 'Broca' || v.t === 'Roya' ? umbral145(v.t) : null; const max = u ? 3 * u : v.t === 'Sanidad general' ? 5 : 4; const pos = v.t === 'Sanidad general' ? (v.v - 1) / 4 : v.v / max;
      return `<li><span class="vv-k">${esc(v.et)}</span><span class="vv-bar ${tono145(v.s)}"><i style="width:${Math.max(3, Math.min(100, pos * 100)).toFixed(0)}%"></i>${u ? `<em style="left:${(100 / 3).toFixed(1)}%"></em>` : ''}</span><b>${nf145(v.v, 1)}${v.u === '%' ? ' %' : '<small>' + v.u + '</small>'}</b></li>`; };
    return `<article class="vv-card vv-salud"><header><h3>${lote ? 'Sanidad del lote' : 'Sanidad del cultivo'}</h3><button type="button" class="vv-go" onclick="ir('mapa')" aria-label="Abrir seguimiento">${IC145.flecha}</button></header>
      <div class="vv-gauge">${arco145(s, t, s, 'de 100')}<div class="vv-gside"><span class="vv-state ${t}">${lab}</span><b>${nf145(haT, 2)} ha</b><small>${nf145(S.vars.reduce((a, v) => Math.max(a, v.n), 0))} plantas en el último muestreo</small></div></div>
      <ul class="vv-comps">${S.vars.map(barra).join('')}</ul></article>`; }
  // Sin muestreos: la población del cultivo es un dato real que la finca sí tiene
  const tot = P.diseno || 0, pct = tot ? P.vivas / tot * 100 : null;
  return `<article class="vv-card vv-salud"><header><h3>${lote ? 'Población del lote' : 'Población del cultivo'}</h3><button type="button" class="vv-go" onclick="ir('campo')" aria-label="Abrir seguimiento de plantas">${IC145.flecha}</button></header>
    <div class="vv-gauge">${arco145(pct, pct == null ? 'na' : pct >= 95 ? 'good' : pct >= 85 ? 'warn' : 'danger', pct == null ? '—' : nf145(pct, pct >= 99.95 ? 0 : 1) + '%', 'vivas')}<div class="vv-gside"><b>${nf145(P.vivas)}</b><small>plantas vivas de ${nf145(tot)} del diseño en ${nf145(haT, 2)} ha</small>${P.faltantes ? `<span class="vv-state danger">${nf145(P.faltantes)} faltantes</span>` : `<span class="vv-state good">Sin faltantes marcadas</span>`}</div></div>
    <div class="vv-hint7"><span class="vv-state na">Sanidad sin muestreo</span><span>Con un recorrido de 30 a 40 plantas por lote aparecen aquí la broca, la roya y el índice de sanidad.</span></div>
    <button type="button" class="vv-pill" onclick="ir('mapa')">Hacer el primer muestreo</button></article>`;
}
function cardZonas145(f) {
  const l = lotes.find(x => x.id === VV145.loteId) || lotes145(f)[0]; if (!l) return '';
  const capa = VV145.capa === 'Roya' ? 'Roya' : 'Broca';
  if (campanas(l.id, capa)[0]) return cardEstres145(f, capa);
  let g = null; try { g = geomLote(l); } catch (e) {} const o = polyDe145(f, l);
  const otros = VV145.modo === 'lote' ? '' : `<div class="vv-seg">${lotes145(f).map(x => `<button type="button" class="${x.id === l.id ? 'on' : ''}" onclick="lote145('${x.id}')">${esc(corto145(x))}</button>`).join('')}</div>`;
  if (!g || !o || !g.terreno || typeof g.terreno.grad !== 'function') return `<article class="vv-card vv-zonas" id="vv-estres"><header><h3>Zonas del lote</h3>${otros}</header><div class="vv-none"><span>Con el plano y el diseño del lote, aquí se ve cada zona por su pendiente.</span></div></article>`;
  const b = cajaPts(o.poly), nx = 12, ny = Math.max(4, Math.min(8, Math.round(nx * (b.y1 - b.y0) / (b.x1 - b.x0)))); const celdas = []; let mx = 0, sum = 0, n = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = b.x0 + (i + .5) * (b.x1 - b.x0) / nx, y = b.y1 - (j + .5) * (b.y1 - b.y0) / ny; if (!dentroPol(x, y, o.poly)) { celdas.push(null); continue; } const gr = g.terreno.grad(x, y); const p = Math.hypot(gr[0], gr[1]) * 100; celdas.push(p); mx = Math.max(mx, p); sum += p; n++; }
  const pal = pal145(); const top = Math.max(40, Math.ceil(mx / 10) * 10);
  const html = celdas.map(p => p == null ? '<i class="fuera"></i>' : `<i style="background:${rgbTxt(rampaSalud(clamp01(p / top), 'malo', pal))}" title="${nf145(p, 0)} % de pendiente"${p > 45 ? ' class="alto"' : ''}></i>`).join('');
  const fuertes = celdas.filter(p => p != null && p > 45).length;
  return `<article class="vv-card vv-zonas" id="vv-estres"><header><h3>Zonas de pendiente</h3>${otros}</header>
    <div class="vv-heat" style="--cols:${nx}">${html}</div>
    <div class="vv-heatleg"><span>0 %</span><i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', pal))).join(',')})"></i><span>${top} %</span></div>
    <footer class="vv-foot"><span><b>${esc(corto145(l))}</b> · media ${nf145(n ? sum / n : 0, 0)} %</span><span class="${fuertes ? 'warn' : 'good'}">${fuertes ? Math.round(fuertes / n * 100) + ' % del lote sobre 45 %' : 'Sin zonas sobre 45 %'}</span></footer></article>`;
}
function perfil145(f, l) {
  let g = null; try { g = geomLote(l); } catch (e) {} const o = polyDe145(f, l); if (!g || !o || !g.terreno || typeof g.terreno.z !== 'function') return null;
  const b = cajaPts(o.poly), c = centroidePol(o.poly); const pts = []; for (let k = 0; k <= 24; k++) { const y = b.y0 + (b.y1 - b.y0) * k / 24; let x = c[0]; if (!dentroPol(x, y, o.poly)) { let best = null; for (let t = 0; t <= 20; t++) { const xx = b.x0 + (b.x1 - b.x0) * t / 20; if (dentroPol(xx, y, o.poly)) { if (best == null || Math.abs(xx - c[0]) < Math.abs(best - c[0])) best = xx; } } if (best == null) continue; x = best; } pts.push(g.terreno.z(x, y)); }
  return pts.length > 3 ? pts : null;
}
function cardLoteMini145(f, l, actual) {
  const S = VV145.tf && VV145.tf.S; const r = S && S.por[l.id]; let g = null; try { g = geomLote(l); } catch (e) {}
  const z = perfil145(f, l); let svg = '';
  if (z) { const W = 200, H = 46, lo = Math.min(...z), hi = Math.max(...z); const X = i => 2 + (W - 4) * i / (z.length - 1), Y = v => 4 + (H - 10) * (1 - (v - lo) / ((hi - lo) || 1));
    const d = z.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
    svg = `<svg class="vv-perfil" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Perfil del terreno de sur a norte"><path d="${d} L${X(z.length - 1)} ${H} L2 ${H} Z" class="a"/><path d="${d}" class="l"/><circle cx="${X(z.length - 1).toFixed(1)}" cy="${Y(z[z.length - 1]).toFixed(1)}" r="3"/></svg><div class="vv-perfil-t"><span>sur · ${nf145(lo, 0)} m</span><span>norte · ${nf145(z[z.length - 1], 0)} m</span></div>`; }
  const est = r ? `<span class="vv-pillst ${tono145(r.s) === 'good' ? 'run' : tono145(r.s) === 'warn' ? 'iss' : 'bad'}"><i class="vv-dot ${tono145(r.s)}"></i>Sanidad ${nf145(r.s)}</span>` : `<span class="vv-pillst"><i class="vv-dot"></i>Sin muestreo</span>`;
  return `<article class="vv-card vv-lm${actual ? ' on' : ''}" ${actual ? '' : `role="button" tabindex="0" onclick="abrirLote145('${l.id}')"`}><header><h3>${esc(corto145(l))}<small>${esc(var145(l) || '')}${edadTxt145(l) ? ' · ' + edadTxt145(l) : ''}</small></h3>${actual ? '' : `<span class="vv-go">${IC145.flecha}</span>`}</header>
    <div class="vv-lm-st">${est}<span class="vv-sub">${g ? nf145(g.pend, 0) + ' % pendiente' : ''}</span></div>${svg}
    <footer class="vv-lm-k"><div><small>Área</small><b>${nf145(haLote145(f, l), 2)}<i> ha</i></b></div><div><small>Plantas</small><b>${g ? nf145(g.total) : '—'}</b></div><div><small>Surcos</small><b>${g ? g.nS : '—'}</b></div></footer></article>`;
}
function cardLluvia145(C, f) {
  if (!C || !C.s30 || !C.s30.length) { const N = normalesFinca(f.id); if (!N) return `<article class="vv-card vv-ll"><header><h3>Lluvia</h3></header><div class="vv-none"><span>El pronóstico de la finca sale aquí con conexión. También puede registrar su estación en Suelo y clima.</span></div></article>`; return cardCalendario145(f, C, true); }
  const serie = C.vivo ? C.s30.concat(C.pron || []) : C.s30; const mx = Math.max(1, ...serie.map(x => n0(x.lluvia))); const W = 300, H = 64, bw = W / serie.length;
  const bars = serie.map((x, i) => { const h = Math.max(1.5, n0(x.lluvia) / mx * (H - 6)); return `<rect x="${(i * bw + .8).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 1.6).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"${x.pron ? ' class="p"' : ''}><title>${fechaCorta(x.fecha)} · ${nf145(x.lluvia, 1)} mm</title></rect>`; }).join('');
  return `<article class="vv-card vv-ll"><header><h3>Lluvia</h3><span class="vv-sub">${C.vivo ? 'en vivo' : esc(C.fuente)}</span></header>
    <div class="vv-big"><b>${nf145(C.lluvia30, 0)}</b><span>mm en 30 días${C.vivo ? ' · ' + nf145(C.lluviaPron, 0) + ' mm esperados en 7' : ''}</span></div>
    <svg class="vv-rbars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Lluvia diaria">${bars}</svg></article>`;
}
function cardCalendario145(f, C, compacta) {
  const cos = Object.assign({ principal: [9, 10, 11, 12], mitaca: [4, 5] }, (typeof climaConfig !== 'undefined' && climaConfig && climaConfig.cosecha) || {});
  let N = null; try { N = normalesFinca(f.id); } catch (e) {} const mesH = Number(hoyLocal().slice(5, 7));
  const M = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']; const mx = N ? Math.max(1, ...N.vals) : 1;
  const cols = M.map((m, i) => { const k = i + 1; const tipo = (cos.principal || []).includes(k) ? 'pr' : (cos.mitaca || []).includes(k) ? 'mi' : ''; const h = N ? Math.max(6, N.vals[i] / mx * 100) : 0;
    return `<div class="${tipo}${k === mesH ? ' hoy' : ''}" title="${['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][i]}${N ? ' · ' + nf145(N.vals[i]) + ' mm' : ''}${tipo === 'pr' ? ' · cosecha principal' : tipo === 'mi' ? ' · mitaca' : ''}">${N ? `<i style="height:${h.toFixed(0)}%"></i>` : '<i></i>'}<b>${m}</b></div>`; }).join('');
  const sig = (() => { for (let d = 0; d < 12; d++) { const k = (mesH - 1 + d) % 12 + 1; if ((cos.principal || []).includes(k)) return d === 0 ? 'Cosecha principal en curso' : 'Cosecha principal en ' + d + (d === 1 ? ' mes' : ' meses'); if ((cos.mitaca || []).includes(k)) return d === 0 ? 'Mitaca en curso' : 'Mitaca en ' + d + (d === 1 ? ' mes' : ' meses'); } return ''; })();
  return `<article class="vv-card vv-cal${compacta ? ' compacta' : ''}"><header><h3>Calendario del café</h3><span class="vv-sub">${esc(sig)}</span></header>
    <div class="vv-meses${N ? '' : ' sin-n'}">${cols}</div>
    <div class="vv-cal-l"><span><i class="pr"></i>Cosecha principal</span><span><i class="mi"></i>Mitaca</span>${N ? `<span><i class="ll"></i>Lluvia normal (${esc(N.fuente)})</span>` : ''}</div></article>`;
}''')

swap('cardTendencia145', r'''
function cardTendencia145(f, C) {
  const k = VV145.serie, D = tendencia145(f, k); const seg = [['salud', 'Sanidad'], ['Broca', 'Broca'], ['Roya', 'Roya']].map(([a, b]) => `<button type="button" class="${a === k ? 'on' : ''}" onclick="serie145('${a}')">${b}</button>`).join('');
  if (D.length < 2) {
    // Sin muestreos repetidos: la tendencia del clima de la finca, que sí es real
    const S = C && C.s30 ? (C.vivo ? C.s30.concat(C.pron || []) : C.s30) : []; const tx = S.map(x => x.tmax).filter(v => v != null && isFinite(v));
    if (S.length >= 5 && tx.length >= 5) { const W = 300, H = 118, L = 8, R = 8, T = 14, B = 22; const lo = Math.floor(Math.min(...S.map(x => x.tmin != null ? x.tmin : x.tmax)) - 1), hi = Math.ceil(Math.max(...tx) + 1);
      const X = i => L + (W - L - R) * i / (S.length - 1), Y = v => T + (H - T - B) * (1 - (v - lo) / ((hi - lo) || 1));
      const ln = key => S.map((x, i) => x[key] == null ? '' : (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x[key]).toFixed(1)).join(' ');
      const hoyI = C.vivo ? C.s30.length - 1 : S.length - 1;
      return `<article class="vv-card" id="vv-tend"><header><h3>Temperatura</h3><span class="vv-sub">${C.vivo ? '30 días y pronóstico' : '30 días'}</span></header>
        <div class="vv-trend-n"><b>${nf145(S[hoyI].tmax, 0)}°</b><span class="good">${S[hoyI].tmin != null ? 'mín ' + nf145(S[hoyI].tmin, 0) + '°' : ''}</span><small>${fechaCorta(S[hoyI].fecha)}</small></div>
        <svg class="vv-trend" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Temperatura máxima y mínima"><path d="${ln('tmax')}" class="l"/><path d="${ln('tmin')}" class="l2"/><line class="hoy" x1="${X(hoyI).toFixed(1)}" x2="${X(hoyI).toFixed(1)}" y1="${T}" y2="${H - B}"/>
        <text x="${L}" y="${H - 6}">${fechaCorta(S[0].fecha)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fechaCorta(S[S.length - 1].fecha)}</text></svg></article>`; }
    return `<article class="vv-card" id="vv-tend"><header><h3>Tendencia</h3><div class="vv-seg">${seg}</div></header><div class="vv-none"><b>${D.length ? 'Un solo muestreo' : 'Sin muestreos'}</b><span>Con dos muestreos o más verá aquí cómo cambia ${VV145.modo === 'lote' ? 'el lote' : 'la finca'}.</span></div></article>`; }
  const W = 300, H = 118, L = 8, R = 8, T = 14, B = 22; const u = k === 'salud' ? null : umbral145(k);
  const vs = D.map(p => p.v); let lo = Math.min(...vs), hi = Math.max(...vs); if (k === 'salud') { lo = Math.min(lo, 60); hi = 100; } else { lo = 0; hi = Math.max(hi, u * 1.4); }
  const X = i => L + (W - L - R) * i / (D.length - 1), Y = v => T + (H - T - B) * (1 - (v - lo) / ((hi - lo) || 1));
  const pts = D.map((p, i) => [X(i), Y(p.v)]); const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${X(D.length - 1).toFixed(1)} ${H - B} L${L} ${H - B} Z`; const ult = D[D.length - 1], ant = D[D.length - 2]; const dv = ult.v - ant.v;
  const mejor = k === 'salud' ? dv >= 0 : dv <= 0; const fmtv = v => k === 'salud' ? nf145(v) : nf145(v, 1) + ' %';
  const etq = D.map((p, i) => (D.length <= 7 || i % Math.ceil(D.length / 6) === 0 || i === D.length - 1) ? `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === D.length - 1 ? 'end' : 'middle'}">${fechaCorta(p.d)}</text>` : '').join('');
  return `<article class="vv-card" id="vv-tend"><header><h3>Tendencia</h3><div class="vv-seg">${seg}</div></header>
    <div class="vv-trend-n"><b>${fmtv(ult.v)}</b><span class="${mejor ? 'good' : 'danger'}">${dv >= 0 ? '▲' : '▼'} ${k === 'salud' ? nf145(Math.abs(dv)) + ' pts' : nf145(Math.abs(dv), 1) + ' pts'}</span><small>desde el ${fechaCorta(ant.d)}</small></div>
    <svg class="vv-trend" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Tendencia por muestreo">
      <defs><linearGradient id="vv-tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".32"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      ${[0.25, 0.5, 0.75].map(t => `<line class="g" x1="${L}" x2="${W - R}" y1="${(T + (H - T - B) * t).toFixed(1)}" y2="${(T + (H - T - B) * t).toFixed(1)}"/>`).join('')}
      ${u ? `<line class="u" x1="${L}" x2="${W - R}" y1="${Y(u).toFixed(1)}" y2="${Y(u).toFixed(1)}"/><text class="ut" x="${W - R}" y="${(Y(u) - 4).toFixed(1)}" text-anchor="end">umbral ${nf145(u)} %</text>` : ''}
      <path d="${area}" fill="url(#vv-tg)"/><path d="${line}" class="l"/>${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 4 : 2.4}" class="${i === pts.length - 1 ? 'last' : ''}"><title>${fechaCorta(D[i].d)} · ${fmtv(D[i].v)}</title></circle>`).join('')}${etq}</svg></article>`;
}''')
swap('serie145', r'''
function serie145(k) { VV145.serie = k; const e = document.getElementById('vv-tend'); if (e) e.outerHTML = cardTendencia145(finca145(), clima145(finca145())); }''')
swap('lote145', r'''
function lote145(id) { if (VV145.modo === 'lote') return abrirLote145(id); VV145.loteId = id; const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardZonas145(finca145()); dibujar145(); }''')
# capa: el cuadro de zonas sigue la capa (broca o roya) si hay muestreo
for i, l in enumerate(lines):
    if l.startswith('function capa145(k) {'):
        lines[i] = "function capa145(k) { VV145.capa = k; document.querySelectorAll('#view-vivo .vv-layer').forEach(b => { const on = b.dataset.capa === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); if (k === 'Broca' || k === 'Roya') { const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardZonas145(finca145()); } dibujar145(); }"
# refrescar el clima: ahora vive arriba (wx) y en las tarjetas de lluvia y temperatura
swap('refrescarClima145', r'''
function refrescarClima145() {
  const f = finca145(); if (!f) return;
  if (typeof vistaActual !== 'undefined' && vistaActual === 'vivo') { try { renderVivo145(); } catch (e) {} }
  if (typeof vistaActual !== 'undefined' && vistaActual === 'hoy') try { hoy145(); } catch (e) {}
}''')
# 3D más claro y más cerca
for i, l in enumerate(lines):
    if "const pad = foco ? (movil ?" in l and "Hs * .24" in l:
        lines[i] = "    const pad = foco ? (movil ? { t: Hs * .2, r: Ws * .19, b: Hs * .1, l: Ws * .19 } : { t: Hs * .2, r: Ws * .22, b: Hs * .1, l: Ws * .22 }) : (movil ? { t: Hs * .2, r: Ws * .2, b: Hs * .08, l: Ws * .2 } : { t: Hs * .2, r: Ws * .21, b: Hs * .06, l: Ws * .21 });"
    if "fog.addColorStop(0, 'rgba(78,93,86,1)')" in l:
        lines[i] = l.replace("fog.addColorStop(.18, 'rgba(78,93,86,.72)'); fog.addColorStop(.5, 'rgba(60,76,69,.28)')", "fog.addColorStop(.12, 'rgba(78,93,86,.55)'); fog.addColorStop(.4, 'rgba(60,76,69,.14)')")
    if "ctx.fillStyle = opts.d3 ? 'rgba(6,10,8,.42)'" in l:
        lines[i] = l.replace("opts.d3 ? 'rgba(6,10,8,.42)'", "opts.d3 ? 'rgba(6,10,8,.3)'")
    if "ctx.filter = opts.mini ? 'brightness(1.12) saturate(1.08)' : 'brightness(1.14) saturate(1.1) contrast(1.05)';" in l:
        lines[i] = l.replace("'brightness(1.14) saturate(1.1) contrast(1.05)'", "(opts.d3 ? 'brightness(1.22) saturate(1.14) contrast(1.06)' : 'brightness(1.16) saturate(1.12) contrast(1.05)')")
# pads del plano (tablero): menos margen arriba, la foto llena más
for i, l in enumerate(lines):
    if "const pad = movil ? { t: 112, r: 18, b: 76, l: 18 } : { t: 100, r: 150, b: 80, l: 40 };" in l:
        lines[i] = l.replace("{ t: 112, r: 18, b: 76, l: 18 } : { t: 100, r: 150, b: 80, l: 40 }", "{ t: 104, r: 14, b: 70, l: 14 } : { t: 84, r: 140, b: 80, l: 30 }")
