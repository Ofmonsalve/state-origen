/* ================= v114 · Identidad «Origen · Cafetal» ================= */
document.documentElement.dataset.identidad = 'origen';
// El saludo de Hoy: la primera frase («Buenas tardes.») en cursiva de oro, el resto en tinta.
(function () {
  let pend = false;
  const pintar = () => { pend = false; document.querySelectorAll('.h46-cab h2').forEach(h => {
    if (h.querySelector('.o114-sal') || h.children.length) return;
    const t = h.textContent, m = t.match(/^(\s*[^.!?]{2,40}[.!?])(\s+[\s\S]*)$/); if (!m) return;
    h.textContent = ''; const em = document.createElement('em'); em.className = 'o114-sal'; em.textContent = m[1];
    h.append(em, document.createElement('br'), document.createTextNode(m[2].trim())); }); };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } };
  const ini = () => { pedir(); const v = document.getElementById('content') || document.body; new MutationObserver(pedir).observe(v, { childList:true, subtree:true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();
