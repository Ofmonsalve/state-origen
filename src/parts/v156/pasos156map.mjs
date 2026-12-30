// Capturas del Mapa 3D v156 en sus cuatro escalas. Uso: node pasos156map.mjs <url> <datos.json> <carpeta> [niveles] [devs]
import { chromium } from 'playwright-core'; import sparticuz from '@sparticuz/chromium'; import fs from 'fs';
const [, , URL0, DATOS, OUT, NIV = 'colombia,region,entorno,finca', DEVS = 'pc,cel'] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const datos = fs.readFileSync(DATOS, 'utf8');
const INIT = `(() => { const store = {}; const cl = o => JSON.parse(JSON.stringify(o));
  const snapDoc = p => ({ exists: p in store, data: () => p in store ? cl(store[p]) : undefined });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), data: () => cl(store[k]) })); return { empty: !docs.length, docs, forEach: fn => docs.forEach(fn) }; };
  const nube = { doc: p => ({ get: async () => snapDoc(p), set: async d => { store[p] = cl(d); }, onSnapshot: fn => { fn(snapDoc(p)); return () => {}; } }), collection: c => ({ get: async () => snapCol(c), onSnapshot: fn => { fn(snapCol(c)); return () => {}; } }) };
  window.claude = { use: async n => n === 'db' ? nube : null }; window.alert = () => {}; window.confirm = () => false; window.prompt = () => null; })();`;
const exe = await sparticuz.executablePath(); const px = process.env.HTTPS_PROXY;
const args = sparticuz.args.filter(a => !/--use-gl|--use-angle|--disable-gpu|single-process/.test(a)).concat(['--proxy-server=' + px, '--proxy-bypass-list=127.0.0.1;localhost', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']);
const br = await chromium.launch({ executablePath: exe, args, headless: true });
const rep = {}; const BLOQ = process.env.BLOQUEAR === '1';
async function pagina(nombre, vp, movil) {
  const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: movil ? 2 : 1, isMobile: movil, hasTouch: movil, colorScheme: 'dark', locale: 'es-CO', timezoneId: 'America/Bogota' });
  await ctx.route(/three(\.min)?\.js$|OrbitControls\.js|CSS2DRenderer\.js/, r => { const u = r.request().url(); if (/neblina3d/.test(u)) return r.continue(); const f = /OrbitControls/.test(u) ? 'OrbitControls.js' : /CSS2D/.test(u) ? 'CSS2DRenderer.js' : 'three.min.js'; r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync('/tmp/sv/cdn/' + f) }); });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync('/tmp/sv/mock/fonts.css', 'utf8').replace(/url\(fonts\//g, 'url(http://localhost:8765/mock/fonts/') }));
  let tes = 0; await ctx.route(/elevation-tiles-prod/, r => { tes++; if (BLOQ) return r.abort(); return r.continue(); });
  await ctx.addInitScript(INIT); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 300))); p.on('console', m => { if (/error|✗|·/i.test(m.text())) errs.push('console: ' + m.text().slice(0, 240)); });
  await p.goto(URL0 + '#hoy', { waitUntil: 'load' }); await p.waitForFunction(() => typeof datosCargados !== 'undefined' && datosCargados, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(d => { aplicarEstado(JSON.parse(d)); window.__DEMO__ = false; try { closeModal(); } catch (e) {} }, datos); await p.waitForTimeout(600);
  if (process.env.PUERTA) { await p.evaluate(() => ir('vivo')); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/${nombre}-0-puerta.png` }); }
  const gl = await p.evaluate(() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }); console.log(nombre, 'webgl', gl);
  let n = 0;
  for (const k of NIV.split(',')) {
    n++; const t0 = Date.now();
    await p.evaluate(k => { if (!MP156.abierto) mp156Abrir(k); else mp156Ir(k); }, k);
    await p.waitForTimeout(1500);
    await p.waitForFunction(k => MP156.nivel === k && !MP156.ocupado && !document.querySelector('#m156-veil.on'), k, { timeout: 180000 }).catch(e => errs.push('espera ' + k + ': ' + e.message.slice(0, 80)));
    await p.waitForTimeout(+process.env.ESPERA || 6000);
    const info = await p.evaluate(() => ({ mg: MP156.magda, t: MP156.tiempos, nivel: MP156.nivel, src: (document.getElementById('m156-src') || {}).textContent, veil: (document.querySelector('#m156-veil.on .m156-ld b') || {}).textContent }));
    console.log(nombre, k, ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(info), 'teselas', tes);
    await p.screenshot({ path: `${OUT}/${nombre}-${n}-${k}.png`, timeout: 120000 });
  }
  rep[nombre] = errs; await ctx.close();
}
for (const d of DEVS.split(',')) { const dev = d === 'pc' ? ['pc', { width: 1366, height: 860 }, false] : d === 'fhd' ? ['fhd', { width: 1920, height: 1080 }, false] : ['cel', { width: 412, height: 892 }, true]; await pagina(dev[0], dev[1], dev[2]); }
await br.close(); fs.writeFileSync(`${OUT}/errores.json`, JSON.stringify(rep, null, 1)); console.log('listo', JSON.stringify(rep).slice(0, 2000));
