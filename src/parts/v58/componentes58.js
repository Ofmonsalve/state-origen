/* ================= v58 · Componentes de nueva generación =================
   Lo que hoy distingue a una app de primer nivel no son más pantallas sino cómo se sienten: transiciones nativas entre
   vistas (View Transitions API), pestañas con indicador que se desliza, tablas que se ordenan con un toque y con
   encabezado fijo, gráficas que se dibujan al entrar en pantalla y que se leen con un cursor, cifras que cuentan hasta su
   valor y tarjetas que aparecen con el desplazamiento (animaciones ligadas al scroll, solo CSS). Todo progresivo:
   si el navegador no lo soporta o la persona pidió reducir el movimiento, la app funciona igual, sin animación. */
const RED58 = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

/* 1 · Transiciones nativas entre vistas */
(function () { if (typeof showView !== 'function') return; const _sv58 = showView;
  showView = function (name) { const args = arguments, self = this; if (!document.startViewTransition || RED58() || document.hidden) return _sv58.apply(self, args);
    let r, hecho = false; try { const t = document.startViewTransition(() => { hecho = true; r = _sv58.apply(self, args); }); [t.ready, t.finished, t.updateCallbackDone].forEach(q => q && q.catch(() => {})); } catch (e) { if (!hecho) r = _sv58.apply(self, args); } return r; }; })();

/* 2 · Pestañas con indicador que se desliza de la anterior a la nueva */
const IND58 = new Map();
function claveBarra58(bar) { const v = bar.closest('[id^="view-"]'); const i = [...document.querySelectorAll('.subnav, .cs-tabs, .tb-nav, .seg, [role=tablist], .subnav27')].indexOf(bar); return (v ? v.id : 'x') + '|' + bar.className.split(' ')[0] + '|' + (bar.parentElement && bar.parentElement.id || '') + '|' + i; }
function indicadores58() { document.querySelectorAll('.content .subnav, .content .cs-tabs, .content .tb-nav, .content .seg, .content [role=tablist], .modal-box .seg').forEach(bar => { if (!bar.offsetParent) return;
    const on = [...bar.children].find(b => b.tagName === 'BUTTON' && (b.classList.contains('on') || b.classList.contains('active') || b.getAttribute('aria-selected') === 'true')); let ind = bar.querySelector(':scope > .ind58');
    if (!on) { if (ind) ind.style.opacity = '0'; return; }
    if (!ind) { ind = document.createElement('i'); ind.className = 'ind58'; ind.setAttribute('aria-hidden', 'true'); bar.appendChild(ind); bar.classList.add('con-ind58'); }
    const k = claveBarra58(bar); const nuevo = { x: on.offsetLeft, w: on.offsetWidth, y: on.offsetTop, h: on.offsetHeight }; const prev = IND58.get(k);
    const fija = p => { ind.style.transform = `translate(${p.x}px, ${p.y}px)`; ind.style.width = p.w + 'px'; ind.style.height = p.h + 'px'; ind.style.opacity = '1'; };
    if (prev && !ind.dataset.ok && !RED58() && (prev.x !== nuevo.x || prev.w !== nuevo.w)) { ind.style.transition = 'none'; fija(prev); ind.getBoundingClientRect(); ind.style.transition = ''; requestAnimationFrame(() => fija(nuevo)); } else { if (!ind.dataset.ok) { ind.style.transition = 'none'; fija(nuevo); ind.getBoundingClientRect(); ind.style.transition = ''; } else fija(nuevo); }
    ind.dataset.ok = '1'; IND58.set(k, nuevo); }); }

/* 3 · Tablas: ordenar con un toque en el encabezado */
function numero58(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t || t === '—' || t === '-') return null; const m = t.replace(/[−–]/g, '-').match(/-?\$?\s?[\d.]+(,\d+)?/); if (!m) return null;
  let s = m[0].replace(/[$\s]/g, ''); s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); let v = parseFloat(s); if (!isFinite(v)) return null; if (/\bM\b/.test(t)) v *= 1e6; else if (/\bmil\b/.test(t)) v *= 1e3; return v; }
function ordenable58(tb) { if (tb.dataset.o58 || tb.closest('.modal-box .no58, .a45-mt')) return; const th = tb.tHead && tb.tHead.rows.length === 1 ? [...tb.tHead.rows[0].cells] : null; const body = tb.tBodies[0];
  if (!th || !body || body.rows.length < 3 || th.some(c => c.colSpan > 1) || [...body.rows].some(r => r.cells.length !== th.length)) return; tb.dataset.o58 = '1';
  th.forEach((c, i) => { if (!c.textContent.trim()) return; c.classList.add('o58'); c.tabIndex = 0; c.title = 'Ordenar por ' + c.textContent.trim().toLowerCase();
    const go = () => { const dir = c.dataset.dir === 'desc' ? 'asc' : c.dataset.dir === 'asc' ? '' : 'desc'; th.forEach(x => { delete x.dataset.dir; x.removeAttribute('aria-sort'); }); const filas = [...body.rows];
      if (!body.dataset.orig) filas.forEach((r, j) => r.dataset.o58i = j); body.dataset.orig = '1';
      const val = r => { const t = r.cells[i] ? r.cells[i].textContent : ''; const n = numero58(t); return n == null ? t.trim().toLowerCase() : n; };
      filas.sort((a, b) => { if (!dir) return a.dataset.o58i - b.dataset.o58i; const x = val(a), y = val(b); const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true }); return dir === 'asc' ? r : -r; });
      if (dir) { c.dataset.dir = dir; c.setAttribute('aria-sort', dir === 'asc' ? 'ascending' : 'descending'); }
      const pinta = () => filas.forEach(r => body.appendChild(r)); if (document.startViewTransition && !RED58() && filas.length < 120) { filas.forEach((r, j) => r.style.viewTransitionName = 'f58-' + j + '-' + Math.random().toString(36).slice(2, 6)); const t = document.startViewTransition(pinta); [t.ready, t.updateCallbackDone].forEach(q => q.catch(() => {})); t.finished.catch(() => {}).finally(() => filas.forEach(r => r.style.viewTransitionName = '')); } else pinta(); };
    c.addEventListener('click', go); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }); }

/* 4 · Gráficas: se dibujan al entrar en pantalla y se leen con una etiqueta flotante */
const VIS58 = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on58'); VIS58.unobserve(e.target); } }), { threshold: .2 }) : null;
function graficas58(root) { (root || document).querySelectorAll('.content svg[role="img"], .modal-box svg[role="img"], .content svg.g19, .content svg.g22, .content svg.t42-ch').forEach(s => { if (s.dataset.g58) return; s.dataset.g58 = '1'; s.classList.add('g58');
    s.querySelectorAll('path, polyline, line').forEach(p => { const st = p.getAttribute('stroke'), f = p.getAttribute('fill'); if (p.tagName !== 'line' && st && st !== 'none' && (!f || f === 'none') && !p.getAttribute('stroke-dasharray')) { p.setAttribute('pathLength', '1'); p.classList.add('tr58'); } });
    if (RED58() || !VIS58) s.classList.add('on58'); else VIS58.observe(s); }); }
let TIP58 = null;
function tooltip58() { if (TIP58) return; TIP58 = document.createElement('div'); TIP58.className = 'tip58'; TIP58.setAttribute('role', 'tooltip'); document.body.appendChild(TIP58);
  const lee = el => { const t = el && el.querySelector(':scope > title'); if (t) { el.dataset.tip58 = t.textContent; t.remove(); } return el && el.dataset.tip58; };
  document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('svg [data-tip58], svg :is(rect, circle, path, g, polygon, text):has(> title)'); if (!el || !el.closest('svg')) { TIP58.classList.remove('vis'); return; } const t = lee(el); if (!t) return;
    const [a, ...b] = t.split(/\n|·(?=[^·]*$)/); TIP58.innerHTML = b.length ? `<b>${esc(a.trim())}</b><span>${esc(b.join(' · ').trim())}</span>` : `<b>${esc(t)}</b>`; TIP58.classList.add('vis'); el.classList.add('hv58'); el.addEventListener('mouseleave', () => { el.classList.remove('hv58'); TIP58.classList.remove('vis'); }, { once: true }); });
  document.addEventListener('mousemove', e => { if (!TIP58.classList.contains('vis')) return; const w = TIP58.offsetWidth, h = TIP58.offsetHeight; let x = e.clientX + 14, y = e.clientY - h - 12; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y < 8) y = e.clientY + 18; TIP58.style.transform = `translate(${x}px, ${y}px)`; }, { passive: true }); }

/* 5 · Cifras clave que cuentan hasta su valor la primera vez que aparecen */
const VISTO58 = new WeakSet();
function cifras58(root) { if (RED58()) return; (root || document).querySelectorAll('.content .t42-kpi > b, .content .k19-v').forEach(b => { const n = b.firstChild; if (!n || n.nodeType !== 3 || VISTO58.has(b)) return; const txt = n.textContent; const m = txt.match(/^(\s*[−-]?\$?)([\d.]+)(,(\d+))?(.*)$/); VISTO58.add(b); if (!m) return;
    const dec = m[4] ? m[4].length : 0; const fin = parseFloat(m[2].replace(/\./g, '') + (dec ? '.' + m[4] : '')); if (!isFinite(fin) || fin === 0) return; const fmt = v => m[1] + v.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[2].includes('.') || fin >= 10000 }) + m[5];
    const t0 = performance.now(), D = 700; const paso = t => { const p = Math.min(1, (t - t0) / D); const e = 1 - Math.pow(1 - p, 3); n.textContent = p < 1 ? fmt(fin * e) : txt; if (p < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }); }

/* Orquestación: una sola observación del contenido */
function mejorar58() { try { indicadores58(); } catch (e) {} try { document.querySelectorAll('.content table.dtable, .modal-box table.dtable').forEach(ordenable58); } catch (e) {} try { graficas58(); } catch (e) {} try { cifras58(); } catch (e) {} }
(function () { let t = null; const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(mejorar58, 40); });
  const go = () => { const c = document.getElementById('content'); if (c) obs.observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected'] }); const m = document.getElementById('modal-box'); if (m) obs.observe(m, { childList: true, subtree: true }); tooltip58(); mejorar58(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(indicadores58, 120); }, { passive: true }); })();
