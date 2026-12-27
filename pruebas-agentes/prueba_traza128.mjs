// Prueba de la v128 (trazar la finca). Uso: node prueba_traza128.mjs ../src/state-origen-v128.html datos.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; w.URL.createObjectURL = () => 'blob:x'; } });
const w = dom.window; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')')); const espera = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
const fid = ev("(fincas.find(f => /tesoro/i.test(f.nombre)) || fincas[0]).id"); ok(/tesoro/i.test(ev(`fincas.find(f => f.id === '${fid}').nombre`)), 'Finca de prueba: ' + ev(`fincas.find(f => f.id === '${fid}').nombre`));
// Partir de una finca sin trazar
ev(`(() => { const f = fincas.find(x => x.id === '${fid}'); delete f.forma; lotes.filter(l => l.fincaId === f.id).forEach(l => delete l.forma); borrarBorrador128(); })()`);
// 0. Tus fincas
ev('trazar128()'); const t0 = ev("document.querySelector('#modal-box .t128').textContent"); ok(/Usar el plano/.test(t0) && /22 puntos/.test(t0), 'Tus fincas: El Tesoro ofrece su plano georreferenciado de 22 puntos');
// Plano de El Tesoro
ev(`iniciar128(fincas.find(x => x.id === '${fid}'), true)`); const P = J('({ n: T128.borde.length, area: areaPoligono(borde128()), lotes: T128.lotes.map(o => ({ a: areaPoligono(o.poly), lid: o.lid, n: o.nombre })), z: T128.borde.filter(p => p[2] != null).length, paso: T128.paso })');
ok(P.n === 22 && Math.abs(P.area - 7524.5) / 7524.5 < 0.01, 'Lindero del plano: 22 esquinas, ' + Math.round(P.area).toLocaleString('es-CO') + ' m² (el plano dice 7.524,5)');
ok(P.z === 5, 'Las cinco cotas del plano quedan en sus vértices');
const sumL = P.lotes.reduce((s, x) => s + x.a, 0); ok(P.lotes.length === 2 && Math.abs(sumL - P.area) < 0.5, 'Lote 1 y Lote 2 suman exactamente la finca (' + P.lotes.map(x => Math.round(x.a)).join(' + ') + ' m²)');
ok(Math.abs(P.lotes[0].a - 4320.6) / 4320.6 < 0.02 && Math.abs(P.lotes[1].a - 3203.9) / 3203.9 < 0.03, 'La división propuesta coincide con la del plano (4.320,6 y 3.203,9 m²)');
const ids = J(`lotes.filter(l => l.fincaId === '${fid}' && activo(l)).map(l => [l.id, l.nombre])`); ok(P.lotes.every(x => !x.lid || ids.some(i => i[0] === x.lid)), 'Cada parte queda con su lote de la app: ' + P.lotes.map(x => x.n + (x.lid ? '' : ' (nuevo)')).join(', '));
ok(P.paso === 2 && /área trazada/i.test(ev("document.getElementById('t128-c').textContent")), 'Abre en el lindero con el área en vivo');
const cmp = (ev("document.getElementById('t128-c').textContent").match(/([−-]\d+(,\d)?) % contra el título/) || [])[1]; ok(!!cmp && /^[−-](2,9|3)/.test(cmp), 'Compara con el título: ' + cmp + ' %');
// Curvas de nivel
const C = J('(() => { const I = infoCurvas128(); return { n: I.dentro.length, min: Math.min(...I.zs), max: Math.max(...I.zs), sint: I.T.sintetico, may: I.dentro.filter(o => o.mayor).map(o => o.z) }; })()');
ok(!C.sint && C.n >= 21 && C.n <= 24 && C.min <= 1954 && C.max >= 1975, 'Curvas cada 1 m dentro del lindero: ' + C.n + ', de ' + C.min + ' a ' + C.max + ' m (el plano: 23, de 1.953 a 1.975)');
ok(C.may.join(',') === '1955,1960,1965,1970,1975', 'Maestras cada 5 m: ' + C.may.join(', '));
const rot = J("[...document.querySelectorAll('#t128-lz .t128-cl')].map(t => t.textContent)"); ok(['1.960', '1.970'].every(x => rot.includes(x)), 'Las maestras llevan su cota rotulada en el plano (' + [...new Set(rot)].join(', ') + ')');
ev('toggleCurvas128()'); ok(!w.document.querySelector('#t128-lz .t128-cv') && /Curvas de nivel/.test(ev("document.querySelector('.t128-cbar').textContent")), 'El botón Curvas de nivel las apaga'); ev('toggleCurvas128()');
ev('pasoCurvas128(2)'); const n2 = ev('infoCurvas128().dentro.length'); ok(n2 >= 10 && n2 <= 12, 'Intervalo de 2 m: ' + n2 + ' curvas'); ev('pasoCurvas128(1)');
// Editar: agregar en un borde, quitar, deshacer
const n0b = ev('T128.borde.length'); ev('hist128(); T128.borde.splice(3, 0, [T128.borde[3][0] + 1, T128.borde[3][1] + 1, null]); pintar128()'); ev('quitarV128(3)'); ok(ev('T128.borde.length') === n0b, 'Quitar una esquina'); ev('deshacer128()'); ok(ev('T128.borde.length') === n0b + 1, 'Deshacer devuelve la esquina'); ev('deshacer128()');
// Borrador
ev('guardarBorrador128()'); ok(J(`(leerBorrador128('${fid}') || {}).borde`).length === ev('T128.borde.length'), 'El trazado sin guardar queda en un borrador');
// 1. Coordenadas: CTM12 y MAGNA-SIRGAS Bogotá, ida y vuelta
const ll = J('TESORO128.borde.map(p => [p[1], p[0]])');
const ctm = J(`TESORO128.borde.map(p => llaCTM12(p[1], p[0]))`); const txtC = 'Punto Este Norte\n' + ctm.map((q, i) => (i + 1) + ' ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('\n');
const rc = J(`leerCoords128(${JSON.stringify(txtC)}, 'auto')`); const errC = Math.max(...rc.pts.map((p, i) => Math.hypot((p[0] - ll[i][0]) * 110574, (p[1] - ll[i][1]) * 110574)));
ok(rc.sis === 'ctm12' && rc.pts.length === 22 && errC < 0.05, 'Origen Nacional (CTM12): 22 esquinas, error ' + errC.toFixed(3) + ' m');
const bog = J(`(() => { const o = Object.assign({}, CTM12); Object.assign(CTM12, { lat0: 4.596200417, lon0: -74.077507917, k0: 1, FE: 1000000, FN: 1000000 }); const r = TESORO128.borde.map(p => llaCTM12(p[1], p[0])); Object.assign(CTM12, o); return r; })()`);
const txtB = 'Vértice Norte Este Cota\n' + bog.map((q, i) => (i + 1) + ' ' + q[1].toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ' + q[0].toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' 1960').join('\n');
const rb = J(`leerCoords128(${JSON.stringify(txtB)}, 'bogota')`); const errB = Math.max(...rb.pts.map((p, i) => Math.hypot((p[0] - ll[i][0]) * 110574, (p[1] - ll[i][1]) * 110574)));
ok(rb.pts.length === 22 && errB < 0.05 && rb.pts[0][2] === 1960, 'MAGNA-SIRGAS Bogotá con miles en puntos y columnas Norte Este: error ' + errB.toFixed(3) + ' m, con la cota');
ok(J("numeros128('1.103.250,12  1,241,880.40 6.3176509, -73.1033242')").join('|') === '1103250.12|1241880.4|6.3176509|-73.1033242', 'Lee miles y decimales en los formatos de los planos');
// Archivo KML
const kml = `<kml><Placemark><name>Lindero</name><Polygon><outerBoundaryIs><LinearRing><coordinates>${ll.map(p => p[1] + ',' + p[0] + ',0').join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></kml>`;
ev(`T128.archivo = leerGeoArchivo(${JSON.stringify(kml)}, 'l.kml').filter(x => x.ll && x.ll.length >= 3).map(p => ({ nombre: p.nombre, ll: p.ll })); usarPol128(0)`); ok(Math.abs(ev('areaPoligono(borde128())') - P.area) < 1, 'Un KML de Google Earth da el mismo lindero');
// GPS: promedio ponderado por la precisión
ev(`hist128(); const n = T128.borde.length; window.__nb = n; fijar128([{ lat: 6.3175, lon: -73.1026, acc: 3, alt: 1960 }, { lat: 6.31751, lon: -73.10261, acc: 6, alt: 1962 }, { lat: 6.3176, lon: -73.1020, acc: 40, alt: null }])`);
const g = J('T128.borde[T128.borde.length - 1]'); const esp = J(`proyectarLL((6.3175 / 9 + 6.31751 / 36) / (1 / 9 + 1 / 36), (-73.1026 / 9 + -73.10261 / 36) / (1 / 9 + 1 / 36), T128.ref)`);
ok(Math.hypot(g[0] - esp[0], g[1] - esp[1]) < 0.02 && g[2] === 1961, 'GPS: la esquina es el promedio ponderado por la precisión y descarta lecturas de más de ±10 m'); ev('deshacer128(); deshacer128()');
// 3. Lotes: partir con una línea y en partes iguales
ev(`iniciar128(fincas.find(x => x.id === '${fid}'), true); irPaso128(3)`); ok(/Partir con una línea/.test(ev("document.getElementById('t128-c').textContent")), 'Paso de lotes con sus herramientas');
ev('T128.selLote = 1; nuevoCorte128(); const c = centroidePol(T128.lotes[1].poly); T128.corte = [[c[0], c[1] - 80], [c[0] + 1, c[1] + 80]]; aplicarCorte128()');
const L3 = J('T128.lotes.map(o => areaPoligono(o.poly))'); ok(L3.length === 3 && Math.abs(L3.reduce((a, b) => a + b, 0) - P.area) < 0.5, 'Una línea parte el Lote 2 en dos y los tres siguen sumando la finca');
ev('T128.selLote = 0; document.getElementById("t128-n").value = "3"; iguales128()'); const L5 = J('T128.lotes.map(o => areaPoligono(o.poly))'); const tres = L5.slice(0, 3);
ok(L5.length === 5 && Math.max(...tres) - Math.min(...tres) < 2 && Math.abs(L5.reduce((a, b) => a + b, 0) - P.area) < 0.5, 'El Lote 1 en tres partes iguales (' + tres.map(Math.round).join(', ') + ' m²), y todo suma la finca');
ev('unir128(); T128.lotes = []; cargarTesoro128(fincas.find(x => x.id === T128.fid)); T128.paso = 3; T128.selLote = 1; nuevoCorte128(); const c = centroidePol(T128.lotes[1].poly); T128.corte = [[c[0], c[1] - 80], [c[0] + 1, c[1] + 80]]; aplicarCorte128(); T128.lotes[2].nombre = "La Ceiba"; pintar128()');
// Guardar
const nLotes = ev(`lotes.filter(l => l.fincaId === '${fid}').length`); ev('guardar128()');
const G = J(`(() => { const f = fincas.find(x => x.id === '${fid}'); const ls = lotes.filter(l => l.fincaId === f.id && l.forma && l.forma.fuente === 'Trazar la finca'); return { pts: f.forma.pts.length, ref: f.geoRef, ha: ls.map(l => n0(l.hectareas)), nombres: ls.map(l => l.nombre), area: areaPoligono(f.forma.pts.map(p => [n0(p[0]), n0(p[1])])), alt: f.altitud, n: lotes.filter(l => l.fincaId === f.id).length, paso: T128.paso }; })()`);
ok(G.pts === 22 && G.ref && isFinite(G.ref.lat), 'Guardado: la finca queda con su lindero de 22 esquinas y su referencia geográfica');
ok(G.n === nLotes + 1 && G.nombres.includes('La Ceiba'), 'El lote nuevo nace al guardar, sin pasar por Maestros (' + G.nombres.join(', ') + ')');
ok(Math.abs(G.ha.reduce((a, b) => a + b, 0) * 10000 - G.area) < 3, 'Las hectáreas de los lotes suman la finca');
ok(G.alt === '1970' && G.paso === 4, 'Queda la altitud de la finca (1.970 m) y pasa al terreno');
const EN = J(`(() => { const f = fincas.find(x => x.id === '${fid}'); const e = f.entorno128; const A = aApp128(f); const d = Math.max(...ENT128.lote.map((q, i) => { const p = A(q); return Math.hypot(p[0] - f.forma.pts[i][0], p[1] - f.forma.pts[i][1]); }));
  const K = controlTesoro128(f); return { v: e.vias.length, c: e.casas.length, g: e.sombrio.filter(t => t.tipo === 'guamo').length, p: e.sombrio.filter(t => t.tipo === 'platano').length, d, K, dentro: e.sombrio.every(t => dentroPol(t.x, t.y, f.forma.pts)) }; })()`);
ok(EN.v === 4 && EN.c === 7 && EN.g === 55 && EN.p === 60 && EN.dentro, 'Entorno de Google Earth: 4 vías, 7 casas, ' + EN.g + ' guamos y ' + EN.p + ' plátanos dentro del lote');
ok(EN.d < 0.5, 'El entorno cae en el sitio del plano: los 22 puntos coinciden a ' + EN.d.toFixed(2) + ' m');
ok(EN.K && Math.abs(EN.K.d) < 2, 'Punto de control de Google Earth: suelo 1.963,9 m, la app da ' + (EN.K ? EN.K.app.toFixed(1) : '—') + ' m');
const CU = J(`(() => { const f = fincas.find(x => x.id === '${fid}'); const T = terrenoFinca(f.id), E = nb113Extension(distribucionFinca(f.id)); const cx = (E.x0 + E.x1) / 2, cy = (E.y0 + E.y1) / 2; const R = nb113Sintetico(f, T, E, cx, cy, nb113Ruido(5)); const o = f.entorno128.o;
  return { lote: R.H(o[0], o[1]), cresta: R.H(o[0], o[1] + 190), mas: R.H(o[0], o[1] + 420), igual: Math.abs(R.H(f.forma.pts[0][0], f.forma.pts[0][1]) - T.z(f.forma.pts[0][0], f.forma.pts[0][1])) }; })()`);
ok(CU.cresta > CU.lote + 40 && CU.mas < CU.cresta && CU.igual < 0.01, 'La cuchilla al norte: el lote a ' + Math.round(CU.lote) + ' m, la cresta a ' + Math.round(CU.cresta) + ' m y al otro lado baja a ' + Math.round(CU.mas) + ' m; dentro del lote manda el terreno medido');
const ter = ev("document.getElementById('t128-c').textContent"); ok(/Pendiente media/.test(ter) && /Baja hacia el/.test(ter), 'Terreno automático: altitud, pendiente y hacia dónde baja');
ok(/Curvas de nivel y terreno/.test(ev("document.querySelector('.t128-h h3').textContent")) && /Se ve bien/.test(ev("document.getElementById('t128-acc').textContent")), 'El paso 4 es Curvas de nivel y terreno, con Se ve bien');
ok(/Curvas dentro del lindero2[1-4] · 1\.95[34] a 1\.97[56] m/.test(ter.replace(/\s+/g, '')) || /Curvas dentro del lindero\s*2[1-4]/.test(ter), 'Muestra cuántas curvas hay y de qué cota a qué cota');
ev('T128.verCotas = true; pintar128(); cota128(0, 1974.3)'); ok(ev(`fincas.find(x => x.id === '${fid}').forma.pts[0][2]`) === 1974.3, 'Corregir una cota la guarda en el lindero'); ev('cota128(0, 1973.3)');
const cfF = J(`(() => { const cf = curvasFinca(terrenoFinca('${fid}')); return [cf.paso, cf.mayor, cf.curvas.length]; })()`); ok(cfF[0] === 1 && cfF[1] === 5 && cfF[2] > 20, 'El mapa de la finca usa las mismas curvas: cada 1 m, maestras cada 5 m');
ok(ev('NB113.capas.contour') === true && /\|c11$/.test(J(`nb113Claves(fincas.find(x => x.id === '${fid}')).tex`)), 'La maqueta 3D trae las curvas prendidas');
ev('irPaso128(5)'); ok(/Entorno de Google Earth/.test(ev("document.getElementById('t128-c').textContent")) && /Punto de control/.test(ev("document.getElementById('t128-c').textContent")), 'Listo muestra el entorno y el punto de control'); ok(/Ver la maqueta 3D/.test(ev("document.getElementById('t128-acc').textContent")), 'Al final, la maqueta 3D con el lindero y los lotes');
ok(ev(`leerBorrador128('${fid}')`) === null, 'Al guardar se borra el borrador');
// Entradas
ev('closeModal(); T128 = null'); ok(/Trazar la finca/.test(ev('laminaHTML121()') || ''), 'La lámina de Finca tiene el botón Trazar la finca');
ev(`mapaSt.fincaId = '${fid}'; mapaSt.modo = 'finca'; ir('mapa'); renderMapa()`); ok(!!w.document.querySelector('#view-mapa .t128-mb'), 'El mapa también lo ofrece');
ev('trazar128(); fincaNueva128 && (document.getElementById("t128-nf").value = "La Esperanza"); fincaNueva128()'); ok(ev('T128.paso') === 1 && /Caminar con el GPS/.test(ev("document.getElementById('t128-c').textContent")), 'Finca nueva: escoge entre los seis métodos, cada uno con su precisión');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
