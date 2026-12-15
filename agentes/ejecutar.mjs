// Jefe de estado mayor: corre el equipo de agentes sobre cada cuenta de la base y deja la bitácora.
// Variables: GOOGLE_APPLICATION_CREDENTIALS (cuenta de servicio) o FIRESTORE_EMULATOR_HOST para pruebas;
//            SO_APP_HTML (ruta del index.html de la app); SO_UIDS (opcional: cuentas separadas por comas).
import fs from 'node:fs';
import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { abrirApp } from './lector.mjs';
import { iniciarEjecucion, cerrarEjecucion, publicarPropuestas } from './propuestas.mjs';
import * as personal from './equipo/personal.mjs';
import * as auditor from './equipo/auditor.mjs';

export const EQUIPO = [auditor, personal];

export async function correrEquipo({ db, uid, htmlApp, hoy = new Date(), equipo = EQUIPO }) {
  const app = await abrirApp(htmlApp, db, uid);
  const informe = [];
  try {
    for (const a of equipo) {
      const ref = await iniciarEjecucion(db, uid, a.agente.clave, app.version);
      try {
        const r = a.revisar(app, hoy);
        const cuenta = await publicarPropuestas(db, uid, a.agente.clave, ref.id, r.propuestas);
        await cerrarEjecucion(ref, { estado: 'ok', resumen: r.resumen, faltantes: r.faltantes, hallazgos: r.propuestas.length });
        informe.push({ agente: a.agente.clave, ...cuenta, faltantes: r.faltantes.length });
      } catch (e) {
        await cerrarEjecucion(ref, { estado: 'error', resumen: 'No terminó: ' + (e && e.message || e) });
        informe.push({ agente: a.agente.clave, error: String(e && e.message || e) });
      }
    }
  } finally { app.cerrar(); }
  return informe;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!getApps().length) initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId: process.env.GCLOUD_PROJECT || 'state-origen-pruebas' } : { credential: applicationDefault() });
  const db = getFirestore();
  const htmlApp = fs.readFileSync(process.env.SO_APP_HTML || 'index.html', 'utf8');
  const uids = process.env.SO_UIDS ? process.env.SO_UIDS.split(',').map(s => s.trim()).filter(Boolean) : (await db.collection('usuarios').listDocuments()).map(d => d.id);
  let fallas = 0;
  for (const uid of uids) {
    const informe = await correrEquipo({ db, uid, htmlApp });
    informe.forEach(i => { if (i.error) fallas++; console.log(uid.slice(0, 6) + '…', JSON.stringify(i)); });
  }
  process.exit(fallas ? 1 : 0);
}
