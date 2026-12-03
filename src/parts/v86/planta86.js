/* ================= v86 · Cada etapa del plan de fertilización se ve en la planta completa ================= */
const PLANTA84 = { post: { bbch: null, vigor: 3, carga: 'baja', txt: 'después de cosechar: follaje cansado, ramas nuevas' }, pre: { bbch: 57, vigor: 4, carga: 'alta', txt: 'botones florales en las ramas' }, flor: { bbch: 65, vigor: 4, carga: 'alta', txt: 'en plena flor' }, cuaj: { bbch: 72, vigor: 4, carga: 'alta', txt: 'fruto verde pequeño' }, llen: { bbch: 79, vigor: 5, carga: 'alta', txt: 'fruto verde lleno' } };
function plantaEtapa84(k) { const P = PLANTA84[k] || PLANTA84.post; const D = { cod: 'ETAPA84-' + k, edad: 5, est: 'S', vigor: P.vigor, probs: [], bbch: P.bbch, carga: P.carga, H: [], ia: [] };
  let s = dibujoPlanta83(D, 240); s = s.replace(/<text[^>]*class="pl83-t"[^>]*>[^<]*<\/text>/g, '').replace('class="pl83-svg"', 'class="pl83-svg f86-pl"');
  if (k === 'post') { let n = 0; s = s.replace(/fill="#(4B7E3A|3E6E33|5A8B44)"/g, m => { n++; return n % 4 === 0 ? 'fill="#B3A447"' : n % 9 === 0 ? 'fill="#8A6A3A"' : m; }); } // hojas amarillas y secas: la planta quedó agotada
  return `<div class="f86-fig" data-k="${k}">${s}<span class="f86-txt">${esc(P.txt)}</span></div>`; }
rama84 = function (k) { return plantaEtapa84(k); };
