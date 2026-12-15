// Bitácora de ejecuciones y propuestas de los agentes, en usuarios/{uid}/ejecuciones y usuarios/{uid}/propuestas.
// Reglas de la casa:
//   · Sin inventar: toda propuesta trae sus fuentes (documento y registros) y, si falta un dato, lo dice.
//   · Niveles: verde = informativa; ámbar = la persona revisa y decide; rojo = mueve dinero o no se puede deshacer.
//   · Ningún agente cambia datos de la app. Aprobar una propuesta es una decisión de la persona; el cambio lo hace ella en la app.
//   · Una propuesta decidida no se reabre. Si el hallazgo desaparece (por ejemplo, ya se pagó), la pendiente pasa a «resuelta».
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';

const NIVELES = new Set(['verde', 'ambar', 'rojo']);
export const idPropuesta = (agente, clave) => createHash('sha256').update(agente + '|' + clave).digest('hex').slice(0, 24);

export async function iniciarEjecucion(db, uid, agente, version) {
  const ref = db.collection(`usuarios/${uid}/ejecuciones`).doc();
  await ref.set({ agente, estado: 'corriendo', inicio: FieldValue.serverTimestamp(), versionApp: version });
  return ref;
}

export async function cerrarEjecucion(ref, { estado, resumen, faltantes = [], hallazgos = 0 }) {
  await ref.update({ estado, resumen: String(resumen || '').slice(0, 500), faltantes, hallazgos, fin: FieldValue.serverTimestamp() });
}

// Escribe las propuestas de un agente y marca como resueltas las pendientes que ya no aparecen.
export async function publicarPropuestas(db, uid, agente, ejecucionId, propuestas) {
  const col = db.collection(`usuarios/${uid}/propuestas`);
  const vistas = new Set(); const cuenta = { nuevas: 0, actualizadas: 0, resueltas: 0, yaDecididas: 0 };
  for (const p of propuestas) {
    if (!NIVELES.has(p.nivel)) throw new Error('nivel inválido: ' + p.nivel);
    if (!Array.isArray(p.fuentes) || !p.fuentes.length) throw new Error('propuesta sin fuentes: ' + p.titulo);
    const id = idPropuesta(agente, p.clave); vistas.add(id);
    const ref = col.doc(id);
    await db.runTransaction(async t => {
      const s = await t.get(ref);
      const cuerpo = { agente, nivel: p.nivel, titulo: p.titulo, motivo: p.motivo, fuentes: p.fuentes, accion: p.accion || null, ejecucion: ejecucionId, actualizada: FieldValue.serverTimestamp() };
      if (!s.exists) { t.set(ref, { ...cuerpo, clave: p.clave, estado: 'pendiente', creada: FieldValue.serverTimestamp() }); cuenta.nuevas++; }
      else if (s.data().estado === 'pendiente') { t.update(ref, cuerpo); cuenta.actualizadas++; }
      else cuenta.yaDecididas++;
    });
  }
  const pendientes = await col.where('agente', '==', agente).where('estado', '==', 'pendiente').get();
  for (const d of pendientes.docs) if (!vistas.has(d.id)) { await d.ref.update({ estado: 'resuelta', resueltaEn: FieldValue.serverTimestamp(), ejecucion: ejecucionId }); cuenta.resueltas++; }
  return cuenta;
}
