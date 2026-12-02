/* ================= v61 · Diálogos propios y formularios que cuidan lo escrito =================
   1. Dentro de la app publicada, confirm() siempre responde «no» y prompt() siempre «nada». Por eso quitar una persona de
      la jornada, terminar un recorrido con plantas pendientes, anotar una observación de planta o borrar una finca
      candidata no funcionaban. Se reemplazan por un diálogo propio, que se ve por encima de cualquier ventana.
   2. Cerrar una ventana con cambios sin guardar (clic afuera o Esc) pregunta antes de perderlos.
   3. Fechas con atajos «Hoy» y «Ayer»; valores en pesos con su lectura en vivo ($2.420.000).
   4. Al guardar, los campos obligatorios vacíos se señalan en la propia ventana. */
function dialogo61(o) { return new Promise(res => { const d = document.createElement('div'); d.className = 'dlg61'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="dlg61-c"><h3>${esc(o.titulo || 'Confirmar')}</h3>${o.texto ? `<p>${esc(o.texto)}</p>` : ''}${o.campo != null ? `<textarea id="dlg61-t" rows="3" placeholder="${esc(o.ph || '')}">${esc(o.campo)}</textarea>` : ''}<div class="dlg61-a"><button type="button" class="btn ghost" data-r="0">${esc(o.no || 'Cancelar')}</button><button type="button" class="btn ${o.peligro ? 'danger61' : 'primary'}" data-r="1">${esc(o.si || 'Aceptar')}</button></div></div>`;
  document.body.appendChild(d); const t = d.querySelector('#dlg61-t'); const fin = r => { d.remove(); document.removeEventListener('keydown', k, true); res(o.campo != null ? (r ? t.value : null) : r); };
  const k = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(false); } else if (e.key === 'Enter' && !o.peligro && (!t || e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopImmediatePropagation(); fin(true); } };
  document.addEventListener('keydown', k, true); d.querySelectorAll('[data-r]').forEach(b => b.onclick = () => fin(b.dataset.r === '1')); d.onclick = e => { if (e.target === d) fin(false); };
  requestAnimationFrame(() => { d.classList.add('on'); (t || d.querySelector(o.peligro ? '[data-r="0"]' : '[data-r="1"]')).focus(); }); }); }

/* 1 · Los cuatro lugares que usaban confirm/prompt */
quitarPersona44 = (function (orig) { return async function (id) { const p = persona44(id); if (p && (p.pesadas || []).length) { const ok = await dialogo61({ titulo: 'Quitar a ' + p.nombre, texto: 'Se borran también sus ' + p.pesadas.length + ' pesada(s) de esta jornada.', si: 'Quitar', peligro: true }); if (!ok) return; p.pesadas = []; } return orig.call(this, id); }; })(quitarPersona44);
quitarCompra54 = async function () { if (!await dialogo61({ titulo: 'Eliminar finca candidata', texto: 'Se borra el estudio de factibilidad de esta finca. No se puede deshacer.', si: 'Eliminar', peligro: true })) return; climaConfig.compras54 = compras54().filter(x => x.id !== cp54.id); cp54.id = null; guardarEstado(); renderDisenos(); };
obs55 = async function (i) { const r = rec55(RC.id); const x = r.surcos[RC.s]; const t = await dialogo61({ titulo: 'Observación de ' + codSurco55(r, x.s, i + 1), campo: x.ob[i] || '', ph: 'Ej. tallo partido, planta joven, chupones…', si: 'Guardar' }); if (t == null) return; if (t.trim()) x.ob[i] = t.trim(); else delete x.ob[i]; guardarLuego55(); pintar55(true); };
(function () { const base = terminar55; terminar55 = async function () { const r = rec55(RC && RC.id); if (!r) return; const st = stats55(r); const pend = st.tot - (r.modo === 'medicion' ? st.med : st.hechas);
    if (pend > 0 && !(await dialogo61({ titulo: 'Quedan ' + num(pend) + ' plantas sin ' + (r.modo === 'medicion' ? 'medir' : 'marcar'), texto: 'Puede terminar ahora; las pendientes conservan su estado anterior. También puede seguir el recorrido otro día.', si: 'Terminar', no: 'Seguir recorriendo' }))) return;
    const c0 = window.confirm; window.confirm = () => true; try { return base.apply(this, arguments); } finally { window.confirm = c0; } }; })();

/* 2 · Cambios sin guardar */
let sucio61 = false;
function valores61() { const b = document.getElementById('modal-box'); return b ? [...b.querySelectorAll('input, select, textarea')].filter(x => x.type !== 'search').map(x => x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value).join('\u0001') : ''; }
let foto61 = '';
(function () { const _o = openModal; openModal = function () { sucio61 = false; const r = _o.apply(this, arguments); setTimeout(() => { foto61 = valores61(); }, 60); return r; }; const _c = closeModal; closeModal = function () { sucio61 = false; return _c.apply(this, arguments); };
  const marca = e => { if (e.isTrusted && e.target.closest && e.target.closest('#modal-box') && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'search') sucio61 = true; };
  document.addEventListener('input', marca, true); document.addEventListener('change', marca, true);
  const pregunta = async () => { if (await dialogo61({ titulo: 'Tiene cambios sin guardar', texto: 'Si cierra ahora, se pierde lo que escribió en esta ventana.', si: 'Descartar cambios', no: 'Seguir editando', peligro: true })) closeModal(); };
  const abierta = () => { const o = document.getElementById('modal-overlay'); return o && o.classList.contains('open'); };
  document.addEventListener('click', e => { const o = document.getElementById('modal-overlay'); if (e.target === o && sucio61 && valores61() !== foto61) { e.stopImmediatePropagation(); pregunta(); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierta() && sucio61 && valores61() !== foto61 && !document.querySelector('.dlg61')) { e.stopImmediatePropagation(); e.preventDefault(); pregunta(); } }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#modal-box .modal-actions .btn.ghost'); if (b && sucio61 && valores61() !== foto61 && /^\s*cancelar\s*$/i.test(b.textContent)) { e.stopImmediatePropagation(); e.preventDefault(); pregunta(); } }, true); })();

/* 3 · Atajos de fecha y lectura de pesos */
const MONEDA61 = /(\(\$\)|precio|valor|monto|costo|tarifa|bonificaci|descuento|anticipo|pr[eé]stamo|salario|pago|ingreso|gasto)/i;
const NO_MONEDA61 = /(kg|%|ha\b|cm|mm|horas|jornal|plantas|personas|trabajadores|factor|cantidad|unidades|und|días|dias|g\/|cargas)/i;
function mejorarCampos61(root) { (root || document).querySelectorAll('#modal-box input[type="date"], .j44 input[type="date"]').forEach(i => { if (i.dataset.f61) return; i.dataset.f61 = '1'; const lb = i.closest('label'); if (lb && /venc|hasta|fin\b|próxim|program/i.test(lb.textContent)) return; const w = document.createElement('span'); w.className = 'fch61';
    const pon = d => { i.value = d; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); };
    w.innerHTML = '<button type="button" data-d="0">Hoy</button><button type="button" data-d="-1">Ayer</button>'; w.querySelectorAll('button').forEach(b => b.onclick = () => pon(sumaDias46(hoyLocal(), +b.dataset.d))); i.insertAdjacentElement('afterend', w); });
  (root || document).querySelectorAll('#modal-box label.f').forEach(l => { const i = l.querySelector('input:not([type]), input[type="text"], input[type="number"]'); if (!i || i.dataset.m61) return; const t = (l.childNodes[0] && l.childNodes[0].textContent || l.textContent).trim();
    if (!MONEDA61.test(t) || NO_MONEDA61.test(t)) return; i.dataset.m61 = '1'; const s = document.createElement('small'); s.className = 'pes61'; l.appendChild(s);
    const lee = () => { const v = typeof nkg44 === 'function' ? nkg44(String(i.value).replace(/\.(?=\d{3}(\D|$))/g, '')) : parseFloat(i.value); s.textContent = isFinite(v) && v >= 1000 ? '$' + Math.round(v).toLocaleString('es-CO') : ''; }; i.addEventListener('input', lee); lee(); }); }

/* 4 · Obligatorios: al tocar «Guardar» con un campo marcado como requerido vacío */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#modal-box .modal-actions .btn.primary'); if (!b) return; const box = document.getElementById('modal-box');
  const vac = [...box.querySelectorAll('input[required], select[required], textarea[required]')].filter(x => !String(x.value || '').trim() && x.offsetParent); if (!vac.length) return;
  e.stopImmediatePropagation(); e.preventDefault(); vac.forEach(x => { const l = x.closest('label.f') || x; l.classList.add('falta61'); x.addEventListener('input', () => l.classList.remove('falta61'), { once: true }); }); vac[0].focus(); toast('Complete ' + (vac.length === 1 ? 'el campo marcado' : 'los ' + vac.length + ' campos marcados') + ' para guardar.', 'err'); }, true);
function requeridos61() { const box = document.getElementById('modal-box'); if (!box) return; box.querySelectorAll('label.f').forEach(l => { const t = (l.childNodes[0] && l.childNodes[0].textContent || '').trim(); if (!/\*$/.test(t)) return; const i = l.querySelector('input, select, textarea'); if (i && !i.required) { i.required = true; l.classList.add('req61'); } }); }

(function () { const m = document.getElementById('modal-box'); const go = () => { try { mejorarCampos61(); requeridos61(); } catch (e) {} };
  if (m) new MutationObserver(go).observe(m, { childList: true, subtree: true }); const j = new MutationObserver(go); setTimeout(() => j.observe(document.body, { childList: true }), 500); })();
