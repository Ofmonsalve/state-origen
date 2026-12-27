// Prueba de la v136 (maqueta 3D georreferenciada). Uso: node prueba_maqueta136.mjs ../src/state-origen-v136.html datos.json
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
const H = J('window.__MAQUETA136__'); ok(H && H.length > 50000 && /El Tesoro en 3D/.test(H) && /cada 1 m en el lote/.test(H) && (H.match(/"id":"/g) || []).length >= 22, 'La maqueta viene completa dentro de la app (' + Math.round(H.length / 1024) + ' KB, 22 puntos, curvas cada metro)');
const f = J(`(() => { const f = fincaTesoro136(); return f ? { id: f.id, n: f.nombre } : null; })()`); ok(!!f, 'Finca El Tesoro encontrada: ' + (f && f.n));
ev(`mapaSt.fincaId = '${f && f.id}'; mapaSt.modo = 'finca'; ir('mapa'); renderMapa();`); ok(ev(`!!document.getElementById('mq136')`) && /Abrir la maqueta 3D/.test(ev(`document.getElementById('mq136').textContent`)), 'Tarjeta en Finca › Maqueta');
ev(`renderMapa(); renderMapa();`); ok(ev(`document.querySelectorAll('#mq136').length`) === 1, 'La tarjeta no se repite al redibujar');
ev(`abrirMaqueta136()`); const fr = J(`(() => { const i = document.querySelector('#mq136-o iframe'); return i ? { sb: i.getAttribute('sandbox'), n: i.srcdoc.length, ok: i.srcdoc === window.__MAQUETA136__ } : null; })()`); ok(fr && fr.ok && fr.sb === 'allow-scripts', 'Se abre a pantalla completa en un marco aislado con la página exacta');
ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`); ok(!ev(`!!document.getElementById('mq136-o')`), 'Esc cierra la maqueta');
ev(`abrirMaqueta136(); cerrarMaqueta136()`); ok(!ev(`!!document.getElementById('mq136-o')`) && !ev(`document.documentElement.classList.contains('mq136-on')`), 'Volver a la finca cierra y devuelve el desplazamiento');
ev(`const o = fincas.find(x => !/tesoro/i.test(x.nombre)); if (o) { mapaSt.fincaId = o.id; mapaSt.modo = 'finca'; renderMapa(); }`); ok(!ev(`!!document.getElementById('mq136')`) || J('fincas.length') === 1, 'Solo aparece en El Tesoro');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
