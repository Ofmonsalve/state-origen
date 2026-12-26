// Prueba de la v124 (motor de planeación con riesgo y renovación óptima). Uso: node prueba_renovacion124.mjs ../src/state-origen-v124.html datos.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window, d = w.document; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')')); const espera = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
const M = 'MOT124';
// 1. Indicadores contra cálculos a mano
const tm = ev(`${M}.tirm([-1000, 300, 400, 500], 0.1)`); const fv = 300 * 1.21 + 400 * 1.1 + 500, tmMano = Math.pow(fv / 1000, 1 / 3) - 1; ok(Math.abs(tm - tmMano) < 1e-9, 'TIR modificada igual al cálculo a mano (' + (tm * 100).toFixed(2) + ' %)');
const vae = ev(`${M}.vaeDe(1000, 0.1, 5)`); ok(Math.abs(vae - 263.797) < 0.01, 'Valor anual equivalente de 1.000 a 5 años y 10 %: ' + vae.toFixed(2));
const inf = ev(`${M}.infinita(1000, 0.1, 5)`); ok(Math.abs(inf - 1000 * 1.61051 / 0.61051) < 0.01, 'VPN de la cadena infinita de ciclos: ' + inf.toFixed(1));
const st = J(`${M}.stats(Array.from({length: 1000}, (_, i) => i + 1))`); ok(Math.abs(st.cvar - 25.5) < 1e-9 && Math.abs(st.media - 500.5) < 1e-9 && st.pNeg === 0, 'CVaR 5 % de 1 a 1.000 = 25,5 (promedio de los 50 peores)');
const cal = J(`${M}.calibrar([{y: 1200, yh: 1000}, {y: 1100, yh: 1000}, {y: 1300, yh: 1000}], 0.25, 0.3)`); const rs = [1.2, 1.1, 1.3].map(Math.log); const s2 = 1 / (3 / 0.09 + 1 / 0.0625), m = s2 * rs.reduce((a, b) => a + b) / 0.09;
ok(Math.abs(cal.m - m) < 1e-12 && Math.abs(cal.s - Math.sqrt(s2)) < 1e-12 && cal.theta > 1 && cal.theta < 1.2, 'Calibración bayesiana igual a la forma cerrada (θ = ' + cal.theta.toFixed(3) + ', se acerca a 1 con pocos años)');
const c0 = J(`${M}.calibrar([], 0.25, 0.3)`); ok(c0.m === 0 && Math.abs(c0.s - 0.25) < 1e-12, 'Sin cosechas: θ = 1 con la incertidumbre previa');
// 2. Aleatoriedad reproducible y números comunes
const a1 = J(`(() => { const r = ${M}.rng(42); return [r(), r(), r()]; })()`), a2 = J(`(() => { const r = ${M}.rng(42); return [r(), r(), r()]; })()`), a3 = J(`(() => { const r = ${M}.rng(43); return [r(), r(), r()]; })()`);
ok(JSON.stringify(a1) === JSON.stringify(a2) && JSON.stringify(a1) !== JSON.stringify(a3) && a1.every(x => x >= 0 && x < 1), 'Generador con semilla: misma semilla, mismos números');
const mu = ev(`(() => { const r = ${M}.rng(7); let s = 0; for (let i = 0; i < 20000; i++) s += r(); return s / 20000; })()`); ok(Math.abs(mu - 0.5) < 0.01, 'Uniforme bien centrada (media ' + mu.toFixed(4) + ')');
ev(`window.__P = params124(); __P.areaMaxFuera = 99; window.__U = unidades124(__P).U[0]; window.__D = ${M}.dp(__P, __U); window.__E = ${M}.escenarios(__P, 300, __P.H, 11); window.__c = ${M}.candidatos(__P, __U, __D);`);
const crn = ev(`(() => { const a = ${M}.evaluar(__P, __U, __D, __c[0], __E, 11), b = ${M}.evaluar(__P, __U, __D, {nombre: 'copia', acciones: __c[0].acciones.slice()}, __E, 11); let m = 0; for (let i = 0; i < a.vpn.length; i++) m = Math.max(m, Math.abs(a.vpn[i] - b.vpn[i])); return m; })()`);
ok(crn === 0, 'Números aleatorios comunes: dos planes iguales dan diferencia exactamente cero');
const rep = ev(`(() => { const E2 = ${M}.escenarios(__P, 300, __P.H, 11); const a = ${M}.evaluar(__P, __U, __D, __c[1], __E, 11), b = ${M}.evaluar(__P, __U, __D, __c[1], E2, 11); return a.media === b.media; })()`); ok(rep, 'Misma semilla, mismo resultado');
// 3. Programación dinámica contra la enumeración de todas las secuencias (horizonte corto, valor terminal 0)
const dpEnum = J(`(() => { const P = Object.assign({}, __P, { H: 4 }); const U = __U; const dm = { precio: P.precioLargo, eps: 1, jf: 1, cf: 1, theta: Math.exp(U.cal.m), prend: P.prendZoca, mort: 0.06 }; const b = 1 / (1 + P.tasa);
  let mejor = -Infinity; const A = ['mantener','zoca','pulmon','esqueleto','siembra']; const rec = (s, t, v) => { if (t === P.H) { if (v > mejor) mejor = v; return; } A.forEach(a => { if (!${M}.permitida(P, s, a)) return; const r = ${M}.anio(P, U, s, a, dm); rec(r.s, t + 1, v + r.neto * Math.pow(b, t)); }); }; rec(Object.assign({}, U.s0), 0, 0);
  const V = new Map(); const val = (s, t) => { if (t === P.H) return 0; const k = JSON.stringify([s.fase, s.k, s.z, Math.round(s.perd * 1e6), s.plantas, s.res]) + t; if (V.has(k)) return V.get(k); let m = -Infinity; A.forEach(a => { if (!${M}.permitida(P, s, a)) return; const r = ${M}.anio(P, U, s, a, dm); m = Math.max(m, r.neto + b * val(r.s, t + 1)); }); V.set(k, m); return m; };
  return [mejor, val(Object.assign({}, U.s0), 0)]; })()`);
ok(Math.abs(dpEnum[0] - dpEnum[1]) < 1, 'Programación dinámica igual a la enumeración de todas las secuencias (' + Math.round(dpEnum[0]) + ')');
ok(ev('__D.n') > 10 && ['mantener','zoca','pulmon','esqueleto','siembra'].includes(ev('__D.pol(__U.s0)')), 'Política óptima con ' + ev('__D.n') + ' estados; hoy recomienda: ' + ev('__D.pol(__U.s0)'));
// 4. Optimizador de finca contra enumeración completa, y respeto de límites
const opt = J(`(() => { const P = Object.assign({}, __P); const us = unidades124(P).U.slice(0, 3); const E = ${M}.escenarios(P, 200, P.H, 5); const G = us.map(u => { const D = ${M}.dp(P, u); return ${M}.candidatos(P, u, D).slice(0, 7).map(c => ${M}.evaluar(P, u, D, c, E, 5)); });
  const haTot = us.reduce((s, u) => s + u.ha, 0); P.areaMaxFuera = Math.max(0.3 * haTot, ...us.map(u => u.ha)); P.cajaMin = -1e12; const o = ${M}.optimizar(P, G, 0, 200);
  let best = -Infinity; const rec = (i, sel) => { if (i === G.length) { if (${M}.factible(P, sel).ok) best = Math.max(best, sel.reduce((s, e) => s + e.media, 0)); return; } G[i].forEach(e => rec(i + 1, sel.concat([e]))); }; rec(0, []);
  const f = ${M}.factible(P, o.sel); return { o: o.valor, best, ok: f.ok, maxF: Math.max(...f.fz), lim: P.areaMaxFuera, n: us.length }; })()`);
ok(Math.abs(opt.o - opt.best) < 1e-6, 'Plan de finca igual a la enumeración completa (' + opt.n + ' unidades)');
ok(opt.ok && opt.maxF <= opt.lim + 1e-9, 'Respeta el área máxima fuera de producción (' + opt.maxF.toFixed(3) + ' de ' + opt.lim.toFixed(3) + ' ha)');
// 5. Pantalla
const t0 = Date.now(); ev("es53.tab = 'optimo'; ir('disenos')"); await espera(50); try { ev('renderDisenos()'); } catch (e) { console.log('      ' + e.message); } await espera(50); const ms = Date.now() - t0;
const txt = (d.querySelector('#view-disenos') || d.body).textContent.replace(/\s+/g, ' ');
ok(/Plan óptimo de renovación/.test(txt) && /Cinco formas de hacerlo/.test(txt), 'La pestaña «Renovación óptima» muestra el plan y la comparación (' + ms + ' ms)');
const R = ev('C124.R'); const planes = J('C124.R.planes.map(p => [p.n, Math.round(p.R.media), Math.round(p.R.cvar), p.R.factible.ok])'); console.log('      ' + planes.map(p => p[0] + ': ' + p[1].toLocaleString('es-CO') + (p[3] ? '' : ' (excede)')).join(' | '));
const vOpt = planes.find(p => p[0] === 'Óptimo'), vVor = planes.find(p => p[0] === 'Plan anterior de la app'), vMan = planes.find(p => p[0] === 'Mantener todo');
ok(vOpt && vMan && vOpt[1] >= vMan[1] - 1, 'El óptimo vale al menos lo que mantener todo');
ok(!vVor || !vVor[3] || vOpt[1] >= vVor[1] - 1, 'El óptimo nunca es peor que el plan voraz anterior (cuando ese cumple los límites)');
ok(J('C124.R.porU.length') >= 1 && J('C124.R.porU.every(x => x.evs.length >= 5)'), 'Cada unidad compara al menos 5 planes (' + J('C124.R.porU.map(x => x.evs.length)').join(', ') + ')');
ok(/Zoca, renovación o lote nuevo/.test(txt) && /Frente a la mejor alternativa/.test(txt), 'Explica por qué gana cada camino');
// franjas y lote nuevo
const l1 = ev('lotesActivos()[0].id'); ev(`cfg124().franjas['${l1}'] = [{pct: 65, nombre: 'resto', accion: 'mantener', anio: 0}, {pct: 15, nombre: 'zoca', accion: 'zoca', anio: 0}, {pct: 20, nombre: 'renovar', accion: 'siembra', anio: 1}]; cfg124().nuevo = {ha: 0.15, tenencia: 'propia', adecuacionHa: 3000000}; C124.clave = null; renderDisenos();`); await espera(30);
const P2 = J('C124.R.planes.map(p => p.n)'); ok(P2.includes('Su plan') && J('C124.R.U.filter(u => u.loteId === "' + l1 + '").length') === 3, 'Las franjas del lote entran como unidades y su plan se compara: ' + P2.join(', '));
ok(J('C124.R.U.some(u => u.nuevo)') && /Lote nuevo/.test(d.body.textContent), 'El lote nuevo entra como opción');
// 6. Siembra nueva con riesgo
ev("es53.tab = 'siembra'; renderDisenos()"); await espera(50); const t2 = (d.querySelector('.r124-d') || {}).textContent || '';
ok(/Los mejores diseños medidos con riesgo/.test(t2) && /Mejor opción: n\.º \d/.test(t2), 'Siembra nueva: ' + (t2.match(/Mejor opción[^.]*\./) || [''])[0]);
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
w.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
