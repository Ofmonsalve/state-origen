/* ================= v159 · Ventas por valor del kilo =================
   Omar (30 dic): en las ventas «normalmente se maneja así, valor carga y valor kilo. Con el valor kilo se multiplica por la cantidad».
   La venta ya se guardaba por kilo (el valor de la carga se dividía entre 125), así que las ventas guardadas no cambian: ahora se
   escribe el valor del kilo, la carga se calcula sola (y se puede escribir cualquiera de los dos) y el total dice kilos × valor del kilo. */
(function () { try { const _a = abrirVenta; abrirVenta = function (id) { const r = _a.apply(this, arguments); try { kiloVenta159(); } catch (e) {} return r; }; } catch (e) {}
  try { const _t = totVenta; totVenta = function () { const r = _t.apply(this, arguments); try { const v = leerVenta(); let h = document.getElementById('vt-k159'); const tot = document.getElementById('vt-tot'); if (tot && !h) { tot.insertAdjacentHTML('beforebegin', '<p class="vt-k159" id="vt-k159"></p>'); h = document.getElementById('vt-k159'); }
      if (h) h.innerHTML = v.kg && v.precio ? `<b>${num(redondear(v.kg, 1))} kg</b> × <b>${fmt(Math.round(v.precio))}</b> el kilo = <b>${fmt(Math.round(v.kg * v.precio))}</b> · ${num(redondear(v.kg / CARGA, 2))} cargas a ${fmt(Math.round(v.precio * CARGA))}` : 'Escriba los kilos y el valor del kilo.'; } catch (e) {} return r; }; } catch (e) {} })();
function kiloVenta159() { const pc = document.getElementById('vt-pc'); if (!pc || document.getElementById('vt-kv159')) return; const lab = pc.closest('label'); if (lab && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.textContent = 'Valor de la carga de 125 kg ($)';
  const v0 = n0(pc.value) ? Math.round(n0(pc.value) / CARGA) : ''; lab.insertAdjacentHTML('beforebegin', `<label class="f vt-kv">Valor del kilo ($)<input id="vt-kv159" type="text" inputmode="numeric" value="${v0}" placeholder="Ej. 17.000"></label>`);
  const kv = document.getElementById('vt-kv159'); const limpio = s => n0(String(s).replace(/[^\d,]/g, '').replace(',', '.'));
  kv.addEventListener('input', () => { const k = limpio(kv.value); pc.value = k ? Math.round(k * CARGA) : ''; pc.dispatchEvent(new Event('input', { bubbles: true })); try { totVenta(); } catch (e) {} });
  pc.addEventListener('input', e => { if (e.isTrusted) { const c = n0(pc.value); kv.value = c ? Math.round(c / CARGA) : ''; } }); try { totVenta(); } catch (e) {} }
