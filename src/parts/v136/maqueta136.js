/* ================= v136 · Maqueta 3D georreferenciada de El Tesoro dentro de la app =================
   La maqueta (plano de 22 puntos, cotas, curvas de nivel cada metro y maestras cada 5 m, cafetal a curva de nivel, sombrío,
   vía, colindantes, norte y escala) se abre a pantalla completa desde Finca › Maqueta. Corre aislada en su propio marco. */
const esTesoro136 = f => !!f && /tesoro/i.test(String(f.nombre || ''));
function fincaTesoro136() { return (typeof fincas !== 'undefined' ? fincas : []).find(f => esTesoro136(f) && (typeof activo !== 'function' || activo(f))) || null; }
function tarjeta136() { return `<div class="mq136" id="mq136"><div class="mq136-i" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M4 34 L16 20 L24 27 L32 16 L44 30" /><path d="M4 40 C14 36 22 38 30 34 S42 30 44 31" class="c"/><path d="M4 44 C14 41 24 42 32 39 S42 36 44 37" class="c"/></svg></div>
    <div class="mq136-t"><span>Plano georreferenciado · Maqueta 3D</span><b>El Tesoro en 3D, con el terreno real</b><small>Los 22 puntos del lindero, curvas de nivel cada metro, el cafetal a curva de nivel, el sombrío, la vía y los colindantes. Puede cambiar la hora del día y tocar cada vértice.</small></div>
    <button class="btn primary" onclick="abrirMaqueta136()">Abrir la maqueta 3D</button></div>`; }
const _renderMapa136 = renderMapa;
renderMapa = function () { const r = _renderMapa136.apply(this, arguments); try { const v = document.getElementById('view-mapa'); const old = document.getElementById('mq136'); const f = (typeof fincas !== 'undefined' ? fincas : []).find(x => x.id === mapaSt.fincaId);
    const ver = v && esTesoro136(f) && mapaSt.modo !== 'pais'; if (!ver) { if (old) old.remove(); } else if (!old) { const h = v.querySelector('.mp-head'); if (h) h.insertAdjacentHTML('afterend', tarjeta136()); } } catch (e) {} return r; };
function abrirMaqueta136() {
  if (document.getElementById('mq136-o')) return; const html = window.__MAQUETA136__ || ''; if (!html) { if (typeof toast === 'function') toast('La maqueta no está disponible en esta versión.'); return; }
  const o = document.createElement('div'); o.id = 'mq136-o'; o.className = 'mq136-o'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Maqueta 3D de El Tesoro');
  o.innerHTML = `<div class="mq136-b"><button class="mq136-x" onclick="cerrarMaqueta136()" aria-label="Volver a la finca"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Volver a la finca</span></button><b>El Tesoro en 3D</b><small>Georreferenciación aproximada ±5 m · no reemplaza un levantamiento</small></div><iframe title="Maqueta 3D de El Tesoro" sandbox="allow-scripts" allow="fullscreen"></iframe>`;
  document.body.appendChild(o); document.documentElement.classList.add('mq136-on'); o.querySelector('iframe').srcdoc = html; setTimeout(() => { const b = o.querySelector('.mq136-x'); if (b) b.focus(); }, 50);
  document.addEventListener('keydown', esc136, true); }
function esc136(e) { if (e.key === 'Escape' && document.getElementById('mq136-o')) { e.stopPropagation(); cerrarMaqueta136(); } }
function cerrarMaqueta136() { const o = document.getElementById('mq136-o'); if (o) o.remove(); document.documentElement.classList.remove('mq136-on'); document.removeEventListener('keydown', esc136, true); const b = document.querySelector('#mq136 .btn'); if (b) b.focus(); }
