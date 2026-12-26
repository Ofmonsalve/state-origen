// Prueba de la v127 (ajustes del primer pase). Uso: node prueba_pase127.mjs ../src/state-origen-v127.html datos.json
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
const run = async c => { const r = ev(c); return r && r.then ? await r : r; };
// Ana tiene comida descontada en su acuerdo; Beto, comida de la finca por los Parámetros de pago
ev("trabajadores[0].acuerdos120 = [{ id: 'a1', ciclo: '', modalidad: 'kilo', alim: 'descuento', alimValor: 7000 }]");
const D1 = '2026-12-14', D2 = '2026-12-15', PA = 9;
// 1. Valor del próximo pase antes de que exista
ev("closeModal()"); ev("tarifas120('pase')"); ok(!!w.document.querySelector('#modal-box .p127-sig'), 'Tarifas deja ponerle valor al próximo pase');
const sig = J('siguientesPases127()'); ok(sig.length === 2 && sig[0].clave.endsWith('|Principal|' + sig[0].n), 'Próximo pase de la principal: ' + ev(`codFuturo127('${sig[0].clave}')`));
// Día 1 con el valor escrito en la planilla
await run(`(async () => { closeModal(); abrirJornada44({ limpio: true }); J.fecha = '${D1}'; J.tipo = 'Principal'; J.pasada = ${PA}; J.loteId = lotes[0].id; J.fincaId = lotes[0].fincaId; J.alim = true; J.tarifa = 900; J.tarifaTocada = true;
  agregarPersona44('t0', true); agregarPersona44('t1', true); J.personas[0].pesadas = [{ h: '10:00', kg: 50 }]; J.personas[1].pesadas = [{ h: '10:00', kg: 40 }]; J.personas[1].tarifa = 950; await guardarJ44(); })()`);
const d1 = J(`registros.filter(r => r.fecha === '${D1}').map(r => ({ tid: r.trabajadorId, t: r.tarifa, o: r.tarifaOrigen127, man: r.tarifaManual }))`);
ok(d1.length === 2 && d1.find(x => x.tid === 't0').o === 'dia' && d1.find(x => x.tid === 't1').o === 'persona', 'La planilla guarda si el valor se escribió para el día (Ana, 900) o para una persona (Beto, 950)');
// El pase recibe 1.000 en Tarifas: se ofrece pasar las del día, no la de la persona
ev(`asegurarPases(); window.__p = pases.find(x => x.clave === '2026|Principal|${PA}'); tarifaPase120(__p.id, 1000)`);
const txt = ev(`document.querySelector('#modal-box').textContent`); ok(/Pasar las pesadas sin pagar a \$1\.000/.test(txt) && /1 pesada /.test(txt), 'Al ponerle 1.000 al pase pregunta si pasa la pesada del día escrita en 900');
ev('aplicarPase127(__p.id, 1000)'); const td = J(`registros.filter(r => r.fecha === '${D1}').map(r => [r.trabajadorId, tarifaDe(r)])`);
ok(td.find(x => x[0] === 't0')[1] === 1000 && td.find(x => x[0] === 't1')[1] === 950, 'Ana pasa a 1.000; Beto conserva los 950 que se le escribieron a él');
// 2. Día 2: la casilla muestra el valor del pase y dice de dónde sale
ev(`closeModal(); abrirJornada44({ limpio: true }); J.fecha = '${D2}'; setJ44('pasada', ${PA}); setJ44('tipo', 'Principal');`);
ok(ev('J.tarifa') === 1000, 'La planilla del día siguiente propone 1.000, el valor del pase (antes mostraba 900)');
ok(/Sale del pase/.test(ev('fuenteJ127()')) && /Tarifas del pase/.test(w.document.getElementById('j44').textContent), 'La casilla dice que sale del pase y abre Tarifas a un toque');
const fila = ev(`regPersona44({ pid: 't0', pesadas: [{ kg: 30 }] }).tarifa`); ok(fila === 1000, 'Cada fila paga lo mismo que muestra la casilla');
// Un pase que no existe aún toma su valor de Tarifas
ev(`tarifaFutura127('2026|Principal|${PA + 1}', 1100)`); ev(`J.pasada = ${PA + 1}; J.tarifaTocada = false; proponerJ127()`); ok(ev('J.tarifa') === 1100, 'El valor puesto al próximo pase lo propone la planilla desde el primer día');
// 3. Mensaje del día: lo que se le paga, con la comida descontada aparte
ev(`window.tokenRecibo115 = () => null`); const msg = ev(`msgDia32('t0', '${D1}')`); const pago = ev(`registros.filter(r => r.fecha === '${D1}' && r.trabajadorId === 't0').reduce((s, r) => s + pagoRegistro(r), 0)`);
ok(msg.includes('Comida descontada: −') && msg.includes('Total del día: 50 kg · ' + ev(`fmt(${pago})`)), 'El mensaje del día suma ' + ev(`fmt(${pago})`) + ' (lo que se paga) y muestra la comida descontada');
const R = J(`resumenDia32('t0', '${D1}')`); ok(Math.abs(R.valor - pago) < 0.5 && R.com > 0, 'El recibo del día usa lo que se le paga, no el costo de la finca');
// 4. Parámetros de pago con comida descontada
ev('abrirParametrosCosecha()'); ok(!!w.document.querySelector('#pc-modo option[value="descuento"]'), 'Parámetros de pago tiene «La da la finca y se le descuenta»');
ev("planConfig.cosecha = Object.assign({}, planConfig.cosecha || {}, { alimModo: 'descuento' })"); const r2 = J(`(() => { abrirJornada44({ limpio: true }); J.fecha = '${D2}'; J.loteId = lotes[0].id; J.alim = true; const r = regPersona44({ pid: 't2', pesadas: [{ kg: 20 }] }); return { modo: r.alimModo || cfgCosecha().alimModo }; })()`);
ok(r2.modo === 'descuento', 'Con el parámetro general, quien no tiene acuerdo propio queda con comida descontada');
ev("planConfig.cosecha.alimModo = 'especie'; closeModal()");
// 5. Un solo lugar para liquidar y Tarifas desde Cosecha
const barra = ev('barraTabsCosecha()'); ok(/irLiquidaciones127\(\)/.test(barra) && /Liquidaciones/.test(barra) && /tarifas120\('pase'\)/.test(barra), 'Cosecha lleva a la única liquidación y abre Tarifas a un toque');
ev("csSt.tab = 'liquidacion'; renderCosecha()"); ok(ev('csSt.tab') === 'registros', 'Si quedó guardada la pestaña vieja, Cosecha abre en el registro diario sin saltar de pantalla');
// 6. La liquidación cuadra los kilos por precio con la recolección
ev(`ir('personal'); showPer('liquidaciones'); LQ109.corte = 'semana'; LQ109.ref = null; renderLiq109(); const o = opcionesCorte109('semana').find(o => definicionCorte109('semana', o.v).enCorte({ fecha: '${D1}', trabajadorId: 't0' })); LQ109.ref = o.v; renderLiq109(); detalle109('t0');`);
const det = ev(`document.querySelector('#modal-box .p120-pp').textContent`); const x = J(`(() => { const D = definicionCorte109(LQ109.corte, LQ109.ref); return liq109('t0', D); })()`);
ok(/Comida descontada/.test(det) && det.includes('Recolección por pagar') && det.includes(ev(`fmt(${x.recolPend})`)), 'Kilos por precio, menos la comida descontada, igual a la recolección por pagar (' + ev(`fmt(${x.recolPend})`) + ')');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
