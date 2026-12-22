/* ================= v114 · Identidad «Origen · Cafetal» ================= */
document.documentElement.dataset.identidad = 'origen';
// El saludo de Hoy: la primera frase («Buenas tardes.») en cursiva de oro, el resto en tinta.
(function () {
  let pend = false;
  const pintar = () => { pend = false; document.querySelectorAll('.h46-cab h2').forEach(h => {
    if (h.querySelector('.o114-sal') || h.children.length) return;
    const t = h.textContent, m = t.match(/^(\s*[^.!?]{2,40}[.!?])(\s+[\s\S]*)$/); if (!m) return;
    h.textContent = ''; const em = document.createElement('em'); em.className = 'o114-sal'; em.textContent = m[1];
    h.append(em, document.createElement('br'), document.createTextNode(m[2].trim())); });
    // el nombre del área en la cabecera va en su propia caja, para recortarse con «…» sin empujar el botón de ayuda
    const eb = document.getElementById('eyebrow27'); if (eb) [...eb.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const sp = document.createElement('span'); sp.className = 'o114-eb'; sp.textContent = n.textContent.trim(); eb.replaceChild(sp, n); } }); };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } };
  const ini = () => { pedir(); ['content', 'topbar'].forEach(i => { const v = document.getElementById(i); if (v) new MutationObserver(pedir).observe(v, { childList:true, subtree:true, characterData:true }); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();

/* Mercado del café: cada tendencia es una serie de tiempo con fechas, rejilla, mínimo, máximo y último valor */
let n114 = 0;
function fechasSerie114(vals) {
  let M = {}; try { M = mercado67() || {}; } catch (e) {}
  const C = [(M.historial || []).map(h => [h.fecha, n0(h.v)]), (M.historial || []).map(h => [h.fecha, n0(h.bolsaNY)]), (M.trmHist || []).map(h => [h.fecha, n0(h.v)])];
  for (let k = 0; k < C.length; k++) { const a = C[k]; if (a.length === vals.length && a.every((p, i) => p[1] === vals[i])) return { pts: a, k }; }
  return null;
}
function spark67(vals, col, f) {
  f = f || (v => num(Math.round(v)));
  const S = fechasSerie114(vals || []);
  const P = S ? S.pts.filter(p => isFinite(p[1]) && p[1] > 0 && p[0]) : (vals || []).filter(v => isFinite(v) && v > 0).map(v => [null, v]);
  if (P.length < 2) return '<i class="m67-sin">la tendencia aparece con más días de datos</i>';
  const tono = S ? ['var(--accent)', 'var(--c2)', 'var(--c4)'][S.k] : 'var(--accent)';
  const W = 320, H = 118, L = 4, R = 52, T = 10, B = 24, w = W - L - R, h = H - T - B;
  const V = P.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V), rg = (mx - mn) || 1;
  const x = i => L + i * w / (P.length - 1), y = v => T + h - (v - mn) / rg * h;
  const d = P.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ');
  const id = 'o114g' + (++n114), ult = P[P.length - 1], ch = (ult[1] / P[0][1] - 1) * 100;
  const fc = s => s ? fechaCorta(String(s).slice(0, 10)) : '';
  const marcas = P[0][0] ? [0, Math.round((P.length - 1) / 2), P.length - 1].map((i, j) => `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][j]}" class="o114-tx">${esc(fc(P[i][0]))}</text>`).join('') : '';
  const rej = [mx, (mx + mn) / 2, mn].map((v, j) => `<line x1="${L}" x2="${L + w}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="o114-gr${j === 1 ? ' m' : ''}"/>`).join('');
  const ety = `<text x="${W - 2}" y="${(y(mx) + 4).toFixed(1)}" text-anchor="end" class="o114-tx">${esc(f(mx))}</text><text x="${W - 2}" y="${(y(mn) + 4).toFixed(1)}" text-anchor="end" class="o114-tx">${esc(f(mn))}</text>`;
  const cx = x(P.length - 1), cy = y(ult[1]);
  return `<div class="m67-sp o114-sp" style="--o114-c:${tono}"><svg viewBox="0 0 ${W} ${H}" class="o114-sv" role="img" aria-label="Serie de tiempo de ${P.length} datos${P[0][0] ? ', del ' + esc(fc(P[0][0])) + ' al ' + esc(fc(ult[0])) : ''}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tono}" stop-opacity=".28"/><stop offset="1" stop-color="${tono}" stop-opacity="0"/></linearGradient></defs>
    ${rej}<path d="${d} L${cx.toFixed(1)},${T + h} L${L},${T + h} Z" fill="url(#${id})"/><path d="${d}" class="o114-ln"/>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" class="o114-halo"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" class="o114-pt"/>${ety}${marcas}</svg>
    <div><span>${P.length} datos${P[0][0] ? ' · ' + esc(fc(P[0][0])) + ' a ' + esc(fc(ult[0])) : ''}</span><em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : '−'}${num(redondear(Math.abs(ch), 1))} % en el periodo</em></div></div>`;
}
