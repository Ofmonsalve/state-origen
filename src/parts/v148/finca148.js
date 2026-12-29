/* ================= v148 · Al tocar Finca: Finca en vivo de primera, la lámina como opción =================
   La hoja de Finca abría siempre la lámina (Trazar la finca, lotes, Abrir en 3D). Ahora arriba hay un selector
   Finca en vivo / Lámina. Finca en vivo muestra la vista aérea con sus lotes y lo más importante, y se abre con un toque;
   cada lote se puede abrir directo. La elección queda guardada en este celular. */
const VF148 = { k: 'so-fin-vista' };
function vistaFin148() { try { return localStorage.getItem(VF148.k) === 'lamina' ? 'lamina' : 'vivo'; } catch (e) { return 'vivo'; } }
function ponerVistaFin148(v) { try { localStorage.setItem(VF148.k, v); } catch (e) {} pintarFin148(); }
function abrirVivo148(id) { cerrar117(); ir('vivo'); if (id) setTimeout(() => { try { abrirLote145(id); window.scrollTo(0, 0); } catch (e) {} }, 120); }
function entradaVivo148(f) {
  const modo = VV145.modo; VV145.modo = 'finca'; let S, O, C, P; try { S = saludFinca145(f); O = ordenes145(f); C = clima145(f); P = plantas145(f); } finally { VV145.modo = modo; }
  const ls = lotes145(f), ha = ls.reduce((s, l) => s + haLote145(f, l), 0); const a = C && C.M && C.M.ahora && C.M.ahora.t != null ? C.M.ahora : null;
  const k = [];
  if (a) k.push(`<span><em>${nf145(a.t, 0)}°</em>${esc(COD_TIEMPO145(n0(a.cod)).toLowerCase())}</span>`);
  k.push(S ? `<span><em class="${tono145(S.s)}">${nf145(S.s)}</em>sanidad</span>` : `<span><em>${P && P.vivas ? nf145(P.vivas) : '—'}</em>plantas vivas</span>`);
  k.push(`<span><em>${nf145(ha, 2)}</em>ha · ${ls.length} ${ls.length === 1 ? 'lote' : 'lotes'}</span>`);
  if (O.length) k.push(`<span><em>${O.length}</em>${O.length === 1 ? 'orden abierta' : 'órdenes abiertas'}</span>`);
  const lotes = ls.map(l => { let s = null; try { s = salud145(l.id); } catch (e) {}
    return `<button type="button" class="vf148-l" onclick="abrirVivo148('${l.id}')"><i class="${s ? tono145(s.s) : ''}"></i><b>${esc(corto145(l))}</b><small>${esc(var145(l) || 'Lote')} · ${nf145(haLote145(f, l), 2)} ha</small><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`; }).join('');
  return `<section id="vv-fin148" class="vv-hoy"><button type="button" class="vv-hoy-in" onclick="abrirVivo148()" aria-label="Abrir ${esc(f.nombre)} en vivo"><canvas aria-hidden="true"></canvas><span class="vv-hoy-tx"><small><i class="vv-pulse"></i>Finca en vivo</small><b>${esc(f.nombre)}</b><span class="vv-hoy-k">${k.slice(0, 3).join('')}</span></span><span class="vv-hoy-go">Abrir el tablero<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>
    <div class="vf148-ls" aria-label="Abrir un lote">${lotes}</div></section>`;
}
function pintarFin148() {
  const s = document.querySelector('#u117-ind .u117-sheet'); if (!s) return; const f = finca145(); const lam = s.querySelector('.f121');
  let w = s.querySelector('.vf148'); if (!f || !lotes145(f).length) { if (w) w.remove(); if (lam) lam.hidden = false; return; }
  const v = vistaFin148();
  if (!w) { w = document.createElement('div'); w.className = 'vf148'; const h = s.querySelector('header'); if (lam) lam.before(w); else if (h) h.after(w); else s.prepend(w); }
  w.innerHTML = `<div class="vf148-seg" role="tablist" aria-label="Cómo ver la finca"><button type="button" role="tab" aria-selected="${v === 'vivo'}" class="${v === 'vivo' ? 'on' : ''}" onclick="ponerVistaFin148('vivo')"><i class="vv-pulse"></i>Finca en vivo</button><button type="button" role="tab" aria-selected="${v === 'lamina'}" class="${v === 'lamina' ? 'on' : ''}" onclick="ponerVistaFin148('lamina')">Lámina</button></div>${v === 'vivo' ? entradaVivo148(f) : ''}`;
  if (lam) lam.hidden = v === 'vivo';
  if (v === 'vivo') { const cv = w.querySelector('canvas'); if (cv) requestAnimationFrame(() => { try { const W = cv.clientWidth || 320, H = cv.clientHeight || 200; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const T = escena145(f, W, H, 1, 0, 0, { t: 16, r: 16, b: 16, l: Math.round(W * .34) }); const ctx = cv.getContext && cv.getContext('2d'); if (T && ctx) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pintar145(ctx, f, T, { mini: true }); } } catch (e) {} }); }
}
(function () { try { const _i = indice117; indice117 = function (k) { const r = _i.apply(this, arguments); try { if (k === 'fin') pintarFin148(); } catch (e) { try { dlog('✗ Finca en vivo en la hoja de Finca: ' + e.message, 'err'); } catch (x) {} } return r; }; } catch (e) {} })();
