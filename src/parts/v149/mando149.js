/* ================= v149 · Lenguaje de mando: piezas que se añaden a las cifras =================
   Medidor circular en las cifras que son porcentaje y curva de los últimos 30 días en las cifras de cosecha.
   Solo dibuja con datos que la app ya tiene; si no hay datos, la cifra queda como está. */
function serieCereza149(dias) { try { const hoy = hoyLocal(); const out = []; const m = {}; (registros || []).forEach(r => { if (r && r.fecha) m[r.fecha] = (m[r.fecha] || 0) + n0(r.kg); });
  for (let i = dias - 1; i >= 0; i--) { const d = sumarDias(hoy, -i); out.push(m[d] || 0); } return out.some(v => v > 0) ? out : null; } catch (e) { return null; } }
function spark149(v) { const W = 160, H = 30, mx = Math.max(...v, 1); const pts = v.map((y, i) => [i * W / (v.length - 1), H - 2 - y / mx * (H - 6)]);
  const l = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="m149-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="m149-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E9C77E" stop-opacity=".32"/><stop offset="1" stop-color="#E9C77E" stop-opacity="0"/></linearGradient></defs><path class="a" d="${l} L${W} ${H} L0 ${H} Z"/><path class="l" d="${l}"/></svg>`; }
function anillo149(p) { const r = 14, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p / 100)); return `<svg class="m149-ring" viewBox="0 0 34 34" aria-hidden="true"><circle class="bg" cx="17" cy="17" r="${r}"/><circle class="fg" cx="17" cy="17" r="${r}" stroke-dasharray="${(f * c).toFixed(1)} ${c.toFixed(1)}"/></svg>`; }
function realzar149(raiz) {
  (raiz || document).querySelectorAll('.content .k19:not([data-m149])').forEach(k => { k.setAttribute('data-m149', '1'); try {
    const v = k.querySelector('.k19-v'), l = k.querySelector('.k19-l'); if (!v) return; const tv = v.textContent.replace(/\s+/g, ' ').trim(), tl = (l ? l.textContent : '').toLowerCase();
    const pm = tv.match(/^(-?[\d.,]+)\s*%$/); if (pm && !k.querySelector('.k19-ic')) { const p = parseFloat(pm[1].replace(/\./g, '').replace(',', '.')); if (isFinite(p)) { k.insertAdjacentHTML('beforeend', anillo149(Math.min(100, Math.abs(p)))); k.style.paddingRight = '56px'; } }
    if (k.closest('#view-panel, #view-analisis, #view-mando') && /cereza (recolectada|hoy)|kg por d|cereza 20/.test(tl)) { const s = serieCereza149(30); if (s) k.insertAdjacentHTML('beforeend', spark149(s)); }
  } catch (e) {} });
}
(function () { try { let t = 0; const go = () => { clearTimeout(t); t = setTimeout(() => { try { realzar149(); } catch (e) {} }, 60); };
  const c = document.getElementById('content') || document.body; new MutationObserver(go).observe(c, { childList: true, subtree: true }); go(); } catch (e) {} })();
