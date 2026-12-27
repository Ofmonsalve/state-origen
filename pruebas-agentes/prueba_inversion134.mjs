// Prueba de la v134 (proyectos de inversión). Uso: node prueba_inversion134.mjs ../src/state-origen-v134.html datos.json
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
const D = J('datosFinca134()'); ok(D.ha > 0 && D.kgC > 0 && D.precioKg > 1000 && D.jornal > 0, 'Datos de la finca: ' + D.ha.toFixed(2) + ' ha, ' + Math.round(D.kgC) + ' kg cereza, $' + Math.round(D.precioKg) + ' por kg de pergamino');
const T = J(`CAT134.map(p => { const f = flujos134(p.k); return { k: p.k, ok: f && isFinite(f.vpn) && f.fl.length === f.N + 1, vpn: f.vpn, tir: f.tir, pay: f.pay, bc: f.bc }; })`);
ok(T.length >= 17 && T.every(x => x.ok), T.length + ' proyectos evaluados con flujo, VPN, TIR y recuperación');
// Verificación del VPN y la TIR con un caso conocido
const V = J(`(() => { cfg134().edit.guad = { capex: 1000000, vida: 3, mant: 0, opex: 0, res: 0 }; const f = flujos134('guad', { tasa: 10, fin: 0 }); const b = f.benAnual; const vpn = -1000000 + b / 1.1 + b / 1.21 + b / 1.331; return { vpn: f.vpn, esp: vpn, tir: f.tir, fl: f.fl }; })()`);
ok(Math.abs(V.vpn - V.esp) < 1, 'VPN correcto a mano: ' + Math.round(V.vpn));
const npvTir = V.fl.reduce((s, f, t) => s + f / Math.pow(1 + V.tir / 100, t), 0); ok(Math.abs(npvTir) < 50, 'La TIR (' + V.tir.toFixed(1) + ' %) deja el VPN en cero');
const C = J(`(() => { cfg134().edit.guad = { capex: 10000000, vida: 5, mant: 0, opex: 0, res: 0 }; const a = flujos134('guad', { fin: 0 }); const b = flujos134('guad', { fin: 50, tasaCred: 12, plazo: 5 }); return { f0a: a.fl[0], f0b: b.fl[0], cuota: b.cuota, dep: b.dep }; })()`);
ok(C.f0a === -10000000 && C.f0b === -5000000 && Math.abs(C.cuota - 5000000 * 0.12 / (1 - Math.pow(1.12, -5))) < 1 && C.dep === 2000000, 'Crédito: aporte propio, cuota francesa y depreciación en línea recta');
ev(`cfg134().edit = {}`);
const S = J(`sugerencias134(datosFinca134()).map(s => s.k)`); ok(S.length >= 3 && !S.includes('dron'), 'Sugerencias según los datos: ' + S.join(', ') + ' (sin dron propio en menos de 8 ha)');
ev(`es53.tab = 'inversion'; ir('disenos'); renderDisenos();`); let t = ev(`document.getElementById('view-disenos') ? document.getElementById('view-disenos').textContent : document.body.textContent`);
ok(/Inversiones y tecnología/.test(t) && /Maquinaria, tecnología y obras/.test(t) && /Lo que conviene revisar primero/.test(t) && /Comparación de todos los proyectos/.test(t), 'Pestaña de inversiones en Escenarios');
ev(`abrirProyecto134('marq')`); t = ev(`document.getElementById('modal-box').textContent`); ok(/Flujo de caja/.test(t) && /Sensibilidad del VPN/.test(t) && /Año a año/.test(t) && /m² de secado/.test(t), 'Detalle del proyecto con flujo, tabla, sensibilidad y tamaño calculado');
ev(`editar134('marq', 'capex', '5000000')`); ok(J(`flujos134('marq').p.capex`) === 5000000 && J(`contaConfig.inv134.edit.marq.capex`) === 5000000, 'Editar el CAPEX con la cotización recalcula y se guarda');
w.__iaPrueba116 = async () => ({ recomendaciones: [{ proyecto: 'Marquesina', por_que: 'humedad', riesgo: 'bajo' }], nota: 'ok' });
ev(`window.claude = window.claude || { use: async () => geminiIA116 }; _sample32 = undefined;`); await w.eval('pedirIA134()'); await espera(200);
ok(J('st134.ia && st134.ia.recomendaciones.length') === 1 || /no está disponible/.test(J('st134.iaEst')), 'Segunda opinión de la IA (o aviso si no está disponible): ' + (J('st134.iaEst') || 'respondió'));
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
