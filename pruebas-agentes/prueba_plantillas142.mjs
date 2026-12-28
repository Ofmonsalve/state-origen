// Prueba de la v142 (plantillas de labor profesionales). Uso: node prueba_plantillas142.mjs ../src/state-origen-v142.html datos.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; w.URL.createObjectURL = () => 'blob:x'; } });
const w = dom.window; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')')); const espera = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
await espera(3000);
ok(J(`plantillas.every(p => p.v142 && /^PL-[A-Z]{3}-\\d{2}$/.test(p.codigo))`), 'Las plantillas que ya tenía quedan con código, grupo y versión (' + J(`plantillas.map(p => p.codigo).join(', ')`) + ')');
ok(J(`plantillas.some(p => (p.pasos || []).length >= 2)`), 'Su especificación de texto pasa a pasos numerados');
// Bodega: el fertilizante con 100 kg
ev(`(() => { const V = INV(); V.items.push({ id: 'it-npk', nombre: 'Fertilizante NPK 17-6-18', cat: 'Fertilizantes y enmiendas', unidad: 'kg', costo: 3300 }); V.movs.push({ id: 'm1', fecha: '2026-12-01', itemId: 'it-npk', tipo: 'entrada', cant: 100, costoUnit: 3300, ref: 'Compra' }); })()`);
ev(`ir('planeacion'); try { showPl('presupuesto'); } catch (e) {} renderPresupuesto()`); await espera(300);
ok(ev(`document.querySelectorAll('#lista-plantillas .pl142-card').length`) === J(`plantillas.length`), 'Cada plantilla se ve como ficha con costo, jornales, insumos y pasos');
const n0p = J(`plantillas.length`); ev(`biblioteca142()`); await espera(100); ev(`agregarBib142()`); await espera(200);
ok(J(`plantillas.length`) === n0p + 7, 'La biblioteca de referencia agrega 7 plantillas completas');
const pid = J(`plantillas.find(p => p.nombre === 'Fertilización edáfica de producción').id`);
const L1 = J(`(() => { const l = lotes.find(x => /L01|Lote 1$/.test(x.nombre)); const p = plantillas.find(x => x.id === '${pid}'); const C = costoPl142(p, l); return { lote: l.nombre, plantas: plantasL142(l), jor: C.jor, q: C.ins[0].q, it: !!C.ins[0].s.it, falta: C.ins[0].s.falta, estado: C.ins[0].s.estado, total: C.total, existe: C.ins[0].s.existe, res: C.ins[0].s.res }; })()`);
ok(L1.plantas > 1000 && Math.abs(L1.jor - L1.plantas / 1200) < 0.01, 'Los jornales salen de las plantas del lote ' + L1.lote + ': ' + L1.plantas + ' plantas, ' + L1.jor.toFixed(1) + ' jornales');
ok(L1.it && Math.abs(L1.q - L1.plantas * 0.09) < 0.5, 'La dosis por planta da ' + L1.q.toFixed(1) + ' kg para el lote, enlazado al producto de la bodega');
ok(Math.abs(L1.falta - (L1.q - Math.max(0, L1.existe - L1.res))) < 0.5 && L1.estado !== 'ok', 'Con ' + L1.existe + ' kg en la bodega (ya salieron 270 en una orden cerrada) y ' + L1.res + ' kg ya comprometidos en órdenes abiertas, faltan ' + L1.falta.toFixed(1) + ' kg');
ev(`abrirPlantilla('${pid}')`); await espera(150);
ok(ev(`!!document.getElementById('pl142') && document.querySelectorAll('.pl142-tabs button').length === 8`), 'El editor tiene 8 secciones');
for (const t of ['general', 'obra', 'insumos', 'equipos', 'pasos', 'seguridad', 'calidad', 'costos']) { ev(`pl142tab='${t}'; pintarPl142()`); const tx = ev(`document.querySelector('.pl142-c').textContent`); ok(tx.length > 30 && !/undefined|NaN/.test(tx), 'Sección ' + t + ' sin datos raros'); }
ev(`pl142tab='insumos'; pintarPl142()`); ok(/faltan/.test(ev(`document.querySelector('.pl142-c').textContent`)), 'En Insumos dice cuánto falta en la bodega para el lote');
ev(`pl142.objetivo = 'Prueba de versión'; guardarPl142()`); await espera(100); ok(J(`plantillas.find(p => p.id === '${pid}').version`) === 2, 'Al guardar un cambio sube la versión');
// Orden desde la plantilla
ev(`abrirNuevaOTDesdePlantilla('${pid}')`); await espera(200); ev(`(() => { const s = document.getElementById('ot-lote'); const l = lotes.find(x => /L01|Lote 1$/.test(x.nombre)); if (s) { s.value = l.id; s.dispatchEvent(new Event('change')); } })()`); await espera(200);
const OT = J(`(() => ({ ins: otDraft.insumos.map(i => [i.nombre, i.cantidad, i.itemId]), jor: otDraft.jornales, area: otDraft.area, lote: otDraft.loteId, txt: ((document.getElementById('ot142-bod') || {}).textContent || '') + ' ' + (typeof alertas143 === 'function' ? alertas143().A.map(x => x[1]).join(' ') : '') }))()`);
ok(OT.ins.length === 1 && OT.ins[0][2] === 'it-npk' && OT.ins[0][1] > 100, 'La orden lleva la cantidad del lote y el producto de la bodega (' + OT.ins[0][1] + ' kg)');
ok(/no alcanza|Faltan .* en la bodega/.test(OT.txt), 'La orden avisa que la bodega no alcanza');
ev(`try { guardarOT(); } catch (e) {}`); await espera(200);
ok(J(`(() => { const p = plantillas.find(x => x.id === '${pid}'); const i = p.insumos[0]; const s = stock142(i, 10); return s.res > 100 && s.disp === 0; })()`), 'Lo de la orden abierta queda comprometido y ya no se ve disponible');
ev(`fichaPl142('${pid}')`); await espera(100); ok(/Procedimiento/.test(ev(`document.getElementById('fi142').textContent`)) && /Costo por lote/.test(ev(`document.getElementById('fi142').textContent`)), 'La ficha técnica se arma para leer o imprimir');
ev(`closeModal()`);
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
