/* ================= v95 · Arquitectura de áreas y herramientas de pantalla =================
   Áreas agrupadas en cuatro secciones (Día a día, Cultivo y café, Negocio, Empresa), un área nueva de
   Beneficio y calidad (cereza → pergamino → catación → trilla), Administración con Ajustes, EUDR y
   sostenibilidad en Finca y legal, el Registro de labores sin pestañas duplicadas, y herramientas de
   pantalla: apariencia (modo sol, acento, densidad, tamaño), páginas fijadas y modo presentación. */

/* ---------- 1. Áreas y secciones del menú ---------- */
const SEC95 = { dia: 'Día a día', cafe: 'Cultivo y café', neg: 'Negocio', emp: 'Empresa' };
(function () { if (typeof AREAS27 === 'undefined') return; const get = k => AREAS27.find(a => a.k === k) || {};
  const N = [
    { k: 'inicio', t: 'Inicio', ic: 'i-hoy', d: 'Lo de hoy, indicadores y análisis', v: ['hoy', 'tablero', 'analisis'], s: 'dia' },
    { k: 'cosecha', s: 'dia' }, { k: 'personal', s: 'dia' },
    { k: 'labores', d: 'Plan semanal, órdenes de trabajo y registro de labores', v: ['planeacion', 'operacion'], s: 'dia' },
    { k: 'cultivo', s: 'cafe' },
    { k: 'poscosecha', t: 'Beneficio y calidad', ic: 'i-oper', d: 'Beneficio, secado, lotes comerciales, catación y trilla', v: ['poscosecha'], s: 'cafe' },
    { k: 'bodega', s: 'cafe' },
    { k: 'comercial', s: 'neg' }, { k: 'finanzas', s: 'neg' }, { k: 'reportes', t: 'Reportes', ic: 'i-reporte', d: 'Informes y descargables en PDF y Excel', v: ['reportes'], s: 'neg' },
    { k: 'finca', t: 'Finca y legal', d: 'Finca, lotes, predio, cumplimiento y EUDR', v: ['gestion', 'legal', 'sostenibilidad'], s: 'emp' },
    { k: 'admin', t: 'Administración', ic: 'i-tema', d: 'Centro de mando, puesta al día de datos y ajustes', v: ['mando', 'pendientes', 'ajustes'], s: 'emp' }];
  const nuevo = N.map(n => Object.assign({}, get(n.k), n)); AREAS27.splice(0, AREAS27.length, ...nuevo);
  Object.assign(CORTO27, { operacion: 'Registro de labores', planeacion: 'Plan y órdenes', poscosecha: 'Beneficio y calidad', sostenibilidad: 'EUDR', ajustes: 'Ajustes', pendientes: 'Puesta al día', mando: 'Centro de mando', analisis: 'Análisis' });
  Object.assign(ICONO27, { poscosecha: 'i-oper', sostenibilidad: 'i-mapa', ajustes: 'i-tema', pendientes: 'i-orden', operacion: 'i-labor', planeacion: 'i-plan' });
})();
(function () { const _a = armarMenu27; armarMenu27 = function () { const side = document.querySelector('.sidebar'); const nuevo = side && !side.dataset.v27; _a.apply(this, arguments); if (!nuevo) return;
  try { const nav = side.querySelector('.nav27'); if (!nav) return; let ult = '';
    AREAS27.forEach(a => { const g = nav.querySelector(`.area27[data-area="${a.k}"]`); if (!g || !a.s || a.s === ult) return; ult = a.s; g.insertAdjacentHTML('beforebegin', `<div class="sec95">${SEC95[a.s]}</div>`); });
    pintarFijados95(); } catch (e) { dlog('✗ secciones 95: ' + e.message, 'err'); } }; })();

/* ---------- 2. Páginas fijadas (por persona, en este navegador) ---------- */
function leerLS95(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function escribirLS95(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function fijados95() { return leerLS95('so-fij95', []).filter(v => VISTAS[v]); }
function fijar95(v) { v = v || vistaActual; const F = fijados95(); const i = F.indexOf(v); if (i >= 0) F.splice(i, 1); else { F.push(v); if (F.length > 6) F.shift(); } escribirLS95('so-fij95', F); pintarFijados95(); pinBtn95(); toast(i >= 0 ? 'Página quitada de Fijados' : 'Página fijada arriba del menú', 'ok'); }
function pintarFijados95() { const nav = document.querySelector('.sidebar .nav27'); if (!nav) return; let b = document.getElementById('fij95'); const F = fijados95();
  if (!F.length) { if (b) b.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'fij95'; b.className = 'fij95'; nav.insertAdjacentElement('beforebegin', b); }
  b.innerHTML = `<div class="sec95">Fijados</div>` + F.map(v => `<button type="button" class="fij95-b${v === vistaActual ? ' on' : ''}" onclick="ir('${v}')">${ico27(ICONO27[v] || 'i-ir')}<span>${esc(CORTO27[v] || VISTAS[v].t)}</span></button>`).join(''); }
function pinBtn95() { const eb = document.getElementById('eyebrow27'); if (!eb) return; let b = document.getElementById('pin95'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'pin95'; b.className = 'pin95'; b.onclick = ev => { ev.stopPropagation(); fijar95(); }; } if (b.parentNode !== eb) eb.appendChild(b);
  const on = fijados95().includes(vistaActual); b.classList.toggle('on', on); b.title = on ? 'Quitar de Fijados' : 'Fijar esta página arriba del menú'; b.setAttribute('aria-label', b.title);
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.5l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/></svg>`; }

/* ---------- 3. Apariencia: modo sol, acento, densidad y tamaño del texto ---------- */
const ACENTOS95 = [['pergamino', 'Pergamino', '#C9D7A8'], ['cereza', 'Cereza', '#F29C8A'], ['miel', 'Miel', '#E9C27C'], ['hoja', 'Hoja', '#7FD6AE'], ['cielo', 'Cielo', '#9CC3EA']];
function ap95() { return Object.assign({ sol: false, acento: 'pergamino', densidad: 'comoda', texto: 'normal' }, leerLS95('so-ap95', {})); }
function aplicarAp95() { const A = ap95(), r = document.documentElement; r.dataset.sol95 = A.sol ? '1' : ''; r.dataset.acc95 = A.acento === 'pergamino' ? '' : A.acento; r.dataset.den95 = A.densidad === 'compacta' ? 'compacta' : ''; r.dataset.txt95 = A.texto === 'grande' ? 'grande' : '';
  try { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = A.sol ? '#F4F2EA' : '#0B0E0D'; } catch (e) {} }
function cambiarAp95(k, v) { const A = ap95(); A[k] = v; escribirLS95('so-ap95', A); aplicarAp95(); if (vistaActual === 'ajustes') renderAjustes95(); else { const m = document.getElementById('apm95'); if (m) m.innerHTML = htmlAp95(true); } }
function segAp95(k, ops, cur) { return `<div class="capas seg ap95-seg">${ops.map(([v, t]) => `<button type="button" class="${cur === v ? 'on' : ''}" onclick="cambiarAp95('${k}', ${typeof v === 'boolean' ? v : `'${v}'`})">${t}</button>`).join('')}</div>`; }
function htmlAp95(corto) { const A = ap95();
  return `<div class="ap95">
    <div class="ap95-f"><div><b>Pantalla</b><small>Modo sol: fondo claro y alto contraste para trabajar a pleno sol en el campo.</small></div>${segAp95('sol', [[false, 'Noche'], [true, 'Sol']], A.sol)}</div>
    <div class="ap95-f"><div><b>Color de acento</b><small>Botones, selección y la primera serie de los gráficos.</small></div><div class="ap95-acc">${ACENTOS95.map(([k, t, c]) => `<button type="button" class="${A.acento === k ? 'on' : ''}" onclick="cambiarAp95('acento','${k}')" title="${t}" aria-label="Acento ${t}" style="--c:${c}"><i></i>${corto ? '' : `<span>${t}</span>`}</button>`).join('')}</div></div>
    <div class="ap95-f"><div><b>Densidad</b><small>Compacta muestra más filas y tarjetas a la vez.</small></div>${segAp95('densidad', [['comoda', 'Cómoda'], ['compacta', 'Compacta']], A.densidad)}</div>
    <div class="ap95-f"><div><b>Tamaño del texto</b><small>Grande aumenta todo el contenido un 12 %.</small></div>${segAp95('texto', [['normal', 'Normal'], ['grande', 'Grande']], A.texto)}</div>
    ${corto ? `<div class="ap95-x"><button class="btn primary small" type="button" onclick="closeModal();presentar95()">Modo presentación</button><button class="btn ghost small" type="button" onclick="closeModal();ir('ajustes')">Todos los ajustes</button></div>` : ''}</div>`; }
function abrirAp95() { openModal(`<h3>Apariencia y pantalla</h3><p class="hint">Se guarda en este dispositivo: cada persona puede tener la suya.</p><div id="apm95">${htmlAp95(true)}</div><div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`); }
cambiarTema = function () { abrirAp95(); };
aplicarAp95();
document.addEventListener('DOMContentLoaded', () => { try { aplicarAp95(); const b = document.getElementById('tema-btn'); if (b) { b.setAttribute('aria-label', 'Apariencia y pantalla'); b.title = 'Apariencia y pantalla'; } } catch (e) {} });

/* ---------- 4. Modo presentación: pantalla limpia para reuniones o la oficina, con rotación ---------- */
const PRES95 = ['hoy', 'tablero', 'panel', 'poscosecha', 'finanzas', 'comercial'];
let pres95 = null;
function presentar95() { if (pres95) return salirPres95(); const L = PRES95.filter(v => VISTAS[v]); const i0 = Math.max(0, L.indexOf(vistaActual)); pres95 = { L, i: i0, auto: false, t: 0 };
  document.body.classList.add('pres95'); try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  let b = document.getElementById('presb95'); if (!b) { b = document.createElement('div'); b.id = 'presb95'; b.className = 'presb95'; document.body.appendChild(b); }
  ir(L[i0]); barraPres95(); document.addEventListener('keydown', teclaPres95); }
function barraPres95() { const b = document.getElementById('presb95'); if (!b || !pres95) return; const P = pres95;
  b.innerHTML = `<button type="button" onclick="pasoPres95(-1)" aria-label="Anterior">‹</button><div class="presb95-d">${P.L.map((v, i) => `<button type="button" class="${i === P.i ? 'on' : ''}" onclick="pasoPres95(${i - P.i})" title="${esc(VISTAS[v].t)}"><span>${esc(CORTO27[v] || VISTAS[v].t)}</span></button>`).join('')}</div><button type="button" onclick="pasoPres95(1)" aria-label="Siguiente">›</button>
    <button type="button" class="presb95-a${P.auto ? ' on' : ''}" onclick="autoPres95()" title="Rotar sola cada 30 segundos">${P.auto ? 'Rotando' : 'Rotar'}</button><button type="button" class="presb95-x" onclick="salirPres95()">Salir <kbd>Esc</kbd></button>`; }
function pasoPres95(d) { if (!pres95) return; const P = pres95; P.i = (P.i + d + P.L.length) % P.L.length; ir(P.L[P.i]); barraPres95(); if (P.auto) { clearInterval(P.t); P.t = setInterval(() => pasoPres95(1), 30000); } }
function autoPres95() { if (!pres95) return; const P = pres95; P.auto = !P.auto; clearInterval(P.t); if (P.auto) P.t = setInterval(() => pasoPres95(1), 30000); barraPres95(); }
function teclaPres95(e) { if (!pres95 || document.querySelector('.modal-overlay.open')) return; if (e.key === 'Escape') salirPres95(); else if (e.key === 'ArrowRight') pasoPres95(1); else if (e.key === 'ArrowLeft') pasoPres95(-1); }
function salirPres95() { if (!pres95) return; clearInterval(pres95.t); pres95 = null; document.body.classList.remove('pres95'); const b = document.getElementById('presb95'); if (b) b.remove(); document.removeEventListener('keydown', teclaPres95); try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {} }

/* ---------- 5. Pestañas que no caben: las que sobran pasan a «Más», según el ancho real ---------- */
function tabs95(root) { if (window.innerWidth < 900) return; /* en pantallas táctiles se deslizan (v5x) */ (root || document).querySelectorAll('.subnav, .cs-tabs, [role=tablist]').forEach(bar => {
  if (bar.dataset.p27 || bar.dataset.t95 || bar.id === 'subnav27' || bar.closest('.modal-box, .presb95') || bar.classList.contains('seg') || bar.classList.contains('capas')) return; if (!bar.offsetParent) return;
  if (bar.scrollWidth <= bar.clientWidth + 2) return; const bs = [...bar.children].filter(b => b.tagName === 'BUTTON' && /\S/.test(b.textContent)); if (bs.length < 4) return;
  bar.dataset.t95 = '1'; const gap = parseFloat(getComputedStyle(bar).columnGap) || 0; const W = bar.clientWidth - 92; const on = bs.find(b => b.classList.contains('on') || b.classList.contains('active') || b.getAttribute('aria-selected') === 'true');
  let acc = 0; const vis = []; for (const b of bs) { const w = b.offsetWidth + gap; if (acc + w > W) break; vis.push(b); acc += w; }
  if (on && !vis.includes(on)) { while (vis.length && acc + on.offsetWidth + gap > W) acc -= vis.pop().offsetWidth + gap; vis.push(on); }
  const ocultos = bs.filter(b => !vis.includes(b)); if (!ocultos.length) return; ocultos.forEach(b => b.classList.add('p27-oculto', 't95-o'));
  const m = document.createElement('button'); m.type = 'button'; m.className = 'p27-mas t95-m' + (ocultos.includes(on) ? ' on' : ''); m.innerHTML = `Más <b>${ocultos.length}</b> ${CHEV27}`;
  m.onclick = ev => { ev.stopPropagation(); menu27(m, ocultos.map(b => ({ t: b.textContent.trim(), fn: () => b.click() }))); }; bar.appendChild(m); }); }
function reTabs95() { document.querySelectorAll('[data-t95]').forEach(bar => { delete bar.dataset.t95; bar.querySelectorAll('.t95-m').forEach(m => m.remove()); bar.querySelectorAll('.t95-o').forEach(b => b.classList.remove('p27-oculto', 't95-o')); }); tabs95(document.getElementById('content')); }
(function () { const _p = pase27; pase27 = function (root) { if (!root) return; _p(root); try { tabs95(root); } catch (e) {} }; let t = 0; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { try { reTabs95(); } catch (e) {} }, 180); }); })();

/* ---------- 6. Registro de labores: sin las pestañas que ya tienen su propio lugar ---------- */
const _showOp95 = showOp;
showOp = function (name) { if (name === 'beneficio' || name === 'inventario') { pc95.tab = 'beneficio'; ir('poscosecha'); return; } if (name === 'activos') { try { bg80.tab = 'activos'; } catch (e) {} ir('inventario'); return; } return _showOp95.apply(this, arguments); };
function prepararLabores95() { const v = document.getElementById('view-operacion'); if (!v) return; if (!v.dataset.v95) { v.dataset.v95 = '1'; const sn = v.querySelector(':scope > .subnav'); if (sn) { sn.hidden = true; sn.style.display = 'none'; }
    const lb = document.getElementById('opview-labores'); if (lb) lb.insertAdjacentHTML('afterbegin', `<div class="mv95"><div><b>Esta página es para anotar una labor ya hecha sin orden de trabajo.</b><span>Las labores planeadas se programan como órdenes; el beneficio y el pergamino ahora viven en Beneficio y calidad, y los activos en Bodega y activos.</span></div><div class="mp-btns"><button class="btn ghost small" type="button" onclick="ir('planeacion')">Órdenes de trabajo</button><button class="btn ghost small" type="button" onclick="pc95.tab='beneficio';ir('poscosecha')">Beneficio y calidad</button><button class="btn ghost small" type="button" onclick="bg80.tab='activos';ir('inventario')">Activos</button></div></div>`); }
  if (!(document.getElementById('opview-labores') || {}).classList.contains('active')) _showOp95('labores'); }

/* ---------- 7. Beneficio y calidad: de la cereza al café verde ---------- */
const pc95 = { tab: 'beneficio' };
const PC95_TABS = [['beneficio', 'Beneficio, secado y lotes'], ['calidad', 'Calidad y catación'], ['trilla', 'Trilla y rendimiento']];
function flujoPc95() { const an = csSt.anio || hoyLocal().slice(0, 4); const R = registros.filter(r => String(r.fecha).slice(0, 4) === an); const B = beneficios.filter(b => String(b.fecha).slice(0, 4) === an);
  const kgC = R.reduce((s, r) => s + n0(r.kg), 0); let kgB = 0, kgS = 0; B.forEach(b => { try { const x = infoBache(b); kgB += n0(x.kgC); kgS += n0(x.kgS); } catch (e) {} });
  const C = (TZ.cataciones || []).filter(c => String(c.fecha).slice(0, 4) === an); let sca = null; try { if (C.length) sca = C.reduce((s, c) => s + puntajeSCA(c), 0) / C.length; } catch (e) {}
  const T = (TZ.trillas || []).filter(t => String(t.fecha).slice(0, 4) === an); const kgT = T.reduce((s, t) => s + n0(t.kgCPS), 0), kgV = T.reduce((s, t) => s + n0(t.kgExcelso), 0);
  return [['Cereza recolectada', num(Math.round(kgC)) + ' kg', R.length + ' pesadas', 'panel'], ['Beneficiada', num(Math.round(kgB)) + ' kg', B.length + ' baches', 'beneficio'], ['Pergamino seco', num(Math.round(kgS)) + ' kg', kgB && kgS ? 'factor ' + num(redondear(kgB / kgS, 2)) : '—', 'beneficio'],
    ['Catación', sca == null ? '—' : num(redondear(sca, 1)) + ' pts', C.length + ' muestras SCA', 'calidad'], ['Trillado', num(Math.round(kgT)) + ' kg', T.length + ' trillas', 'trilla'], ['Café verde', num(Math.round(kgV)) + ' kg', kgT && kgV ? 'factor ' + num(redondear(kgT / kgV * 70, 1)) : '—', 'trilla']]; }
function renderPoscosecha95() { const root = document.getElementById('pc95-root'); if (!root) return; if (!csSt.anio) csSt.anio = hoyLocal().slice(0, 4);
  const anios = [...new Set([hoyLocal().slice(0, 4)].concat(beneficios.map(b => String(b.fecha).slice(0, 4)), registros.map(r => String(r.fecha).slice(0, 4))))].filter(a => /^\d{4}$/.test(a)).sort().reverse();
  const F = flujoPc95();
  root.innerHTML = `<div class="pc95-flujo" role="list">${F.map(([t, v, s, k], i) => `<button type="button" role="listitem" class="pc95-e${k === pc95.tab ? ' on' : ''}" onclick="${k === 'panel' ? "ir('panel')" : `pc95.tab='${k}';renderPoscosecha95()`}"><span>${t}</span><b>${v}</b><small>${s}</small>${i < F.length - 1 ? '<i aria-hidden="true"></i>' : ''}</button>`).join('')}</div>
    <div class="cs-tabs pc95-tabs" role="tablist">${PC95_TABS.map(([k, t]) => `<button type="button" role="tab" class="${pc95.tab === k ? 'on' : ''}" aria-selected="${pc95.tab === k}" onclick="pc95.tab='${k}';renderPoscosecha95()">${t}</button>`).join('')}</div>
    <div class="cs-bar"><div class="chip-row" style="margin:0"><select onchange="csSt.anio=this.value;renderPoscosecha95()" aria-label="Año">${anios.map(a => `<option ${a === csSt.anio ? 'selected' : ''}>${a}</option>`).join('')}</select><span class="hint" style="margin:0">${pc95.tab === 'beneficio' ? 'Cada bache conoce sus pesadas exactas; el lote comercial agrupa baches para vender.' : 'Muestras y trillas de la cadena de valor; también se ven en De la finca a la taza.'}</span></div><div class="mp-actions"><span id="tz-acc95"></span></div></div><div id="pc95-c"></div>`;
  const host = document.getElementById('pc95-c'), acc = document.getElementById('tz-acc95');
  try { if (pc95.tab === 'beneficio') renderBeneficio22(host); else if (pc95.tab === 'calidad') tzCalidad(host, acc); else tzTrilla(host, acc); } catch (e) { host.innerHTML = `<div class="empty">No se pudo mostrar: ${esc(e.message)}</div>`; dlog('✗ poscosecha 95: ' + e.message, 'err'); } }
if (typeof envolver90 === 'function') renderPoscosecha95 = envolver90(renderPoscosecha95);
(function () { const _rt = renderTaza; renderTaza = function () { const r = _rt.apply(this, arguments); try { if (vistaActual === 'poscosecha') renderPoscosecha95(); } catch (e) {} return r; };
  const _r = render; render = function () { const r = _r.apply(this, arguments); try { if (vistaActual === 'poscosecha') renderPoscosecha95(); } catch (e) {} return r; }; })();

/* ---------- 8. EUDR y sostenibilidad: debida diligencia por lote ---------- */
const EUDR95 = { grandes: '2026-12-30', pequenos: '2027-06-30', corte: '2020-12-31' };
function cfgEU95() { if (!climaConfig.eudr95) climaConfig.eudr95 = { l: {} }; if (!climaConfig.eudr95.l) climaConfig.eudr95.l = {}; return climaConfig.eudr95; }
function geoLote95(l) { const f = fincas.find(x => x.id === l.fincaId) || {}; const ref = f.geoRef && f.geoRef.lat != null ? f.geoRef : null; const ha = n0(l.hectareas);
  const pts = l.forma && Array.isArray(l.forma.pts) && l.forma.pts.length >= 3 ? l.forma.pts : null;
  if (ref && pts) { const ring = pts.map(p => { const [la, lo] = desproyectar(p[0], p[1], ref); return [redondear(lo, 6), redondear(la, 6)]; }); ring.push(ring[0].slice()); const c = ring.slice(0, -1).reduce((s, p) => [s[0] + p[0] / (ring.length - 1), s[1] + p[1] / (ring.length - 1)], [0, 0]);
    return { tipo: 'Polígono', ok: true, ring, c: [redondear(c[0], 6), redondear(c[1], 6)], ha: ha || areaPoligono(pts) / 10000, n: pts.length }; }
  if (ref) return { tipo: 'Punto', ok: ha < 4, c: [redondear(ref.lon, 6), redondear(ref.lat, 6)], ha, falta: ha >= 4 ? 'Con 4 ha o más el EUDR exige el polígono del lote' : '' };
  return { tipo: 'Falta', ok: false, ha, falta: 'La finca no tiene coordenadas: ubíquela en Finca y lotes' }; }
function estadoLote95(l) { const G = geoLote95(l); const V = cfgEU95().l[l.id] || {}; const an = hoyLocal().slice(0, 4);
  const antes = l.fechaSiembra && l.fechaSiembra <= EUDR95.corte; const defo = V.estado === 'libre' ? 'ok' : V.estado === 'revisar' ? 'mal' : 'pend';
  const preds = (typeof LEG !== 'undefined' ? LEG.predios : []).filter(p => p.estado !== 'Histórico' && (!p.fincaId || p.fincaId === l.fincaId)); const legal = preds.length > 0;
  const kg = registros.filter(r => r.loteId === l.id && String(r.fecha).slice(0, 4) === an).reduce((s, r) => s + n0(r.kg), 0);
  const ptos = [G.ok, defo === 'ok', legal, true].filter(Boolean).length; return { G, V, antes, defo, legal, preds, kg, pct: Math.round(ptos / 4 * 100) }; }
function lotesEU95() { const F = foco82 ? [foco82] : null; return lotes.filter(l => (typeof activo !== 'function' || activo(l)) && (!F || F.includes(l.fincaId))); }
function renderEUDR95() { const root = document.getElementById('eu95-root'); if (!root) return; const hoy = hoyLocal(); const dias = f => Math.round((new Date(f + 'T00:00:00') - new Date(hoy + 'T00:00:00')) / 864e5);
  const L = lotesEU95(); const E = L.map(l => ({ l, e: estadoLote95(l) })); const listos = E.filter(x => x.e.pct === 100).length; const geo = E.filter(x => x.e.G.ok).length; const defo = E.filter(x => x.e.defo === 'ok').length; const ha = E.reduce((s, x) => s + n0(x.e.G.ha), 0);
  const dG = dias(EUDR95.grandes), dP = dias(EUDR95.pequenos); const idx = (() => { try { return indiceLegal(); } catch (e) { return null; } })();
  const fila = ({ l, e }) => { const f = fincas.find(x => x.id === l.fincaId) || {}; const sello = (ok, t, s) => `<span class="eu95-s ${ok === true ? 'ok' : ok === 'mal' ? 'mal' : 'pend'}" title="${esc(s || '')}">${t}</span>`;
    return `<tr><td><b>${esc(l.nombre)}</b><br><small>${esc(f.nombre || '')}${l.codigo ? ' · ' + esc(l.codigo) : ''}</small></td><td class="num">${num(redondear(e.G.ha, 2))}</td>
      <td>${sello(e.G.ok, e.G.tipo, e.G.falta)}${e.G.c ? `<br><small class="mono">${e.G.c[1].toFixed(6)}, ${e.G.c[0].toFixed(6)}</small>` : ''}</td>
      <td>${l.fechaSiembra ? fechaCorta(l.fechaSiembra) : '—'}<br><small>${e.antes ? 'antes del corte de 2020' : l.fechaSiembra ? 'después del corte: pide evidencia' : 'sin fecha de siembra'}</small></td>
      <td>${sello(e.defo === 'ok' ? true : e.defo === 'mal' ? 'mal' : 'pend', e.defo === 'ok' ? 'Libre de deforestación' : e.defo === 'mal' ? 'Requiere revisión' : 'Sin verificar')}${e.V.fuente ? `<br><small>${esc(e.V.fuente)}${e.V.fecha ? ' · ' + fechaCorta(e.V.fecha) : ''}</small>` : ''}</td>
      <td>${sello(e.legal, e.legal ? 'Predio registrado' : 'Sin predio', e.legal ? '' : 'Registre el predio en Predio y cumplimiento')}</td><td class="num">${num(Math.round(e.kg))}<br><small>kg cereza ${hoy.slice(0, 4)}</small></td>
      <td><div class="eu95-p"><i style="width:${e.pct}%"></i></div><small>${e.pct} %</small></td><td class="actions"><button class="btn ghost small" type="button" onclick="verificarEU95('${l.id}')">Verificar</button></td></tr>`; };
  root.innerHTML = `<div class="card eu95-h"><div><span class="f84-ey">Reglamento (UE) 2023/1115 · EUDR</span><h3>Café libre de deforestación, lote por lote</h3>
      <p>Quien exporta su café a Europa debe demostrar dónde se cultivó (coordenadas o polígono de cada lote), que ese terreno no era bosque al 31 de diciembre de 2020 y que la finca cumple la ley colombiana. Aquí se arma ese paquete para entregarlo al comprador o exportador.</p>
      <div class="mp-btns"><button class="btn primary small" type="button" onclick="geojsonEU95()">Descargar GeoJSON</button><button class="btn ghost small" type="button" onclick="pdfEUDR95()">Paquete de debida diligencia PDF</button><button class="btn ghost small" type="button" onclick="ir('legal')">Predio y cumplimiento</button></div></div>
      <div class="eu95-cd"><div><b>${dG > 0 ? num(dG) : 0}</b><span>días para el 30 dic 2026<br><small>exportadores grandes y medianos</small></span></div><div><b>${dP > 0 ? num(dP) : 0}</b><span>días para el 30 jun 2027<br><small>micro y pequeñas empresas</small></span></div></div></div>
    <div class="k19-grid">${kpi19('Lotes listos', listos + ' de ' + L.length, 'con los cuatro requisitos', listos === L.length && L.length ? 'bien' : 'medio', 'i-lote')}${kpi19('Geolocalizados', geo + ' de ' + L.length, num(redondear(ha, 2)) + ' ha · 6 decimales', geo === L.length ? 'bien' : 'mal', 'i-mapa')}${kpi19('Verificados sin deforestación', defo + ' de ' + L.length, 'corte: 31 dic 2020', defo === L.length ? 'bien' : 'medio', 'i-suelo')}${kpi19('Índice legal', idx == null ? '—' : idx + ' %', 'Predio y cumplimiento', idx == null || idx < 70 ? 'medio' : 'bien', 'i-reporte')}</div>
    <div class="card"><div class="title">Lotes y su estado <span class="sub">Colombia está en riesgo estándar: aplica la debida diligencia completa</span></div><div class="tscroll"><table class="dtable eu95-t"><thead><tr><th>Lote</th><th class="num">Área ha</th><th>Geolocalización</th><th>Siembra</th><th>Deforestación</th><th>Legalidad</th><th class="num">Producción</th><th>Listo</th><th></th></tr></thead><tbody>${E.map(fila).join('') || '<tr><td colspan="9" class="tb-na">Sin lotes activos.</td></tr>'}</tbody></table></div>
      <p class="hint" style="margin:10px 0 0">Coordenadas calculadas desde la forma del lote en la maqueta y la ubicación de la finca; confírmelas con GPS antes de entregarlas. Para verificar la cobertura de bosque de 2020 use el mapa del Observatorio de la UE sobre deforestación (capa Global Forest Cover 2020) o Global Forest Watch.</p></div>
    <div class="grid g2"><div class="card"><div class="title">Qué pide el comprador</div><ol class="eu95-l"><li><b>Geolocalización</b> de cada lote: punto si tiene menos de 4 ha, polígono si tiene 4 ha o más, con 6 decimales.</li><li><b>Fecha o periodo de cosecha</b> y cantidad entregada.</li><li><b>Libre de deforestación</b>: el lote no era bosque al 31 de diciembre de 2020.</li><li><b>Legalidad</b>: tenencia de la tierra, permisos ambientales y de agua, derechos laborales y tributarios.</li></ol></div>
      <div class="card"><div class="title">Cómo lo arma State Origen</div><ol class="eu95-l"><li>La forma de cada lote sale de la <b>maqueta</b> (Cultivo).</li><li>La producción sale de las <b>pesadas</b> y los baches de cada lote.</li><li>La tenencia, el agua y las certificaciones salen de <b>Predio y cumplimiento</b>.</li><li>Usted deja constancia de la <b>verificación satelital</b> de cada lote con el botón Verificar.</li></ol></div></div>`; }
if (typeof envolver90 === 'function') renderEUDR95 = envolver90(renderEUDR95);
function verificarEU95(id) { const l = lotes.find(x => x.id === id); if (!l) return; const V = cfgEU95().l[id] || {}; const e = estadoLote95(l);
  openModal(`<h3>Verificación de deforestación · ${esc(l.nombre)}</h3><p class="hint">${e.antes ? 'Sembrado el ' + fechaCorta(l.fechaSiembra) + ', antes del corte del 31 de diciembre de 2020: guarde de todos modos la evidencia satelital.' : 'Sembrado después del corte o sin fecha: necesita evidencia de que el terreno no era bosque al 31 de diciembre de 2020.'}${e.G.c ? ` Centro del lote: <span class="mono">${e.G.c[1].toFixed(6)}, ${e.G.c[0].toFixed(6)}</span>.` : ''}</p>
    <div class="fgrid c2"><label class="f">Resultado<select id="eu-est"><option value="" ${!V.estado ? 'selected' : ''}>Sin verificar</option><option value="libre" ${V.estado === 'libre' ? 'selected' : ''}>Libre de deforestación</option><option value="revisar" ${V.estado === 'revisar' ? 'selected' : ''}>Requiere revisión</option></select></label>
      <label class="f">Fuente<select id="eu-fte">${['Observatorio UE · Global Forest Cover 2020', 'Global Forest Watch', 'Visita de campo con fotos', 'Certificación vigente', 'Concepto de la Federación o del exportador'].map(t => `<option ${V.fuente === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="f">Fecha de la verificación<input id="eu-fec" type="date" value="${esc(V.fecha || hoyLocal())}"></label><label class="f">Quién verificó<input id="eu-qui" value="${esc(V.quien || '')}" placeholder="Nombre"></label></div>
    <label class="f" style="margin-top:10px">Nota o enlace a la evidencia<input id="eu-not" value="${esc(V.nota || '')}" placeholder="Ej. captura del mapa guardada en Documentos"></label>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="guardarEU95('${id}')">Guardar</button></div>`); }
function guardarEU95(id) { const v = k => (document.getElementById(k) || {}).value || ''; const C = cfgEU95(); C.l[id] = { estado: v('eu-est'), fuente: v('eu-fte'), fecha: v('eu-fec'), quien: v('eu-qui').trim(), nota: v('eu-not').trim() };
  try { registrarCambio('eudr', id, nombreLote(id), 'Verificación', (C.l[id].estado || 'sin verificar') + ' · ' + C.l[id].fuente); } catch (e) {} guardarEstado(); closeModal(); renderEUDR95(); toast('Verificación guardada', 'ok'); }
function geojsonEU95() { const L = lotesEU95(); const feats = L.map(l => { const G = geoLote95(l); if (!G.c) return null; const f = fincas.find(x => x.id === l.fincaId) || {}; const V = cfgEU95().l[l.id] || {};
    return { type: 'Feature', geometry: G.ring ? { type: 'Polygon', coordinates: [G.ring] } : { type: 'Point', coordinates: G.c }, properties: { ProducerName: f.propietario || f.nombre || '', ProducerCountry: 'CO', ProductionPlace: (f.nombre || '') + ' · ' + l.nombre, Area: redondear(n0(G.ha), 4), Municipio: f.municipio || '', Departamento: f.departamento || '', Commodity: 'Café (HS 0901)', FechaSiembra: l.fechaSiembra || '', VerificacionDeforestacion: V.estado === 'libre' ? 'Libre de deforestación' : V.estado === 'revisar' ? 'Requiere revisión' : 'Sin verificar', FuenteVerificacion: V.fuente || '' } }; }).filter(Boolean);
  if (!feats.length) { toast('Ningún lote tiene coordenadas todavía.', 'err'); return; }
  const blob = new Blob([JSON.stringify({ type: 'FeatureCollection', features: feats }, null, 1)], { type: 'application/geo+json' }); ofrecerDescarga('eudr-lotes-' + hoyLocal() + '.geojson', blob); }
function pdfEUDR95() { if (!window.jspdf) { toast('No se pudo cargar el generador de PDF.', 'err'); return; } const L = lotesEU95(); const E = L.map(l => ({ l, e: estadoLote95(l) })); const f0 = fincas.find(x => x.id === (foco82 || (L[0] || {}).fincaId)) || fincas[0] || {};
  const R = new InformePDF({ titulo: 'Debida diligencia EUDR', subtitulo: 'Café libre de deforestación · Reglamento (UE) 2023/1115', codigo: 'EUDR', periodo: fechaPDF(hoyLocal()), fincaId: f0.id }); R.portada({ alto: 40 });
  R.kpis([{ t: 'Lotes', v: String(L.length), s: num(redondear(E.reduce((s, x) => s + n0(x.e.G.ha), 0), 2)) + ' ha' }, { t: 'Geolocalizados', v: E.filter(x => x.e.G.ok).length + ' de ' + L.length }, { t: 'Sin deforestación', v: E.filter(x => x.e.defo === 'ok').length + ' de ' + L.length, s: 'verificados' }, { t: 'Listos', v: E.filter(x => x.e.pct === 100).length + ' de ' + L.length }], 4);
  R.seccion(1, 'Productor y origen'); R.kv([['Finca', f0.nombre || '—', true], ['Propietario', f0.propietario || '—', true], ['Municipio', [f0.municipio, f0.departamento].filter(Boolean).join(', ') || '—'], ['País', 'Colombia · riesgo estándar'], ['Producto', 'Café (HS 0901)'], ['Altitud', f0.altitud ? f0.altitud + ' m' : '—']], 2);
  R.seccion(2, 'Geolocalización de los lotes', 'WGS84, grados decimales con 6 cifras. Menos de 4 ha: punto; 4 ha o más: polígono (se entrega en el archivo GeoJSON).');
  R.tabla({ cols: [{ t: 'Lote', w: 1.6 }, { t: 'Área ha', a: 'right', w: 0.7 }, { t: 'Tipo', w: 0.8 }, { t: 'Latitud', a: 'right', w: 1 }, { t: 'Longitud', a: 'right', w: 1 }, { t: 'Vértices', a: 'right', w: 0.7 }], filas: E.map(({ l, e }) => [l.nombre, num(redondear(e.G.ha, 2)), e.G.tipo, e.G.c ? e.G.c[1].toFixed(6) : '—', e.G.c ? e.G.c[0].toFixed(6) : '—', e.G.n ? String(e.G.n) : '—']) });
  R.seccion(3, 'Libre de deforestación', 'Fecha de corte: 31 de diciembre de 2020.');
  R.tabla({ cols: [{ t: 'Lote', w: 1.4 }, { t: 'Siembra', w: 0.9 }, { t: 'Resultado', w: 1.2 }, { t: 'Fuente', w: 1.8 }, { t: 'Fecha', w: 0.8 }, { t: 'Verificó', w: 1 }], filas: E.map(({ l, e }) => [l.nombre, l.fechaSiembra ? fechaPDF(l.fechaSiembra) : '—', e.defo === 'ok' ? 'Libre de deforestación' : e.defo === 'mal' ? 'Requiere revisión' : 'Sin verificar', e.V.fuente || '—', e.V.fecha ? fechaPDF(e.V.fecha) : '—', e.V.quien || '—']) });
  R.seccion(4, 'Legalidad'); const P = E.length ? E[0].e.preds : []; R.parrafo(P.length ? 'Predios registrados: ' + P.map(p => p.nombre || p.id).join(', ') + '.' : 'No hay predios registrados en Predio y cumplimiento.'); try { const i = indiceLegal(); if (i != null) R.parrafo('Índice de cumplimiento legal de la finca: ' + i + ' %.'); } catch (e) {}
  R.seccion(5, 'Producción del año'); R.tabla({ cols: [{ t: 'Lote', w: 2 }, { t: 'Cereza kg', a: 'right' }], filas: E.map(({ l, e }) => [l.nombre, num(Math.round(e.kg))]) });
  R.nota('Declaración del productor: la información de este documento es veraz y el café de los lotes listados no proviene de tierras deforestadas después del 31 de diciembre de 2020.', 'info');
  R.firmas([['Declara', 'Productor o representante'], ['Recibe', 'Comprador o exportador']]); R.guardar('eudr-debida-diligencia-' + hoyLocal() + '.pdf'); }
if (typeof conPDF94 === 'function') pdfEUDR95 = conPDF94(pdfEUDR95);

/* ---------- 9. Ajustes: toda la configuración en un solo lugar ---------- */
function renderAjustes95() { const root = document.getElementById('aj95-root'); if (!root) return; const ok = n => typeof window[n] === 'function';
  const jefe = (() => { try { return (jefe85() || {}).nombre; } catch (e) { return ''; } })();
  const G = [
    ['Equipo y operación', [['i-personal', 'Jefe de campo', jefe ? 'Recibe las órdenes: ' + jefe : 'Quién recibe y aprueba las órdenes', 'elegirJefe85'], ['i-calendario', 'Capacidad del personal', 'Días hábiles y jornaleros por mes', 'ajustesCap89'], ['i-cosecha', 'Pago de la cosecha', 'Tarifas por kilo, metas y descuentos', 'abrirParametrosCosecha'], ['i-cuentas', 'Nómina de ley', 'Salario mínimo, auxilio y aportes del año', 'paramForm81']]],
    ['Cultivo y clima', [['i-labor', 'Calendario y campo', 'Umbrales de roya, broca, floración y labores', 'abrirParamCampo'], ['i-lluvia', 'Clima', 'Estación, fuente y unidades', 'abrirConfigClima'], ['i-finca', 'Fincas, lotes y variedades', 'Datos catastrales y de cada lote', "ir('gestion')"], ['i-tablero', 'Referencias y metas', 'Metas del tablero e indicadores', 'abrirMetas']]],
    ['Dinero y comercio', [['i-finanzas', 'Contabilidad', 'Saldos iniciales, cuentas y retención', "ir('finanzas');finTab('config')"], ['i-venta', 'Cadena de valor', 'Comisiones por canal, IVA y mermas', 'configTaza26'], ['i-analisis', 'Precio de referencia', 'Precio interno del café para valorar la bodega', 'anotarPrecio64']]],
    ['Datos y seguridad', [['i-pdf', 'Respaldo', 'Descargar una copia completa de los datos', 'exportarRespaldo24'], ['i-tablero', 'Centro de mando', 'Cierre de periodos, integridad y alertas', "ir('mando')"], ['i-orden', 'Puesta al día', 'Lo que falta por completar, paso a paso', "ir('pendientes')"]]]];
  const tile = ([ic, t, s, fn]) => { const es = /^[a-zA-Z0-9]+$/.test(fn); if (es && !ok(fn)) return ''; const call = es ? fn + '()' : fn; return `<button type="button" class="aj95-t" onclick="${call}">${ico27(ic)}<span><b>${t}</b><small>${esc(s)}</small></span>${CHEV27}</button>`; };
  root.innerHTML = `<div class="aj95"><section class="card aj95-ap"><div class="title">Apariencia y pantalla <span class="sub">se guarda en este dispositivo</span></div>${htmlAp95(false)}
      <div class="aj95-pres"><div><b>Modo presentación</b><small>Pantalla limpia, sin menú, para reuniones o un televisor en la oficina. Rota entre Hoy, Tablero, Cosecha, Beneficio, Finanzas y Ventas.</small></div><button class="btn primary small" type="button" onclick="presentar95()">Presentar</button></div>
      <div class="aj95-pres"><div><b>Páginas fijadas</b><small>${fijados95().length ? fijados95().map(v => esc(CORTO27[v] || VISTAS[v].t)).join(' · ') : 'Toque la estrella junto al título de cualquier página para fijarla arriba del menú.'}</small></div>${fijados95().length ? `<button class="btn ghost small" type="button" onclick="escribirLS95('so-fij95',[]);pintarFijados95();renderAjustes95()">Quitar todas</button>` : ''}</div></section>
    ${G.map(([t, L]) => `<section class="aj95-g"><h4>${t}</h4><div class="aj95-l">${L.map(tile).join('')}</div></section>`).join('')}</div>`; }

/* ---------- 10. Enganches de navegación ---------- */
/* showView corre dentro de una transición de vista (v58): se engancha en la cabecera, que se pinta dentro de ella */
(function () { const _p = pintarCabecera27; pintarCabecera27 = function (name) { const r = _p.apply(this, arguments); try { if (vistaActual === 'operacion') prepararLabores95(); pintarFijados95(); pinBtn95(); if (pres95) { const i = pres95.L.indexOf(vistaActual); if (i >= 0 && i !== pres95.i) { pres95.i = i; barraPres95(); } } } catch (e) { dlog('✗ nav 95: ' + e.message, 'err'); } return r; }; })();
(function () { const _c = catalogoComandos; catalogoComandos = function () { const L = _c.apply(this, arguments); try { const acc = (t, s, fn, ic) => L.push({ sec: 'Acciones', t, s, fn, ic });
  acc('Modo presentación', 'Pantalla limpia que rota entre las páginas clave', presentar95, 'i-tablero'); acc('Apariencia y pantalla', 'Modo sol, acento, densidad y tamaño del texto', abrirAp95, 'i-tema'); acc('Fijar esta página', 'Arriba del menú lateral', () => fijar95(), 'i-ir');
  acc('Paquete EUDR', 'GeoJSON y debida diligencia para el comprador', () => ir('sostenibilidad'), 'i-mapa'); } catch (e) {} return L; }; })();
