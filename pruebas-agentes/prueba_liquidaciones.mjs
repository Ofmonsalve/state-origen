// Prueba de la v109 (liquidaciones) con los datos de demostración, sin base de datos.
// Uso: node prueba_liquidaciones.mjs ../src/state-origen-v110.html ../src/demo.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window; const ev = c => w.eval(c);
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await new Promise(r => setTimeout(r, 100));
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false; window.comprobante109 = p => { window.__comp = p; }');
ev("ir('personal')"); ev("showPer('liquidaciones')");
const host = () => w.document.getElementById('perview-liquidaciones');
ok(host() && host().classList.contains('active') && /Liquidaciones/.test(host().textContent), 'La pestaña Liquidaciones aparece en Personal');
ok(w.document.querySelectorAll('#view-personal .subview.active').length === 1, 'Solo una pestaña activa a la vez');
// Semana
const sem = JSON.parse(ev("JSON.stringify(opcionesCorte109('semana').map(o=>o.v))")); ok(sem.length > 0, 'Semanas disponibles: ' + sem.length);
const semConDatos = JSON.parse(ev(`JSON.stringify(opcionesCorte109('semana').map(o=>o.v).find(s => personasCorte109(definicionCorte109('semana', s)).length))`));
ev(`LQ109.corte='semana'; LQ109.ref=${JSON.stringify(semConDatos)}; renderLiq109()`);
const filas = host().querySelectorAll('.lq109-tabla tbody tr').length; ok(filas > 0, 'Semana con datos: ' + semConDatos + ' · ' + filas + ' personas en la tabla');
// Comparar con la liquidación semanal existente (v22) en recolección pendiente
const cmp = JSON.parse(ev(`(() => { const D = definicionCorte109('semana', LQ109.ref); return personasCorte109(D).map(id => { const a = liq109(id, D), b = liqPersona(id, LQ109.ref); return [Math.round(a.recol), Math.round(b.recoleccion)]; }); })()`.replace(/^/, 'JSON.stringify(') + ')'));
ok(cmp.every(([a, b]) => a === b), 'La recolección de la semana coincide con la liquidación semanal que ya tenía la app (' + cmp.length + ' personas)');
// Registrar una labor por jornal y otra por contrato
const tid = ev(`personasCorte109(definicionCorte109('semana', LQ109.ref))[0]`); const fechaLab = ev('LQ109.ref');
ev(`formLabor109()`); const setv = (id, v) => { const e = w.document.getElementById(id); e.value = v; };
setv('lb109-p', tid); setv('lb109-f', fechaLab); setv('lb109-t', 'Podas'); setv('lb109-fm', 'jornal'); setv('lb109-c', '2'); setv('lb109-v', '70000'); ev('guardarLabor109("")');
ev(`formLabor109()`); setv('lb109-p', tid); setv('lb109-f', fechaLab); setv('lb109-t', 'Resiembra'); setv('lb109-fm', 'contrato'); ev('formaLabor109()'); setv('lb109-u', 'hoyo'); setv('lb109-c', '150'); setv('lb109-v', '600'); ev('guardarLabor109("")');
const x = JSON.parse(ev(`JSON.stringify((() => { const x = liq109(${JSON.stringify(tid)}, definicionCorte109('semana', LQ109.ref)); return { otras: x.otras, otrasPend: x.otrasPend, n: x.ls.length, recolPend: x.recolPend, neto: x.neto, bruto: x.bruto }; })())`));
ok(x.n === 2 && x.otras === 2 * 70000 + 150 * 600, 'Las dos labores entran a la liquidación de la persona: ' + x.otras);
ok(x.bruto === x.recolPend + x.otrasPend, 'El bruto suma recolección y labores pendientes');
ok(/Podas/.test(host().textContent) && /Resiembra/.test(host().textContent), 'Las labores aparecen en la lista del corte');
ok(ev(`labores.filter(l => l.trabajadorId).every(l => l.costo === Math.round(l.cantidad * l.valorUnit))`), 'Cada labor guarda su costo para los costos del lote');
// Detalle y pago
ev(`detalle109(${JSON.stringify(tid)})`); ok(/Otras labores/.test(w.document.body.textContent) && !!w.document.getElementById('lq109-tot'), 'El detalle muestra recolección, otras labores y el total');
const pagosAntes = ev('pagos.length'); ev(`pagar109(${JSON.stringify(tid)})`); await new Promise(r => setTimeout(r, 300));
const pg = JSON.parse(ev('JSON.stringify(pagos[pagos.length-1])'));
ok(ev('pagos.length') === pagosAntes + 1 && pg.valorLabores === x.otrasPend && pg.laborIds.length === 2, 'El pago guarda la recolección y las labores: ' + pg.codigo);
ok(ev(`labores.filter(l => l.trabajadorId === ${JSON.stringify(tid)}).every(l => l.pagoId === ${JSON.stringify(pg.id)})`) && ev(`registros.filter(r => ${JSON.stringify(pg.registroIds)}.includes(r.id)).every(r => r.pagoId === ${JSON.stringify(pg.id)})`), 'Pesadas y labores quedan pagadas');
ok(ev(`liq109(${JSON.stringify(tid)}, definicionCorte109('semana', LQ109.ref)).bruto`) === 0, 'Después del pago no queda nada pendiente en ese corte');
ok(!!ev('window.__comp && window.__comp.id') , 'Se genera el comprobante');
// Contabilidad cuadra
const cuadre = JSON.parse(ev(`JSON.stringify((() => { _libroCache.k = null; const A = libroDiario(); const L = A.asientos || A; let d = 0, c = 0; (Array.isArray(L) ? L : []).forEach(a => (a.lineas || a.L || []).forEach(l => { d += +(l.debe != null ? l.debe : l[1]) || 0; c += +(l.haber != null ? l.haber : l[2]) || 0; })); return { d: Math.round(d), c: Math.round(c), n: (Array.isArray(L) ? L.length : -1) }; })())`));
ok(cuadre.n > 0 && Math.abs(cuadre.d - cuadre.c) <= 1, 'La contabilidad sigue cuadrando: débitos ' + cuadre.d + ' · créditos ' + cuadre.c);
// Anular devuelve las labores a pendiente
ev(`anularPago(${JSON.stringify(pg.id)})`); w.document.getElementById('an-motivo').value = 'prueba'; ev(`confirmarAnularPago(${JSON.stringify(pg.id)})`);
ok(ev(`labores.filter(l => l.trabajadorId === ${JSON.stringify(tid)}).every(l => !l.pagoId)`), 'Al anular el pago, las labores vuelven a quedar por pagar');
// Pase
ev(`LQ109.corte='pase'; LQ109.ref=null; renderLiq109()`); const pase = JSON.parse(ev(`JSON.stringify((() => { const D = definicionCorte109('pase', LQ109.ref); const L = personasCorte109(D).map(id => liq109(id, D)); const p = D.pase; return { t: D.titulo, kg: Math.round(L.reduce((s,x)=>s+x.kg,0)), kgPase: Math.round(regsDePase(p).filter(esPagable).reduce((s,r)=>s+(+r.kg||0),0)), n: L.length }; })())`));
ok(pase.n > 0 && pase.kg === pase.kgPase, 'Corte por pase: ' + pase.t + ' · ' + pase.kg + ' kg, igual a los kilos del pase');
// Cosecha
ev(`LQ109.corte='cosecha'; LQ109.ref=null; renderLiq109()`); const cos = JSON.parse(ev(`JSON.stringify((() => { const D = definicionCorte109('cosecha', LQ109.ref); const L = personasCorte109(D).map(id => liq109(id, D)); const [a,t] = LQ109.ref.split('|'); return { t: D.titulo, kg: Math.round(L.reduce((s,x)=>s+x.kg,0)), kgC: Math.round(registros.filter(r => esPagable(r) && r.fecha.slice(0,4)===a && (r.tipo==='Secundaria'?'Secundaria':'Principal')===t).reduce((s,r)=>s+(+r.kg||0),0)), ops: opcionesCorte109('cosecha').length }; })())`));
ok(cos.kg === cos.kgC && cos.kg > 0, 'Corte por cosecha: ' + cos.t + ' · ' + cos.kg + ' kg (' + cos.ops + ' cosechas para elegir)');
// Definitiva
ev(`LQ109.corte='definitiva'; LQ109.ref=${JSON.stringify(tid)}; renderLiq109()`);
ok(/Elija el vínculo/.test(host().textContent), 'Definitiva: pide elegir el vínculo antes de calcular prestaciones');
ev(`vinculo109(${JSON.stringify(tid)}, 'laboral')`);
const pr = JSON.parse(ev(`JSON.stringify(prestaciones109(${JSON.stringify(tid)}, definicionCorte109('definitiva', LQ109.ref).hasta))`));
ok(pr.aplica && pr.total > 0 && pr.L.length === 4, 'Definitiva con contrato: cesantías, intereses, prima y vacaciones · total ' + pr.total + ' · base ' + pr.base + ' · días ' + pr.diasTot);
const ces = pr.L[0]; ok(Math.abs(ces.v - Math.round(pr.baseAux * ces.d / 360)) <= 1 && Math.abs(pr.L[1].v - Math.round(pr.baseAux * ces.d / 360 * 0.12 * ces.d / 360)) <= 1, 'Las fórmulas de cesantías e intereses dan lo esperado');
ok(/Cálculo para confirmar/.test(host().textContent) && /salario mínimo/.test(host().textContent), 'Las reglas y los valores de ley quedan a la vista, marcados para confirmar');
ev(`detalle109(${JSON.stringify(tid)})`); ev(`pagar109(${JSON.stringify(tid)})`); await new Promise(r => setTimeout(r, 300));
const pd = JSON.parse(ev('JSON.stringify(pagos[pagos.length-1])'));
ok(pd.tipoLiq === 'Retiro' && pd.prestaciones === pr.total, 'El pago de retiro incluye las prestaciones: ' + pd.codigo);
ok(ev(`trabajadores.find(t => t.id === ${JSON.stringify(tid)}).estado`) === 'inactivo', 'La persona queda retirada con su fecha');
const cuadre2 = JSON.parse(ev(`JSON.stringify((() => { _libroCache.k = null; const A = libroDiario(); const L = A.asientos || A; let d = 0, c = 0; (Array.isArray(L) ? L : []).forEach(a => (a.lineas || a.L || []).forEach(l => { d += +(l.debe != null ? l.debe : l[1]) || 0; c += +(l.haber != null ? l.haber : l[2]) || 0; })); return { d: Math.round(d), c: Math.round(c) }; })())`));
ok(Math.abs(cuadre2.d - cuadre2.c) <= 1, 'La contabilidad cuadra con el pago de retiro');
// Vistas que ya existían siguen abriendo
['nomina', 'prestaciones', 'recolectores', 'empleados', 'resumen'].forEach(t => { try { ev(`showPer('${t}')`); } catch (e) { errores.push(t + ': ' + e.message); } });
ok(!w.document.getElementById('perview-liquidaciones').classList.contains('active'), 'Al volver a otra pestaña, Liquidaciones se oculta');
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
w.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
