/* ---------- v169 · Las pantallas de detalle con su objeto ----------
   Cada pantalla de detalle abre con su cifra protagonista; ahora el objeto 3D de lo que cuenta va delante del número
   (la maqueta de la finca en las de campo, el montón de cereza en las de cosecha, las monedas en las de plata),
   como en las portadas. La maqueta sale de la misma foto aérea de El Tesoro. */
function objetos3() { try { maqueta3({ luz: 'noche' }).then(v => { if (v && v.url) document.documentElement.style.setProperty('--o3-mq', `url("${v.url}")`); }); } catch (e) {} }
(function () { const go = () => setTimeout(objetos3, 1800); if (document.readyState === 'complete') go(); else addEventListener('load', go); })();
/* Ajustes: la paleta de la app se escoge aquí, con las seis muestras reales */
(function () { try { const _h = htmlAp95; htmlAp95 = function (corto) { const h = _h.apply(this, arguments); if (typeof PALETAS3 === 'undefined') return h;
  const act = (typeof PAL3 !== 'undefined' && PAL3.actual) || 'tostado';
  const fila = `<div class="ap95-f pal3-f"><div><b>Paleta</b><small>60 % fondo, 30 % superficies, 10 % acento. Se guarda en este dispositivo.</small></div><div class="pal3">${Object.entries(PALETAS3).map(([k, P]) => `<button type="button" class="${k === act ? 'on' : ''}" onclick="aplicarPaleta3('${k}');document.querySelectorAll('.pal3 button').forEach(b=>b.classList.toggle('on',b.dataset.k==='${k}'))" data-k="${k}" aria-label="Paleta ${e169(P.nombre)}"><i data-pal3="1" style="--f:${P.fondo};--s:${P.sup};--t:${P.tinta};--a:${P.acento}"><em></em><em></em><em></em></i><b>${e169(P.nombre)}</b><small>${e169(P.desc)}</small></button>`).join('')}</div></div>`;
  return h.replace('<div class="ap95-f">', fila + '<div class="ap95-f">'); }; window.htmlAp95 = htmlAp95; } catch (e) {} })();
