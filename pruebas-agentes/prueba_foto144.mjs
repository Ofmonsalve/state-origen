// Prueba de la v144 (foto de El Tesoro cuadrada con el plano). Uso: node prueba_foto144.mjs ../src/state-origen-v144.html datos.json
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
await espera(4500);
const F = J(`(() => { const f = fincaTesoro136(); return f ? { plano: planoAplicado137(f), sat: f.sat || null, ref: f.geoRef || null, n: f.forma && f.forma.pts.length } : null; })()`);
console.log('finca', JSON.stringify({ plano: F && F.plano, n: F && F.n, ref: F && F.ref, sat: F && F.sat && Object.assign({}, F.sat, { cuadrada138: undefined }) }));
ok(F && F.plano, 'El Tesoro usa el plano');
ok(F && F.sat && F.sat.ge144 === 1 && F.sat.cuadrada138 && F.sat.cuadrada138.puntos === 22, 'La foto satelital queda puesta sola, cuadrada con los 22 puntos');
ok(F && F.sat && F.sat.n > F.sat.s && F.sat.e > F.sat.w && Math.abs(F.sat.n - 6.3183) < 0.002 && Math.abs(F.sat.w + 73.1039) < 0.002, 'Sus esquinas caen sobre El Tesoro (' + (F && F.sat ? F.sat.n + ', ' + F.sat.w : '') + ')');
ok(J(`IMG32.has(fincaTesoro136().sat.id) && IMG32.get(fincaTesoro136().sat.id).startsWith('data:image/webp')`), 'La imagen queda guardada para la app');
ev(`ir('mapa')`); await espera(600); ok(!errores.length, 'El mapa de Finca se dibuja sin errores');
ok(/"sat":\{"url":"data:image\/webp/.test(J(`html137(true)`)), 'La maqueta 3D recibe la foto');
ev(`quitarFoto144()`); await espera(200); ok(J(`!fincaTesoro136().sat || !fincaTesoro136().sat.ge144`) && J(`fincaTesoro136().noFoto144`) === true, 'Se puede quitar la foto y no vuelve sola');
ev(`(() => { const f = fincaTesoro136(); delete f.noFoto144; f.sat = { id: 'mia', cuadrada138: { puntos: 6 } }; })()`); const r = await w.eval(`ponerFoto144()`); ok(r === false && J(`fincaTesoro136().sat.id`) === 'mia', 'Si usted cuadró su propia foto, la app no la reemplaza');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
