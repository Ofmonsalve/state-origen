// Capturas de la estación automática de clima, como en el celular (modo oscuro del sistema) y en el computador.
// La base se simula con window.claude con una base armada con datos reales (clima_tienda.mjs). Herramienta de revisión.
// Uso: node capturas_clima.mjs <url-app> <url-tienda.json> <carpeta-salida>
import { chromium } from 'playwright';
import fs from 'fs';
const [, , URL0, TIENDA, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const INIT = `(() => { let store = null; const subs = []; const cl = o => JSON.parse(JSON.stringify(o));
  const carga = async () => { if (!store) store = await (await fetch(${JSON.stringify(TIENDA)})).json(); return store; };
  const snapDoc = p => ({ id: p.split('/').pop(), exists: p in store, data: () => p in store ? cl(store[p]) : undefined });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/') && k.split('/').length === c.split('/').length + 1).map(k => ({ id: k.slice(c.length + 1), data: () => cl(store[k]) })); return { empty: !docs.length, docs, size: docs.length, forEach: fn => docs.forEach(fn) }; };
  const nube = { doc: p => ({ get: async () => (await carga(), snapDoc(p)), set: async d => { await carga(); store[p] = cl(d); }, onSnapshot: fn => { carga().then(() => fn(snapDoc(p))); return () => {}; } }),
    collection: c => ({ get: async () => (await carga(), snapCol(c)), onSnapshot: fn => { carga().then(() => fn(snapCol(c))); return () => {}; } }) };
  window.claude = { use: async n => { if (n !== 'db') return null; await carga(); return nube; } };
  window.alert = () => {}; window.confirm = () => false; window.prompt = () => null; })();`;
const TABS = ['ahora', 'diario', 'meses', 'estad', 'cultivo', 'datos'];
const TAM = [['celular', { width: 390, height: 844 }, true, 2], ['computador', { width: 1440, height: 900 }, false, 1]];
const br = await chromium.launch();
for (const [tn, vp, movil, dpr] of TAM) {
  const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: dpr, isMobile: movil, hasTouch: movil, colorScheme: 'dark', locale: 'es-CO', timezoneId: 'America/Bogota', reducedMotion: 'reduce',
    userAgent: movil ? 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' : undefined });
  await ctx.addInitScript(INIT); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0, { waitUntil: 'networkidle', timeout: 120000 });
  await p.waitForFunction(() => typeof datosCargados !== 'undefined' && datosCargados && typeof CA !== 'undefined' && Object.keys(CA.diario).length, null, { timeout: 120000 });
  await p.evaluate(() => { scSt.fincaId = 'f1'; scSt.tab = 'clima'; ir('suelo'); }); await p.waitForTimeout(1500);
  for (const t of (movil ? TABS : ['ahora', 'meses', 'estad'])) {
    await p.evaluate(k => caTab(k), t); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll('body *').forEach(e => { if (!e.closest('.ca') && /fixed|sticky/.test(getComputedStyle(e).position)) e.style.visibility = 'hidden'; }));
    const el = await p.$('#sc-cuerpo .ca'); const nombre = `${OUT}/${tn}-${TABS.indexOf(t) + 1}-${t}.jpg`;
    await p.evaluate(() => window.scrollTo(0, 0));
    await el.screenshot({ path: nombre, type: 'jpeg', quality: 72 });
    console.log('captura', nombre, fs.statSync(nombre).size);
  }
  await p.evaluate(() => document.querySelectorAll('body *').forEach(e => { if (e.style.visibility === 'hidden') e.style.visibility = ''; }));
  if (movil) { await p.evaluate(() => { const s = document.querySelector('#sc-cuerpo .ca-sep'); s && s.scrollIntoView(); }); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${tn}-7-agua-y-floracion.jpg`, type: 'jpeg', quality: 72 }); }
  console.log(tn, 'errores de página:', JSON.stringify(errs.slice(0, 5)));
  await ctx.close();
}
await br.close();
