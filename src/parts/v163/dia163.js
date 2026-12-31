/* v163 · Modo día: una sola marca (data-dia) y un solo interruptor. El «Día / Noche» de arriba, el «Sol» de Ajustes y el botón de
   tema claro llevan ahora al mismo modo día, el de Mirador; el antiguo modo sol queda guardado como día, sin perder la elección. */
(function () { const r = document.documentElement;
  function claro161() { const t = r.getAttribute('data-theme'); if (t === 'light' || t === 'dark') return t === 'light'; return !!(window.matchMedia && !matchMedia('(prefers-color-scheme: dark)').matches); }
  /* Mirador conserva siempre su estructura completa (la del modo noche) y el día solo cambia la luz: data-tef queda en oscuro */
  function tef161() { if (r.getAttribute('data-tef') !== 'dark') r.setAttribute('data-tef', 'dark'); }
  function dia161() { tef161(); const on = claro161(); if (on) r.setAttribute('data-dia', '1'); else r.removeAttribute('data-dia'); try { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = on ? '#F2EEE5' : '#0B0E0D'; } catch (e) {} try { if (typeof pintarSolLuna100 === 'function') pintarSolLuna100(); } catch (e) {} }
  function tema161(claro) { r.setAttribute('data-theme', claro ? 'light' : 'dark'); try { localStorage.setItem('so-tema', claro ? 'light' : 'dark'); } catch (e) {} dia161(); }
  window.tema161 = tema161; window.dia161 = dia161;
  // quien venía con el modo sol entra al modo día nuevo
  try { const A = JSON.parse(localStorage.getItem('so-ap95') || '{}'); if (A.sol) { A.sol = false; localStorage.setItem('so-ap95', JSON.stringify(A)); tema161(true); } } catch (e) {}
  if (r.dataset.sol95 === '1') { r.dataset.sol95 = ''; tema161(true); }
  try { const _ap = ap95; ap95 = function () { return Object.assign(_ap.apply(this, arguments), { sol: r.hasAttribute('data-dia') }); }; } catch (e) {}
  try { const _apl = aplicarAp95; aplicarAp95 = function () { const x = _apl.apply(this, arguments); r.dataset.sol95 = ''; dia161(); return x; }; } catch (e) {}
  try { const _c = cambiarAp95; cambiarAp95 = function (k, v) { if (k === 'sol') { tema161(!!v); return _c.call(this, 'sol', false); } return _c.apply(this, arguments); }; } catch (e) {}
  try { solLuna100 = function () { const dia = !r.hasAttribute('data-dia'); tema161(dia); toast(dia ? 'Modo día: papel claro, para leer con luz.' : 'Modo noche: pantalla oscura, descansa la vista.', 'ok'); }; } catch (e) {}
  try { pintarSolLuna100 = function () { const sol = r.hasAttribute('data-dia'); document.querySelectorAll('.sl100').forEach(b => { b.classList.toggle('sol', sol); b.setAttribute('aria-pressed', sol); b.title = sol ? 'Cambiar a modo noche' : 'Cambiar a modo día'; b.setAttribute('aria-label', b.title); }); }; } catch (e) {}
  try { new MutationObserver(dia161).observe(r, { attributes: true, attributeFilter: ['data-tef', 'data-theme'] }); } catch (e) {}
  dia161(); })();
/* v163 · el modo día en la lista de lo nuevo */
try { if (typeof NOV162 !== 'undefined' && !NOV162.some(n => n.v === '163')) NOV162.unshift({ v: '163', t: 'Modo día al nivel de Mirador', d: 'El modo día ahora es papel cálido con tinta verde, el oro y las cifras de Mirador, en todas las pantallas del celular y del computador. El botón Día / Noche de arriba, el Sol de Ajustes y el tema claro llevan al mismo modo día.', b: [['Ver el modo día', "tema161(true);closeModal()"], ['Volver al modo noche', "tema161(false);closeModal()"]] }); } catch (e) {}
