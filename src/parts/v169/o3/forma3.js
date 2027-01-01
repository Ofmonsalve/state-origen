/* ---------- v169 · Formularios de primer nivel ----------
   Un solo motor para todos los registros de la app. Lo aprendido de los mejores:
   · Una cosa por paso (GOV.UK, Typeform): una pregunta corta y un protagonista grande.
   · El control según el dato (Baymard): números con teclado propio de teclas grandes, personas y lotes como tarjetas,
     fechas como Hoy / Ayer, opciones como filas que se tocan y avanzan solas.
   · Valores que ya vienen puestos (Stripe, Linear): lo último que usó, la fecha de hoy, la tarifa de siempre.
   · Validación al terminar el dato y no mientras escribe; el aviso se quita apenas se corrige; un visto cuando está bien.
   · Revisar antes de guardar (GOV.UK «Check answers», Apple Wallet): la cifra grande, cada respuesta con su «Cambiar»
     que vuelve al resumen, y un botón que dice lo que va a pasar.
   · Lo guarda la misma lógica de siempre: el motor llena el formulario de antes, sin que se vea, y lo manda guardar.
     Así ningún cálculo cambia (liquidación, costos, inventario, trazabilidad). */
const FM3 = { spec: null, i: 0, v: {}, vuelta: false, intento: false, piloto: false, hechos: {} };
const fm3e = v => e169(v);
const fm3Dia = iso => { const d = new Date(iso + 'T12:00:00'); return `${DIAS3[d.getDay()]} ${d.getDate()} ${E169.MES[d.getMonth()]}`; };
const fm3Iso = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fm3Pesos = v => '$' + Math.round(Number(v) || 0).toLocaleString('es-CO');
const fm3Num = (v, d) => (Number(v) || 0).toLocaleString('es-CO', { maximumFractionDigits: d == null ? 1 : d });
const fm3Ini = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const FM3IC = {
  x: '<path d="M6 6l12 12M18 6 6 18"/>', atras: '<path d="M15 18l-6-6 6-6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', borrar: '<path d="M9 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-6-6z"/><path d="M12 10l4 4M16 10l-4 4"/>',
  aviso: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.5"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  foto: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>', mas: '<path d="M12 5v14M5 12h14"/>'
};
const fm3Ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FM3IC[k] || ''}</svg>`;
function fm3Mem(id) { try { return JSON.parse(localStorage.getItem('so-fm3-' + id) || '{}'); } catch (e) { return {}; } }
function fm3Recordar(id, v, claves) { try { const m = fm3Mem(id); claves.forEach(k => { if (v[k] != null && v[k] !== '') m[k] = v[k]; }); localStorage.setItem('so-fm3-' + id, JSON.stringify(m)); } catch (e) {} }

/* ---------- abrir y pintar ---------- */
function abrirFM3(spec, pre) {
  FM3.spec = spec; FM3.i = 0; FM3.vuelta = false; FM3.intento = false; FM3.v = {}; const mem = fm3Mem(spec.id);
  spec.pasos.forEach(p => { if (p.def) { try { const d = p.def(FM3.v, mem); if (d !== undefined) FM3.v[p.k] = d; } catch (e) {} } });
  Object.assign(FM3.v, pre || {});
  let el = document.getElementById('fm3'); if (!el) { el = document.createElement('div'); el.id = 'fm3'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  document.documentElement.classList.add('fm3-abierto'); try { cerrarBandeja3(); } catch (e) {} toque3(8);
  const arr = pasosFM3(); const pr = arr.findIndex(p => !p.saltar || !p.saltar(FM3.v)); FM3.i = Math.max(0, pr); pintarFM3('entra');
}
function cerrarFM3() { document.documentElement.classList.remove('fm3-abierto', 'fm3-piloto'); const el = document.getElementById('fm3'); if (el) el.innerHTML = ''; FM3.spec = null; }
function pasosFM3() { const S = FM3.spec; return S.pasos.filter(p => !p.cuando || p.cuando(FM3.v)); }
function pasoFM3() { const L = pasosFM3(); return FM3.i >= L.length ? null : L[FM3.i]; }
function errorFM3(p) { if (!p) return ''; const v = FM3.v[p.k]; if (p.opcional && (v == null || v === '')) return ''; if (!p.opcional && (v == null || v === '' || (p.tipo === 'num' || p.tipo === 'dinero') && !(Number(v) > 0) && !p.cero)) return p.falta || 'Falta este dato.'; if (p.val) { try { return p.val(v, FM3.v) || ''; } catch (e) { return ''; } } return ''; }
function pintarFM3(anim) {
  const S = FM3.spec, el = document.getElementById('fm3'); if (!S || !el) return; const L = pasosFM3(); const n = L.length; const p = pasoFM3(); const resumen = !p;
  const barra = L.map((q, j) => `<i class="${j < FM3.i ? 'lleno' : j === FM3.i ? 'ahora' : ''}"></i>`).join('') + `<i class="${resumen ? 'ahora' : ''}"></i>`;
  const sig = resumen ? null : (L[FM3.i + 1] || { n: 'Revisar' });
  const err = resumen ? '' : errorFM3(p); const verErr = err && (FM3.intento || p._tocado);
  const cuerpo = resumen ? resumenFM3() : `<h2 class="fm3-q">${fm3e(typeof p.q === 'function' ? p.q(FM3.v) : p.q)}</h2>${p.ayuda ? `<p class="fm3-ayuda">${fm3e(typeof p.ayuda === 'function' ? p.ayuda(FM3.v) : p.ayuda)}</p>` : ''}
    <div class="fm3-prot fm3-${p.tipo}">${controlFM3(p)}</div>
    <p class="fm3-error" role="alert" ${verErr ? '' : 'hidden'}>${fm3Ic('aviso')}<span>${fm3e(err)}</span></p>`;
  const pie = resumen ? `<div class="fm3-pie"><button type="button" class="fm3-atras" onclick="atrasFM3()" aria-label="Atrás">${fm3Ic('atras')}</button><button type="button" class="fm3-sig fm3-guardar" onclick="guardarFM3()"><b>${fm3e(S.accion(FM3.v))}</b></button></div>`
    : `<div class="fm3-pie">${FM3.i > 0 ? `<button type="button" class="fm3-atras" onclick="atrasFM3()" aria-label="Atrás">${fm3Ic('atras')}</button>` : ''}${p.opcional && (FM3.v[p.k] == null || FM3.v[p.k] === '') ? `<button type="button" class="fm3-sig fm3-omitir" onclick="sigFM3()"><small>Sin este dato</small><b>${fm3e(FM3.vuelta ? 'Volver al resumen' : sig.n)}</b></button>` : `<button type="button" class="fm3-sig ${err ? 'apagado' : ''}" onclick="sigFM3()"><small>${FM3.vuelta ? 'Listo' : 'Siguiente'}</small><b>${fm3e(FM3.vuelta ? 'Volver al resumen' : sig.n)}</b></button>`}</div>`;
  el.className = 'fm3 ' + (anim ? 'fm3-' + anim : '') + (resumen ? ' fm3-esresumen' : '');
  el.innerHTML = `<div class="fm3-cab"><button type="button" class="fm3-x" onclick="cerrarFM3()" aria-label="Cerrar">${fm3Ic('x')}</button><div class="fm3-ctx"><b>${fm3e(S.titulo)}</b><span>${fm3e(S.contexto ? S.contexto(FM3.v) : nomFinca3())}</span></div><span class="fm3-n">${resumen ? 'Revisar' : (FM3.i + 1) + ' de ' + n}</span></div>
    <div class="fm3-barra">${barra}</div><div class="fm3-cuerpo">${cuerpo}</div>${pie}`;
  if (!resumen && p.tipo === 'lote') setTimeout(() => el.querySelectorAll('.fm3-lote .mq3').forEach(m => { try { ponerMaqueta3(m, false, { lote: m.dataset.lote, w: 420, el: .9 }); } catch (e) {} }), 20);
  if (!resumen && p.tipo === 'texto') setTimeout(() => { const t = el.querySelector('.fm3-texto input'); if (t && !matchMedia('(pointer:coarse)').matches) t.focus(); }, 60);
  if (resumen && S.lote3D) setTimeout(() => el.querySelectorAll('.fm3-res .mq3').forEach(m => { try { ponerMaqueta3(m, false, { lote: m.dataset.lote, w: 420, el: .9 }); } catch (e) {} }), 20);
}
function vivoFM3() { const p = pasoFM3(); if (!p) return; const el = document.getElementById('fm3'); const err = errorFM3(p); const b = el.querySelector('.fm3-pie .fm3-sig'); if (b) b.classList.toggle('apagado', !!err);
  const e = el.querySelector('.fm3-error'); if (e) { if (!err) e.hidden = true; else if (FM3.intento || p._tocado) { e.hidden = false; e.querySelector('span').textContent = err; } }
  const v = el.querySelector('.fm3-vista'); if (v && p.vista) v.innerHTML = p.vista(FM3.v) || ''; }

/* ---------- controles ---------- */
function controlFM3(p) {
  const v = FM3.v[p.k]; const opts = p.opts ? p.opts(FM3.v) : [];
  if (p.tipo === 'persona') {
    const lista = opts.map(o => `<button type="button" class="fm3-per ${o.v === v ? 'on' : ''}" onclick="elegirFM3('${p.k}','${fm3e(o.v)}')"><i>${fm3e(fm3Ini(o.t))}</i><span><b>${fm3e(o.t)}</b>${o.s ? `<small>${fm3e(o.s)}</small>` : ''}</span>${o.v === v ? `<em>${fm3Ic('ok')}</em>` : ''}</button>`).join('');
    return `${opts.length > 8 ? `<label class="fm3-busca">${fm3Ic('buscar')}<input type="search" placeholder="Buscar por nombre" oninput="filtrarFM3(this.value)"></label>` : ''}<div class="fm3-pers">${lista}</div>`;
  }
  if (p.tipo === 'lote') return `<div class="fm3-lotes">${opts.map(o => `<button type="button" class="fm3-lote ${o.v === v ? 'on' : ''}" onclick="elegirFM3('${p.k}','${fm3e(o.v)}')">${o.mq ? `<div class="mq3" data-lote="${fm3e(o.v)}"></div>` : '<div class="fm3-lote-gen"></div>'}<span><b>${fm3e(o.c)}</b><small>${fm3e(o.s || '')}</small></span>${o.v === v ? `<em>${fm3Ic('ok')}</em>` : ''}</button>`).join('')}</div>`;
  if (p.tipo === 'opcion') return `<div class="fm3-ops">${opts.map(o => `<button type="button" class="fm3-op ${String(o.v) === String(v) ? 'on' : ''}" onclick="elegirFM3('${p.k}','${fm3e(o.v)}')"><span><b>${fm3e(o.t)}</b>${o.s ? `<small>${fm3e(o.s)}</small>` : ''}</span><em></em></button>`).join('')}</div>`;
  if (p.tipo === 'fecha') {
    const d = [0, 1, 2].map(n => ({ iso: fm3Iso(n), t: ['Hoy', 'Ayer', 'Anteayer'][n] })); const otra = v && !d.some(x => x.iso === v);
    return `<div class="fm3-dias">${d.map(x => { const D = new Date(x.iso + 'T12:00:00'); return `<button type="button" class="fm3-dia ${x.iso === v ? 'on' : ''}" onclick="elegirFM3('${p.k}','${x.iso}')"><small>${x.t}</small><b>${D.getDate()}</b><span>${DIAS3[D.getDay()]} · ${E169.MES[D.getMonth()]}</span></button>`; }).join('')}</div>
      <label class="fm3-otra ${otra ? 'on' : ''}">${fm3Ic('cal')}<span>${otra ? fm3e(fm3Dia(v)) : 'Otra fecha'}</span><input type="date" data-fh159="1" data-f61="1" value="${fm3e(v || '')}" max="${p.futuro ? '' : fm3Iso(0)}" onchange="elegirFM3('${p.k}',this.value,1)"></label>`;
  }
  if (p.tipo === 'num' || p.tipo === 'dinero') {
    const s = FM3.txt != null && FM3.txtK === p.k ? FM3.txt : (v == null || v === '' ? '' : String(v).replace('.', ','));
    const ver = p.tipo === 'dinero' ? (s ? '$' + Number(s.replace(',', '.')).toLocaleString('es-CO', { maximumFractionDigits: 0 }) : '$0') : (s || '0');
    const rap = p.rapido ? p.rapido(FM3.v) : [];
    return `<div class="fm3-cifra ${s ? '' : 'vacia'}"><b>${fm3e(ver)}</b>${p.unidad ? `<span>${fm3e(p.unidad)}</span>` : ''}</div><div class="fm3-vista">${p.vista ? p.vista(FM3.v) || '' : ''}</div>
      ${rap.length ? `<div class="fm3-rap">${rap.map(r => `<button type="button" onclick="rapidoFM3('${p.k}',${Number(r.v)})" class="${Number(r.v) === Number(v) ? 'on' : ''}">${fm3e(r.t || (p.tipo === 'dinero' ? fm3Pesos(r.v) : fm3Num(r.v)))}</button>`).join('')}</div>` : ''}
      <div class="fm3-teclas">${['1', '2', '3', '4', '5', '6', '7', '8', '9', p.dec ? ',' : (p.tipo === 'dinero' ? '000' : ''), '0', '⌫'].map(k => k ? `<button type="button" onclick="teclaFM3('${k}')" ${k === '⌫' ? 'aria-label="Borrar"' : ''}>${k === '⌫' ? fm3Ic('borrar') : k}</button>` : '<span></span>').join('')}</div>`;
  }
  if (p.tipo === 'texto') { const sug = p.sug ? p.sug(FM3.v) : [];
    return `<input class="fm3-campo" type="${p.tel ? 'tel' : 'text'}" ${p.tel ? 'inputmode="tel"' : p.cedula ? 'inputmode="numeric"' : ''} autocomplete="off" autocapitalize="${p.mayus ? 'words' : 'sentences'}" value="${fm3e(v || '')}" placeholder="${fm3e(p.ph || '')}" oninput="FM3.v['${p.k}']=this.value;vivoFM3()" onblur="FM3.v['${p.k}']=this.value.trim();pasoFM3()._tocado=1;vivoFM3()" onkeydown="if(event.key==='Enter'){event.preventDefault();sigFM3()}">
      ${sug.length ? `<div class="fm3-sug">${sug.map(x => `<button type="button" onclick="sugFM3('${p.k}',this.textContent)">${fm3e(x)}</button>`).join('')}</div>` : ''}<div class="fm3-vista">${p.vista ? p.vista(FM3.v) || '' : ''}</div>`; }
  if (p.tipo === 'sino') return `<div class="fm3-ops dos">${[[true, p.si || 'Sí'], [false, p.no || 'No']].map(([b, t]) => `<button type="button" class="fm3-op ${v === b ? 'on' : ''}" onclick="elegirFM3('${p.k}',${b})"><span><b>${fm3e(t)}</b></span><em></em></button>`).join('')}</div>`;
  if (p.tipo === 'vista') return p.html ? p.html(FM3.v) : '';
  return '';
}
function filtrarFM3(q) { const n = normalizar(q); document.querySelectorAll('#fm3 .fm3-per').forEach(b => { b.hidden = !!n && !normalizar(b.textContent).includes(n); }); }
function elegirFM3(k, val, otra) { const p = pasoFM3(); if (!p) return; if (val === 'true') val = true; else if (val === 'false') val = false; FM3.v[k] = val; p._tocado = 1; toque3(6);
  if (p.al) try { p.al(val, FM3.v); } catch (e) {}
  pintarFM3(); if (!errorFM3(p) && !p.sinAvance) setTimeout(() => { if (pasoFM3() === p) sigFM3(); }, otra ? 120 : 200); }
function sugFM3(k, t) { FM3.v[k] = t; const i = document.querySelector('#fm3 .fm3-campo'); if (i) i.value = t; pasoFM3()._tocado = 1; vivoFM3(); toque3(6); }
function rapidoFM3(k, n) { FM3.v[k] = n; FM3.txt = null; pasoFM3()._tocado = 1; toque3(6); pintarFM3(); }
function teclaFM3(k) { const p = pasoFM3(); if (!p) return; let s = FM3.txt != null && FM3.txtK === p.k ? FM3.txt : (FM3.v[p.k] == null || FM3.v[p.k] === '' ? '' : String(FM3.v[p.k]).replace('.', ','));
  if (k === '⌫') s = s.slice(0, -1); else if (k === ',') { if (!s.includes(',')) s = (s || '0') + ','; } else if (k === '000') { if (s) s += '000'; } else { if (s === '0') s = ''; const [e, d] = s.split(','); if (d != null && d.length >= (p.dec || 1)) return; if ((e || '').length >= (p.max || 9) && d == null) return; s += k; }
  FM3.txt = s; FM3.txtK = p.k; const n = s === '' || s === ',' ? '' : Number(s.replace(',', '.')); FM3.v[p.k] = n; toque3(4);
  if (p.completo && String(Math.trunc(n)).length >= p.completo) p._tocado = 1;
  const el = document.querySelector('#fm3 .fm3-cifra'); if (el) { el.classList.toggle('vacia', !s); el.querySelector('b').textContent = p.tipo === 'dinero' ? (s ? '$' + Number(s.replace(',', '.')).toLocaleString('es-CO', { maximumFractionDigits: 0 }) : '$0') : (s || '0'); }
  document.querySelectorAll('#fm3 .fm3-rap button').forEach(b => b.classList.remove('on')); vivoFM3(); }
function sigFM3() { const p = pasoFM3(); if (!p) return; const c = document.querySelector('#fm3 .fm3-campo'); if (c) FM3.v[p.k] = c.value.trim();
  const err = errorFM3(p); if (err) { FM3.intento = true; p._tocado = 1; vivoFM3(); toque3(20); const e = document.querySelector('#fm3 .fm3-error'); if (e) { e.classList.remove('sacude'); void e.offsetWidth; e.classList.add('sacude'); } return; }
  FM3.intento = false; FM3.txt = null; if (p.al) try { p.al(FM3.v[p.k], FM3.v); } catch (e) {}
  const L = pasosFM3(); if (FM3.vuelta) { FM3.i = L.length; FM3.vuelta = false; } else { let j = FM3.i + 1; while (j < L.length && L[j].saltar && L[j].saltar(FM3.v)) j++; FM3.i = j; }
  pintarFM3('adelante'); try { document.querySelector('#fm3 .fm3-cuerpo').scrollTop = 0; } catch (e) {} }
function atrasFM3() { FM3.txt = null; FM3.intento = false; if (FM3.i <= 0) return cerrarFM3(); FM3.vuelta = false; FM3.i--; const L = pasosFM3(); while (FM3.i > 0 && L[FM3.i].saltar && L[FM3.i].saltar(FM3.v)) FM3.i--; pintarFM3('atras'); }
function cambiarFM3(k) { const L = pasosFM3(); const j = L.findIndex(p => p.k === k); if (j < 0) return; FM3.i = j; FM3.vuelta = true; FM3.txt = null; pintarFM3('atras'); }

/* ---------- revisar y guardar ---------- */
function resumenFM3() { const S = FM3.spec, v = FM3.v; const R = S.resumen(v);
  const filas = pasosFM3().filter(p => !p.noResumen).map(p => { const val = v[p.k]; const t = p.fmt ? p.fmt(val, v) : (val == null || val === '' ? '' : String(val)); return `<div class="fm3-fila"><span>${fm3e(p.n)}</span><b class="${t ? '' : 'nada'}">${fm3e(t || 'Sin este dato')}</b><button type="button" onclick="cambiarFM3('${p.k}')">Cambiar</button></div>`; }).join('');
  return `<div class="fm3-res"><p class="fm3-pre">${fm3e(R.pre || 'Revise antes de guardar')}</p><div class="fm3-cifra grande ${/[a-zñáéíóú]{3}/i.test(String(R.grande)) && !/\d/.test(String(R.grande)) ? 'texto' : String(R.grande).length > 8 ? 'larga' : ''}"><b>${fm3e(R.grande)}</b>${R.unidad ? `<span>${fm3e(R.unidad)}</span>` : ''}</div>${R.frase ? `<p class="fm3-frase">${fm3e(R.frase)}</p>` : ''}
    ${S.lote3D && v[S.lote3D] ? `<div class="mq3 fm3-mq" data-lote="${fm3e(v[S.lote3D])}"></div>` : ''}${R.extra || ''}<div class="fm3-filas vidrio3">${filas}</div>${R.nota ? `<p class="fm3-nota">${fm3e(R.nota)}</p>` : ''}<p class="fm3-error" role="alert" hidden>${fm3Ic('aviso')}<span></span></p></div>`; }
function guardarFM3() { const S = FM3.spec; if (!S) return; const v = FM3.v; const errs = []; const _a = window.alert, _t = window.toast;
  FM3.piloto = true; document.documentElement.classList.add('fm3-piloto');
  window.alert = m => errs.push(String(m)); try { toast = function (m, t) { if (t === 'err') errs.push(String(m).replace(/<[^>]+>/g, '')); else return _t.apply(this, arguments); }; } catch (e) {}
  let ok = false; try { ok = S.guardar(v) !== false; } catch (e) { errs.push('No se pudo guardar: ' + e.message); }
  window.alert = _a; try { toast = _t; } catch (e) {} FM3.piloto = false;
  if (errs.length || !ok) { try { if (!S.dejarAbierto) closeModal(); } catch (e) {} document.documentElement.classList.remove('fm3-piloto'); const e = document.querySelector('#fm3 .fm3-res .fm3-error'); if (e) { e.hidden = false; e.querySelector('span').textContent = errs[0] || 'No se pudo guardar.'; } toque3(30); return; }
  try { const mo = document.querySelector('.modal-overlay.open'); if (mo && !S.dejarAbierto) closeModal(); } catch (e) {}
  document.documentElement.classList.remove('fm3-piloto'); fm3Recordar(S.id, v, S.recordar || []); toque3([12, 40, 12]);
  if (S.despues === 'cerrar') return cerrarFM3(); hechoFM3(); }
function hechoFM3() { const S = FM3.spec, el = document.getElementById('fm3'); const R = S.hecho ? S.hecho(FM3.v) : { t: 'Guardado', s: '' };
  el.className = 'fm3 fm3-hecho'; el.innerHTML = `<div class="fm3-fin"><div class="fm3-visto">${fm3Ic('ok')}</div><h2>${fm3e(R.t)}</h2>${R.s ? `<p>${fm3e(R.s)}</p>` : ''}</div>
    <div class="fm3-pie"><button type="button" class="fm3-sig fm3-otro" onclick="otroFM3()"><b>${fm3e(S.otro || 'Registrar otro')}</b></button><button type="button" class="fm3-sig" onclick="cerrarFM3()"><b>Listo</b></button></div>`;
  try { if (typeof pintar3 === 'function') pintar3(); } catch (e) {} }
function otroFM3() { const S = FM3.spec; const guardo = {}; (S.repetir || []).forEach(k => guardo[k] = FM3.v[k]); abrirFM3(S, guardo); }
function llenarFM3(mapa) { Object.entries(mapa).forEach(([id, val]) => { const e = document.getElementById(id); if (!e || val === undefined) return; if (e.type === 'checkbox') e.checked = !!val; else e.value = val == null ? '' : val; ['input', 'change'].forEach(t => { try { e.dispatchEvent(new Event(t, { bubbles: true })); } catch (x) {} }); }); }
addEventListener('keydown', ev => { if (!document.documentElement.classList.contains('fm3-abierto') || !FM3.spec) return; const p = pasoFM3();
  if (ev.key === 'Escape') { ev.preventDefault(); return atrasFM3(); }
  if (p && (p.tipo === 'num' || p.tipo === 'dinero')) { if (/^[0-9]$/.test(ev.key)) { ev.preventDefault(); teclaFM3(ev.key); } else if (ev.key === 'Backspace') { ev.preventDefault(); teclaFM3('⌫'); } else if (ev.key === ',' || ev.key === '.') { ev.preventDefault(); if (p.dec) teclaFM3(','); } else if (ev.key === 'Enter') { ev.preventDefault(); sigFM3(); } }
  else if (!p && ev.key === 'Enter' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); guardarFM3(); } });

/* ---------- piezas comunes ---------- */
const fm3Lotes = conGen => { let L = []; try { L = lotesActivos(); } catch (e) {} const vs = {}; try { (variedades || []).forEach(x => vs[x.id] = x.nombre); } catch (e) {}
  const o = L.map(l => ({ v: l.id, c: corto152(l), mq: true, s: [vs[l.variedadId], n0(l.hectareas) ? fm3Num(n0(l.hectareas), 2).replace(/^0/, '0') + ' ha' : '', n0(l.plantas) ? fm3Num(l.plantas, 0) + ' plantas' : ''].filter(Boolean).join(' · ') }));
  return conGen ? [{ v: '', c: 'Toda la finca', s: 'Sin lote: se reparte entre todos', mq: false }].concat(o) : o; };
const fm3NomLote = id => { if (!id) return 'Toda la finca'; try { const l = lotes.find(x => x.id === id); return l ? corto152(l) + ' · ' + l.nombre : id; } catch (e) { return id; } };
const fm3LoteDef = mem => { try { const L = lotesActivos(); if (mem && mem.lote && L.some(l => l.id === mem.lote)) return mem.lote; return L.length === 1 ? L[0].id : undefined; } catch (e) { return undefined; } };
const pasoFecha3 = (q, n) => ({ k: 'fecha', n: n || 'Fecha', tipo: 'fecha', q: q || '¿Qué día?', def: () => fm3Iso(0), fmt: x => x === fm3Iso(0) ? 'Hoy · ' + fm3Dia(x) : fm3Dia(x) });
const pasoLote3 = (q, conGen) => ({ k: 'lote', n: 'Lote', tipo: 'lote', q: q || '¿En qué lote?', opts: () => fm3Lotes(conGen), def: (v, m) => fm3LoteDef(m), fmt: fm3NomLote, opcional: !!conGen, cero: !!conGen });

/* ---------- los formularios ---------- */
const FORMAS3 = {};
FORMAS3.anticipo = {
  id: 'anticipo', titulo: 'Anticipo o descuento', recordar: ['medio'], repetir: ['tipo', 'fecha'],
  pasos: [
    { k: 'tid', n: 'Persona', tipo: 'persona', q: '¿A quién?', opts: () => trabajadores.filter(t => t.activo !== false).map(t => { let d = 0; try { d = deudaPrestamos(t.id); } catch (e) {} return { v: t.id, t: t.nombre, s: d > 0.5 ? 'Debe ' + fm3Pesos(d) + ' de préstamos' : (t.codigo || '') }; }), fmt: x => nombreTrabajador(x) },
    { k: 'tipo', n: 'Tipo', tipo: 'opcion', q: '¿Qué le va a registrar?', def: () => 'Anticipo', fmt: x => x,
      opts: () => [{ v: 'Anticipo', t: 'Anticipo', s: 'Plata que se le entrega hoy y se resta del próximo pago' }, { v: 'Préstamo', t: 'Préstamo', s: 'Se cobra en cuotas que la liquidación propone cada semana' }, { v: 'Cuota préstamo', t: 'Cuota de un préstamo', s: 'Abono de lo que ya debe' }, { v: 'Descuento', t: 'Descuento', s: 'Se resta del próximo pago' }, { v: 'Bonificación', t: 'Bonificación', s: 'Se suma al próximo pago' }] },
    { k: 'valor', n: 'Valor', tipo: 'dinero', q: v => v.tipo === 'Bonificación' ? '¿De cuánto es la bonificación?' : '¿Por cuánto?', max: 9, falta: 'Escriba el valor.',
      rapido: () => [20000, 50000, 100000, 200000].map(x => ({ v: x })),
      val: (x, v) => { if (v.tipo === 'Cuota préstamo') { let d = 0; try { d = deudaPrestamos(v.tid); } catch (e) {} if (x > d + 0.5) return 'La cuota supera lo que debe: ' + fm3Pesos(d) + '.'; } return ''; },
      vista: v => { if (v.tipo === 'Cuota préstamo') { let d = 0; try { d = deudaPrestamos(v.tid); } catch (e) {} return 'Debe ' + fm3Pesos(d); } return ''; }, fmt: x => fm3Pesos(x) },
    { k: 'cuotas', n: 'Cuotas', tipo: 'num', q: '¿En cuántas semanas lo paga?', unidad: 'semanas', cuando: v => v.tipo === 'Préstamo', def: () => 2, max: 2, rapido: () => [1, 2, 3, 4, 6, 8].map(x => ({ v: x, t: x + (x === 1 ? ' semana' : ' sem') })),
      vista: v => v.valor && v.cuotas ? 'Cuota semanal de ' + fm3Pesos(v.valor / v.cuotas) : '', fmt: x => x + (x == 1 ? ' semana' : ' semanas') },
    { k: 'medio', n: 'Se entregó por', tipo: 'opcion', q: '¿De dónde salió la plata?', cuando: v => ['Anticipo', 'Préstamo'].includes(v.tipo), def: (v, m) => m.medio || 'Caja', opts: () => MEDIOS_PAGO.map(x => ({ v: x, t: x, s: x === 'Caja' ? 'Efectivo de la finca' : 'Transferencia o consignación' })), fmt: x => x },
    pasoFecha3('¿Qué día?'),
    { k: 'motivo', n: 'Concepto', tipo: 'texto', q: '¿Por qué?', ayuda: 'Queda en el comprobante y en la tirilla de la persona.', opcional: true, sug: v => ({ Anticipo: ['A cuenta de la semana', 'Para el mercado', 'Para el transporte'], Préstamo: ['Calamidad', 'Arreglo de la casa'], Descuento: ['Herramienta perdida', 'Comida'], Bonificación: ['Buena calidad de cereza', 'Meta de la semana'] }[v.tipo] || []), ph: 'Escriba o toque una idea' }
  ],
  resumen: v => ({ pre: v.tipo === 'Bonificación' ? 'Se suma al próximo pago' : v.tipo === 'Préstamo' ? 'Préstamo en ' + v.cuotas + ' cuotas' : 'Se resta del próximo pago', grande: fm3Pesos(v.valor), frase: v.tipo + ' para ' + nombreTrabajador(v.tid) + (v.tipo === 'Préstamo' ? ', cuota de ' + fm3Pesos(v.valor / (v.cuotas || 1)) + ' cada semana' : '') + '.' }),
  accion: v => 'Guardar ' + v.tipo.toLowerCase() + ' de ' + fm3Pesos(v.valor),
  guardar: v => { abrirMovimiento22(v.tid); llenarFM3({ 'mv-p': v.tid, 'mv-f': v.fecha, 'mv-t': v.tipo }); llenarFM3({ 'mv-v': v.valor, 'mv-c': v.cuotas || 1, 'mv-m': v.medio || 'Caja', 'mv-o': v.motivo || '' }); guardarMov22(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => ({ t: v.tipo + ' guardado', s: fm3Pesos(v.valor) + ' · ' + nombreTrabajador(v.tid) + '. Ya aparece en su próxima liquidación.' }), otro: 'Registrar otro'
};
const fm3Cat = c => { try { return [...CATEG_EGRESO, ...CATEG_INGRESO, ['1520', 'Maquinaria y equipo'], ['1516', 'Construcciones'], ['1540', 'Vehículos'], ['1580', 'Siembra o renovación'], ['1504', 'Terrenos']].find(x => x[0] === c)[1]; } catch (e) { return c; } };
const fm3Adivina = t => { const s = normalizar(t || ''); const R = [[/(fertiliz|abono|urea|dap|17-6|kcl|cal |agricola|fungicid|insectic|herbicid|glifos|bulto)/, '1405'], [/(jornal|guadan|plateo|limpia|desyerb)/, '7210'], [/(gasolin|acpm|combust|machete|guadana|herramient|repuesto|mantenim)/, '7315'], [/(secad|lena|energia del beneficio|despulp|tolva)/, '7320'], [/(predial|impuesto|industria y comercio)/, '5115'], [/(energia|luz|agua|internet|contador|celular)/, '5135'], [/(flete|transporte|acarreo|viaje)/, '5235'], [/(banco|4x1000|cuota de manejo|comision)/, '5305'], [/(salud|pension|arl|prestacion)/, '2610'], [/(casa|pintura|techo)/, '5145']];
  const r = R.find(x => x[0].test(s)); return r ? r[1] : null; };
FORMAS3.gasto = {
  id: 'gasto', titulo: 'Compra o gasto', recordar: ['medio', 'cuenta'], repetir: ['tipo', 'fecha', 'medio'],
  pasos: [
    { k: 'tipo', n: 'Movimiento', tipo: 'opcion', q: '¿Qué va a registrar?', def: () => 'egreso', fmt: x => TIPOS_MOV[x], opts: () => [['egreso', 'Compra o gasto', 'Insumos, jornales, servicios, impuestos'], ['ingreso', 'Otro ingreso', 'Subsidios, arriendos, venta de pasilla'], ['inversion', 'Inversión o siembra', 'Maquinaria, construcción, renovación'], ['traslado', 'Traslado entre caja y banco', 'Plata que cambia de lugar'], ['prestamo', 'Préstamo recibido', 'Plata que entra y se debe'], ['abono', 'Abono a un préstamo', 'Con los intereses que tenga'], ['aporte', 'Aporte del propietario', 'Plata suya que entra a la finca'], ['retiro', 'Retiro del propietario', 'Plata de la finca para usted']].map(([v, t, s]) => ({ v, t, s })) },
    { k: 'valor', n: 'Valor', tipo: 'dinero', q: '¿Cuánto fue?', falta: 'Escriba el valor.', rapido: () => [50000, 100000, 200000, 500000].map(x => ({ v: x })), fmt: x => fm3Pesos(x) },
    { k: 'concepto', n: 'Concepto', tipo: 'texto', q: v => v.tipo === 'traslado' ? '¿Por qué se movió?' : '¿En qué se gastó?', ph: 'Ej. 4 bultos de 17-6-18-2', opcional: true,
      sug: v => { try { return [...new Set(movimientos.filter(m => m.tipo === v.tipo && m.concepto).slice(-30).reverse().map(m => m.concepto))].slice(0, 5); } catch (e) { return []; } },
      al: (t, v) => { if (v.tipo === 'egreso') { const c = fm3Adivina(t); if (c) v.cuenta = c; } }, vista: v => { const c = v.tipo === 'egreso' && fm3Adivina(v.concepto); return c ? 'Lo guardo en ' + fm3Cat(c).split(' (')[0].toLowerCase() : ''; } },
    { k: 'cuenta', n: 'Categoría', tipo: 'opcion', q: '¿En qué categoría?', cuando: v => ['egreso', 'ingreso', 'inversion'].includes(v.tipo), def: (v, m) => m.cuenta || '1405', fmt: x => fm3Cat(x).split(' (')[0],
      opts: v => (v.tipo === 'ingreso' ? CATEG_INGRESO : v.tipo === 'inversion' ? [['1520', 'Maquinaria y equipo'], ['1516', 'Construcciones (marquesina, beneficiadero, casa)'], ['1540', 'Vehículos'], ['1580', 'Siembra o renovación de café'], ['1504', 'Terrenos']] : CATEG_EGRESO).map(([c, t]) => { const m = t.match(/^(.*?)\s*\((.*)\)$/); return { v: c, t: m ? m[1] : t, s: m ? m[2] : '' }; }),
      al: (x, v) => {} },
    Object.assign(pasoLote3('¿A qué lote se le carga?', true), { cuando: v => ['egreso', 'inversion'].includes(v.tipo), ayuda: 'Así el costo por lote y por kilo sale solo.' }),
    { k: 'medio', n: 'Pagado con', tipo: 'opcion', q: v => v.tipo === 'ingreso' ? '¿Dónde entró?' : '¿Con qué se pagó?', cuando: v => !['traslado'].includes(v.tipo), def: (v, m) => m.medio || 'Caja', fmt: x => x, opts: v => ['Caja', 'Banco'].concat(v.tipo === 'egreso' || v.tipo === 'inversion' ? ['Crédito'] : []).map(x => ({ v: x, t: x === 'Crédito' ? 'A crédito' : x, s: { Caja: 'Efectivo de la finca', Banco: 'Transferencia o tarjeta', Crédito: 'Se paga después al proveedor' }[x] })) },
    Object.assign(pasoFecha3('¿Cuándo vence?', 'Vence'), { k: 'vence', futuro: true, def: () => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); }, cuando: v => v.medio === 'Crédito' }),
    { k: 'destino', n: 'Hacia', tipo: 'opcion', q: '¿Hacia dónde va?', cuando: v => v.tipo === 'traslado', def: () => 'Banco', opts: () => [{ v: 'Banco', t: 'De caja a banco' }, { v: 'Caja', t: 'De banco a caja' }], fmt: x => x === 'Banco' ? 'De caja a banco' : 'De banco a caja' },
    { k: 'vida', n: 'Vida útil', tipo: 'num', q: '¿Cuántos años le va a servir?', unidad: 'años', cuando: v => v.tipo === 'inversion' && v.cuenta !== '1504', def: () => 10, max: 2, rapido: () => [3, 5, 10, 20].map(x => ({ v: x, t: x + ' años' })), fmt: x => x + ' años' },
    pasoFecha3('¿Qué día?'),
    { k: 'doc', n: 'Soporte', tipo: 'texto', q: '¿Tiene factura o recibo?', ayuda: 'El número queda como soporte del gasto.', opcional: true, ph: 'Número de la factura' }
  ],
  resumen: v => ({ pre: TIPOS_MOV[v.tipo], grande: fm3Pesos(v.valor), frase: [v.concepto, v.cuenta && ['egreso', 'ingreso', 'inversion'].includes(v.tipo) ? fm3Cat(v.cuenta).split(' (')[0] : '', ['egreso', 'inversion'].includes(v.tipo) ? fm3NomLote(v.lote) : ''].filter(Boolean).join(' · ') }),
  accion: v => 'Guardar ' + fm3Pesos(v.valor),
  guardar: v => { abrirMovimiento(); _mvDraft.tipo = v.tipo; _mvDraft.cuenta = v.cuenta || (v.tipo === 'ingreso' ? '4295' : v.tipo === 'inversion' ? '1520' : '1405'); pintarMovimiento();
    llenarFM3({ 'mv-fecha': v.fecha, 'mv-con': v.concepto || '', 'mv-val': v.valor, 'mv-med': v.medio || 'Caja', 'mv-vence': v.medio === 'Crédito' ? v.vence : '', 'mv-doc': v.doc || '', 'mv-cta': v.cuenta, 'mv-lote': v.lote || '', 'mv-dest': v.destino, 'mv-vida': v.vida });
    guardarMovimiento(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => ({ t: 'Movimiento guardado', s: fm3Pesos(v.valor) + (v.concepto ? ' · ' + v.concepto : '') + '. Ya cuenta en la caja, los costos y los informes.' })
};
FORMAS3.flor = {
  id: 'flor', titulo: 'Floración', recordar: ['lote'], lote3D: 'lote',
  pasos: [pasoLote3('¿En qué lote floreció?'), pasoFecha3('¿Qué día abrió la mayoría de flores?'),
    { k: 'int', n: 'Intensidad', tipo: 'opcion', q: '¿Qué tanta flor hay?', def: () => 'Alta', fmt: x => x, opts: () => [['Baja', 'Pocas ramas con flor'], ['Media', 'La mitad de las ramas'], ['Alta', 'Casi todas las ramas florecidas'], ['Muy alta', 'Todo el árbol blanco']].map(([v, s]) => ({ v, t: v, s })) },
    { k: 'principal', n: 'Principal', tipo: 'sino', q: '¿Es la floración principal de la cosecha?', si: 'Sí, la principal', no: 'No, es una traviesa', def: () => true, fmt: x => x ? 'Sí' : 'No' },
    { k: 'obs', n: 'Observación', tipo: 'texto', q: '¿Algo para recordar?', opcional: true, sug: () => ['Después de varios días de lluvia', 'Floración pareja', 'Floración dispareja'] }],
  resumen: v => { let t = ''; try { t = fechaCorta(sumarDias(v.fecha, diasFlorCosecha() - cfgCampo().ventanaCosecha)) + ' a ' + fechaCorta(sumarDias(v.fecha, diasFlorCosecha() + cfgCampo().ventanaCosecha)); } catch (e) {} return { pre: 'La cosecha de esta flor', grande: t || fm3Dia(v.fecha), frase: 'Flor ' + String(v.int).toLowerCase() + ' en ' + fm3NomLote(v.lote) + '. El plan de recolección y el flujo de caja se ajustan solos.' }; },
  accion: () => 'Guardar floración',
  guardar: v => { abrirFloracion(); llenarFM3({ 'fl-l': v.lote, 'fl-f': v.fecha, 'fl-i': v.int, 'fl-p': v.principal !== false, 'fl-o': v.obs || '' }); guardarFloracion(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => ({ t: 'Floración guardada', s: fm3NomLote(v.lote) + ' · ' + fm3Dia(v.fecha) + '.' })
};
const fm3Conteo = v => { try { return estimarConteo({ loteId: v.lote, fecha: v.fecha, arboles: n0(v.arb), ramas: n0(v.ramas), frutos: n0(v.frutos), perdidas: n0(v.perd) }); } catch (e) { return null; } };
FORMAS3.frutos = {
  id: 'frutos', titulo: 'Conteo de frutos', recordar: ['lote', 'arb', 'perd'], lote3D: 'lote',
  pasos: [pasoLote3('¿Qué lote contó?'), pasoFecha3(),
    { k: 'arb', n: 'Árboles', tipo: 'num', q: '¿Cuántos árboles contó?', unidad: 'árboles', def: (v, m) => m.arb || 30, max: 4, rapido: () => [10, 20, 30, 50].map(x => ({ v: x })), fmt: x => fm3Num(x, 0) + ' árboles' },
    { k: 'ramas', n: 'Ramas', tipo: 'num', q: '¿Cuántas ramas con fruto tiene un árbol?', ayuda: 'El promedio de los árboles que contó.', unidad: 'ramas', dec: 1, max: 3, falta: 'Escriba el promedio de ramas.', val: x => x > 200 ? 'Son muchas ramas para un árbol: revise el número.' : '', fmt: x => fm3Num(x) + ' por árbol' },
    { k: 'frutos', n: 'Frutos', tipo: 'num', q: '¿Cuántos frutos tiene una rama?', ayuda: 'Una rama del tercio medio del árbol.', unidad: 'frutos', dec: 1, max: 3, falta: 'Escriba el promedio de frutos.', val: x => x > 400 ? 'Son muchos frutos para una rama: revise el número.' : '',
      vista: v => { const e = fm3Conteo(v); return e && e.kgCereza ? '≈ ' + fm3Num(Math.round(e.kgCereza), 0) + ' kg de cereza en el lote' : e && e.kgArb ? '≈ ' + fm3Num(e.kgArb, 2) + ' kg de cereza por árbol' : ''; }, fmt: x => fm3Num(x) + ' por rama' },
    { k: 'perd', n: 'Pérdidas', tipo: 'num', q: '¿Cuánto espera perder?', ayuda: 'Por broca, caída o lo que no se alcance a recoger.', unidad: '%', def: (v, m) => m.perd != null ? m.perd : 10, cero: true, max: 2, rapido: () => [5, 10, 15, 20].map(x => ({ v: x, t: x + ' %' })), val: x => x > 90 ? 'No puede perder más del 90 %.' : '', fmt: x => x + ' %' },
    { k: 'obs', n: 'Observación', tipo: 'texto', q: '¿Algo para recordar?', opcional: true, sug: () => ['Buena carga en la parte alta', 'Carga dispareja'] }],
  resumen: v => { const e = fm3Conteo(v) || {}; if (!(e.kgCereza > 0)) return { pre: 'Carga por árbol en ' + fm3NomLote(v.lote), grande: fm3Num(e.kgArb || 0, 2), unidad: 'kg de cereza', frase: 'Para el total del lote falta saber cuántas plantas vivas tiene: un recorrido de censo lo completa.' };
    return { pre: 'Cosecha estimada de ' + fm3NomLote(v.lote), grande: fm3Num(Math.round(e.kgCereza || 0), 0), unidad: 'kg de cereza', frase: fm3Num(e.kgArb || 0, 2) + ' kg por árbol en ' + fm3Num(e.arboles, 0) + ' plantas · ' + fm3Num(e.cargas || 0, 1) + ' cargas de pergamino.' }; },
  accion: () => 'Guardar conteo',
  guardar: v => { abrirConteo(); llenarFM3({ 'co-l': v.lote, 'co-f': v.fecha, 'co-a': v.arb, 'co-r': v.ramas, 'co-fr': v.frutos, 'co-p': v.perd, 'co-o': v.obs || '' }); guardarConteo(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => { const e = fm3Conteo(v) || {}; return { t: 'Conteo guardado', s: e.kgCereza > 0 ? '≈ ' + fm3Num(Math.round(e.kgCereza), 0) + ' kg de cereza en ' + fm3NomLote(v.lote) + '.' : fm3Num(e.kgArb || 0, 2) + ' kg por árbol en ' + fm3NomLote(v.lote) + '.' }; }
};
FORMAS3.arvenses = {
  id: 'arvenses', titulo: 'Arvenses', recordar: ['lote'], lote3D: 'lote',
  pasos: [pasoLote3('¿Qué lote revisó?'), pasoFecha3(),
    { k: 'agr', n: 'Agresivas', tipo: 'num', q: '¿Qué tanto cubren las malezas agresivas?', ayuda: 'Pasto, coquito, bejuco: las que compiten con el café.', unidad: '%', cero: true, max: 3, rapido: () => [0, 10, 25, 50].map(x => ({ v: x, t: x + ' %' })), val: x => x > 100 ? 'No puede pasar del 100 %.' : '', fmt: x => x + ' %' },
    { k: 'nob', n: 'Nobles', tipo: 'num', q: '¿Y las nobles?', ayuda: 'Las de porte bajo que protegen el suelo.', unidad: '%', cero: true, max: 3, rapido: v => [10, 25, 50, 75].filter(x => x + n0(v.agr) <= 100).map(x => ({ v: x, t: x + ' %' })), val: (x, v) => x + n0(v.agr) > 100 ? 'Agresivas y nobles suman más de 100 %.' : '',
      vista: v => { try { return decisionArvenses({ agresivas: n0(v.agr), nobles: n0(v.nob) }).t; } catch (e) { return ''; } }, fmt: x => x + ' %' },
    { k: 'esp', n: 'Especies', tipo: 'texto', q: '¿Cuáles dominan?', opcional: true, sug: () => ['Pasto', 'Coquito', 'Bejuco', 'Helecho', 'Siempreviva'], ph: 'Ej. pasto y coquito' },
    { k: 'zona', n: 'Zona', tipo: 'texto', q: '¿En qué parte del lote?', opcional: true, sug: () => ['Parte alta', 'Parte baja', 'Calles', 'Borde del lote'] }],
  resumen: v => { let d = ''; try { d = decisionArvenses({ agresivas: n0(v.agr), nobles: n0(v.nob) }).t; } catch (e) {} return { pre: 'Lo que toca hacer', grande: n0(v.agr) + ' %', unidad: 'agresivas', frase: d }; },
  accion: () => 'Guardar evaluación',
  guardar: v => { abrirArvenses(); llenarFM3({ 'ar-l': v.lote, 'ar-f': v.fecha, 'ar-z': v.zona || '', 'ar-e': v.esp || '', 'ar-a': v.agr, 'ar-n': v.nob }); guardarArvenses(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => ({ t: 'Evaluación guardada', s: fm3NomLote(v.lote) + ' · ' + n0(v.agr) + ' % agresivas.' })
};
const fm3ClimaAuto = f => { try { const d = (climaDiario || []).find(x => x.fecha === f); return d || null; } catch (e) { return null; } };
FORMAS3.lluvia = {
  id: 'lluvia', titulo: 'Lluvia y temperatura', repetir: [],
  pasos: [pasoFecha3('¿De qué día es la lectura?'),
    { k: 'mm', n: 'Lluvia', tipo: 'num', q: '¿Cuánto llovió?', ayuda: 'Lo que marca el pluviómetro. Cero si no llovió.', unidad: 'mm', dec: 1, cero: true, max: 3, rapido: () => [0, 5, 10, 20, 40].map(x => ({ v: x, t: x + ' mm' })), val: x => x > 400 ? 'Más de 400 mm en un día: revise la lectura.' : '',
      vista: v => { const a = fm3ClimaAuto(v.fecha); return a && a.lluvia != null ? 'El clima automático marcó ' + fm3Num(a.lluvia) + ' mm ese día' : ''; }, fmt: x => fm3Num(x) + ' mm' },
    { k: 'tmax', n: 'Máxima', tipo: 'num', q: '¿Temperatura máxima?', unidad: '°C', dec: 1, max: 2, opcional: true, fmt: x => x === '' || x == null ? '' : fm3Num(x) + ' °C', def: v => { const a = fm3ClimaAuto(fm3Iso(0)); return a && a.tmax != null ? Math.round(a.tmax) : undefined; } },
    { k: 'tmin', n: 'Mínima', tipo: 'num', q: '¿Y la mínima?', unidad: '°C', dec: 1, max: 2, opcional: true, val: (x, v) => v.tmax !== '' && v.tmax != null && x > v.tmax ? 'La mínima no puede ser mayor que la máxima.' : '', fmt: x => x === '' || x == null ? '' : fm3Num(x) + ' °C', def: () => { const a = fm3ClimaAuto(fm3Iso(0)); return a && a.tmin != null ? Math.round(a.tmin) : undefined; } },
    { k: 'hr', n: 'Humedad', tipo: 'num', q: '¿Humedad relativa?', unidad: '%', max: 3, opcional: true, val: x => x > 100 ? 'No pasa del 100 %.' : '', fmt: x => x === '' || x == null ? '' : x + ' %' }],
  resumen: v => ({ pre: fm3Dia(v.fecha), grande: fm3Num(v.mm), unidad: 'mm de lluvia', frase: [v.tmax !== '' && v.tmax != null ? 'Máxima ' + fm3Num(v.tmax) + ' °C' : '', v.tmin !== '' && v.tmin != null ? 'mínima ' + fm3Num(v.tmin) + ' °C' : ''].filter(Boolean).join(', ') }),
  accion: () => 'Guardar lectura',
  guardar: v => { abrirRegistroClima(); const f = document.getElementById('cl-finca'); llenarFM3({ 'cl-fecha': v.fecha, 'cl-lluvia': v.mm, 'cl-tmax': v.tmax == null ? '' : v.tmax, 'cl-tmin': v.tmin == null ? '' : v.tmin, 'cl-hr': v.hr == null ? '' : v.hr }); guardarRegistroClima(); return !document.querySelector('.modal-overlay.open'); },
  hecho: v => ({ t: 'Lectura guardada', s: fm3Num(v.mm) + ' mm · ' + fm3Dia(v.fecha) + '.' }), otro: 'Registrar otro día'
};
const fm3Disp = () => { try { return partidas.map(p => ({ p, d: disponiblePartida(p) })).filter(x => x.d > 0.5); } catch (e) { return []; } };
const fm3Ref = () => { try { return Math.round(precioRefCarga().v); } catch (e) { return 0; } };
const fm3Venta = v => { const kg = n0(v.kg), pc = n0(v.precio); const bruto = kg / 125 * pc; let ret = 0; try { ret = Math.round(bruto * n0(contaConfig.retencionVentaPct) / 100); } catch (e) {} return { bruto, ret, neto: bruto + n0(v.bon) - n0(v.des) - ret }; };
FORMAS3.venta = {
  id: 'venta', titulo: 'Venta de café', recordar: ['tercero', 'cuenta'],
  pasos: [
    { k: 'como', n: 'Recibo', tipo: 'opcion', q: '¿Tiene el recibo del comprador?', noResumen: true, def: () => undefined, opts: () => [{ v: 'leer', t: 'Sí, leerlo con la cámara', s: 'Foto o PDF de la liquidación: se llena solo y usted revisa' }, { v: 'mano', t: 'No, lo escribo', s: 'Cinco datos y listo' }], al: x => { if (x === 'leer') { cerrarFM3(); setTimeout(() => { try { ir('comercial'); leerRecibo165(); } catch (e) {} }, 60); } } },
    { k: 'tercero', n: 'Comprador', tipo: 'opcion', q: '¿A quién le vendió?', def: (v, m) => m.tercero, fmt: (x, v) => x === 'nuevo' ? v.nuevo : String(x).startsWith('nom:') ? x.slice(4) : terceroNombre(x),
      opts: () => { const T = terceros.filter(t => t.tipo !== 'Proveedor'); const ya = new Set(T.map(t => normalizar(t.nombre))); const V = [...new Set(ventas.filter(x => !x.terceroId && x.comprador).map(x => x.comprador))].filter(n => !ya.has(normalizar(n))); return T.map(t => ({ v: t.id, t: t.nombre, s: t.tipo || 'Comprador' })).concat(V.map(n => ({ v: 'nom:' + n, t: n, s: 'Le ha vendido antes' }))).concat([{ v: 'nuevo', t: 'Otro comprador', s: 'Escribir el nombre' }]); } },
    { k: 'nuevo', n: 'Comprador', tipo: 'texto', noResumen: true, q: '¿Cómo se llama el comprador?', mayus: true, cuando: v => v.tercero === 'nuevo', ph: 'Cooperativa, trilladora…', falta: 'Escriba el nombre del comprador.' },
    { k: 'kg', n: 'Kilos', tipo: 'num', q: '¿Cuántos kilos vendió?', unidad: 'kg', dec: 1, max: 5, falta: 'Escriba los kilos.', ayuda: () => { const d = fm3Disp(); return d.length ? 'Hay ' + fm3Num(Math.round(d.reduce((s, x) => s + x.d, 0)), 0) + ' kg en bodega, en ' + d.length + (d.length === 1 ? ' partida' : ' partidas') + '.' : ''; },
      val: x => { const d = fm3Disp(); const t = d.reduce((s, y) => s + y.d, 0); return d.length && x > t + 0.05 ? 'En bodega solo hay ' + fm3Num(Math.round(t), 0) + ' kg.' : ''; }, rapido: () => { const d = fm3Disp(); const t = Math.floor(d.reduce((s, y) => s + y.d, 0)); return t > 0 ? [{ v: t, t: 'Todo · ' + fm3Num(t, 0) + ' kg' }, { v: 125, t: '1 carga' }, { v: 250, t: '2 cargas' }].filter(x => x.v <= t) : [{ v: 125, t: '1 carga' }, { v: 250, t: '2 cargas' }]; },
      vista: v => n0(v.kg) ? fm3Num(n0(v.kg) / 125, 2) + ' cargas de 125 kg' : '', fmt: x => fm3Num(x) + ' kg' },
    { k: 'precio', n: 'Precio por carga', tipo: 'dinero', q: '¿A cómo le pagaron la carga?', ayuda: () => { const r = fm3Ref(); return r ? 'El precio de referencia de hoy es ' + fm3Pesos(r) + ' la carga.' : ''; }, def: () => fm3Ref() || undefined, falta: 'Escriba el precio de la carga.',
      val: x => { const r = fm3Ref(); return r && (x < r * .4 || x > r * 1.8) ? 'Está muy lejos del precio de referencia: revise.' : ''; }, rapido: () => { const r = fm3Ref(); return r ? [{ v: r, t: 'Referencia' }, { v: Math.round(r * 1.03 / 1000) * 1000, t: '+3 %' }, { v: Math.round(r * 1.05 / 1000) * 1000, t: '+5 %' }] : []; },
      vista: v => n0(v.kg) && n0(v.precio) ? 'Valor bruto ' + fm3Pesos(fm3Venta(v).bruto) : '', fmt: x => fm3Pesos(x) },
    { k: 'des', n: 'Descuentos', tipo: 'dinero', q: '¿Le descontaron algo?', ayuda: 'Por humedad, pasilla, broca o flete.', opcional: true, cero: true, fmt: x => x ? fm3Pesos(x) : '' },
    { k: 'bon', n: 'Bonificaciones', tipo: 'dinero', q: '¿Le reconocieron algo más?', ayuda: 'Prima por calidad, por certificación o por factor.', opcional: true, cero: true, fmt: x => x ? fm3Pesos(x) : '' },
    { k: 'pago', n: 'Forma de pago', tipo: 'opcion', q: '¿Cómo le pagaron?', def: () => 'Contado', fmt: x => x, opts: () => [{ v: 'Contado', t: 'De contado', s: 'La plata ya entró' }, { v: 'Crédito', t: 'A crédito', s: 'Queda por cobrar' }] },
    { k: 'cuenta', n: 'Recibido en', tipo: 'opcion', q: '¿Dónde entró la plata?', cuando: v => v.pago === 'Contado', def: (v, m) => m.cuenta || 'Caja', fmt: x => x, opts: () => [{ v: 'Caja', t: 'Caja', s: 'Efectivo' }, { v: 'Banco', t: 'Banco', s: 'Transferencia o consignación' }] },
    Object.assign(pasoFecha3('¿Cuándo le pagan?', 'Vence'), { k: 'vence', futuro: true, cuando: v => v.pago === 'Crédito', def: () => { const d = new Date(); d.setDate(d.getDate() + 15); return d.toISOString().slice(0, 10); } }),
    pasoFecha3('¿Qué día vendió?'),
    { k: 'doc', n: 'Liquidación', tipo: 'texto', q: '¿Número de la liquidación?', opcional: true, ph: 'El número del recibo del comprador' }
  ],
  resumen: v => { const x = fm3Venta(v); return { pre: v.pago === 'Crédito' ? 'Por cobrar' : 'Neto recibido', grande: fm3Pesos(x.neto), frase: fm3Num(v.kg) + ' kg a ' + fm3Pesos(v.precio) + ' la carga' + (x.ret ? ' · retención ' + fm3Pesos(x.ret) : '') + '.', nota: fm3Disp().length ? 'Los kilos salen de las partidas más antiguas de la bodega, así queda la trazabilidad del lote a la taza.' : '' }; },
  accion: v => 'Guardar venta de ' + fm3Pesos(fm3Venta(v).neto),
  guardar: v => { abrirVenta(); let falta = n0(v.kg); const pk = [...document.querySelectorAll('.vt-pk')];
    pk.forEach(e => { const mx = n0(e.max); const k = Math.min(mx, falta); if (k > 0) { e.value = redondear(k, 1); falta -= k; } });
    llenarFM3({ 'vt-fecha': v.fecha, 'vt-ter': v.tercero && v.tercero !== 'nuevo' && !String(v.tercero).startsWith('nom:') ? v.tercero : '', 'vt-comp': v.tercero === 'nuevo' ? v.nuevo : String(v.tercero || '').startsWith('nom:') ? v.tercero.slice(4) : '', 'vt-doc': v.doc || '', 'vt-kg': pk.length ? undefined : v.kg, 'vt-pc': v.precio, 'vt-bon': v.bon || 0, 'vt-des': v.des || 0, 'vt-fp': v.pago, 'vt-cta': v.cuenta || 'Caja', 'vt-vence': v.pago === 'Crédito' ? v.vence : '' });
    try { totVenta(); } catch (e) {} const b = [...document.querySelectorAll('.modal-overlay.open .modal-actions .btn.primary')].pop(); const n = ventas.length; if (b) b.click(); else guardarVenta(); return ventas.length > n; },
  hecho: v => ({ t: 'Venta guardada', s: fm3Pesos(fm3Venta(v).neto) + ' · ' + fm3Num(v.kg) + ' kg. La bodega, la caja y la trazabilidad ya la tienen.' })
};
const fm3Tarifa = () => { try { const t = trabajadores.map(x => n0(x.tarifaPorKg)).filter(Boolean).sort((a, b) => a - b); return t.length ? t[Math.floor(t.length / 2)] : undefined; } catch (e) { return undefined; } };
FORMAS3.persona = {
  id: 'persona', titulo: 'Persona nueva', despues: 'hecho', repetir: [],
  pasos: [
    { k: 'nombre', n: 'Nombre', tipo: 'texto', q: '¿Cómo se llama?', ph: 'Nombre y apellido', mayus: true, falta: 'Escriba el nombre.', val: x => { const n = normalizar(x); return trabajadores.some(t => normalizar(t.nombre) === n) ? 'Ya hay alguien con ese nombre.' : ''; } },
    { k: 'doc', n: 'Cédula', tipo: 'texto', q: '¿Número de cédula?', ayuda: 'Con ella se arma su código en la planilla y en la tirilla.', cedula: true, opcional: true, ph: 'Solo números', val: x => x && !/^\d{5,11}$/.test(String(x).replace(/\D/g, '') ) ? 'Revise el número: son de 5 a 11 dígitos.' : '', fmt: x => x },
    { k: 'tel', n: 'Celular', tipo: 'texto', q: '¿Número de celular?', ayuda: 'Para enviarle la tirilla de pago por WhatsApp.', tel: true, opcional: true, ph: '300 000 0000', val: x => x && String(x).replace(/\D/g, '').length !== 10 ? 'Un celular tiene 10 dígitos.' : '', fmt: x => x },
    { k: 'tarifa', n: 'Tarifa', tipo: 'dinero', q: '¿Cuánto le paga por kilo?', unidad: 'por kg', def: () => fm3Tarifa(), rapido: () => { const t = fm3Tarifa(); return t ? [{ v: t, t: 'La de todos · ' + fm3Pesos(t) }] : [600, 700, 800].map(x => ({ v: x })); }, val: x => x > 5000 ? 'Revise la tarifa: es por kilo de cereza.' : '', fmt: x => fm3Pesos(x) + ' por kg' }
  ],
  resumen: v => ({ pre: 'Recolector nuevo', grande: v.nombre, frase: 'Gana ' + fm3Pesos(v.tarifa) + ' por kilo. Queda en la báscula, en Pagar y en la planilla.' }),
  accion: v => 'Agregar a ' + String(v.nombre).split(' ')[0],
  guardar: v => { const n = trabajadores.length; llenarFM3({ 'nt-nombre': v.nombre, 'nt-documento': v.doc ? String(v.doc).replace(/\D/g, '') : '', 'nt-telefono': v.tel || '', 'nt-tarifa': v.tarifa }); crearTrabajador(); return trabajadores.length > n; },
  hecho: v => ({ t: String(v.nombre).split(' ')[0] + ' ya está en la finca', s: 'Aparece en la báscula y en Pagar.' }), otro: 'Agregar otra persona'
};

/* ---------- conectar: lo que abría el formulario de antes ahora abre el nuevo ---------- */
(function () {
  const en = () => { try { return O3 && O3.montado; } catch (e) { return false; } };
  const envolver = (nombre, forma, prueba) => { try { const f = window[nombre]; if (typeof f !== 'function' || f._fm3) return; const g = function () { if (!FM3.piloto && en() && (!prueba || prueba.apply(this, arguments))) return abrirFM3(FORMAS3[forma], forma === 'anticipo' && arguments[0] ? { tid: arguments[0] } : null); return f.apply(this, arguments); }; g._fm3 = 1; window[nombre] = g; (0, eval)(nombre + ' = window.' + nombre); } catch (e) {} };
  envolver('abrirMovimiento22', 'anticipo'); envolver('abrirMovimiento', 'gasto', id => !id); envolver('abrirFloracion', 'flor'); envolver('abrirConteo', 'frutos'); envolver('abrirArvenses', 'arvenses');
  envolver('abrirRegistroClima', 'lluvia'); envolver('abrirVenta', 'venta', id => !id);
  try { const h = hacer57; hacer57 = function (k) { if (en() && k === 'persona') { try { const u = usos57(); u[k] = (u[k] || 0) + 1; localStorage.setItem('so-acc57', JSON.stringify(u)); } catch (e) {} return abrirFM3(FORMAS3.persona); } return h.apply(this, arguments); }; window.hacer57 = hacer57; } catch (e) {}
})();
