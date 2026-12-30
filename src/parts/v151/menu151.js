/* ================= v151 · Menús de Hoy, Cosecha, Finca y Negocio como tarjetas con la cifra de cada destino =================
   Las hojas que abre la barra de abajo eran listas de nombres. Ahora cada destino es una tarjeta con su icono y la cifra
   o el estado que más importa, sacados de los datos de la finca. Los botones y sus acciones son los mismos. */
function fig151(v) { const A = anio149(); const ano = x => String(x.fecha || '').startsWith(A); try {
  switch (v) {
    case 'panel': { const kg = (registros || []).filter(ano).reduce((s, r) => s + n0(r.kg), 0); return [f149.n(kg) + ' kg', 'cereza en ' + A]; }
    case 'personal': { const n = (trabajadores || []).length + (empleados || []).length; return [String(n), n === 1 ? 'persona' : 'personas']; }
    case 'planeacion': { const n = (ordenes || []).filter(o => o.estado !== 'Cerrada').length; return [String(n), n === 1 ? 'orden abierta' : 'órdenes abiertas']; }
    case 'operacion': { const g = (labores || []).filter(ano).reduce((s, l) => s + n0(l.costo), 0); return [f149.m(g), 'en labores ' + A]; }
    case 'inventario': { const n = (activos || []).length; return [String(n), n === 1 ? 'activo' : 'activos']; }
    case 'poscosecha': { const n = (beneficios || []).filter(ano).length; return [String(n), n === 1 ? 'bache en ' + A : 'baches en ' + A]; }
    case 'vivo': { const f = finca145(); const P = f ? plantas145(f) : null; return P && P.vivas ? [f149.n(P.vivas), 'plantas vivas'] : null; }
    case 'mapa': case 'gestion': { const L = haLotes150(); const ha = L.reduce((s, x) => s + x[1], 0); return [f149.n(ha, 2) + ' ha', L.length + (L.length === 1 ? ' lote' : ' lotes')]; }
    case 'lote': { const L = haLotes150(); return [String(L.length), L.length === 1 ? 'lote' : 'lotes']; }
    case 'campo': { const f = finca145(); const S = f ? saludFinca145(f) : null; return S ? [f149.n(S.s), 'sanidad de 100'] : ['—', 'sin muestreo']; }
    case 'agronomia': { const n = (planesAgro || []).filter(p => +p.anio === +A).length; return [String(n), 'labores en el plan']; }
    case 'suelo': { const n = new Set((suelos || []).map(s => s.loteId)).size; return [String(n), n === 1 ? 'lote analizado' : 'lotes analizados']; }
    case 'disenos': { const n = (disenos || []).length; return [String(n), n === 1 ? 'diseño' : 'diseños']; }
    case 'comercial': { const t = (ventas || []).filter(ano).reduce((s, x) => s + n0(x.kg) * n0(x.precio), 0); return [f149.m(t), 'vendidos en ' + A]; }
    case 'finanzas': { const Pr = ((typeof presupuestos !== 'undefined' && presupuestos) || {})[A]; if (!Pr) return null; const ing = ['ventas', 'otrosIng'].reduce((s, k) => s + (Pr[k] || []).reduce((a, b) => a + n0(b), 0), 0); const eg = Object.keys(Pr).filter(k => !['ventas', 'otrosIng'].includes(k) && Array.isArray(Pr[k])).reduce((s, k) => s + Pr[k].reduce((a, b) => a + n0(b), 0), 0); return [f149.m(ing - eg), 'resultado presupuestado']; }
    case 'legal': return null;
    default: return null; } } catch (e) { return null; } }
function tarjetas151() { const s = document.querySelector('#u117-ind .u117-sheet'); if (!s || s.classList.contains('u151')) return; s.classList.add('u151');
  s.querySelectorAll('.u117-row').forEach(b => { const m = String(b.getAttribute('onclick') || '').match(/ir\('([a-z0-9]+)'\)/); if (!m) return; const v = m[1]; const ic = (typeof ICONO27 !== 'undefined' && ICONO27[v]) || 'i-hoy';
    const F = fig151(v); b.classList.add('u151-t'); b.insertAdjacentHTML('afterbegin', `<span class="u151-ic"><svg aria-hidden="true"><use href="#${ic}"/></svg></span>`);
    const rt = b.querySelector('.u117-rt'); if (rt && F) rt.insertAdjacentHTML('beforeend', `<span class="u151-f"><em>${esc(F[0])}</em><i>${esc(F[1])}</i></span>`); }); }
(function () { try { const _i = indice117; indice117 = function () { const r = _i.apply(this, arguments); try { tarjetas151(); } catch (e) { try { dlog('✗ menú en tarjetas: ' + e.message, 'err'); } catch (x) {} } return r; }; } catch (e) {} })();
