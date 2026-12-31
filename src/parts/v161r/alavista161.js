/* ================= v161 · Los informes a la vista: todos los documentos en Reportes, tarjeta de origen y etiquetas desde el lote de la finca ================= */
(function () {
  if (typeof REPORTES === 'undefined' || typeof renderReportes !== 'function') return;
  const ult = (a, k) => (a || []).slice().sort((x, y) => String(y[k || 'fecha'] || '').localeCompare(String(x[k || 'fecha'] || '')))[0];
  const lotes0 = () => { try { return lotesActivos(); } catch (e) { return (typeof lotes !== 'undefined' ? lotes : []); } };

  /* ---------- Origen desde un lote de la finca (sin bolsas empacadas) ---------- */
  function benefDeLote(l) { return (typeof beneficios !== 'undefined' ? beneficios : []).filter(b => b.loteId === l.id || (() => { try { return registrosDeBeneficio(b).some(r => r.loteId === l.id); } catch (e) { return false; } })()); }
  window.origenCampo161 = function (id) { const ls = lotes0(); const l = ls.find(z => z.id === id) || ls[0]; if (!l) return null;
    const f = fincas.find(z => z.id === l.fincaId) || fincasActivas()[0] || {};
    const vars = [...new Set((l.variedadesMix && l.variedadesMix.length ? l.variedadesMix.map(m => m.variedadId) : [l.variedadId]).map(nombreVariedad).filter(v => v && v !== '—'))];
    const B = benefDeLote(l); const metodos = [...new Set(B.map(b => b.metodo).filter(Boolean))];
    let codigo = ''; try { codigo = codLote119(l.id); } catch (e) {} codigo = codigo || l.nombre;
    const lp = { id: 'L:' + l.id, codigo, fecha: null };
    return { l, f, lp, B, x: { sku: { nombre: vars.join(' y ') || 'Café de origen' }, vence: null, pie: 'Lote ' + String(l.nombre || '').replace(/^lote\s+/i, '') }, O: { lotes: [l], fincas: [f], variedades: vars, metodos, cat: null, t: null } }; };

  window.datosCampo161 = function (id) { const C = origenCampo161(id); if (!C) return null; const { l, f, lp, B } = C;
    const Rall = registros.filter(r => r.loteId === l.id); const an = Rall.length ? Rall.map(r => String(r.fecha)).sort().pop().slice(0, 4) : hoyLocal().slice(0, 4);
    const Rg = Rall.filter(r => String(r.fecha).startsWith(an)); const fe = Rg.map(r => r.fecha).sort(); const dRange = fe.length ? [fe[0], fe[fe.length - 1]] : null;
    const Ba = B.filter(b => !b.fecha || String(b.fecha).startsWith(an)); const Bx = Ba.length ? Ba : B;
    const ferm = Bx.filter(b => n0(b.fermentacionHoras)); const sec = Bx.map(b => b.secadoInicio && b.secadoFin ? Math.max(0, Math.round((new Date(b.secadoFin) - new Date(b.secadoInicio)) / 864e5)) : null).filter(v => v != null); const hum = Bx.filter(b => n0(b.humedad));
    const labs = labores.filter(x => x.loteId === l.id && String(x.fecha).slice(0, 4) === an); const fert = labs.filter(x => /fertiliz|abono|encal/i.test(x.tipo)).length;
    const cl = (typeof clima !== 'undefined' ? clima : []).filter(c => (!f.id || c.fincaId === f.id) && String(c.fecha).slice(0, 4) === an); const tmed = cl.filter(c => c.tmax != null && c.tmin != null);
    let geo = null, eu = {}; try { geo = geoLote95(l); } catch (e) {} try { eu = cfgEU95().l[l.id] || {}; } catch (e) {}
    const dens = l.diseno && n0(l.diseno.distSurcos) && n0(l.diseno.distPlantas) ? Math.round(10000 / (n0(l.diseno.distSurcos) * n0(l.diseno.distPlantas))) : null;
    const pases = [...new Set(Rg.map(r => { try { return (paseDe(r) || {}).codigo; } catch (e) { return null; } }).filter(Boolean))];
    return { lp, sku: {}, to: null, tr: null, pa: null, pf: null, B: Bx, Rg, Ls: [l], f, c0: null, sca: null, cls: '', top: [], topK: [], kgC: Rg.reduce((s, r) => s + n0(r.kg), 0), kgS: 0, dRange,
      recolectores: new Set(Rg.map(r => r.trabajadorId || r.recolector)).size, pases, proceso: (Bx[0] && Bx[0].metodo) || '', ferm: ferm.length ? ferm.reduce((s, b) => s + n0(b.fermentacionHoras), 0) / ferm.length : null,
      secado: [...new Set(Bx.map(b => b.secado).filter(Boolean))].join(', '), secDias: sec.length ? sec.reduce((s, v) => s + v, 0) / sec.length : null, hum: hum.length ? hum.reduce((s, b) => s + n0(b.humedad), 0) / hum.length : null,
      factor: null, merma: null, vence: null, labs: labs.length, fert, lluvia: cl.length ? cl.reduce((s, c) => s + n0(c.lluvia), 0) : null, tm: tmed.length ? tmed.reduce((s, c) => s + (n0(c.tmax) + n0(c.tmin)) / 2, 0) / tmed.length : null, geo, eu, dens, an,
      altitud: n0(l.altitud || f.altitud) || null, variedad: C.O.variedades.join(' y '), siembra: l.fechaSiembra }; };

  window.tarjetaOrigen161 = async function (sel) { sel = String(sel || ''); const hayPT = typeof TZ !== 'undefined' && TZ.lotesPT && TZ.lotesPT.length;
    if (sel.startsWith('PT:') || (!sel && hayPT)) { const lp = TZ.lotesPT.find(z => z.id === sel.slice(3)) || TZ.lotesPT[TZ.lotesPT.length - 1]; return pdfTarjetas96([{ lp, n: 1 }], 'tarjeta-origen-' + lp.codigo); }
    const D = datosCampo161(sel.slice(2)); if (!D) { toast('Primero cree un lote en Finca y lotes.', 'err'); throw new Error('sin lotes'); }
    return pdfTarjetas96([{ D, n: 1 }], 'tarjeta-origen-' + D.lp.codigo); };

  /* ---------- Selector: bolsas empacadas y lotes de la finca ---------- */
  ETQ_PARAM.origen161 = 'Café';
  const _op = opcionesParam; opcionesParam = function (k) { if (k !== 'origen161') return _op(k);
    const pt = typeof TZ === 'undefined' ? [] : TZ.lotesPT.slice().reverse().map(p => ['PT:' + p.id, 'Bolsa ' + p.codigo + ' · ' + ((skuDe(p.skuId) || {}).nombre || '')]);
    return pt.concat(lotes0().map(l => { let v = ''; try { v = nombreVariedad(l.variedadId); } catch (e) {} return ['L:' + l.id, 'Lote ' + l.nombre + (v && v !== '—' ? ' · ' + v : '')]; })); };
  const etq = REPORTES.find(r => r.id === 'etiquetas'); if (etq) { etq.p = ['origen161']; etq.fn = p => window.repEtiquetas161(p); etq.d = 'Hoja de 10 etiquetas para las bolsas: finca, origen, variedad, proceso, altitud y código de trazabilidad. Sale de una bolsa empacada o de un lote de la finca; con bolsas empacadas suma puntaje SCA, tostión y vencimiento.'; }
  if (!REPORTES.some(r => r.id === 'tarjeta161')) { const i = REPORTES.findIndex(r => r.id === 'etiquetas');
    REPORTES.splice(i < 0 ? REPORTES.length : i + 1, 0, { id: 'tarjeta161', cat: 'Comercial', t: 'Tarjeta de origen para la bolsa', d: 'Tarjeta A6 de frente y reverso: la finca, la variedad, el proceso y la altitud al frente, con código QR al pasaporte; atrás, el ciclo del café desde el lote. Sale de una bolsa empacada o de un lote de la finca.', p: ['origen161'], fn: p => tarjetaOrigen161(p.origen161), ic: 'i-venta', pag: '2' }); }

  /* ---------- Los documentos que nacen en otras pantallas, también aquí ---------- */
  const DOCS = [
    { id: 'dia', cat: 'Cosecha y personal', ic: 'i-cosecha', t: 'Reporte del día de cosecha', d: 'Kilos, horas y kg por hora de cada recolector en un día, con la curva de la jornada.', donde: 'Cosecha › Registro diario › un día', v: 'panel',
      gen: () => { const r = ult(registros); if (!r) return 'Sale cuando registre su primer día de cosecha.'; return repDia39(grupoDia(r)); } },
    { id: 'semana', cat: 'Cosecha y personal', ic: 'i-personal', t: 'Planilla de liquidación semanal', d: 'Recolección, descuentos y neto a pagar de la semana, persona por persona.', donde: 'Cosecha › Liquidaciones', v: 'panel',
      gen: () => { const r = ult(registros); if (!r && !pagos.length) return 'Sale cuando haya cosecha o pagos registrados.'; return planillaLiquidacion22((ult(pagos) || r).fecha); } },
    { id: 'comprobante', cat: 'Cosecha y personal', ic: 'i-personal', t: 'Comprobante de pago o de liquidación', d: 'El comprobante de un pago con días, kilos, descuentos, neto y firma.', donde: 'Cosecha › Liquidaciones › un pago', v: 'panel',
      gen: () => { const p = ult(pagos); if (!p) return 'Sale cuando registre un pago.'; return comprobante109(p); } },
    { id: 'cuenta', cat: 'Cosecha y personal', ic: 'i-personal', t: 'Estado de cuenta de una persona', d: 'Pagos, anticipos, préstamos y saldo de un recolector o empleado.', donde: 'Personal › una persona › Estado de cuenta', v: 'personal',
      gen: () => { const p = ult(pagos); const t = (p && trabajadores.find(x => x.id === p.trabajadorId)) || trabajadores[0]; if (!t) return 'Sale cuando registre a una persona en Personal.'; return estadoCuentaPDF22(t.id); } },
    { id: 'nomina', cat: 'Cosecha y personal', ic: 'i-personal', t: 'Desprendibles de nómina del mes', d: 'Salario, aportes, prestaciones y neto de cada empleado de nómina.', donde: 'Personal › Nómina', v: 'personal',
      gen: () => { const m = hoyLocal().slice(0, 7); let n = 0; try { n = nominaMes81(m).length; } catch (e) {} if (!n) return 'Sale cuando tenga empleados en la nómina mensual.'; return desprendibles81(m); } },
    { id: 'carnes', cat: 'Cosecha y personal', ic: 'i-personal', t: 'Carnés del equipo', d: 'Carné con foto, código y QR de cada persona, listo para recortar.', donde: 'Personal › Carnés', v: 'personal',
      gen: () => { if (!trabajadores.length && !(typeof empleados !== 'undefined' && empleados.length)) return 'Sale cuando registre a su equipo en Personal.'; return repCarnes32(); } },
    { id: 'analisis', cat: 'Cosecha y personal', ic: 'i-analisis', t: 'Análisis estadístico de la cosecha', d: 'Tendencias, productividad, comparación de lotes, factores y control estadístico.', donde: 'Hoy › Análisis', v: 'analisis',
      gen: () => { if (!registros.length) return 'Sale cuando haya cosecha registrada.'; try { A45.cos = cosechas45()[0] || 'all'; } catch (e) {} return pdfAnalisis45(); } },
    { id: 'orden', cat: 'Campo', ic: 'i-orden', t: 'Orden de trabajo para el campo', d: 'La orden con lote, labor, insumos, jornales, presupuesto y firmas.', donde: 'Planeación › una orden', v: 'planeacion',
      gen: () => { const o = ult(ordenes); if (!o) return 'Sale cuando cree una orden de trabajo.'; return pdfOrden85(o, false); } },
    { id: 'zoqueo', cat: 'Campo', ic: 'i-lote', t: 'Zoqueo o renovación del lote', d: 'Qué conviene en cada lote: zoqueo, renovación o seguir, con la cuenta de costo y producción.', donde: 'Finca › Zoqueo o renovación', v: 'gestion',
      gen: () => { const l = (lotesFinca154() || [])[0]; if (!l) return 'Sale cuando cree un lote.'; abrirRZ155(l.id); return pdfRZ155(); } },
    { id: 'codigos', cat: 'Campo', ic: 'i-lote', t: 'Guía de códigos de la finca', d: 'Cómo se leen los códigos de lotes, plantas, pesadas, baches y bolsas.', donde: 'Finca › Códigos de los lotes', v: 'gestion', gen: () => pdfCodigos155() },
    { id: 'fert', cat: 'Campo', ic: 'i-suelo', t: 'Plan de fertilización del lote', d: 'Aplicaciones por etapa del cultivo, productos, bultos y gramos por planta.', donde: 'Suelo y clima › Fertilización', v: 'suelo',
      gen: () => { const l = lotes0()[0]; if (!l) return 'Sale cuando cree un lote.'; return repFert84(l.id, hoyLocal().slice(0, 4)); } },
    { id: 'hoja', cat: 'Campo', ic: 'i-mapa', t: 'Hoja de muestreo para campo', d: 'Las plantas del plan de muestreo con su código, para anotar en el lote.', donde: 'Maqueta y muestreos › un plan de muestreo', v: 'mapa',
      gen: () => { const p = ult(typeof planesMuestreo !== 'undefined' ? planesMuestreo : []); if (!p) return 'Sale cuando cree un plan de muestreo en Maqueta y muestreos.'; return exportarHojaMuestreoPDF(p.id); } },
    { id: 'etiqplantas', cat: 'Campo', ic: 'i-mapa', t: 'Etiquetas QR de las plantas', d: 'Etiquetas con el código y el QR de cada planta de un surco.', donde: 'Maqueta y muestreos › una planta', v: 'mapa',
      gen: () => { const l = lotes0().find(x => { try { return geomLote(x); } catch (e) { return false; } }); if (!l) return 'Sale cuando un lote tenga su forma dibujada.'; return etiquetasPlantas32(l.id, 1); } },
    { id: 'gps', cat: 'Campo', ic: 'i-mapa', t: 'Informe de precisión GPS', d: 'Área y perímetro medidos con el GPS, con el margen de error de cada punto.', donde: 'Finca y lotes › Medir con GPS', v: 'gestion',
      gen: () => { if (typeof G36 === 'undefined' || !G36 || !G36.pts || G36.pts.length < 3) return 'Sale al terminar una medición con GPS en Finca y lotes.'; return informeGPS96(); } },
    { id: 'eudr', cat: 'Comercial', ic: 'i-venta', t: 'Paquete de debida diligencia EUDR', d: 'Geolocalización de cada lote, libre de deforestación y legalidad, para el comprador europeo.', donde: 'EUDR y sostenibilidad', v: 'sostenibilidad', gen: () => pdfEUDR95() },
    { id: 'expediente', cat: 'Comercial', ic: 'i-venta', t: 'Expediente de origen', d: 'Del bache o la venta hasta el lote: kilos, fechas, mapa y documentos de soporte.', donde: 'Venta de pergamino y verde › una venta, partida o bache', v: 'comercial',
      gen: () => { const b = ult(beneficios); if (!b) return 'Sale cuando registre un bache en Beneficio.'; return pdfExpediente133('bache', b.id); } },
    { id: 'protocolo', cat: 'Comercial', ic: 'i-venta', t: 'Protocolo impreso del beneficio', d: 'Las etapas del método de beneficio del bache, con tiempos y controles.', donde: 'Beneficio y transformación › un bache', v: 'poscosecha',
      gen: () => { const b = ult(beneficios); if (!b) return 'Sale cuando registre un bache en Beneficio.'; try { pr99 = { id: b.id }; } catch (e) {} return fichaMetodo102(); } },
    { id: 'fichapt', cat: 'Comercial', ic: 'i-venta', t: 'Ficha del lote empacado', d: 'Origen, taza, tostión y costo de una bolsa empacada.', donde: 'Beneficio y transformación › un lote empacado', v: 'poscosecha',
      gen: () => { const p = typeof TZ !== 'undefined' ? ult(TZ.lotesPT) : null; if (!p) return 'Sale cuando empaque café tostado en «De la finca a la taza».'; return fichaLotePT26(p.id); } },
    { id: 'remision', cat: 'Comercial', ic: 'i-venta', t: 'Remisión del pedido', d: 'El documento que acompaña la entrega: productos, unidades, valor y firma de recibido.', donde: 'Pedidos y canales › Pedidos', v: 'taza',
      gen: () => { const o = typeof TZ !== 'undefined' ? ult(TZ.pedidos) : null; if (!o) return 'Sale cuando registre un pedido.'; return remision26(o.id); } },
    { id: 'integridad', cat: 'Gerencia', ic: 'i-tablero', t: 'Informe de gestión e integridad', d: 'Índices por dimensión, alertas priorizadas y control de los datos de la finca.', donde: 'Centro de mando', v: 'mando', gen: () => informeIntegridad24() }
  ];
  window.DOCS161 = DOCS;
  function totalDocs161() { return REPORTES.length + DOCS.length; }

  window.docGen161 = function (id, btn) { const x = DOCS.find(z => z.id === id); if (!x) return; if (!window.jspdf) { toast('No se pudo cargar el generador de PDF. Revise la conexión.', 'err'); return; }
    const lbl = btn && btn.querySelector('span'); const t0 = lbl ? lbl.textContent : ''; if (btn) { btn.disabled = true; if (lbl) lbl.textContent = '…'; }
    setTimeout(async () => { let err = false; const _t = toast; toast = function (m, k) { if (k === 'err') err = true; return _t.apply(this, arguments); };
      try { const r = x.gen(); if (typeof r === 'string') { err = true; _t(r + ' Está en ' + x.donde + '.', 'err'); } else { await r; if (!err) _t('Informe generado: ' + x.t, 'ok'); } }
      catch (e) { dlog('✗ documento ' + id + ': ' + e.message, 'err'); if (!err) _t('No se pudo generar: ' + e.message, 'err'); }
      finally { toast = _t; if (btn) { btn.disabled = false; if (lbl) lbl.textContent = t0; } } }, 30); };
  window.abrirDoc161 = function (id) { const x = DOCS.find(z => z.id === id); if (!x) return;
    openModal(`<div class="rep-card rep29-sheet" data-rep="${x.id}"><div class="rep29-sh"><span class="rep29-i"><svg><use href="#${x.ic}"/></svg></span><div><small>${esc(x.cat)} · se abre en ${esc(x.donde)}</small><h3>${esc(x.t)}</h3></div></div><p class="hint">${esc(x.d)} Desde aquí sale con el registro más reciente; para elegir otro, ábralo en su pantalla.</p>
      <div class="modal-actions"><button class="btn ghost" onclick="closeModal();ir('${x.v}')">Ir a ${esc(x.donde.split(' › ')[0])}</button><button class="btn primary" onclick="docGen161('${x.id}', this);setTimeout(closeModal,700)"><span>Generar PDF</span></button></div></div>`); };

  const _rr = renderReportes; renderReportes = function () { _rr.apply(this, arguments); const root = document.getElementById('rep-root'); if (!root) return;
    const hb = root.querySelector('.rep29-hero b'); if (hb) hb.textContent = totalDocs161() + ' informes y documentos';
    const hs = root.querySelector('.rep29-hero span'); if (hs) hs.textContent = 'Toque uno para elegir periodo o lote; el botón PDF lo descarga de una vez. Los que nacen en otras pantallas también están aquí, con el lugar donde se abren.';
    const cat = (typeof repSt !== 'undefined' && repSt.cat) || 'Todos';
    [...new Set(DOCS.map(x => x.cat))].forEach(c => { if (cat !== 'Todos' && cat !== c) return; const g = [...root.querySelectorAll('.rep29-g')].find(el => (el.querySelector('.rep29-gt') || {}).textContent === c); const l = g && g.querySelector('.rep29-l'); if (!l) return;
      l.insertAdjacentHTML('beforeend', DOCS.filter(x => x.cat === c).map(x => `<article class="rep-card rep29 doc161" data-doc="${x.id}" onclick="if(!event.target.closest('.rep-go'))abrirDoc161('${x.id}')"><span class="rep29-i"><svg><use href="#${x.ic}"/></svg></span><div class="rep29-t"><b>${esc(x.t)}</b><small>${esc(x.d)}</small><em class="doc161-donde">En ${esc(x.donde)}</em></div>
        <button class="rep-go rep29-go" onclick="event.stopPropagation();docGen161('${x.id}', this)" title="Generar PDF"><span>PDF</span></button></article>`).join('')); }); };

  /* ---------- Un solo aviso: si el informe no salió, no se anuncia como generado ---------- */
  const _gr = generarReporte; generarReporte = function (id, btn) { const r = REPORTES.find(x => x.id === id); if (!r) return; if (!window.jspdf && r.formato !== 'xlsx') return _gr.apply(this, arguments);
    const card = btn && btn.closest('.rep-card'); const p = {}; (r.p || []).forEach(k => { const s = card && card.querySelector('select[data-k="' + k + '"]'); p[k] = s ? s.value : (repSt.params[id + '.' + k] || (k === 'periodo' ? 'ult30' : (opcionesParam(k)[0] || [''])[0])); });
    const lbl = btn && (btn.querySelector('span') || btn.lastChild); const txt0 = lbl ? lbl.textContent : ''; if (btn) { btn.disabled = true; btn.classList.add('cargando'); if (lbl) lbl.textContent = '…'; }
    setTimeout(async () => { let err = false; const _t = toast; toast = function (m, k) { if (k === 'err') err = true; return _t.apply(this, arguments); };
      try { await r.fn(p); if (!err) _t((r.formato === 'xlsx' ? 'Archivo listo: ' : 'Informe generado: ') + r.t, 'ok'); }
      catch (e) { dlog('✗ reporte ' + id + ': ' + e.message, 'err'); if (!err) _t('No se pudo generar: ' + e.message, 'err'); }
      finally { toast = _t; if (btn) { btn.disabled = false; btn.classList.remove('cargando'); if (lbl) lbl.textContent = txt0; } } }, 30); };
})();
