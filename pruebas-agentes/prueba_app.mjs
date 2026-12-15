// Prueba la app en un navegador simulado contra los emuladores de Firestore y Auth, con las reglas reales.
// Uso: firebase emulators:exec --only firestore,auth "node prueba_app.mjs <v107.html> <v106.html> <demo.json>"
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { correrEquipo } from '../agentes/ejecutar.mjs';
const require = createRequire(import.meta.url);
const firebase = require('firebase/compat/app').default; require('firebase/compat/auth'); require('firebase/compat/firestore');

const [v107Path, v106Path, demoPath] = process.argv.slice(2);
const demo = JSON.parse(fs.readFileSync(demoPath, 'utf8'));
const PROY = 'state-origen-pruebas';
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const espera = ms => new Promise(r => setTimeout(r, ms));

// La app corre en el navegador simulado (otro «reino» de JavaScript) y el SDK en Node: sus objetos no le parecen
// simples al SDK. Esta copia los pasa al reino de Node sin cambiar su forma (listas anidadas incluidas). Solo en la prueba.
function aNode(v) {
  if (Array.isArray(v)) return Array.from(v, aNode);
  if (v && typeof v === 'object') { const p = Object.getPrototypeOf(v); if (p === null || Object.getPrototypeOf(p) === null) { const o = {}; for (const k of Object.keys(v)) o[k] = aNode(v[k]); return o; } }
  return v;
}
const DR = firebase.firestore.DocumentReference.prototype;
for (const m of ['set', 'update']) { const orig = DR[m]; DR[m] = function (d, ...r) { return orig.call(this, aNode(d), ...r.map(aNode)); }; }
const cfg = { apiKey: 'clave-de-prueba', projectId: PROY, authDomain: PROY + '.firebaseapp.com' };
firebase.initializeApp(cfg);
firebase.auth().useEmulator('http://127.0.0.1:9099');
firebase.firestore().useEmulator('127.0.0.1', 8085);
const { user } = await firebase.auth().createUserWithEmailAndPassword('omar@prueba.local', 'secreto-de-prueba');
const UID = user.uid;
initializeApp({ projectId: PROY }); const db = getFirestore();

async function abrir(path) {
  const errores = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
  const html = fs.readFileSync(path, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
  const w = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ofmonsalve.github.io/state-origen/', virtualConsole: vc,
    beforeParse(w) { w.firebase = firebase; w.SO_FIREBASE = cfg; w.scrollTo = () => {}; w.confirm = () => true; w.prompt = () => null;
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => null; } }).window;
  for (let i = 0; i < 300 && !w.eval('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
  return { w, ev: c => w.eval(c), errores };
}
const toasts = w => [...w.document.querySelectorAll('#toast-stack .toast .msg')].map(e => e.textContent);

// 1. v106 tal como está publicada: guardar la finca con lotes dibujados falla en Firestore.
{
  const a = await abrir(v106Path);
  ok(a.ev('!!(FB104 && FB104.user)'), 'v106: entra a Firebase con la sesión de prueba');
  a.w.__demo = demo; let error = null;
  try { await a.ev('(async () => { aplicarEstado(window.__demo); await guardarEstado(); })()'); } catch (e) { error = String(e && e.message || e); }
  ok(error && /nested|anidad/i.test(error), 'v106: no puede guardar los datos de la finca (Firestore rechaza las formas de los lotes): ' + String(error).slice(0, 80));
  a.w.close();
  for (const c of await db.doc(`usuarios/${UID}`).listCollections()) for (const d of await c.listDocuments()) await d.delete();
}

// 2. v107 guarda todo y lo vuelve a leer igual.
const a = await abrir(v107Path);
ok(a.ev('!!(FB104 && FB104.user)'), 'v107: entra a Firebase con la sesión de prueba');
a.w.__demo = demo; let error = null;
try { await a.ev('(async () => { aplicarEstado(window.__demo); await guardarEstado(); })()'); } catch (e) { error = String(e && e.message || e); }
ok(!error, 'v107: guarda todos los datos de demostración en Firestore' + (error ? ': ' + error : ''));
const crudo = (await db.doc(`usuarios/${UID}/datos/maestros`).get()).data();
ok(JSON.stringify(crudo).includes('"__lista"'), 'v107: las formas de los lotes quedan guardadas con sus listas envueltas');
const antes = a.ev('JSON.stringify(dividirEstado(estadoActual()))');
const b = await abrir(v107Path); await espera(500);
const despues = b.ev('JSON.stringify(dividirEstado(estadoActual()))');
const norm = s => { const o = JSON.parse(s); const ord = v => Array.isArray(v) ? v.map(ord) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ord(v[k])])) : v; return JSON.stringify(ord(o)); };
if (norm(antes) !== norm(despues)) { const A = JSON.parse(antes), B = JSON.parse(despues); for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (norm(JSON.stringify(A[k] ?? null)) !== norm(JSON.stringify(B[k] ?? null))) { const dif = (x, y, r) => { if (norm(JSON.stringify(x ?? null)) === norm(JSON.stringify(y ?? null))) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const c of new Set([...Object.keys(x), ...Object.keys(y)])) dif(x[c], y[c], r + '.' + c); } else console.log('   difiere', r, JSON.stringify(x)?.slice(0, 120), '||', JSON.stringify(y)?.slice(0, 120)); }; dif(A[k], B[k], k); } }
const contiene = (x, y) => x === y || (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y) && (!Array.isArray(x) || x.length === y.length) && Object.keys(x).every(k => contiene(x[k], y[k])));
{ const A = JSON.parse(antes), B = JSON.parse(despues); const comunes = Object.keys(A).filter(k => k in B);
  ok(comunes.length >= 40 && comunes.every(k => contiene(A[k], B[k])), `v107: al abrir de nuevo, la app lee los mismos datos en los ${comunes.length} documentos (formas de lotes incluidas; la app solo agrega valores por defecto)`); }
ok(b.ev('lotes.some(l => l.forma && Array.isArray(l.forma.pts) && Array.isArray(l.forma.pts[0]))'), 'v107: los puntos de los lotes vuelven como listas [x, y]');
b.w.close();

// 3. Los agentes revisan y la tarjeta aparece en Hoy.
const inf = await correrEquipo({ db, uid: UID, htmlApp: fs.readFileSync(v107Path, 'utf8'), hoy: new Date('2026-12-12T12:00:00Z') });
const n = inf.reduce((s, i) => s + (i.nuevas || 0), 0);
ok(n > 0 && inf.every(i => !i.error), `agentes: ${n} propuestas nuevas sobre los datos que guardó la app`);
a.ev("ir('hoy')"); for (let i = 0; i < 50 && !a.w.document.querySelector('.eq107'); i++) await espera(100);
const filas = () => [...a.w.document.querySelectorAll('.eq107-fila')];
ok(/Propuestas del equipo/.test(a.w.document.getElementById('hoy-equipo').textContent) && a.w.document.querySelector('.eq107 .sub').textContent.startsWith(n + ' por decidir'), `Hoy: la tarjeta muestra ${n} por decidir`);
ok(filas().length === Math.min(4, n) && filas()[0].dataset.nivel === 'rojo', 'Hoy: muestra las 4 primeras, con las que mueven dinero arriba');
ok(/Liquidar a /.test(filas()[0].textContent) && /registros? de respaldo/.test(filas()[0].textContent), 'Hoy: cada propuesta dice qué propone y con cuántos registros de respaldo');
const mas = a.w.document.querySelector('.eq107-mas'); if (mas) { mas.click(); ok(filas().length === n, 'Hoy: «Ver las N» muestra todas'); }

// 4. Abrir lleva a la liquidación; aprobar guarda la decisión y la quita de la lista.
const pid = a.ev('EQ107.lista.find(p => p.nivel === "rojo").id');
const pagosAntes = a.ev('pagos.length'); a.ev(`eq107Abrir('${pid}')`); await espera(100);
ok(a.ev("vistaActual") === 'panel' && a.w.document.getElementById('modal-overlay').classList.contains('open') && a.w.document.getElementById('modal-box').textContent.includes(a.ev(`EQ107.lista.find(p => p.id === '${pid}').titulo`)) && a.ev('pagos.length') === pagosAntes, 'Abrir: va a Cosecha con la liquidación de esa persona lista, sin pagar nada');
a.ev('closeModal()'); a.ev("ir('hoy')");
a.ev(`eq107Decidir('${pid}', 'aprobada')`); await espera(50);
ok(/el equipo no mueve dinero/.test(a.w.document.body.textContent), 'Aprobar: explica que el pago lo registra la persona');
a.w.document.getElementById('eq107-nota').value = 'Pago el viernes';
await a.ev(`eq107Confirmar('${pid}', 'aprobada')`); await espera(400);
const dec = (await db.doc(`usuarios/${UID}/propuestas/${pid}`).get()).data();
ok(dec.estado === 'aprobada' && dec.nota === 'Pago el viernes' && dec.decididaEn, 'Aprobar: queda guardada con la nota y la hora del servidor (las reglas lo permiten)');
ok(a.ev('EQ107.lista.length') === n - 1 && toasts(a.w).includes('Propuesta aprobada'), 'Aprobar: sale de la lista en vivo');
ok(a.ev('pendientesPago(' + JSON.stringify(dec.accion.trabajadorId) + ').length') > 0, 'Aprobar no marcó ninguna pesada como pagada');

// 5. Descartar otra.
const pid2 = a.ev('EQ107.lista[0].id');
a.ev(`eq107Decidir('${pid2}', 'rechazada')`); await a.ev(`eq107Confirmar('${pid2}', 'rechazada')`); await espera(400);
ok((await db.doc(`usuarios/${UID}/propuestas/${pid2}`).get()).data().estado === 'rechazada' && a.ev('EQ107.lista.length') === n - 2, 'Descartar: guarda la decisión y la quita de la lista');
ok(!a.errores.filter(e => !/getContext|Not implemented/.test(e)).length, 'sin errores de la app: ' + a.errores.slice(0, 2).join(' | '));
a.w.close();
console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
