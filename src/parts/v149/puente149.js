/* ================= v149 · Puente de mando de cada sección =================
   Arriba de Cosecha, Personal, Labores, Bodega, Ventas y Finanzas, un panel con lo esencial a la vista: un medidor,
   una gráfica y tres cifras, con los datos que la finca ya tiene. Si aún no hay datos, el panel muestra lo que sí hay
   (calendario, equipo, activos, presupuesto) y el primer paso, sin cifras inventadas. */
const P149 = { MES: ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'] };
const f149 = { m: v => { const a = Math.abs(n0(v)); const s = n0(v) < 0 ? '−' : ''; return a >= 1e6 ? s + '$' + num(Math.round(a / 1e5) / 10) + ' M' : a >= 1e3 ? s + '$' + num(Math.round(a / 1e3)) + ' mil' : s + '$' + num(Math.round(a)); },
  n: (v, d) => num(d ? Math.round(n0(v) * Math.pow(10, d)) / Math.pow(10, d) : Math.round(n0(v))) };
function anio149() { return String(hoyLocal()).slice(0, 4); }
function ring149(p, txt, sub, tono) { const r = 42, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, n0(p) / 100)); const ticks = Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 2 * Math.PI - Math.PI / 2; const on = i / 36 < f; return `<line x1="${50 + 47 * Math.cos(a)}" y1="${50 + 47 * Math.sin(a)}" x2="${50 + 50 * Math.cos(a)}" y2="${50 + 50 * Math.sin(a)}" class="${on ? 'on' : ''}"/>`; }).join('');
  return `<div class="p149-ring ${tono || ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="tk">${ticks}</g><circle class="bg" cx="50" cy="50" r="${r}"/><circle class="fg" cx="50" cy="50" r="${r}" stroke-dasharray="${(f * c).toFixed(1)} ${c.toFixed(1)}"/></svg><div class="p149-rt"><b>${txt}</b><small>${sub || ''}</small></div></div>`; }
function area149(v, et, rel) { if (!v || !v.length) return ''; const W = 600, H = 150, P = 6, mx = Math.max(...v, 1); const mn = rel ? Math.min(...v) * 0.985 : 0; const X = i => P + i * (W - 2 * P) / Math.max(1, v.length - 1), Y = y => H - 18 - (y - mn) / Math.max(1e-9, mx - mn) * (H - 34);
  const l = v.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join(' '); const im = v.indexOf(mx);
  const g = [0.25, 0.5, 0.75, 1].map(t => `<line x1="0" x2="${W}" y1="${Y(mn + (mx - mn) * t).toFixed(1)}" y2="${Y(mn + (mx - mn) * t).toFixed(1)}"/>`).join('');
  return `<svg class="p149-area" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="p149-ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E9C77E" stop-opacity=".38"/><stop offset="1" stop-color="#E9C77E" stop-opacity="0"/></linearGradient></defs><g class="gr">${g}</g><path class="a" d="${l} L${X(v.length - 1)} ${H - 18} L${X(0)} ${H - 18} Z"/><path class="l" d="${l}"/><circle class="pk" cx="${X(im).toFixed(1)}" cy="${Y(mx).toFixed(1)}" r="4.5"/>${(et || []).map(([i, t]) => `<text x="${X(i).toFixed(1)}" y="${H - 3}" text-anchor="middle">${esc(t)}</text>`).join('')}</svg>`; }
function barras149(A, B, et, leyA, leyB) { const W = 600, H = 150, n = A.length, mx = Math.max(1, ...A, ...(B || [])); const bw = (W - 20) / n; const Y = y => (H - 20) * (1 - y / mx);
  const bars = A.map((a, i) => { const x = 10 + i * bw; const b = B ? B[i] : null; return `<rect class="a" x="${(x + bw * .14).toFixed(1)}" y="${Y(a).toFixed(1)}" width="${(bw * (B ? .34 : .72)).toFixed(1)}" height="${(H - 20 - Y(a)).toFixed(1)}" rx="3"/>${b != null ? `<rect class="b" x="${(x + bw * .52).toFixed(1)}" y="${Y(b).toFixed(1)}" width="${(bw * .34).toFixed(1)}" height="${(H - 20 - Y(b)).toFixed(1)}" rx="3"/>` : ''}<text x="${(x + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${esc(et[i])}</text>`; }).join('');
  return `<svg class="p149-bar" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>${leyA ? `<div class="p149-ley"><span class="a">${esc(leyA)}</span>${leyB ? `<span class="b">${esc(leyB)}</span>` : ''}</div>` : ''}`; }
function donut149(parts) { const tot = parts.reduce((s, p) => s + p[1], 0) || 1; const r = 34, c = 2 * Math.PI * r; let acc = 0; const col = ['#E9C77E', '#7FD39A', '#8FB8E8', '#EE8A6E', '#C8A6E8', '#B7B2A4'];
  return `<div class="p149-don"><svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="${r}" class="bg"/>${parts.map((p, i) => { const f = p[1] / tot; const s = `<circle cx="45" cy="45" r="${r}" stroke="${col[i % col.length]}" stroke-dasharray="${(f * c - 1.5).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-acc * c).toFixed(1)}"/>`; acc += f; return s; }).join('')}</svg><ul>${parts.map((p, i) => `<li><i style="background:${col[i % col.length]}"></i>${esc(p[0])}<b>${esc(p[2] || '')}</b></li>`).join('')}</ul></div>`; }
function kpis149(L) { return `<div class="p149-k">${L.map(([v, t, tono]) => `<div><b class="${tono || ''}">${v}</b><small>${esc(t)}</small></div>`).join('')}</div>`; }
function marco149(cls, ojo, tit, izq, der, pie) { return `<section class="p149 ${cls}" data-p149="1"><header><small>${esc(ojo)}</small><h2>${esc(tit)}</h2></header><div class="p149-g"><div class="p149-izq">${izq}</div><div class="p149-der">${der}</div></div>${pie ? `<div class="p149-pie">${pie}</div>` : ''}</section>`; }
function calendario149() { let C = { principal: [9, 10, 11, 12], mitaca: [4, 5] }; try { const c = (climaConfig || {}).cosecha; if (c) C = Object.assign({}, C, c); } catch (e) {} const mes = +String(hoyLocal()).slice(5, 7);
  return `<div class="p149-cal">${P149.MES.map((m, i) => { const k = i + 1; const t = C.principal.includes(k) ? 'pr' : C.mitaca.includes(k) ? 'mi' : ''; return `<span class="${t} ${k === mes ? 'hoy' : ''}"><i></i>${m}</span>`; }).join('')}</div><div class="p149-ley"><span class="a">Cosecha principal</span><span class="b">Mitaca</span></div>`; }

/* ---- Cosecha ---- */
function puenteCosecha149() { const A = anio149(); const R = (registros || []).filter(r => String(r.fecha || '').startsWith(A));
  if (!R.length) { return marco149('p149-cos', 'Cosecha ' + A, 'Su calendario de cosecha', ring149(0, '0 kg', 'cereza del año'), calendario149(), `<p>Con el primer día de cosecha registrado verá aquí la curva diaria, el mejor día y el rendimiento por hora de cada recolector.</p>`); }
  const m = {}; R.forEach(r => { m[r.fecha] = (m[r.fecha] || 0) + n0(r.kg); }); const ds = Object.keys(m).sort(); const ini = ds[0], fin = ds[ds.length - 1]; const serie = [], et = []; let d = ini, i = 0;
  while (d <= fin && i < 400) { serie.push(m[d] || 0); if (d.slice(8) === '01' || i === 0) et.push([i, P149.MES[+d.slice(5, 7) - 1]]); d = sumarDias(d, 1); i++; }
  const kg = R.reduce((s, r) => s + n0(r.kg), 0), h = R.reduce((s, r) => s + n0(r.horas), 0); const mejor = ds.reduce((b, x) => m[x] > m[b] ? x : b, ds[0]); const gente = new Set(R.map(r => r.trabajadorId || r.recolector)).size;
  const meta = 10, kgh = h ? kg / h : 0; const ult = Math.round((new Date(hoyLocal()) - new Date(fin)) / 864e5);
  return marco149('p149-cos', 'Cosecha ' + A, f149.n(kg) + ' kg de cereza', ring149(kgh / meta * 100, f149.n(kgh, 1), 'kg por hora · meta ' + meta, kgh >= meta * .9 ? 'ok' : kgh >= meta * .6 ? 'med' : 'mal'),
    area149(serie, et) + kpis149([[f149.n(m[mejor]) + ' kg', 'mejor día, ' + fechaCorta149(mejor)], [f149.n(kg / 5) + ' kg', 'pergamino estimado'], [String(gente), gente === 1 ? 'recolector' : 'recolectores'], [ult + ' d', 'desde el último pase', ult > 30 ? 'warn' : '']])); }
function fechaCorta149(d) { try { return +d.slice(8) + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+d.slice(5, 7) - 1]; } catch (e) { return d; } }

/* ---- Personal ---- */
function puentePersonal149() { const T = trabajadores || [], E = empleados || []; const A = anio149(); const P = (pagos || []).filter(p => String(p.fecha || '').startsWith(A));
  const porMes = Array(12).fill(0); P.forEach(p => { porMes[+String(p.fecha).slice(5, 7) - 1] += n0(p.valorNeto); }); const nom = E.reduce((s, e) => s + n0(e.salario), 0);
  const ini = x => String(x.nombre || '?').split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase();
  const eq = `<div class="p149-eq">${E.map(e => `<span class="fijo" title="${esc(e.nombre)}">${esc(ini(e))}</span>`).join('')}${T.slice(0, 9).map(t => `<span title="${esc(t.nombre)}">${esc(ini(t))}</span>`).join('')}${T.length > 9 ? `<span class="mas">+${T.length - 9}</span>` : ''}</div>`;
  const der = P.length ? barras149(porMes, null, P149.MES, 'Pagado a recolectores por mes') : `<div class="p149-vac"><b>Aún no hay pagos en ${A}</b><span>Al liquidar el primer pase, aquí verá lo pagado cada mes y a quién.</span></div>`;
  return marco149('p149-per', 'Personal', (T.length + E.length) + ' personas en la finca', eq + kpis149([[String(T.length), 'recolectores'], [String(E.length), E.length === 1 ? 'empleado fijo' : 'empleados fijos'], [f149.m(nom), 'nómina fija al mes']]), der + (P.length ? kpis149([[f149.m(P.reduce((s, p) => s + n0(p.valorNeto), 0)), 'pagado en ' + A]]) : '')); }

/* ---- Labores ---- */
function puenteLabores149() { const O = ordenes || []; const est = ['Programada', 'Emitida', 'En ejecución', 'Cerrada']; const c = est.map(e => O.filter(o => o.estado === e).length);
  const A = anio149(); const L = (labores || []).filter(l => String(l.fecha || '').startsWith(A)); const porMes = Array(12).fill(0); L.forEach(l => { porMes[+String(l.fecha).slice(5, 7) - 1] += n0(l.costo); });
  const hoy = hoyLocal(); const prox = (planesAgro || []).filter(p => { try { const d = String(p.fecha || (p.anio && p.mes ? p.anio + '-' + String(p.mes).padStart(2, '0') + '-15' : '')); return d >= hoy && d <= sumarDias(hoy, 31); } catch (e) { return false; } }).length;
  const flujo = `<div class="p149-flujo">${est.map((e, i) => `<div class="${c[i] ? 'on' : ''}"><b>${c[i]}</b><small>${esc(e)}</small></div>`).join('<i></i>')}</div>`;
  const der = L.length ? barras149(porMes, null, P149.MES, 'Gasto en labores por mes') : `<div class="p149-vac"><b>Sin labores registradas en ${A}</b><span>Cada orden que cierre suma aquí su costo por mes y por lote.</span></div>`;
  return marco149('p149-lab', 'Labores y órdenes', O.length ? O.filter(o => o.estado !== 'Cerrada').length + ' órdenes abiertas' : 'Órdenes de trabajo', flujo + kpis149([[f149.m(L.reduce((s, l) => s + n0(l.costo), 0)), 'gasto en ' + A], [String(prox), 'labores del plan este mes']]), der); }

/* ---- Bodega y activos ---- */
function puenteBodega149() { const Ac = activos || []; const hoy = new Date(hoyLocal()); let costo = 0, libros = 0; const cat = {};
  Ac.forEach(a => { const c = n0(a.costo), r = n0(a.valorResidual), v = Math.max(1, n0(a.vidaUtil) || 10); const anos = Math.max(0, (hoy - new Date(a.fecha || hoy)) / (365.25 * 864e5)); const vl = Math.max(r, c - (c - r) * Math.min(1, anos / v)); costo += c; libros += vl; cat[a.categoria || 'Otros'] = (cat[a.categoria || 'Otros'] || 0) + c; });
  const I = (insumos || []).filter(x => String(x.fecha || '').startsWith(anio149())); const gi = I.reduce((s, x) => s + n0(x.costo), 0); const dep = costo ? (1 - libros / costo) * 100 : 0;
  const partes = Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v, f149.m(v)]);
  return marco149('p149-bod', 'Bodega y activos', Ac.length + (Ac.length === 1 ? ' activo' : ' activos') + ' · ' + f149.m(libros) + ' en libros', ring149(100 - dep, f149.n(100 - dep) + ' %', 'vida útil que les queda', dep > 70 ? 'mal' : dep > 45 ? 'med' : 'ok'),
    (partes.length ? donut149(partes) : `<div class="p149-vac"><b>Sin activos registrados</b><span>Registre la despulpadora, la marquesina y las herramientas para ver su valor y su desgaste.</span></div>`) + kpis149([[f149.m(costo), 'costo de compra'], [f149.m(gi), 'insumos comprados en ' + anio149()]])); }

/* ---- Ventas ---- */
function puenteVentas149() { const A = anio149(); const V = (ventas || []).filter(v => String(v.fecha || '').startsWith(A)); const porMes = Array(12).fill(0); V.forEach(v => { porMes[+String(v.fecha).slice(5, 7) - 1] += n0(v.kg) * n0(v.precio); });
  const tot = V.reduce((s, v) => s + n0(v.kg) * n0(v.precio), 0), kg = V.reduce((s, v) => s + n0(v.kg), 0); let S = { P: [] }; try { S = serieFNC114(); } catch (e) {} const ult = S.P.slice(-60);
  let ref = null; try { const p = precioRefCarga(); ref = p && p.v ? p.v : null; } catch (e) {}
  const izq = ult.length > 2 ? `<div class="p149-ref"><small>Precio de referencia de la carga</small><b>${ref ? f149.m(ref) : f149.m(ult[ult.length - 1][1])}</b>${area149(ult.map(p => p[1]), [], true)}<small class="p149-nota">Últimos ${ult.length} registros de precio guardados en la app</small></div>` : `<div class="p149-ref"><small>Precio de referencia de la carga</small><b>${ref ? f149.m(ref) : '—'}</b></div>`;
  const der = V.length ? barras149(porMes, null, P149.MES, 'Ventas por mes') : `<div class="p149-vac"><b>Aún no hay ventas en ${A}</b><span>Al registrar la primera venta verá aquí lo vendido cada mes, el precio que logró frente al de referencia y lo que falta por cobrar.</span></div>`;
  return marco149('p149-ven', 'Ventas ' + A, V.length ? f149.m(tot) + ' vendidos' : 'Ventas de café', izq, der + (V.length ? kpis149([[f149.n(kg) + ' kg', 'pergamino vendido'], [f149.m(kg ? tot / kg * 125 : 0), 'precio promedio por carga']]) : '')); }

/* ---- Finanzas ---- */
function puenteFinanzas149() { const A = anio149(); const Pr = ((typeof presupuestos !== 'undefined' && presupuestos) || {})[A]; const suma = k => (Pr && Pr[k] || Array(12).fill(0));
  const ing = Array.from({ length: 12 }, (_, i) => n0(suma('ventas')[i]) + n0(suma('otrosIng')[i])); const egK = Pr ? Object.keys(Pr).filter(k => !['ventas', 'otrosIng'].includes(k) && Array.isArray(Pr[k])) : []; const eg = Array.from({ length: 12 }, (_, i) => egK.reduce((s, k) => s + n0(Pr[k][i]), 0));
  const ti = ing.reduce((a, b) => a + b, 0), te = eg.reduce((a, b) => a + b, 0); const mg = ti ? (ti - te) / ti * 100 : 0;
  const V = (ventas || []).filter(v => String(v.fecha || '').startsWith(A)); const real = V.reduce((s, v) => s + n0(v.kg) * n0(v.precio), 0);
  if (!Pr) return marco149('p149-fin', 'Finanzas ' + A, 'Resultado del año', ring149(0, '—', 'margen'), `<div class="p149-vac"><b>Sin presupuesto ni movimientos</b><span>Con el presupuesto del año y los movimientos verá aquí ingresos contra gastos mes a mes.</span></div>`);
  return marco149('p149-fin', 'Finanzas ' + A, 'Presupuesto del año: ' + f149.m(ti - te), ring149(Math.max(0, mg), f149.n(mg) + ' %', 'margen presupuestado', mg >= 20 ? 'ok' : mg >= 5 ? 'med' : 'mal'),
    barras149(ing, eg, P149.MES, 'Ingresos presupuestados', 'Gastos presupuestados') + kpis149([[f149.m(ti), 'ingresos del presupuesto'], [f149.m(te), 'gastos del presupuesto'], [f149.m(real), 'ventas registradas', real ? '' : 'mute']])); }

const PUENTES149 = { panel: puenteCosecha149, personal: puentePersonal149, planeacion: puenteLabores149, operacion: puenteLabores149, inventario: puenteBodega149, comercial: puenteVentas149, finanzas: puenteFinanzas149 };
function ponerPuente149() { const sec = document.querySelector('section.view.active'); if (!sec) return; const k = (sec.id || '').replace('view-', ''); const fn = PUENTES149[k]; if (!fn) return;
  if (sec.querySelector(':scope > .p149')) return; let h = ''; try { h = fn(); } catch (e) { try { dlog('✗ puente de ' + k + ': ' + e.message, 'err'); } catch (x) {} return; } if (h) sec.insertAdjacentHTML('afterbegin', h); }
(function () { try { let t = 0; const go = () => { clearTimeout(t); t = setTimeout(() => { try { ponerPuente149(); } catch (e) {} }, 40); };
  const c = document.getElementById('content') || document.body; new MutationObserver(m => { if (m.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && n.classList && n.classList.contains('p149')))) return; go(); }).observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); go();
  const _sv = showView; showView = function () { const r = _sv.apply(this, arguments); go(); return r; };
  setInterval(() => { try { const s = document.querySelector('section.view.active'); if (s && PUENTES149[(s.id || '').replace('view-', '')] && !s.querySelector(':scope > .p149')) ponerPuente149(); } catch (e) {} }, 600);
  const _rt = typeof renderTodo === 'function' ? renderTodo : null; if (_rt) renderTodo = function () { document.querySelectorAll('.p149').forEach(e => e.remove()); const r = _rt.apply(this, arguments); go(); return r; };
  const _al = typeof alCargarDatos === 'function' ? alCargarDatos : null; if (_al) alCargarDatos = function () { const r = _al.apply(this, arguments); document.querySelectorAll('.p149').forEach(e => e.remove()); go(); return r; };
} catch (e) {} })();
