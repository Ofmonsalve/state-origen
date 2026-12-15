// Revisa dos cuentas con la línea de comandos de los agentes. Uso: firebase emulators:exec --only firestore "node prueba_cli.mjs <docs.json> <v107.html>"
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { initializeApp } from 'firebase-admin/app'; import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ projectId: process.env.GCLOUD_PROJECT }); const db = getFirestore();
const docs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const u of ['cuenta-a', 'cuenta-b']) for (const [r, d] of Object.entries(docs)) await db.doc(`usuarios/${u}/${r}`).set(d);
const out = execFileSync('node', ['../agentes/ejecutar.mjs'], { env: { ...process.env, SO_APP_HTML: process.argv[3] } }).toString();
console.log(out.trim());
const n = async u => (await db.collection(`usuarios/${u}/propuestas`).get()).size;
console.log((await n('cuenta-a')) > 0 && (await n('cuenta-b')) > 0 ? 'PASA  la línea de comandos revisa todas las cuentas' : 'FALLA línea de comandos');
process.exit(0);
