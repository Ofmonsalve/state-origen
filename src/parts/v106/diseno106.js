/* ================= v106 · Maqueta con los tonos de Fogline: relieve verde petróleo, curvas de nivel suaves ================= */
const _paletaMaqueta105 = paletaMaqueta;
paletaMaqueta = function () {
  const p = _paletaMaqueta105.apply(this, arguments); if (!p || p.real) return p;
  const o = p.oscuro;
  return Object.assign(p, o ? { tierraBaja: '#0D191B', tierraAlta: '#1A2A29', curva: '#45615F', bosque: '#163029' } : { tierraBaja: '#E2E9E4', tierraAlta: '#EEF0E7', curva: '#97ABA4', bosque: '#CCDFD1' });
};
