// v104: fuera de Claude la app usa Firebase (Firestore + Google). Firebase simulado, datos congelados, alert/confirm bloqueados.
const fs = require('fs');
const { JSDOM } = require('jsdom');
let html = fs.readFileSync(__dirname + '/' + (process.argv[2] || 'state-origen-v104.html'), 'utf8');
html = html.replace(/<script src="https:\/\/cdnjs[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const deepFreeze = o => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
function fakeFirebase(store, user) {
  const subs = [];
  const snapDoc = p => ({ exists: p in store, data: () => p in store ? deepFreeze(JSON.parse(JSON.stringify(store[p]))) : undefined, metadata: { fromCache: false } });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/') && k.split('/').length === c.split('/').length + 1).map(k => ({ id: k.split('/').pop(), data: () => deepFreeze(JSON.parse(JSON.stringify(store[k]))) })); return { empty: !docs.length, docs }; };
  const fsdb = {
    enablePersistence: async () => {},
    doc: p => { if (p.split('/').length % 2) throw new Error('ruta de documento inválida ' + p); return { get: async () => snapDoc(p), set: async d => { store[p] = JSON.parse(JSON.stringify(d)); setTimeout(() => subs.forEach(s => s()), 0); }, delete: async () => { delete store[p]; }, onSnapshot: (fn) => { subs.push(() => fn(snapDoc(p))); fn(snapDoc(p)); return () => {}; } }; },
    collection: c => { if (!(c.split('/').length % 2)) throw new Error('ruta de colección inválida ' + c); return { get: async () => snapCol(c), onSnapshot: fn => { subs.push(() => fn(snapCol(c))); fn(snapCol(c)); return () => {}; } }; },
  };
  const st = { user };
  const auth = { onAuthStateChanged: cb => { setTimeout(() => cb(st.user), 0); return () => {}; }, signInWithPopup: async () => { st.user = { uid: 'u9', email: 'omar@example.com' }; return { user: st.user }; }, signOut: async () => { st.user = null; } };
  const fb = { apps: [], initializeApp: c => { fb.apps.push(c); return {}; }, app: () => ({}), auth: () => auth, firestore: () => fsdb };
  fb.auth.GoogleAuthProvider = class { setCustomParameters() {} };
  return fb;
}
async function abrir(store, user, local) {
  const errores = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ofmonsalve.github.io/state-origen/',
    beforeParse(w) {
      w.alert = () => {}; w.confirm = () => false; w.prompt = () => null;
      w.SO_FIREBASE = { apiKey: 'x', projectId: 'state-origen-test', authDomain: 'x' };
      w.firebase = fakeFirebase(store, user);
      if (local) w.localStorage.setItem('state-origen-v3', JSON.stringify(local));
      w.addEventListener('error', e => errores.push(e.message));
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
      w.Element.prototype.scrollIntoView = function () {};
    } });
  await new Promise(r => setTimeout(r, 500));
  return { w: dom.window, d: dom.window.document, errores };
}
const tick = (ms = 80) => new Promise(r => setTimeout(r, ms));
const ok = (c, m) => { if (!c) { console.error('✗ FALLA: ' + m); process.exitCode = 1; } else console.log('✓ ' + m); };
(async () => {
  // 1. Sesión ya iniciada: datos bajo usuarios/{uid}/
  const s1 = {};
  let { w, d, errores } = await abrir(s1, { uid: 'u1', email: 'omar@example.com' });
  ok(w.eval("dbNS && dbNS.proveedor") === 'firebase' && d.getElementById('sync-pill').title.includes('omar@example.com'), 'conectado a Firebase y muestra la cuenta: ' + d.getElementById('sync-pill').title);
  ok(!d.getElementById('fb104-login'), 'no pide iniciar sesión si ya hay sesión');
  await w.eval("guardarEstado()"); await tick();
  const keys = Object.keys(s1);
  ok(keys.length > 0 && keys.every(k => k.startsWith('usuarios/u1/')), 'guarda solo bajo usuarios/u1/: ' + keys.slice(0, 4).join(', '));
  ok(errores.length === 0, 'sin errores de script ' + errores.join(' | '));
  // 2. Recarga: lee lo guardado
  const r2 = await abrir(s1, { uid: 'u1', email: 'omar@example.com' });
  ok(r2.w.eval("dbNS && dbNS.proveedor") === 'firebase' && r2.w.eval("fincas.length") === w.eval("fincas.length"), 'segunda apertura lee lo guardado en la nube');
  // 3. Sin sesión: aparece la pantalla de inicio; "Continuar con Google" entra
  const s3 = {};
  ({ w, d, errores } = await abrir(s3, null));
  ok(!!d.getElementById('fb104-login'), 'pide iniciar sesión cuando no hay sesión');
  d.getElementById('fb104-go').click(); await tick(400);
  ok(!d.getElementById('fb104-login') && w.eval("dbNS && dbNS.proveedor") === 'firebase', 'inicia sesión con Google y conecta');
  // 4. Sin sesión, "Usar sin conexión": sigue en este navegador
  ({ w, d, errores } = await abrir({}, null));
  d.getElementById('fb104-local').click(); await tick(400);
  ok(w.eval("dbNS") === null, 'modo sin conexión: sin nube, guarda en el navegador');
  // 5. Primera conexión con datos que ya estaban en el navegador: se suben a la nube
  const local = JSON.parse(JSON.stringify(r2.w.eval("JSON.parse(JSON.stringify({fincas, registros}))")));
  const s5 = {}; const prev = {};
  // arma un estado local real guardándolo con el modo navegador
  ({ w, d } = await abrir({}, null)); d.getElementById('fb104-local').click(); await tick(300);
  await w.eval("fincas.push({id:'fx',nombre:'Finca Prueba'}); guardarEstado()"); await tick(150);
  const raw = w.localStorage.getItem('state-origen-v3');
  ok(!!raw, 'el modo navegador dejó datos locales');
  const r5 = await abrir(s5, { uid: 'u5', email: 'omar@example.com' }, JSON.parse(raw)); await tick(300);
  ok(JSON.stringify(s5).includes('Finca Prueba') && Object.keys(s5).every(k => k.startsWith('usuarios/u5/')), 'migra los datos del navegador a usuarios/u5/');
  ok(r5.errores.length === 0, 'sin errores de script en la migración ' + r5.errores.join(' | '));
  process.exit();
})();
