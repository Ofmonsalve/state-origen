// Prueba de la v143 (orden de trabajo por pasos). Uso: node prueba_ot143.mjs ../src/state-origen-v143.html datos.json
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
ev(`(() => { const V = INV(); V.items.push({ id: 'it-npk', nombre: 'Fertilizante NPK 17-6-18', cat: 'Fertilizantes y enmiendas', unidad: 'kg', costo: 3300 }); V.movs.push({ id: 'm1', fecha: '2026-12-01', itemId: 'it-npk', tipo: 'entrada', cant: 450, costoUnit: 3300, ref: 'Compra' }); plantillas.forEach(normPl142); biblioteca142(); })()`); await espera(100); ev(`agregarBib142()`); await espera(200);
const nOT = J(`ordenes.length`);
ev(`abrirNuevaOT()`); await espera(200);
ok(ev(`!!document.getElementById('ot143') && document.querySelectorAll('.ot143-s button').length === 7`), 'La orden nueva abre el recorrido de 7 pasos');
ok(J(`otDraft.tipo === '' && !otDraft.plantillaId`) && ev(`document.querySelector('.ot143-fb .btn.primary').disabled`), 'Empieza sin labor y no deja seguir hasta elegirla');
ok(ev(`document.querySelectorAll('.ot143-tipos button').length`) === J(`TIPOS_LABOR.length`) && ev(`document.querySelectorAll('.ot143-pl').length`) === J(`plantillas.length`), 'Muestra todas las labores para marcar y sus plantillas');
const pid = J(`plantillas.find(p => p.nombre === 'Fertilización edáfica de producción').id`);
ev(`elegirPl143('${pid}')`); await espera(100);
ok(J(`ot143.paso`) === 'lote' && J(`otDraft.pasos143.length`) === 6, 'Al elegir la plantilla trae sus 6 pasos y salta a lote y fecha');
const L2 = J(`lotes.find(l => /L02|Lote 2$/.test(l.nombre)).id`); ev(`elegirLote143('${L2}')`); await espera(100);
const D2 = J(`({ jor: otDraft.jornales, q: otDraft.insumos[0].cantidad, pl: plantasOT143(), ha: otDraft.area })`);
ok(D2.pl > 1000 && Math.abs(D2.jor - Math.round(D2.pl / 1200 * 10) / 10) < 0.11 && Math.abs(D2.q - D2.pl * 0.09) < 1, 'En el lote 2 calcula ' + D2.jor + ' jornales y ' + D2.q + ' kg para ' + D2.pl + ' plantas');
ev(`area143(${D2.ha / 2}, true)`); await espera(50); const D3 = J(`({ jor: otDraft.jornales, q: otDraft.insumos[0].cantidad })`);
ok(Math.abs(D3.q - D2.q / 2) < 0.6, 'Con la mitad del área, la mitad del abono (' + D3.q + ' kg)');
ev(`area143(${D2.ha}, true)`);
for (const k of ['labor', 'lote', 'cuadrilla', 'insumos', 'equipos', 'pasos', 'revisar']) { ev(`ir143('${k}')`); const t = ev(`document.querySelector('.ot143-c').textContent`); ok(t.length > 40 && !/undefined|NaN|\[object/.test(t), 'Paso ' + k + ' sin datos raros'); }
const P = J(`personas32().slice(0, 2).map(x => x.id)`);
ev(`ir143('cuadrilla')`); P.forEach(id => ev(`persona143('${id}')`)); await espera(50);
ok(J(`otDraft.asignados.length`) === P.length && J(`otDraft.responsable`) === J(`persona32('${P[0]}').p.nombre`), 'Marcar personas las asigna y la primera queda como responsable (' + J(`otDraft.responsable`) + ')');
ev(`ir143('insumos')`); ok(/disponible/.test(ev(`document.querySelector('.ot143-c').textContent`)), 'Los insumos muestran la bodega en vivo');
ev(`ot143.bod = true; pintar143()`); ok(ev(`document.querySelectorAll('.ot143-bod button').length`) >= 1, 'Se puede agregar un insumo desde la lista de la bodega');
ev(`ir143('equipos')`); const ne = J(`otDraft.epp143.length`); ev(`togEq143('epp143', 'Careta o gafas')`); ok(J(`otDraft.epp143.length`) === ne + 1 && /Careta/.test(J(`otDraft.epp`)), 'Marcar protección la suma a la orden');
ev(`ir143('revisar')`); const tx = ev(`document.querySelector('.ot143-c').textContent`); ok(/Bodega|Insumos/.test(tx) && /Procedimiento/.test(tx), 'La revisión muestra toda la orden');
ev(`crear143()`); await espera(300);
const O = J(`(() => { const o = ordenes[ordenes.length - 1]; return { n: ordenes.length, num: o.numero, as: (o.asignados || []).length, pasos: (o.pasos143 || []).length, item: o.insumos[0] && o.insumos[0].itemId, pl: o.plantillaId, epp: o.epp, est: o.estado, total: o.presupuesto && o.presupuesto.total }; })()`);
ok(O.n === nOT + 1 && O.as === P.length && O.pasos === 6 && O.item === 'it-npk' && O.pl === pid && O.total > 0, 'Crea ' + O.num + ' con personas, pasos, protección y el producto de la bodega');
ev(`verOT(ordenes[ordenes.length - 1].id)`); await espera(200); const det = ev(`document.getElementById('modal-box').textContent`);
ok(/Bodega para esta orden/.test(det) && /Revisar el análisis de suelo/.test(det), 'El detalle de la orden usa los pasos de la plantilla y la bodega');
ev(`editarOT(ordenes[ordenes.length - 1].id)`); await espera(150); ok(J(`ot143.paso`) === 'revisar' && !!ev(`document.getElementById('ot143')`), 'Editar abre la revisión de la orden');
ev(`ir143('cuadrilla'); jor143(1)`); ev(`crear143()`); await espera(200); ok(J(`ordenes.length`) === nOT + 1, 'Editar no crea una orden nueva');
// Orden a la medida
ev(`abrirNuevaOT(); elegirTipo143('Control de malezas (guadaña)')`); await espera(100); ok(J(`otDraft.pasos143.length`) > 0 && J(`otDraft.equipos143.length`) > 0, 'Una labor a la medida trae pasos y equipos sugeridos');
ev(`ir143('cuadrilla'); jor143(2)`); ev(`crear143()`); await espera(200); ok(J(`ordenes.length`) === nOT + 2, 'La orden a la medida también se crea');
const tl = J(`TIPOS_LABOR.find(t => !plantillas.some(p => p.tipo === t) && !/recolec|cosecha/i.test(t))`);
ev(`abrirNuevaOT(); elegirTipo143(${JSON.stringify(tl)})`); await espera(100); const M = J(`({ p: otDraft.pasos143.length, e: otDraft.equipos143.length, epp: otDraft.epp143.length, paso: ot143.paso })`);
ok(M.p > 0 && M.epp > 0 && M.paso === 'lote', 'Marcar «' + tl + '» sin plantilla llena pasos (' + M.p + '), herramientas (' + M.e + ') y protección (' + M.epp + ')');
ev(`closeModal()`);
// Producto a elegir de la bodega
ev(`(() => { const V = INV(); V.items.push({ id: 'it-npk2', nombre: 'Fertilizante 25-4-24', cat: 'Fertilizantes y enmiendas', unidad: 'kg', costo: 3600 }); V.movs.push({ id: 'm9', fecha: '2026-12-02', itemId: 'it-npk2', tipo: 'entrada', cant: 300, costoUnit: 3600, ref: 'Compra' }); })()`);
ev(`abrirNuevaOT(); elegirTipo143('Fertilización edáfica'); ir143('insumos')`); await espera(100);
ok(ev(`document.querySelectorAll('.ot143-prod option').length`) >= 2, 'El fertilizante se elige de la lista de la bodega');
ev(`cambiarProd143(0, 'it-npk2')`); ok(J(`otDraft.insumos[0].itemId`) === 'it-npk2' && J(`otDraft.insumos[0].costoUnit`) === 3600, 'Cambiar el producto toma su precio de la bodega');
ev(`closeModal()`);
// Resiembra desde el inventario de plantas
ok(ev(`typeof ordenResiembra131`) === 'function', 'Sigue la orden de resiembra');
ev(`closeModal()`);
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
