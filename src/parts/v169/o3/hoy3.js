/* ---------- HOY · inmersivo: la finca como maqueta sobre luz de estudio; lo que se debe apilado como tarjetas ---------- */
function saludo3() { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
function nombreUsuario3() { try { const u = (typeof usuarioActual === 'function' ? usuarioActual() : null) || (typeof auth !== 'undefined' && auth && auth.currentUser) || null; const n = u && (u.displayName || u.nombre); if (n) return String(n).split(' ')[0]; } catch (e) {}
  try { const p = JSON.parse(localStorage.getItem('so-perfil') || 'null'); if (p && p.nombre) return String(p.nombre).split(' ')[0]; } catch (e) {} return ''; }
function casaHoy3() {
  const f = (() => { try { return finca145(); } catch (e) { return null; } })(); const C = cifras169(); const q = porPagar169(); const kS = n169(C.kSem), kA = n169(C.kSemA);
  const dl = kA ? Math.round((kS - kA) / kA * 100) : null; let P = null; try { P = precioRefCarga(); } catch (e) {}
  const d = new Date(); const fecha = `${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][d.getDay()]} ${d.getDate()} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]}`;
  const nom = nombreUsuario3(); const lugar = f ? [nomFinca3(), f.altitud ? num169(f.altitud) + ' m' : ''].filter(Boolean).join(' · ') : 'State Origen';
  const P4 = gentePend3(); const caras = P4.slice(0, 4).map(x => `<i>${e169(ini169(x.nom))}</i>`).join('') + (P4.length > 4 ? `<i>+${P4.length - 4}</i>` : '');
  const tarjeta = q.n > 0 ? `<button type="button" class="h3-pago vidrio3 cereza3" onclick="toque3(10);abrirPagar164()"><span class="k"><span>Por pagar hoy</span><span class="caras3">${caras}</span></span>
        <b class="o3-num">${platax169(q.tot)}</b><span class="k"><span>${q.n} ${q.n === 1 ? 'persona' : 'personas'} · cosecha y jornales</span><u class="btn3">Pagar</u></span></button>`
    : `<button type="button" class="h3-pago vidrio3" onclick="openWizard()"><span class="k"><span>Hoy</span><span class="caras3"></span></span><b>${kgDia3(hoy169()) ? num169(kgDia3(hoy169())) + ' kg' : 'Todo al día'}</b><span class="k"><span>${kgDia3(hoy169()) ? 'de cereza pesados hoy' : 'Nadie espera un pago'}</span><u class="btn3">Registrar cosecha</u></span></button>`;
  return `<section class="h3i" aria-label="${e169(lugar)}"><div class="luz3"></div>
      <div class="h3-top"><span class="o3-m">${e169(lugar)}</span><button type="button" class="av3" onclick="abrir3('ajustes')" aria-label="Ajustes">${e169(ini169(nom || nomFinca3()))}</button></div>
      <div class="h3-sal"><p class="o3-m">${e169(fecha)} · ${e169(fase3().split(' · ').slice(0, 2).join(' · '))}</p><h1>${e169(saludo3())}${nom ? ',<br>' + e169(nom) + '.' : '.'}</h1></div>
      <div class="mq3" id="mq3-hoy" onclick="irEsp3('finca')"><div class="mq3-esp"></div></div>
      <div class="h3-pila"><i class="h3-c2 vidrio3"></i><i class="h3-c1 vidrio3"></i>${tarjeta}</div>
      <div class="h3-mini">
        <button type="button" class="vidrio3" onclick="irEsp3('cosecha')"><img src="neblina3d/o3/monton.webp" alt="" decoding="async"><span><b class="o3-num">${num169(kS)} kg</b><small class="${dl == null ? '' : dl >= 0 ? 'up' : 'dn'}">${dl == null ? 'esta semana' : (dl >= 0 ? '▲ ' : '▼ ') + Math.abs(dl) + ' % semana'}</small></span></button>
        <button type="button" class="vidrio3" onclick="irEsp3('negocio')"><span><b class="o3-num">${P && P.v ? platax169(P.v) : '—'}</b><small>carga${P && P.fecha ? ' · ' + fcorta169(P.fecha) : ''}</small></span></button>
      </div></section>
    ${avisos3()}
    <section class="o3-sec"><h2>El año cafetero</h2><p class="o3-lectura">${lecturaAnio3()}</p><div class="h3-anio vidrio3">${anio3()}</div></section>
    <section class="o3-sec"><h2>Todo lo de Hoy</h2>${indice3('hoy')}<button type="button" class="o3-sec2" style="margin-top:24px" onclick="disenoAnterior3()">Volver a la navegación de antes</button></section>`;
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
  return `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="Kilos de cereza por mes en los últimos doce meses"><defs><linearGradient id="h3g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8a63"/><stop offset="1" stop-color="#9b2c16"/></linearGradient></defs><circle class="aro" cx="${c}" cy="${c}" r="${R0 - 1}"/>${barras}
    <line class="aguja" x1="${a1[0].toFixed(1)}" y1="${a1[1].toFixed(1)}" x2="${a2[0].toFixed(1)}" y2="${a2[1].toFixed(1)}"/>
    <text class="c1" x="${c}" y="${c + 6}" text-anchor="middle">${num169(t)}</text><text class="c2" x="${c}" y="${c + 30}" text-anchor="middle">kg en 12 meses</text></svg>`;
}
function avisos3() { let A = []; try { A = alertasActuales() || []; } catch (e) {} if (!A.length) return '';
  const lim = t => String(t || '').replace(/<[^>]+>/g, '').trim();
  return `<section class="o3-sec"><h2>Pide su atención</h2><div class="o3-avisos">${A.slice(0, 5).map(a => { const tx = lim(a.html); const i = tx.indexOf('. ');
    const ti = a.html && /<b>/.test(a.html) ? lim((a.html.match(/<b>(.*?)<\/b>/) || [])[1]) : (i > 0 ? tx.slice(0, i) : tx); const re = tx.replace(ti, '').replace(/^[\s.:,]+/, '');
    return `<div class="o3-aviso vidrio3"><b>${e169(ti)}</b>${re ? `<span>${e169(re)}</span>` : ''}${a.fn ? `<button type="button" class="${a.sev === 'info' ? 'sec' : ''}" onclick="${e169(a.fn)}">${e169(a.cta || 'Ver')}</button>` : ''}</div>`; }).join('')}</div></section>`; }
function loteFinca3(id) { try { E169.lote = id; mapaSt.loteId = id; } catch (e) {} abrir3('lote'); }
function disenoAnterior3() { try { localStorage.setItem('so-o3', '0'); } catch (e) {} location.reload(); }
function lienzosHoy3() { ponerMaqueta3(document.getElementById('mq3-hoy')); }
