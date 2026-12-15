/* ================= v107 · Firestore sin listas anidadas y propuestas del equipo de agentes =================
   1) Firestore rechaza listas dentro de listas (los puntos [[x, y], ...] de la forma de fincas y lotes). Antes de guardar,
      cada lista interna se envuelve como { __lista: [...] } y al leer se desenvuelve; los datos sin listas internas no cambian.
   2) En Hoy aparece la tarjeta «Propuestas del equipo» cuando la app guarda en Firebase. Los agentes solo proponen, con sus
      fuentes; aprobar o descartar es una decisión de la persona y el cambio lo hace ella en la app (por ejemplo, el pago). */
// Objeto simple de cualquier origen (no Timestamp, FieldValue ni otras clases de Firestore)
function fb107Plano(v) { if (!v || typeof v !== 'object') return false; const p = Object.getPrototypeOf(v); return p === null || Object.getPrototypeOf(p) === null; }
function fb107Cod(v) {
  if (Array.isArray(v)) return v.map(x => (Array.isArray(x) ? { __lista: fb107Cod(x) } : fb107Cod(x)));
  if (fb107Plano(v)) { const o = {}; for (const k of Object.keys(v)) o[k] = fb107Cod(v[k]); return o; }
  return v;
}
function fb107Dec(v) {
  if (Array.isArray(v)) return v.map(fb107Dec);
  if (fb107Plano(v)) {
    const k = Object.keys(v);
    if (k.length === 1 && k[0] === '__lista' && Array.isArray(v.__lista)) return fb107Dec(v.__lista);
    const o = {}; for (const c of k) o[c] = fb107Dec(v[c]); return o;
  }
  return v;
}
function fb107Snap(s) { return { id: s.id, exists: s.exists, ref: s.ref, metadata: s.metadata, data: () => (s.exists ? fb107Dec(s.data()) : undefined) }; }
function fb107Consulta(q) { const docs = q.docs.map(fb107Snap); return { docs, empty: q.empty, size: q.size, metadata: q.metadata, forEach: f => docs.forEach(f) }; }
function fb107Escucha(ref, envolver, a, b, c) {   // onSnapshot(siguiente, error) u onSnapshot(opciones, siguiente, error)
  return typeof a === 'function' ? ref.onSnapshot(s => a(envolver(s)), b) : ref.onSnapshot(a, s => b(envolver(s)), c);
}
function fb107Doc(ref) {
  return { id: ref.id, get: o => ref.get(o).then(fb107Snap), set: (d, o) => (o ? ref.set(fb107Cod(d), o) : ref.set(fb107Cod(d))),
    update: d => ref.update(fb107Cod(d)), delete: () => ref.delete(), onSnapshot: (a, b, c) => fb107Escucha(ref, fb107Snap, a, b, c) };
}
function fb107Col(ref) {
  return { id: ref.id, get: o => ref.get(o).then(fb107Consulta), doc: id => fb107Doc(ref.doc(id)), onSnapshot: (a, b, c) => fb107Escucha(ref, fb107Consulta, a, b, c) };
}

const EQ107 = { lista: [], ultima: null, escuchando: false, todas: false };
const EQ107_NIVEL = { rojo: ['Mueve dinero', 0], ambar: ['Para revisar', 1], verde: ['Para saber', 2] };
const EQ107_AGENTE = { personal: 'Personal y pagos', auditor: 'Auditor de datos' };
function eq107Activo() { return !!(FB104 && FB104.fs && FB104.user); }
function eq107Ruta(c) { return 'usuarios/' + FB104.user.uid + '/' + c; }
function eq107Escuchar() {
  if (EQ107.escuchando || !eq107Activo()) return;
  EQ107.escuchando = true;
  FB104.fs.collection(eq107Ruta('propuestas')).where('estado', '==', 'pendiente').onSnapshot(q => {
    EQ107.lista = q.docs.map(d => Object.assign({ id: d.id }, d.data()));
    eq107Pintar();
  }, e => dlog('✗ Propuestas del equipo: ' + ((e && e.message) || e), 'err'));
  FB104.fs.collection(eq107Ruta('ejecuciones')).orderBy('inicio', 'desc').limit(1).onSnapshot(q => {
    EQ107.ultima = q.empty ? null : q.docs[0].data(); eq107Pintar();
  }, () => {});
}
function eq107Fecha(ts) { try { const d = ts && ts.toDate ? ts.toDate() : null; return d ? fechaCorta(d.toISOString().slice(0, 10)) : ''; } catch (e) { return ''; } }
function eq107Fuentes(p) { const n = (p.fuentes || []).reduce((a, f) => a + ((f.ids && f.ids.length) || 1), 0); return n + (n === 1 ? ' registro' : ' registros') + ' de respaldo'; }
function eq107Pintar() {
  const host = document.getElementById('hoy-equipo'); if (!host) return;
  if (!eq107Activo()) { host.innerHTML = ''; return; }
  const L = EQ107.lista.slice().sort((a, b) => (EQ107_NIVEL[a.nivel] || [0, 3])[1] - (EQ107_NIVEL[b.nivel] || [0, 3])[1] || String(a.titulo).localeCompare(String(b.titulo), 'es'));
  const rev = EQ107.ultima ? eq107Fecha(EQ107.ultima.fin || EQ107.ultima.inicio) : '';
  if (!L.length) { host.innerHTML = rev ? `<div class="eq107-calma">El equipo revisó tus datos el ${esc(rev)} y no hay nada por decidir.</div>` : ''; return; }
  const ver = EQ107.todas ? L : L.slice(0, 4);
  host.innerHTML = `<div class="card eq107"><div class="title">Propuestas del equipo <span class="sub">${L.length} por decidir${rev ? ' · revisado el ' + esc(rev) : ''}</span></div>
    ${ver.map(p => { const nv = EQ107_NIVEL[p.nivel] || ['', 3]; return `<div class="eq107-fila" data-nivel="${esc(p.nivel)}">
      <div class="tx"><span class="eq107-nivel">${esc(nv[0])}</span><b>${esc(p.titulo)}</b><small>${esc(p.motivo || '')}</small>
        <small class="eq107-meta">${esc(EQ107_AGENTE[p.agente] || p.agente)} · ${esc(eq107Fuentes(p))}</small></div>
      <div class="eq107-acc">${p.accion && p.accion.vista ? `<button class="btn ghost small" onclick="eq107Abrir('${esc(p.id)}')">Abrir</button>` : ''}<button class="btn ghost small" onclick="eq107Decidir('${esc(p.id)}','rechazada')">Descartar</button><button class="btn primary small" onclick="eq107Decidir('${esc(p.id)}','aprobada')">Aprobar</button></div>
    </div>`; }).join('')}
    ${L.length > ver.length || EQ107.todas && L.length > 4 ? `<button class="btn ghost small eq107-mas" onclick="EQ107.todas=!EQ107.todas;eq107Pintar()">${EQ107.todas ? 'Ver menos' : 'Ver las ' + L.length}</button>` : ''}
  </div>`;
}
function eq107Abrir(id) {
  const p = EQ107.lista.find(x => x.id === id); if (!p || !p.accion) return; const a = p.accion;
  if (a.vista === 'liquidacion') { ir('panel'); if (a.trabajadorId) abrirModalPago(a.trabajadorId); return; }
  if (a.vista === 'registros') { ir('panel'); return; }
  if (VISTAS[a.vista]) ir(a.vista);
}
function eq107Decidir(id, estado) {
  const p = EQ107.lista.find(x => x.id === id); if (!p) return;
  const aprobar = estado === 'aprobada';
  const ayuda = aprobar
    ? (p.nivel === 'rojo' ? 'Queda anotado que lo vas a hacer. El pago o el cambio lo registras tú en la app, con su comprobante; el equipo no mueve dinero ni datos.' : 'Queda anotado que estás de acuerdo. El cambio lo haces tú en la app.')
    : 'La propuesta sale de tu lista y el equipo no la vuelve a abrir. Si el hallazgo cambia, propondrá algo nuevo.';
  openModal(`<h3>${aprobar ? 'Aprobar' : 'Descartar'}: ${esc(p.titulo)}</h3><p class="hint">${esc(ayuda)}</p>
    <label class="f">Nota (opcional)<input id="eq107-nota" maxlength="500" placeholder="${aprobar ? 'Por ejemplo: pago el viernes' : 'Por qué la descartas'}"></label>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="eq107Confirmar('${esc(id)}','${estado}')">${aprobar ? 'Aprobar' : 'Descartar'}</button></div>`);
}
async function eq107Confirmar(id, estado) {
  if (!eq107Activo()) return;
  const nota = ((document.getElementById('eq107-nota') || {}).value || '').trim().slice(0, 500);
  const cambio = { estado, decididaEn: firebase.firestore.FieldValue.serverTimestamp() }; if (nota) cambio.nota = nota;
  try { await FB104.fs.doc(eq107Ruta('propuestas/' + id)).update(cambio); closeModal(); toast(estado === 'aprobada' ? 'Propuesta aprobada' : 'Propuesta descartada'); }
  catch (e) { toast('No se pudo guardar la decisión: ' + ((e && e.message) || e), 'err'); }
}
const renderHoy106 = renderHoy;
renderHoy = function () { renderHoy106(); try { eq107Escuchar(); eq107Pintar(); } catch (e) { dlog('✗ Propuestas del equipo: ' + e.message, 'err'); } };
