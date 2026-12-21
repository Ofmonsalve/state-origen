/* ================= v112 · LA APP EN EL CELULAR =================
   Piso de lectura: en pantallas angostas ningún texto queda por debajo de 13 px. Muchas cifras y notas se escribieron
   a 10,5–11,5 px pensando en el computador; aquí se suben al dibujarse, sin tocar el diseño del computador.
   Se revisa solo lo nuevo (una vez por elemento) y se deshace si la pantalla vuelve a ser ancha. */
(function () {
  const mq = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false, addEventListener() {} };
  const PISO = 13; let visto = new WeakSet(), cola = 0;
  const conTexto = e => { for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true; return false; };
  function revisar(raiz) {
    if (!mq.matches || !raiz) return;
    const L = raiz.querySelectorAll ? raiz.querySelectorAll('*') : [];
    for (const e of L) {
      if (visto.has(e)) continue; visto.add(e);
      if (e.closest('svg, .tabbar, kbd, canvas, .no112') || !conTexto(e)) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs > 0 && fs < PISO) { const r = e.getBoundingClientRect(); if (r.width && r.width < 18) continue; e.style.setProperty('font-size', PISO + 'px', 'important'); e.dataset.p112 = fs; }
    }
  }
  // En las fichas de tabla, las celdas sin dato («—», «–» o vacías) se ocultan en el celular; en el computador siguen igual.
  function vacios(raiz) { raiz.querySelectorAll('table.apilable29 td[data-l]').forEach(td => { if (td.cellIndex === 0) return; const t = td.textContent.trim(); td.classList.toggle('v112-vacio', !td.querySelector('button, input, select, a, svg, img') && (t === '' || t === '—' || t === '–' || t === '-')); }); }
  function todo() { cola = 0; ['topbar'].forEach(id => revisar(document.getElementById(id))); document.querySelectorAll('.view.active, .modal-box, .sheet, .hoja, [role=dialog]').forEach(r => { revisar(r); vacios(r); }); }
  function pedir() { if (!cola) cola = (window.requestAnimationFrame || setTimeout)(() => setTimeout(todo, 30)); }
  function deshacer() { document.querySelectorAll('[data-p112]').forEach(e => { e.style.removeProperty('font-size'); delete e.dataset.p112; }); visto = new WeakSet(); }
  const iniciar = () => {
    try { new MutationObserver(pedir).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    (mq.addEventListener ? mq.addEventListener('change', () => mq.matches ? pedir() : deshacer()) : mq.addListener && mq.addListener(() => mq.matches ? pedir() : deshacer()));
    pedir();
  };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
  window.piso112 = { revisar, todo, deshacer };
})();

/* Menú del celular: el botón «Más» de la barra inferior abre las mismas áreas del menú lateral del computador,
   agrupadas igual (Día a día, Cultivo y café, Negocio, Empresa), con cada página a un toque. Se arma leyendo el menú
   lateral, así respeta el perfil de menú, las insignias y cualquier área que se agregue después. */
function menu112() {
  const nav = document.querySelector('.sidebar .nav27'); if (!nav) return false;
  const actual = (location.hash || '#hoy').slice(1);
  const ic = btn => { const u = btn && btn.querySelector('svg use'); return u ? `<svg aria-hidden="true"><use href="${u.getAttribute('href')}"/></svg>` : ''; };
  const ir112 = k => `data-ir112="${esc(k)}"`;
  let html = '', grupo = '';
  const cerrarGrupo = () => { if (grupo) html += `<section class="m112-g"><h4>${grupo.t}</h4><div class="m112-c">${grupo.h}</div></section>`; grupo = ''; };
  [...nav.children].forEach(el => {
    if (el.classList.contains('sec95')) { cerrarGrupo(); grupo = { t: esc(el.textContent.trim()), h: '' }; return; }
    if (!el.classList.contains('area27')) return; if (!grupo) grupo = { t: '', h: '' };
    const h = el.querySelector('.area27-h'); const items = [...el.querySelectorAll('.area27-l .nav-item[data-nav]')];
    if (!h || !items.length) return;
    const nom = (h.querySelector('span') || h).textContent.trim();
    const badge = el.querySelector('.area27-b:not([hidden])'); const n = badge && +badge.textContent ? `<i class="m112-b">${esc(badge.textContent.trim())}</i>` : '';
    const activa = items.some(b => b.dataset.nav === actual);
    const subs = items.length > 1 ? `<div class="m112-s">${items.map(b => `<button type="button" ${ir112(b.dataset.nav)} class="${b.dataset.nav === actual ? 'on' : ''}">${esc((b.childNodes[0] && b.childNodes[0].textContent || b.textContent).trim())}</button>`).join('')}</div>` : '';
    grupo.h += `<div class="m112-a${activa ? ' on' : ''}"><button type="button" class="m112-h" ${ir112(items[0].dataset.nav)}>${ic(h)}<span>${esc(nom)}</span>${n}<svg class="m112-f" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>${subs}</div>`;
  });
  cerrarGrupo();
  const finca = (document.getElementById('brand-finca') || {}).textContent || '';
  openModal(`<div class="m112"><header><div><small>State Origen${finca ? ' · ' + esc(finca) : ''}</small><h3>Menú</h3></div><button type="button" class="m112-x" data-c112 aria-label="Cerrar">×</button></header>
    <div class="m112-r"><button type="button" data-cmd112="buscar"><svg aria-hidden="true"><use href="#i-buscar"/></svg>Buscar o hacer algo</button><button type="button" data-cmd112="tema"><svg aria-hidden="true"><use href="#i-tema"/></svg>Día / noche</button></div>
    ${html}</div>`);
  const box = document.getElementById('modal-box'); box.classList.add('m112-box');
  box.querySelectorAll('[data-ir112]').forEach(b => b.onclick = () => { closeModal(); box.classList.remove('m112-box'); try { ir(b.dataset.ir112); } catch (e) {} });
  box.querySelectorAll('[data-c112]').forEach(b => b.onclick = () => { closeModal(); box.classList.remove('m112-box'); });
  box.querySelectorAll('[data-cmd112]').forEach(b => b.onclick = () => { closeModal(); box.classList.remove('m112-box'); setTimeout(() => { try { b.dataset.cmd112 === 'buscar' ? abrirComandos() : cambiarTema(); } catch (e) {} }, 30); });
  return true;
}
// Se instala cuando ya corrieron todas las versiones anteriores de abrirMas, para quedar por encima de ellas.
window.addEventListener('load', () => setTimeout(() => {
  const previo = window.abrirMas; if (typeof previo !== 'function' || previo.v112) return;
  const nuevo = function () { if (window.matchMedia && matchMedia('(max-width: 900px)').matches && menu112()) return; return previo.apply(this, arguments); };
  nuevo.v112 = true; window.abrirMas = nuevo; try { abrirMas = nuevo; } catch (e) {}
  // al cerrar la ventana por fuera (fondo o gesto), la caja vuelve a su estilo normal
  const ov = document.getElementById('modal-overlay'); if (ov) new MutationObserver(() => { if (!ov.classList.contains('open')) { const b = document.getElementById('modal-box'); b && b.classList.remove('m112-box'); } }).observe(ov, { attributes: true, attributeFilter: ['class'] });
}, 0));
