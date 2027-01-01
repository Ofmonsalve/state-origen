/* ---------- v169 · los informes y documentos PDF con el sistema Origen ----------
   Funnel Display entra en el lugar de la serif de los títulos (misma caja, un poco más pequeña porque es más ancha) y la
   paleta impresa pasa a Tostado, Cafetal y Cereza. Los colores de cada informe ya se llevaron a la paleta al armar la app. */
(function () {
  try {
    if (typeof FUNNEL169 === 'undefined' || typeof FUENTES_PDF === 'undefined') return;
    Object.assign(FUENTES_PDF, { 'InstrumentSerif-Regular': FUNNEL169.sb, 'InstrumentSerif-Italic': FUNNEL169.sb });
    if (typeof InformePDF !== 'undefined' && InformePDF.prototype.serif) {
      const _s = InformePDF.prototype.serif;
      InformePDF.prototype.serif = function (estilo, tam, color) { return _s.call(this, 'normal', (tam || 12) * 0.82, color); };
    }
  } catch (e) { try { dlog('✗ informes 169: ' + e.message, 'err'); } catch (x) {} }
})();
