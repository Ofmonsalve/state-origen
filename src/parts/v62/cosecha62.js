/* ================= v62 · Cosecha y Personal: revisión de punta a punta =================
   1. Pase nuevo cuando corresponde: si el último día del pase abierto fue hace más de 21 días, la jornada propone el
      siguiente pase en lugar de sumarse a uno de hace más de un mes.
   2. Pesadas fuera del horario de la jornada: aviso antes de guardar (por ejemplo, anotadas de noche con «la hora del momento»).
   3. Liquidación: «saldo a favor» decía lo contrario de lo que pasaba; ahora dice quién le debe a quién.
   4. La fila de totales de las tablas ya no recibe iniciales como si fuera una persona. */
const DIAS_PASE62 = 21;
paseSugerido44 = function () { const L = pasesCiclo44(); const ab = L.filter(x => x.estado !== 'Cerrado').sort((a, b) => String(b.ult || '').localeCompare(String(a.ult || '')))[0];
  if (ab && (!ab.ult || (parseFecha(J.fecha) - parseFecha(ab.ult)) / 864e5 <= DIAS_PASE62)) return ab.n; return L.length ? Math.max(...L.map(x => x.n)) + 1 : 1; };
(function () { const base = alertas44; alertas44 = function () { const A = base.apply(this, arguments); try {
    const p = J.pasada && pasesCiclo44().find(x => x.n === Number(J.pasada)); if (p && p.ult && p.ult < J.fecha) { const d = Math.round((parseFecha(J.fecha) - parseFecha(p.ult)) / 864e5); if (d > DIAS_PASE62) A.push({ n: 'aviso', t: 'Pase de hace ' + d + ' días', d: 'El último día de ' + p.codigo + ' fue el ' + fechaCorta(p.ult) + '. Si es una nueva pasada por el lote, elija «+ Pase» en Lugar y pase.' }); }
    const a = min44(J.hIni), b = min44(J.hFin); if (a != null && b != null) { const fuera = J.personas.flatMap(x => (x.pesadas || []).filter(q => { const m = min44(q.h); return m != null && (m < a - 60 || m > b + 60); }).map(() => x.nombre)); if (fuera.length) A.push({ n: 'aviso', t: fuera.length + ' pesada' + (fuera.length === 1 ? '' : 's') + ' fuera del horario', d: 'Quedaron con una hora lejos de ' + J.hIni + '–' + J.hFin + ' (' + [...new Set(fuera)].slice(0, 3).join(', ') + '). Si las anotó después, cambie «Hora de cada pesada» o corrija la hora.' }); }
  } catch (e) {} return A; }; })();
/* Liquidación: el texto del saldo negativo */
(function () { const fix = root => (root || document).querySelectorAll('#view-panel td small[title^="El anticipo supera"]').forEach(s => { if (s.dataset.v62) return; s.dataset.v62 = '1'; s.textContent = s.textContent.replace(/^saldo a favor\s*/, 'debe '); s.title = 'El anticipo supera lo ganado esta semana: la persona queda debiendo esta diferencia, que se descuenta en la próxima liquidación'; s.style.whiteSpace = 'nowrap'; s.style.color = 'var(--warn)'; });
  const go = () => { const c = document.getElementById('content'); if (c) new MutationObserver(() => fix()).observe(c, { childList: true, subtree: true }); fix(); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0); })();
/* Iniciales: no en la fila de totales */
(function () { const base = iniciales60; iniciales60 = function (root) { (root || document).querySelectorAll('.content table.dtable tr').forEach(r => { if (/^\s*total\b/i.test(r.textContent)) r.querySelectorAll('td').forEach(c => { c.dataset.i60 = '1'; const a = c.querySelector('.av60'); if (a) a.remove(); }); }); return base.apply(this, arguments); }; })();
