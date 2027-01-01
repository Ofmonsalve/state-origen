/* ---------- HOY: la finca a todo lo alto y el día dicho en una frase ---------- */
function titular3() {
  const h = hoy169(); const C = cifras169(); const kH = kgDia3(h); const kS = n169(C.kSem), kA = n169(C.kSemA); const q = porPagar169(); const f = nomFinca3();
  const dl = kA ? Math.round((kS - kA) / kA * 100) : null; const sem = kS ? `La semana va en <b>${num169(kS)} kg</b> de cereza${dl != null && Math.abs(dl) >= 1 ? `, ${Math.abs(dl)} % ${dl >= 0 ? 'más' : 'menos'} que la anterior` : ''}.` : '';
  if (q.n > 0) return { l: ['Hoy toca', 'pagarle a', q.n + (q.n === 1 ? ' persona.' : ' personas.')], b: `Son <b>${platax169(q.tot)}</b> de cosecha y jornales pendientes. ${sem}` };
  if (kH > 0) return { l: ['Hoy van', num169(kH) + ' kg', 'de cereza.'], b: sem || 'Es la primera pesada de la semana.' };
  if (kS > 0) return { l: ['La semana', 'va en', num169(kS) + ' kg.'], b: 'Hoy no hay pesadas todavía. Todo lo pendiente está pagado.' };
  return { l: ['Buen día', 'en ' + f + '.'], b: 'No hay cosecha ni pagos pendientes. Lo que registre hoy aparece aquí.' };
}
function casaHoy3() {
  const f = (() => { try { return finca145(); } catch (e) { return null; } })(); const T = titular3(); const q = porPagar169();
  const d = new Date(); const fecha = `${DIAS3[d.getDay()]} ${d.getDate()} ${E169.MES[d.getMonth()]} · ${d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}`;
  let ls = []; try { ls = lotes145(f); } catch (e) {}
  const lotes = ls.map(l => `<button type="button" onclick="loteFinca3('${e169(l.id)}')">${e169(corto152(l))}<span>${e169(variedad152(l) || '')}</span></button>`).join('');
  const lugar = f ? [nomFinca3(), f.municipio].filter(Boolean).join(' · ') : 'State Origen';
  const acc = q.n > 0 ? `<button type="button" class="o3-pri" onclick="toque3(10);abrirPagar164()"><span>Pagar ${platax169(q.tot)}</span><u>${sv3('fl')}</u></button><button type="button" class="o3-sec2" onclick="openWizard()">${sv3('peso')}<span>Registrar la cosecha de hoy</span></button>`
    : `<button type="button" class="o3-pri" onclick="openWizard()"><span>Registrar la cosecha de hoy</span><u>${sv3('fl')}</u></button>`;
  return `<section class="h3-hero" aria-label="${e169(lugar)}"><canvas aria-hidden="true"></canvas><div class="h3-grad"></div>
      <div class="h3-meta"><span><b>${e169(lugar)}</b></span><span class="o3-num">${e169(fecha)}</span></div>
      <div class="h3-pie"><p class="h3-fase">${e169(fase3())}</p>
        <h1 class="h3-titular">${T.l.map(x => `<span class="l"><span>${e169(x)}</span></span>`).join('')}</h1>
        <p class="h3-bajada">${T.b}</p>${lotes ? `<div class="h3-lotes" aria-label="Lotes">${lotes}</div>` : ''}</div></section>
    <div class="o3-sec"><div class="o3-acciones">${acc}</div></div>
    <div class="o3-cols">
      <section class="o3-sec"><h2>La semana en la finca</h2>${tableroHoy3()}</section>
      <section class="o3-sec"><h2>El año cafetero</h2><p class="o3-lectura">${lecturaAnio3()}</p><div class="h3-anio">${anio3()}</div></section>
    </div>
    ${avisos3()}
    <section class="o3-sec"><h2>Todo lo de Hoy</h2>${indice3('hoy')}<button type="button" class="o3-sec2" style="margin-top:24px" onclick="disenoAnterior3()">Usar el diseño anterior</button></section>`;
}
/* cuatro líneas, una por asunto, como el tablero de un aeropuerto */
function tableroHoy3() {
  const C = cifras169(); const q = porPagar169(); const kS = n169(C.kSem), kA = n169(C.kSemA); let P = null; try { P = precioRefCarga(); } catch (e) {}
  const dl = kA ? Math.round((kS - kA) / kA * 100) : null;
  const abiertas = (() => { try { return (ordenes || []).filter(o => !/cerr|termin|complet|anul/i.test(o.estado || '')).length; } catch (e) { return 0; } })();
  const fila = (l, v, s, fn, cls) => `<button type="button" class="o3-fila" onclick="${fn}"><span class="l">${l}</span><span class="v ${cls || ''}">${v}</span>${s ? `<span class="s">${s}</span>` : ''}</button>`;
  return `<div class="o3-tabla">
    ${fila('Cereza esta semana', num169(kS) + '<small>kg</small>', dl != null ? `<span class="${dl >= 0 ? 'up' : 'dn'}">${dl >= 0 ? '▲' : '▼'} ${Math.abs(dl)} %</span> frente a la semana pasada (${num169(kA)} kg)` : 'Primera semana con pesadas', "irEsp3('cosecha')")}
    ${fila('Por pagar', q.tot ? platax169(q.tot) : '$0', q.n ? q.n + (q.n === 1 ? ' persona espera su pago' : ' personas esperan su pago') : 'Nadie tiene pagos pendientes', 'abrirPagar164()', q.tot ? 'aviso' : '')}
    ${fila('Carga de pergamino', P && P.v ? platax169(P.v) : '—', P && P.fecha ? 'Precio de referencia del ' + fcorta169(P.fecha) : 'Sin precio de referencia', "irEsp3('negocio')")}
    ${fila('Órdenes abiertas', String(abiertas), abiertas ? 'Labores por hacer o por cerrar' : 'No hay órdenes sin cerrar', "abrir3('operacion')")}
  </div>`;
}
/* los doce meses hasta hoy en un círculo; la aguja marca el día */
function meses3() { const h = hoy169(); const y = +h.slice(0, 4), m = +h.slice(5, 7) - 1; const M = [];
  for (let i = 11; i >= 0; i--) { const mm = (m - i + 12) % 12, yy = y - (m - i < 0 ? 1 : 0); const k = yy + '-' + String(mm + 1).padStart(2, '0'); M.push({ k, m: mm, kg: 0, hoy: i === 0 }); }
  const ix = {}; M.forEach((x, i) => ix[x.k] = i); (registros || []).forEach(r => { const i = ix[String(r.fecha || '').slice(0, 7)]; if (i != null) M[i].kg += n169(r.kg); }); return M; }
function lecturaAnio3() { const M = meses3(); const t = M.reduce((s, x) => s + x.kg, 0); if (!t) return 'Aún no hay kilos en los últimos doce meses.';
  const top = M.slice().sort((a, b) => b.kg - a.kg)[0]; const mes = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `En doce meses salieron <b>${num169(t)} kg</b> de cereza. El mes más fuerte fue <b>${mes[top.m]}</b>, con ${num169(top.kg)} kg.`; }
function anio3() {
  const M = meses3(); const t = M.reduce((s, x) => s + x.kg, 0); const mx = Math.max(1, ...M.map(x => x.kg)); const R0 = 92, R1 = 150, S = 360, c = S / 2; const L = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const pol = (r, a) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const barras = M.map((x, i) => { const a0 = (i / 12) * Math.PI * 2 + .05, a1 = ((i + 1) / 12) * Math.PI * 2 - .05; const r = R0 + (R1 - R0 - 14) * (x.kg / mx) + (x.kg ? 4 : 1.5);
    const p = [pol(R0, a0), pol(r, a0), pol(r, a1), pol(R0, a1)]; const lb = pol(R1 + 2, (a0 + a1) / 2);
    return `<path class="barra${x.hoy ? ' hoy' : ''}" style="animation-delay:${i * 35}ms" d="M${p[0]} L${p[1]} A${r} ${r} 0 0 1 ${p[2]} L${p[3]} A${R0} ${R0} 0 0 0 ${p[0]}Z"><title>${L[x.m]}: ${num169(x.kg)} kg</title></path><text class="mes${x.hoy ? ' hoy' : ''}" x="${lb[0].toFixed(1)}" y="${lb[1].toFixed(1)}" text-anchor="middle" dominant-baseline="middle">${L[x.m]}</text>`; }).join('');
  const dm = +hoy169().slice(8, 10) / 31; const ag = ((11 + dm) / 12) * Math.PI * 2; const a1 = pol(R0 - 6, ag), a2 = pol(R1 - 8, ag);
  return `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="Kilos de cereza por mes en los últimos doce meses"><circle class="aro" cx="${c}" cy="${c}" r="${R0 - 1}"/>${barras}
    <line class="aguja" x1="${a1[0].toFixed(1)}" y1="${a1[1].toFixed(1)}" x2="${a2[0].toFixed(1)}" y2="${a2[1].toFixed(1)}"/>
    <text class="c1" x="${c}" y="${c + 6}" text-anchor="middle">${num169(t)}</text><text class="c2" x="${c}" y="${c + 30}" text-anchor="middle">kg en 12 meses</text></svg>`;
}
function avisos3() { let A = []; try { A = alertasActuales() || []; } catch (e) {} if (!A.length) return '';
  const lim = t => String(t || '').replace(/<[^>]+>/g, '').trim();
  return `<section class="o3-sec"><h2>Pide su atención</h2><div>${A.slice(0, 5).map(a => { const tx = lim(a.html); const i = tx.indexOf('. ');
    const ti = a.html && /<b>/.test(a.html) ? lim((a.html.match(/<b>(.*?)<\/b>/) || [])[1]) : (i > 0 ? tx.slice(0, i) : tx); const re = tx.replace(ti, '').replace(/^[\s.:,]+/, '');
    return `<div class="o3-aviso"><b>${e169(ti)}</b>${re ? `<span>${e169(re)}</span>` : ''}${a.fn ? `<button type="button" class="${a.sev === 'info' ? 'sec' : ''}" onclick="${e169(a.fn)}">${e169(a.cta || 'Ver')}</button>` : ''}</div>`; }).join('')}</div></section>`; }
function loteFinca3(id) { try { E169.lote = id; mapaSt.loteId = id; } catch (e) {} abrir3('lote'); }
function disenoAnterior3() { try { localStorage.setItem('so-o3', '0'); } catch (e) {} location.reload(); }

/* la foto aérea cubre todo; la finca queda arriba del centro, con su lindero en trazo fino */
function lienzosHoy3() {
  const cv = document.querySelector('.h3-hero canvas'); if (!cv) return; let f = null; try { f = finca145(); } catch (e) {} if (!f) return;
  const { c, W, H } = lienzo3(cv); const pc = W > 700;
  const pad = pc ? { t: H * .14, r: W * .08, b: H * .3, l: W * .46 } : { t: H * .13, r: W * .1, b: H * .5, l: W * .1 };
  const T = escena145(f, W, H, 1, 0, 0, pad); if (!T) return;
  try { fondoOr169(c, f, T, W, H); } catch (e) { c.fillStyle = '#0C0B0A'; c.fillRect(0, 0, W, H); }
  const F = foto145(f); const im = F && F.im && F.im.complete && F.im.naturalWidth ? F.im : null;
  if (im && T.fp) { try { const a = T.aP(F.a[0], F.a[1]), b = T.aP(F.b[0], F.b[1]); c.save(); c.beginPath(); trazar145(c, T, T.fp); c.clip(); c.filter = 'brightness(1.14) saturate(1.1) contrast(1.04)'; c.drawImage(im, a[0], a[1], b[0] - a[0], b[1] - a[1]); c.restore(); } catch (e) {} }
  if (T.fp) { c.save(); c.beginPath(); trazar145(c, T, T.fp); c.strokeStyle = 'rgba(246,239,227,.95)'; c.lineWidth = 1.4; c.stroke(); c.restore(); }
  (T.polys || []).forEach(([l, o]) => { c.save(); c.beginPath(); trazar145(c, T, o.poly); c.setLineDash([3, 5]); c.strokeStyle = 'rgba(246,239,227,.6)'; c.lineWidth = 1; c.stroke(); c.restore();
    let sx = 0, sy = 0; o.poly.forEach(p => { const q = T.aP(p[0], p[1]); sx += q[0]; sy += q[1]; }); const x = sx / o.poly.length, y = sy / o.poly.length;
    c.save(); c.font = '500 11px "O3 Mono", ui-monospace, monospace'; c.fillStyle = 'rgba(246,239,227,.92)'; c.textAlign = 'center'; c.fillText(corto152(l), x, y + 4); c.restore(); });
  /* coordenadas y escala, pequeñas, como en un plano */
  try { c.save(); c.font = '500 10px "O3 Mono", ui-monospace, monospace'; c.fillStyle = 'rgba(246,239,227,.62)'; const g = f.geoRef; if (g) { c.textAlign = 'right'; c.fillText(num169(g.lat, 4) + ' N  ' + num169(Math.abs(g.lon), 4) + ' O', W - 20, H * (pc ? .12 : .1) + 24); }
    if (f.altitud) { c.fillText(num169(f.altitud) + ' msnm', W - 20, H * (pc ? .12 : .1) + 40); } c.restore(); } catch (e) {}
  esperaFoto3(); paralaje3();
}
