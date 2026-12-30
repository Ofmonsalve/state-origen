/* ================= v154 · Medir un lote, nuevo o existente, en tres toques =================
   Omar (30 dic) iba a medir un lote con el celular y crear o corregir un lote no era intuitivo: las herramientas
   existían (GPS esquina por esquina, caminando el borde, dibujar sobre la foto, importar de otro GPS) pero estaban
   repartidas. Ahora hay un solo asistente: elija el lote o «Lote nuevo», elija cómo medir y empiece. Se abre desde el
   menú Finca, desde Finca en vivo y desde el panel de cada lote. Las mediciones usan las mismas herramientas de siempre,
   así que el área y la forma se guardan igual que antes. */
let A154 = null;
const METODOS154 = [
  ['esq', 'Parado en cada esquina', 'Camine a cada esquina con el celular, toque «Marcar» y quédese quieto seis segundos', 'El más preciso con el GPS del teléfono'],
  ['and', 'Caminando todo el borde', 'Toque «Empezar» y recorra el lindero; se guarda un punto cada pocos metros', 'Para bordes curvos o con muchas vueltas'],
  ['dib', 'Dibujar sobre la foto', 'Toque las esquinas del lote sobre la foto aérea de la finca', 'Desde la casa, sin caminar'],
  ['otro', 'Desde otro GPS o un archivo', 'KML de Google Earth, GPX, GeoJSON o coordenadas escritas', 'Garmin, Avenza, QField o un topógrafo']];
function lotesFinca154() { try { const f = finca145() || (fincas || []).find(activo); return f ? (lotes || []).filter(l => activo(l) && l.fincaId === f.id) : []; } catch (e) { return []; } }
function asistLote154(id) { const fs = (fincas || []).filter(activo); if (!fs.length) { toast('Primero cree la finca.', 'err'); return; } try { cerrar117(); } catch (e) {}
  A154 = A154 && !id ? A154 : { lote: id || (lotesFinca154().length ? '' : 'nuevo'), metodo: 'esq', nombre: '', variedadId: '' }; if (id) A154.lote = id; pintarAsist154(); }
function pintarAsist154() { const a = A154; if (!a) return; const f = finca145() || (fincas || []).find(activo); const ls = lotesFinca154();
  const tarjeta = l => { const ha = (() => { try { return haLote145(f, l); } catch (e) { return n0(l.hectareas); } })(); const tiene = l.forma && l.forma.pts && l.forma.pts.length >= 3;
    return `<button type="button" role="radio" aria-checked="${a.lote === l.id}" class="a154-l ${a.lote === l.id ? 'on' : ''}" onclick="A154.lote='${l.id}';pintarAsist154()"><b>${esc(corto152(l))}</b><span>${esc(variedad152(l) || 'Sin variedad')} · ${nf145(ha, 2)} ha</span><small class="${tiene ? 'ok' : 'med'}">${tiene ? 'Forma medida' : 'Sin forma medida'}</small></button>`; };
  const sel = a.lote && a.lote !== 'nuevo' ? ls.find(l => l.id === a.lote) : null;
  openModal(`<div class="a154"><small class="a154-ey">Lotes · medir y guardar</small><h3>${a.lote === 'nuevo' ? 'Lote nuevo' : sel ? 'Medir ' + esc(corto152(sel)) : 'Medir un lote'}</h3>
    <p class="hint">${sel && sel.forma && sel.forma.pts && sel.forma.pts.length >= 3 ? 'La forma nueva reemplaza la que tiene; el área se calcula sola.' : 'El área, el perímetro y la altitud salen de la forma que mida.'}</p>
    <div class="a154-paso"><i>1</i><b>¿Qué lote?</b></div>
    <div class="a154-ls" role="radiogroup" aria-label="Lote">${ls.map(tarjeta).join('')}<button type="button" role="radio" aria-checked="${a.lote === 'nuevo'}" class="a154-l nuevo ${a.lote === 'nuevo' ? 'on' : ''}" onclick="A154.lote='nuevo';pintarAsist154()"><b>＋</b><span>Lote nuevo</span><small>Póngale nombre</small></button></div>
    ${a.lote === 'nuevo' ? `<div class="fgrid c2 a154-nuevo"><label class="f">Nombre del lote<input id="a154-n" placeholder="Ej. L03 La Ceiba" value="${esc(a.nombre)}" oninput="A154.nombre=this.value"></label>
      <label class="f">Variedad (opcional)<select id="a154-v" onchange="A154.variedadId=this.value"><option value="">Sin definir</option>${(variedades || []).map(v => `<option value="${v.id}" ${a.variedadId === v.id ? 'selected' : ''}>${esc(v.nombre)}</option>`).join('')}</select></label></div>` : ''}
    <div class="a154-paso"><i>2</i><b>¿Cómo lo mide?</b></div>
    <div class="a154-m" role="radiogroup" aria-label="Cómo medir">${METODOS154.map(([k, t, d, s]) => `<button type="button" role="radio" aria-checked="${a.metodo === k}" class="${a.metodo === k ? 'on' : ''}" onclick="A154.metodo='${k}';pintarAsist154()"><span class="a154-ic a154-${k}" aria-hidden="true"></span><span class="a154-tx"><b>${t}</b><span>${d}</span><small>${s}</small></span></button>`).join('')}</div>
    ${['esq', 'and'].includes(a.metodo) ? `<p class="a154-tip">Abra la app en el navegador del celular, active la ubicación y salga a cielo abierto. Si se cierra la ventana, el avance se recupera.</p>` : ''}
    <div class="modal-actions"><button class="btn ghost" onclick="A154=null;closeModal()">Cancelar</button><button class="btn primary" onclick="empezarAsist154()" ${a.lote ? '' : 'disabled'}>Empezar a medir</button></div></div>`);
  const box = document.getElementById('modal-box'); if (box) box.classList.add('a154-box'); }
function empezarAsist154() { const a = A154; if (!a || !a.lote) return; let l = null; const f = finca145() || (fincas || []).find(activo);
  if (a.lote === 'nuevo') { const nombre = String((document.getElementById('a154-n') || {}).value || a.nombre || '').trim(); if (!nombre) { toast('Escriba el nombre del lote.', 'err'); const e = document.getElementById('a154-n'); if (e) e.focus(); return; }
    if ((lotes || []).some(x => activo(x) && x.fincaId === f.id && String(x.nombre).toLowerCase() === nombre.toLowerCase())) { toast('Ya hay un lote con ese nombre en la finca.', 'err'); return; }
    l = { id: uid('l'), fincaId: f.id, nombre, variedadId: a.variedadId || '', hectareas: '', fechaSiembra: '', densidad: '', cedulaCatastral: '', altitud: '', nuevo110: true, creado: ahoraISO() }; lotes.push(l);
    try { registrarCambio('lote', l.id, l.nombre, 'Lote creado', 'Desde el asistente de medición'); } catch (e) {} }
  else l = (lotes || []).find(x => x.id === a.lote); if (!l) { toast('No se encontró el lote.', 'err'); return; }
  const m = a.metodo; A154 = null; mapaSt.fincaId = l.fincaId; mapaSt.loteId = l.id; mapaSt.sel = null; closeModal();
  if (m === 'esq' || m === 'and') { gps36('lote', l.id); if (m === 'and') try { modo36('caminar'); } catch (e) {} return; }
  abrirEditorForma('lote'); if (m === 'otro') try { efTab('archivo'); } catch (e) {} }
/* Puertas de entrada: menú Finca, Finca en vivo y el panel de cada lote */
function puertas154() { try {
  const ls = document.querySelector('#u117-ind .vf148-ls'); if (ls && !ls.parentElement.querySelector('.a154-acc')) ls.insertAdjacentHTML('afterend', `<div class="a154-acc"><button type="button" class="pri" onclick="asistLote154('nuevo')"><b>＋</b>Lote nuevo</button><button type="button" onclick="asistLote154()"><b>⌖</b>Medir o corregir un lote</button></div>`);
  const top = document.querySelector('#view-vivo .vv-top'); if (top) { const enLote = typeof VV145 !== 'undefined' && VV145.modo === 'lote' && VV145.loteId; const want = enLote ? 'lote:' + VV145.loteId : 'finca'; let b = top.querySelector('.a154-vv');
    if (!b || b.dataset.k !== want) { if (b) b.remove(); top.insertAdjacentHTML('beforeend', `<div class="a154-vv a154-acc" data-k="${want}">${enLote ? `<button type="button" class="pri" onclick="asistLote154('${VV145.loteId}')"><b>⌖</b>Medir de nuevo este lote</button>` : `<button type="button" class="pri" onclick="asistLote154()"><b>⌖</b>Medir un lote</button><button type="button" onclick="asistLote154('nuevo')"><b>＋</b>Lote nuevo</button>`}</div>`); } }
} catch (e) {} }
(function () { let t = 0; const go = () => { clearTimeout(t); t = setTimeout(puertas154, 120); }; try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); } catch (e) {} go(); })();
