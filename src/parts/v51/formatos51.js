/* ================= v51 · Formatos: el antiguo «Informe de cosecha» usa el motor de informes ================= */
exportarInformePDF = function () { try { generarReporte('cosecha'); } catch (e) { toast('No se pudo generar el informe: ' + e.message, 'err'); } };
