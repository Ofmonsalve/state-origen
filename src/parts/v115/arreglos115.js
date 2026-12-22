/* ================= v115 · ARREGLOS DEL CELULAR =================
   1. «Del ingreso al resultado» en el celular: en lugar de siete columnas con nombres encimados, una lista con
      el nombre de cada paso, su barra en escala y la cifra (en el computador sigue la cascada de siempre).
   2. Letras de las gráficas de Análisis y de la curva de Hoy al tamaño de lectura (antes quedaban de 5 a 6 px).
   3. Franjas de pestañas que se deslizan: un desvanecido en el borde avisa que hay más opciones a ese lado. */
(function () {
  const mq = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false };
  window.movil115 = () => mq.matches;
  // 1. Cascada en filas
  if (typeof gCascada === 'function') {
    const _cas = gCascada;
    gCascada = function (items) {
      if (!mq.matches) return _cas.apply(this, arguments);
      let acc = 0; const pts = items.map(it => { if (it.total) { acc = it.v; return { a: 0, b: it.v, it }; } const p = { a: acc, b: acc + it.v, it }; acc += it.v; return p; });
      const vals = pts.flatMap(p => [p.a, p.b]); const lo = Math.min(0, ...vals), hi = Math.max(1, ...vals); const x = v => (v - lo) / ((hi - lo) || 1) * 100;
      return `<div class="c115" role="img" aria-label="Del ingreso al resultado">${pts.map(p => {
        const iz = Math.min(x(p.a), x(p.b)), an = Math.max(Math.abs(x(p.b) - x(p.a)), p.it.v ? 1.2 : 0);
        const tipo = p.it.total ? (p.b >= 0 ? 't' : 'n') : (p.it.v >= 0 ? 'm' : 'r');
        return `<div class="c115-f ${p.it.total ? 'tot' : ''}"><span>${esc(p.it.t)}</span><b class="${p.it.v < 0 ? 'neg' : ''}">${p.it.v < 0 ? '−' : ''}${fmtCorto(Math.abs(p.it.v))}</b><i><u class="${tipo}" style="left:${iz.toFixed(2)}%;width:${an.toFixed(2)}%"></u>${lo < 0 ? `<s style="left:${x(0).toFixed(2)}%"></s>` : ''}</i></div>`; }).join('')}</div>`;
    };
  }
  // 2. Letras de gráficas que el escalado general no alcanzaba
  function letras() { if (!mq.matches) return; document.querySelectorAll('.view.active svg.a45-svg, .view.active svg.p60-svg').forEach(svg => { const vb = svg.viewBox && svg.viewBox.baseVal, w = svg.clientWidth; if (!vb || !vb.width || !w || svg.dataset.e115 === String(w)) return; svg.dataset.e115 = String(w); svg.style.setProperty('--k115', Math.min(vb.width / w, 2.6).toFixed(3)); svg.classList.add('e115'); }); }
  // Si dos rótulos de una gráfica se tocan, se deja uno sí y otro no (las cifras siguen en el detalle al tocar).
  function despejar() { if (!mq.matches) return; document.querySelectorAll('.view.active svg.e65, .view.active svg.e115').forEach(svg => { const w = String(svg.clientWidth); if (svg.dataset.d115 === w) return; svg.dataset.d115 = w;
    const ts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()); ts.forEach(t => t.style.removeProperty('visibility'));
    const cajas = ts.map(t => ({ t, r: t.getBoundingClientRect() })).filter(o => o.r.width);
    const caja = (svg.closest('.card, .t42-p, section') || svg).getBoundingClientRect(); const lim = Math.min(innerWidth, caja.right) - 2;
    const vistos = []; cajas.filter(o => { if (o.r.right > lim || o.r.left < Math.max(0, caja.left) - 2) { o.t.style.setProperty('visibility', 'hidden'); return false; } return true; }).sort((a, b) => (a.r.top - b.r.top) || (a.r.left - b.r.left)).forEach(o => { const choca = vistos.some(v => Math.min(v.right, o.r.right) - Math.max(v.left, o.r.left) > -2 && Math.min(v.bottom, o.r.bottom) - Math.max(v.top, o.r.top) > 1); if (choca) o.t.style.setProperty('visibility', 'hidden'); else vistos.push(o.r); }); }); }
  // 3. Desvanecido en las franjas que se deslizan
  const FR = '.subnav, .subnav27, .cs-tabs, .capas, .tb-nav, .cinta60, .o114-fichas, .a45-tw, .pf82-g, .chip-row';
  function franjas() { document.querySelectorAll(FR).forEach(e => { if (!e.getClientRects().length) return; const sw = e.scrollWidth, cw = e.clientWidth; const o = getComputedStyle(e).overflowX; const mov = mq.matches && (o === 'auto' || o === 'scroll') && sw > cw + 4;
    e.classList.toggle('v115-d', mov && e.scrollLeft + cw < sw - 4); e.classList.toggle('v115-i', mov && e.scrollLeft > 4); }); }
  let cola = 0; const todo = () => { cola = 0; try { letras(); franjas(); despejar(); } catch (e) {} };
  const pedir = () => { if (!cola) cola = setTimeout(todo, 120); };
  const iniciar = () => {
    try { new MutationObserver(pedir).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    document.addEventListener('scroll', ev => { const t = ev.target; if (t && t.nodeType === 1 && t.matches && t.matches(FR)) { const sw = t.scrollWidth, cw = t.clientWidth; t.classList.toggle('v115-d', mq.matches && t.scrollLeft + cw < sw - 4); t.classList.toggle('v115-i', mq.matches && t.scrollLeft > 4); } }, { capture: true, passive: true });
    addEventListener('resize', pedir, { passive: true }); pedir();
  };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
