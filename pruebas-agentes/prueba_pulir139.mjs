// Prueba de la v139 (revisión de diseño). Uso: node prueba_pulir139.mjs ../src/state-origen-v139.html datos.json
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
// Hoy: sin bucles de redibujo y sin errores
const t0 = Date.now(); ev(`ir('hoy')`); await espera(800); let cuenta = 0; const mo = new w.MutationObserver(() => cuenta++); mo.observe(w.document.querySelector('.content') || w.document.body, { childList: true, subtree: true }); await espera(1200); mo.disconnect();
ok(cuenta < 5, 'Hoy queda quieto después de pulir (cambios en 1,2 s: ' + cuenta + ')');
ev(`ir('mapa')`); await espera(300); ev(`renderMapa()`); await espera(300); ok(ev(`!document.getElementById('mq136') || document.getElementById('mq136').style.display === 'none' || !document.getElementById('mq137-t')`), 'La tarjeta de la maqueta no se repite junto al mapa real');
ok(!/>Realista</.test(ev(`(document.getElementById('mp-vista-real') || {}).innerHTML || ''`)), 'El estilo 3D se llama Natural y no Realista');
for (const v of ['hoy', 'finanzas', 'legal', 'gestion', 'disenos', 'panel', 'analisis', 'comercial']) { ev(`ir('${v}')`); await espera(150); }
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
