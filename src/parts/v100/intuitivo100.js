/* ================= v100 · Más intuitiva: sol y luna a un clic, palabras del campo explicadas, volver atrás y búsqueda en lenguaje de finca ================= */

/* ---------- 1. Sol y luna directamente en la barra superior ---------- */
function solLuna100() { const A = ap95(); cambiarAp95('sol', !A.sol); pintarSolLuna100(); toast(A.sol ? 'Modo luna: pantalla oscura, descansa la vista.' : 'Modo sol: pantalla clara para leer a pleno sol.', 'ok'); }
function pintarSolLuna100() { const sol = !!ap95().sol; document.querySelectorAll('.sl100').forEach(b => { b.classList.toggle('sol', sol); b.setAttribute('aria-pressed', sol); b.title = sol ? 'Cambiar a modo luna (oscuro)' : 'Cambiar a modo sol (claro)'; b.setAttribute('aria-label', b.title); }); }
const SL100 = `<span class="sl100-k" aria-hidden="true"><svg class="sl100-s" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg><svg class="sl100-l" viewBox="0 0 24 24"><path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z"/></svg><i></i></span>`;
function ponerSolLuna100() { const ta = document.querySelector('.top-actions'); if (ta && !ta.querySelector('.sl100')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sl100'; b.innerHTML = SL100; b.onclick = solLuna100; ta.insertBefore(b, ta.firstChild); }
  const tb = document.querySelector('.mtop, .mobile-top, .m-head'); if (tb && !tb.querySelector('.sl100')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sl100'; b.innerHTML = SL100; b.onclick = solLuna100; tb.appendChild(b); } pintarSolLuna100(); }
document.addEventListener('DOMContentLoaded', () => setTimeout(ponerSolLuna100, 50));
setTimeout(() => { try { ponerSolLuna100(); } catch (e) {} }, 1500);

/* ---------- 2. Palabras del campo explicadas donde aparecen ---------- */
const GLOS100 = [
  ['CPS', 'Café pergamino seco: el café ya beneficiado y seco, listo para vender o trillar.'],
  ['Factor cereza : CPS', 'Cuántos kilos de cereza se necesitan para 1 kg de pergamino seco. Alrededor de 5 es lo normal; más alto significa cereza con poco grano o pérdidas en el beneficio.'],
  ['Factor de rendimiento', 'Kilos de pergamino seco necesarios para sacar 70 kg de café verde excelso. Entre más bajo, mejor: por debajo de 92 es un café que rinde bien en la trilla.'],
  ['Factor', 'Relación de conversión entre dos estados del café (por ejemplo, cereza a pergamino o pergamino a verde). Toque la palabra en cada pantalla para ver cuál es.'],
  ['Pase', 'Cada ronda de recolección por un lote. En una cosecha se hacen varios pases porque el café no madura todo al tiempo.'],
  ['Pases', 'Cada ronda de recolección por un lote. En una cosecha se hacen varios pases porque el café no madura todo al tiempo.'],
  ['Bache', 'Una tanda de cereza que se beneficia junta: se despulpa, se fermenta y se seca como una sola unidad. Cada bache conoce sus pesadas.'],
  ['Baches', 'Tandas de cereza que se benefician juntas. Cada bache conoce sus pesadas y su proceso.'],
  ['Lote comercial', 'Uno o varios baches de pergamino seco que se juntan para vender o trillar con un solo código.'],
  ['Lotes comerciales', 'Baches de pergamino seco agrupados para vender o trillar con un solo código.'],
  ['Kardex', 'El registro de cada entrada y salida de un insumo de la bodega, con su saldo y su costo.'],
  ['°Bx', 'Grados Brix: el azúcar de la cereza o del mucílago. Se mide con un refractómetro; una cereza bien madura tiene entre 18 y 24.'],
  ['°Brix', 'Grados Brix: el azúcar de la cereza o del mucílago. Se mide con un refractómetro; una cereza bien madura tiene entre 18 y 24.'],
  ['Grados Brix de la cereza', 'El azúcar de la cereza, medido con refractómetro. Una cereza bien madura tiene entre 18 y 24 °Bx.'],
  ['pH', 'Qué tan ácida está la masa que fermenta. Baja con las horas; cuando llega a 4,2 a 4,6 en un lavado, es el punto de lavar.'],
  ['Actividad de agua', 'El agua libre que queda en el grano seco (aw). Entre 0,55 y 0,65 el café se conserva sin hongos y sin perder sabor.'],
  ['SCA', 'Asociación de Cafés Especiales. Su escala de catación va de 0 a 100: desde 80 puntos el café es de especialidad.'],
  ['Puntaje SCA', 'Calificación de la taza en la escala de la Asociación de Cafés Especiales: desde 80 puntos es café de especialidad.'],
  ['Agtron', 'Número que mide el color del café tostado. Más alto es más claro; un tueste medio está entre 55 y 65.'],
  ['TRM', 'Tasa representativa del mercado: el precio oficial del dólar en pesos para el día.'],
  ['Precio FNC', 'Precio interno de referencia que publica la Federación Nacional de Cafeteros por carga de 125 kg de pergamino.'],
  ['Carga', 'Unidad de venta del café en Colombia: 125 kg de pergamino seco.'],
  ['cargas', 'Una carga son 125 kg de pergamino seco.'],
  ['Entrecosecha', 'La cosecha pequeña del año (traviesa o mitaca), distinta de la cosecha principal.'],
  ['Mitaca', 'La cosecha pequeña del año, también llamada traviesa o entrecosecha.'],
  ['Pasilla', 'Café de menor calidad (granos pequeños, partidos o defectuosos) que se separa del bueno.'],
  ['Excelso', 'Café verde de exportación, sin defectos graves, que pasa por la malla de clasificación.'],
  ['Merma', 'El peso que se pierde en un proceso, por ejemplo al tostar el café verde (normalmente 14 a 18 %).'],
  ['EBITDA', 'Resultado operativo antes de intereses, impuestos y depreciación: muestra cuánto genera el negocio en su operación.'],
  ['Punto de equilibrio', 'Las cargas que hay que vender para cubrir todos los costos sin ganar ni perder.'],
  ['Jornal', 'El pago de un día de trabajo.'],
  ['Jornales', 'Pagos por día de trabajo.'],
  ['PILA', 'Planilla Integrada de Liquidación de Aportes: por donde se pagan la salud, la pensión y los riesgos laborales de los empleados.'],
  ['RTK', 'Corrección en tiempo real de la señal GPS que da precisión de centímetros con un receptor especial.'],
  ['EUDR', 'Reglamento europeo contra la deforestación: el comprador en Europa exige saber de qué lote viene el café y que no se taló bosque después de 2020.'],
  ['GeoJSON', 'Archivo con las coordenadas de los lotes que el exportador sube a la plataforma europea.'],
  ['Flotes', 'Granos que flotan en el agua: vanos, brocados o mal formados. Se retiran antes de procesar.'],
  ['Cosecha principal', 'La cosecha grande del año en su zona.'],
  ['Margen de contribución', 'Lo que queda de cada venta después de pagar lo que costó producir ese café.']];
const GLOSM100 = new Map(GLOS100.map(([k, d]) => [k.toLowerCase(), [k, d]]));
const SEL100 = '.k19-l, .kpi-l, .pc95-e > span, .cos99-o > span, .pr99-p > span, .f84-lbl, .sc .l, .tz26-k span, .eu95-t th, table.dtable th, .kv > span, label.f > span:first-child';
function glosario100(root) { (root || document).querySelectorAll(SEL100).forEach(el => { if (el.dataset.gl100 || el.closest('.gl100-pop')) return; el.dataset.gl100 = '1';
  const txt = (el.childNodes[0] && el.childNodes[0].nodeType === 3 ? el.childNodes[0].textContent : el.textContent).trim(); if (!txt || txt.length > 60) return;
  let hit = GLOSM100.get(txt.toLowerCase()); if (!hit) { for (const [k, v] of GLOSM100) { if (k.length >= 3 && new RegExp('(^|[^a-záéíóúñ])' + k.replace(/[.*+?^${}()|[\]\\:°]/g, '\\$&') + '($|[^a-záéíóúñ])', 'i').test(txt)) { hit = v; break; } } } if (!hit) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'gl100'; b.textContent = '?'; b.dataset.t = hit[0]; b.setAttribute('aria-label', '¿Qué es ' + hit[0] + '?'); el.appendChild(b); }); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.gl100'); const pop = document.getElementById('gl100-pop');
  if (!b) { if (pop && !e.target.closest('.gl100-pop')) pop.remove(); return; } e.preventDefault(); e.stopPropagation(); if (pop) pop.remove();
  const h = GLOSM100.get(b.dataset.t.toLowerCase()); if (!h) return; const p = document.createElement('div'); p.id = 'gl100-pop'; p.className = 'gl100-pop'; p.setAttribute('role', 'tooltip'); p.innerHTML = `<b>${esc(h[0])}</b><span>${esc(h[1])}</span>`; document.body.appendChild(p);
  const r = b.getBoundingClientRect(); const w = Math.min(300, window.innerWidth - 24); p.style.width = w + 'px'; let x = r.left + r.width / 2 - w / 2; x = Math.max(12, Math.min(window.innerWidth - w - 12, x)); const y = r.bottom + 8 + p.offsetHeight > window.innerHeight ? r.top - p.offsetHeight - 8 : r.bottom + 8; p.style.left = x + 'px'; p.style.top = Math.max(8, y) + 'px'; }, true);
window.addEventListener('scroll', () => { const p = document.getElementById('gl100-pop'); if (p) p.remove(); }, true);
(function () { const _p = pase27; pase27 = function (root) { _p.apply(this, arguments); try { glosario100(root || document); } catch (e) {} }; })();

/* ---------- 3. Volver a la pantalla anterior ---------- */
const hist100 = []; let volviendo100 = false;
function volver100() { if (hist100.length < 2) return; hist100.pop(); const v = hist100[hist100.length - 1]; volviendo100 = true; ir(v); }
function pintarVolver100() { const eb = document.getElementById('eyebrow27'); if (!eb) return; let b = document.getElementById('vol100'); const prev = hist100.length > 1 ? hist100[hist100.length - 2] : null;
  if (!prev || !VISTAS[prev]) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'vol100'; b.className = 'vol100'; b.onclick = ev => { ev.stopPropagation(); volver100(); }; }
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(CORTO27[prev] || VISTAS[prev].t)}`; b.title = 'Volver a ' + (VISTAS[prev].t || ''); if (eb.firstChild !== b) eb.insertBefore(b, eb.firstChild); }
(function () { const _p = pintarCabecera27; pintarCabecera27 = function () { const r = _p.apply(this, arguments); try { if (volviendo100) volviendo100 = false; else if (hist100[hist100.length - 1] !== vistaActual) { hist100.push(vistaActual); if (hist100.length > 30) hist100.shift(); } pintarVolver100(); pintarSolLuna100(); } catch (e) {} return r; }; })();
document.addEventListener('keydown', e => { if (e.altKey && e.key === 'ArrowLeft' && !document.querySelector('.modal-overlay.open')) { e.preventDefault(); volver100(); } });

/* ---------- 4. Buscar como habla la gente del campo ---------- */
const SINON100 = [
  [/jornada de cosecha|registrar cosecha|pesada/i, 'pesar kilos recoger coger cafe recolectar cosechar recolectores pesaje bascula'],
  [/liquidaci|pagar|pago/i, 'pagar plata sueldo liquidar quincena semana recolectores cuanto debo'],
  [/venta/i, 'vender venta cooperativa comprador cargas plata cobrar factura'],
  [/orden de trabajo|nueva orden/i, 'fumigar abonar fertilizar guadañar guadana desyerbar plateo podar zoca resiembra trabajo tarea mandar'],
  [/compra|gasto|ingreso/i, 'comprar gasto factura pagar abono insumo recibo plata'],
  [/proceso del bache|beneficio|bache/i, 'despulpar fermentar lavar secar beneficio marquesina secado tanque honey natural anaerobico'],
  [/tosti/i, 'tostar tueste tostadora'], [/empac|producto/i, 'empacar bolsas empaque marca'],
  [/gps|levantamiento|maqueta|mapa/i, 'medir lote area hectareas coordenadas mapa gps lindero'],
  [/recorrido|muestreo|sanidad|broca|roya/i, 'broca roya plagas enfermedad revisar plantas conteo'],
  [/personal|trabajador|empleado|n[oó]mina/i, 'trabajador empleado contrato sueldo seguridad social prima cesantias'],
  [/finanzas|contabilidad|caja|flujo/i, 'banco caja plata cuentas ganancia perdida utilidad impuestos'],
  [/renta|dian|impuesto/i, 'dian renta impuestos declaracion'],
  [/clima|lluvia/i, 'lluvia clima tiempo verano invierno'],
  [/tarjeta de origen|pedido/i, 'cliente despacho envio bolsa tarjeta pedido'],
  [/sin se[nñ]al/i, 'sin internet sin datos offline señal'],
  [/apariencia|presentaci|sol/i, 'claro oscuro sol luna letra grande pantalla']];
(function () { const _c = catalogoComandos; catalogoComandos = function () { const L = _c.apply(this, arguments); try { L.forEach(c => { const k = SINON100.filter(([re]) => re.test(c.t + ' ' + (c.s || ''))).map(x => x[1]).join(' '); if (k) c.k = k; }); L.push({ sec: 'Acciones', t: 'Modo sol o luna', s: 'Pantalla clara u oscura', fn: solLuna100, ic: 'i-tema', k: 'claro oscuro tema' }); } catch (e) {} return L; }; })();
filtrarComandos = function () { const q = normalizar(document.getElementById('cmd-q').value).trim(); const toks = q.split(/\s+/).filter(Boolean); const todos = catalogoComandos();
  if (!toks.length) { cmdItems = todos.filter(c => c.sec !== 'Órdenes de trabajo' && c.sec !== 'Lotes' && c.sec !== 'Personas').slice(0, 30); cmdSel = 0; pintarComandos(); return; }
  const pts = c => { const t = normalizar(c.t), h = normalizar(c.t + ' ' + (c.s || '') + ' ' + c.sec), k = normalizar(c.k || ''); let p = 0; for (const x of toks) { if (t.startsWith(x)) p += 5; else if (t.includes(x)) p += 4; else if (h.includes(x)) p += 2; else if (k.includes(x)) p += 1.5; else return 0; } return p + (c.sec === 'Acciones' ? 0.5 : 0); };
  cmdItems = todos.map(c => [c, pts(c)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 40); cmdSel = 0; pintarComandos(); };
document.addEventListener('DOMContentLoaded', () => { try { const l = document.querySelector('.search-btn .lbl'); if (l) l.textContent = '¿Qué necesita hacer?'; const i = document.getElementById('cmd-q'); if (i) i.placeholder = 'Escriba como lo diría: pagar recolectores, vender, fumigar, medir un lote…'; } catch (e) {} });
