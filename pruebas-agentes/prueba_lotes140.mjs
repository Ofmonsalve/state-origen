// Prueba de la v140 (lotes sobre la finca y Mapa | 3D). Uso: node prueba_lotes140.mjs ../src/state-origen-v140.html datos.json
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
await espera(1500);
ev(`mapaSt.real137 = false; ir('mapa'); renderMapa()`); await espera(300);
ok(ev(`!!document.getElementById('v3d140')`), 'El mapa tiene el interruptor Mapa | 3D');
ok(ev(`!es3D140()`), 'Empieza en el mapa normal cuando la maqueta está apagada');
ev(`ver3D140(true)`); await espera(300); ok(ev(`es3D140() && document.getElementById('v3d140').classList.contains('on3d')`), 'Un clic lleva al 3D');
ev(`ver3D140(false)`); await espera(300); ok(ev(`!es3D140() && mapaSt.modo !== '3d'`), 'Otro clic vuelve al mapa normal');
// Lote nuevo sobre la finca
const nAntes = ev(`lotes.length`);
ev(`nuevoLoteMapa110('dibujo'); document.getElementById('nl110-n').value = 'La Ceiba'; crearLoteMapa110()`); await espera(300);
ok(ev(`!!document.getElementById('ef-canvas') && edF.tipo === 'lote'`), 'Se abre el editor del lote nuevo');
const caja = J(`edF.caja`), fb = J(`(() => { const P = fincas.find(x => x.id === edF.fincaId).forma.pts; return { x0: Math.min(...P.map(p => p[0])), x1: Math.max(...P.map(p => p[0])), y0: Math.min(...P.map(p => p[1])), y1: Math.max(...P.map(p => p[1])) }; })()`);
ok(caja.x0 <= fb.x0 && caja.x1 >= fb.x1 && (caja.x1 - caja.x0) < (fb.x1 - fb.x0) * 1.4, 'El editor encuadra el lindero de la finca, sin cuadros por fuera');
ok(ev(`!distribucionFinca(edF.fincaId).lotes.some(o => o.id === edF.id)`), 'El lote en creación no aparece como esquemático por fuera');
// esquina por fuera del lindero → al borde; esquina cerca de otra → pegada
ev(`(() => { const P = fincas.find(x => x.id === edF.fincaId).forma.pts; const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); const far = P[0]; edF.pts = [[c[0], c[1], null], [c[0] + 3, c[1], null], [far[0] + (far[0] - c[0]) * 0.08, far[1] + (far[1] - c[1]) * 0.08, null]]; efPintar(); })()`);
ok(ev(`(() => { const P = fincas.find(x => x.id === edF.fincaId).forma.pts; return edF.pts.every(p => dentroPol(p[0], p[1], P) || masCercanoBorde140(p, P).d < 0.05); })()`), 'La esquina que caía por fuera queda sobre el lindero');
ev(`(() => { const P = fincas.find(x => x.id === edF.fincaId).forma.pts; const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); edF.pts = [[c[0], c[1], null], [c[0] + 300, c[1], null], [c[0], c[1] + 3, null]]; efPintar(); })()`);
ok(/más de 25 m/.test(ev(`document.getElementById('ef-ayuda').textContent`)), 'Avisa cuando una esquina queda muy lejos de la finca');
// CSV de RTK
ok(ev(`limpiarCSV140('Punto,Norte,Este,Cota\\n1,2252840.1,4838120.5,1950.2\\n2;6.2518;-75.5636;1720')`) === '2252840.1, 4838120.5, 1950.2\n6.2518, -75.5636, 1720', 'Lee el CSV del RTK o la estación total');
ev(`closeModal()`); await espera(200); ok(ev(`lotes.length`) === nAntes, 'Si se cancela, el lote nuevo no queda');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
