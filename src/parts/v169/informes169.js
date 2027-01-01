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

/* ---------- Portada editorial: la lámina de la finca a todo el ancho ----------
   En lugar del visor enmarcado, la portada abre con la finca recortada de su foto delante de su nombre en letra grande,
   los datos del predio en los márgenes con líneas guía y la foto desenfocada de fondo. El título del documento queda debajo. */
function portadaImg169(wmm, hmm, o) {
  const k = 8; const W = Math.round(wmm * k), H = Math.round(hmm * k); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  const ok = dibujarLamina169(ctx, W, H, Object.assign({ papel: '#100D0A', tinta: '#F7EEE0', u: 3.4, margen: 16 * k, fondoFoto: true, alfaLetra: .96, maxLetra: 520,
    pad: { t: H * .3, r: W * .27, b: H * .2, l: W * .27 }, yLetra: H * .5 }, o || {}));
  if (!ok) return null;
  const g = ctx.createLinearGradient(0, H * .78, 0, H); g.addColorStop(0, 'rgba(16,13,10,0)'); g.addColorStop(1, 'rgba(16,13,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, H * .78, W, H * .22);
  return cv.toDataURL('image/jpeg', 0.86);
}
(function () {
  try {
    if (typeof InformePDF === 'undefined') return; const P = InformePDF.prototype; const _p = P.portada;
    P.portada = function (o) {
      const oo = Object.assign({}, this.o, o || {}); const r = _p.apply(this, arguments);
      try {
        if (!this.portadaCompleta || this.o.horizontal || oo.alto || oo.formato === 'a5' || this.W < 200 || oo.compacta || oo.imagen === false) return r;
        const d = this.doc; const n = d.internal.getNumberOfPages(); const img = portadaImg169(this.W, 147, { esquinas: { tl: 'STATE ORIGEN · FOLIO DE ORIGEN', tr: this.ref || '' } });
        if (img) { d.setPage(1); d.addImage(img, 'JPEG', 0, 0, this.W, 147, undefined, 'FAST'); d.setPage(n); this._portada169 = true; }
      } catch (e) { try { dlog('✗ portada 169: ' + e.message, 'err'); } catch (x) {} }
      return r;
    };
  } catch (e) {}
})();
