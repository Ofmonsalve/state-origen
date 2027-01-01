/* ---------- COSECHA: la cifra de la semana, la gráfica que se lee con el dedo y la gente ---------- */
function serieCos3(n) { const h = hoy169(); const m = {}, p = {}; (registros || []).forEach(r => { m[r.fecha] = (m[r.fecha] || 0) + n169(r.kg); (p[r.fecha] = p[r.fecha] || new Set()).add(r.trabajadorId || r.recolector); });
  const D = []; for (let i = n - 1; i >= 0; i--) { const d = dias169(h, -i); D.push({ d, kg: m[d] || 0, n: p[d] ? p[d].size : 0 }); } return D; }
function diasTemporada3() { /* desde la primera pesada de la racha actual (sin cortes de más de 30 días) */
  const F = [...new Set((registros || []).map(r => r.fecha))].sort(); if (!F.length) return 14; let i = F.length - 1;
  while (i > 0 && (new Date(F[i] + 'T12:00:00') - new Date(F[i - 1] + 'T12:00:00')) / 864e5 <= 30) i--;
  return Math.max(14, Math.min(366, Math.round((new Date(hoy169() + 'T12:00:00') - new Date(F[i] + 'T12:00:00')) / 864e5) + 1)); }
function casaCosecha3() {
  const C = cifras169(); const kS = n169(C.kSem), kA = n169(C.kSemA); const q = porPagar169(); const R = registros || [];
  const lu = lunes46(hoy169()); const Rs = R.filter(r => r.fecha >= lu); const hS = Rs.reduce((s, r) => s + n169(r.horas), 0);
  const dl = kA ? Math.round((kS - kA) / kA * 100) : null;
  let concl = 'Aún no hay pesadas esta semana.';
  if (kS) { const kgh = hS ? kS / hS : 0; const MT = (() => { try { return metas(); } catch (e) { return {}; } })(); const meta = n169(MT.metaKgH);
    concl = `${dl != null ? `<b>${Math.abs(dl)} % ${dl >= 0 ? 'más' : 'menos'}</b> que la semana pasada. ` : ''}Cada persona rinde <b>${num169(kgh, 1)} kg por hora</b>${meta ? (kgh >= meta ? ', por encima de su meta de ' + num169(meta) : ', por debajo de su meta de ' + num169(meta)) : ''}.`; }
  const P = gentePend3(); const pend = {}; P.forEach(x => pend[x.id] = x.neto);
  const S7 = {}; const d7 = serieCos3(7).map(x => x.d); R.filter(r => r.fecha >= d7[0]).forEach(r => { const k = r.trabajadorId || r.recolector; S7[k] = S7[k] || { kg: 0, h: 0, dias: {}, nom: r.recolector || '' }; S7[k].kg += n169(r.kg); S7[k].h += n169(r.horas); S7[k].dias[r.fecha] = (S7[k].dias[r.fecha] || 0) + n169(r.kg); });
  try { (trabajadores || []).forEach(t => { if (S7[t.id]) S7[t.id].nom = t.nombre; }); } catch (e) {}
  const G = Object.entries(S7).sort((a, b) => b[1].kg - a[1].kg); const mx = Math.max(1, ...G.flatMap(([, g]) => Object.values(g.dias)));
  const gente = G.map(([id, g], i) => { const mini = d7.map(d => `<i class="${d === hoy169() ? 'h' : ''}" style="height:${Math.max(2, Math.round((g.dias[d] || 0) / mx * 16))}px"></i>`).join('');
    return `<button type="button" class="o3-fila" onclick="toque3(6);abrirPagar164({solo:'${e169(id)}'})"><span class="av${i === 0 ? ' top' : ''}">${e169(ini169(g.nom))}</span><span class="n">${e169(g.nom)}</span><span class="v">${num169(g.kg)}<small>kg</small></span>
      <span class="s"><span class="mini" aria-hidden="true">${mini}</span>${g.h ? num169(g.kg / g.h, 1) + ' kg/h' : ''}${pend[id] ? ' · por pagar ' + platax169(pend[id]) : ' · al día'}</span></button>`; }).join('');
  const ult = R.map(r => r.fecha).sort().pop();
  const acc = q.n ? `<button type="button" class="o3-pri" onclick="toque3(10);abrirPagar164()"><span>Pagar ${platax169(q.tot)} a ${q.n} ${q.n === 1 ? 'persona' : 'personas'}</span><u>${sv3('fl')}</u></button><button type="button" class="o3-sec2" onclick="openWizard()">${sv3('peso')}<span>Registrar la cosecha de hoy</span></button>`
    : `<button type="button" class="o3-pri" onclick="openWizard()"><span>Registrar la cosecha de hoy</span><u>${sv3('fl')}</u></button>`;
  const rangos = [[7, '7 días'], [14, '14 días'], [30, '30 días'], [0, 'Temporada']].map(([n, t]) => `<button type="button" aria-pressed="${O3.rango === n}" onclick="O3.rango=${n};grafCos3()">${t}</button>`).join('');
  return `<header class="c3-cab"><p class="c3-esp"><span>${e169(fase3())}</span><span class="o3-num">${ult ? fcorta169(ult) : ''}</span></p>
      <p class="c3-cifra"><b class="o3-num" data-cuenta="${kS}">${num169(kS)}</b><span>kg de cereza<br>esta semana</span></p>
      <p class="c3-concl">${concl}</p>
      <div class="c3-rangos" role="group" aria-label="Periodo">${rangos}</div>
      <div class="c3-graf" id="c3-graf"></div><p class="c3-lee o3-num" id="c3-lee" aria-live="polite"></p></header>
    <div class="o3-sec"><div class="o3-acciones">${acc}</div></div>
    <div class="o3-cols"><section class="o3-sec c3-gente"><h2>Quién recogió</h2><p class="o3-lectura">Los últimos siete días. Toque a una persona para ver y pagar lo suyo.</p><div class="o3-tabla">${gente || '<p class="o3-lectura">Nadie ha recogido en los últimos siete días.</p>'}</div></section>
    <section class="o3-sec"><h2>Todo lo de Cosecha</h2>${indice3('cosecha')}</section></div>`;
}
function grafCos3() {
  const el = document.getElementById('c3-graf'); if (!el) return; const n = O3.rango || diasTemporada3(); const D = serieCos3(n); const W = Math.max(300, el.clientWidth - 40), H = 170, top = 12, bot = 22;
  document.querySelectorAll('.c3-rangos button').forEach(b => b.setAttribute('aria-pressed', String(+((b.getAttribute('onclick').match(/rango=(\d+)/) || [])[1]) === O3.rango)));
  const mx = Math.max(1, ...D.map(x => x.kg)); const bw = W / D.length; const con = D.filter(x => x.kg); const prom = con.length ? con.reduce((s, x) => s + x.kg, 0) / con.length : 0;
  const Y = v => H - bot - (H - bot - top) * v / mx;
  const rs = D.map((x, i) => { const h = x.kg ? Math.max(3, H - bot - Y(x.kg)) : 1.5; return `<rect data-i="${i}" x="${(i * bw + bw * .14).toFixed(1)}" y="${(H - bot - h).toFixed(1)}" width="${Math.max(1, bw * .72).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3, bw * .2).toFixed(1)}" class="${i === D.length - 1 ? 'hoy' : ''}"/>`; }).join('');
  const et = [0, Math.floor(D.length / 2), D.length - 1].map(i => `<text class="eje" x="${(i * bw + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="${i === 0 ? 'start' : i === D.length - 1 ? 'end' : 'middle'}">${i === D.length - 1 ? 'hoy' : fcorta169(D[i].d)}</text>`).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Kilos por día">${rs}${prom ? `<line class="ritmo" x1="0" x2="${W}" y1="${Y(prom).toFixed(1)}" y2="${Y(prom).toFixed(1)}"/>` : ''}${et}</svg>`;
  const lee = document.getElementById('c3-lee'); const tot = D.reduce((s, x) => s + x.kg, 0);
  const base = `${num169(tot)} kg en ${n} días · promedio ${num169(prom)} kg los días con cosecha`; if (lee) lee.textContent = base;
  const sv = el.querySelector('svg'); let ult = -1;
  const mover = e => { const r = sv.getBoundingClientRect(); const i = Math.max(0, Math.min(D.length - 1, Math.floor((e.clientX - r.left) / r.width * D.length))); if (i === ult) return; ult = i; toque3(3);
    sv.querySelectorAll('rect').forEach(b => b.classList.toggle('sel', +b.dataset.i === i)); const x = D[i]; if (lee) lee.textContent = `${diaSem3(x.d)} ${fcorta169(x.d)} · ${num169(x.kg)} kg${x.n ? ' · ' + x.n + (x.n === 1 ? ' persona' : ' personas') : ' · sin cosecha'}`; };
  const fin = () => { ult = -1; sv.querySelectorAll('rect.sel').forEach(b => b.classList.remove('sel')); if (lee) lee.textContent = base; };
  sv.addEventListener('pointerdown', e => { mover(e); }); sv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) mover(e); }); sv.addEventListener('pointerleave', fin); sv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(fin, 1600); });
}
/* la cifra grande cuenta hasta su valor, una sola vez por apertura */
function cuenta3(el) { if (!el || quieto3() || el.dataset.contado) return; el.dataset.contado = '1'; const v = +el.dataset.cuenta || 0; if (!v) return; const t0 = performance.now(), d = 700;
  const paso = t => { const k = Math.min(1, (t - t0) / d); const e = 1 - Math.pow(1 - k, 3); el.textContent = num169(Math.round(v * e)); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
function lienzosCosecha3() { grafCos3(); cuenta3(document.querySelector('.c3-cifra b')); }
