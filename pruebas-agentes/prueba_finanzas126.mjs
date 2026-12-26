// Prueba de la v126 (panel financiero). Uso: node prueba_finanzas126.mjs ../src/state-origen-v126.html datos.json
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
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false; _versionDatos++');
const an = ev('hoyLocal().slice(0, 4)'); ev(`finSt.anio = '${an}'`);
// 1. Precio: reproducible y con reversión a la media
const s1 = J('(() => { C126.k = null; const a = sendas126(300, 120); const x = [a.pr[0][5], a.pr[7][60]]; C126.k = null; const b = sendas126(300, 120); return { x, y: [b.pr[0][5], b.pr[7][60]], p0: a.p0, largo: a.largo, fin: q126(a.pr.map(p => p[119]), 0.5) }; })()');
ok(s1.x[0] === s1.y[0] && s1.x[1] === s1.y[1], 'Misma semilla, mismas sendas de precio');
ok(Math.abs(Math.log(s1.fin / s1.largo)) < 0.15, 'A 10 años el precio del medio vuelve al de largo plazo (' + Math.round(s1.fin).toLocaleString('es-CO') + ' contra ' + Math.round(s1.largo).toLocaleString('es-CO') + ')');
// 2. Caja con riesgo
const C = J('(() => { const c = cajaRiesgo126(0); return { n: c.meses.length, ord: c.p10.every((v, i) => v <= c.p50[i] + 1e-6 && c.p50[i] <= c.p90[i] + 1e-6), pB: c.pBajo, s0: c.saldo0, det: c.det, R: c.R.map(r => ({ cob: r.cobros, s: r.sale, rec: r.recol })), kg: c.C.kg, fc: c.C.fc, t: c.tarifa, p0: c.S.p0 }; })()');
ok(C.n === 24 && C.ord, 'Caja a 24 meses con el 10 %, el medio y el 90 % en orden cada mes');
let s = C.s0; C.R.forEach((r, i) => { s += C.kg[i] / C.fc / 125 * C.p0 + r.cob - C.kg[i] * C.t - (r.s - r.rec); }); ok(Math.abs(s - C.det[C.det.length - 1]) < 1, 'La senda con el precio de hoy fijo es la suma exacta de entradas y salidas');
const ext = J("(() => { const c0 = Object.assign({}, cfg126()); contaConfig.fin126 = Object.assign({}, c0, { cajaMin: 1e13 }); const a = cajaRiesgo126(0).pBajo; contaConfig.fin126 = Object.assign({}, c0, { cajaMin: -1e13 }); const b = cajaRiesgo126(0).pBajo; contaConfig.fin126 = c0; return [a, b]; })()");
ok(ext[0] === 1 && ext[1] === 0, 'Con una caja mínima imposible el riesgo es 100 %; con una que nunca se toca, 0 %');
// 3. Venta a futuro
const H = J('[0, 0.5].map(h => { const c = cajaRiesgo126(h); return { p10: c.ing.p10, p90: c.ing.p90, falta: c.pFalta }; })');
ok(H[1].p90 - H[1].p10 < H[0].p90 - H[0].p10, 'Vender la mitad a precio fijo angosta el rango del ingreso (' + Math.round((H[0].p90 - H[0].p10) / 1e6) + ' a ' + Math.round((H[1].p90 - H[1].p10) / 1e6) + ' millones)');
ok(H[1].falta >= 0 && H[1].falta < 1, 'Se mide la probabilidad de no completar lo comprometido (' + Math.round(H[1].falta * 100) + ' %)');
// 4. Economía por carga y equilibrio
const E = J(`economia126('${an}')`); const marg = E.P - E.items.reduce((a, x) => a + x[1], 0) / E.Q;
ok(Math.abs(marg - E.margen) < 1, 'La cascada cierra: precio menos costos por carga = margen (' + Math.round(E.margen).toLocaleString('es-CO') + ')');
ok(E.qEq == null || Math.abs(E.qEq * E.mc - E.CF) < 1, 'En el equilibrio el margen de contribución cubre exactamente los fijos');
ok(Math.abs(E.pEq * E.Q - (E.CF + E.CV)) < 1, 'El precio de equilibrio por la cosecha cubre todos los costos');
const RE = J(`riesgoEquilibrio126(economia126('${an}'))`); ok(RE.pBajo >= 0 && RE.pBajo <= 1 && RE.p10 <= RE.p50 && RE.p50 <= RE.p90, 'Probabilidad de quedar bajo el equilibrio el año que viene: ' + Math.round(RE.pBajo * 100) + ' %');
// 5. Indicadores
const I = J(`(() => { const x = indicadores126('${an}'); return { roe: x.roe, mn: x.mn, rot: x.rot, apal: x.apal, n: x.L.length, eva: x.eva }; })()`);
ok(I.roe == null || Math.abs(I.mn / 100 * I.rot * I.apal * 100 - I.roe) < 1e-6, 'DuPont: margen neto × rotación × apalancamiento = ROE (' + (I.roe == null ? '—' : I.roe.toFixed(1) + ' %') + ')');
ok(I.n >= 18 && isFinite(I.eva), I.n + ' indicadores con fórmula y valor económico agregado');
// 6. Valor
const V = J('(() => { const v = valor126(false); return { g: v.grid, total: v.total, p10: v.totalP10, p90: v.totalP90 }; })()');
ok(V.g[0][1] < V.g[1][1] && V.g[1][1] < V.g[2][1], 'El valor del cafetal sube con el precio');
ok(V.p10 <= V.total + 1 && V.total <= V.p90 + 1, 'Valor del patrimonio con su rango del 10 al 90 %');
// 7. Pantalla
ev("ir('finanzas'); finSt.tab = 'panel'; renderFinanzas()"); await espera(50);
ok(!!w.document.querySelector('#fin-tabs [data-f126]') && w.document.querySelector('#fin-tabs [data-f126]').classList.contains('active'), 'Pestaña Panel financiero en Finanzas');
for (const sec of ['tablero', 'carga', 'equilibrio', 'caja', 'cobertura', 'indicadores', 'valor']) { ev(`finPSt.sec = '${sec}'; vistaPanel126()`); if (sec === 'valor') await espera(15000); const t = w.document.getElementById('f126-c').textContent; ok(t.length > 200 && !/No se pudo calcular|Calculando/.test(t), 'Sección ' + sec + ' se dibuja (' + t.length + ' caracteres)'); }
ev("finPSt.sec = 'caja'; vistaPanel126()"); ok(!!w.document.querySelector('.f126-fan .f126-band'), 'Abanico de caja con su banda');
ev('abrirSup126()'); ev("document.getElementById('s126-cajaMin').value = '5000000'; guardarSup126()"); ok(ev('cfg126().cajaMin') === 5000000, 'Los supuestos se guardan');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
