// Prueba de la v141 (conciliación, crédito y presupuesto). Uso: node prueba_fin141.mjs ../src/state-origen-v141.html datos.json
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
await espera(1500);
// Lectura de extractos
ok(ev(`monto141('$ 1.250.000,50')`) === 1250000.5 && ev(`monto141('-1,250,000.00')`) === -1250000 && ev(`monto141('(4.000)')`) === -4000 && ev(`monto141('1.250.000')`) === 1250000, 'Lee valores con puntos, comas, signo y paréntesis');
ok(ev(`fecha141('02/10/2026')`) === '2026-10-02' && ev(`fecha141('2026-10-02')`) === '2026-10-02' && ev(`fecha141('20261002')`) === '2026-10-02' && ev(`fecha141('2 oct 2026')`) === '2026-10-02' && ev(`fecha141('02/10', 2026)`) === '2026-10-02', 'Lee fechas en los formatos de los bancos');
const ex1 = J(`parsearExtracto141('FECHA;DESCRIPCION;DEBITO;CREDITO;SALDO\\n02/10/2026;PAGO PROVEEDOR;1.250.000;;38.250.000\\n05/10/2026;CONSIGNACION;;6.369.955;44.619.955\\n31/10/2026;GMF 4X1000;5.000;;44.614.955', 2026)`);
ok(ex1.lineas.length === 3 && ex1.lineas[0].valor === -1250000 && ex1.lineas[1].valor === 6369955 && ex1.saldo === 44614955, 'Lee un extracto con débito, crédito y saldo');
const ex2 = J(`parsearExtracto141('2026/10/02  PAGO PROVEEDOR AGRO   -1.250.000   38.250.000\\n2026/10/31  COMISION CUOTA MANEJO   -18.500   38.231.500', 2026)`);
ok(ex2.lineas.length === 2 && ex2.lineas[1].valor === -18500 && ex2.saldo === 38231500, 'Lee filas pegadas sin encabezado');
// Conciliación contra los libros de octubre
const libOct = J(`libroBanco141().filter(l => l.fecha.slice(0, 7) === '2026-10' && !l.inicial)`);
ok(libOct.length >= 2, 'Toma los movimientos del banco de los libros (' + libOct.length + ' en octubre)');
const lineas = libOct.slice(0, Math.max(1, libOct.length - 1)).map(l => [l.fecha.split('-').reverse().join('/'), l.desc.toUpperCase().slice(0, 30), String(l.valor)].join(';'));
lineas.push('31/10/2026;GMF 4X1000;-9500'); lineas.push('31/10/2026;CUOTA DE MANEJO TARJETA;-18000');
ev(`finSt.tab = 'conc141'; finSt.anio = '2026'; ir('finanzas'); renderFinanzas()`); await espera(200);
ok(ev(`!!document.querySelector('#fin-tabs [data-f141]')`), 'Finanzas tiene la pestaña Conciliación bancaria');
ev(`cargarExtracto141(${JSON.stringify('FECHA;DESCRIPCION;VALOR\n' + lineas.join('\n'))})`); await espera(200);
const R = J(`(() => { const R = cruzar141(st141.mes, st141.ext.lineas, st141.manual); return { mes: st141.mes, pares: R.pares.length, soloB: R.soloB.length, soloL: R.soloL.length }; })()`);
ok(R.mes === '2026-10' && R.pares === libOct.length - 1 && R.soloB === 2 && R.soloL === 1, 'Cruza solo: ' + R.pares + ' coinciden, 2 cargos del banco y 1 en tránsito');
ok(/En el banco, no en los libros/.test(ev(`document.getElementById('fin-cuerpo').textContent`)), 'Muestra lo que falta en cada lado');
const nMov = ev(`movimientos.length`); ev(`registrarTodos141()`); await espera(100);
ok(ev(`movimientos.length`) === nMov + 2 && ev(`movimientos.slice(-2).every(m => m.cuenta === '5305' && m.medio === 'Banco')`), 'Registra el 4×1000 y la cuota de manejo como gastos financieros');
const R2 = J(`(() => { const R = cruzar141(st141.mes, st141.ext.lineas, st141.manual); return { pares: R.pares.length, soloB: R.soloB.length }; })()`);
ok(R2.soloB === 0 && R2.pares === libOct.length + 1, 'Después de registrarlos, el banco ya no tiene partidas sueltas');
ev(`(() => { const R = cruzar141(st141.mes, st141.ext.lineas, st141.manual); st141.saldoExt = R.saldoLibros - R.soloL.reduce((s, l) => s + l.valor, 0); guardarConc141(); })()`); await espera(100);
ok(ev(`concDe141('2026-10').estado`) === 'Conciliado' && ev(`concDe141('2026-10').pend.length`) === 1, 'Guarda el mes como conciliado, con la partida en tránsito para noviembre');
// Costo real del crédito
const cr = J(`(() => { const c = { monto: 30000000, tasaEA: 13.5, plazoMeses: 60, periodicidad: 6, graciaMeses: 12, sistema: 'abono', fecha: '2026-01-15', costos: 180000, fngPct141: 1.5, fngModo141: 'anual', segPct141: 0.08 }; const R = costoReal141(c); const R0 = costoReal141({ monto: 30000000, tasaEA: 13.5, plazoMeses: 60, periodicidad: 6, graciaMeses: 12, sistema: 'abono', fecha: '2026-01-15' }); return { ea: R.ea, ea0: R0.ea, costo: R.costo, seg: R.seg, fng: R.fng }; })()`);
ok(Math.abs(cr.ea0 - 13.5) < 0.05, 'Sin cargos, la tasa real es la pactada (' + cr.ea0.toFixed(2) + ' %)');
ok(cr.ea > 15 && cr.ea < 18 && cr.seg > 0 && cr.fng > 0, 'Con FNG, seguro y costos sube a ' + cr.ea.toFixed(2) + ' % E.A.');
ok(Math.abs(ev(`aEA141(1.5, 'MV')`) - 19.56) < 0.01 && Math.abs(ev(`aEA141(12, 'NMV')`) - 12.68) < 0.01 && Math.abs(ev(`deEA141(aEA141(10, 'NTA'), 'NTA')`) - 10) < 1e-6, 'Convierte tasas mensual, nominal y anticipada a efectiva');
ev(`finSt.tab = 'creditos'; renderFinanzas()`); await espera(200);
ok(ev(`!!document.getElementById('of141') && document.querySelectorAll('.of141-c').length === 3 && !!document.querySelector('.of141-c.gana')`), 'Compara tres ofertas y marca la más barata de verdad');
ev(`abrirCredito24()`); await espera(100);
ok(ev(`!!document.getElementById('cr141-x') && !!document.getElementById('cr141-tt')`), 'El formulario del crédito pide tipo de tasa, FNG, seguros e ICR');
ev(`document.getElementById('cr-e').value='Banco Agrario'; document.getElementById('cr-m').value='20000000'; document.getElementById('cr-t').value='1.2'; document.getElementById('cr141-tt').value='MV'; document.getElementById('cr-p').value='36'; document.getElementById('cr141-seg').value='0.1'; prevCredito24()`);
ok(/Tasa que de verdad paga/.test(ev(`document.getElementById('cr141-prev').textContent`)) && Math.abs(ev(`leerCredito24().tasaEA`) - 15.39) < 0.01, 'Muestra la tasa real mientras se llena y guarda la tasa como efectiva');
ev(`closeModal()`);
// Presupuesto desde el plan y caja
ev(`finSt.tab = 'presupuesto'; renderFinanzas()`); await espera(200);
ok(ev(`!!document.getElementById('pr141')`) && /Lista de compras de insumos/.test(ev(`document.getElementById('pr141').textContent`)), 'El presupuesto trae el plan por labor, por lote y la lista de compras');
const X = J(`(() => { const X = planAnio141('2026'); return { total: X.total, sum: X.porTipo.reduce((s, t) => s + t.mo + t.ins, 0), compras: X.compras.length }; })()`);
ok(X.total > 0 && Math.abs(X.total - X.sum) < 1 && X.compras > 0, 'El total del plan cuadra con la suma por labor (' + Math.round(X.total) + ')');
ev(`llevarPlan141()`); ok(Math.abs(J(`presupuestos['2026'].labores.reduce((s, v) => s + v, 0)`) - X.total) < 13, 'Lleva el plan al renglón Labores e insumos del presupuesto');
ok(/Caja del año/.test(ev(`document.getElementById('fin-cuerpo').textContent`)), 'Proyecta la caja del año con el presupuesto y las cuotas');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
