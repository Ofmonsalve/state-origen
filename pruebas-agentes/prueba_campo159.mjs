// Prueba de la v159: planilla de labores con horas y pausas, cosecha con varias personas y pausas marcadas, fechas y horas,
// dos variedades por lote y venta por valor del kilo. Uso: node prueba_campo159.mjs ../index.html datos.json
import fs from 'fs'; import { JSDOM, VirtualConsole } from 'jsdom';
const [, , F, D] = process.argv; const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => { const m = String(e.message); if (!/getContext/.test(m)) errs.push(m.slice(0, 220)); });
const dom = new JSDOM(fs.readFileSync(F, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://127.0.0.1:8765/', virtualConsole: vc, beforeParse(w) { w.prompt = () => 'Rosa Nueva Prueba'; w.confirm = () => true; } });
const w = dom.window; await new Promise(r => setTimeout(r, 2500));
const datos = fs.readFileSync(D, 'utf8');
w.__D = datos;
const espera = ms => new Promise(r => setTimeout(r, ms));
const ev = c => w.eval(c);
let ok = 0, falla = 0; const t = (c, m) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + m); c ? ok++ : falla++; };
ev(`aplicarEstado(JSON.parse(window.__D)); datosCargados = true; try { renderTodo(); } catch (e) {}`);
await espera(200);
// 1 · fechas y horas
ev(`abrirVenta()`); await espera(450);
t(ev(`!!document.querySelector('#modal-box input[type=date][data-fh159]') && !!document.querySelector('#modal-box .fh159-b.fecha')`), 'La fecha de la venta se escoge en la hoja propia');
ev(`(() => { const i = document.querySelector('#modal-box input[type=date][data-fh159]'); i.value = '2026-12-28'; })()`);
t(/28 dic 2026/.test(ev(`document.querySelector('#modal-box .fh159-b.fecha b').textContent`)), 'Cuando la app pone una fecha, el botón la muestra en español: ' + ev(`document.querySelector('#modal-box .fh159-b.fecha b').textContent`));
ev(`window.__cambio = 0; const i = document.querySelector('#modal-box input[type=date][data-fh159]'); i.addEventListener('change', () => window.__cambio++); abrirFH159(i); FH159.v = '2026-12-27'; listoFH159();`);
t(ev(`document.querySelector('#modal-box input[type=date][data-fh159]').value`) === '2026-12-27' && ev('window.__cambio') === 1, 'Listo entrega la fecha completa una sola vez');
ev(`abrirFH159(document.querySelector('#modal-box input[type=date][data-fh159]')); FH159.v = '2026-12-01'; cerrarFH159();`);
t(ev(`document.querySelector('#modal-box input[type=date][data-fh159]').value`) === '2026-12-27', 'Cancelar no toca la fecha');
// 2 · venta por valor del kilo
t(ev(`!!document.getElementById('vt-kv159')`), 'La venta pide el valor del kilo');
ev(`(() => { const g = document.getElementById('vt-kg'); g.value = '500'; g.dispatchEvent(new Event('input', { bubbles: true })); const k = document.getElementById('vt-kv159'); k.value = '17.000'; k.dispatchEvent(new Event('input', { bubbles: true })); })()`);
t(ev(`document.getElementById('vt-pc').value`) === '2125000', 'El valor de la carga se calcula solo: ' + ev(`document.getElementById('vt-pc').value`));
t(Math.round(ev(`leerVenta().precio`)) === 17000, 'La venta guarda 17.000 por kilo, igual que antes guardaba la carga dividida entre 125');
t(/500 kg × \$\s?17\.000 el kilo = \$\s?8\.500\.000/.test(ev(`(document.getElementById('vt-k159') || {}).textContent || ''`)), 'El total dice kilos × valor del kilo: ' + ev(`(document.getElementById('vt-k159') || {}).textContent || ''`));
ev(`closeModal()`);
// 3 · planilla de labores
const L0 = ev(`labores.length`);
ev(`try { localStorage.removeItem(PL159_BORR) } catch(e){}; nuevaLabor70()`); await espera(400);
t(ev(`!!document.getElementById('pl159')`), 'Registrar labor abre la planilla de labores');
const P = ev(`personasCosecha().filter(x => !x.nomina).slice(0, 6).map(x => x.pid)`);
ev(`${JSON.stringify(P)}.forEach(p => agregarPL159(p, true)); PL.tipo = 'Plateo'; PL.loteId = lotesActivos()[0].id; PL.hIni = '06:30'; PL.hFin = '15:00'; PL.pausas = [{ id: 'a', t: 'Media mañana', ini: '09:00', fin: '09:15' }, { id: 'b', t: 'Almuerzo', ini: '12:00', fin: '13:00' }]; PL.forma = 'jornal'; PL.valorJornal = 70000; PL.personas.forEach(p => p.cant = 1); pintarPL159();`);
t(ev(`PL.personas.length`) === P.length && P.length >= 4, 'La cuadrilla tiene ' + P.length + ' personas el mismo día');
t(ev(`horasPers159(PL, PL.personas[0])`) === 7.25, 'Horas exactas: 6:30 a 3:00 menos 1 h 15 min de pausas = ' + ev(`horasPers159(PL, PL.personas[0])`) + ' h');
ev(`PL.personas[1].ent = '07:00'; PL.personas[1].sal = '11:30';`);
t(ev(`horasPers159(PL, PL.personas[1])`) === 4.25, 'Quien entró a las 7 y salió a las 11:30 solo descuenta la media mañana: ' + ev(`horasPers159(PL, PL.personas[1])`) + ' h');
ev(`PL.personas[1].cant = 0.5; PL.insumos = [{ nombre: 'Glifosato', cantidad: '1 L', costo: 32000 }]; PL.carencia = '0'; pintarPL159();`);
t(ev(`totalesPL159().mo`) === 70000 * (P.length - 0.5) && ev(`totalesPL159().ins`) === 32000, 'Mano de obra ' + ev(`totalesPL159().mo`) + ' e insumos ' + ev(`totalesPL159().ins`));
t(ev(`alertasPL159().length`) === 0 && !ev(`document.querySelector('#pl159 .pl-f .btn.primary').disabled`), 'Sin alertas, se puede guardar');
const tid1 = ev(`trabajadorDePersona(PL.personas[0].pid).id`);
ev(`guardarPL159()`); await espera(400);
const nuevas = ev(`JSON.stringify(labores.slice(${L0}))`); const N = JSON.parse(nuevas);
t(N.length === P.length + 1, 'Se guardaron ' + N.length + ' labores: una por persona y una de insumos');
const pp = N.filter(x => x.porPersona);
t(pp.every(x => x.loteId && x.horaInicio && x.horaFin && x.pausaMin >= 0 && x.horas > 0 && x.jornadaLaborId === N[0].jornadaLaborId), 'Cada labor queda cargada al lote, con su entrada, salida, pausas y horas');
t(pp.find(x => x.horas === 4.25 && x.pausaMin === 15 && x.cantidad === 0.5 && x.costo === 35000), 'La persona de medio día: 4,25 h, 15 min de pausa, medio jornal, $35.000');
t(N.find(x => !x.porPersona && x.insumosCosto === 32000 && x.insumo === 'Glifosato'), 'Los insumos quedan en su propia labor del mismo lote');
t(!ev(`!!document.getElementById('pl159')`) && ev(`localStorage.getItem(PL159_BORR)`) === null, 'La planilla se cierra y el borrador se borra');
const liq = ev(`(() => { const D = definicionCorte109('definitiva', '${tid1}'); try { return JSON.stringify(liq109('${tid1}', D)); } catch (e) { return JSON.stringify({ err: e.message }); } })()`);
const LQ = JSON.parse(liq); t(!LQ.err && n0(LQ.otras) >= 70000, 'La liquidación de la persona ya incluye la labor: ' + (LQ.err || LQ.otras));
function n0(v) { return Number(v) || 0; }
// pago por horas
ev(`nuevaLabor70('Deshierba manual'); agregarPL159(${JSON.stringify(P[0])}, true); PL.forma = 'horas'; PL.valorJornal = 64000; PL.hIni = '07:00'; PL.hFin = '11:00'; PL.pausas = []; pintarPL159();`);
t(ev(`costoPers159(PL.personas[0]).costo`) === 32000, 'Por horas: 4 h a 64.000 el jornal de 8 h = ' + ev(`costoPers159(PL.personas[0]).costo`));
ev(`PL.forma = 'contrato'; PL.unidad = 'árbol'; PL.valorUnit = 150; PL.personas[0].cant = 420; pintarPL159();`);
t(ev(`costoPers159(PL.personas[0]).costo`) === 63000, 'Por contrato: 420 árboles a 150 = ' + ev(`costoPers159(PL.personas[0]).costo`));
ev(`empezarPL159(); pausaYaPL159(); finPausaPL159(); terminarPL159();`);
t(ev(`!PL.enCurso && PL.pausas.length === 1 && !!PL.hIni && !!PL.hFin`), 'Empezar, pausa, terminar: la jornada en vivo deja sus horas');
ev(`cerrarPL159()`); t(ev(`!!leerBorr159()`), 'Una planilla sin guardar queda como borrador en el celular');
ev(`localStorage.removeItem(PL159_BORR)`);
// editar una labor guardada sigue en su formulario
ev(`formLabor109('${pp[0].id}')`); await espera(400); t(ev(`!document.getElementById('pl159') && !!document.querySelector('#modal-box #lb109-f, #modal-box [id^=lb109]')`), 'Editar una labor guardada sigue en su formulario'); ev(`closeModal()`);
// 4 · cosecha
ev(`try { localStorage.removeItem('so-jornada44') } catch(e){}; abrirJornada44({ limpio: true })`); await espera(450);
t(ev(`!!document.querySelector('#j44 .mp159')`), 'La planilla de cosecha tiene «Agregar a todos» y «Persona nueva»');
const nd = ev(`personasCosecha().length`);
ev(`document.querySelector('#j44 .mp159 button').click()`); await espera(400);
t(ev(`J.personas.length`) === nd, 'Agregar a todos pone ' + nd + ' personas de una vez');
const nt = ev(`trabajadores.length`); ev(`personaNueva159('j')`); await espera(400);
t(ev(`trabajadores.length`) === nt + 1 && ev(`J.personas.some(p => p.nombre === 'Rosa Nueva Prueba')`), 'Persona nueva queda creada y en la cuadrilla');
ev(`J.hIni = '06:30'; J.hFin = '15:00'; masPausaJ159('Almuerzo', '12:00', '13:00'); masPausaJ159('Media mañana', '09:00', '09:20');`);
t(ev(`J.pausa`) === 80 && ev(`!!document.querySelector('#j44 .pz159 .pl-pzi')`), 'Las pausas marcadas con su hora suman ' + ev(`J.pausa`) + ' min');
ev(`J.personas[0].ent = '07:00'; J.personas[0].sal = '11:30';`);
t(ev(`minutosPersona44(J.personas[0])`) === 250, 'En la cosecha, quien trabajó de 7 a 11:30 descuenta solo la media mañana: ' + ev(`minutosPersona44(J.personas[0])`) + ' min');
t(ev(`minutosPersona44(J.personas[1])`) === 430, 'Quien hizo toda la jornada descuenta las dos pausas: ' + ev(`minutosPersona44(J.personas[1])`) + ' min');
const R0 = ev(`registros.length`);
ev(`J.loteId = lotesActivos()[0].id; J.personas = J.personas.slice(0, 3); J.personas.forEach((p, i) => { p.pesadas = [{ h: '10:00', kg: 20 + i * 5 }]; }); pintarJ44();`); await espera(300);
const al = ev(`(typeof alertasJ44 === 'function' ? alertasJ44() : []).map(a => a.t || a).join(' | ')`);
await ev(`guardarJ44()`); await espera(500);
const RR = JSON.parse(ev(`JSON.stringify(registros.slice(${R0}))`));
t(RR.length === 3 && RR.every(r => Array.isArray(r.pausas) && r.pausas.length === 2) && RR[0].horas === 4.17 && RR[0].pausaMin === 20, 'La jornada de cosecha guarda las pausas y las horas exactas de cada persona (' + RR.length + ' registros, ' + (RR[0] ? RR[0].horas + ' h y ' + RR[0].pausaMin + ' min de pausa la primera' : al) + ')');
ev(`try { localStorage.removeItem('so-jornada44') } catch(e){}; abrirJornada44({ limpio: true }); personasCosecha().forEach(x => agregarPersona44(x.pid, true)); masPausaJ159('Almuerzo', '12:00', '13:00');`); await espera(300);
ev(`setJ44('pausa', 30)`); await espera(400); t(ev(`J.pausa === 30 && J.pausas159.length === 0`), 'Elegir 30 min reemplaza las pausas marcadas');
t(ev(`!!document.querySelector('#j44 input[type=time][data-fh159]')`), 'Las horas de la cosecha también se escogen en la hoja propia');
ev(`descartarJ44 ? descartarJ44() : 0`);
// 5 · dos variedades
const lid = ev(`lotesActivos()[0].id`);
ev(`editarEntidad('lote', '${lid}')`); await espera(400);
t(ev(`!!document.getElementById('ed-var2')`), 'Editar el lote ofrece una segunda variedad');
const v2 = ev(`(() => { const a = document.getElementById('ed-variedadId').value; const o = [...document.getElementById('ed-var2').options].find(o => o.value && o.value !== a); return o ? o.value : ''; })()`);
ev(`document.getElementById('ed-var2').value = '${v2}'; v159Ver(); document.getElementById('ed-var2p').value = 40; document.getElementById('ed-var2r').value = 'Por surcos'; guardarEdicion('lote', '${lid}')`); await espera(400);
const L = JSON.parse(ev(`JSON.stringify(lotes.find(l => l.id === '${lid}'))`));
t(L.variedades159 && L.variedades159.length === 2 && L.variedades159[1].pct === 40 && L.variedades159[0].pct === 60 && L.variedadId === L.variedades159[0].variedadId, 'El lote guarda dos variedades, 60 % y 40 %, y conserva la principal');
t(/ 60 % · .* 40 %/.test(ev(`variedad152(lotes.find(l => l.id === '${lid}'))`)), 'El lote se muestra así: ' + ev(`variedad152(lotes.find(l => l.id === '${lid}'))`));
const st = ev(`(() => { try { const s = estado155('${lid}'); return s ? s.vari : 'sin estado'; } catch (e) { return 'error ' + e.message; } })()`);
t(!/error/.test(st), 'El análisis de zoqueo lee la mezcla: ' + st);
ev(`editarEntidad('lote', '${lid}')`); await espera(400); ev(`document.getElementById('ed-var2').value = ''; guardarEdicion('lote', '${lid}')`); await espera(400);
t(!ev(`lotes.find(l => l.id === '${lid}').variedades159`), 'Quitar la segunda variedad deja el lote como antes');
console.log('\n' + ok + ' OK, ' + falla + ' FALLA'); console.log('errs', errs.slice(0, 8)); process.exit(0);
