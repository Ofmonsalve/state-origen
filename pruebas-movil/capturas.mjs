// Capturas de la app en celular (360 y 412 px) y en computador (1440 px), con datos de ejemplo.
// Herramienta de revisión (no corre sola). Uso: node capturas.mjs <url-base> <etiqueta> <carpeta-salida>
// La base de datos se simula con window.claude (la app la usa en lugar de Firebase), así no pide iniciar sesión.
import { chromium } from 'playwright';
import fs from 'fs';
const [, , URL0, ETQ, OUT] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const hoy = new Date(); const f = d => d.toISOString().slice(0, 10);
const dia = n => f(new Date(hoy.getTime() + n * 864e5));
const mes = f(hoy).slice(0, 7);
const pts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const store = {
  'datos/maestros': {
    fincas: [{ id: 'f1', nombre: 'El Tesoro', municipio: 'Ciudad Bolívar', departamento: 'Antioquia', hectareas: '1' }],
    variedades: [{ id: 'v1', nombre: 'Castillo' }, { id: 'v2', nombre: 'Cenicafé 1' }],
    lotes: [
      { id: 'l1', fincaId: 'f1', nombre: 'La Loma', hectareas: '0.4', variedadId: 'v1', plantas: 2400, pts: pts(10, 10, 40, 30) },
      { id: 'l2', fincaId: 'f1', nombre: 'El Guadual', hectareas: '0.35', variedadId: 'v2', plantas: 2100, pts: pts(55, 10, 35, 30) },
      { id: 'l3', fincaId: 'f1', nombre: 'La Cañada', hectareas: '0.25', variedadId: 'v1', plantas: 1500, pts: pts(10, 45, 80, 25) }],
    bloques: [],
    trabajadores: [
      { id: 't1', nombre: 'Ana Ríos', codigo: 'R01', tarifaPorKg: 700 }, { id: 't2', nombre: 'Jorge Mesa', codigo: 'R02', tarifaPorKg: 700 },
      { id: 't3', nombre: 'Luz Marina Cardona', codigo: 'R03', tarifaPorKg: 700 }, { id: 't4', nombre: 'Wilmar Ospina', codigo: 'R04', tarifaPorKg: 700 }],
    empleados: [], activos: [] },
  'datos/finanzas': { insumos: [], ventas: [{ id: 'vt1', fecha: dia(-3), kg: 125, precio: 2185000, tipo: 'Pergamino seco', comprador: 'Cooperativa' }], beneficios: [], labores: [],
    adelantos: [{ id: 'a1', trabajadorId: 't1', valor: 50000, fecha: dia(-2), aplicado: false }], pagos: [] },
  'datos/planeacion': { config: { valorJornal: 65000, alimentacion: 17000 }, plantillas: [] },
};
const regs = []; let n = 0;
for (let d = -6; d <= 0; d++) ['t1', 't2', 't3', 't4'].forEach((t, i) => { if ((d + i) % 3 === 0 && d < -4) return;
  regs.push({ id: 'g' + (++n), fincaId: 'f1', loteId: ['l1', 'l2', 'l3'][(i + d + 9) % 3], lote: '', finca: 'El Tesoro', fecha: dia(d), anio: +dia(d).slice(0, 4), tipo: 'Principal', pasada: 2, trabajadorId: t, recolector: store['datos/maestros'].trabajadores.find(x => x.id === t).nombre, horas: 8, kg: 60 + ((n * 37) % 55) }); });
regs.forEach(r => { const k = 'registros/' + r.fecha.slice(0, 7); (store[k] = store[k] || { items: [] }).items.push(r); });
store['ordenes/' + mes] = { items: [{ id: 'o1', numero: 'OT-0001', estado: 'Programada', prioridad: 'Alta', fechaProgramada: dia(0), loteId: 'l1', area: 0.4, tipo: 'Control de malezas (guadaña)', responsable: 'Jorge', trabajadores: 1, insumos: [], presupuesto: { jornales: 1.5, manoObra: 97500, insumos: 0, total: 97500 } }] };

const INIT = `(() => { const store = ${JSON.stringify(store)}; const subs = [];
  const cl = o => JSON.parse(JSON.stringify(o));
  const snapDoc = p => ({ exists: p in store, data: () => p in store ? cl(store[p]) : undefined });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k.slice(c.length + 1), data: () => cl(store[k]) })); return { empty: !docs.length, docs, forEach: fn => docs.forEach(fn) }; };
  const nube = { doc: p => ({ get: async () => snapDoc(p), set: async d => { store[p] = cl(d); setTimeout(() => subs.forEach(s => s()), 0); }, onSnapshot: fn => { subs.push(() => fn(snapDoc(p))); fn(snapDoc(p)); return () => {}; } }),
    collection: c => ({ get: async () => snapCol(c), onSnapshot: fn => { subs.push(() => fn(snapCol(c))); fn(snapCol(c)); return () => {}; } }) };
  window.claude = { use: async n => n === 'db' ? nube : null };
  window.alert = () => {}; window.confirm = () => false; window.prompt = () => null;
  try { localStorage.setItem('so-tema', 'dark'); } catch (e) {}
})();`;

const PANT = [
  ['hoy', null], ['panel', null], ['panel-liq', async p => { await p.evaluate(() => { const b = [...document.querySelectorAll('#view-panel button, #view-panel [role=tab]')].find(x => /Liquidación semanal/.test(x.textContent)); b && b.click(); }); }],
  ['personal', null], ['planeacion', null], ['mapa', null], ['finanzas', null], ['comercial', null], ['gestion', null],
  ['mas', async p => { await p.evaluate(() => { try { abrirMas(); } catch (e) {} }); }],
  ['registrar', async p => { await p.evaluate(() => { try { abrirRegistrar(); } catch (e) {} }); }],
  ['form', async p => { await p.evaluate(() => { const b = [...document.querySelectorAll('#view-panel button')].find(x => /Registrar día de cosecha/.test(x.textContent)); b && b.click(); }); }],
];
const TAM = [['m360', { width: 360, height: 780 }, true], ['m412', { width: 412, height: 892 }, true], ['pc', { width: 1440, height: 900 }, false]];
const rep = {};
const br = await chromium.launch();
for (const [tn, vp, movil] of TAM) {
  const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: movil ? 2 : 1, isMobile: movil, hasTouch: movil, colorScheme: 'dark', reducedMotion: 'reduce', locale: 'es-CO', timezoneId: 'America/Bogota',
    userAgent: movil ? 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' : undefined });
  await ctx.addInitScript(INIT);
  for (const [pn, accion] of PANT) {
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
    const vista = { mas: 'hoy', registrar: 'hoy', form: 'panel' }[pn] || pn.split('-')[0];
    await p.goto(URL0 + '#' + vista, { waitUntil: 'load' }); await p.waitForTimeout(1800);
    await p.evaluate(v => { try { ir(v); } catch (e) {} }, vista); await p.waitForTimeout(500);
    if (accion) { await accion(p); await p.waitForTimeout(700); }
    const m = await p.evaluate(() => {
      const W = innerWidth, de = document.documentElement;
      const anchos = []; document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && getComputedStyle(e).position !== 'fixed') { let q = e.parentElement, cortado = false; while (q && q !== document.body) { const o = getComputedStyle(q).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { cortado = true; break; } q = q.parentElement; } if (!cortado) anchos.push((e.id ? '#' + e.id : '') + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ').slice(0, 2).join('.') + '<' + e.tagName.toLowerCase() + '> ' + Math.round(r.right)); } });
      const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight * 3; };
      const sel = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (e.parentElement && typeof e.parentElement.className === 'string' && e.parentElement.className ? ' ⊂' + e.parentElement.className.trim().split(/\s+/)[0] : '');
      const peq = [...document.querySelectorAll('button, a, select, input, [onclick], [role=tab]')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.height < 40 || r.width < 36; }).map(e => sel(e) + ' «' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18) + '» ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
      const txt = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode())) { const e = t.parentElement; if (!t.textContent.trim() || !e || !vis(e)) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 12.5) txt.push(fs + 'px ' + sel(e) + ' «' + t.textContent.trim().slice(0, 16) + '»'); }
      return { ancho: W, scrollW: de.scrollWidth, desborda: anchos.slice(0, 25), nDesborda: anchos.length, tocablesChicos: peq.length, ejTocables: peq.slice(0, 40), textosChicos: txt.length, ejTextos: [...new Set(txt)].slice(0, 40) };
    });
    m.errores = errs; rep[tn + '/' + pn] = m;
    await p.screenshot({ path: `${OUT}/${ETQ}-${tn}-${pn}.jpg`, type: 'jpeg', quality: 72 });
    if (movil && !['mas', 'registrar', 'form'].includes(pn)) { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }); await p.waitForTimeout(500); }
    if (movil) await p.screenshot({ path: `${OUT}/${ETQ}-${tn}-${pn}-completa.jpg`, type: 'jpeg', quality: 60, fullPage: true });
    await p.close();
  }
  await ctx.close();
}
await br.close();
fs.writeFileSync(`${OUT}/${ETQ}-informe.json`, JSON.stringify(rep, null, 1));
console.log('listo', ETQ, Object.keys(rep).length);
