/* ---------- FINCA: en papel, como la ficha técnica de un producto; cada lote con su silueta real ---------- */
function casaFinca3() {
  let f = null; try { f = finca145(); } catch (e) {} if (!f) return `<div class="o3-sec" style="padding-top:96px"><h2>Su finca</h2><p class="o3-lectura">Cuando dibuje el lindero de la finca y sus lotes, aquí aparece su ficha técnica.</p><button type="button" class="o3-pri" onclick="abrir3('gestion')"><span>Crear los lotes</span><u>${sv3('fl')}</u></button></div>`;
  const ls = (() => { try { return lotes145(f); } catch (e) { return []; } })(); const A = String(hoy169()).slice(0, 4);
  const ha = ls.reduce((s, l) => s + haLote145(f, l), 0); const pl = ls.reduce((s, l) => s + n169(l.plantas), 0); const vs = [...new Set(ls.map(l => variedad152(l)).filter(Boolean))];
  const kgA = (registros || []).filter(r => String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n169(r.kg), 0);
  const spec = [['Área en café', nf145(ha, 2), 'ha'], ['Lotes', String(ls.length), ''], ['Plantas', pl ? num169(pl) : '—', ''], ['Altitud', f.altitud ? num169(f.altitud) : '—', f.altitud ? 'msnm' : ''],
    ['Variedades', vs.join(', ') || '—', ''], ['Cereza ' + A, num169(kgA), 'kg']].map(([k, v, u]) => `<div><small>${e169(k)}</small><b>${e169(v)}${u ? `<em>${u}</em>` : ''}</b></div>`).join('');
  const cards = ls.map(l => { const kg = (registros || []).filter(r => r.loteId === l.id && String(r.fecha || '').startsWith(A)).reduce((s, r) => s + n169(r.kg), 0); 
    const ed = l.fechaSiembra ? Math.max(0, (new Date(hoy169()) - new Date(l.fechaSiembra)) / (365.25 * 864e5)) : null;
    return `<button type="button" class="f3-lote" onclick="loteFinca3('${e169(l.id)}')"><span class="cod">${e169(corto152(l))}</span><canvas data-lote="${e169(l.id)}" aria-hidden="true"></canvas>
      <span class="dat"><span>${e169(variedad152(l) || '—')}</span><span>${nf145(haLote145(f, l), 2)} ha</span></span><span class="dat"><span>${ed != null ? num169(ed, 1) + ' años' : 'Sin fecha de siembra'}</span><span>${num169(kg)} kg en ${A}</span></span></button>`; }).join('');
  const lugar = [f.vereda, f.municipio, f.departamento].filter(Boolean).join(', ');
  return `<figure class="f3-lam"><canvas aria-label="Plano de ${e169(f.nombre || 'la finca')}"></canvas></figure>
    <div class="f3-titulo"><p>${e169(lugar)}</p><h1>${ls.length} ${ls.length === 1 ? 'lote' : 'lotes'} de café en ${nf145(ha, 2)} hectáreas${f.altitud ? ', a ' + num169(f.altitud) + ' metros' : ''}.</h1></div>
    <div class="f3-spec">${spec}</div>
    <section class="o3-sec"><h2>Los lotes</h2><p class="o3-lectura">Deslice para verlos todos. Cada uno abre su ficha.</p><div class="f3-lotes">${cards}</div></section>
    <section class="o3-sec"><h2>Todo lo de la Finca</h2>${indice3('finca')}</section>`;
}
function lienzosFinca3() { const cv = document.querySelector('.f3-lam canvas'); if (!cv) return; const { c, W, H } = lienzo3(cv); const pc = W > 700;
  try { dibujarLamina169(c, W, H, { papel: '#EFE6D5', tinta: '#1B1F1A', yLetra: H * (pc ? .46 : .45), maxLetra: pc ? 300 : 210, pad: pc ? { t: H * .22, r: W * .3, b: H * .14, l: W * .3 } : { t: H * .33, r: W * .2, b: H * .12, l: W * .2 },
    esquinas: { tl: 'Ficha técnica', tr: (() => { try { return (finca145().sigla || '') + ''; } catch (e) { return ''; } })() } }); } catch (e) {}
  document.querySelectorAll('.f3-lote canvas').forEach(cv => { try { loteLienzo3(cv); } catch (e) {} });
  esperaFoto3(); }
function loteLienzo3(cv) { const { c, W, H } = lienzo3(cv); const f = finca145(); const l = lotes145(f).find(x => x.id === cv.dataset.lote); if (!l) return;
  const T0 = escena145(f, 600, 600, 1, 0, 0, { t: 20, r: 20, b: 20, l: 20 }); const y = T0 && T0.polys.find(([z]) => z.id === l.id); if (!y) return;
  const P = y[1].poly.map(p => T0.aP(p[0], p[1])); const xs = P.map(p => p[0]), ys = P.map(p => p[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const k = Math.min((W - 24) / w, (H - 24) / h); const ox = (W - w * k) / 2 - x0 * k, oy = (H - h * k) / 2 - y0 * k; const Q = P.map(p => [p[0] * k + ox, p[1] * k + oy]);
  const cam = () => { c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  c.save(); cam(); c.shadowColor = 'rgba(27,31,26,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 10; c.fillStyle = '#26382D'; c.fill(); c.restore();
  const F = foto145(f); const im = F && F.im && F.im.complete && F.im.naturalWidth ? F.im : null;
  if (im) { const a = T0.aP(F.a[0], F.a[1]), b = T0.aP(F.b[0], F.b[1]); c.save(); cam(); c.clip(); c.filter = 'brightness(1.08) saturate(1.06)'; c.drawImage(im, a[0] * k + ox, a[1] * k + oy, (b[0] - a[0]) * k, (b[1] - a[1]) * k); c.restore(); }
  c.save(); cam(); c.strokeStyle = '#1B1F1A'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
