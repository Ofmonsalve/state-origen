/* ================= v50 · Trazabilidad: integridad de la cadena de cada venta o lote comercial =================
   Doce eslabones de la planta a la venta; dice cuáles están documentados, cuáles faltan y cómo completarlos.
   Es lo que un comprador de café especial verifica antes de pagar prima por origen. */
function eslabones50() { const v = coSt.trazaVenta && ventas.find(x => x.id === coSt.trazaVenta); const pa0 = coSt.trazaPartida && partidas.find(x => x.id === coSt.trazaPartida); if (!v && !pa0) return null;
  const P = v ? (v.partidas || []).map(x => partidas.find(q => q.id === x.partidaId)).filter(Boolean) : [pa0]; const B = [...new Set(P.flatMap(p => p.beneficioIds || []))].map(id => beneficios.find(b => b.id === id)).filter(Boolean);
  const R = B.flatMap(b => typeof registrosDeBeneficio === 'function' ? registrosDeBeneficio(b) : []); const L = [...new Set(R.map(r => r.loteId).filter(Boolean))].map(id => lotes.find(l => l.id === id)).filter(Boolean);
  const f = (v && v.fecha) || (pa0 && pa0.fecha) || hoyLocal(); const hace = d => sumaDias46(f, -d); const fs = R.map(r => r.fecha).sort(); const ini = fs[0] || f;
  const T = (t, ok, falta, como, fn) => ({ t, ok: !!ok, falta, como, fn });
  const cat = typeof cataciones !== 'undefined' ? cataciones.filter(c => P.some(p => c.partidaId === p.id)) : [];
  const flor = typeof floraciones !== 'undefined' ? floraciones.filter(x => L.some(l => l.id === x.loteId) && x.fecha >= hace(420) && x.fecha <= ini) : [];
  const san = L.some(l => ['Broca', 'Roya'].some(tp => (campanas(l.id, tp) || []).some(c => c.fecha >= hace(365) && c.fecha <= f)));
  const cli = clima.filter(c => c.fecha >= hace(240) && c.fecha <= f).length; const per = [...new Set(R.map(r => r.trabajadorId))].map(id => trabajadores.find(t => t.id === id)).filter(Boolean); const sinDoc = per.filter(t => !docPersona(t)).length;
  const E = [
    T('Lote comercial asignado', P.length, 'La venta no dice de qué partida salió.', 'Edite la venta y elija la partida.', "coSt.tab='partidas';renderComercial()"),
    T('Beneficio vinculado', B.length, 'La partida no tiene baches de beneficio.', 'Asigne los baches a la partida en Lotes comerciales.', "coSt.tab='partidas';renderComercial()"),
    T('Cosecha vinculada', R.length, 'Los baches no tienen pesadas asociadas.', 'Registre el beneficio desde Cosecha › Pases.', "ir('panel')"),
    T('Lote georreferenciado', L.length && L.every(l => l.forma && Array.isArray(l.forma.pts) && l.forma.pts.length >= 3), 'Falta el polígono del lote.', 'Tome los puntos GPS del lote desde la ficha del lote.', "ir('lote')"),
    T('Altitud y variedad', L.length && L.every(l => (n0(l.altitud) > 0 || n0((fincas.find(f => f.id === l.fincaId) || {}).altitud) > 0 || (l.forma && Array.isArray(l.forma.pts) && l.forma.pts.length >= 3)) && l.variedadId), 'Falta altitud o variedad del lote.', 'Complételas en Finca y lotes.', "ir('gestion')"),
    T('Floración registrada', flor.length, 'No hay floración en los 14 meses previos a la cosecha.', 'Registre las floraciones en Cultivo › Seguimiento.', "ir('campo')"),
    T('Análisis de suelo', L.length && L.every(l => ultimoAnalisis(l.id)), 'Lote sin análisis de suelo.', 'Cargue el análisis en Suelo y clima.', "ir('suelo')"),
    T('Monitoreo de sanidad', san, 'Sin muestreos de broca o roya en el año.', 'Haga muestreos desde la Maqueta.', "ir('mapa')"),
    T('Clima del ciclo', cli >= 30, `Solo ${cli} días de clima en los 8 meses previos.`, 'Registre o importe la lluvia diaria.', "scSt.tab='clima';ir('suelo')"),
    T('Humedad del pergamino', B.length && B.every(b => n0(b.humedad) > 0), 'Hay baches sin humedad medida.', 'Anote la humedad al terminar el secado.', "ir('operacion');showOp('beneficio')"),
    T('Catación', cat.length, 'La partida no tiene catación.', 'Registre la catación en Finca a la taza.', "ir('taza')"),
    T('Recolectores identificados', per.length && !sinDoc, sinDoc ? `${sinDoc} recolector(es) sin cédula.` : 'Sin recolectores asociados.', 'Complete la cédula en Personal.', "ir('personal')")];
  return { v, P, E, ok: E.filter(e => e.ok).length }; }
function panelIntegridad50() { const X = eslabones50(); if (!X) return ''; const n = X.E.length, p = X.ok / n * 100; const est = p >= 85 ? 'ok' : p >= 60 ? 'md' : 'bj'; const faltan = X.E.filter(e => !e.ok);
  return `<section class="t42-p a45-p c47-lec t50" id="t50"><header><div><h4>Integridad de la trazabilidad</h4><span>${X.v ? 'venta del ' + fechaCorta(X.v.fecha) : 'lote comercial'} · lo que un comprador de café especial verifica</span></div><span class="t50-sc ${est}"><b>${X.ok}</b> de ${n} eslabones</span></header>
    <div class="t50-bar"><i class="${est}" style="width:${p.toFixed(1)}%"></i></div>
    <div class="t50-g">${X.E.map((e, i) => `<div class="${e.ok ? 'ok' : 'no'}" ${!e.ok && e.fn ? `onclick="${e.fn}" role="button" tabindex="0"` : ''}><span class="t50-n">${String(i + 1).padStart(2, '0')}</span><span class="t50-i">${e.ok ? '✓' : '✕'}</span><div><b>${e.t}</b>${e.ok ? '' : `<small>${esc(e.falta)} ${esc(e.como)}</small>`}</div></div>`).join('')}</div>
    <p class="a45-lec"><b>Lectura.</b> ${faltan.length ? `La cadena está documentada en un ${num(Math.round(p))} %. Completar ${faltan.slice(0, 3).map(e => e.t.toLowerCase()).join(', ')}${faltan.length > 3 ? ' y ' + (faltan.length - 3) + ' más' : ''} la deja lista para un certificado de origen sin vacíos.` : 'La cadena está completa: cada kilo vendido se puede seguir hasta la planta, con su clima, su suelo, su sanidad, su beneficio y su taza.'}</p></section>`; }
const _renderComercial50 = renderComercial; renderComercial = function () { _renderComercial50.apply(this, arguments); try { if (coSt.tab !== 'traza') return; const tz = document.querySelector('#co-cuerpo .card.tz'); if (!tz) return; const o = document.getElementById('t50'); if (o) o.remove(); tz.insertAdjacentHTML('beforebegin', panelIntegridad50()); } catch (e) { dlog('✗ traza 50: ' + e.message, 'err'); } };
