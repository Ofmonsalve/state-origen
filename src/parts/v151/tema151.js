/* ================= v151 · El diseño nuevo también cuando la app sigue el modo oscuro del celular =================
   El acabado de la v149 y la v150 se activaba solo si en la app se había elegido Noche. En un celular que sigue el modo
   oscuro del sistema, sin elegir nada, no se veía. Ahora la app marca el tema que de verdad está usando (data-tef) y el
   diseño se apoya en esa marca. */
function tef151() { try { const a = document.documentElement.getAttribute('data-theme'); const t = a === 'dark' || a === 'light' ? a : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.setAttribute('data-tef', t); return t; } catch (e) { return 'dark'; } }
(function () { tef151(); try { new MutationObserver(tef151).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}
  try { const m = matchMedia('(prefers-color-scheme: dark)'); (m.addEventListener ? m.addEventListener('change', tef151) : m.addListener(tef151)); } catch (e) {} })();
/* Hoy: curva del precio de la carga dentro de la cifra FNC de la banda del día */
function realzarHoy151() { try { const b = document.querySelector('#u117-hoy .u117-figs'); if (!b || b.querySelector('.m149-spark')) return; const btn = [...b.querySelectorAll('button')].find(x => /FNC/i.test(x.textContent)); if (!btn) return;
  let S = { P: [] }; try { S = serieFNC114(); } catch (e) {} const v = S.P.slice(-30).map(p => p[1]); if (v.length < 3) return; const mn = Math.min(...v), mx = Math.max(...v); const W = 160, H = 26;
  const l = v.map((y, i) => (i ? 'L' : 'M') + (i * W / (v.length - 1)).toFixed(1) + ' ' + (H - 3 - (y - mn) / Math.max(1, mx - mn) * (H - 7)).toFixed(1)).join(' ');
  btn.insertAdjacentHTML('beforeend', `<svg class="m149-spark h151" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="l" d="${l}"/></svg>`); } catch (e) {} }
(function () { try { let t = 0; const go = () => { clearTimeout(t); t = setTimeout(realzarHoy151, 120); }; new MutationObserver(go).observe(document.getElementById('content') || document.body, { childList: true, subtree: true }); go(); } catch (e) {} })();
