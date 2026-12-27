/* ================= v140b · El Tesoro con sus lotes sobre el plano, se llamen como se llamen =================
   El plano repartía los dos lotes solo si se llamaban «Lote 1» y «Lote 2». Con nombres o códigos como «TES-L01-CAS»
   los lotes quedaban sin forma y la lámina de la finca los dibujaba como rectángulos por fuera del lindero.
   Ahora se reconoce el número del lote en el nombre o el código (L01, Lote 1, Lote 01, L-2), y si la finca tiene
   exactamente dos lotes sin número claro, se toman en orden. Al abrir la app, si El Tesoro ya tiene el plano pero
   sus lotes siguen sin forma, se les pone la del plano. El área de la finca queda la del plano: 7.750 m². */
function numLote140b(l) { const t = [l && l.nombre, l && l.codigo].filter(Boolean).join(' | '); let m = t.match(/lote\s*[-_#]?\s*0*(\d{1,3})(?!\d)/i) || t.match(/(?:^|[^a-z0-9])l\s*[-_]?\s*0*(\d{1,3})(?!\d)/i) || t.match(/^\s*0*(\d{1,2})\s*$/); return m ? Number(m[1]) : null; }
function lotesTesoro140b(f) { const ls = lotes.filter(l => activo(l) && l.fincaId === f.id); const por = {}; ls.forEach(l => { const n = numLote140b(l); if (n && !por[n]) por[n] = l; });
  if ((!por[1] || !por[2]) && ls.length === 2) { const o = ls.slice().sort((a, b) => String(a.codigo || a.nombre || '').localeCompare(String(b.codigo || b.nombre || ''), 'es', { numeric: true })); if (!por[1] && o[0] !== por[2]) por[1] = o[0]; if (!por[2]) por[2] = o.find(x => x !== por[1]); }
  return por; }
(function () { const _c = cargarTesoro128; cargarTesoro128 = function (f) { const r = _c.apply(this, arguments); try { if (T128 && T128.lotes && T128.lotes.length === 2 && f) { const por = lotesTesoro140b(f); [1, 2].forEach((n, i) => { const o = T128.lotes[i]; if (o && !o.lid && por[n]) { o.lid = por[n].id; o.nombre = por[n].nombre; } }); } } catch (e) {} return r; }; })();
function repararTesoro140b() { const f = typeof fincaTesoro136 === 'function' ? fincaTesoro136() : null; if (!f || !planoAplicado137(f)) return false;
  const ls = lotes.filter(l => activo(l) && l.fincaId === f.id); const sinForma = ls.filter(l => !(l.forma && l.forma.pts && l.forma.pts.length >= 3)); const areaMal = Math.abs(n0(f.areaTotal) * 10000 - TESORO128.titulo) > 5;
  if (!sinForma.length && !areaMal) return false; let cambio = [];
  if (sinForma.length) { const T0 = T128; let bor = null; try { bor = localStorage.getItem('so-traza128'); } catch (e) {}
    try { T128 = { paso: 1, fid: f.id, borde: [], ref: f.geoRef && isFinite(f.geoRef.lat) ? f.geoRef : null, lotes: [], hist: [], zona: 'auto', titulo: null, altitud: n0(f.altitud) || null }; cargarTesoro128(f);
      const ant = f.plano137 = f.plano137 || { fecha: hoyLocal(), lotes: [], antes: { lotes: [] } }; ant.antes = ant.antes || { lotes: [] }; ant.antes.lotes = ant.antes.lotes || [];
      (T128.lotes || []).forEach(o => { const l = o.lid ? lotes.find(x => x.id === o.lid) : null; if (!l || (l.forma && l.forma.pts && l.forma.pts.length >= 3)) return; if (!ant.antes.lotes.some(x => x.id === l.id)) ant.antes.lotes.push({ id: l.id, forma: null, hectareas: l.hectareas });
        l.forma = { pts: o.poly.map(p => [r2_128(p[0]), r2_128(p[1]), null]), fuente: 'Plano georreferenciado (división propuesta)', actualizada: hoyLocal() }; l.hectareas = String(redondear(areaPoligono(o.poly) / 10000, 4)); cambio.push(l.nombre); ant.lotes = [...new Set((ant.lotes || []).concat(l.nombre))]; });
    } catch (e) {} finally { T128 = T0; try { if (bor == null) localStorage.removeItem('so-traza128'); else localStorage.setItem('so-traza128', bor); } catch (e) {} } }
  if (areaMal) { if (f.plano137 && f.plano137.antes && f.plano137.antes.areaTotal == null) f.plano137.antes.areaTotal = f.areaTotal; f.areaTotal = String(redondear(TESORO128.titulo / 10000, 4)); }
  try { registrarCambio('finca', f.id, f.nombre, 'Lotes', (cambio.length ? 'Lotes con la forma del plano: ' + cambio.join(' y ') : '') + (areaMal ? (cambio.length ? '; ' : '') + 'área de la finca según el plano: 7.750 m²' : '')); } catch (e) {}
  try { geoLimpiarCache(); } catch (e) {} if (typeof mq137 !== 'undefined') mq137.key = ''; guardarEstado(); if (cambio.length && typeof toast === 'function') toast('Los lotes ' + cambio.join(' y ') + ' quedaron sobre el plano de El Tesoro.', 'ok'); return true; }
(function () { const ver = () => setTimeout(() => { try { if (repararTesoro140b()) { try { renderTodo(); } catch (e) {} } } catch (e) {} }, 900);
  const _a = alCargarDatos; alCargarDatos = function () { const r = _a.apply(this, arguments); ver(); return r; };
  const _e = aplicarEstado; aplicarEstado = function () { const r = _e.apply(this, arguments); clearTimeout(window.__t140b); window.__t140b = setTimeout(() => { try { if (repararTesoro140b()) { try { renderTodo(); } catch (e) {} } } catch (e) {} }, 1100); return r; }; })();
// Volver al trazado anterior también devuelve el área que tenía la finca
(function () { const _v = volverTrazado137; volverTrazado137 = function () { const f = fincaTesoro136(); const a = f && f.plano137 && f.plano137.antes; const area = a && a.areaTotal; const r = _v.apply(this, arguments); try { if (f && area != null) { f.areaTotal = area; guardarEstado(); } } catch (e) {} return r; }; })();
