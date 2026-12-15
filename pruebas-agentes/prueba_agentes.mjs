// Prueba del equipo de agentes contra el emulador de Firestore, con las reglas reales y la app real (v106).
// Uso: firebase emulators:exec --only firestore "node prueba_agentes.mjs <app.html> <demo.json> <firestore.rules>"
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { JSDOM, VirtualConsole } from 'jsdom';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { correrEquipo } from '../agentes/ejecutar.mjs';
import { codificar } from '../agentes/codec.mjs';

const [appPath, demoPath, reglasPath] = process.argv.slice(2);
const htmlApp = fs.readFileSync(appPath, 'utf8'), demo = JSON.parse(fs.readFileSync(demoPath, 'utf8'));
const PROY = 'state-origen-pruebas', UID = 'omar-uid', OTRO = 'otra-cuenta';
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const env = await initializeTestEnvironment({ projectId: PROY, firestore: { rules: fs.readFileSync(reglasPath, 'utf8'), host, port: Number(port) } });
initializeApp({ projectId: PROY }); const db = getFirestore();

// 1. La app arma sus documentos con los datos de demostración, como lo haría al guardar en Firebase.
function abrirLocal() {
  const vc = new VirtualConsole();
  const html = htmlApp.replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
  return new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } }).window;
}
const w = abrirLocal(); for (let i = 0; i < 300 && !w.eval('typeof datosCargados !== "undefined" && datosCargados'); i++) await new Promise(r => setTimeout(r, 100));
w.__demo = demo; w.eval('aplicarEstado(window.__demo)');
const docs = JSON.parse(w.eval('JSON.stringify(dividirEstado(estadoActual()))'));
const esperado = JSON.parse(w.eval(`JSON.stringify(trabajadores.map(t => ({ id: t.id, n: pendientesPago(t.id).length, valor: pendientesPago(t.id).reduce((s, r) => s + pagoRegistro(r), 0) })).filter(t => t.n))`));
w.close();
let falloSinCodec = null; try { await db.doc(`usuarios/${UID}/datos/maestros`).set(docs['datos/maestros']); } catch (e) { falloSinCodec = e.message; }
ok(/nested|anidad/i.test(falloSinCodec || ''), 'Firestore rechaza datos/maestros tal como lo guarda la v104 (formas de lote con listas dentro de listas)');
for (const [ruta, datos] of Object.entries(docs)) await db.doc(`usuarios/${UID}/${ruta}`).set(codificar(datos));
ok(Object.keys(docs).length > 20, `datos de demostración en Firestore: ${Object.keys(docs).length} documentos`);
const huella = async () => { const h = createHash('sha256'); for (const ruta of Object.keys(docs).sort()) h.update(ruta + JSON.stringify((await db.doc(`usuarios/${UID}/${ruta}`).get()).data())); return h.digest('hex'); };
const antes = await huella();

// 2. Primera ronda del equipo.
const hoy = new Date('2026-12-12T12:00:00Z');
const inf1 = await correrEquipo({ db, uid: UID, htmlApp, hoy });
console.log('   ronda 1:', JSON.stringify(inf1));
ok(inf1.every(i => !i.error), 'ronda 1: los dos agentes terminaron');
const props = (await db.collection(`usuarios/${UID}/propuestas`).get()).docs.map(d => ({ id: d.id, ...d.data() }));
const liq = props.filter(p => p.agente === 'personal');
ok(liq.length === esperado.length && liq.length > 0, `personal: ${liq.length} propuestas de liquidación, una por persona con pesadas sin pagar (${esperado.length} según la app)`);
const valoresOk = esperado.every(e => { const p = liq.find(x => x.accion.trabajadorId === e.id); return p && (e.valor === 0 || p.motivo.includes('$' + Math.round(e.valor).toLocaleString('es-CO'))); });
ok(valoresOk, 'personal: cada valor coincide con el que calcula la app en Liquidación');
ok(liq.every(p => p.nivel === 'rojo' && p.estado === 'pendiente' && p.fuentes.length && p.fuentes.every(f => f.ruta.startsWith('registros/') && f.ids.length)), 'personal: nivel rojo, pendientes y con las pesadas exactas como fuente');
ok((await huella()) === antes, 'los agentes no cambiaron ningún dato de la app');
const ejec = (await db.collection(`usuarios/${UID}/ejecuciones`).get()).docs.map(d => d.data());
ok(ejec.length === 2 && ejec.every(e => e.estado === 'ok' && e.fin && e.resumen), 'bitácora: una ejecución cerrada por agente, con resumen');

// 3. Datos malos: el auditor los encuentra.
const mes = 'registros/2026-10'; const r10 = (await db.doc(`usuarios/${UID}/${mes}`).get()).data(); // los registros no tienen listas internas
const malos = [{ ...r10.items[0], id: 'malo-1', kg: -3 }, { ...r10.items[0], id: 'malo-2', kg: 900 }];
await db.doc(`usuarios/${UID}/${mes}`).set({ items: r10.items.concat(malos) });
const inf2 = await correrEquipo({ db, uid: UID, htmlApp, hoy });
const aud = (await db.collection(`usuarios/${UID}/propuestas`).where('agente', '==', 'auditor').get()).docs.map(d => ({ id: d.id, ...d.data() }));
ok(aud.some(p => p.clave === 'registros:kg' && p.fuentes[0].ids.includes('malo-1')), 'auditor: encuentra la pesada con kilos negativos');
ok(aud.some(p => p.clave === 'registros:atipico' && p.fuentes[0].ids.includes('malo-2')), 'auditor: encuentra la pesada de 900 kg');
const total2 = (await db.collection(`usuarios/${UID}/propuestas`).get()).size;
await correrEquipo({ db, uid: UID, htmlApp, hoy });
ok((await db.collection(`usuarios/${UID}/propuestas`).get()).size === total2, 'otra ronda no duplica propuestas');

// 4. Reglas: la persona decide; nadie más ve; nadie fabrica propuestas.
const yo = env.authenticatedContext(UID).firestore(), otro = env.authenticatedContext(OTRO).firestore(), anon = env.unauthenticatedContext().firestore();
const pid = liq[0].id, pref = doc(yo, `usuarios/${UID}/propuestas/${pid}`);
await assertSucceeds(getDocs(collection(yo, `usuarios/${UID}/propuestas`))); ok(true, 'reglas: la persona lee sus propuestas');
await assertFails(getDoc(doc(otro, `usuarios/${UID}/propuestas/${pid}`))); ok(true, 'reglas: otra cuenta no las ve');
await assertFails(getDoc(doc(anon, `usuarios/${UID}/datos/maestros`))); ok(true, 'reglas: sin sesión no se ve nada');
await assertFails(updateDoc(pref, { titulo: 'otra cosa' })); ok(true, 'reglas: no puede cambiar lo que dijo el agente');
await assertFails(updateDoc(pref, { estado: 'aprobada', decididaEn: serverTimestamp(), nivel: 'verde' })); ok(true, 'reglas: no puede bajar el nivel al decidir');
await assertFails(setDoc(doc(yo, `usuarios/${UID}/propuestas/falsa`), { estado: 'aprobada', titulo: 'x' })); ok(true, 'reglas: nadie fabrica propuestas desde la app');
await assertFails(setDoc(doc(yo, `usuarios/${UID}/ejecuciones/falsa`), { estado: 'ok' })); ok(true, 'reglas: nadie escribe la bitácora desde la app');
await assertSucceeds(updateDoc(pref, { estado: 'aprobada', decididaEn: serverTimestamp(), nota: 'Pago el viernes' })); ok(true, 'reglas: la persona aprueba con una nota');
await assertFails(updateDoc(pref, { estado: 'rechazada', decididaEn: serverTimestamp() })); ok(true, 'reglas: una decisión tomada no se cambia');
await assertSucceeds(setDoc(doc(yo, `usuarios/${UID}/datos/maestros`), codificar(docs['datos/maestros']))); ok(true, 'reglas: la app sigue guardando sus datos como en la v104');
await assertFails(setDoc(doc(otro, `usuarios/${UID}/datos/maestros`), {})); ok(true, 'reglas: otra cuenta no escribe en tus datos');

// 5. Lo decidido no se reabre; lo corregido se resuelve solo.
await db.doc(`usuarios/${UID}/${mes}`).set({ items: r10.items });
await correrEquipo({ db, uid: UID, htmlApp, hoy });
ok((await db.doc(`usuarios/${UID}/propuestas/${pid}`).get()).data().estado === 'aprobada', 'una propuesta aprobada sigue aprobada en la ronda siguiente');
const aud2 = (await db.collection(`usuarios/${UID}/propuestas`).where('agente', '==', 'auditor').get()).docs.map(d => d.data());
ok(aud2.filter(p => ['registros:kg', 'registros:atipico'].includes(p.clave)).every(p => p.estado === 'resuelta'), 'al corregir las pesadas, sus avisos quedan resueltos solos');

await env.cleanup();
console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
