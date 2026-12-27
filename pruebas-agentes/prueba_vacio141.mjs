// Prueba de la v141 (conciliación, crédito y presupuesto). Uso: node prueba_vacio141.mjs ../src/state-origen-v141.html datos.json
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
await espera(3000);
ok(J(`lotes.filter(l => l.forma && l.forma.pts).length`) === 2 && ev(`fincas[0].areaTotal`) === '0.775', 'Con sus nombres de lotes, quedan sobre el plano y la finca en 7.750 m²');
for (const t of ['resumen', 'conc141', 'presupuesto', 'creditos', 'movimientos', 'flujo', 'niif130']) { ev(`finSt.tab = '${t}'; ir('finanzas'); renderFinanzas()`); await espera(250); const tx = ev(`(document.getElementById('fin-cuerpo') || {}).textContent || ''`); ok(tx.length > 40 && !/undefined|NaN/.test(tx), 'Finanzas › ' + t + ' se ve sin datos raros' + (/undefined|NaN/.test(tx) ? ': ' + (tx.match(/.{0,40}(undefined|NaN).{0,40}/) || [''])[0] : '')); }
ev(`finSt.tab = 'presupuesto'; renderFinanzas()`); await espera(200); ok(/no tiene actividades/.test(ev(`document.getElementById('pr141').textContent`)), 'Sin plan, el presupuesto dice cómo armarlo');
ev(`finSt.tab = 'conc141'; renderFinanzas()`); await espera(200); ok(/Traiga el extracto/.test(ev(`document.getElementById('fin-cuerpo').textContent`)), 'Sin extracto, la conciliación pide traerlo');
ev(`finSt.tab = 'creditos'; renderFinanzas()`); await espera(200); ok(ev(`document.querySelectorAll('.of141-c').length`) === 3, 'Sin créditos, el comparador igual funciona');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
