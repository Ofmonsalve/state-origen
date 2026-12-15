// Abre la propia app State Origen en el servidor, en solo lectura, sobre los datos de una cuenta en Firestore.
// Así los agentes usan exactamente los mismos cálculos que la persona ve en pantalla (tarifas, pagos, lotes…),
// sin copiar reglas de negocio que se puedan desfasar. Nunca escriben datos de la app.
import { JSDOM, VirtualConsole } from 'jsdom';
import { decodificar } from './codec.mjs';

function almacenSoloLectura(db, uid, intentos) {
  const base = `usuarios/${uid}/`;
  const snapDoc = s => ({ id: s.id, exists: s.exists, data: () => (s.exists ? decodificar(s.data()) : undefined), metadata: { fromCache: false } });
  return {
    doc: ruta => ({
      get: async () => snapDoc(await db.doc(base + ruta).get()),
      set: async () => { intentos.push(ruta); },            // la app a veces normaliza al abrir: no se guarda nada
      delete: async () => { intentos.push(ruta); },
      onSnapshot: () => () => {},
    }),
    collection: nombre => ({
      get: async () => { const q = await db.collection(base + nombre).get(); return { docs: q.docs.map(snapDoc), empty: q.empty, size: q.size }; },
      onSnapshot: () => () => {},
    }),
  };
}

export async function abrirApp(htmlApp, db, uid, { esperaMs = 30000 } = {}) {
  const errores = [], intentos = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
  const html = htmlApp.replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
  const almacen = almacenSoloLectura(db, uid, intentos);
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://agentes.state-origen.local/', virtualConsole: vc,
    beforeParse(w) {
      w.claude = { use: async capacidad => (capacidad === 'db' ? almacen : null) };   // la app cree estar en su nube: lee igual que siempre
      w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.prompt = () => null;
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => null;
    },
  });
  const w = dom.window, ev = codigo => w.eval(codigo);
  const limite = Date.now() + esperaMs;
  while (!ev('typeof datosCargados !== "undefined" && datosCargados')) {
    if (Date.now() > limite) { w.close(); throw new Error('La app no terminó de abrir: ' + errores.slice(0, 3).join(' | ')); }
    await new Promise(r => setTimeout(r, 100));
  }
  const version = (html.match(/v1\d\d(?=[^0-9])/g) || []).sort().pop() || 'desconocida';
  return { w, ev, errores, intentos, version, cerrar: () => w.close() };
}
