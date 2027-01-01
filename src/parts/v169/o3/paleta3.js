/* ---------- v169 · Paletas 60·30·10 ----------
   Cada paleta dice qué ocupa el 60 % (fondo), el 30 % (superficies y vidrio), la tinta y el 10 % (el acento).
   La app entera se traduce a la paleta elegida en un solo punto: cada color de las hojas de estilo, de los estilos
   escritos en la página y de los dibujos SVG pasa por la misma regla (los neutros siguen la escala de la paleta por su
   claridad; los rojos y naranjas pasan al acento; los verdes y azules de pantallas viejas pasan a neutros). */
const PALETAS3 = {
  tostado: { nombre: 'Tostado', modo: 'noche', fondo: '#110E0B', sup: '#2A211B', tinta: '#F6EFE4', acento: '#E4583B', desc: 'La actual: penumbra de tostión y Cereza' },
  laguna: { nombre: 'Laguna', modo: 'noche', fondo: '#0F2A2E', sup: '#1C4A50', tinta: '#F8F1E5', acento: '#DE794C', desc: 'Verde azulado profundo, blanco roto y naranja óxido' },
  campana: { nombre: 'Campaña', modo: 'noche', fondo: '#262A18', sup: '#4A3422', tinta: '#E8D3B0', acento: '#C98A3E', desc: 'Verde militar, cuero y beige' },
  grafito: { nombre: 'Grafito', modo: 'noche', fondo: '#141416', sup: '#26262A', tinta: '#FFFFFF', acento: '#A56A43', desc: 'Negro, blanco y café' },
  cafetal: { nombre: 'Cafetal', modo: 'noche', fondo: '#12261F', sup: '#1E3932', tinta: '#F2F0EB', acento: '#CBA258', desc: 'Verde de cafetal, crema y oro viejo' },
  niebla: { nombre: 'Niebla', modo: 'dia', fondo: '#F4F0E8', sup: '#E6DFD2', tinta: '#163E43', acento: '#D2693A', desc: 'Clara: papel de niebla, tinta verde azulada y óxido' }
};
const hex3 = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
function hslDe3(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
const mez3 = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
function colorPaleta3(rgb, P) {
  const F = hex3(P.fondo), S = hex3(P.sup), T = hex3(P.tinta), A = hex3(P.acento); const [h, s, l] = hslDe3(...rgb);
  const esAcento = s > .35 && (h <= 32 || h >= 335) && l > .2 && l < .9;
  const claro = P.modo === 'dia';
  if (esAcento) { if (l > .72) return mez3(A, claro ? F : T, (l - .72) / .28 * .7); if (l < .32) return mez3(A, F, (.32 - l) / .32 * .6); return A; }
  const L = l; const M = mez3(S, T, .45);
  if (L <= .07) return mez3(F, F, 0); if (L <= .22) return mez3(F, S, (L - .07) / .15); if (L <= .6) return mez3(S, M, (L - .22) / .38); return mez3(M, T, (L - .6) / .4);
}
const reColor3 = /(?<!url\(\s*["']?)#[0-9a-fA-F]{6}\b|(?<!url\(\s*["']?)#[0-9a-fA-F]{3}\b|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)/g;
function traducir3(txt, P) { return String(txt).replace(reColor3, m => { let c, a = null; if (m[0] === '#') c = hex3(m); else { const n = m.match(/[\d.]+/g).map(Number); c = n.slice(0, 3); a = n.length > 3 ? n[3] : null; }
  const o = colorPaleta3(c, P); return a == null ? '#' + o.map(v => v.toString(16).padStart(2, '0')).join('') : `rgba(${o.join(',')},${a})`; }); }
const PAL3 = { actual: 'tostado', hechas: new WeakSet() };
function paletaReglas3(P) { for (const sh of [...document.styleSheets]) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } const paso = lista => { for (const r of [...lista]) { if (r.cssRules && !r.style) { paso(r.cssRules); continue; } if (r.cssRules) paso(r.cssRules); if (!r.style) continue;
      if (!r.__o3orig) { const o = {}; for (let i = 0; i < r.style.length; i++) { const k = r.style[i]; const v = r.style.getPropertyValue(k); if (reColor3.test(v)) o[k] = [v, r.style.getPropertyPriority(k)]; reColor3.lastIndex = 0; } r.__o3orig = o; }
      for (const [k, [v, pr]] of Object.entries(r.__o3orig)) r.style.setProperty(k, P === null ? v : traducir3(v, P), pr); } }; paso(rs); } }
function paletaDOM3(raiz, P) { (raiz || document).querySelectorAll('[style],[fill],[stroke],stop').forEach(el => { if (el.dataset && el.dataset.pal3) return; ['style', 'fill', 'stroke', 'stop-color'].forEach(at => { if (!el.hasAttribute(at)) return; const k = '__o3' + at; if (el[k] == null) el[k] = el.getAttribute(at); const v = el[k]; if (!reColor3.test(v)) { reColor3.lastIndex = 0; return; } reColor3.lastIndex = 0; el.setAttribute(at, P === null ? v : traducir3(v, P)); }); }); }
let obs3 = null;
function aplicarPaleta3(id) { const P = PALETAS3[id]; if (!P) return; PAL3.actual = id; const nada = id === 'tostado' ? null : P; paletaReglas3(nada); paletaDOM3(document, nada);
  document.documentElement.dataset.paleta = id; document.documentElement.classList.toggle('o3-claro', P.modo === 'dia'); try { localStorage.setItem('so-paleta', id); } catch (e) {}
  try { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = P.fondo; } catch (e) {}
  if (obs3) obs3.disconnect(); if (nada) { let t = 0; obs3 = new MutationObserver(ms => { clearTimeout(t); t = setTimeout(() => { paletaDOM3(document, nada); }, 30); }); obs3.observe(document.body, { subtree: true, childList: true }); } }
(function () { try { const id = localStorage.getItem('so-paleta'); if (id && id !== 'tostado' && PALETAS3[id]) { const go = () => setTimeout(() => aplicarPaleta3(id), 0); if (document.readyState === 'complete') go(); else addEventListener('load', go); } } catch (e) {} })();
