// Pruebas v122: código de trazabilidad de lote y planta (con paso de los registros viejos) y registro de la planta con concepto técnico de la IA, corregible a mano.
// Uso: node test_v122.js [state-origen-preview122.html]
const fs = require('fs'); const { JSDOM } = require('jsdom');
let html = fs.readFileSync(__dirname + '/' + (process.argv[2] || 'state-origen-preview122.html'), 'utf8');
const jspdfSrc = fs.readFileSync(__dirname + '/node_modules/jspdf/dist/jspdf.umd.min.js', 'utf8');
html = html.replace(/<script src="https:\/\/cdnjs[^"]+"><\/script>/, '<script>' + jspdfSrc.replace(/<\/script>/g, '<\\/script>') + '</script>').replace(/<link[^>]+fonts[^>]+>/g, '');
const ok = (c, m) => { if (!c) { console.error('✗ FALLA: ' + m); process.exitCode = 1; } else console.log('✓ ' + m); };
const tick = (ms = 80) => new Promise(r => setTimeout(r, ms));
const PIX = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const RES = { estado: 'Con problema', vigor: 4, problemas: ['Roya', 'Inventado'], severidad: 'leve', follaje: 'Verde normal', estadio: 'Fruto verde', frutos: { carga: 'media', maduracion: 'verde' }, altura_m: 1.7, concepto: 'Planta con buena arquitectura y ramas productivas completas. Pocas pústulas de roya en hojas bajeras.', recomendacion: 'Revise la roya del lote en 15 días.', calidadFoto: 'buena', confianza: 0.84 };
function abrir(opc) { let pedido = null; const errores = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/#hoy', beforeParse(w) { w.alert = () => {}; w.confirm = () => false;
    const sample = async () => ({ text: '' }); sample.json = async (input, o) => { pedido = { input, o }; return JSON.parse(JSON.stringify(RES)); };
    w.claude = opc.claude ? { use: async k => k === 'sample' ? sample : k === 'downloads' ? { save: async () => {} } : null } : undefined; if (!opc.claude) w.SO_FIREBASE = { apiKey: 'prueba', projectId: 'prueba' };
    w.addEventListener('error', e => errores.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.Element.prototype.scrollIntoView = function () {}; w.scrollTo = () => {}; } });
  return { dom, errores, pedido: () => pedido }; }
(async () => {
  /* ---------- A · Dentro de Claude ---------- */
  const A = abrir({ claude: true }); await tick(1700); const w = A.dom.window, d = w.document, E = s => w.eval(s), caja = () => d.getElementById('modal-box');
  E(`reducirImagen32 = async () => '${PIX}'; pedirFoto32 = async () => new Blob(['x'], { type: 'image/jpeg' })`);
  // 1 · Código
  ok(E("geomLote(lotes[0]).cod") === 'TESO-T1', 'El lote toma el código de la cadena: sigla de la finca + código del lote (' + E("geomLote(lotes[0]).cod") + ')');
  ok(E("codigoPlanta(geomLote(lotes[0]), 3, 37)") === 'TESO-T1-S03-P037' && E("geomLote(lotes[0]).idx.has('TESO-T1-S03-P037')") && !E("geomLote(lotes[0]).idx.has('T1-S03-P037')"), 'Código de planta TESO-T1-S03-P037 y el índice del trazo lo reconoce');
  // 2 · Paso de los registros viejos
  E("asegurarCodigos()");
  const viejos = E("[].concat(muestreos.map(m => m.codigo), marcasPlanta.map(m => m.codigo), novedadesPlanta.map(m => m.codigo), planesMuestreo.flatMap(p => p.codigos || []), Object.keys(X32().plantas || {})).filter(c => /^T1-S/.test(c)).length");
  ok(viejos === 0 && E("muestreos.filter(m => /^TESO-T1-S\\d+-P\\d+$/.test(m.codigo)).length") === E("muestreos.filter(m => m.codigo).length") && E("muestreos.length") > 0, 'Todos los muestreos, marcas, novedades y planes quedan con el código nuevo (' + E("muestreos.length") + ' muestreos)');
  ok(E("recorridos.every(r => r.cod !== 'T1')") && E("lotes[0].codTraza116") === 'TESO-T1', 'Recorridos y lote guardan el código vigente');
  ok(E("migrarCodigos116()") === 0, 'El paso es idempotente: una segunda pasada no cambia nada');
  // 3 · Etiquetas viejas siguen abriendo su planta
  ok(E("normalizar116('T1-S03-P037')") === 'TESO-T1-S03-P037' && E("normalizar116('s03-p037')") === 'TESO-T1-S03-P037', 'Un código viejo o corto se traduce al vigente');
  w.fichaPlanta32('T1-S03-P037'); await tick(150); let t = caja().textContent;
  ok(/Planta TESO-T1-S03-P037/.test(t) && caja().querySelector('.cd116') && /Código de trazabilidad/.test(t) && /Muestreo · Broca/.test(t), 'La ficha abre con el código viejo, muestra el nuevo explicado por partes y conserva su historial');
  ok(caja().querySelectorAll('.cd116-p > div').length === 4 && /TESO/.test(caja().querySelector('.cd116-p').textContent) && /Surco/.test(t), 'Partes del código: finca, lote, surco y planta');
  ok(/Tomar foto/.test(caja().querySelector('.cp116-tr').textContent) && /Subir foto/.test(t) && /Llenar en pantalla/.test(t), 'La ficha ofrece tomar foto, subir foto o llenar en pantalla');
  // 4 · Cambio del código del lote: los registros siguen al lote
  E("lotes[0].codigo = 'L01'"); E("asegurarCodigos()");
  ok(E("geomLote(lotes[0]).cod") === 'TESO-L01' && E("muestreos.every(m => !m.codigo || /^TESO-L01-S/.test(m.codigo))") && E("lotes[0].codsAnteriores116.includes('TESO-T1')"), 'Al cambiar el código del lote, todos sus registros pasan solos al código nuevo');
  ok(E("normalizar116('TESO-T1-S03-P037')") === 'TESO-L01-S03-P037' && E("normalizar116('T1-S03-P037')") === 'TESO-L01-S03-P037', 'Los códigos anteriores del lote siguen abriendo la planta');
  const COD = 'TESO-L01-S03-P037';
  // 5 · Concepto con IA y corrección a mano
  w.abrirConcepto116(COD); await tick(150); ok(caja().querySelectorAll('.cp116-t').length === 3 && /Registro de la planta/.test(caja().textContent), 'Registro de la planta: tres formas (cámara, galería, pantalla)');
  await w.fotoConcepto116(true); await tick(250); const P = A.pedido();
  ok(P && P.o.images.length === 1 && P.input.includes(COD) && /Roya/.test(P.input) && /concepto/.test(P.input) && /Castillo|variedad/i.test(P.input), 'La IA recibe la foto, el código, el lote y la lista de problemas');
  t = caja().textContent; ok(/84 % de confianza/.test(t) && caja().querySelectorAll('.cp116-c button.on').length >= 6 && /Planta con buena arquitectura/.test(caja().querySelector('#cp116-con').value), 'Concepto de la IA cargado en el formulario: estado, vigor, problemas, follaje, etapa y frutos');
  ok(E("CP116.form.problemas.join()") === 'Roya', 'Un problema fuera de la lista se descarta');
  w.campo116('vigor', '2'); await tick(60); ok(caja().querySelectorAll('.cp116-aj').length >= 2 && /corregido/.test(caja().textContent), 'Al corregir un campo queda marcado como corregido');
  await w.guardarConcepto116(); await tick(300);
  const reg = E(`(X32().plantas['${COD}'].ia || []).slice(-1)[0]`);
  ok(reg && reg.origen === 'ajustado' && reg.ajustes.join() === 'vigor' && reg.ia.vigor === 4 && reg.res.vigor === 2 && reg.fotoId, 'Se guarda lo que dijo la IA, lo corregido (vigor) y la foto');
  ok(E(`marcaDe('${COD}').estado`) === 'Observación' && E(`novedadesPlanta.some(n => n.codigo === '${COD}' && /IA corregida a mano/.test(n.obs))`), 'La planta queda en observación y el concepto entra al historial');
  t = caja().textContent; ok(caja().querySelector('.cpt116') && /IA corregida a mano/.test(t) && /Corregido a mano: vigor/.test(t) && /Corregir este concepto/.test(t), 'La ficha muestra el concepto vigente con su origen');
  // 6 · Corregir después
  w.abrirConcepto116(COD, { editar: E(`X32().plantas['${COD}'].ia.length - 1`) }); await tick(150); w.campo116('estado', 'Sana'); await w.guardarConcepto116(); await tick(250);
  ok(E(`X32().plantas['${COD}'].ia.slice(-1)[0].res.estado`) === 'Sana' && E(`X32().plantas['${COD}'].ia.slice(-1)[0].editado`) && !E(`marcaDe('${COD}')`), 'Corregir un concepto guardado lo reemplaza y quita la marca de observación');
  // 7 · A mano, sin foto
  const n0 = E(`X32().plantas['${COD}'].ia.length`); w.abrirConcepto116(COD, { directo: 'manual' }); await tick(120); ok(!caja().querySelector('.cp116-fx') && caja().querySelector('#cp116-con'), 'Llenar en pantalla abre el formulario sin foto');
  await w.guardarConcepto116(); await tick(80); ok(E(`X32().plantas['${COD}'].ia.length`) === n0, 'Sin estado no se guarda');
  w.campo116('estado', 'Podada o zoca'); w.campo116('vigor', '3'); await w.guardarConcepto116(); await tick(250);
  ok(E(`X32().plantas['${COD}'].ia.slice(-1)[0].origen`) === 'manual' && E(`marcaDe('${COD}').estado`) === 'Zoca' && /Registrado a mano/.test(caja().textContent), 'Registro a mano: queda como «Registrado a mano» y marca la zoca');
  // 8 · Recorrido surco a surco abre el mismo registro
  w.analizarPlanta83(COD, true); await tick(200); ok(E("CP116 && CP116.rec === true") && E("CP116.fase") === 'editar', 'Desde el recorrido abre la cámara y vuelve al recorrido'); E("CP116 = null"); w.closeModal();
  // 9 · Diagnóstico completo (v32) también normaliza el código
  w.diagnostico32('l1', 'T1-S03-P037'); await tick(100); ok(E("dg32.codigo") === COD, 'El diagnóstico de laboratorio usa el código vigente'); E("cerrarDiag32()");
  for (const v of Object.keys(E('VISTAS'))) { w.ir(v); await tick(50); }
  ok(A.errores.length === 0 && !/✗/.test(E("(document.getElementById('debug-log')||{}).textContent || ''")), 'Todas las páginas abren sin errores' + (A.errores.length ? ': ' + A.errores.slice(0, 3).join(' / ') : '') + (/✗/.test(E("(document.getElementById('debug-log')||{}).textContent || ''")) ? ' · ' + E("(document.getElementById('debug-log')||{}).textContent.split('\\n').filter(x => /✗/.test(x)).slice(0, 3).join(' / ')") : ''));
  A.dom.window.close();

  /* ---------- B · Fuera de Claude (GitHub Pages): Gemini por Firebase AI Logic ---------- */
  const B = abrir({ claude: false }); await tick(1700); const w2 = B.dom.window, E2 = s => w2.eval(s), caja2 = () => w2.document.getElementById('modal-box');
  E2(`reducirImagen32 = async () => '${PIX}'; pedirFoto32 = async () => new Blob(['x'], { type: 'image/jpeg' })`);
  E2(`window.__pedidos = []; IA116.m = { ai: {}, AI: { getGenerativeModel: (ai, o) => ({ generateContent: async (parts, ro) => { window.__pedidos.push({ modelo: o.model, parts, json: o.generationConfig.responseMimeType });
      if (window.__falla) { const e = new Error(window.__falla.msg); e.code = window.__falla.code; e.customErrorData = { status: window.__falla.st }; throw e; }
      if (o.model === 'gemini-3.5-flash') { const e = new Error('models/gemini-3.5-flash is not found for API version'); e.customErrorData = { status: 404 }; throw e; }
      return { response: { text: () => '\`\`\`json\\n' + JSON.stringify(${JSON.stringify(RES)}) + '\\n\`\`\`' } }; } }) } }; localStorage.removeItem('so-ia-modelo')`);
  ok(E2("(async () => (await sample32()).proveedor)()") && await E2("sample32().then(s => s && s.proveedor)") === 'gemini', 'Fuera de Claude la IA es Gemini del proyecto de Firebase');
  E2("asegurarCodigos()"); const C2 = E2("codigoPlanta(geomLote(lotes[0]), 2, 5)");
  w2.abrirConcepto116(C2); await tick(120); await w2.fotoConcepto116(false); await tick(300);
  const pd = E2("window.__pedidos"); ok(pd.length === 2 && pd[0].modelo === 'gemini-3.5-flash' && pd[1].modelo === 'gemini-3.5-flash-lite' && pd[1].parts[1].inlineData.mimeType === 'image/jpeg' && pd[1].parts[1].inlineData.data.length > 20 && pd[1].json === 'application/json', 'Envía la foto en línea, pide JSON y si un modelo no existe pasa al siguiente');
  ok(E2("localStorage.getItem('so-ia-modelo')") === 'gemini-3.5-flash-lite' && /Gemini/.test(caja2().textContent) && E2("CP116.form.estado") === 'Con problema', 'Recuerda el modelo que funcionó y muestra el concepto de Gemini');
  E2("CP116 = null"); E2(`window.__falla = { code: 'AI/api-not-enabled', msg: 'Firebase AI Logic API has not been used in project', st: 403 }`);
  w2.abrirConcepto116(C2); await tick(80); await w2.fotoConcepto116(true); await tick(300);
  ok(/AI Logic/.test(caja2().textContent) && /Gemini Developer API/.test(caja2().textContent) && caja2().querySelector('#cp116-con') && E2("CP116.fase") === 'editar', 'Si la IA no está activada en Firebase, lo explica y deja llenar a mano');
  E2(`window.__falla = { code: 'AI/fetch-error', msg: 'Resource exhausted: quota', st: 429 }`); await w2.reanalizar116(); await tick(250); ok(/cupo gratis/.test(caja2().textContent), 'Si se acaba el cupo gratis del día, lo dice');
  ok(E2("claseErrIA116({ name: 'AbortError' })") === 'cancelled' && E2("claseErrIA116(new Error('Failed to fetch'))") === 'red', 'Detenido y sin conexión se reconocen');
  ok(B.errores.length === 0, 'Sin errores fuera de Claude' + (B.errores.length ? ': ' + B.errores.slice(0, 3).join(' / ') : ''));
  B.dom.window.close();
})().catch(e => { console.error('✗ EXCEPCIÓN', e); process.exitCode = 1; });
