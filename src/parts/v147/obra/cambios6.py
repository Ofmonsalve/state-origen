# -*- coding: utf-8 -*-
after('cardLoteMini145', r'''
const ICM147 = { guad: '<path d="M4 20 15 9M15 9l3-5M15 9l4 1M6 18l-2 2M9 15l-3-1"/>', fumot: '<path d="M7 4h7v10H7zM9 4V2h3v2M14 8h3l2 6M5 20h12M10 14v6"/>', ahoy: '<path d="M12 2v12M8 14h8l-1.5 8h-5zM6 5h12"/>', motos: '<path d="M2 13h12l5-3h3v5h-3l-5 3H2zM5 13v-3h7v3"/>' };
function maquinas145() {
  if (typeof CAT134 === 'undefined' || typeof flujos134 !== 'function') return [];
  const act = (typeof activos !== 'undefined' ? activos : []) || []; const ks = typeof MAQ147 !== 'undefined' ? MAQ147 : ['guad', 'fumot'];
  const re = { guad: /guada|desbroz/i, fumot: /fumig|atomiz|aspers/i, ahoy: /ahoya|perfor/i, motos: /motosier/i };
  return ks.map(k => { const P = CAT134.find(x => x.k === k); if (!P) return null; let F = null; try { F = flujos134(k); } catch (e) {}
    const a = act.find(x => re[k] && re[k].test(String(x.nombre || ''))); return { k, P, F, a }; }).filter(Boolean);
}
function cardMaquinas145() {
  const M = maquinas145(); if (!M.length) return '';
  const fila = m => { const capex = n0(m.F ? m.F.p.capex : m.P.capex); let M = null; try { M = typeof manoMaq147 === 'function' ? manoMaq147(m.k) : null; } catch (e) {}
    const d = M ? M.aMano - M.conMaq : null; const dif = d == null ? '' : d >= 0 ? 'ahorra $' + nf145(d / 1e6, 1) + ' M al año' : 'a mano $' + nf145(-d / 1e6, 1) + ' M menos';
    return `<li role="button" tabindex="0" onclick="abrirMaq145('${m.k}')"><span class="vv-mi"><svg viewBox="0 0 24 24">${ICM147[m.k] || ''}</svg></span><div><b>${esc(m.P.n)}</b><small>${esc(m.P.ref || 'Referencia')} · ${'$' + nf145(capex / 1e6, 2) + ' M'}</small></div><div class="vv-st"><span class="vv-pillst ${m.a ? 'run' : d != null && d >= 0 ? 'iss' : ''}">${m.a ? 'En la finca' : d != null && d >= 0 ? 'Conviene' : 'Mejor a mano'}</span><small>${dif}</small></div></li>`; };
  return `<article class="vv-card vv-maq"><header><h3>Maquinaria</h3><button type="button" class="vv-go" onclick="abrirMaq145()" aria-label="Abrir el modelo de inversión">${IC145.flecha}</button></header><ul class="vv-list vv-mlist">${M.map(fila).join('')}</ul><p class="vv-note">Comparado con hacer la labor a mano en su finca. Precios de tiendas en Colombia del 29 dic 2026; los cambia por su cotización.</p></article>`;
}
function abrirMaq145(k) { try { ir('disenos'); if (k) setTimeout(() => { try { abrirProyecto134(k); } catch (e) {} }, 250); } catch (e) {} }''')
for i, l in enumerate(lines):
    if l.startswith("  const muelle = lote ?"):
        lines[i] = "  const muelle = lote ? cardLoteMini145(f, lote, true) + cardLluvia145(C, f) + cardCalendario145(f, C) : ls.map(l => cardLoteMini145(f, l)).join('');"
    if l.startswith("  const rail = cardGauge145(S, P, f, A, lote)"):
        lines[i] = "  const rail = cardGauge145(S, P, f, A, lote) + cardTendencia145(f, C) + cardZonas145(f) + (lote ? '' : cardLluvia145(C, f));"
# zonas de pendiente con más contraste: colorea de la menor a la mayor pendiente del lote
for i, l in enumerate(lines):
    if "const pal = pal145(); const top = Math.max(40, Math.ceil(mx / 10) * 10);" in l:
        lines[i] = l.replace("const pal = pal145(); const top = Math.max(40, Math.ceil(mx / 10) * 10);", "const pal = pal145(); const vals = celdas.filter(p => p != null); const bajo = Math.floor(Math.min(...vals) / 5) * 5, top = Math.max(bajo + 10, Math.ceil(mx / 5) * 5);")
    if "`<i style=\"background:${rgbTxt(rampaSalud(clamp01(p / top), 'malo', pal))}\"" in l:
        lines[i] = l.replace("clamp01(p / top)", "clamp01((p - bajo) / (top - bajo))")
    if '<div class="vv-heatleg"><span>0 %</span><i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(t => rgbTxt(rampaSalud(t, \'malo\', pal))).join(\',\')})"></i><span>${top} %</span></div>' in l:
        lines[i] = l.replace("<span>0 %</span>", "<span>${bajo} %</span>")
for i, l in enumerate(lines):
    if l.startswith("    : cardOrdenes145(O)") and 'cardMaquinas145' not in l:
        lines[i] = l.replace("cardCosecha145(K)", "cardCosecha145(K) + cardMaquinas145()", 1)
