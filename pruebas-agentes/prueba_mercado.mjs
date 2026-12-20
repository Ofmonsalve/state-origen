// Prueba del mercado del café: lectura de las fuentes (con páginas de muestra), escritura en el emulador de Firestore
// y lo que muestra la app (v108) con ese documento.
// Uso: firebase emulators:exec --only firestore "node prueba_mercado.mjs ../src/state-origen-v108.html"
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { leerFNC, leerYahoo, leerTRM, armarMercado, guardarMercado, isoBogota } from '../agentes/mercado.mjs';

const [appPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };

// 1. Lectura de las fuentes con respuestas de muestra
const htmlFNC = `<nav><a>Inicio</a><a>Bolsa de empleo</a></nav><main><h2>Precio del café</h2>
  <div class="item"><h3>Precio interno de referencia</h3><p class="valor">$2.185.000</p><p>Precio interno de referencia para la compra de café pergamino seco por carga de 125 Kg.</p><p><strong>Fecha:</strong> 2026-12-18</p></div>
  <div class="item"><h3>Bolsa The Ice:</h3><p class="valor">$286,30</p><p>Este valor está representado en centavos de dólar por libra.</p><p><strong>Fecha:</strong> 2026-12-18</p></div>
  <div class="item"><h3>Tasa de cambio</h3><p class="valor">3.429</p><p><strong>Fecha:</strong> 2026-12-18</p></div></main>`;
const fnc = leerFNC(htmlFNC);
ok(fnc.v === 2185000 && fnc.bolsaNY === 286.3 && fnc.tasa === 3429 && fnc.fecha === '2026-12-18', 'FNC: precio, bolsa, tasa y fecha leídos del texto de la página ' + JSON.stringify(fnc));
ok(leerFNC('<p>Sin datos hoy</p>').v === null, 'FNC: una página sin precio no inventa valores');
const viernes = Date.parse('2026-12-18T18:29:00Z') / 1000;
const ny = leerYahoo({ chart: { result: [{ meta: { regularMarketPrice: 287.15, regularMarketTime: viernes } }] } }, 80, 800);
ok(ny && ny.v === 287.15 && ny.hora === '2026-12-18T13:29:00-05:00', 'Nueva York: precio y hora de Bogotá ' + JSON.stringify(ny));
ok(leerYahoo({ chart: { result: [{ meta: { regularMarketPrice: 2.87, regularMarketTime: viernes } }] } }, 80, 800) === null, 'Nueva York: un valor fuera de rango se descarta');
const dolar = leerYahoo({ chart: { result: [{ meta: { regularMarketPrice: 3431.5, regularMarketTime: viernes } }] } }, 2500, 7000);
const trm = leerTRM([{ valor: '3429.10', vigenciadesde: '2026-12-19T00:00:00.000', vigenciahasta: '2026-12-22T00:00:00.000' }, { valor: '3440.00', vigenciadesde: '2026-12-18T00:00:00.000', vigenciahasta: '2026-12-18T00:00:00.000' }], '2026-12-20');
ok(trm && trm.v === 3429.1 && trm.fecha === '2026-12-20' && trm.hist.length === 2, 'TRM: la vigente el sábado es la que rige del 19 al 22 ' + JSON.stringify({ v: trm.v, fecha: trm.fecha }));

// 2. El documento une lo nuevo con lo anterior y Firestore lo acepta
process.env.TZ = 'UTC';
const sabado = Date.parse('2026-12-20T03:30:00Z');
const previo = { v: 2137000, fecha: '2026-12-08', historial: [{ fecha: '2026-12-08', v: 2137000, bolsaNY: 269.95 }], trmHist: [{ fecha: '2026-12-09', v: 3490.52 }], dolar: 3496.29, dolarHora: '2026-12-09T08:16:00-05:00' };
const d = armarMercado(previo, { fnc, ny, dolar, trm, errores: [] }, sabado);
ok(d.v === 2185000 && d.fecha === '2026-12-18' && d.historial.length === 2 && d.historial[1].v === 2185000, 'Documento: precio FNC nuevo y el historial conserva el del 8 de diciembre');
ok(d.bolsaNY === 287.15 && d.bolsaHora === ny.hora && d.bolsaCierre === 286.3 && d.dolar === 3431.5 && d.trm === 3429.1, 'Documento: bolsa y dólar con su hora, cierre FNC y TRM');
ok(d.actualizado === isoBogota(sabado) && d.actualizado.endsWith('-05:00'), 'Documento: hora de actualización en Bogotá ' + d.actualizado);
const sinFNC = armarMercado(d, { fnc: null, ny: null, dolar: null, trm: null, errores: ['fnc: HTTP 503'] }, sabado + 9e5);
ok(sinFNC.v === 2185000 && sinFNC.bolsaHora === ny.hora && sinFNC.errores.length === 1, 'Si las fuentes fallan se conserva lo último, con su hora');

const PROY = 'state-origen-pruebas', UID = 'omar-uid';
initializeApp({ projectId: PROY }); const db = getFirestore();
await db.doc(`usuarios/${UID}/mercado/fnc`).set(previo);
const g = await guardarMercado(db, UID, { fnc, ny, dolar, trm, errores: [] }, sabado);
const leido = (await db.doc(`usuarios/${UID}/mercado/fnc`).get()).data();
ok(leido.v === 2185000 && leido.historial.length === 2 && leido.bolsaHora === ny.hora && g.trm === 3429.1, 'Firestore acepta el documento y lo guarda en usuarios/{uid}/mercado/fnc');
await guardarMercado(db, UID, { fnc, ny, dolar, trm, errores: [] }, sabado + 9e5);
ok((await db.doc(`usuarios/${UID}/mercado/fnc`).get()).data().historial.length === 2, 'Repetir la consulta el mismo día no duplica el historial');

// 3. La app muestra el dato y su hora
const htmlApp = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const snap = x => ({ exists: !!x, id: 'fnc', data: () => x, metadata: { fromCache: false } });
const almacen = {
  doc: ruta => ({ get: async () => snap(ruta === 'mercado/fnc' ? leido : null), set: async () => {}, delete: async () => {},
    onSnapshot: (cb) => { if (ruta === 'mercado/fnc') setTimeout(() => cb(snap(leido)), 50); return () => {}; } }),
  collection: () => ({ get: async () => ({ docs: [], empty: true, size: 0 }), onSnapshot: () => () => {} }),
};
const dom = new JSDOM(htmlApp, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.claude = { use: async c => (c === 'db' ? almacen : null) }; w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false;
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window;
for (let i = 0; i < 300 && !w.eval('typeof datosCargados !== "undefined" && datosCargados'); i++) await new Promise(r => setTimeout(r, 100));
for (let i = 0; i < 60 && !w.eval('mercado66 && mercado66.bolsaHora'); i++) await new Promise(r => setTimeout(r, 100));
const panel = w.eval('panelMercado67()');
ok(/2\.185\.000/.test(panel), 'Hoy: el panel muestra el precio FNC nuevo ($2.185.000)');
ok(/Contrato C · [^<]*1:29[^<]*unos 15 min de retraso/.test(panel), 'Hoy: Nueva York muestra la hora del dato y el retraso · ' + (panel.match(/Contrato C · [^<]*/) || [''])[0]);
ok(/mercado [^<]*1:29[^<]*unos 15 min de retraso/.test(panel), 'Hoy: el dólar muestra la hora del dato · ' + (panel.match(/TRM vigente[^<]*/) || [''])[0]);
ok(/se actualiza solo cada 15 minutos/.test(panel), 'Hoy: dice que se actualiza cada 15 minutos');
const tip = w.eval("(datosCinta60().find(x => x.t === 'Bolsa NY') || {}).tip || ''");
ok(/unos 15 min de retraso/.test(tip), 'Cinta: la bolsa trae la hora del dato · ' + tip);
ok(w.eval("horaDato108(new Date().toISOString())").startsWith('hoy '), 'Hora de hoy se escribe «hoy …»');
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 2).join(' | ') : ''));
w.close();
console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
