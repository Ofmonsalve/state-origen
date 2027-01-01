/* ---------- REGISTRAR: una bandeja que sube desde el orbe. Lo que más registra arriba, grande; lo demás un toque más abajo ---------- */
function abrirBandeja3() {
  const b = document.getElementById('o3-bandeja'); if (!b) return; toque3(10); let top = []; try { top = masUsadas57(5); } catch (e) {}
  if (!top.some(a => a.k === 'pago')) { const p = ACC57.find(a => a.k === 'pago'); if (p) top = [top[0], p].concat(top.slice(1, 4)).filter(Boolean); }
  const d = new Date(); const cab = `${DIAS3[d.getDay()]} ${d.getDate()} ${E169.MES[d.getMonth()]} · ${nomFinca3()}`;
  const ctx = k => { try { return ctxAccion169(k) || ''; } catch (e) { return ''; } };
  const sig = (() => { try { return continuar57() || []; } catch (e) { return []; } })();
  const grupos = [...new Set(ACC57.map(a => a.g))];
  b.classList.remove('todo');
  b.innerHTML = `<div class="b3-cab"><div><small>${e169(cab)}</small><h2>¿Qué pasó hoy?</h2></div><button type="button" class="b3-x" onclick="cerrarBandeja3()" aria-label="Cerrar">×</button></div>
    <div class="b3-cuerpo">
      <div class="b3-grid">${top.map(a => `<button type="button" onclick="hacer3('${a.k}')"><i>${svg57(a.k)}</i><span><b>${e169(a.t)}</b>${ctx(a.k) ? `<small>${e169(ctx(a.k))}</small>` : ''}</span></button>`).join('')}</div>
      ${sig.length ? `<div class="b3-todo" style="display:block"><h3>Siga donde quedó</h3>${sig.map(c => `<button type="button" onclick="cerrarBandeja3();setTimeout(()=>{${e169(c.fn)}},40)"><b>${e169(c.t)}</b><span>${e169(c.s)}</span></button>`).join('')}</div>` : ''}
      <button type="button" class="b3-mas" onclick="document.getElementById('o3-bandeja').classList.add('todo')">Todo lo que se puede registrar</button>
      <div class="b3-todo">${grupos.map(g => `<h3>${e169(g)}</h3>${ACC57.filter(a => a.g === g).map(a => `<button type="button" onclick="hacer3('${a.k}')"><b>${e169(a.t)}</b><span>${e169(a.s)}</span></button>`).join('')}`).join('')}</div>
    </div>`;
  document.documentElement.classList.add('o3-bandeja');
}
function cerrarBandeja3() { document.documentElement.classList.remove('o3-bandeja'); }
function hacer3(k) { cerrarBandeja3(); try { hacer57(k); } catch (e) { try { dlog('✗ registrar o3: ' + e.message, 'err'); } catch (x) {} } }
(function () { try { const _c = centroRegistro57; centroRegistro57 = function () { if (O3.montado) return abrirBandeja3(); return _c.apply(this, arguments); };
  try { window.centroRegistro57 = centroRegistro57; window.abrirRegistrar = centroRegistro57; abrirRegistrar = centroRegistro57; } catch (e) {} } catch (e) {} })();
