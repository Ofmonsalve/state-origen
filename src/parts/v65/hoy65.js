/* ================= v65 · Hoy sin saturación =================
   Orden de lectura: saludo → registrar → qué resolver (prioridades) y la semana → pulso de la cosecha → seguimiento.
   Se quitan los bloques repetidos (franja de cifras que ya están en la cinta y el pulso, y la gráfica de últimas jornadas
   que repite la curva del pulso). La agenda vacía deja de ser siete columnas con guiones. */
(function () { const base = agenda46; agenda46 = function () { const h = base.apply(this, arguments); if (/h46-kg|h46-ot/.test(h.split('h46-sem')[1] || '')) return h;
    const lu = lunes46(hoyLocal()), fi = sumaDias46(lu, 6); const sem = `<div class="h65-vacia"><b>Sin labores ni cosecha esta semana</b><span>Del ${fechaCorta(lu)} al ${fechaCorta(fi)} no hay órdenes programadas ni jornadas registradas.</span><div><button type="button" class="btn primary small" onclick="abrirNuevaOT()">Programar una labor</button><button type="button" class="btn ghost small" onclick="abrirJornada44()">Registrar cosecha</button></div></div>`;
    return h.replace(/<div class="h46-sem">[\s\S]*$/, sem); }; })();
function ordenarHoy65() { const v = document.getElementById('view-hoy'); if (!v) return; const top = document.getElementById('hoy46-top'); const grid = v.querySelector('.grid.g2'); if (!top || !grid) return;
  grid.classList.add('h65-grid'); top.after(grid); const pulso = document.getElementById('pulso60'); const viejo = v.querySelectorAll('.pulso60'); viejo.forEach(x => { if (x !== pulso) x.remove(); }); if (pulso) grid.after(pulso);
  let pie = document.getElementById('h65-pie'); if (!pie) { pie = document.createElement('section'); pie.id = 'h65-pie'; pie.className = 'h65-pie'; } (pulso || grid).after(pie);
  pie.querySelectorAll(':scope > section.t42-p').forEach(x => x.remove());
  const bot = document.getElementById('hoy46-bot'); const prox = bot && [...bot.querySelectorAll('section.t42-p')].find(s => /Próximo pase/.test(s.textContent)); const wa = v.querySelector('.wa32-h'); const setup = document.getElementById('hoy-setup');
  [prox, wa, setup].forEach(x => { if (x && x.parentElement !== pie) pie.appendChild(x); }); pie.hidden = !pie.children.length; }
const _renderHoy65 = renderHoy; renderHoy = function () { _renderHoy65.apply(this, arguments); try { ordenarHoy65(); } catch (e) { dlog('✗ hoy 65: ' + e.message, 'err'); } };

/* ---------- Gráficas: la letra de los ejes conserva su tamaño real aunque la gráfica se estire a todo el ancho ---------- */
function escalarTextos65(root) { (root || document).querySelectorAll('.content svg.g19, .content svg[viewBox] .g-ax').forEach(n => { const svg = n.tagName === 'svg' ? n : n.ownerSVGElement; if (!svg || svg.dataset.e65 === String(svg.clientWidth)) return; const vb = svg.viewBox && svg.viewBox.baseVal; const w = svg.clientWidth; if (!vb || !vb.width || !w) return;
  const k = vb.width / w; svg.dataset.e65 = String(w); svg.style.setProperty('--k65', k.toFixed(3)); svg.classList.add('e65'); }); }
(function () { let t = null; const go = () => { clearTimeout(t); t = setTimeout(() => { try { escalarTextos65(); } catch (e) {} }, 60); };
  const c = () => { const el = document.getElementById('content'); if (el) new MutationObserver(go).observe(el, { childList: true, subtree: true }); go(); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', c); else setTimeout(c, 0); addEventListener('resize', () => { document.querySelectorAll('svg.e65').forEach(s => delete s.dataset.e65); go(); }, { passive: true }); })();

/* ---------- Lectura de la cosecha con estructura de informe: resultado, qué lo explica, qué hacer ---------- */
lecturaCosecha47 = (function (base) { return function (rs) { const h = base.apply(this, arguments); if (!h) return h; try {
  const C = ctx45(rs); const D = C.D; const MT = C.MT; if (!D.length) return h; const best = D.slice().sort((a, b) => b.kg - a.kg)[0], ult = D[D.length - 1];
  const mitad = Math.floor(D.length / 2); const av = a => a.length ? a.reduce((s, d) => s + d.kg, 0) / a.length : 0; const a1 = av(D.slice(0, mitad)), a2 = av(D.slice(mitad));
  const hace = Math.round((parseFecha(hoyLocal()) - parseFecha(ult.f)) / 864e5); const meta = n0(MT.metaKgH) || null; const kgh = C.kgh;
  const pk = (v, d) => num(redondear(v, d || 0));
  const res = `En ${D.length} días de recolección entraron <b>${pk(C.kg)} kg de cereza</b>, unos <b>${pk(C.perg)} kg de pergamino</b> (${pk(C.perg / 125, 1)} cargas). El promedio fue de ${pk(C.mean || 0)} kg por día y el mejor día, el ${fechaCorta(best.f)}, llegó a ${pk(best.kg)} kg.`;
  const exp = [a2 && a1 ? (a2 > a1 * 1.1 ? `La cosecha se fue cargando: la segunda mitad del periodo promedió ${pk(a2)} kg por día, frente a ${pk(a1)} kg de la primera.` : a2 < a1 * 0.9 ? `La cosecha viene bajando: la segunda mitad del periodo promedió ${pk(a2)} kg por día, frente a ${pk(a1)} kg de la primera.` : `El volumen diario se mantuvo estable, alrededor de ${pk((a1 + a2) / 2)} kg por día.`) : '',
    kgh != null ? (meta ? (kgh >= meta ? `La cuadrilla rindió ${pk(kgh, 1)} kg por hora, por encima de la meta de ${pk(meta)}.` : `La cuadrilla rindió ${pk(kgh, 1)} kg por hora, ${pk((1 - kgh / meta) * 100)} % por debajo de la meta de ${pk(meta)}; con poca cereza madura por árbol, cada recolector avanza más despacio.`) : `La cuadrilla rindió ${pk(kgh, 1)} kg por hora.`) : 'No hay horas registradas para medir el rendimiento por hora.',
    C.ck ? `Cada kilo recogido costó ${fmt(C.ck)} con alimentación incluida.` : ''].filter(Boolean).join(' ');
  const acc = [hace > 14 ? `Han pasado ${hace} días desde la última recolección (${fechaCorta(ult.f)}). Si el lote tiene cereza madura, conviene programar el siguiente pase para no perderla por caída o broca.` : `La última recolección fue hace ${hace} día${hace === 1 ? '' : 's'}.`,
    meta && kgh != null && kgh < meta * 0.8 ? `Para acercarse a la meta de productividad, concentre los pases en los días de mayor maduración y revise el número de recolectores frente a la cereza disponible.` : ''].filter(Boolean).join(' ');
  const txt = `<div class="c65-lec"><div><span>Resultado</span><p>${res}</p></div><div><span>Qué lo explica</span><p>${exp}</p></div><div><span>Qué hacer</span><p>${acc}</p></div></div>`;
  return h.replace(/<p class="c47-txt">[\s\S]*?<\/p>/, txt); } catch (e) { return h; } }; })(lecturaCosecha47);

/* ---------- Comercial · Ventas: el panel «Por comprador» se completa con bodega y cartera ---------- */
function bodegaCartera65() { const card = [...document.querySelectorAll('#co-cuerpo .card, #view-comercial .card')].find(c => { const t = c.querySelector(':scope > .title'); return t && /^Por comprador/.test(t.textContent.trim()); }); if (!card || card.querySelector('.c65-bc')) return;
  let inv = { disp: 0 }; try { inv = inventario(); } catch (e) {} const ref = precioRefCarga(); const disp = Math.max(0, n0(inv.disp)); const costo = (() => { try { const m = tbMetricas(tbRango('anio')); return m.cargas ? m.costo / m.cargas : 0; } catch (e) { return 0; } })();
  const hoy = hoyLocal(); const pend = ventas.filter(v => saldoVenta(v) > 0.5); const tramos = [['Al día', v => !v.vence || v.vence >= hoy], ['1 a 30 días', v => v.vence && v.vence < hoy && (parseFecha(hoy) - parseFecha(v.vence)) / 864e5 <= 30], ['Más de 30 días', v => v.vence && (parseFecha(hoy) - parseFecha(v.vence)) / 864e5 > 30]].map(([t, f]) => [t, pend.filter(f).reduce((s, v) => s + saldoVenta(v), 0)]);
  const totCx = tramos.reduce((s, t) => s + t[1], 0); const valor = ref.v ? disp / 125 * ref.v : 0; const margen = ref.v && costo ? ref.v - costo : null;
  card.insertAdjacentHTML('beforeend', `<div class="c65-bc"><section><h5>Por vender</h5><b class="mono">${num(redondear(disp / 125, 2))}<small> cargas</small></b><span>${num(Math.round(disp))} kg de pergamino en bodega</span>${valor ? `<div class="c65-l"><span>Valen a ${ref.fecha ? 'precio FNC del ' + fechaCorta(ref.fecha) : 'precio de referencia'}</span><b class="mono">${fmt(valor)}</b></div>` : ''}${margen != null ? `<div class="c65-l"><span>Margen por carga sobre el costo del año</span><b class="mono ${margen >= 0 ? 'up' : 'dn'}">${fmt(margen)}</b></div>` : ''}</section>
    <section><h5>Cartera</h5><b class="mono">${fmtCorto(totCx)}</b><span>${pend.length ? pend.length + ' venta' + (pend.length === 1 ? '' : 's') + ' con saldo' : 'todo cobrado'}</span>${tramos.map(([t, v]) => `<div class="c65-l"><span>${t}</span><b class="mono ${v && t !== 'Al día' ? 'wa' : ''}">${v ? fmt(v) : '—'}</b></div>`).join('')}</section></div>`); }
(function () { const base = renderComercial; renderComercial = function () { base.apply(this, arguments); try { bodegaCartera65(); } catch (e) { dlog('✗ comercial 65: ' + e.message, 'err'); } }; })();
