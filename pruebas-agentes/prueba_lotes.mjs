// Prueba de la v110 (lotes nuevos desde el mapa) con los datos de demostración, sin base de datos.
// Uso: node prueba_lotes.mjs ../src/state-origen-v110.html ../src/demo.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')'));
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await new Promise(r => setTimeout(r, 100));
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
// 1. Coordenadas planas Origen Nacional
const o = J('llaCTM12(4, -73)'); ok(Math.abs(o[0] - 5000000) < 0.001 && Math.abs(o[1] - 2000000) < 0.001, 'Origen Nacional: el origen (4° N, 73° O) da Este 5.000.000 y Norte 2.000.000');
const ida = J('llaCTM12(6.25184, -75.56359)'), vuelta = J(`ctm12aLL(${ida[0]}, ${ida[1]})`);
ok(Math.abs(vuelta[0] - 6.25184) < 1e-8 && Math.abs(vuelta[1] + 75.56359) < 1e-8, 'Origen Nacional: ida y vuelta en Medellín sin error (' + ida.map(v => Math.round(v)).join(', ') + ')');
const lejos = J('llaCTM12(11.0, -72.0)'), v2 = J(`ctm12aLL(${lejos[0]}, ${lejos[1]})`); ok(Math.abs(v2[0] - 11) < 1e-7 && Math.abs(v2[1] + 72) < 1e-7, 'Origen Nacional: ida y vuelta lejos del origen (La Guajira)');
// 2. Lectura de formatos
const txt = ['6.25184, -75.56359, 1720', `6°15'06.6"N 75°33'48.9"O 1735`, `${Math.round(ida[1])} ${Math.round(ida[0])}`, `${Math.round(ida[0])}, ${Math.round(ida[1])}, 1740`].join('\n');
w.__txt = txt; const P = J('parsearCoordenadas(window.__txt)');
ok(P.length === 4, 'Lee las cuatro líneas en formatos distintos');
ok(Math.abs(P[1][0] - (6 + 15 / 60 + 6.6 / 3600)) < 1e-9 && Math.abs(P[1][1] + (75 + 33 / 60 + 48.9 / 3600)) < 1e-9 && P[1][2] === 1735, 'Grados, minutos y segundos con N y O, con altitud');
ok(Math.abs(P[2][0] - 6.25184) < 1e-4 && Math.abs(P[2][1] + 75.56359) < 1e-4 && Math.abs(P[3][0] - 6.25184) < 1e-4, 'Origen Nacional en orden Norte-Este o Este-Norte');
ok(P[3][2] === 1740, 'La altitud se conserva en coordenadas planas');
// 3. Lote nuevo desde el mapa: dibujo
ev("ir('mapa')"); const fid = ev('fincas.find(activo).id'); ev(`mapaSt.fincaId = ${JSON.stringify(fid)}; mapaSt.modo = 'finca'; renderMapa()`);
ok(/Lote nuevo en el mapa/.test(w.document.body.innerHTML), 'El mapa de la finca ofrece «+ Lote nuevo en el mapa»');
const nAntes = ev('lotes.length'); ev('nuevoLoteMapa110()'); ok(w.document.querySelectorAll('.nl110-op button').length === 4, 'Se ofrecen las cuatro formas de crear el lote');
w.document.getElementById('nl110-n').value = 'La Ceiba prueba'; ev('crearLoteMapa110()'); await new Promise(r => setTimeout(r, 30));
ok(!!w.document.getElementById('ef-canvas') && ev('lotes.length') === nAntes + 1, 'Al continuar se abre el editor de forma del lote nuevo');
ev('edF.pts = [[0,0,null],[100,0,null],[100,80,null],[0,80,null]]; efGuardar()'); await new Promise(r => setTimeout(r, 30));
const nuevo = J("lotes.find(l => l.nombre === 'La Ceiba prueba')"); ok(nuevo && !nuevo.nuevo110 && nuevo.forma && Math.abs(Number(nuevo.hectareas) - 0.8) < 1e-9, 'El lote queda creado con su forma y 0,8 ha medidas');
// 4. Coordenadas
ev('nuevoLoteMapa110("coordenadas")'); w.document.getElementById('nl110-n').value = 'Lote por coordenadas'; ev('crearLoteMapa110()'); await new Promise(r => setTimeout(r, 30));
ok(!w.document.getElementById('ef-tab-gps').hidden && /Origen Nacional/.test(w.document.getElementById('ef-tab-gps').textContent), 'Con «Escribir coordenadas» se abre esa pestaña con la ayuda de formatos');
w.document.getElementById('ef-gps').value = txt.split('\n').slice(0, 1).concat([`6°15'07.8"N 75°33'46.0"O`, '6.25160, -75.56270']).join('\n'); ev('efUsarGPS(); efGuardar()'); await new Promise(r => setTimeout(r, 30));
const lc = J("lotes.find(l => l.nombre === 'Lote por coordenadas')"); ok(lc && lc.forma && lc.forma.pts.length === 3 && n0Pos(lc.hectareas), 'El lote por coordenadas queda con su forma y área ' + (lc && lc.hectareas) + ' ha');
function n0Pos(v) { return Number(v) > 0; }
// 5. Cancelar no deja lotes vacíos
const n2 = ev('lotes.length'); ev('nuevoLoteMapa110("dibujo")'); w.document.getElementById('nl110-n').value = 'Lote cancelado'; ev('crearLoteMapa110()'); await new Promise(r => setTimeout(r, 30)); ev('closeModal()'); await new Promise(r => setTimeout(r, 30));
ok(ev('lotes.length') === n2 && !ev("lotes.some(l => l.nombre === 'Lote cancelado')"), 'Si se cancela sin dibujar, no queda un lote vacío');
// 6. GPS
ev('nuevoLoteMapa110("gps")'); w.document.getElementById('nl110-n').value = 'Lote GPS'; ev('crearLoteMapa110()'); await new Promise(r => setTimeout(r, 30));
ok(!!w.document.getElementById('g36') && ev("lotes.some(l => l.nombre === 'Lote GPS')"), 'Con «Caminar el borde» se abre el levantamiento GPS y el lote espera su forma');
ev('closeModal()'); await new Promise(r => setTimeout(r, 30)); ok(!ev("lotes.some(l => l.nombre === 'Lote GPS')"), 'Si se cierra el GPS sin guardar, el lote no queda');
// 7. Nombre repetido
ev('nuevoLoteMapa110()'); w.document.getElementById('nl110-n').value = 'La Ceiba prueba'; w.document.getElementById('nl110-f').value = nuevo.fincaId; ev('crearLoteMapa110()');
ok(!w.document.getElementById('ef-canvas'), 'No deja crear dos lotes con el mismo nombre en la finca'); ev('closeModal()');
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
w.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
