/* ================= Origen III · interfaz nueva =================
   Un marco propio encima de los mismos datos, cálculos y Firebase. Cuatro espacios (Hoy, Cosecha, Finca, Negocio), cada uno con
   su portada construida aquí y un índice numerado de todo lo que vive en él. Las pantallas de detalle de la app se abren dentro
   de este marco, con su cabecera y su botón de volver. Registrar es una bandeja que sube desde el orbe. Nada de esto cambia un
   dato: todo lee registros, trabajadores, ventas, lotes, la hoja Pagar y la serie de precios tal como están. */
const O3 = { esp: 'hoy', modo: 'casa', vista: 'hoy', rango: 14, montado: false, pintado: {} };
const ESP3 = [
  { k: 'hoy', t: 'Hoy', vistas: ['hoy', 'tablero', 'analisis', 'pendientes', 'mando', 'ajustes'] },
  { k: 'cosecha', t: 'Cosecha', vistas: ['panel', 'personal', 'planeacion', 'operacion'] },
  { k: 'finca', t: 'Finca', vistas: ['vivo', 'mapa', 'gestion', 'lote', 'campo', 'agronomia', 'suelo', 'disenos', 'legal', 'sostenibilidad'] },
  { k: 'negocio', t: 'Negocio', vistas: ['comercial', 'finanzas', 'inventario', 'poscosecha', 'taza', 'reportes'] }];
/* lo que dice cada entrada del índice, en palabras de la finca */
const IND3 = {
  tablero: ['El año en cifras', 'Kilos, ventas y costos de cada mes'], analisis: ['Análisis', 'Rendimientos, comparaciones y tendencias'], pendientes: ['Puesta al día', 'Lo que falta por completar en sus datos'],
  mando: ['Centro de mando', 'Todos los indicadores de la finca juntos'], ajustes: ['Ajustes', 'Finca, tarifas, copia de seguridad y apariencia'],
  panel: ['Pases y kilos', 'Cada pase, cada día y cada recolector'], personal: ['Recolectores y trabajadores', 'Personas, tarifas, anticipos y pagos hechos'],
  planeacion: ['Plan de labores', 'Lo que toca hacer en cada lote y cuándo'], operacion: ['Labores y órdenes', 'Jornales, órdenes de trabajo e insumos usados'],
  vivo: ['La finca en vivo', 'Foto aérea, sanidad, clima y cosecha por lote'], mapa: ['Mapa 3D', 'El relieve de la finca y su vecindario'], gestion: ['Lotes', 'Áreas, variedades, siembras y diseño'],
  lote: ['Ficha del lote', 'Todo lo de un lote en una página'], campo: ['Recorridos de campo', 'Surco a surco: broca, roya y conteos'], agronomia: ['Agronomía', 'Fertilización, etapas y guías'],
  suelo: ['Suelo y clima', 'Análisis de suelo, lluvias y temperatura'], disenos: ['Diseños de siembra', 'Distancias, surcos y plantas'], legal: ['Papeles y EUDR', 'Linderos, escrituras y cumplimiento europeo'],
  sostenibilidad: ['Sostenibilidad', 'Agua, huella y prácticas'], comercial: ['Ventas', 'Lo vendido, a quién y a qué precio'], finanzas: ['Finanzas', 'Ingresos, gastos y resultado'],
  inventario: ['Bodega y activos', 'Insumos, herramientas y equipos'], poscosecha: ['Beneficio', 'De la cereza al pergamino seco'], taza: ['Calidad en taza', 'Catación, defectos y perfil'],
  reportes: ['Informes y documentos', 'Todos los PDF con la portada de su finca']
};
const o3on = () => { try { return localStorage.getItem('so-o3') !== '0'; } catch (e) { return true; } };
const espDe3 = v => (ESP3.find(s => s.vistas.includes(v)) || ESP3[0]).k;
const quieto3 = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const toque3 = ms => { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) {} };
const ic3 = k => ({
  mas: '<path d="M12 5v14M5 12h14"/>', vol: '<path d="M15 5l-7 7 7 7"/>', fl: '<path d="M9 5l7 7-7 7"/>', pago: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  peso: '<path d="M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'
}[k] || '');
const sv3 = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic3(k)}</svg>`;
const DIAS3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const diaSem3 = d => DIAS3[new Date(d + 'T12:00:00').getDay()];

/* ---------- cifras que usan varias portadas ---------- */
function kgDia3(d) { return (registros || []).filter(r => r.fecha === d).reduce((s, r) => s + n169(r.kg), 0); }
function gentePend3() { /* lo mismo que muestra Pagar, persona por persona */
  const sv = typeof PG164 !== 'undefined' ? PG164 : undefined; let L = [];
  try { PG164 = { corte: 'pendiente', ref: null, hasta: hoy169(), quitados: {}, puestos: {}, cuotas: {}, solo: null, hechos: [] };
    L = listaPG164(defPendiente164(hoy169())).filter(x => netoPG164(x) > 0).map(x => ({ id: x.tid, nom: (typeof nombreTrabajador === 'function' ? nombreTrabajador(x.tid) : '') || '', neto: netoPG164(x) })); } catch (e) { L = []; } finally { try { PG164 = sv; } catch (e) {} }
  return L; }
function fase3() { const R = (registros || []).slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))); const u = R[0]; if (!u) return 'Sin cosecha registrada';
  const d = Math.round((new Date(hoy169() + 'T12:00:00') - new Date(u.fecha + 'T12:00:00')) / 864e5);
  if (d > 21) return 'Entre cosechas · última pesada ' + fcorta169(u.fecha);
  return ['Cosecha ' + String(u.tipo || 'principal').toLowerCase(), u.pasada ? 'pase ' + u.pasada : '', d === 0 ? 'pesada de hoy' : 'última pesada ' + fcorta169(u.fecha)].filter(Boolean).join(' · '); }
function nomFinca3() { try { return String(finca145().nombre || 'La finca').replace(/^finca\s+/i, ''); } catch (e) { return 'La finca'; } }

/* ---------- marco ---------- */
function montar3() {
  if (O3.montado || !o3on()) return; O3.montado = true; const H = document.documentElement; H.classList.add('o3');
  const r = document.createElement('div'); r.id = 'o3'; r.innerHTML = '<main id="o3-casa" tabindex="-1"></main>'; document.body.prepend(r);
  const p = document.createElement('header'); p.id = 'o3-pag'; p.innerHTML = `<button type="button" class="o3-vol" onclick="volver3()">${sv3('vol')}<span>Hoy</span></button><h1></h1>`; document.body.appendChild(p);
  const d = document.createElement('nav'); d.id = 'o3-dock'; d.setAttribute('aria-label', 'Espacios');
  const IC = { hoy: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>', cosecha: '<circle cx="9" cy="14" r="4"/><circle cx="15.5" cy="12" r="3.5"/><path d="M12 4c2 1 3 3 3 5"/>', finca: '<path d="M3 17l5-9 4 6 3-4 6 7z"/>', negocio: '<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>' };
  d.innerHTML = '<i class="o3-ind" aria-hidden="true"></i>' + ESP3.map(s => `<button type="button" data-esp="${s.k}" aria-label="${s.t}" onclick="irEsp3('${s.k}')"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[s.k]}</svg><span>${s.t}</span></button>`).join(''); document.body.appendChild(d);
  const o = document.createElement('button'); o.id = 'o3-orb'; o.type = 'button'; o.setAttribute('aria-label', 'Registrar'); o.innerHTML = sv3('mas'); o.onclick = () => (H.classList.contains('o3-bandeja') ? cerrarBandeja3() : abrirBandeja3()); document.body.appendChild(o);
  const v = document.createElement('div'); v.id = 'o3-velo'; v.onclick = cerrarBandeja3; document.body.appendChild(v);
  const b = document.createElement('section'); b.id = 'o3-bandeja'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Registrar'); document.body.appendChild(b);
  gestos3(); addEventListener('resize', () => { clearTimeout(O3.rz); O3.rz = setTimeout(() => { indicador3(); if (O3.modo === 'casa') pintarCasa3(true); }, 160); });
  addEventListener('scroll', paralaje3, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && H.classList.contains('o3-bandeja')) cerrarBandeja3(); });
  let v0 = 'hoy'; try { v0 = vistaActual || 'hoy'; } catch (e) {}
  if (v0 === 'hoy') casa3('hoy', null); else pagina3(v0, null);
}
function transicion3(fn, dir) {
  const H = document.documentElement; H.dataset.dir = dir || 'hondo';
  if (document.startViewTransition && !quieto3() && !document.hidden) { try { document.startViewTransition(() => { fn(); }); return; } catch (e) {} }
  fn();
}
function clases3() { const H = document.documentElement; ESP3.forEach(s => H.classList.toggle('o3-esp-' + s.k, s.k === O3.esp)); H.classList.toggle('o3-casa', O3.modo === 'casa'); H.classList.toggle('o3-pag', O3.modo === 'pag');
  document.querySelectorAll('#o3-dock button').forEach(b => b.toggleAttribute('aria-current', false) || (b.dataset.esp === O3.esp && b.setAttribute('aria-current', 'page'))); indicador3(); }
function indicador3() { const d = document.getElementById('o3-dock'); if (!d) return; const b = d.querySelector(`button[data-esp="${O3.esp}"]`), i = d.querySelector('.o3-ind'); if (!b || !i) return;
  if (innerWidth >= 1000) { i.style.width = ''; i.style.transform = `translateY(${b.offsetTop}px)`; } else { i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft - 6}px)`; } }
function irEsp3(k) { toque3(6); const a = ESP3.findIndex(s => s.k === O3.esp), b = ESP3.findIndex(s => s.k === k);
  if (k === O3.esp && O3.modo === 'casa') { try { scrollTo({ top: 0, behavior: quieto3() ? 'auto' : 'smooth' }); } catch (e) { scrollTo(0, 0); } return; }
  casa3(k, O3.modo === 'pag' && k === O3.esp ? 'atras' : b > a ? 'adelante' : 'atras'); }
function casa3(k, dir) {
  const hacer = () => { O3.esp = k; O3.modo = 'casa'; O3.vista = k === 'hoy' ? 'hoy' : ''; if (k === 'hoy') try { O3.sv.call(window, 'hoy'); } catch (e) {} clases3(); pintarCasa3(); scrollTo(0, 0); try { document.title = (k === 'hoy' ? '' : ESP3.find(s => s.k === k).t + ' · ') + 'State Origen'; } catch (e) {} };
  dir ? transicion3(hacer, dir) : hacer(); }
function pagina3(v, dir) {
  const hacer = () => { O3.esp = espDe3(v); O3.modo = 'pag'; O3.vista = v; clases3(); const p = document.getElementById('o3-pag');
    if (p) { p.querySelector('h1').textContent = (IND3[v] || [])[0] || (VISTAS[v] || {}).t || ''; p.querySelector('.o3-vol span').textContent = ESP3.find(s => s.k === O3.esp).t; requestAnimationFrame(() => { try { document.documentElement.style.setProperty('--o3-ph', Math.ceil((p.getBoundingClientRect().height + 8) / 8) * 8 + 'px'); } catch (e) {} }); } };
  dir ? transicion3(hacer, dir) : hacer(); }
function volver3() { toque3(6); casa3(O3.esp, 'atras'); }
/* abrir una pantalla de detalle desde un índice */
function abrir3(v) { toque3(6); transicion3(() => { O3.sv.call(window, v); pagina3(v, null); try { scrollTo(0, 0); } catch (e) {} }, 'hondo'); }

/* las pantallas de siempre se abren dentro del marco; Hoy de siempre cede su lugar a la portada nueva */
(function () { try {
  const _sv = showView; O3.sv = _sv;
  showView = function (name) { if (!O3.montado) return _sv.apply(this, arguments);
    if (!VISTAS[name] || name === 'hoy') { if (!(O3.modo === 'casa' && O3.esp === 'hoy')) casa3('hoy', O3.modo === 'casa' ? 'atras' : 'atras'); return; }
    const r = _sv.apply(this, arguments); if (O3.modo !== 'pag' || O3.vista !== name) pagina3(name, null); return r; };
  try { window.showView = showView; } catch (e) {}
} catch (e) { try { dlog('✗ marco o3: ' + e.message, 'err'); } catch (x) {} } })();

/* ---------- gestos: deslizar entre espacios en las portadas ---------- */
function gestos3() { let x0 = 0, y0 = 0, t0 = 0, ok = false;
  document.addEventListener('touchstart', e => { if (O3.modo !== 'casa' || e.touches.length !== 1) { ok = false; return; } const t = e.target;
    ok = !(t.closest && t.closest('.h3-lotes, .f3-lotes, .n3-portadas, .c3-graf, .n3-graf, #o3-bandeja, #o3-dock, input, textarea')); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  document.addEventListener('touchend', e => { if (!ok) return; ok = false; const t = e.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - t0 > 600) return;
    const i = ESP3.findIndex(s => s.k === O3.esp) + (dx < 0 ? 1 : -1); if (i >= 0 && i < ESP3.length) irEsp3(ESP3[i].k); }, { passive: true }); }
function paralaje3() { if (O3.modo !== 'casa' || O3.esp !== 'hoy') return; const c = document.querySelector('.h3-hero canvas'); if (!c || quieto3()) return;
  cancelAnimationFrame(O3.prf || 0); O3.prf = requestAnimationFrame(() => { const y = Math.min(innerHeight, scrollY); c.style.transform = `translateY(${(y * .35).toFixed(1)}px) scale(${(1 + y / innerHeight * .06).toFixed(3)})`; }); }

/* ---------- portadas ---------- */
function pintarCasa3(soloLienzos) {
  const m = document.getElementById('o3-casa'); if (!m) return;
  if (!soloLienzos) { let h = ''; try { h = ({ hoy: casaHoy3, cosecha: casaCosecha3, finca: casaFinca3, negocio: casaNegocio3 })[O3.esp](); } catch (e) { h = `<div class="o3-sec"><p class="o3-lectura">No se pudo armar esta portada: ${e169(e.message)}</p></div>`; try { dlog('✗ portada o3 ' + O3.esp + ': ' + e.message, 'err'); } catch (x) {} }
    m.innerHTML = h; }
  try { ({ hoy: lienzosHoy3, cosecha: lienzosCosecha3, finca: lienzosFinca3, negocio: lienzosNegocio3 })[O3.esp](); } catch (e) { try { dlog('✗ lienzos o3: ' + e.message, 'err'); } catch (x) {} }
}
function indice3(k) { const s = ESP3.find(x => x.k === k); return `<ol class="o3-indice">${s.vistas.filter(v => v !== 'hoy' && VISTAS[v]).map(v => `<li><button type="button" onclick="abrir3('${v}')"><span><b>${e169((IND3[v] || [])[0] || VISTAS[v].t)}</b><span>${e169((IND3[v] || [])[1] || VISTAS[v].s)}</span></span>${sv3('fl')}</button></li>`).join('')}</ol>`; }
function dpr3() { return Math.min(2, window.devicePixelRatio || 1); }
function lienzo3(cv) { const W = cv.clientWidth || 380, H = cv.clientHeight || 400, d = dpr3(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return { c, W, H }; }
/* cuando la foto de la finca termina de cargar, se vuelven a pintar los lienzos */
function esperaFoto3(n) { try { const F = foto145(finca145()); if (F && F.im && !(F.im.complete && F.im.naturalWidth)) { if (!F.im._o3) { F.im._o3 = 1; F.im.addEventListener('load', () => { O3.pintado = {}; if (O3.modo === 'casa') pintarCasa3(true); }, { once: true }); } } else if (!F && (n || 0) < 10) setTimeout(() => { esperaFoto3((n || 0) + 1); if (O3.modo === 'casa') pintarCasa3(true); }, 800); } catch (e) {} }

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(montar3, 0)); else setTimeout(montar3, 0);
