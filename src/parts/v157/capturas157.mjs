// Herramienta de revisión (no corre sola): capturas del mapa 3D v157 en celular y computador, con datos de prueba en datos.json.
// Capturas del mapa 3D (v157). Uso: node cap.mjs <carpeta> [niveles] [devs]
import { chromium } from 'playwright-core'; import sparticuz from '@sparticuz/chromium'; import fs from 'fs'; import { execFileSync } from 'child_process';
const [, , OUT, NIV = 'colombia,region,entorno,finca', DEVS = 'cel,pc'] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const URL0 = 'http://127.0.0.1:8080/_v157.html', datos = fs.readFileSync('/home/claude/pw/datos.json', 'utf8');
const INIT = `(() => { const store = {}; const cl = o => JSON.parse(JSON.stringify(o));
  const snapDoc = p => ({ exists: p in store, data: () => p in store ? cl(store[p]) : undefined });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), data: () => cl(store[k]) })); return { empty: !docs.length, docs, forEach: fn => docs.forEach(fn) }; };
  const nube = { doc: p => ({ get: async () => snapDoc(p), set: async d => { store[p] = cl(d); }, onSnapshot: fn => { fn(snapDoc(p)); return () => {}; } }), collection: c => ({ get: async () => snapCol(c), onSnapshot: fn => { fn(snapCol(c)); return () => {}; } }) };
  window.claude = { use: async n => n === 'db' ? nube : null }; window.alert = () => {}; window.confirm = () => false; window.prompt = () => null; })();`;
const br = await chromium.launch({ executablePath: await sparticuz.executablePath(), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const rep = {};
async function pagina(nombre, vp, movil) {
  const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: movil ? 2 : 1, isMobile: movil, hasTouch: movil, colorScheme: 'dark', locale: 'es-CO', timezoneId: 'America/Bogota' });
  await ctx.route(/terrarium\/(\d+)\/(\d+)\/(\d+)\.png/, async r => { const m = /terrarium\/(\d+)\/(\d+)\/(\d+)\.png/.exec(r.request().url()); const f = `/home/claude/pw/tiles/${m[1]}_${m[2]}_${m[3]}.png`;
    if (!fs.existsSync(f)) { try { execFileSync('curl', ['-s', '-f', '--max-time', '30', '-o', f, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${m[1]}/${m[2]}/${m[3]}.png`]); } catch (e) { return r.fulfill({ status: 404, body: '' }); } }
    r.fulfill({ status: 200, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }); });
  await ctx.route(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|open-meteo|unpkg|esm\.sh/, r => r.abort());
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|firebase|googleapis\.com/, r => r.fulfill({ status: 200, body: '' }));
  await ctx.addInitScript(INIT); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 300))); p.on('console', m => { if (/✗|error/i.test(m.text())) errs.push('console: ' + m.text().slice(0, 240)); });
  await p.goto(URL0 + '#hoy', { waitUntil: 'load' }); await p.waitForFunction(() => typeof datosCargados !== 'undefined' && datosCargados, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(d => { aplicarEstado(JSON.parse(d)); try { closeModal(); } catch (e) {} }, datos); await p.waitForTimeout(1500);
  await p.evaluate(() => { try { closeModal(); } catch (e) {} });
  let n = 0;
  for (const k of NIV.split(',')) {
    n++; const t0 = Date.now();
    await p.evaluate(k => { if (!MP156.abierto) mp156Abrir(k); else mp156Ir(k); }, k);
    await p.waitForTimeout(1500);
    await p.waitForFunction(k => MP156.nivel === k && !MP156.ocupado && !document.querySelector('#m156-veil.on'), k, { timeout: 240000 }).catch(e => errs.push('espera ' + k));
    await p.waitForTimeout(+process.env.ESPERA || 5000);
    if (process.env.CERCA && k === 'entorno') { await p.evaluate(z => MP156.gl.zoom(z), +process.env.CERCA).catch(() => {}); await p.waitForTimeout(2500); }
    const info = await p.evaluate(() => ({ nivel: MP156.nivel, src: (document.getElementById('m156-src') || {}).textContent }));
    console.log(nombre, k, ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(info));
    await p.screenshot({ path: `${OUT}/${nombre}-${n}-${k}.jpg`, type: 'jpeg', quality: 82, timeout: 240000 });
  }
  rep[nombre] = errs; await ctx.close();
}
for (const d of DEVS.split(',')) { const dev = d === 'pc' ? ['pc', { width: 1366, height: 860 }, false] : ['cel', { width: 412, height: 892 }, true]; await pagina(...dev); }
await br.close(); console.log('errores', JSON.stringify(rep).slice(0, 1500));
