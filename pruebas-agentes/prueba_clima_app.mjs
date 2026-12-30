// Prueba de la estación automática dentro de la app (jsdom): abre index.html con una base simulada que trae lo que deja
// agentes/clima.mjs (la arma prueba_clima.mjs) y revisa cada vista del clima, que los días automáticos alimenten el
// análisis que ya existía sin tocar los registros manuales, y que la app guarde el punto de la finca para el proceso.
// Uso: node prueba_clima.mjs /tmp/clima_store.json && node prueba_clima_app.mjs ../index.html /tmp/clima_store.json
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../src/package.json', import.meta.url));
const { JSDOM, VirtualConsole } = require('jsdom');
const [, , HTML = '../index.html', STORE = '/tmp/clima_store.json'] = process.argv;
const store = JSON.parse(fs.readFileSync(STORE, 'utf8')); const escritos = [];
const errores = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(HTML, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ofmonsalve.github.io/state-origen/', virtualConsole: vc,
  beforeParse(w) {
    const cl = o => JSON.parse(JSON.stringify(o)); const subs = [];
    const snapDoc = p => ({ id: p.split('/').pop(), exists: p in store, data: () => p in store ? cl(store[p]) : undefined });
    const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/') && k.split('/').length === c.split('/').length + 1).map(k => ({ id: k.slice(c.length + 1), data: () => cl(store[k]) })); return { empty: !docs.length, docs, size: docs.length, forEach: fn => docs.forEach(fn) }; };
    const nube = { doc: p => ({ get: async () => snapDoc(p), set: async d => { store[p] = cl(d); escritos.push(p); setTimeout(() => subs.forEach(s => s()), 0); }, delete: async () => { delete store[p]; }, onSnapshot: fn => { subs.push(() => fn(snapDoc(p))); fn(snapDoc(p)); return () => {}; } }),
      collection: c => ({ get: async () => snapCol(c), onSnapshot: fn => { subs.push(() => fn(snapCol(c))); fn(snapCol(c)); return () => {}; } }) };
    w.claude = { use: async n => n === 'db' ? nube : null };
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.prompt = () => null;
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.HTMLCanvasElement.prototype.getContext = () => null; w.fetch = async () => { throw new Error('sin red en la prueba'); };
  } });
const w = dom.window, ev = c => w.eval(c), espera = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now(); while (!ev('typeof datosCargados !== "undefined" && datosCargados')) { if (Date.now() - t0 > 60000) throw new Error('la app no abrió: ' + errores.slice(0, 3).join(' | ')); await espera(100); }
const t1 = Date.now(); while (!ev('CA.suscrito && Object.keys(CA.diario).length')) { if (Date.now() - t1 > 20000) throw new Error('no se suscribió al clima'); await espera(100); }

// 1. Los días automáticos alimentan climaDe y la normal, el registro manual del 28 de diciembre manda
const n = ev("climaDe('f1').length"); assert.ok(n > 3600, 'días en climaDe: ' + n);
const manual = Object.keys(store).some(k => k.startsWith('clima/'));
if (manual) { assert.equal(ev("climaDe('f1').filter(c => c.fecha === '2026-12-28').length"), 1); assert.equal(ev("climaDe('f1').find(c => c.fecha === '2026-12-28').fuente"), 'manual'); assert.equal(ev("clima.length"), 1, 'la lista manual sigue igual'); }
assert.match(ev("normalesFinca('f1').fuente"), /normal 1991-2020/);
// 2. El punto de la finca queda para el proceso programado
await espera(300); assert.ok(escritos.includes('climaCfg/fincas') || store['climaCfg/fincas'], 'climaCfg');
assert.ok(!escritos.some(p => /^clima(Horas|Diario|Normal|Meta)\//.test(p)), 'la app no escribe lo del proceso');
// 3. Cada vista
ev("scSt.fincaId = 'f1'; scSt.tab = 'clima'; ir('suelo')"); await espera(600);
const esperado = { ahora: ['Temperatura ahora', 'Últimas 48 horas', 'Lecturas de hoy', 'Próximas 48 horas'], diario: ['Temperatura diaria', 'Balance acumulado', 'Día por día'], meses: ['frente a lo normal', 'Mes a mes', 'Año por año', 'Tendencia'], estad: ['Estadística descriptiva', 'Correlación', 'Temperatura por hora y mes', 'Rosa de los vientos'], cultivo: ['Grados día acumulados', 'Condiciones para hongos', 'mes a mes', 'para la época'], datos: ['De dónde salen los datos', 'Cobertura por año', 'Ajuste de la serie larga', 'Descargar'] };
for (const [tab, textos] of Object.entries(esperado)) {
  ev(`caTab('${tab}')`); await espera(350);
  const t = w.document.getElementById('sc-cuerpo').textContent; const h = w.document.getElementById('sc-cuerpo').innerHTML;
  assert.ok(!/No se pudo armar/.test(t), tab + ': ' + (t.match(/No se pudo armar[^.]*/) || [''])[0]);
  for (const x of textos) assert.ok(t.includes(x) || h.includes(x), tab + ' sin «' + x + '»');
  assert.ok(!/NaN|undefined|\[object/.test(t), tab + ' muestra NaN/undefined: ' + (t.match(/.{40}(NaN|undefined|\[object).{20}/) || [''])[0]);
  console.log('·', tab.padEnd(8), w.document.querySelectorAll('#sc-cuerpo .ca svg').length, 'gráficas,', w.document.querySelectorAll('#sc-cuerpo .ca table').length, 'tablas');
}
// 4. Debajo sigue el análisis de agua y floración, ahora con los días automáticos; los automáticos no se editan
const cuerpo = w.document.getElementById('sc-cuerpo').innerHTML;
assert.ok(cuerpo.includes('Balance hídrico') && cuerpo.includes('Floraciones probables'));
assert.ok(!cuerpo.includes("eliminarClima('auto-"), 'botón de borrar en un día automático');
assert.ok(cuerpo.includes('La app ya registra sola el clima'), 'aviso de coordenadas actualizado');
const graves = errores.filter(e => !/Not implemented|getContext|fetch|sin red|scrollTo/i.test(e));
assert.deepEqual(graves, [], 'errores de la app: ' + graves.slice(0, 3).join(' | '));
console.log('Prueba de la estación automática en la app: todo bien (' + n + ' días en el análisis de clima)');
w.close(); process.exit(0);
