# v103: documentos con el aspecto de la app
import json as _js103, os as _os103
# 1. Fuentes de los PDF: IBM Plex (las mismas claves para que todos los documentos la tomen)
_i = s.find('const FUENTES_PDF = '); _f = s.find('};', _i) + 1
s = s[:_i] + 'const FUENTES_PDF = ' + open(_os103.path.join(_os103.path.dirname(_os103.path.abspath('merge103.py')), 'parts', 'v103', 'fuentes103.json')).read().strip() + s[_f:]
# 2. Informe ejecutivo: nota que concilia el resultado de gestión con el contable
rep("total: fl('Resultado económico', m.resultadoEco, true) });", "total: fl('Resultado económico', m.resultadoEco, true) }); notaGestion103(R, r, m);")
# 3. Comprobantes de pago: sin cajas oscuras ni rellenas
rep("R.fill(PDFC.lavado2); d.roundedRect(x0, y0 + 2, w, 18, 3, 3, 'F'); R.sello(x0 + 4, y0 + 7);", "R.draw(PDFC.tinta, 0.35); d.line(x0, y0 + 20, x0 + w, y0 + 20); R.sello(x0 + 4, y0 + 7);")
rep("yr += 2; R.fill(PDFC.marca); d.roundedRect(xr, yr, x0 + w - xr, 15, 3, 3, 'F'); R.espaciado(0.5); R.f('bold', 6.2, [214, 240, 224]); R.texto('NETO PAGADO', xr + 4, yr + 5.6); R.espaciado(0); R.f('black', 14, PDFC.blanco); R.texto(pdfPesos(pg.valorNeto), x0 + w - 4, yr + 11, { align: 'right' }); R.f('normal', 6.8, [214, 240, 224]); R.texto(num(redondear(pg.kgTotal, 1)) + ' kg', xr + 4, yr + 11);",
    "yr += 2; R.draw(PDFC.tinta, 0.5); d.line(xr, yr, x0 + w, yr); R.f('medium', 8, PDFC.tinta2); R.texto('Neto pagado', xr, yr + 5.6); R.f('black', 16, PDFC.tinta); R.texto(pdfPesos(pg.valorNeto), x0 + w, yr + 12, { align: 'right' }); R.f('normal', 7, PDFC.tenue); R.texto(num(redondear(pg.kgTotal, 1)) + ' kg', xr, yr + 12);")
# 4. Tarjeta de origen que va en la bolsa: papel claro, sin franja negra ni rótulos en mayúsculas
for a, b in [
  ("tinta = [20, 17, 13], crema = [246, 241, 230], oro = [176, 132, 64], tenue = [120, 110, 96], linea = [222, 212, 192]", "tinta = [24, 33, 28], crema = [252, 252, 249], oro = [92, 53, 32], tenue = [110, 118, 112], linea = [220, 225, 218]"),
  ("d.setFillColor(...tinta); d.rect(0, 0, W, 30, 'F');", "d.setDrawColor(...linea); d.setLineWidth(0.25); d.line(X0, 31, X1, 31);"),
  ("fnt('bold', 7.2, [214, 196, 160]); d.text(String(D.f.nombre || '').toUpperCase(), X0, 11, { charSpace: 0.6 }); fnt('normal', 6.4, [170, 156, 132]); d.text('TARJETA DE ORIGEN', X1, 11, { align: 'right', charSpace: 0.6 });", "fnt('bold', 8.2, tinta); d.text(String(D.f.nombre || ''), X0, 11); fnt('normal', 7, tenue); d.text('Tarjeta de origen', X1, 11, { align: 'right' });"),
  ("fnt('black', 17, [246, 241, 230]);", "fnt('black', 20, tinta);"),
  ("fnt('normal', 7.6, [214, 196, 160]); d.text([D.proceso,", "fnt('medium', 8, oro); d.text([D.proceso,"),
  ("fnt('bold', 7.4, oro); d.text('PUNTOS SCA', X0 + wS + 3, y + 3.2, { charSpace: 0.4 });", "fnt('bold', 7.8, oro); d.text('puntos SCA', X0 + wS + 3, y + 3.2);"),
  ("fnt('bold', 5.8, oro); d.text(x[0].toUpperCase(), cx, cy, { charSpace: 0.4 });", "fnt('normal', 6.8, tenue); d.text(x[0], cx, cy);"),
  ("fnt('bold', 6.4, oro); d.text('EL CICLO COMPLETO DE ESTE CAFÉ', X0, y, { charSpace: 0.6 });", "fnt('bold', 8.6, tinta); d.text('El ciclo completo de este café', X0, y);"),
  ("fnt('bold', 4.9, oro); d.text(String(k).toUpperCase(), cx, yy, { charSpace: 0.25 });", "fnt('normal', 5.6, tenue); d.text(String(k), cx, yy);")]:
    rep(a, b)
# 5. Libro de Excel: encabezados en verde monte, letra Aptos/Calibri de 10
rep('<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1E8449"/>',
    '<fonts count="2"><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2E4A3A"/>')
