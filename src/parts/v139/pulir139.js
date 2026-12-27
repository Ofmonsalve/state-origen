/* ================= v139 · Revisión de diseño: menos repetición, más coherencia =================
   1) Pestañas: en el celular, las tiras de cinco o más pestañas van en una sola fila deslizable (con la elegida a la vista),
      y las de hasta cuatro siguen como botones segmentados. Se acaban las rejillas de varias filas.
   2) En computador, la barra de secciones no repite lo que ya muestra el menú lateral.
   3) Hoy: Prioridades ya no repite lo que está en Necesita su atención, y la agenda resume las órdenes atrasadas
      en una línea en lugar de volver a listarlas.
   4) Finca y lotes: con una sola finca no se muestra la columna Consolidado, que era igual a la finca.
   5) Maqueta: la tarjeta para abrir la maqueta no se repite cuando el mapa ya es la maqueta real, y el estilo del relieve
      3D se llama Natural para no confundirse con la Maqueta real. */
const norm139 = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function pulirHoy139() { const v = document.getElementById('view-hoy'); if (!v || !v.classList.contains('active')) return;
  const att = v.querySelector('.u117-att-s'); const pri = v.querySelector('.h46-pri'); const lista = pri && pri.querySelector('#hoy-alertas');
  if (att && lista) { const ya = [...att.querySelectorAll('.u117-tx b')].map(b => norm139(b.textContent)); const codigos = new Set((att.textContent.match(/OT-\d+/g) || []));
    let n = 0, ocultas = 0; [...lista.querySelectorAll('.alert-row')].forEach(r => { const tx = norm139(r.textContent); const dup = [...codigos].some(c => r.textContent.includes(c)) || ya.some(y => y.length > 6 && tx.includes(y));
      r.classList.toggle('dup139', dup); if (dup) { ocultas++; return; } n++; const k = r.querySelector('.h46-n'); const nn = String(n).padStart(2, '0'); if (k && k.textContent !== nn) k.textContent = nn; });
    const t = pri.querySelector('.title'); const h = `Las demás prioridades <span class="sub">${n ? n + ' más, de la más a la menos urgente · las primeras están arriba' : 'todas están arriba, en Necesita su atención'}</span>`; if (t && ocultas && t.innerHTML !== h) t.innerHTML = h;
    pri.classList.toggle('vacia139', ocultas > 0 && n === 0); }
  const atr = v.querySelector('.h46-atr'); if (atr && !atr.dataset.p139) { const k = atr.querySelectorAll('button').length; atr.dataset.p139 = '1';
    atr.innerHTML = `<button type="button" class="atr139" onclick="const c=document.querySelector('#view-hoy .u117-att-s')||document.querySelector('#hoy-alertas');c&&c.scrollIntoView({behavior:'smooth',block:'start'})"><b>${k}</b> orden${k === 1 ? '' : 'es'} atrasada${k === 1 ? '' : 's'} de semanas anteriores <em>están en Necesita su atención</em></button>`; } }
function pulirMapa139() { const sv = document.getElementById('mp-vista-real'); if (sv) { const b = [...sv.querySelectorAll('button')].find(x => x.textContent.trim() === 'Realista'); if (b && b.textContent !== 'Natural') { b.textContent = 'Natural'; b.title = 'Relieve con colores naturales'; } }
  const card = document.getElementById('mq136'); if (card && document.getElementById('mq137-t') && card.style.display !== 'none') card.style.display = 'none'; }
// la pestaña elegida queda a la vista en las tiras deslizables
function tirasALaVista139() { document.querySelectorAll('.content :is(.tb-nav, .cs-tabs, .p27-tabs, .subnav, .capas)').forEach(s => { if (s.scrollWidth <= s.clientWidth + 4 || s.dataset.v139 === String(s.childElementCount)) return;
  const a = s.querySelector(':scope > button.active, :scope > button.on, :scope > button[aria-selected="true"]'); s.dataset.v139 = String(s.childElementCount); if (!a) return;
  const x = a.offsetLeft - (s.clientWidth - a.offsetWidth) / 2; s.scrollLeft = Math.max(0, x); }); }
let t139 = 0; function pulir139() { clearTimeout(t139); t139 = setTimeout(() => { try { pulirHoy139(); } catch (e) {} try { pulirMapa139(); } catch (e) {} try { tirasALaVista139(); } catch (e) {} }, 60); }
(function () { const c = document.querySelector('.content') || document.body; if (typeof MutationObserver === 'function') new MutationObserver(pulir139).observe(c, { childList: true, subtree: true }); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.content :is(.tb-nav,.cs-tabs,.p27-tabs,.subnav,.capas) > button')) { const s = e.target.closest('.content :is(.tb-nav,.cs-tabs,.p27-tabs,.subnav,.capas)'); if (s) delete s.dataset.v139; } }, true); pulir139(); })();
