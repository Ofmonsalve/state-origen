/* ================= v145 · Finca en vivo =================
   Un tablero de agricultura de precisión hecho con los datos reales de la finca, sin sensores inventados:
   la foto aérea cuadrada con el plano como escenario, cada lote con su contorno y su índice de sanidad, capas
   interpoladas de broca, roya, sanidad y plantas faltantes a partir de las plantas muestreadas, la tendencia por
   muestreo, el clima de la estación, la cosecha por pase, las órdenes abiertas y la cuadrilla. Todo sale de
   muestreos, clima, registros, órdenes y marcas de planta; si falta un dato, la tarjeta lo dice y lleva a cargarlo. */
const VV145 = { capa: 'foto', loteId: '', serie: 'salud', z: 1, px: 0, py: 0, img: null, imgKey: '', ptrs: new Map(), ini: null, movio: false, ro: null, heat: new Map(), tf: null };
const MAPA_PAL145 = { good: '#86D7A2', warn: '#F1C46A', danger: '#F3866F' };
const CAPAS145 = [['foto', 'Foto', 'Solo la foto aérea'], ['salud', 'Sanidad', 'Índice de sanidad por lote'], ['Broca', 'Broca', 'Broca interpolada de las plantas muestreadas'], ['Roya', 'Roya', 'Roya interpolada de las plantas muestreadas'], ['faltantes', 'Faltantes', 'Densidad de plantas faltantes marcadas']];
const COMP145 = [['Broca', 'Broca', '%'], ['Roya', 'Roya', '%'], ['Sanidad general', 'Sanidad', '/5'], ['Nutrición', 'Nutrición', '/4']];
const nf145 = (v, d) => Number(v || 0).toLocaleString('es-CO', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const tono145 = s => s == null ? 'na' : s >= 80 ? 'good' : s >= 60 ? 'warn' : 'danger';
const pal145 = () => { try { const p = paletaTema(); return p.good ? p : MAPA_PAL145; } catch (e) { return MAPA_PAL145; } };

function finca145() { try { const fs = fincasActivas(); return fs[0] || null; } catch (e) { return (fincas || [])[0] || null; } }
function lotes145(f) { return f ? lotesDeFinca(f.id) : []; }
function polyDe145(f, l) { try { const o = distribucionFinca(f.id).polys.get(l.id); return o ? o : null; } catch (e) { return null; } }
function haLote145(f, l) { const o = polyDe145(f, l); if (o && !o.esquematico) return areaPoligono(o.poly) / 10000; return n0(l.hectareas); }
function umbral145(t) { const c = cfgMapa(); return t === 'Broca' ? (n0(c.umbralBroca) || 2) : t === 'Roya' ? (n0(c.umbralRoya) || 5) : null; }
function puntaje145(t, v) {
  if (v == null || !isFinite(v)) return null;
  if (t === 'Broca' || t === 'Roya') { const u = umbral145(t); return v <= u ? 100 - 30 * v / u : Math.max(0, 70 - 70 * (v - u) / (2 * u)); }
  if (t === 'Sanidad general') return clamp01((5 - v) / 4) * 100;
  if (t === 'Nutrición') return clamp01((4 - v) / 4) * 100;
  return null;
}
/* Índice de sanidad de un lote (0 a 100) con el último muestreo de cada variable hasta una fecha. A 2 % de broca o 5 % de roya
   (los umbrales de la finca) la variable vale 70; al triple del umbral, 0. Sanidad general y nutrición van en su escala. */
function salud145(loteId, hasta) {
  const comps = COMP145.map(([t, et, u]) => { const c = campanas(loteId, t).find(x => !hasta || x.fecha <= hasta); if (!c) return null; const s = puntaje145(t, c.prom); return s == null ? null : { t, et, u, v: c.prom, s, fecha: c.fecha, n: c.n, sobre: c.sobre }; }).filter(Boolean);
  if (!comps.length) return null;
  return { s: comps.reduce((a, c) => a + c.s, 0) / comps.length, comps, fecha: comps.map(c => c.fecha).sort().pop() };
}
function saludFinca145(f, hasta) {
  let sw = 0, ss = 0; const por = {}; const vars = {};
  lotes145(f).forEach(l => { const r = salud145(l.id, hasta); if (!r) return; const w = haLote145(f, l) || 0.01; sw += w; ss += w * r.s; r.comps.forEach(c => { const o = vars[c.t] || (vars[c.t] = { t: c.t, et: c.et, u: c.u, sw: 0, sv: 0, sobre: 0, n: 0, fecha: '' }); o.sw += w; o.sv += w * c.v; o.sobre += c.sobre; o.n += c.n; if (c.fecha > o.fecha) o.fecha = c.fecha; }); por[l.id] = r; });
  if (!sw) return null;
  return { s: ss / sw, por, vars: COMP145.map(([t]) => vars[t]).filter(Boolean).map(o => Object.assign(o, { v: o.sv / o.sw, s: puntaje145(o.t, o.sv / o.sw) })) };
}
function tendencia145(f, serie) {
  const ids = lotes145(f).map(l => l.id); const tipos = serie === 'salud' ? COMP145.map(c => c[0]) : [serie];
  const fechas = [...new Set([].concat(...ids.map(id => [].concat(...tipos.map(t => campanas(id, t).map(c => c.fecha))))))].sort();
  return fechas.map(d => { if (serie === 'salud') { const r = saludFinca145(f, d); return r ? { d, v: r.s } : null; }
    let sw = 0, sv = 0; lotes145(f).forEach(l => { const c = campanas(l.id, serie).find(x => x.fecha <= d); if (!c) return; const w = haLote145(f, l) || 0.01; sw += w; sv += w * c.prom; }); return sw ? { d, v: sv / sw } : null; }).filter(Boolean);
}
function clima145(f) {
  const c = (clima || []).filter(x => !x.fincaId || !f || x.fincaId === f.id).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))); if (!c.length) return null;
  const u = c[c.length - 1], d7 = sumarDias(u.fecha, -6), d30 = sumarDias(u.fecha, -29); const s7 = c.filter(x => x.fecha >= d7), s30 = c.filter(x => x.fecha >= d30);
  const prom = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null && x !== '' && isFinite(x)).map(Number); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  const lluviaA = c.filter(x => String(x.fecha).slice(0, 4) === String(u.fecha).slice(0, 4)).reduce((s, x) => s + n0(x.lluvia), 0);
  return { u, s30, lluvia7: s7.reduce((s, x) => s + n0(x.lluvia), 0), lluvia30: s30.reduce((s, x) => s + n0(x.lluvia), 0), lluviaA, tmax7: prom(s7, 'tmax'), tmin7: prom(s7, 'tmin'), hr7: prom(s7, 'hr'), dias: s30.length, fuente: u.fuente || 'registro' };
}
function cosecha145(f) {
  const ids = lotes145(f).map(l => l.id); const R = (registros || []).filter(r => (f && r.fincaId === f.id) || ids.includes(r.loteId)); if (!R.length) return null;
  const ult = R.map(r => r.fecha).sort().pop(); const an = ult.slice(0, 4); const RA = R.filter(r => String(r.fecha).slice(0, 4) === an);
  const porDia = new Map(); RA.forEach(r => porDia.set(r.fecha, (porDia.get(r.fecha) || 0) + n0(r.kg)));
  const dias = [...porDia.entries()].sort((a, b) => a[0].localeCompare(b[0])); const kg = RA.reduce((s, r) => s + n0(r.kg), 0); const ha = lotes145(f).reduce((s, l) => s + haLote145(f, l), 0);
  const U = R.filter(r => r.fecha === ult); const quien = new Map(); U.forEach(r => { const k = r.trabajadorId || r.recolector; const o = quien.get(k) || { id: r.trabajadorId, nombre: r.recolector, kg: 0, h: 0 }; o.kg += n0(r.kg); o.h += n0(r.horas); quien.set(k, o); });
  return { an, kg, kgHa: ha ? kg / ha : null, ult, kgUlt: U.reduce((s, r) => s + n0(r.kg), 0), dias: dias.slice(-14), quien: [...quien.values()].sort((a, b) => b.kg - a.kg), nDias: dias.length };
}
function ordenes145(f) {
  const ids = lotes145(f).map(l => l.id); const ord = { 'En ejecución': 0, 'Emitida': 1, 'Programada': 2 };
  return (ordenes || []).filter(o => o.estado in ord && (!o.loteId || ids.includes(o.loteId))).sort((a, b) => ord[a.estado] - ord[b.estado] || String(a.fechaProgramada || '').localeCompare(String(b.fechaProgramada || '')));
}
function plantas145(f) {
  let vivas = 0, n = 0; lotes145(f).forEach(l => { try { const p = plantasVivas(l); if (p && p.n) { vivas += p.n; n++; } } catch (e) {} });
  const ids = lotes145(f).map(l => l.id); const M = (marcasPlanta || []).filter(m => ids.includes(m.loteId)); const cnt = e => M.filter(m => m.estado === e).length;
  return { vivas, n, faltantes: cnt('Faltante'), obs: cnt('Observación'), resiembra: cnt('Resiembra'), tratadas: cnt('Tratada') };
}
function fechaDatos145(f) { const ids = lotes145(f).map(l => l.id); const fs = [].concat((muestreos || []).filter(m => ids.includes(m.loteId)).map(m => m.fecha), (registros || []).filter(r => ids.includes(r.loteId)).map(r => r.fecha), (clima || []).filter(c => !f || c.fincaId === f.id).map(c => c.fecha), (labores || []).filter(x => ids.includes(x.loteId)).map(x => x.fecha)).filter(Boolean).sort(); return fs.pop() || ''; }
function diasEntre145(a, b) { try { return Math.round((parseFecha(b) - parseFecha(a)) / 864e5); } catch (e) { return 0; } }
function corto145(l) { try { return codLoteCorto(l); } catch (e) { return l.codigo || l.nombre; } }

/* ---------- vista ---------- */
function renderVivo145() {
  const root = document.getElementById('vv145-root'); if (!root) return;
  const f = finca145();
  if (!f) { root.innerHTML = `<div class="vv-empty"><b>Su finca en vivo aparece aquí</b><span>Registre la finca y sus lotes para ver el mapa, la sanidad, el clima y la cosecha en una sola vista.</span><button class="btn primary" onclick="ir('gestion')">Registrar la finca</button></div>`; return; }
  const ls = lotes145(f); if (!ls.some(l => l.id === VV145.loteId)) VV145.loteId = (ls[0] || {}).id || '';
  const S = saludFinca145(f), C = clima145(f), K = cosecha145(f), O = ordenes145(f), P = plantas145(f); const ha = ls.reduce((s, l) => s + haLote145(f, l), 0);
  const fd = fechaDatos145(f), atraso = fd ? diasEntre145(fd, hoyLocal()) : null; VV145.tf = { f, S };
  const lugar = [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');
  const chip = (v, t, cls) => `<span class="vv-chip${cls ? ' ' + cls : ''}"><b>${v}</b>${t}</span>`;
  root.innerHTML = `<div class="vv">
    <header class="vv-head">
      <div class="vv-id"><span class="vv-eyebrow">${esc([lugar, f.altitud ? nf145(f.altitud) + ' m de altitud' : ''].filter(Boolean).join(' · ') || 'Su finca')}</span><h2 class="vv-title">${esc(f.nombre)}</h2></div>
      <div class="vv-chips">${chip(nf145(ha, 2), 'ha')}${chip(ls.length, ls.length === 1 ? 'lote' : 'lotes')}${P.vivas ? chip(nf145(P.vivas), 'plantas vivas') : ''}${chip(O.length, O.length === 1 ? 'orden abierta' : 'órdenes abiertas', O.length ? 'oro' : '')}${K ? chip(nf145(K.kg), 'kg cereza ' + K.an) : ''}
        ${fd ? `<span class="vv-chip ${atraso > 10 ? 'warn' : 'ok'}" title="Fecha del último registro de muestreo, clima, cosecha o labor"><i class="vv-pulse"></i>${atraso > 10 ? 'Últimos datos: ' + fechaCorta(fd) : 'Al día · ' + fechaCorta(fd)}</span>` : ''}</div>
    </header>
    <div class="vv-grid">
      <section class="vv-stage">
        <div class="vv-map" id="vv-map">
          <canvas id="vv-cv" aria-label="Mapa de ${esc(f.nombre)} con sus lotes" role="img"></canvas>
          <div class="vv-tags" id="vv-tags"></div>
          <div class="vv-ov-tl">
            <div class="vv-maptitle"><span>Manejo de lotes</span><small id="vv-capa-txt"></small></div>
            ${C ? `<div class="vv-wx"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg><b>${C.u.tmax != null ? nf145(C.u.tmax, 0) + '°' : '—'}</b><small>máx ${C.u.tmin != null ? '· mín ' + nf145(C.u.tmin, 0) + '°' : ''}</small></span><span><svg viewBox="0 0 24 24"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/></svg><b>${nf145(C.lluvia7, 0)} mm</b><small>lluvia 7 días</small></span><span><svg viewBox="0 0 24 24"><path d="M4 14a4 4 0 0 1 4-4h9a3 3 0 0 1 0 6H8"/><path d="M6 19h9"/></svg><b>${C.hr7 != null ? nf145(C.hr7, 0) + ' %' : '—'}</b><small>humedad</small></span></div>` : ''}
          </div>
          <div class="vv-layers" role="radiogroup" aria-label="Capa del mapa">${CAPAS145.map(([k, t, d]) => `<button type="button" role="radio" aria-checked="${VV145.capa === k}" class="vv-layer${VV145.capa === k ? ' on' : ''}" data-capa="${k}" title="${esc(d)}" onclick="capa145('${k}')"><i class="vv-sw vv-sw-${k === 'Sanidad general' ? 'sanidad' : k.toLowerCase()}"></i><span>${t}</span></button>`).join('')}</div>
          <div class="vv-zoom"><button type="button" aria-label="Acercar" onclick="zoom145(1.5)">+</button><button type="button" aria-label="Alejar" onclick="zoom145(1/1.5)">−</button><button type="button" aria-label="Encuadrar la finca" onclick="encuadrar145()"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
          <div class="vv-scale" id="vv-scale"></div>
          <div class="vv-north" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l4 10h-8z" class="n"/><path d="M12 21l-4-8h8z"/></svg><b>N</b></div>
          <div class="vv-legend" id="vv-legend"></div>
          <div class="vv-credit" id="vv-credit"></div>
          <div class="vv-lotes" id="vv-lotes">${ls.map(l => { const r = S && S.por[l.id]; return `<button type="button" class="vv-lt${l.id === VV145.loteId ? ' on' : ''}" data-l="${l.id}" onclick="lote145('${l.id}')"><i class="vv-dot ${tono145(r && r.s)}"></i><b>${esc(corto145(l))}</b><small>${nf145(haLote145(f, l), 2)} ha${r ? ' · ' + nf145(r.s) : ''}</small></button>`; }).join('')}</div>
        </div>
        <div class="vv-dock">${cardOrdenes145(O)}${cardCosecha145(K)}${cardCuadrilla145(K)}${cardPlantas145(P, f)}</div>
      </section>
      <aside class="vv-rail">${cardSalud145(S, f, ls)}${cardEstres145(f)}${cardTendencia145(f)}${cardClima145(C)}</aside>
    </div>
  </div>`;
  montarMapa145(f);
}
function capa145(k) { VV145.capa = k; document.querySelectorAll('#view-vivo .vv-layer').forEach(b => { const on = b.dataset.capa === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); if (k === 'Broca' || k === 'Roya') { const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardEstres145(finca145(), k); } dibujar145(); }
function lote145(id) { VV145.loteId = id; document.querySelectorAll('#vv-lotes .vv-lt').forEach(b => b.classList.toggle('on', b.dataset.l === id)); const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardEstres145(finca145()); dibujar145(); }
function serie145(k) { VV145.serie = k; const e = document.getElementById('vv-tend'); if (e) e.outerHTML = cardTendencia145(finca145()); }

/* ---------- tarjetas ---------- */
function cardSalud145(S, f, ls) {
  if (!S) return `<article class="vv-card vv-salud"><header><h3>Sanidad del cultivo</h3></header><div class="vv-none"><b>Sin muestreos todavía</b><span>Con un muestreo de broca, roya o sanidad en cada lote, aquí verá el índice de la finca y de cada lote.</span><button class="btn small" onclick="ir('mapa')">Hacer un muestreo</button></div></article>`;
  const s = Math.round(S.s), t = tono145(S.s); const a0 = 150, a1 = 390; const P = (a, r) => [80 + r * Math.cos(a * Math.PI / 180), 84 + r * Math.sin(a * Math.PI / 180)];
  const arco = r => { const p = P(a0, r), q = P(a1, r); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 1 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const ticks = Array.from({ length: 25 }, (_, i) => { const a = a0 + (a1 - a0) * i / 24, p = P(a, 74), q = P(a, i % 6 === 0 ? 68 : 71); return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`; }).join('');
  const lab = t === 'good' ? 'Buen estado' : t === 'warn' ? 'Requiere atención' : 'Atención urgente';
  const barra = v => { const u = v.t === 'Broca' || v.t === 'Roya' ? umbral145(v.t) : null; const max = u ? 3 * u : v.t === 'Sanidad general' ? 5 : 4; const pos = v.t === 'Sanidad general' ? (v.v - 1) / 4 : v.v / max;
    return `<li><span class="vv-k">${esc(v.et)}</span><span class="vv-bar ${tono145(v.s)}"><i style="width:${Math.max(3, Math.min(100, pos * 100)).toFixed(0)}%"></i>${u ? `<em style="left:${(100 / 3).toFixed(1)}%" title="Umbral ${nf145(u)} %"></em>` : ''}</span><b>${nf145(v.v, 1)}${v.u === '%' ? ' %' : '<small>' + v.u + '</small>'}</b></li>`; };
  return `<article class="vv-card vv-salud"><header><h3>Sanidad del cultivo</h3><button type="button" class="vv-go" onclick="ir('mapa')" aria-label="Abrir el mapa de seguimiento"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></button></header>
    <div class="vv-gauge"><svg viewBox="0 0 160 124" role="img" aria-label="Índice de sanidad ${s} de 100">
      <defs><linearGradient id="vv-gg" x1="0" x2="1"><stop offset="0" stop-color="var(--danger)"/><stop offset=".45" stop-color="var(--warn)"/><stop offset="1" stop-color="var(--good)"/></linearGradient></defs>
      <g class="vv-ticks">${ticks}</g><path d="${arco(60)}" class="vv-track"/><path d="${arco(60)}" class="vv-val" pathLength="100" stroke-dasharray="${s} 100"/>
      <text x="80" y="88" class="vv-num">${s}</text><text x="80" y="106" class="vv-of">de 100</text></svg>
      <div class="vv-gside"><span class="vv-state ${t}">${lab}</span><b>${nf145(ls.reduce((a, l) => a + haLote145(f, l), 0), 2)} ha</b><small>${ls.length} ${ls.length === 1 ? 'lote' : 'lotes'} · ${nf145(S.vars.reduce((a, v) => Math.max(a, v.n), 0))} plantas en el último muestreo</small></div></div>
    <ul class="vv-comps">${S.vars.map(barra).join('')}</ul>
    <p class="vv-note">Índice de 0 a 100 con el último muestreo de cada variable. En el umbral de la finca (broca ${nf145(umbral145('Broca'))} %, roya ${nf145(umbral145('Roya'))} %) la variable vale 70.</p></article>`;
}
function cardEstres145(f, capa) {
  capa = capa || (VV145.capa === 'Roya' ? 'Roya' : 'Broca'); const l = lotes.find(x => x.id === VV145.loteId);
  const c = l ? campanas(l.id, capa)[0] : null; const u = umbral145(capa);
  const seg = ['Broca', 'Roya'].map(k => `<button type="button" class="${k === capa ? 'on' : ''}" onclick="document.getElementById('vv-estres').outerHTML=cardEstres145(finca145(),'${k}')">${k}</button>`).join('');
  if (!l || !c) return `<article class="vv-card" id="vv-estres"><header><h3>Plantas muestreadas</h3><div class="vv-seg">${seg}</div></header><div class="vv-none"><b>${l ? esc(corto145(l)) + ' sin muestreo de ' + capa.toLowerCase() : 'Elija un lote'}</b><span>Cada planta muestreada aparece aquí con su color, de sana a sobre el umbral.</span></div></article>`;
  const regs = c.regs.slice().sort((a, b) => n0(a.surco) - n0(b.surco) || n0(a.planta) - n0(b.planta)); const pal = pal145();
  const celdas = regs.map(r => { const v = n0(r.valor), t = clamp01(v / (2 * u)); return `<i style="background:${rgbTxt(rampaSalud(t, 'malo', pal))}" title="${esc(r.codigo)} · ${nf145(v, 1)} %"${v > u ? ' class="alto"' : ''}></i>`; }).join('');
  return `<article class="vv-card" id="vv-estres"><header><h3>Plantas muestreadas</h3><div class="vv-seg">${seg}</div></header>
    <div class="vv-heat" style="--cols:${Math.min(12, Math.ceil(Math.sqrt(regs.length * 1.6)))}">${celdas}</div>
    <div class="vv-heatleg"><span>0 %</span><i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', pal))).join(',')})"></i><span>${nf145(2 * u)} %</span></div>
    <footer class="vv-foot"><span><b>${esc(corto145(l))}</b> · ${c.n} plantas · ${fechaCorta(c.fecha)}</span><span class="${c.sobre ? 'warn' : 'good'}">${c.sobre ? c.sobre + ' sobre el umbral de ' + nf145(u) + ' %' : 'Ninguna sobre el umbral'}</span></footer>
    <button type="button" class="vv-pill" onclick="capa145('${capa}')">Ver ${capa.toLowerCase()} en el mapa</button></article>`;
}
function cardTendencia145(f) {
  const k = VV145.serie, D = tendencia145(f, k); const seg = [['salud', 'Sanidad'], ['Broca', 'Broca'], ['Roya', 'Roya']].map(([a, b]) => `<button type="button" class="${a === k ? 'on' : ''}" onclick="serie145('${a}')">${b}</button>`).join('');
  if (D.length < 2) return `<article class="vv-card" id="vv-tend"><header><h3>Tendencia</h3><div class="vv-seg">${seg}</div></header><div class="vv-none"><b>${D.length ? 'Un solo muestreo' : 'Sin muestreos'}</b><span>Con dos muestreos o más verá aquí cómo cambia la finca.</span></div></article>`;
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
}
function cardClima145(C) {
  if (!C) return `<article class="vv-card"><header><h3>Clima</h3></header><div class="vv-none"><b>Sin registros de clima</b><span>Con la lluvia y la temperatura de cada día verá aquí la semana y el mes.</span><button class="btn small" onclick="ir('suelo')">Registrar clima</button></div></article>`;
  const mx = Math.max(1, ...C.s30.map(x => n0(x.lluvia))); const W = 300, H = 56; const bw = W / Math.max(30, C.s30.length);
  const bars = C.s30.map((x, i) => { const h = Math.max(1.5, n0(x.lluvia) / mx * (H - 4)); return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"><title>${fechaCorta(x.fecha)} · ${nf145(x.lluvia, 1)} mm</title></rect>`; }).join('');
  return `<article class="vv-card vv-clima"><header><h3>Clima</h3><span class="vv-sub">${esc(C.fuente)} · ${fechaCorta(C.u.fecha)}</span></header>
    <div class="vv-kpis"><div><small>Temperatura</small><b>${C.tmax7 != null ? nf145(C.tmax7, 0) + '°' : '—'}<i> / ${C.tmin7 != null ? nf145(C.tmin7, 0) + '°' : '—'}</i></b><span>máx / mín · 7 días</span></div><div><small>Humedad</small><b>${C.hr7 != null ? nf145(C.hr7, 0) : '—'}<i> %</i></b><span>promedio · 7 días</span></div></div>
    <div class="vv-rain"><div class="vv-rain-h"><span>Lluvia · 30 días</span><b>${nf145(C.lluvia30, 0)} mm</b></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Lluvia de los últimos 30 días">${bars}</svg><div class="vv-rain-f"><span>${fechaCorta(C.s30[0].fecha)}</span><span>${nf145(C.lluviaA, 0)} mm en ${String(C.u.fecha).slice(0, 4)}</span><span>${fechaCorta(C.u.fecha)}</span></div></div></article>`;
}
function pasos145(o) { const E = ['Programada', 'Emitida', 'En ejecución', 'Cerrada']; const k = E.indexOf(o.estado); return `<span class="vv-steps" aria-label="${esc(o.estado)}">${E.map((e, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}" title="${e}"></i>`).join('')}</span>`; }
function cardOrdenes145(O) {
  const fila = o => { const l = lotes.find(x => x.id === o.loteId); return `<li onclick="try{verOT('${o.id}')}catch(e){ir('planeacion')}" role="button" tabindex="0"><div><b>${esc(o.tipo || 'Orden')}</b><small>${esc(o.numero || '')}${l ? ' · ' + esc(corto145(l)) : ''}${o.fechaProgramada ? ' · ' + fechaCorta(o.fechaProgramada) : ''}</small></div><div class="vv-st"><span class="vv-pillst ${o.estado === 'En ejecución' ? 'run' : o.estado === 'Emitida' ? 'iss' : ''}">${esc(o.estado)}</span>${pasos145(o)}</div></li>`; };
  return `<article class="vv-card vv-ord"><header><h3>Órdenes de trabajo</h3><button type="button" class="vv-go" onclick="ir('planeacion')" aria-label="Ver todas las órdenes"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></button></header>
    ${O.length ? `<div class="vv-big"><b>${O.length}</b><span>${O.length === 1 ? 'abierta' : 'abiertas'}${O.filter(o => o.estado === 'En ejecución').length ? ' · ' + O.filter(o => o.estado === 'En ejecución').length + ' en ejecución' : ''}</span></div><ul class="vv-list">${O.slice(0, 3).map(fila).join('')}</ul>${O.length > 3 ? `<button type="button" class="vv-more" onclick="ir('planeacion')">${O.length - 3} más</button>` : ''}`
    : `<div class="vv-none"><b>Ninguna abierta</b><span>Las órdenes programadas, emitidas y en ejecución aparecen aquí.</span><button class="btn small" onclick="try{nuevaOT()}catch(e){ir('planeacion')}">Nueva orden</button></div>`}</article>`;
}
function cardCosecha145(K) {
  if (!K) return `<article class="vv-card"><header><h3>Cosecha</h3></header><div class="vv-none"><b>Sin cosecha registrada</b><span>Con cada pase verá aquí los kilos por día y por hectárea.</span><button class="btn small" onclick="try{openWizard()}catch(e){ir('panel')}">Registrar cosecha</button></div></article>`;
  const mx = Math.max(1, ...K.dias.map(d => d[1])); const W = 300, H = 74, bw = W / Math.max(10, K.dias.length);
  const bars = K.dias.map(([d, kg], i) => { const h = Math.max(2, kg / mx * (H - 16)); const u = i === K.dias.length - 1; return `<rect x="${(i * bw + 3).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(2, bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="3" class="${u ? 'u' : ''}"><title>${fechaCorta(d)} · ${nf145(kg)} kg</title></rect>${u ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${(H - h - 4).toFixed(1)}" text-anchor="middle">${nf145(kg)}</text>` : ''}`; }).join('');
  return `<article class="vv-card vv-cos"><header><h3>Cosecha ${K.an}</h3><button type="button" class="vv-go" onclick="ir('panel')" aria-label="Abrir cosecha"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></button></header>
    <div class="vv-big"><b>${nf145(K.kg)}</b><span>kg de cereza${K.kgHa ? ' · ' + nf145(K.kgHa) + ' kg/ha' : ''}</span></div>
    <svg class="vv-bars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Kilos por día de pase">${bars}</svg>
    <footer class="vv-foot"><span>Último pase · ${fechaCorta(K.ult)}</span><span><b>${nf145(K.kgUlt)} kg</b> · ${K.quien.length} ${K.quien.length === 1 ? 'recolector' : 'recolectores'}</span></footer></article>`;
}
function cardCuadrilla145(K) {
  const n = (trabajadores || []).length + (typeof empleados !== 'undefined' ? empleados.length : 0);
  const Q = K ? K.quien : []; const av = q => { const t = trabajadores.find(x => x.id === q.id) || { nombre: q.nombre }; try { return avatar32(t, 'vv-av'); } catch (e) { return `<span class="vv-av">${esc(String(q.nombre || '?').slice(0, 1))}</span>`; } };
  const top = Q[0];
  return `<article class="vv-card vv-team"><header><h3>Cuadrilla</h3><button type="button" class="vv-go" onclick="ir('personal')" aria-label="Abrir personal"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></button></header>
    <div class="vv-big"><b>${n}</b><span>${n === 1 ? 'persona' : 'personas'} en la finca</span></div>
    ${Q.length ? `<div class="vv-avs">${Q.slice(0, 7).map(av).join('')}${Q.length > 7 ? `<span class="vv-av more">+${Q.length - 7}</span>` : ''}</div>
    <footer class="vv-foot"><span>Mejor del último pase</span><span><b>${esc(top.nombre || '—')}</b> · ${nf145(top.kg, 1)} kg${top.h ? ' · ' + nf145(top.kg / top.h, 1) + ' kg/h' : ''}</span></footer>` : `<div class="vv-none"><span>Aquí aparece quién trabajó en el último pase.</span></div>`}</article>`;
}
function cardPlantas145(P, f) {
  const tot = P.vivas + P.faltantes; const pct = tot ? P.vivas / tot * 100 : 0;
  return `<article class="vv-card vv-pl"><header><h3>Plantas</h3><button type="button" class="vv-go" onclick="ir('campo')" aria-label="Abrir seguimiento de plantas"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></button></header>
    ${P.vivas ? `<div class="vv-big"><b>${nf145(P.vivas)}</b><span>vivas · ${nf145(pct, 1)} % del diseño</span></div>
    <div class="vv-stack" role="img" aria-label="Estado de las plantas"><i class="good" style="flex:${Math.max(1, P.vivas - P.obs - P.tratadas)}"></i><i class="warn" style="flex:${P.obs || 0.001}"></i><i class="info" style="flex:${P.tratadas || 0.001}"></i><i class="danger" style="flex:${P.faltantes || 0.001}"></i></div>
    <ul class="vv-legend2"><li><i class="good"></i>${nf145(Math.max(0, P.vivas - P.obs - P.tratadas))} sanas</li>${P.faltantes ? `<li><i class="danger"></i>${nf145(P.faltantes)} faltantes</li>` : ''}${P.obs ? `<li><i class="warn"></i>${nf145(P.obs)} en observación</li>` : ''}${P.tratadas ? `<li><i class="info"></i>${nf145(P.tratadas)} tratadas</li>` : ''}${P.resiembra ? `<li><i class="s5"></i>${nf145(P.resiembra)} en resiembra</li>` : ''}</ul>
    <button type="button" class="vv-pill" onclick="capa145('faltantes')">Ver faltantes en el mapa</button>` : `<div class="vv-none"><b>Sin diseño de siembra</b><span>Con la distancia entre surcos y plantas de cada lote, aquí verá las plantas vivas y las faltantes.</span></div>`}</article>`;
}

/* ---------- mapa ---------- */
function montarMapa145(f) {
  const box = document.getElementById('vv-map'), cv = document.getElementById('vv-cv'); if (!box || !cv) return;
  if (VV145.ro) try { VV145.ro.disconnect(); } catch (e) {}
  if (typeof ResizeObserver !== 'undefined') { VV145.ro = new ResizeObserver(() => dibujar145()); VV145.ro.observe(box); }
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} VV145.ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); VV145.movio = false; VV145.ini = { px: VV145.px, py: VV145.py, z: VV145.z, p: [...VV145.ptrs.values()].map(p => p.slice()) }; box.classList.add('drag'); };
  cv.onpointermove = e => { if (!VV145.ptrs.has(e.pointerId) || !VV145.ini) return; VV145.ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); const P = [...VV145.ptrs.values()], I = VV145.ini, k = (VV145.T || {}).k || 1;
    if (P.length === 1 && I.p.length === 1) { const dx = P[0][0] - I.p[0][0], dy = P[0][1] - I.p[0][1]; if (Math.hypot(dx, dy) > 4) VV145.movio = true; VV145.px = I.px - dx / (k / VV145.z * I.z) ; VV145.py = I.py + dy / (k / VV145.z * I.z); }
    else if (P.length >= 2 && I.p.length >= 2) { const d0 = Math.hypot(I.p[0][0] - I.p[1][0], I.p[0][1] - I.p[1][1]), d1 = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); VV145.movio = true; VV145.z = Math.max(1, Math.min(12, I.z * d1 / (d0 || 1))); }
    limitar145(); dibujar145(); };
  const fin = e => { const tap = !VV145.movio && VV145.ptrs.size === 1; const pt = VV145.ptrs.get(e.pointerId); VV145.ptrs.delete(e.pointerId); if (!VV145.ptrs.size) { VV145.ini = null; box.classList.remove('drag'); } else VV145.ini = { px: VV145.px, py: VV145.py, z: VV145.z, p: [...VV145.ptrs.values()].map(p => p.slice()) }; if (tap && pt) tocar145(pt[0], pt[1]); };
  cv.onpointerup = fin; cv.onpointercancel = e => { VV145.ptrs.delete(e.pointerId); if (!VV145.ptrs.size) { VV145.ini = null; box.classList.remove('drag'); } };
  cv.onwheel = e => { e.preventDefault(); const T = VV145.T; if (!T) return; const w = T.aMundo(e.offsetX, e.offsetY); const z0 = VV145.z; VV145.z = Math.max(1, Math.min(12, VV145.z * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); const r = VV145.z / z0; VV145.px = w[0] - (w[0] - T.cx) / r; VV145.py = w[1] - (w[1] - T.cy) / r; VV145.px -= T.cx0; VV145.py -= T.cy0; limitar145(); dibujar145(); };
  cv.ondblclick = e => { const T = VV145.T; if (!T) return; const w = T.aMundo(e.offsetX, e.offsetY); VV145.z = Math.min(12, VV145.z * 1.8); VV145.px = w[0] - T.cx0; VV145.py = w[1] - T.cy0; limitar145(); dibujar145(); };
  dibujar145();
}
function limitar145() { const T = VV145.T; if (!T) return; const m = Math.max(T.c.x1 - T.c.x0, T.c.y1 - T.c.y0) / 2; VV145.px = Math.max(-m, Math.min(m, VV145.px)); VV145.py = Math.max(-m, Math.min(m, VV145.py)); if (VV145.z <= 1.001) { VV145.px *= 0.6; VV145.py *= 0.6; } }
function zoom145(r) { VV145.z = Math.max(1, Math.min(12, VV145.z * r)); limitar145(); dibujar145(); }
function encuadrar145() { VV145.z = 1; VV145.px = 0; VV145.py = 0; dibujar145(); }
function tocar145(x, y) { const T = VV145.T; if (!T) return; const w = T.aMundo(x, y); const hit = T.polys.find(([l, o]) => dentroPol(w[0], w[1], o.poly)); if (hit) lote145(hit[0].id); }
function foto145(f) {
  if (!f || !f.sat || !f.sat.id) return null; if (VV145.imgKey === f.sat.id && VV145.img) return VV145.img;
  try { const im = SAT105.get(f.sat.id); if (im) { VV145.img = im; VV145.imgKey = f.sat.id; return im; } } catch (e) {}
  if (VV145.imgKey === f.sat.id) return null; VV145.imgKey = f.sat.id; VV145.img = null;
  leerImg32(f.sat.id).then(d => { if (!d || VV145.imgKey !== f.sat.id) return; const im = new Image(); im.onload = () => { VV145.img = im; dibujar145(); try { hoy145(); } catch (e) {} }; im.src = d; }).catch(() => {});
  return null;
}
function calor145(f, l, capa) {
  const g = geomLote(l); const o = polyDe145(f, l); if (!g || !o) return null;
  const key = [l.id, capa, muestreos.length, marcasPlanta.length, typeof _versionDatos !== 'undefined' ? _versionDatos : 0, o.poly.length].join('|'); if (VV145.heat.has(key)) return VV145.heat.get(key);
  const s = superficieCalor(g, capa); if (!s || s.sinDatos) { VV145.heat.set(key, null); return null; }
  const b = cajaPts(o.poly), res = 0.35, w = Math.max(2, Math.ceil((b.x1 - b.x0) / res)), h = Math.max(2, Math.ceil((b.y1 - b.y0) / res));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); if (!cx) return null; const im = cx.createImageData(w, h); const u = umbral145(capa);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = b.x0 + (i + .5) * res, y = b.y1 - (j + .5) * res; if (!dentroPol(x, y, o.poly)) continue; const v = s.en(x, y); if (v == null || !isFinite(v)) continue;
    const t = capa === 'faltantes' ? clamp01(v / 100) : capa === 'Sanidad general' ? clamp01((v - 1) / 4) : clamp01(v / (2 * (u || 1))); const c = rampaSalud(t, 'malo', MAPA_PAL145); const k = (j * w + i) * 4;
    im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = capa === 'faltantes' ? Math.round(255 * Math.min(.85, .12 + t * .9)) : 165; }
  cx.putImageData(im, 0, 0); const r = { cv, b, pts: s.pts || [], u }; VV145.heat.set(key, r); if (VV145.heat.size > 40) VV145.heat.delete(VV145.heat.keys().next().value); return r;
}
function escena145(f, W, H, z, px, py, pad) {
  const ls = lotes145(f); const polys = ls.map(l => [l, polyDe145(f, l)]).filter(x => x[1]);
  const fp = f.forma && Array.isArray(f.forma.pts) && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  const pts = []; polys.forEach(([, o]) => pts.push(...o.poly)); if (fp) pts.push(...fp); if (!pts.length) return null;
  const c = cajaPts(pts); pad = pad || { t: 40, r: 40, b: 40, l: 40 };
  const k0 = Math.min((W - pad.l - pad.r) / Math.max(1, c.x1 - c.x0), (H - pad.t - pad.b) / Math.max(1, c.y1 - c.y0)); const k = k0 * z;
  const cx0 = (c.x0 + c.x1) / 2, cy0 = (c.y0 + c.y1) / 2, cx = cx0 + px, cy = cy0 + py; const ox = pad.l + (W - pad.l - pad.r) / 2, oy = pad.t + (H - pad.t - pad.b) / 2;
  return { ls, polys, fp, c, k, cx, cy, cx0, cy0, W, H, aP: (x, y) => [ox + (x - cx) * k, oy - (y - cy) * k], aMundo: (X, Y) => [cx + (X - ox) / k, cy - (Y - oy) / k] };
}
function trazar145(ctx, T, poly) { poly.forEach((p, i) => { const q = T.aP(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
function pintar145(ctx, f, T, opts) {
  const { W, H } = T; const im = foto145(f); opts = opts || {};
  const bg = ctx.createRadialGradient(W * .5, H * .45, 10, W * .5, H * .5, Math.max(W, H) * .75); bg.addColorStop(0, '#1C2A21'); bg.addColorStop(1, '#09100C'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (im && opts.mini) { try { const r = Math.max(W / im.width, H / im.height) * 1.15; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (W - im.width * r) / 2, (H - im.height * r) / 2, im.width * r, im.height * r); ctx.fillStyle = 'rgba(6,10,8,.5)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } catch (e) {} }
  if (im) { try { const e = esquinas105(f), a = T.aP(e.a[0], e.a[1]), b = T.aP(e.b[0], e.b[1]); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.filter = opts.mini ? 'brightness(1.12) saturate(1.08)' : 'brightness(1.14) saturate(1.1) contrast(1.05)'; ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); } catch (e) {} }
  else { ctx.save(); ctx.strokeStyle = 'rgba(214,170,92,.07)'; ctx.lineWidth = 1; const st = 10 * T.k; if (st > 6) { const o = T.aP(Math.floor(T.c.x0 / 10) * 10, Math.floor(T.c.y0 / 10) * 10); for (let x = o[0] % st; x < W; x += st) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = o[1] % st; y < H; y += st) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } } ctx.restore(); }
  // enfoque en la finca: lo de afuera se oscurece
  if (T.fp) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); trazar145(ctx, T, T.fp); ctx.fillStyle = im ? 'rgba(5,9,7,.38)' : 'rgba(5,9,7,.2)'; ctx.fill('evenodd'); ctx.restore();
    if (!im) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, T.fp); ctx.fillStyle = 'rgba(46,72,54,.55)'; ctx.fill(); ctx.restore(); } }
  // plantas del diseño, cuando no hay foto
  if (!im) T.polys.forEach(([l]) => { try { const g = geomLote(l); if (!g || !g.plantas) return; ctx.save(); ctx.fillStyle = 'rgba(150,201,140,.75)'; const r = Math.max(.6, Math.min(2.2, .38 * T.k)); g.plantas.forEach(p => { const q = T.aP(p.x, p.y); if (q[0] < -4 || q[1] < -4 || q[0] > W + 4 || q[1] > H + 4) return; ctx.fillRect(q[0] - r / 2, q[1] - r / 2, r, r); }); ctx.restore(); } catch (e) {} });
  const capa = opts.mini ? 'foto' : VV145.capa;
  if (capa === 'salud' && VV145.tf && VV145.tf.S) T.polys.forEach(([l, o]) => { const r = VV145.tf.S.por[l.id]; if (!r) return; const c = rampaSalud(clamp01((100 - r.s) / 60), 'malo', MAPA_PAL145); ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.fillStyle = rgbTxt(c, .42); ctx.fill(); ctx.restore(); });
  if (['Broca', 'Roya', 'faltantes', 'Sanidad general'].includes(capa)) T.polys.forEach(([l, o]) => { const h = calor145(f, l, capa); if (!h) return; const a = T.aP(h.b.x0, h.b.y1), b = T.aP(h.b.x1, h.b.y0); ctx.save(); ctx.globalAlpha = .9; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(h.cv, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore();
    if (capa !== 'faltantes' && h.u) h.pts.forEach(p => { const q = T.aP(p.x, p.y); const alto = p.v > h.u; ctx.beginPath(); ctx.arc(q[0], q[1], alto ? 3.6 : 2.4, 0, 7); ctx.fillStyle = alto ? '#FFF4EA' : 'rgba(255,255,255,.85)'; ctx.fill(); ctx.lineWidth = alto ? 2 : 1; ctx.strokeStyle = alto ? 'rgba(180,40,20,.9)' : 'rgba(10,20,14,.55)'; ctx.stroke(); }); });
  // linderos de la finca
  if (T.fp) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, T.fp); ctx.setLineDash(opts.mini ? [] : [6, 5]); ctx.strokeStyle = 'rgba(243,239,226,.7)'; ctx.lineWidth = opts.mini ? 1.2 : 1.4; ctx.stroke(); ctx.restore(); }
  // lotes
  T.polys.forEach(([l, o]) => { const sel = !opts.mini && l.id === VV145.loteId; ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly);
    if (sel) { ctx.fillStyle = 'rgba(235,203,134,.10)'; ctx.fill(); ctx.shadowColor = 'rgba(235,203,134,.95)'; ctx.shadowBlur = 22; ctx.strokeStyle = '#EFCF8A'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.shadowBlur = 8; ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(243,239,226,.78)'; ctx.lineWidth = opts.mini ? 1 : 1.3; ctx.stroke(); }
    ctx.restore(); });
  // viñeta suave arriba y abajo para leer los rótulos
  if (!opts.mini) { const gt = ctx.createLinearGradient(0, 0, 0, 120); gt.addColorStop(0, 'rgba(4,8,6,.55)'); gt.addColorStop(1, 'rgba(4,8,6,0)'); ctx.fillStyle = gt; ctx.fillRect(0, 0, W, 120); const gb = ctx.createLinearGradient(0, H - 110, 0, H); gb.addColorStop(0, 'rgba(4,8,6,0)'); gb.addColorStop(1, 'rgba(4,8,6,.5)'); ctx.fillStyle = gb; ctx.fillRect(0, H - 110, W, 110); }
}
function dibujar145() {
  const box = document.getElementById('vv-map'), cv = document.getElementById('vv-cv'); const f = finca145(); if (!box || !cv || !f) return;
  const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const movil = W < 640; const pad = movil ? { t: 104, r: 18, b: 70, l: 18 } : { t: 96, r: 150, b: 74, l: 40 };
  const T = escena145(f, W, H, VV145.z, VV145.px, VV145.py, pad); VV145.T = T; const ctx = cv.getContext('2d'); if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!T) { ctx.fillStyle = '#0B120E'; ctx.fillRect(0, 0, W, H); return; }
  pintar145(ctx, f, T);
  // rótulos
  const tags = document.getElementById('vv-tags'); const S = VV145.tf && VV145.tf.S;
  if (tags) tags.innerHTML = T.polys.map(([l, o]) => { const c = centroidePol(o.poly), q = T.aP(c[0], c[1]); if (q[0] < -40 || q[1] < -40 || q[0] > W + 40 || q[1] > H + 40) return ''; const r = S && S.por[l.id]; const sel = l.id === VV145.loteId;
    const prev = r ? salud145(l.id, sumarDias(r.fecha, -1)) : null; const d = r && prev ? r.s - prev.s : null;
    return sel ? `<div class="vv-tag on" style="left:${q[0].toFixed(0)}px;top:${q[1].toFixed(0)}px"><b>${esc(l.nombre)}</b><span>${r ? `<i class="vv-dot ${tono145(r.s)}"></i>Sanidad ${nf145(r.s)}${d != null && Math.abs(d) >= 0.5 ? ` <em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : '−'}${nf145(Math.abs(d))}</em>` : ''}` : 'Sin muestreo'} · ${nf145(haLote145(f, l), 2)} ha</span><button type="button" onclick="abrirFichaLote('${l.id}')">Abrir lote</button></div>`
      : `<button type="button" class="vv-tag" style="left:${q[0].toFixed(0)}px;top:${q[1].toFixed(0)}px" onclick="lote145('${l.id}')"><i class="vv-dot ${tono145(r && r.s)}"></i>${esc(corto145(l))}</button>`; }).join('');
  // escala
  const sc = document.getElementById('vv-scale'); if (sc) { const objetivo = 90 / T.k; const n = [2, 5, 10, 20, 25, 50, 100, 200, 500].find(v => v >= objetivo * .7) || 500; sc.innerHTML = `<i style="width:${(n * T.k).toFixed(0)}px"></i><span>${n} m</span>`; }
  const tx = document.getElementById('vv-capa-txt'); const cp = CAPAS145.find(c => c[0] === VV145.capa); if (tx) tx.textContent = cp ? cp[2] : '';
  const lg = document.getElementById('vv-legend'); if (lg) { const capa = VV145.capa; const grad = `linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', MAPA_PAL145))).join(',')})`; const u = umbral145(capa);
    lg.innerHTML = capa === 'foto' ? '' : capa === 'salud' ? `<span>Índice de sanidad</span><i style="background:${grad}"></i><small>100</small><small>40</small>` : capa === 'faltantes' ? `<span>Faltantes</span><i style="background:${grad}"></i><small>pocas</small><small>muchas</small>` : `<span>${capa} · interpolada</span><i style="background:${grad}"></i><small>0 %</small><small>${nf145(2 * u)} %</small>`; lg.hidden = capa === 'foto'; }
  const cr = document.getElementById('vv-credit'); if (cr) cr.textContent = f.sat && f.sat.fuente && VV145.img ? f.sat.fuente : (VV145.img ? 'Foto aérea propia' : 'Plano de la finca');
}

/* ---------- entrada en Hoy ---------- */
function hoy145() {
  const v = document.getElementById('view-hoy'); if (!v) return; const f = finca145(); let el = document.getElementById('vv-hoy');
  if (!f || !lotes145(f).length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('section'); el.id = 'vv-hoy'; el.className = 'vv-hoy'; }
  const banda = v.querySelector('#u117-hoy > .u117-band'); const h = v.querySelector('.today-hero');
  if (banda) { if (banda.nextElementSibling !== el) banda.after(el); } else if (h) { if (h.nextElementSibling !== el) h.after(el); } else if (el.parentNode !== v) v.prepend(el);
  const S = saludFinca145(f), O = ordenes145(f), C = clima145(f);
  el.innerHTML = `<button type="button" class="vv-hoy-in" onclick="ir('vivo')" aria-label="Abrir ${esc(f.nombre)} en vivo"><canvas id="vv-hoy-cv" aria-hidden="true"></canvas><span class="vv-hoy-tx"><small><i class="vv-pulse"></i>Finca en vivo</small><b>${esc(f.nombre)}</b>
    <span class="vv-hoy-k">${S ? `<span><em class="${tono145(S.s)}">${nf145(S.s)}</em>sanidad</span>` : ''}<span><em>${O.length}</em>${O.length === 1 ? 'orden abierta' : 'órdenes abiertas'}</span>${C ? `<span><em>${nf145(C.lluvia7, 0)}</em>mm en 7 días</span>` : ''}</span></span><span class="vv-hoy-go">Abrir<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>`;
  const cv = el.querySelector('canvas'); const W = cv.clientWidth || 320, H = cv.clientHeight || 150; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const T = escena145(f, W, H, 1, 0, 0, W > 640 ? { t: 14, r: 120, b: 14, l: Math.round(W * .45) } : { t: 12, r: 12, b: 12, l: Math.round(W * .3) }); const ctx = cv.getContext && cv.getContext('2d'); if (!T || !ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pintar145(ctx, f, T, { mini: true });
}

/* ---------- enganches ---------- */
(function () {
  try { CORTO27.vivo = 'Finca en vivo'; const a = AREAS27.find(x => x.k === 'cultivo'); if (a && !a.v.includes('vivo')) a.v.unshift('vivo'); } catch (e) {}
  const _sv = showView; showView = function (name) { const r = _sv.apply(this, arguments); try { if (vistaActual === 'vivo') renderVivo145(); else if (vistaActual === 'hoy') hoy145(); } catch (e) { try { dlog('✗ vivo: ' + e.message, 'err'); } catch (x) {} } return r; };
  const _rt = renderTodo; renderTodo = function () { const r = _rt.apply(this, arguments); try { VV145.heat.clear(); if (vistaActual === 'vivo') renderVivo145(); else if (vistaActual === 'hoy') hoy145(); } catch (e) {} return r; };
  const _rh = renderHoy; renderHoy = function () { const r = _rh.apply(this, arguments); try { hoy145(); } catch (e) {} return r; };
  const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); setTimeout(() => { try { if (vistaActual === 'hoy') hoy145(); if (vistaActual === 'vivo') renderVivo145(); } catch (e) {} }, 400); return r; };
  window.addEventListener('resize', () => { clearTimeout(window.__vv145r); window.__vv145r = setTimeout(() => { try { if (vistaActual === 'hoy') hoy145(); } catch (e) {} }, 200); });
})();
