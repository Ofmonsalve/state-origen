rep("const APP_VERSION = '90.0';", "const APP_VERSION = '91.0';")
# el encabezado de los informes es la finca en foco
rep("const f = this.o.fincaId ? fincas.find(x => x.id === this.o.fincaId) : (fincasActivas()[0] || fincas[0]);", "const f = this.o.fincaId ? fincas.find(x => x.id === this.o.fincaId) : ((window.__scope90 && fincas.find(x => x.id === window.__scope90)) || fincasActivas()[0] || fincas[0]);")
# desprendibles: portada con encabezado en la primera página
rep("const P$ = pdfPesos; const pg = NOM().pagos[m];\n  N.forEach((x, i) => { if (i) R.nuevaPagina();", "const P$ = pdfPesos; const pg = NOM().pagos[m]; R.portada({ alto: 34 });\n  if (!N.length) R.nota('No hay empleados con nómina en este mes. Regístrelos en Personal › Empleados.', 'alerta');\n  N.forEach((x, i) => { if (i) R.nuevaPagina();")
# comprobantes: si no hay pagos, informe útil con lo pendiente por pagar
rep("  if (!ps.length) { R.f('bold', 12, PDFC.tinta); R.texto('No hay pagos registrados en el periodo.', R.x0, 30); }", "  if (!ps.length) { vacioComprobantes91(R, rg); const b0 = R.doc.output('blob'); ofrecerDescarga(nombreArchivo('comprobantes-' + rg.desde + '-a-' + rg.hasta), b0); return b0; }")
