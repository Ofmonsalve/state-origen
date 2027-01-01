/* ---------- FINCA · inmersivo: la maqueta grande, que se gira con el dedo; cada lote con su propia maqueta ---------- */
function casaFinca3() {
  let f = null; try { f = finca145(); } catch (e) {} if (!f) return `<div class="o3-sec" style="padding-top:96px"><h2>Su finca</h2><p class="o3-lectura">Cuando dibuje el lindero de la finca y sus lotes, aquí aparece su maqueta en 3D.</p><button type="button" class="o3-pri" onclick="abrir3('gestion')"><span>Crear los lotes</span><u>${sv3('fl')}</u></button></div>`;
  const ls = (() => { try { return lotes145(f); } catch (e) { return []; } })(); const A = String(hoy169()).slice(0, 4);
  const ha = ls.reduce((s, l) => s + haLote145(f, l), 0); const pl = ls.reduce((s, l) => s + n169(l.plantas), 0); const vs = [...new Set(ls.map(l => variedad152(l)).filter(Boolean))];
  const kgA = (registros || []).filter(r => String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n169(r.kg), 0);
  const spec = [['Área en café', nf145(ha, 2), 'ha'], ['Lotes', String(ls.length), ''], ['Plantas', pl ? num169(pl) : '—', ''], ['Altitud', f.altitud ? num169(f.altitud) : '—', f.altitud ? 'm' : ''], ['Cereza ' + A, num169(kgA), 'kg'], ['Variedades', String(vs.length || '—'), '']]
    .map(([k, v, u]) => `<div class="vidrio3"><small>${e169(k)}</small><b class="o3-num">${e169(v)}${u ? `<em>${u}</em>` : ''}</b></div>`).join('');
  const cards = ls.map(l => { const kg = (registros || []).filter(r => r.loteId === l.id && String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n169(r.kg), 0);
    const ed = l.fechaSiembra ? Math.max(0, (new Date(hoy169()) - new Date(l.fechaSiembra)) / (365.25 * 864e5)) : null;
    return `<button type="button" class="f3-lote3 vidrio3" onclick="loteFinca3('${e169(l.id)}')"><span class="cod">${e169(corto152(l))}</span><div class="mq3 chica" data-lote="${e169(l.id)}"></div>
      <span class="dat"><span>${e169(variedad152(l) || '—')}</span><span class="o3-num">${nf145(haLote145(f, l), 2)} ha</span></span><span class="dat"><span>${ed != null ? num169(ed, 1) + ' años' : 'Sin siembra'}</span><span class="o3-num">${num169(kg)} kg</span></span></button>`; }).join('');
  const lugar = [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');
  return `<section class="f3i"><div class="luz3"></div>
      <div class="f3-cab"><p class="o3-m">${e169(lugar)}</p><h1>${e169(nomFinca3())}</h1></div>
      <div class="mq3 grande" id="mq3-finca" aria-label="Maqueta de la finca; arrastre para girarla"><p class="mq3-ayuda o3-m">Arrastre para girarla</p></div>
      <div class="f3-spec3">${spec}</div>
      <h2 class="c3-h">Los lotes</h2><div class="f3-lotes3">${cards}</div>
    </section>
    <section class="o3-sec"><h2>Todo lo de la Finca</h2>${indice3('finca')}</section>`;
}
function lienzosFinca3() { const g = document.getElementById('mq3-finca'); ponerMaqueta3(g); maquetaViva3(g);
  document.querySelectorAll('.mq3.chica').forEach(el => ponerMaqueta3(el, false, { lote: el.dataset.lote, w: 520, el: .9 })); }
