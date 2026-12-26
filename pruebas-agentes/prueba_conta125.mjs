// Prueba de la v125 (contabilidad alineada al PUC). Uso: node prueba_conta125.mjs ../src/state-origen-v125.html datos.json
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
const D = JSON.parse(fs.readFileSync(demoPath, 'utf8'));
// Siembra registrada como inversión en el Lote 2 (abril de 2024) y una renovación aportada en el Lote 1 (marzo de 2025)
D.movimientos.push({ id: 'mvS', tipo: 'inversion', fecha: '2024-04-01', concepto: 'Renovación por siembra Lote 2', cuenta: '1580', valor: 9000000, medio: 'Banco', vida: 5, loteId: 'l2' });
D.activos.push({ id: 'actS', movId: 'mvS', nombre: 'Renovación por siembra Lote 2', categoria: 'Plantación', fecha: '2024-04-01', costo: 9000000, vidaUtil: 5, valorResidual: 0 });
D.activos.push({ id: 'actA', nombre: 'Siembra franja norte Lote 1', categoria: 'Plantación', fecha: '2025-03-01', costo: 3000000, vidaUtil: 5, valorResidual: 0, loteId: 'l1' });
w.__demo = D; ev('aplicarEstado(window.__demo); window.__DEMO__ = false; _versionDatos++');
const hoy = ev('hoyLocal()');
// 1. Plan de cuentas
const cods = J('PUC.map(c => c[0])'); ok(!cods.includes('1580') && ['156405', '156410', '1597', '1455', '5315'].every(c => cods.includes(c)), 'PUC: la 1580 (Yacimientos) sale; entran 156405, 156410, 1597, 1455 y 5315');
ok(ev("nomCuenta('1580')") === ev("nomCuenta('156405')"), 'Un registro viejo con 1580 se nombra como cultivo en desarrollo');
// 2. Partida doble y reclasificación
const L = J('(() => { const L = libroDiario(); return { n: L.asientos.length, desc: L.asientos.filter(a => Math.abs(a.lineas.reduce((s, l) => s + l.debe - l.haber, 0)) > 1).length, con1580: L.asientos.filter(a => a.lineas.some(l => l.cuenta === "1580")).length, codAnt: L.asientos.filter(a => a.lineas.some(l => l.codAnt === "1580")).length, comps: L.asientos.map(a => a.comp), sinCC: L.asientos.reduce((s, a) => s + a.lineas.filter(l => /^[4567]/.test(l.cuenta) && !l.cc).length, 0), ccLote: L.asientos.reduce((s, a) => s + a.lineas.filter(l => /^7/.test(l.cuenta) && l.loteId && l.cc !== "L:" + l.loteId).length, 0) }; })()');
ok(L.desc === 0, 'Partida doble: ' + L.n + ' asientos, ninguno descuadrado');
ok(L.con1580 === 0 && L.codAnt >= 2, 'Ningún asiento queda en 1580; ' + L.codAnt + ' guardan el código anterior');
ok(new Set(L.comps).size === L.comps.length && L.comps.every(c => /^(CI|CE|NC|AP|CC)-\d{4}-\d{4}$/.test(c)), 'Comprobantes únicos y numerados por tipo y año (' + L.comps.slice(0, 3).join(', ') + ' …)');
ok(L.sinCC === 0 && L.ccLote === 0, 'Toda línea de ingreso, gasto o costo tiene centro de costo; la de un lote va a ese lote');
// 3. Plantación de la siembra: en desarrollo, traslado con la primera cosecha comercial, amortización por cosechas esperadas
const S = J("(() => { const a = activos.find(x => x.id === 'actS'); const P = plan125(a); const e = estadoPlant125(a, hoyLocal()); return { P: { inicio: P.inicio, fuente: P.fuente, n: P.n, w: P.w, lote: P.lote }, e: { dev: e.dev, amz: e.amz, acu: e.acu, libros: e.libros, estado: e.estado } }; })()");
const primeraL2 = J("registros.filter(r => r.loteId === 'l2' && r.fecha >= '2025-04-01' && n0(r.kg) > 0).map(r => r.fecha).sort()[0]");
ok(S.P.inicio === primeraL2 && S.P.lote === 'l2', 'La siembra pasa a amortizable el ' + S.P.inicio + ', primera cosecha registrada del Lote 2');
const w5 = [0.45, 1, 0.9, 0.75, 0.6], sw = w5.reduce((a, b) => a + b); ok(S.P.w.every((x, i) => Math.abs(x - w5[i] / sw) < 1e-12), 'Pesos por cosechas esperadas: 12,2 %, 27,0 %, 24,3 %, 20,3 % y 16,2 %');
const meses = (() => { const a = S.P.inicio.slice(0, 7), b = hoy.slice(0, 7); return (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5)) - Number(a.slice(5)) + 1; })();
const esperado = 9000000 * w5[0] / sw / 12 * meses; ok(Math.abs(S.e.acu - esperado) < 2 && S.e.dev === 0 && Math.abs(S.e.amz - 9000000) < 1, 'Amortizado ' + Math.round(S.e.acu).toLocaleString('es-CO') + ' en ' + meses + ' meses del primer año (cálculo a mano ' + Math.round(esperado).toLocaleString('es-CO') + ')');
const s7 = J("(() => { let a7 = 0, a1597 = 0; libroDiario().asientos.forEach(x => { if (x.ref !== 'actS' || x.cierre) return; x.lineas.forEach(l => { if (l.cuenta === '7325') a7 += l.debe - l.haber; if (l.cuenta === '1597') a1597 += l.haber - l.debe; }); }); return [a7, a1597]; })()");
ok(Math.abs(s7[0] - s7[1]) < 1 && Math.abs(s7[1] - S.e.acu) < 1, 'La 1597 acumula exactamente lo cargado a 7325');
const A = J("(() => { const a = activos.find(x => x.id === 'actA'); const P = plan125(a); const e = estadoPlant125(a, hoyLocal()); return { inicio: P.inicio, dev: e.dev, amz: e.amz, estado: e.estado, alta: libroDiario().asientos.filter(x => x.ref === 'actA' && x.origen === 'Activo').length }; })()");
ok(A.alta === 1, 'La renovación aportada sin movimiento entra como alta contra capital, en 156405');
ok(A.inicio && A.inicio >= '2026-03-01' && A.estado === 'Amortizable', 'La franja del Lote 1 empieza a amortizarse con su primera cosecha (' + A.inicio + ')');
// 4. Baja parcial del 40 % de la siembra
ev("activos.find(x => x.id === 'actS').baja125 = { fecha: '" + hoy.slice(0, 7) + "-01', pct: 40, motivo: 'resiembra de la franja sur' }; _versionDatos++");
const B = J("(() => { const a = activos.find(x => x.id === 'actS'); const e = estadoPlant125(a, hoyLocal()); return { acu: e.acu, baja: e.baja, libros: e.libros, amz: e.amz }; })()");
const acuAntes = 9000000 * w5[0] / sw / 12 * (meses - 1); const bajaMano = (9000000 - acuAntes) * 0.4;
ok(Math.abs(B.baja - bajaMano) < 2, 'Baja del 40 %: pasa a 5315 ' + Math.round(B.baja).toLocaleString('es-CO') + ' (lo que quedaba en libros de esa parte)');
ok(Math.abs(B.amz - 5400000) < 1 && Math.abs(B.acu - (acuAntes * 0.6 + 9000000 * w5[0] / sw / 12 * 0.6)) < 2, 'Después de la baja, la cuota del mes baja al 60 %');
ok(J('(() => { const L = libroDiario(); return L.asientos.every(a => Math.abs(a.lineas.reduce((s, l) => s + l.debe - l.haber, 0)) < 1); })()'), 'Con la baja, todo sigue cuadrando');
// 5. Política en línea recta
ev("contaConfig = Object.assign({}, contaConfig, { amort125: 'lineal' }); activos.find(x => x.id === 'actS').baja125 = null; _versionDatos++");
const Lr = J("estadoPlant125(activos.find(x => x.id === 'actS'), hoyLocal()).acu"); ok(Math.abs(Lr - 9000000 / 5 / 12 * meses) < 2, 'En línea recta: ' + Math.round(Lr).toLocaleString('es-CO') + ' (9 millones en 60 meses)');
ev("contaConfig = Object.assign({}, contaConfig, { amort125: 'cosechas' }); _versionDatos++");
// 6. Balance y estados
const bg = J('balanceGeneral(hoyLocal())'); ok(Math.abs(bg.dif) < 2, 'El balance general cuadra (diferencia ' + Math.round(bg.dif) + ')');
const pl = bg.nocorr.filter(x => ['156405', '156410', '1597'].includes(x.cod)).map(x => x.cod); ok(pl.includes('156410') && pl.includes('1597'), 'El balance muestra 156410 y 1597 entre los activos no corrientes');
const ap = J("libroDiario().asientos.filter(a => a.origen === 'Saldos iniciales').flatMap(a => a.lineas).filter(l => l.codAnt === '1580').map(l => l.cuenta)"); ok(ap.length === 1 && ap[0] === '156410', 'El saldo inicial de plantaciones queda como cultivo amortizable');
// 7. Costo por carga
const C = J('costoUnidad125(hoyLocal().slice(0, 4))'); const l1 = C.lotes.find(x => x.l.id === 'l1');
ok(C.lotes.length === 2 && l1.carga > 0 && Math.abs(l1.carga - l1.kgCps * 125) < 1e-6 && Math.abs(l1.arroba - l1.kgCps * 12.5) < 1e-6 && Math.abs(l1.excelso - l1.kgCps * 94 / 70) < 1e-6, 'Costo del Lote 1: ' + Math.round(l1.carga).toLocaleString('es-CO') + ' por carga, ' + Math.round(l1.arroba).toLocaleString('es-CO') + ' por arroba, ' + Math.round(l1.excelso).toLocaleString('es-CO') + ' por kg de excelso');
const sumC = l1.porCos.reduce((s, o) => s + o.costo, 0); ok(Math.abs(sumC - l1.total) < 1 || l1.porCos.length === 0, 'Las cosechas del lote suman su costo del año');
ok(C.vari + C.fijo > 0 && (C.equilibrio == null || C.equilibrio > 0), 'Costeo variable: margen por carga ' + (C.mc == null ? '—' : Math.round(C.mc).toLocaleString('es-CO')) + ', cargas para cubrir los fijos ' + (C.equilibrio == null ? '—' : C.equilibrio.toFixed(1)));
// 8. Pantalla
ev("ir('finanzas'); finSt.tab = 'puc'; renderFinanzas()"); await espera(50);
ok(!!w.document.querySelector('#fin-tabs [data-p125]') && w.document.querySelector('#fin-tabs [data-p125]').classList.contains('active'), 'Pestaña Plan de cuentas y costos en Finanzas');
for (const s of ['cuentas', 'plantaciones', 'centros', 'costo', 'comprob']) { ev(`pucSt.sec = '${s}'; vistaPuc125()`); const t = w.document.getElementById('p125-c').textContent; ok(t.length > 200 && !/No se pudo calcular/.test(t), 'Sección ' + s + ' se dibuja (' + t.length + ' caracteres)'); }
ev("pucSt.sec = 'centros'; pucSt.cc = 'L:l1'; vistaPuc125()"); ok(/Auxiliar/.test(w.document.getElementById('p125-c').textContent), 'El auxiliar de un centro de costo se abre');
ev("ajustarPlant125('actS')"); ok(!!w.document.getElementById('ap125-bp'), 'Ajustar una plantación abre su formulario de baja'); ev('closeModal()');
ev("finSt.tab = 'libros'; finSt.libro = 'diario'; renderFinanzas()"); ok(/(CI|CE|NC)-\d{4}-\d{4}/.test(w.document.getElementById('fin-cuerpo').textContent), 'El libro diario muestra el número de comprobante');
let csv = null; w.descargarCSV = (n, f) => { csv = f; }; ev('exportarLibroCSV()'); ok(csv && csv[0].includes('centro_de_costo') && csv[0].includes('cuenta_anterior') && csv.length > 10, 'El CSV del libro trae comprobante, centro de costo y código anterior');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
