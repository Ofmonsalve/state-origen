/* ================= v104 · BASE DE DATOS PROPIA EN FIREBASE =================
   Fuera de Claude la app se conecta a Firestore (si firebase-config.js trae la configuración del proyecto)
   y pide iniciar sesión con Google. Cada usuario guarda sus datos en usuarios/{uid}/..., con la misma
   estructura de documentos y colecciones que usa la nube de Claude, así que el resto de la app no cambia.
   Sin configuración, la app sigue guardando en este navegador como antes. */
const FB104_SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
let FB104 = null;   // { app, auth, fs, user }

function fb104Script(src) {
  return new Promise((ok, mal) => {
    const s = document.createElement('script'); s.src = src; s.async = false;
    s.onload = () => ok(); s.onerror = () => mal(new Error('No se pudo cargar ' + src.split('/').pop()));
    document.head.appendChild(s);
  });
}
async function fb104Config() {
  if (!window.SO_FIREBASE) { try { await fb104Script('firebase-config.js'); } catch (e) { return null; } }
  const c = window.SO_FIREBASE;
  return c && c.apiKey && c.projectId ? c : null;
}
// Pantalla de inicio de sesión: el navegador solo abre la ventana de Google tras un clic de la persona
function fb104Login(auth) {
  return new Promise(resolve => {
    const ov = document.createElement('div');
    ov.id = 'fb104-login';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'fb104-t');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:var(--bg,#0E1411)';
    ov.innerHTML = '<div style="width:min(400px,100%);display:flex;flex-direction:column;gap:14px;padding:26px;border-radius:18px;background:var(--surface,#161E1A);border:1px solid var(--line,#2A3530);color:var(--text,#E8EEEA)">' +
      '<h2 id="fb104-t" style="margin:0;font-size:24px;line-height:1.15">State Origen</h2>' +
      '<p style="margin:0;opacity:.8;font-size:15px">Inicia sesión para abrir los datos de tu finca. Quedan guardados en tu propia base de datos y se sincronizan entre tus equipos.</p>' +
      '<button type="button" id="fb104-go" style="min-height:48px;border:0;border-radius:12px;font-size:16px;font-weight:600;cursor:pointer;background:var(--accent,#3FD1A0);color:var(--accent-ink,#04130D)">Continuar con Google</button>' +
      '<button type="button" id="fb104-local" style="min-height:44px;border:1px solid var(--line,#2A3530);border-radius:12px;font-size:14px;cursor:pointer;background:transparent;color:inherit">Usar sin conexión en este equipo</button>' +
      '<p id="fb104-err" role="alert" style="margin:0;color:#F06A55;font-size:13.5px"></p></div>';
    document.body.appendChild(ov);
    const fin = v => { ov.remove(); resolve(v); };
    ov.querySelector('#fb104-local').onclick = () => fin(null);
    ov.querySelector('#fb104-go').onclick = async () => {
      const err = ov.querySelector('#fb104-err'); err.textContent = '';
      try {
        const prov = new firebase.auth.GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' });
        const r = await auth.signInWithPopup(prov); fin(r.user);
      } catch (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) { try { await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()); return; } catch (e2) { e = e2; } }
        err.textContent = e && e.code === 'auth/unauthorized-domain' ? 'Este dominio no está autorizado en Firebase (Authentication › Configuración › Dominios autorizados).' : 'No se pudo iniciar sesión: ' + ((e && e.message) || e);
      }
    };
  });
}
// Adaptador con la misma forma que la base de datos de Claude: doc(ruta) y collection(ruta) bajo usuarios/{uid}/
function fb104Adaptador(fs, uid) {
  const base = 'usuarios/' + uid + '/';
  return Object.freeze({
    doc: p => fs.doc(base + p),
    collection: p => fs.collection(base + p),
    proveedor: 'firebase',
  });
}
async function conectarFirebase() {
  if (window.claude && window.claude.use) return null;
  const cfg = await fb104Config();
  if (!cfg) { dlog('· Sin firebase-config.js: se guardará en este navegador'); return null; }
  try {
    dlog('→ Conectando con Firebase (' + cfg.projectId + ')...');
    if (!(window.firebase && firebase.auth && firebase.firestore)) {
      await fb104Script(FB104_SDK + 'firebase-app-compat.js');
      await fb104Script(FB104_SDK + 'firebase-auth-compat.js');
      await fb104Script(FB104_SDK + 'firebase-firestore-compat.js');
    }
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
    const auth = firebase.auth(), fs = firebase.firestore();
    try { await fs.enablePersistence({ synchronizeTabs: true }); } catch (e) { /* otro navegador u otra pestaña sin soporte: sigue en línea */ }
    let user = await new Promise(r => { const u = auth.onAuthStateChanged(x => { u(); r(x); }); });
    if (!user) user = await fb104Login(auth);
    if (!user) { dlog('· Sesión no iniciada: se guardará en este navegador'); return null; }
    FB104 = { app, auth, fs, user };
    auth.onAuthStateChanged(x => { if (!x && FB104) location.reload(); });
    dlog('✓ Sesión iniciada como ' + (user.email || user.uid), 'ok');
    return fb104Adaptador(fs, user.uid);
  } catch (e) {
    dlog('✗ Error conectando con Firebase: ' + ((e && e.message) || e), 'err');
    return null;
  }
}
async function cerrarSesionFirebase() { if (FB104) { try { await FB104.auth.signOut(); } catch (e) {} } }
// Pasa a la nube los datos que ya estaban guardados en este navegador, la primera vez que se conecta Firebase
async function fb104MigrarLocal() {
  let raw = null; try { raw = localStorage.getItem('state-origen-v3'); } catch (e) {}
  if (!raw) return false;
  try { aplicarEstado(JSON.parse(raw)); await guardarEstado(); dlog('✓ Datos de este navegador subidos a Firebase (' + registros.length + ' registros)', 'ok'); toast('Tus datos de este equipo quedaron guardados en la nube'); return true; }
  catch (e) { dlog('✗ No se pudieron subir los datos locales: ' + ((e && e.message) || e), 'err'); return false; }
}
