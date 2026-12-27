// Prueba de la v138 (cuadrar foto con el plano). Uso: node prueba_cuadrar138.mjs ../src/state-origen-v138.html datos.json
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
// 1) Homografía: una foto sintética con perspectiva conocida se recupera exacta
const T = J(`(() => { const Hk = [[0.8, -0.25, 40], [0.12, -0.9, 30], [0.0006, 0.0004, 1]]; const f = fincaTesoro136(); const P = puntos138(); const dst = P.slice(0, 8).map(p => proyectarLL(p.lat, p.lon, f.geoRef)); const Hi = inv3(Hk);
  const src = dst.map(p => { const q = aplicarH138(Hi, p); return [q[0], q[1]]; }); const H = homografia138(src, dst); const E = errores138(H, src, dst);
  const ruido = src.map((p, i) => [p[0] + (i % 2 ? 1.5 : -1.5), p[1] + (i % 3 ? 1 : -1)]); const H2 = homografia138(ruido, dst); const E2 = errores138(H2, ruido, dst); return { rms: E.rms, rms2: E2.rms, n: P.length }; })()`);
ok(T.rms < 1e-6, 'Homografía exacta con perspectiva conocida (error ' + T.rms.toExponential(1) + ' m)');
ok(T.rms2 < 2, 'Con puntos marcados a mano (±1,5 px) el error queda en ' + T.rms2.toFixed(2) + ' m');
ok(T.n === 24, 'Puntos de control: 22 del plano, Punto A y Punto principal');
// 2) Pantalla de cuadrar
ev(`abrirCuadrar138()`); let t = ev(`document.getElementById('c138').textContent`); ok(/Cuadrar foto con el plano/.test(t) && /Elegir la foto/.test(t) && ev(`!!document.querySelector('.c138-mp')`), 'Pantalla con plano de referencia y botón para elegir la foto');
ev(`C138.img = { w: 1000, h: 800, el: null }; C138.url = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; pintarCuadrar138();`);
ev(`(() => { const Hk = [[0.12, 0.0, -60], [0.0, -0.12, 48], [0, 0, 1]]; const Hi = inv3(Hk); const P = puntos138(); ['1', '2', '9', '3', '4'].forEach(k => { const p = P.find(x => x.id === k); const q = aplicarH138(Hi, puntoLocal138(p)); marcar138(k, q[0], q[1]); }); })()`);
t = ev(`document.getElementById('c138').textContent`); ok(/Error medio/.test(t) && /Muy bien cuadrada/.test(t) && !ev(`document.querySelector('#c138 .modal-actions .btn.primary').disabled`), 'Con 5 vértices calcula el error y habilita enderezar');
ok(J(`Object.keys(C138.pares).length`) === 5 && ev(`document.querySelectorAll('.c138-im i').length`) === 5, 'Marcas en la foto con su nombre y error');
ev(`closeModal()`);
// 3) La foto guardada llega a la maqueta realista
ev(`(() => { const f = fincaTesoro136(); IMG32.set('sat-prueba', 'data:image/png;base64,iVBORw0KGgo='); f.sat = { id: 'sat-prueba', n: 6.3182, s: 6.3168, w: -73.1038, e: -73.1015, cuadrada138: { puntos: 5, rms: 1.2 } }; })()`);
ok(/"sat":\{"url":"data:image\/png/.test(J('html137(true, null)')), 'La foto cuadrada viaja a la maqueta realista');
ev(`mapaSt.fincaId = fincaTesoro136().id; mapaSt.modo = 'finca'; delete mapaSt.real137; ir('mapa'); mq137.key = ''; renderMapa();`); ok(/Cuadrar otra foto/.test(ev(`document.getElementById('mq137-a').textContent`)), 'Botón para cuadrar foto junto al mapa realista');
ok(/c-foto/.test(J('html137(true, null)')) && /fotoMesh138/.test(J('html137(true, null)')), 'La maqueta trae la capa Foto cuadrada');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
