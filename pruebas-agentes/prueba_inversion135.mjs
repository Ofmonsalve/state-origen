// Prueba de la v135 (pantallas del modelo de inversión). Uso: node prueba_inversion135.mjs ../src/state-origen-v135.html datos.json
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
ev(`cfg134().edit = {}`);
ev(`es53.tab = 'inversion'; ir('disenos'); renderDisenos();`); const V = () => ev(`document.getElementById('view-disenos').textContent`); let t = V();
ok(/Cartera que conviene/.test(t) && /Mapa de proyectos/.test(t) && /Lo que conviene revisar primero/.test(t) && /Qué significa cada indicador/.test(t), 'Tablero: cartera, mapa, sugerencias y glosario');
const nB = ev(`document.querySelectorAll('.mp135 .b').length`), nT = ev(`document.querySelectorAll('.pc135').length`); ok(nB >= 17 && nT >= 17, 'Mapa con ' + nB + ' proyectos y ' + nT + ' tarjetas con curva');
const cart = J(`(() => { const F = CAT134.map(p => flujos134(p.k)); const b = F.filter(f => veredicto134(f)[1] === 'ok'); return { n: b.length, v: b.reduce((s, f) => s + f.vpn, 0) }; })()`); ok(cart.n >= 1 && t.includes(cart.n + ' de '), 'Cartera que conviene: ' + cart.n + ' proyectos');
ev(`st135.g = 'obra'; renderDisenos()`); const gs = J(`[...document.querySelectorAll('.pc135 .pc135-h span')].map(e => e.textContent)`); ok(gs.length > 0 && gs.every(g => g === 'Obras y construcciones'), 'Filtro por grupo: ' + gs.length + ' obras');
ev(`st135.g = 'todos'; st135.q = 'marquesína'; renderDisenos()`); const qs = J(`[...document.querySelectorAll('.pc135 .pc135-h b')].map(e => e.textContent)`); ok(qs.length === 1 && /Marquesina/.test(qs[0]), 'Búsqueda sin importar tildes: ' + qs.join(', '));
ev(`st135.q = ''; st135.orden = 'pay'; renderDisenos()`); const pays = J(`[...document.querySelectorAll('.pc135')].map(e => e.querySelector('.pc135-v div:nth-child(3) b').textContent)`); const pn = pays.filter(x => x !== 'no').map(x => parseFloat(x.replace(',', '.'))); ok(pn.every((v, i) => !i || v >= pn[i - 1]), 'Orden por recuperación más rápida');
ev(`st135.orden = 'vpn'; st135.solo = true; renderDisenos()`); ok(J(`[...document.querySelectorAll('.pc135-v b.neg')].length`) === 0, 'Solo los que crean valor');
ev(`st135.solo = false; cmp135('marq', true); cmp135('despul', true); cmp135('meteo', true); cmp135('silo', true)`); t = V(); ok(J('st135.cmp') .length === 3 && /Comparación lado a lado/.test(t) && J(`document.querySelectorAll('.cm135 thead th').length`) === 4, 'Comparación lado a lado de hasta 3 proyectos');
ev(`st135.cmp = []; abrirProyecto134('marq')`); const M = () => ev(`document.getElementById('modal-box').textContent`); t = M();
ok(/De dónde sale el beneficio/.test(t) && /Tres escenarios/.test(t) && /Punto de equilibrio/.test(t) && /Pesimista/.test(t), 'Resumen: frase, beneficio, escenarios y equilibrio');
const E = J(`escenarios135('marq').map(e => e.vpn)`); ok(E[0] < E[1] && E[1] < E[2], 'Escenarios ordenados: pesimista < base < optimista');
const Q = J(`(() => { const q = equilibrio135('marq'); return { q, v: q.kBen != null ? flujos134('marq', { kBen: q.kBen }).vpn : null, c: q.kCap != null ? flujos134('marq', { kCap: q.kCap }).vpn : null }; })()`); ok(Q.v != null && Math.abs(Q.v) < 1000 && Q.c != null && Math.abs(Q.c) < 1000, 'Punto de equilibrio deja el VPN en cero (beneficio y precio de compra)');
for (const [tab, re] of [['supuestos', /Supuestos del proyecto/], ['flujo', /Año a año/], ['credito', /De contado o con crédito/], ['sensibilidad', /Qué tanto cambia el VPN/], ['niif', /NIIF para las Pymes/]]) { ev(`st135.tab = '${tab}'; pintarProyecto134()`); ok(re.test(M()), 'Pestaña ' + tab); }
ev(`st135.tab = 'supuestos'; pintarProyecto134(); editar134('marq', 'capex', '5000000')`); ok(J(`flujos134('marq').p.capex`) === 5000000 && /5\.000\.000|\$5 M/.test(M()), 'Editar el CAPEX recalcula la pantalla');
ev(`cfg134().edit = {}; closeModal()`);
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
