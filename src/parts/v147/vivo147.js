/* ================= v145 + v146 · Finca en vivo =================
   v146: la foto de El Tesoro sale siempre (va dentro de la app, sin depender de cómo quedó guardada), los lotes llevan su
   nombre corto (L01, L02), cada lote abre su propio panel con sus plantas sobre la foto, vista 3D inclinada con neblina,
   y clima en vivo de la finca (Open-Meteo, a la altitud de la finca) cuando no hay estación propia.
   Un tablero de agricultura de precisión hecho con los datos reales de la finca, sin sensores inventados:
   la foto aérea cuadrada con el plano como escenario, cada lote con su contorno y su índice de sanidad, capas
   interpoladas de broca, roya, sanidad y plantas faltantes a partir de las plantas muestreadas, la tendencia por
   muestreo, el clima de la estación, la cosecha por pase, las órdenes abiertas y la cuadrilla. Todo sale de
   muestreos, clima, registros, órdenes y marcas de planta; si falta un dato, la tarjeta lo dice y lleva a cargarlo. */
const VV145 = { modo: 'finca', d3: (typeof window !== 'undefined' && window.innerWidth >= 1100), hover: '', capa: 'foto', loteId: '', serie: 'salud', z: 1, px: 0, py: 0, img: null, imgKey: '', fotos: {}, ptrs: new Map(), ini: null, movio: false, ro: null, heat: new Map(), tf: null };
const MAPA_PAL145 = { good: '#86D7A2', warn: '#F1C46A', danger: '#F3866F' };
const CAPAS145 = [['foto', 'Foto', 'Solo la foto aérea'], ['salud', 'Sanidad', 'Índice de sanidad por lote'], ['Broca', 'Broca', 'Broca interpolada de las plantas muestreadas'], ['Roya', 'Roya', 'Roya interpolada de las plantas muestreadas'], ['faltantes', 'Faltantes', 'Densidad de plantas faltantes marcadas']];
const COMP145 = [['Broca', 'Broca', '%'], ['Roya', 'Roya', '%'], ['Sanidad general', 'Sanidad', '/5'], ['Nutrición', 'Nutrición', '/4']];
const nf145 = (v, d) => Number(v || 0).toLocaleString('es-CO', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const tono145 = s => s == null ? 'na' : s >= 80 ? 'good' : s >= 60 ? 'warn' : 'danger';
const pal145 = () => { try { const p = paletaTema(); return p.good ? p : MAPA_PAL145; } catch (e) { return MAPA_PAL145; } };

function finca145() { try { const fs = fincasActivas(); return fs[0] || null; } catch (e) { return (fincas || [])[0] || null; } }
function lotes145(f) { return f ? lotesDeFinca(f.id) : []; }
function ambito145(f) { const ls = lotes145(f); if (VV145.modo === 'lote') { const l = ls.find(x => x.id === VV145.loteId); if (l) return [l]; } return ls; }
function loteVivo145() { return VV145.modo === 'lote' ? lotes.find(x => x.id === VV145.loteId) || null : null; }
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
function saludFinca145(f, hasta, ls) {
  let sw = 0, ss = 0; const por = {}; const vars = {};
  (ls || lotes145(f)).forEach(l => { const r = salud145(l.id, hasta); if (!r) return; const w = haLote145(f, l) || 0.01; sw += w; ss += w * r.s; r.comps.forEach(c => { const o = vars[c.t] || (vars[c.t] = { t: c.t, et: c.et, u: c.u, sw: 0, sv: 0, sobre: 0, n: 0, fecha: '' }); o.sw += w; o.sv += w * c.v; o.sobre += c.sobre; o.n += c.n; if (c.fecha > o.fecha) o.fecha = c.fecha; }); por[l.id] = r; });
  if (!sw) return null;
  return { s: ss / sw, por, vars: COMP145.map(([t]) => vars[t]).filter(Boolean).map(o => Object.assign(o, { v: o.sv / o.sw, s: puntaje145(o.t, o.sv / o.sw) })) };
}
function tendencia145(f, serie) {
  const ls = ambito145(f), ids = ls.map(l => l.id); const tipos = serie === 'salud' ? COMP145.map(c => c[0]) : [serie];
  const fechas = [...new Set([].concat(...ids.map(id => [].concat(...tipos.map(t => campanas(id, t).map(c => c.fecha))))))].sort();
  return fechas.map(d => { if (serie === 'salud') { const r = saludFinca145(f, d, ls); return r ? { d, v: r.s } : null; }
    let sw = 0, sv = 0; ls.forEach(l => { const c = campanas(l.id, serie).find(x => x.fecha <= d); if (!c) return; const w = haLote145(f, l) || 0.01; sw += w; sv += w * c.prom; }); return sw ? { d, v: sv / sw } : null; }).filter(Boolean);
}
function clima145(f) {
  const c = (clima || []).filter(x => !x.fincaId || !f || x.fincaId === f.id).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const M = meteo145(f); const hoy = hoyLocal();
  const reciente = c.length && diasEntre145(c[c.length - 1].fecha, hoy) <= 10;
  if (!c.length && !M) return null;
  if (!reciente && M && M.dias && M.dias.length) {
    const pas = M.dias.filter(d => !d.pron), pron = M.dias.filter(d => d.pron); const s7 = pas.slice(-7), s30 = pas.slice(-30);
    const prom = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null && isFinite(x)); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
    return { vivo: true, M, u: { fecha: hoy, tmax: M.ahora.t, tmin: null }, s30, pron, lluvia7: s7.reduce((s, x) => s + n0(x.lluvia), 0), lluvia30: s30.reduce((s, x) => s + n0(x.lluvia), 0), lluviaPron: pron.reduce((s, x) => s + n0(x.lluvia), 0), tmax7: prom(s7, 'tmax'), tmin7: prom(s7, 'tmin'), hr7: M.ahora.hr, fuente: 'Pronóstico Open-Meteo', antiguo: c.length ? c[c.length - 1].fecha : '' };
  }
  if (!c.length) return null;
  const u = c[c.length - 1], d7 = sumarDias(u.fecha, -6), d30 = sumarDias(u.fecha, -29); const s7 = c.filter(x => x.fecha >= d7), s30 = c.filter(x => x.fecha >= d30);
  const prom = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null && x !== '' && isFinite(x)).map(Number); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  const lluviaA = c.filter(x => String(x.fecha).slice(0, 4) === String(u.fecha).slice(0, 4)).reduce((s, x) => s + n0(x.lluvia), 0);
  return { u, s30, M: M || null, lluvia7: s7.reduce((s, x) => s + n0(x.lluvia), 0), lluvia30: s30.reduce((s, x) => s + n0(x.lluvia), 0), lluviaA, tmax7: prom(s7, 'tmax'), tmin7: prom(s7, 'tmin'), hr7: prom(s7, 'hr'), dias: s30.length, fuente: u.fuente || 'registro', viejo: !reciente };
}
const METEO145 = { d: null, t: 0, k: '', cargando: false, falla: 0 };
const COD_TIEMPO145 = c => c === 0 ? 'Despejado' : c <= 1 ? 'Mayormente despejado' : c === 2 ? 'Parcialmente nublado' : c === 3 ? 'Nublado' : c <= 48 ? 'Niebla' : c <= 57 ? 'Llovizna' : c <= 67 ? 'Lluvia' : c <= 77 ? 'Granizo' : c <= 82 ? 'Chubascos' : 'Tormenta';
const RUMBO145 = g => ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(((n0(g) % 360) + 360) % 360 / 45) % 8];
/* Pronóstico y lluvia de los últimos 30 días para el punto de la finca, a su altitud. Solo viaja la coordenada redondeada a
   dos decimales (unos 1,1 km), sin nombre ni datos de la finca. Queda en el equipo 3 horas para no consultar a cada rato. */
function meteo145(f) {
  if (!f || !f.geoRef || !isFinite(f.geoRef.lat) || !isFinite(f.geoRef.lon) || typeof fetch !== 'function') return null;
  const lat = Number(f.geoRef.lat).toFixed(2), lon = Number(f.geoRef.lon).toFixed(2), alt = n0(f.altitud) ? Math.round(n0(f.altitud)) : null, k = lat + ',' + lon + ',' + alt; const now = Date.now();
  if (METEO145.k !== k) { METEO145.k = k; METEO145.d = null; METEO145.t = 0; METEO145.falla = 0; try { const c = JSON.parse(localStorage.getItem('so-meteo145') || 'null'); if (c && c.k === k && now - c.t < 3 * 3600e3) { METEO145.d = c.d; METEO145.t = c.t; } } catch (e) {} }
  const viejo = !METEO145.d || now - METEO145.t > 45 * 60e3;
  if (viejo && !METEO145.cargando && METEO145.falla < 2) { METEO145.cargando = true;
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + (alt ? '&elevation=' + alt : '') + '&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,precipitation_probability_max&past_days=30&forecast_days=7&timezone=America%2FBogota';
    let ctl = null; try { ctl = new AbortController(); } catch (e) {} const to = setTimeout(() => { try { ctl && ctl.abort(); } catch (e) {} }, 9000);
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))).then(j => {
      const c = j.current || {}, D = j.daily || {}; const hoy = hoyLocal();
      const dias = (D.time || []).map((t, i) => ({ fecha: t, lluvia: D.precipitation_sum ? D.precipitation_sum[i] : null, tmax: D.temperature_2m_max ? D.temperature_2m_max[i] : null, tmin: D.temperature_2m_min ? D.temperature_2m_min[i] : null, prob: D.precipitation_probability_max ? D.precipitation_probability_max[i] : null, pron: t > hoy }));
      const d = { ahora: { t: c.temperature_2m, hr: c.relative_humidity_2m, lluvia: c.precipitation, cod: c.weather_code, viento: c.wind_speed_10m, dir: c.wind_direction_10m, hora: String(c.time || '').slice(11, 16) }, dias, alt: j.elevation };
      METEO145.d = d; METEO145.t = Date.now(); METEO145.falla = 0; try { localStorage.setItem('so-meteo145', JSON.stringify({ k, t: METEO145.t, d })); } catch (e) {}
      try { refrescarClima145(); } catch (e) {} })
      .catch(e => { METEO145.falla++; try { dlog('· Clima en vivo no disponible: ' + ((e && e.message) || e)); } catch (x) {} })
      .finally(() => { clearTimeout(to); METEO145.cargando = false; });
  }
  return METEO145.d;
}
function refrescarClima145() {
  const f = finca145(); if (!f) return;
  if (typeof vistaActual !== 'undefined' && vistaActual === 'vivo') { try { renderVivo145(); } catch (e) {} }
  if (typeof vistaActual !== 'undefined' && vistaActual === 'hoy') try { hoy145(); } catch (e) {}
}
function cosecha145(f) {
  const lote = loteVivo145(); const ls = ambito145(f), ids = ls.map(l => l.id); const R = (registros || []).filter(r => ids.includes(r.loteId) || (!lote && f && r.fincaId === f.id)); if (!R.length) return null;
  const ult = R.map(r => r.fecha).sort().pop(); const an = ult.slice(0, 4); const RA = R.filter(r => String(r.fecha).slice(0, 4) === an);
  const porDia = new Map(); RA.forEach(r => porDia.set(r.fecha, (porDia.get(r.fecha) || 0) + n0(r.kg)));
  const dias = [...porDia.entries()].sort((a, b) => a[0].localeCompare(b[0])); const kg = RA.reduce((s, r) => s + n0(r.kg), 0); const ha = ls.reduce((s, l) => s + haLote145(f, l), 0);
  const U = R.filter(r => r.fecha === ult); const quien = new Map(); U.forEach(r => { const k = r.trabajadorId || r.recolector; const o = quien.get(k) || { id: r.trabajadorId, nombre: r.recolector, kg: 0, h: 0 }; o.kg += n0(r.kg); o.h += n0(r.horas); quien.set(k, o); });
  return { an, kg, kgHa: ha ? kg / ha : null, ult, kgUlt: U.reduce((s, r) => s + n0(r.kg), 0), dias: dias.slice(-14), quien: [...quien.values()].sort((a, b) => b.kg - a.kg), nDias: dias.length };
}
function ordenes145(f) {
  const lote = loteVivo145(); const ids = ambito145(f).map(l => l.id); const ord = { 'En ejecución': 0, 'Emitida': 1, 'Programada': 2 };
  return (ordenes || []).filter(o => o.estado in ord && (lote ? o.loteId === lote.id : (!o.loteId || ids.includes(o.loteId)))).sort((a, b) => ord[a.estado] - ord[b.estado] || String(a.fechaProgramada || '').localeCompare(String(b.fechaProgramada || '')));
}
function plantas145(f) {
  let vivas = 0, n = 0, diseno = 0; ambito145(f).forEach(l => { try { const p = plantasVivas(l); if (p && p.n) { vivas += p.n; n++; } const g = geomLote(l); if (g) diseno += g.total; } catch (e) {} });
  const ids = ambito145(f).map(l => l.id); const M = (marcasPlanta || []).filter(m => ids.includes(m.loteId)); const cnt = e => M.filter(m => m.estado === e).length;
  return { vivas, n, diseno, faltantes: cnt('Faltante'), obs: cnt('Observación'), resiembra: cnt('Resiembra'), tratadas: cnt('Tratada'), zoca: cnt('Zoca') };
}
function fechaDatos145(f) { const ids = ambito145(f).map(l => l.id); const fs = [].concat((muestreos || []).filter(m => ids.includes(m.loteId)).map(m => m.fecha), (registros || []).filter(r => ids.includes(r.loteId)).map(r => r.fecha), (clima || []).filter(c => !f || c.fincaId === f.id).map(c => c.fecha), (labores || []).filter(x => ids.includes(x.loteId)).map(x => x.fecha)).filter(Boolean).sort(); return fs.pop() || ''; }
function diasEntre145(a, b) { try { return Math.round((parseFecha(b) - parseFecha(a)) / 864e5); } catch (e) { return 0; } }
function corto145(l) { if (!l) return ''; const m = String(l.nombre || '').match(/\bL\s*-?\s*0*(\d{1,3})\b/i); if (m) return 'L' + m[1].padStart(2, '0'); try { return codLoteCorto(l); } catch (e) { return l.nombre || ''; } }
function var145(l) { try { const v = (variedades || []).find(x => x.id === l.variedadId); return v ? v.nombre : ''; } catch (e) { return ''; } }
/* ---------- vista ---------- */
const IC145 = {
  sol: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',
  gota: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/></svg>',
  viento: '<svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/></svg>',
  nube: '<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/></svg>',
  hum: '<svg viewBox="0 0 24 24"><path d="M4 14a4 4 0 0 1 4-4h9a3 3 0 0 1 0 6H8"/><path d="M6 19h9"/></svg>',
  flecha: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  atras: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>'
};
function wx145(C) {
  if (!C) return '<div class="vv-wx" id="vv-wx" hidden></div>';
  const a = C.M && C.M.ahora && C.M.ahora.t != null ? C.M.ahora : null;
  if (a) return `<div class="vv-wx" id="vv-wx" title="Pronóstico Open-Meteo para la finca${a.hora ? ' · ' + a.hora : ''}"><span>${a.cod != null && a.cod >= 3 ? IC145.nube : IC145.sol}<b>${nf145(a.t, 0)}°</b><small>${esc(COD_TIEMPO145(n0(a.cod)))}</small></span><span>${IC145.viento}<b>${nf145(a.viento, 0)} km/h</b><small>viento ${RUMBO145(a.dir)}</small></span><span>${IC145.hum}<b>${a.hr != null ? nf145(a.hr, 0) + ' %' : '—'}</b><small>humedad</small></span></div>`;
  return `<div class="vv-wx" id="vv-wx" title="Último registro de la estación · ${fechaCorta(C.u.fecha)}"><span>${IC145.sol}<b>${C.u.tmax != null ? nf145(C.u.tmax, 0) + '°' : '—'}</b><small>máx${C.u.tmin != null ? ' · mín ' + nf145(C.u.tmin, 0) + '°' : ''}</small></span><span>${IC145.gota}<b>${nf145(C.lluvia7, 0)} mm</b><small>lluvia 7 días</small></span><span>${IC145.hum}<b>${C.hr7 != null ? nf145(C.hr7, 0) + ' %' : '—'}</b><small>humedad</small></span></div>`;
}
function edadTxt145(l) { const e = edadLote(l); if (e == null || !isFinite(e)) return ''; return e < 1 ? Math.round(e * 12) + ' meses' : nf145(e, 1) + ' años'; }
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
  const muelle = lote ? cardLoteMini145(f, lote, true) + cardLluvia145(C, f) + cardCalendario145(f, C) : ls.map(l => cardLoteMini145(f, l)).join('');
  const rail = cardGauge145(S, P, f, A, lote) + cardTendencia145(f, C) + cardZonas145(f) + (lote ? '' : cardLluvia145(C, f));
  const abajo = lote ? cardEstructura145(f, lote, P) + cardOrdenes145(O, lote) + cardCosecha145(K) + cardPlantas145(P, f) + cardClima145(C)
    : cardOrdenes145(O) + cardCosecha145(K) + cardMaquinas145() + cardCalendario145(f, C) + cardPlantas145(P, f) + cardCuadrilla145(K) + cardClima145(C);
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
}
function abrirLote145(id) { const prev = VV145.modo; VV145.modo = 'lote'; VV145.loteId = id; VV145.hover = ''; VV145.z = 1; VV145.px = 0; VV145.py = 0; renderVivo145(); if (prev !== 'lote') try { const v = document.getElementById('view-vivo'); window.scrollTo({ top: Math.max(0, v.getBoundingClientRect().top + window.scrollY - 80), behavior: 'smooth' }); } catch (e) {} }
function volverFinca145() { VV145.modo = 'finca'; VV145.hover = ''; VV145.z = 1; VV145.px = 0; VV145.py = 0; renderVivo145(); }
function d3_145() { VV145.d3 = !VV145.d3; const m = document.getElementById('vv-map'); if (m) m.classList.toggle('d3', VV145.d3); const b = document.querySelector('#view-vivo .vv-3d'); if (b) { b.classList.toggle('on', VV145.d3); b.setAttribute('aria-pressed', VV145.d3); } try { localStorage.setItem('so-vv3d', VV145.d3 ? '1' : '0'); } catch (e) {} dibujar145(); setTimeout(dibujar145, 650); }
function nuevaOT145(loteId) { try { abrirNuevaOT(); if (loteId && typeof otDraft !== 'undefined' && otDraft) { otDraft.loteId = loteId; try { otDraft.area = loteHa(loteId); } catch (e) {} pintarModalOT(); } } catch (e) { ir('planeacion'); } }
function capa145(k) { VV145.capa = k; document.querySelectorAll('#view-vivo .vv-layer').forEach(b => { const on = b.dataset.capa === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); if (k === 'Broca' || k === 'Roya') { const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardZonas145(finca145()); } dibujar145(); }
function lote145(id) { if (VV145.modo === 'lote') return abrirLote145(id); VV145.loteId = id; const e = document.getElementById('vv-estres'); if (e) e.outerHTML = cardZonas145(finca145()); dibujar145(); }
function serie145(k) { VV145.serie = k; const e = document.getElementById('vv-tend'); if (e) e.outerHTML = cardTendencia145(finca145(), clima145(finca145())); }
/* ---------- tarjetas ---------- */
function cardSalud145(S, f, ls, lote) {
  const tit = lote ? 'Sanidad del lote' : 'Sanidad del cultivo'; const a0 = 150, a1 = 390; const P = (a, r) => [80 + r * Math.cos(a * Math.PI / 180), 84 + r * Math.sin(a * Math.PI / 180)];
  const arco = r => { const p = P(a0, r), q = P(a1, r); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 1 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const ticks = Array.from({ length: 25 }, (_, i) => { const a = a0 + (a1 - a0) * i / 24, p = P(a, 74), q = P(a, i % 6 === 0 ? 68 : 71); return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`; }).join('');
  const haT = ls.reduce((a, l) => a + haLote145(f, l), 0);
  if (!S) return `<article class="vv-card vv-salud"><header><h3>${tit}</h3><button type="button" class="vv-go" onclick="ir('mapa')" aria-label="Abrir seguimiento">${IC145.flecha}</button></header>
    <div class="vv-gauge vacio"><svg viewBox="0 0 160 124" role="img" aria-label="Sin índice de sanidad todavía"><g class="vv-ticks">${ticks}</g><path d="${arco(60)}" class="vv-track"/><text x="80" y="88" class="vv-num">—</text><text x="80" y="106" class="vv-of">de 100</text></svg>
      <div class="vv-gside"><span class="vv-state na">Sin muestreos</span><b>${nf145(haT, 2)} ha</b><small>${lote ? 'Este lote' : ls.length + ' ' + (ls.length === 1 ? 'lote' : 'lotes')} sin muestreo de broca, roya o sanidad todavía.</small></div></div>
    <p class="vv-note">Con un recorrido de 30 a 40 plantas por lote, el índice, las capas del mapa y la tendencia se llenan solos.</p>
    <button type="button" class="vv-pill" onclick="ir('mapa')">Hacer el primer muestreo</button></article>`;
  const s = Math.round(S.s), t = tono145(S.s);
  const lab = t === 'good' ? 'Buen estado' : t === 'warn' ? 'Requiere atención' : 'Atención urgente';
  const barra = v => { const u = v.t === 'Broca' || v.t === 'Roya' ? umbral145(v.t) : null; const max = u ? 3 * u : v.t === 'Sanidad general' ? 5 : 4; const pos = v.t === 'Sanidad general' ? (v.v - 1) / 4 : v.v / max;
    return `<li><span class="vv-k">${esc(v.et)}</span><span class="vv-bar ${tono145(v.s)}"><i style="width:${Math.max(3, Math.min(100, pos * 100)).toFixed(0)}%"></i>${u ? `<em style="left:${(100 / 3).toFixed(1)}%" title="Umbral ${nf145(u)} %"></em>` : ''}</span><b>${nf145(v.v, 1)}${v.u === '%' ? ' %' : '<small>' + v.u + '</small>'}</b></li>`; };
  return `<article class="vv-card vv-salud"><header><h3>${tit}</h3><button type="button" class="vv-go" onclick="ir('mapa')" aria-label="Abrir el mapa de seguimiento">${IC145.flecha}</button></header>
    <div class="vv-gauge"><svg viewBox="0 0 160 124" role="img" aria-label="Índice de sanidad ${s} de 100">
      <defs><linearGradient id="vv-gg" x1="0" x2="1"><stop offset="0" stop-color="var(--danger)"/><stop offset=".45" stop-color="var(--warn)"/><stop offset="1" stop-color="var(--good)"/></linearGradient></defs>
      <g class="vv-ticks">${ticks}</g><path d="${arco(60)}" class="vv-track"/><path d="${arco(60)}" class="vv-val" pathLength="100" stroke-dasharray="${s} 100"/>
      <text x="80" y="88" class="vv-num">${s}</text><text x="80" y="106" class="vv-of">de 100</text></svg>
      <div class="vv-gside"><span class="vv-state ${t}">${lab}</span><b>${nf145(haT, 2)} ha</b><small>${lote ? '' : ls.length + ' ' + (ls.length === 1 ? 'lote' : 'lotes') + ' · '}${nf145(S.vars.reduce((a, v) => Math.max(a, v.n), 0))} plantas en el último muestreo</small></div></div>
    <ul class="vv-comps">${S.vars.map(barra).join('')}</ul>
    <p class="vv-note">Índice de 0 a 100 con el último muestreo de cada variable. En el umbral de la finca (broca ${nf145(umbral145('Broca'))} %, roya ${nf145(umbral145('Roya'))} %) la variable vale 70.</p></article>`;
}
function cardLotes145(f, ls) {
  const S = VV145.tf && VV145.tf.S;
  const fila = l => { const r = S && S.por[l.id]; const g = (() => { try { return geomLote(l); } catch (e) { return null; } })(); const v = var145(l), e = edadTxt145(l);
    return `<li><button type="button" onclick="abrirLote145('${l.id}')"><i class="vv-dot ${tono145(r && r.s)}"></i><span class="vv-lr"><b>${esc(l.nombre)}</b><small>${[nf145(haLote145(f, l), 2) + ' ha', g ? nf145(g.total) + ' plantas' : '', v, e].filter(Boolean).map(esc).join(' · ')}</small></span><span class="vv-ls ${tono145(r && r.s)}">${r ? nf145(r.s) : '—'}<small>${r ? 'sanidad' : 'sin muestreo'}</small></span>${IC145.chev}</button></li>`; };
  return `<article class="vv-card vv-lotes-c"><header><h3>Lotes de la finca</h3><span class="vv-sub">Toque uno para abrir su panel</span></header><ul class="vv-lrows">${ls.map(fila).join('')}</ul></article>`;
}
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
  const pal = pal145(); const vals = celdas.filter(p => p != null); const bajo = Math.floor(Math.min(...vals) / 5) * 5, top = Math.max(bajo + 10, Math.ceil(mx / 5) * 5);
  const html = celdas.map(p => p == null ? '<i class="fuera"></i>' : `<i style="background:${rgbTxt(rampaSalud(clamp01((p - bajo) / (top - bajo)), 'malo', pal))}" title="${nf145(p, 0)} % de pendiente"${p > 45 ? ' class="alto"' : ''}></i>`).join('');
  const fuertes = celdas.filter(p => p != null && p > 45).length;
  return `<article class="vv-card vv-zonas" id="vv-estres"><header><h3>Zonas de pendiente</h3>${otros}</header>
    <div class="vv-heat" style="--cols:${nx}">${html}</div>
    <div class="vv-heatleg"><span>${bajo} %</span><i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', pal))).join(',')})"></i><span>${top} %</span></div>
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
const ICM147 = { guad: '<path d="M4 20 15 9M15 9l3-5M15 9l4 1M6 18l-2 2M9 15l-3-1"/>', fumot: '<path d="M7 4h7v10H7zM9 4V2h3v2M14 8h3l2 6M5 20h12M10 14v6"/>', ahoy: '<path d="M12 2v12M8 14h8l-1.5 8h-5zM6 5h12"/>', motos: '<path d="M2 13h12l5-3h3v5h-3l-5 3H2zM5 13v-3h7v3"/>' };
function maquinas145() {
  if (typeof CAT134 === 'undefined' || typeof flujos134 !== 'function') return [];
  const act = (typeof activos !== 'undefined' ? activos : []) || []; const ks = typeof MAQ147 !== 'undefined' ? MAQ147 : ['guad', 'fumot'];
  const re = { guad: /guada|desbroz/i, fumot: /fumig|atomiz|aspers/i, ahoy: /ahoya|perfor/i, motos: /motosier/i };
  return ks.map(k => { const P = CAT134.find(x => x.k === k); if (!P) return null; let F = null; try { F = flujos134(k); } catch (e) {}
    const a = act.find(x => re[k] && re[k].test(String(x.nombre || ''))); return { k, P, F, a }; }).filter(Boolean);
}
function cardMaquinas145() {
  const M = maquinas145(); if (!M.length) return '';
  const fila = m => { const capex = n0(m.F ? m.F.p.capex : m.P.capex); let M = null; try { M = typeof manoMaq147 === 'function' ? manoMaq147(m.k) : null; } catch (e) {}
    const d = M ? M.aMano - M.conMaq : null; const dif = d == null ? '' : d >= 0 ? 'ahorra $' + nf145(d / 1e6, 1) + ' M al año' : 'a mano $' + nf145(-d / 1e6, 1) + ' M menos';
    return `<li role="button" tabindex="0" onclick="abrirMaq145('${m.k}')"><span class="vv-mi"><svg viewBox="0 0 24 24">${ICM147[m.k] || ''}</svg></span><div><b>${esc(m.P.n)}</b><small>${esc(m.P.ref || 'Referencia')} · ${'$' + nf145(capex / 1e6, 2) + ' M'}</small></div><div class="vv-st"><span class="vv-pillst ${m.a ? 'run' : d != null && d >= 0 ? 'iss' : ''}">${m.a ? 'En la finca' : d != null && d >= 0 ? 'Conviene' : 'Mejor a mano'}</span><small>${dif}</small></div></li>`; };
  return `<article class="vv-card vv-maq"><header><h3>Maquinaria</h3><button type="button" class="vv-go" onclick="abrirMaq145()" aria-label="Abrir el modelo de inversión">${IC145.flecha}</button></header><ul class="vv-list vv-mlist">${M.map(fila).join('')}</ul><p class="vv-note">Comparado con hacer la labor a mano en su finca. Precios de tiendas en Colombia del 29 dic 2026; los cambia por su cotización.</p></article>`;
}
function abrirMaq145(k) { try { ir('disenos'); if (k) setTimeout(() => { try { abrirProyecto134(k); } catch (e) {} }, 250); } catch (e) {} }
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
}
function cardEstres145(f, capa) {
  capa = capa || (VV145.capa === 'Roya' ? 'Roya' : 'Broca'); const l = lotes.find(x => x.id === VV145.loteId);
  const c = l ? campanas(l.id, capa)[0] : null; const u = umbral145(capa);
  const seg = ['Broca', 'Roya'].map(k => `<button type="button" class="${k === capa ? 'on' : ''}" onclick="document.getElementById('vv-estres').outerHTML=cardEstres145(finca145(),'${k}')">${k}</button>`).join('');
  const otros = VV145.modo === 'lote' ? '' : lotes145(f).map(x => `<button type="button" class="${l && x.id === l.id ? 'on' : ''}" onclick="lote145('${x.id}')">${esc(corto145(x))}</button>`).join('');
  if (!l || !c) return `<article class="vv-card" id="vv-estres"><header><h3>Plantas muestreadas</h3><div class="vv-seg">${seg}</div></header>${otros ? `<div class="vv-seg vv-seg-l">${otros}</div>` : ''}<div class="vv-heat vacio" style="--cols:9">${'<i></i>'.repeat(36)}</div><div class="vv-none"><b>${l ? esc(corto145(l)) + ' sin muestreo de ' + capa.toLowerCase() : 'Elija un lote'}</b><span>Cada planta muestreada aparece aquí con su color, de sana a sobre el umbral de ${nf145(u)} %.</span></div></article>`;
  const regs = c.regs.slice().sort((a, b) => n0(a.surco) - n0(b.surco) || n0(a.planta) - n0(b.planta)); const pal = pal145();
  const celdas = regs.map(r => { const v = n0(r.valor), t = clamp01(v / (2 * u)); return `<i style="background:${rgbTxt(rampaSalud(t, 'malo', pal))}" title="${esc(r.codigo)} · ${nf145(v, 1)} %"${v > u ? ' class="alto"' : ''}></i>`; }).join('');
  return `<article class="vv-card" id="vv-estres"><header><h3>Plantas muestreadas</h3><div class="vv-seg">${seg}</div></header>${otros ? `<div class="vv-seg vv-seg-l">${otros}</div>` : ''}
    <div class="vv-heat" style="--cols:${Math.min(12, Math.ceil(Math.sqrt(regs.length * 1.6)))}">${celdas}</div>
    <div class="vv-heatleg"><span>0 %</span><i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', pal))).join(',')})"></i><span>${nf145(2 * u)} %</span></div>
    <footer class="vv-foot"><span><b>${esc(corto145(l))}</b> · ${c.n} plantas · ${fechaCorta(c.fecha)}</span><span class="${c.sobre ? 'warn' : 'good'}">${c.sobre ? c.sobre + ' sobre el umbral de ' + nf145(u) + ' %' : 'Ninguna sobre el umbral'}</span></footer>
    <button type="button" class="vv-pill" onclick="capa145('${capa}')">Ver ${capa.toLowerCase()} en el mapa</button></article>`;
}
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
}
function cardClima145(C) {
  if (!C) return `<article class="vv-card vv-clima"><header><h3>Clima</h3></header><div class="vv-none"><b>Sin datos de clima todavía</b><span>Con conexión, aquí sale el pronóstico de la finca y la lluvia de los últimos 30 días. También puede registrar su propia estación.</span><button class="btn small" onclick="ir('suelo')">Registrar clima</button></div></article>`;
  const W = 300, H = 60; const serie = C.vivo ? C.s30.concat(C.pron || []) : C.s30; const mx = Math.max(1, ...serie.map(x => n0(x.lluvia))); const bw = W / Math.max(30, serie.length);
  const bars = serie.map((x, i) => { const h = Math.max(1.5, n0(x.lluvia) / mx * (H - 4)); return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"${x.pron ? ' class="p"' : ''}><title>${fechaCorta(x.fecha)} · ${nf145(x.lluvia, 1)} mm${x.pron ? ' (pronóstico' + (x.prob != null ? ', ' + x.prob + ' %' : '') + ')' : ''}</title></rect>`; }).join('');
  const hoyX = C.vivo ? (C.s30.length * bw).toFixed(1) : null;
  const a = C.M && C.M.ahora;
  const k1 = C.vivo && a ? `<div><small>Ahora</small><b>${nf145(a.t, 0)}°</b><span>${esc(COD_TIEMPO145(n0(a.cod)))}</span></div>` : `<div><small>Temperatura</small><b>${C.tmax7 != null ? nf145(C.tmax7, 0) + '°' : '—'}<i> / ${C.tmin7 != null ? nf145(C.tmin7, 0) + '°' : '—'}</i></b><span>máx / mín · 7 días</span></div>`;
  const k2 = C.vivo && a ? `<div><small>Próximos 7 días</small><b>${nf145(C.lluviaPron, 0)}<i> mm</i></b><span>lluvia esperada${C.tmax7 != null ? ' · ' + nf145(C.tmax7, 0) + '° / ' + nf145(C.tmin7, 0) + '°' : ''}</span></div>` : `<div><small>Humedad</small><b>${C.hr7 != null ? nf145(C.hr7, 0) : '—'}<i> %</i></b><span>promedio · 7 días</span></div>`;
  return `<article class="vv-card vv-clima"><header><h3>Clima</h3><span class="vv-sub">${C.vivo ? 'En vivo · Open-Meteo' : esc(C.fuente) + ' · ' + fechaCorta(C.u.fecha)}</span></header>
    <div class="vv-kpis">${k1}${k2}</div>
    <div class="vv-rain"><div class="vv-rain-h"><span>Lluvia · 30 días${C.vivo ? ' y pronóstico' : ''}</span><b>${nf145(C.lluvia30, 0)} mm</b></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Lluvia de los últimos 30 días">${bars}${hoyX ? `<line x1="${hoyX}" x2="${hoyX}" y1="0" y2="${H}" class="hoy"/>` : ''}</svg><div class="vv-rain-f"><span>${serie.length ? fechaCorta(serie[0].fecha) : ''}</span><span>${C.vivo ? 'hoy' : nf145(C.lluviaA, 0) + ' mm en ' + String(C.u.fecha).slice(0, 4)}</span><span>${serie.length ? fechaCorta(serie[serie.length - 1].fecha) : ''}</span></div></div>
    ${C.vivo ? `<p class="vv-note">Pronóstico para el punto de la finca a ${nf145(n0(finca145() && finca145().altitud) || (C.M && C.M.alt) || 0)} m. ${C.antiguo ? 'Su estación tiene datos hasta el ' + fechaCorta(C.antiguo) + '.' : 'Con su propia estación, aquí saldrán sus lecturas.'}</p>` : C.viejo ? `<p class="vv-note">El último registro de su estación es del ${fechaCorta(C.u.fecha)}.</p>` : ''}</article>`;
}
function pasos145(o) { const E = ['Programada', 'Emitida', 'En ejecución', 'Cerrada']; const k = E.indexOf(o.estado); return `<span class="vv-steps" aria-label="${esc(o.estado)}">${E.map((e, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}" title="${e}"></i>`).join('')}</span>`; }
function cardOrdenes145(O, lote) {
  const fila = o => { const l = lotes.find(x => x.id === o.loteId); return `<li onclick="try{verOT('${o.id}')}catch(e){ir('planeacion')}" role="button" tabindex="0"><div><b>${esc(o.tipo || 'Orden')}</b><small>${esc(o.numero || '')}${l && !lote ? ' · ' + esc(corto145(l)) : ''}${o.fechaProgramada ? ' · ' + fechaCorta(o.fechaProgramada) : ''}</small></div><div class="vv-st"><span class="vv-pillst ${o.estado === 'En ejecución' ? 'run' : o.estado === 'Emitida' ? 'iss' : ''}">${esc(o.estado)}</span>${pasos145(o)}</div></li>`; };
  const lab = lote ? (labores || []).filter(x => x.loteId === lote.id).slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 2) : [];
  const nuevo = `nuevaOT145(${lote ? `'${lote.id}'` : ''})`;
  return `<article class="vv-card vv-ord"><header><h3>${lote ? 'Trabajo en el lote' : 'Órdenes de trabajo'}</h3><button type="button" class="vv-go" onclick="ir('planeacion')" aria-label="Ver todas las órdenes">${IC145.flecha}</button></header>
    ${O.length ? `<div class="vv-big"><b>${O.length}</b><span>${O.length === 1 ? 'orden abierta' : 'órdenes abiertas'}${O.filter(o => o.estado === 'En ejecución').length ? ' · ' + O.filter(o => o.estado === 'En ejecución').length + ' en ejecución' : ''}</span></div><ul class="vv-list">${O.slice(0, 3).map(fila).join('')}</ul>${O.length > 3 ? `<button type="button" class="vv-more" onclick="ir('planeacion')">${O.length - 3} más</button>` : ''}`
    : `<div class="vv-none"><b>Ninguna orden abierta</b><span>${lote ? 'Las labores programadas para este lote aparecen aquí con su avance.' : 'Las órdenes programadas, emitidas y en ejecución aparecen aquí con su avance.'}</span></div>`}
    ${lab.length ? `<ul class="vv-list vv-lab">${lab.map(x => `<li><div><b>${esc(x.tipo || 'Labor')}</b><small>${fechaCorta(x.fecha)}${x.responsable ? ' · ' + esc(x.responsable) : ''}</small></div><div class="vv-st"><span class="vv-pillst">Hecha</span></div></li>`).join('')}</ul>` : ''}
    <button type="button" class="vv-pill" onclick="${nuevo}">Nueva orden${lote ? ' para ' + esc(corto145(lote)) : ''}</button></article>`;
}
function cardCosecha145(K) {
  const lote = loteVivo145();
  if (!K) return `<article class="vv-card vv-cos"><header><h3>Cosecha</h3><button type="button" class="vv-go" onclick="ir('panel')" aria-label="Abrir cosecha">${IC145.flecha}</button></header><div class="vv-bars vacio" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="vv-none"><b>Sin cosecha registrada${lote ? ' en este lote' : ''}</b><span>Con cada pase verá aquí los kilos por día, por hectárea y quién recolectó más.</span></div><button type="button" class="vv-pill" onclick="try{openWizard()}catch(e){ir('panel')}">Registrar cosecha</button></article>`;
  const mx = Math.max(1, ...K.dias.map(d => d[1])); const W = 300, H = 74, bw = W / Math.max(10, K.dias.length);
  const bars = K.dias.map(([d, kg], i) => { const h = Math.max(2, kg / mx * (H - 16)); const u = i === K.dias.length - 1; return `<rect x="${(i * bw + 3).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(2, bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="3" class="${u ? 'u' : ''}"><title>${fechaCorta(d)} · ${nf145(kg)} kg</title></rect>${u ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${(H - h - 4).toFixed(1)}" text-anchor="middle">${nf145(kg)}</text>` : ''}`; }).join('');
  return `<article class="vv-card vv-cos"><header><h3>Cosecha ${K.an}</h3><button type="button" class="vv-go" onclick="ir('panel')" aria-label="Abrir cosecha">${IC145.flecha}</button></header>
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
  const tot = P.diseno || (P.vivas + P.faltantes); const pct = tot ? P.vivas / tot * 100 : 0; const sanas = Math.max(0, P.vivas - P.obs - P.tratadas);
  return `<article class="vv-card vv-pl"><header><h3>Plantas</h3><button type="button" class="vv-go" onclick="ir('campo')" aria-label="Abrir seguimiento de plantas">${IC145.flecha}</button></header>
    ${P.vivas ? `<div class="vv-big"><b>${nf145(P.vivas)}</b><span>vivas · ${nf145(pct, 1)} % del diseño</span></div>
    <div class="vv-stack" role="img" aria-label="Estado de las plantas"><i class="good" style="flex:${Math.max(1, sanas)}"></i>${P.obs ? `<i class="warn" style="flex:${P.obs}"></i>` : ''}${P.tratadas ? `<i class="info" style="flex:${P.tratadas}"></i>` : ''}${P.faltantes ? `<i class="danger" style="flex:${Math.max(P.faltantes, tot * 0.004)}"></i>` : ''}</div>
    <ul class="vv-legend2"><li><i class="good"></i>${nf145(sanas)} sanas</li>${P.faltantes ? `<li><i class="danger"></i>${nf145(P.faltantes)} faltantes</li>` : ''}${P.obs ? `<li><i class="warn"></i>${nf145(P.obs)} en observación</li>` : ''}${P.tratadas ? `<li><i class="info"></i>${nf145(P.tratadas)} tratadas</li>` : ''}${P.resiembra ? `<li><i class="s5"></i>${nf145(P.resiembra)} en resiembra</li>` : ''}</ul>
    ${P.faltantes ? `<button type="button" class="vv-pill" onclick="capa145('faltantes')">Ver faltantes en el mapa</button>` : `<p class="vv-note">Marque en Seguimiento las plantas faltantes o en observación y aparecen aquí y en el mapa.</p>`}` : `<div class="vv-none"><b>Sin diseño de siembra</b><span>Con la distancia entre surcos y plantas de cada lote, aquí verá las plantas vivas y las faltantes.</span></div>`}</article>`;
}
/* ---------- mapa ---------- */
function montarMapa145(f) {
  const box = document.getElementById('vv-map'), cv = document.getElementById('vv-cv'); if (!box || !cv) return;
  if (VV145.ro) try { VV145.ro.disconnect(); } catch (e) {}
  if (typeof ResizeObserver !== 'undefined') { VV145.ro = new ResizeObserver(() => dibujar145()); VV145.ro.observe(box); }
  const k3 = () => VV145.d3 ? 1.35 : 1;   // en 3D el plano se ve más corto: el arrastre se compensa
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} VV145.ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); VV145.movio = false; VV145.ini = { px: VV145.px, py: VV145.py, z: VV145.z, p: [...VV145.ptrs.values()].map(p => p.slice()), T: VV145.T }; box.classList.add('drag'); };
  cv.onpointermove = e => {
    if (!VV145.ptrs.has(e.pointerId) || !VV145.ini) { if (e.pointerType === 'mouse') { const T = VV145.T; if (!T) return; const w = T.aMundo(e.offsetX, e.offsetY); const hit = T.polys.find(([l, o]) => dentroPol(w[0], w[1], o.poly)); const id = hit ? hit[0].id : ''; cv.style.cursor = hit && !(VV145.modo === 'lote' && id === VV145.loteId) ? 'pointer' : ''; if (id !== VV145.hover) { VV145.hover = id; cancelAnimationFrame(VV145.raf); VV145.raf = requestAnimationFrame(dibujar145); } } return; }
    VV145.ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); const P = [...VV145.ptrs.values()], I = VV145.ini, k = (VV145.T || {}).k || 1;
    if (P.length === 1 && I.p.length === 1) { const dx = P[0][0] - I.p[0][0], dy = P[0][1] - I.p[0][1]; if (Math.hypot(dx, dy) > 5) VV145.movio = true; if (I.T) { const a = I.T.aMundo(I.p[0][0], I.p[0][1]), b = I.T.aMundo(P[0][0], P[0][1]); VV145.px = I.px - (b[0] - a[0]); VV145.py = I.py - (b[1] - a[1]); } }
    else if (P.length >= 2 && I.p.length >= 2) { const d0 = Math.hypot(I.p[0][0] - I.p[1][0], I.p[0][1] - I.p[1][1]), d1 = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); VV145.movio = true; VV145.z = Math.max(1, Math.min(14, I.z * d1 / (d0 || 1))); }
    limitar145(); cancelAnimationFrame(VV145.raf); VV145.raf = requestAnimationFrame(dibujar145); };
  const fin = e => { const tap = !VV145.movio && VV145.ptrs.size === 1; const pt = VV145.ptrs.get(e.pointerId); VV145.ptrs.delete(e.pointerId); if (!VV145.ptrs.size) { VV145.ini = null; box.classList.remove('drag'); } else VV145.ini = { px: VV145.px, py: VV145.py, z: VV145.z, p: [...VV145.ptrs.values()].map(p => p.slice()) }; if (tap && pt) tocar145(pt[0], pt[1]); };
  cv.onpointerup = fin; cv.onpointercancel = e => { VV145.ptrs.delete(e.pointerId); if (!VV145.ptrs.size) { VV145.ini = null; box.classList.remove('drag'); } };
  cv.onpointerleave = e => { if (e.pointerType === 'mouse' && VV145.hover) { VV145.hover = ''; dibujar145(); } };
  cv.onwheel = e => { e.preventDefault(); const T = VV145.T; if (!T) return; const w = T.aMundo(e.offsetX, e.offsetY); const z0 = VV145.z; VV145.z = Math.max(1, Math.min(14, VV145.z * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); const r = VV145.z / z0; VV145.px = w[0] - (w[0] - T.cx) / r - T.cx0; VV145.py = w[1] - (w[1] - T.cy) / r - T.cy0; limitar145(); dibujar145(); };
  cv.ondblclick = e => { const T = VV145.T; if (!T) return; const w = T.aMundo(e.offsetX, e.offsetY); VV145.z = Math.min(14, VV145.z * 1.8); VV145.px = w[0] - T.cx0; VV145.py = w[1] - T.cy0; limitar145(); dibujar145(); };
  void k3; dibujar145();
}
function limitar145() { const T = VV145.T; if (!T) return; const m = Math.max(T.c.x1 - T.c.x0, T.c.y1 - T.c.y0) / 2; VV145.px = Math.max(-m, Math.min(m, VV145.px)); VV145.py = Math.max(-m, Math.min(m, VV145.py)); if (VV145.z <= 1.001) { VV145.px *= 0.6; VV145.py *= 0.6; } }
function zoom145(r) { VV145.z = Math.max(1, Math.min(12, VV145.z * r)); limitar145(); dibujar145(); }
function encuadrar145() { VV145.z = 1; VV145.px = 0; VV145.py = 0; dibujar145(); }
function tocar145(x, y) { const T = VV145.T; if (!T) return; const w = T.aMundo(x, y); const hit = T.polys.find(([l, o]) => dentroPol(w[0], w[1], o.poly)); if (!hit) return; if (VV145.modo === 'lote' && hit[0].id === VV145.loteId) return; abrirLote145(hit[0].id); }
/* La foto de fondo: la propia de la finca si la tiene y carga; si no, o si no carga, la foto de El Tesoro que viene
   dentro de la app, puesta directamente en los metros del plano (no necesita que se haya guardado en la nube). */
function planTesoro145(f) { try { if (!f || typeof esTesoro136 !== 'function' || !esTesoro136(f)) return false; if (typeof planoAplicado137 === 'function' && planoAplicado137(f)) return true; return ((f.forma && f.forma.pts) || []).some(p => Math.abs(n0(p[0]) + 71.43) < 0.6 && Math.abs(n0(p[1]) - 17.56) < 0.6); } catch (e) { return false; } }
function fotoTesoroOk145(f) { return !!f && !f.noFoto144 && typeof FOTO144 === 'string' && FOTO144.length > 1000 && typeof CAJA144 !== 'undefined' && planTesoro145(f); }
function cargarFoto145(k, src, id) {
  const st = VV145.fotos; if (st[k]) return st[k]; const e = st[k] = { im: null, falla: false };
  const listo = () => { try { dibujar145(); } catch (x) {} try { hoy145(); } catch (x) {} };
  const poner = d => { const im = new Image(); im.onload = () => { e.im = im; listo(); }; im.onerror = () => { e.falla = true; listo(); }; im.src = d; };
  if (src) poner(src); else { leerImg32(id).then(d => { if (d) poner(d); else { e.falla = true; listo(); } }).catch(() => { e.falla = true; listo(); }); setTimeout(() => { if (!e.im && !e.falla) { e.falla = true; listo(); } }, 7000); }
  return e;
}
function foto145(f) {
  if (!f) return null; const tes = fotoTesoroOk145(f);
  const propia = f.sat && f.sat.id && !f.sat.ge144 ? f.sat : null;
  if (propia) { const e = cargarFoto145('p:' + propia.id, null, propia.id); if (e.im) { try { const c = esquinas105(f); return { im: e.im, a: c.a, b: c.b, fuente: propia.fuente || 'Foto aérea propia' }; } catch (x) {} } if (!e.falla || !tes) return null; }
  if (tes) { const e = cargarFoto145('ge144', FOTO144); return e.im ? { im: e.im, a: [CAJA144.x0, CAJA144.y1], b: [CAJA144.x1, CAJA144.y0], fuente: 'Google Earth · imagen Airbus 2026' } : null; }
  if (f.sat && f.sat.id) { const e = cargarFoto145('p:' + f.sat.id, null, f.sat.id); if (e.im) { try { const c = esquinas105(f); return { im: e.im, a: c.a, b: c.b, fuente: f.sat.fuente || 'Foto aérea' }; } catch (x) {} } }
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
function escena145(f, W, H, z, px, py, pad, foco) {
  const ls = lotes145(f); const polys = ls.map(l => [l, polyDe145(f, l)]).filter(x => x[1]);
  const fp = f.forma && Array.isArray(f.forma.pts) && f.forma.pts.length >= 3 ? f.forma.pts.map(p => [n0(p[0]), n0(p[1])]) : null;
  let pts = []; if (foco && foco.length >= 3) pts = foco.slice(); else { polys.forEach(([, o]) => pts.push(...o.poly)); if (fp) pts.push(...fp); } if (!pts.length) return null;
  let c = cajaPts(pts); if (foco) { const mx = (c.x1 - c.x0) * .12, my = (c.y1 - c.y0) * .12; c = { x0: c.x0 - mx, x1: c.x1 + mx, y0: c.y0 - my, y1: c.y1 + my }; }
  pad = pad || { t: 40, r: 40, b: 40, l: 40 };
  const k0 = Math.min((W - pad.l - pad.r) / Math.max(1, c.x1 - c.x0), (H - pad.t - pad.b) / Math.max(1, c.y1 - c.y0)); const k = k0 * z;
  const cx0 = (c.x0 + c.x1) / 2, cy0 = (c.y0 + c.y1) / 2, cx = cx0 + px, cy = cy0 + py; const ox = pad.l + (W - pad.l - pad.r) / 2, oy = pad.t + (H - pad.t - pad.b) / 2;
  return { ls, polys, fp, c, k, cx, cy, cx0, cy0, W, H, aP: (x, y) => [ox + (x - cx) * k, oy - (y - cy) * k], aMundo: (X, Y) => [cx + (X - ox) / k, cy - (Y - oy) / k] };
}
function trazar145(ctx, T, poly) { poly.forEach((p, i) => { const q = T.aP(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
const MARCA_COL145 = { 'Faltante': '#F3866F', 'Observación': '#F1C46A', 'Tratada': '#8DB8E6', 'Resiembra': '#B5E07A', 'Zoca': '#C9A06A' };
function pintar145(ctx, f, T, opts) {
  const { W, H } = T; opts = opts || {}; const F = foto145(f); const im = F && F.im; const lote = opts.mini ? null : loteVivo145();
  const bg = ctx.createRadialGradient(W * .5, H * .45, 10, W * .5, H * .5, Math.max(W, H) * .75); bg.addColorStop(0, '#1C2A21'); bg.addColorStop(1, '#09100C'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (im && (opts.mini || opts.d3)) { try { const r = Math.max(W / im.width, H / im.height) * 1.15; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (W - im.width * r) / 2, (H - im.height * r) / 2, im.width * r, im.height * r); ctx.fillStyle = opts.d3 ? 'rgba(6,10,8,.3)' : 'rgba(6,10,8,.5)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } catch (e) {} }
  if (im) { try { const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.filter = opts.mini ? 'brightness(1.12) saturate(1.08)' : (opts.d3 ? 'brightness(1.22) saturate(1.14) contrast(1.06)' : 'brightness(1.16) saturate(1.12) contrast(1.05)'); ctx.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore(); } catch (e) {} }
  else { ctx.save(); ctx.strokeStyle = 'rgba(214,170,92,.07)'; ctx.lineWidth = 1; const st = 10 * T.k; if (st > 6) { const o = T.aP(Math.floor(T.c.x0 / 10) * 10, Math.floor(T.c.y0 / 10) * 10); for (let x = o[0] % st; x < W; x += st) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = o[1] % st; y < H; y += st) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } } ctx.restore(); }
  // enfoque: en la finca se oscurece lo de afuera del lindero; en un lote, todo lo que no es el lote
  const focoPoly = lote ? (T.polys.find(([l]) => l.id === lote.id) || [])[1] : null;
  if (focoPoly) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); trazar145(ctx, T, focoPoly.poly); ctx.fillStyle = im ? 'rgba(5,9,7,.52)' : 'rgba(5,9,7,.3)'; ctx.fill('evenodd'); ctx.restore(); }
  else if (T.fp) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); trazar145(ctx, T, T.fp); ctx.fillStyle = im ? 'rgba(5,9,7,.38)' : 'rgba(5,9,7,.2)'; ctx.fill('evenodd'); ctx.restore();
    if (!im) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, T.fp); ctx.fillStyle = 'rgba(46,72,54,.55)'; ctx.fill(); ctx.restore(); } }
  // plantas del diseño: sin foto, en toda la finca; en el panel de un lote, cada planta sobre la foto con su estado
  const plantas = (l, conEstado) => { try { const g = geomLote(l); if (!g || !g.plantas) return; const o = (T.polys.find(([x]) => x.id === l.id) || [])[1]; const marcas = new Map(); if (conEstado) (marcasPlanta || []).filter(m => m.loteId === l.id).forEach(m => marcas.set(m.codigo, m.estado));
      ctx.save(); if (o) { ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.clip(); }
      const r = Math.max(.7, Math.min(3.4, .34 * T.k * Math.min(n0(l.diseno && l.diseno.distPlantas) || 1, 1.6)));
      if (conEstado && T.k > 4 && g.surcos) { ctx.strokeStyle = 'rgba(255,248,230,.16)'; ctx.lineWidth = 1; g.surcos.forEach(s => { if (!s.linea || s.linea.length < 2) return; ctx.beginPath(); s.linea.forEach((p, i) => { const q = T.aP(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }); }
      g.plantas.forEach(p => { const q = T.aP(p.x, p.y); if (q[0] < -4 || q[1] < -4 || q[0] > W + 4 || q[1] > H + 4) return; const est = marcas.get(p.cod);
        if (est) { ctx.beginPath(); ctx.arc(q[0], q[1], r + 1.6, 0, 7); ctx.fillStyle = est === 'Faltante' ? 'rgba(10,14,12,.55)' : MARCA_COL145[est] || '#fff'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = MARCA_COL145[est] || '#fff'; ctx.stroke(); }
        else { ctx.fillStyle = conEstado ? 'rgba(214,244,196,.82)' : 'rgba(150,201,140,.75)'; if (conEstado && r > 1.4) { ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); } else ctx.fillRect(q[0] - r / 2, q[1] - r / 2, r, r); } });
      ctx.restore(); } catch (e) {} };
  if (lote) plantas(lote, true); else if (!im) T.polys.forEach(([l]) => plantas(l, false));
  const capa = opts.mini ? 'foto' : VV145.capa;
  if (capa === 'salud' && VV145.tf && VV145.tf.S) T.polys.forEach(([l, o]) => { const r = VV145.tf.S.por[l.id]; if (!r) return; const c = rampaSalud(clamp01((100 - r.s) / 60), 'malo', MAPA_PAL145); ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly); ctx.fillStyle = rgbTxt(c, lote ? .3 : .42); ctx.fill(); ctx.restore(); });
  if (['Broca', 'Roya', 'faltantes', 'Sanidad general'].includes(capa)) T.polys.forEach(([l, o]) => { if (lote && l.id !== lote.id) return; const h = calor145(f, l, capa); if (!h) return; const a = T.aP(h.b.x0, h.b.y1), b = T.aP(h.b.x1, h.b.y0); ctx.save(); ctx.globalAlpha = lote ? .72 : .9; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(h.cv, a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.restore();
    if (capa !== 'faltantes' && h.u) h.pts.forEach(p => { const q = T.aP(p.x, p.y); const alto = p.v > h.u; ctx.beginPath(); ctx.arc(q[0], q[1], alto ? 3.8 : 2.6, 0, 7); ctx.fillStyle = alto ? '#FFF4EA' : 'rgba(255,255,255,.9)'; ctx.fill(); ctx.lineWidth = alto ? 2 : 1; ctx.strokeStyle = alto ? 'rgba(180,40,20,.9)' : 'rgba(10,20,14,.55)'; ctx.stroke(); }); });
  if (T.fp && !lote) { ctx.save(); ctx.beginPath(); trazar145(ctx, T, T.fp); ctx.setLineDash(opts.mini ? [] : [6, 5]); ctx.strokeStyle = 'rgba(243,239,226,.7)'; ctx.lineWidth = opts.mini ? 1.2 : 1.4; ctx.stroke(); ctx.restore(); }
  T.polys.forEach(([l, o]) => { const sel = !opts.mini && lote && l.id === lote.id; const hov = !opts.mini && l.id === VV145.hover && !sel; ctx.save(); ctx.beginPath(); trazar145(ctx, T, o.poly);
    if (sel) { ctx.shadowColor = 'rgba(235,203,134,.95)'; ctx.shadowBlur = 24; ctx.strokeStyle = '#EFCF8A'; ctx.lineWidth = 2.8; ctx.stroke(); ctx.shadowBlur = 8; ctx.stroke(); }
    else if (hov) { ctx.fillStyle = 'rgba(235,203,134,.14)'; ctx.fill(); ctx.shadowColor = 'rgba(235,203,134,.9)'; ctx.shadowBlur = 18; ctx.strokeStyle = '#EFCF8A'; ctx.lineWidth = 2.2; ctx.stroke(); }
    else { ctx.strokeStyle = lote ? 'rgba(243,239,226,.42)' : 'rgba(243,239,226,.82)'; ctx.lineWidth = opts.mini ? 1 : 1.4; ctx.stroke(); }
    ctx.restore(); });
  if (!opts.mini && !opts.d3) { const gt = ctx.createLinearGradient(0, 0, 0, 120); gt.addColorStop(0, 'rgba(4,8,6,.5)'); gt.addColorStop(1, 'rgba(4,8,6,0)'); ctx.fillStyle = gt; ctx.fillRect(0, 0, W, 120); const gb = ctx.createLinearGradient(0, H - 110, 0, H); gb.addColorStop(0, 'rgba(4,8,6,0)'); gb.addColorStop(1, 'rgba(4,8,6,.5)'); ctx.fillStyle = gb; ctx.fillRect(0, H - 110, W, 110); }
  return F;
}
function vista3d145(W, H) {   // suelo en perspectiva: fila cercana abajo, lejana arriba
  const r = 2.5, yTop = H * .15, K = (H - yTop) / (1 - 1 / r), yHor = H - K, Wb = W * 1.55, cx = W / 2;
  const d = v => r + (1 - r) * v, vDe = y => { const dd = K / (y - yHor); return (dd - r) / (1 - r); };
  return { r, yTop, K, yHor, Wb, cx, d, vDe, Ws: Wb, Hs: Wb * .92,
    aD: (sx, sy, Ws, Hs) => { const u = sx / Ws, v = sy / Hs; const dd = d(v); return [cx + (u - .5) * Wb / dd, yHor + K / dd]; },
    aS: (X, Y, Ws, Hs) => { if (Y <= yHor + 1) Y = yHor + 1; const dd = K / (Y - yHor); const v = (dd - r) / (1 - r); const u = .5 + (X - cx) * dd / Wb; return [u * Ws, v * Hs]; } };
}
function dibujar145() {
  const map = document.getElementById('vv-map'), box = document.getElementById('vv-plane') || map, cv = document.getElementById('vv-cv'); const f = finca145(); if (!map || !box || !cv || !f) return;
  const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const movil = W < 640, d3 = !!VV145.d3; map.classList.toggle('d3', d3); const lote = loteVivo145();
  const foco = lote ? ((polyDe145(f, lote) || {}).poly || null) : null; const ctx = cv.getContext('2d'); if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let T, F;
  if (d3) {
    const P = vista3d145(W, H), Ws = Math.round(P.Ws), Hs = Math.round(P.Hs); const dd = Math.min(2, dpr);
    const off = VV145.off || (VV145.off = document.createElement('canvas')); if (off.width !== Math.round(Ws * dd) || off.height !== Math.round(Hs * dd)) { off.width = Math.round(Ws * dd); off.height = Math.round(Hs * dd); }
    const oc = off.getContext('2d'); if (!oc) return; oc.setTransform(dd, 0, 0, dd, 0, 0);
    const pad = foco ? (movil ? { t: Hs * .2, r: Ws * .19, b: Hs * .1, l: Ws * .19 } : { t: Hs * .2, r: Ws * .22, b: Hs * .1, l: Ws * .22 }) : (movil ? { t: Hs * .2, r: Ws * .2, b: Hs * .08, l: Ws * .2 } : { t: Hs * .2, r: Ws * .21, b: Hs * .06, l: Ws * .21 });
    const T0 = escena145(f, Ws, Hs, VV145.z, VV145.px, VV145.py, pad, foco); if (!T0) { ctx.fillStyle = '#0B120E'; ctx.fillRect(0, 0, W, H); return; }
    F = pintar145(oc, f, T0, { d3: true });
    // cielo y horizonte con neblina
    const sky = ctx.createLinearGradient(0, 0, 0, P.yTop); sky.addColorStop(0, '#1F2B27'); sky.addColorStop(1, '#4E5D56'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (let y = Math.floor(P.yTop); y < H; y++) { const v0 = P.vDe(y), v1 = P.vDe(y + 1); if (v1 < 0 || v0 > 1) continue; const vm = (Math.max(0, v0) + Math.min(1, v1)) / 2; const wr = P.Wb / P.d(vm); const sy = Math.max(0, v0) * off.height, sh = Math.max(1, (Math.min(1, v1) - Math.max(0, v0)) * off.height); ctx.drawImage(off, 0, sy, off.width, sh, P.cx - wr / 2, y, wr, 1.6); }
    ctx.restore();
    // bruma de distancia: más densa hacia el horizonte
    const fog = ctx.createLinearGradient(0, P.yTop, 0, P.yTop + (H - P.yTop) * .5); fog.addColorStop(0, 'rgba(78,93,86,1)'); fog.addColorStop(.12, 'rgba(78,93,86,.55)'); fog.addColorStop(.4, 'rgba(60,76,69,.14)'); fog.addColorStop(1, 'rgba(40,54,47,0)'); ctx.fillStyle = fog; ctx.fillRect(0, P.yTop, W, (H - P.yTop) * .5);
    const gb = ctx.createLinearGradient(0, H - 110, 0, H); gb.addColorStop(0, 'rgba(4,8,6,0)'); gb.addColorStop(1, 'rgba(4,8,6,.5)'); ctx.fillStyle = gb; ctx.fillRect(0, H - 110, W, 110);
    const aD = (x, y) => { const s = T0.aP(x, y); return P.aD(s[0], s[1], Ws, Hs); };
    T = Object.assign({}, T0, { W, H, d3: true, aP: aD, aMundo: (X, Y) => { const s = P.aS(X, Y, Ws, Hs); return T0.aMundo(s[0], s[1]); }, k: T0.k * (P.Wb / P.d(.62)) / Ws });
  } else {
    const pad = movil ? { t: 104, r: 14, b: 70, l: 14 } : { t: 84, r: 140, b: 80, l: 30 };
    T = escena145(f, W, H, VV145.z, VV145.px, VV145.py, pad, foco); if (!T) { ctx.fillStyle = '#0B120E'; ctx.fillRect(0, 0, W, H); return; }
    F = pintar145(ctx, f, T);
  }
  VV145.T = T;
  const tags = document.getElementById('vv-tags'); const S = VV145.tf && VV145.tf.S;
  if (tags) tags.innerHTML = T.polys.map(([l, o]) => { const c = centroidePol(o.poly), q = T.aP(c[0], c[1]); if (q[0] < -40 || q[1] < -40 || q[0] > W + 40 || q[1] > H + 40) return ''; const r = S && S.por[l.id];
    if (lote && l.id === lote.id) return '';
    const rico = !lote && l.id === VV145.hover;
    const prev = r ? salud145(l.id, sumarDias(r.fecha, -1)) : null; const d = r && prev ? r.s - prev.s : null;
    return rico ? `<div class="vv-tag on" style="left:${q[0].toFixed(0)}px;top:${q[1].toFixed(0)}px"><b>${esc(l.nombre)}</b><span>${r ? `<i class="vv-dot ${tono145(r.s)}"></i>Sanidad ${nf145(r.s)}${d != null && Math.abs(d) >= 0.5 ? ` <em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : '−'}${nf145(Math.abs(d))}</em>` : ''}` : 'Sin muestreo'} · ${nf145(haLote145(f, l), 2)} ha</span><button type="button" onclick="abrirLote145('${l.id}')">Ver lote</button></div>`
      : `<button type="button" class="vv-tag${lote ? ' tenue' : ''}" style="left:${q[0].toFixed(0)}px;top:${q[1].toFixed(0)}px" onclick="abrirLote145('${l.id}')"><i class="vv-dot ${tono145(r && r.s)}"></i>${esc(corto145(l))}${lote ? '' : `<small>${nf145(haLote145(f, l), 2)} ha</small>`}</button>`; }).join('');
  const sc = document.getElementById('vv-scale'); if (sc) { if (d3) sc.innerHTML = ''; else { const objetivo = 90 / T.k; const n = [2, 5, 10, 20, 25, 50, 100, 200, 500].find(v => v >= objetivo * .7) || 500; sc.innerHTML = `<i style="width:${(n * T.k).toFixed(0)}px"></i><span>${n} m</span>`; } }
  const tx = document.getElementById('vv-capa-txt'); const cp = CAPAS145.find(c => c[0] === VV145.capa); if (tx) tx.textContent = lote ? (VV145.capa === 'foto' ? 'Cada punto es una planta del diseño' + (((marcasPlanta || []).some(m => m.loteId === lote.id)) ? '; en color, las marcadas' : '') : cp[2]) : (cp ? (VV145.capa === 'foto' ? 'Toque un lote para abrir su panel' : cp[2]) : '');
  const lg = document.getElementById('vv-legend'); if (lg) { const capa = VV145.capa; const grad = `linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, 'malo', MAPA_PAL145))).join(',')})`; const u = umbral145(capa);
    const mk = lote && capa === 'foto' ? Object.entries(MARCA_COL145).filter(([e]) => (marcasPlanta || []).some(m => m.loteId === lote.id && m.estado === e)) : [];
    lg.innerHTML = capa === 'foto' ? (mk.length ? `<span>Plantas marcadas</span>${mk.map(([e, c]) => `<small class="mk"><i style="background:${c}"></i>${esc(e)}</small>`).join('')}` : '') : capa === 'salud' ? `<span>Índice de sanidad</span><i style="background:${grad}"></i><small>100</small><small>40</small>` : capa === 'faltantes' ? `<span>Faltantes</span><i style="background:${grad}"></i><small>pocas</small><small>muchas</small>` : `<span>${capa} · interpolada</span><i style="background:${grad}"></i><small>0 %</small><small>${nf145(2 * u)} %</small>`; lg.hidden = !lg.innerHTML; }
  const cr = document.getElementById('vv-credit'); if (cr) cr.textContent = F ? F.fuente : 'Plano de la finca';
  map.classList.toggle('sin-foto', !F);
}
/* ---------- entrada en Hoy ---------- */
function hoy145() {
  const v = document.getElementById('view-hoy'); if (!v) return; const f = finca145(); let el = document.getElementById('vv-hoy');
  if (!f || !lotes145(f).length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('section'); el.id = 'vv-hoy'; el.className = 'vv-hoy'; }
  const banda = v.querySelector('#u117-hoy > .u117-band'); const h = v.querySelector('.today-hero');
  if (banda) { if (banda.nextElementSibling !== el) banda.after(el); } else if (h) { if (h.nextElementSibling !== el) h.after(el); } else if (el.parentNode !== v) v.prepend(el);
  const modo = VV145.modo; VV145.modo = 'finca'; let S, O, C, P; try { S = saludFinca145(f); O = ordenes145(f); C = clima145(f); P = plantas145(f); } finally { VV145.modo = modo; }
  const ls = lotes145(f), ha = ls.reduce((s, l) => s + haLote145(f, l), 0); const a = C && C.M && C.M.ahora && C.M.ahora.t != null ? C.M.ahora : null;
  const k = [];
  if (a) k.push(`<span><em>${nf145(a.t, 0)}°</em>${esc(COD_TIEMPO145(n0(a.cod)).toLowerCase())}</span>`);
  if (S) k.push(`<span><em class="${tono145(S.s)}">${nf145(S.s)}</em>sanidad</span>`);
  k.push(`<span><em>${ls.length}</em>${ls.length === 1 ? 'lote' : 'lotes'} · ${nf145(ha, 2)} ha</span>`);
  if (P && P.vivas) k.push(`<span><em>${nf145(P.vivas)}</em>plantas</span>`);
  if (O.length) k.push(`<span><em>${O.length}</em>${O.length === 1 ? 'orden abierta' : 'órdenes abiertas'}</span>`);
  el.innerHTML = `<button type="button" class="vv-hoy-in" onclick="ir('vivo')" aria-label="Abrir ${esc(f.nombre)} en vivo"><canvas id="vv-hoy-cv" aria-hidden="true"></canvas><span class="vv-hoy-tx"><small><i class="vv-pulse"></i>Finca en vivo</small><b>${esc(f.nombre)}</b>
    <span class="vv-hoy-k">${k.slice(0, 3).join('')}</span></span><span class="vv-hoy-go">Abrir<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>`;
  const cv = el.querySelector('canvas'); const W = cv.clientWidth || 320, H = cv.clientHeight || 150; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const T = escena145(f, W, H, 1, 0, 0, W > 640 ? { t: 14, r: 120, b: 14, l: Math.round(W * .45) } : { t: 12, r: 12, b: 12, l: Math.round(W * .3) }); const ctx = cv.getContext && cv.getContext('2d'); if (!T || !ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pintar145(ctx, f, T, { mini: true });
}
/* ---------- enganches ---------- */
(function () {
  try { CORTO27.vivo = 'Finca en vivo'; const a = AREAS27.find(x => x.k === 'cultivo'); if (a && !a.v.includes('vivo')) a.v.unshift('vivo'); } catch (e) {}
  try { const g = localStorage.getItem('so-vv3d'); if (g === '0') VV145.d3 = false; } catch (e) {}
  // La foto de El Tesoro viene dentro de la app: si la copia guardada en la nube no se puede leer, se usa la de adentro.
  try { const _leer = leerImg32; leerImg32 = async function (id) { let d = null; try { d = await _leer.apply(this, arguments); } catch (e) { d = null; } if (!d && String(id || '').startsWith('sat-ge144-') && typeof FOTO144 === 'string') { try { IMG32.set(id, FOTO144); } catch (e) {} return FOTO144; } return d; }; } catch (e) {}
  // Poner la foto de El Tesoro aunque la nube no acepte guardarla, y dejar en el diagnóstico por qué no se puso.
  try { const _poner = ponerFoto144; ponerFoto144 = async function (forzar) {
      const f = typeof fincaTesoro136 === 'function' ? fincaTesoro136() : null;
      const motivo = !f ? 'no encontré El Tesoro' : f.noFoto144 ? 'usted la quitó' : !planTesoro145(f) ? 'la finca no usa el plano' : (f.sat && f.sat.ge144 === 1 && !forzar) ? '' : (f.sat && f.sat.cuadrada138 && !f.sat.ge144 && !forzar) ? 'ya tiene su propia foto cuadrada' : null;
      if (motivo != null) { if (motivo) try { dlog('· Foto de El Tesoro: ' + motivo); } catch (e) {} return false; }
      const _g = guardarImg32; guardarImg32 = async function (id, d) { try { return await _g.apply(this, arguments); } catch (e) { try { IMG32.set(id, d); dlog('· La foto no quedó en la nube (' + ((e && e.message) || e) + '); se usa la que viene en la app'); } catch (x) {} } };
      try { const r = await _poner.apply(this, arguments); try { dlog(r ? '✓ Foto de El Tesoro puesta de fondo' : '· Foto de El Tesoro: no se puso'); } catch (e) {} return r; } finally { guardarImg32 = _g; } }; } catch (e) {}
  const reintento = () => setTimeout(async () => { try { const f = fincaTesoro136(); if (f && !f.noFoto144 && !(f.sat && f.sat.ge144) && await ponerFoto144()) { try { renderTodo(); } catch (e) {} } } catch (e) {} }, 4500);
  const _sv = showView; showView = function (name) { const r = _sv.apply(this, arguments); try { if (vistaActual === 'vivo') renderVivo145(); else if (vistaActual === 'hoy') hoy145(); } catch (e) { try { dlog('✗ vivo: ' + e.message, 'err'); } catch (x) {} } return r; };
  const _rt = renderTodo; renderTodo = function () { const r = _rt.apply(this, arguments); try { VV145.heat.clear(); VV145.fotos = Object.fromEntries(Object.entries(VV145.fotos).filter(([k, e]) => e.im)); if (vistaActual === 'vivo') renderVivo145(); else if (vistaActual === 'hoy') hoy145(); } catch (e) {} return r; };
  const _rh = renderHoy; renderHoy = function () { const r = _rh.apply(this, arguments); try { hoy145(); } catch (e) {} return r; };
  const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); setTimeout(() => { try { if (vistaActual === 'hoy') hoy145(); if (vistaActual === 'vivo') renderVivo145(); } catch (e) {} }, 400); reintento(); return r; };
  window.addEventListener('resize', () => { clearTimeout(window.__vv145r); window.__vv145r = setTimeout(() => { try { if (vistaActual === 'hoy') hoy145(); } catch (e) {} }, 200); });
})();