// Prueba de la v131 (plantas reales, inventario e historial; muestreo aleatorio). Uso: node prueba_plantas131.mjs ../src/state-origen-v131.html datos.json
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
// Inventario inicial del lote 1 con un recorrido surco a surco
const L = J(`(() => { const l = lotesActivos().find(l => geomLote(l)); const g = geomLote(l); return { id: l.id, nombre: l.nombre, tot: g.total, nS: g.nS }; })()`);
ev(`nuevoRecorrido55('${L.id}'); document.getElementById('r55-t').value = 'Levantamiento inicial'; document.getElementById('r55-r').value = 'Omar'; document.getElementById('r55-f').value = '2026-12-01'; crearRecorrido55();`);
const R1 = J(`(() => { const r = recorridos[recorridos.length - 1]; const k = { A: 0, P: 0, R: 0 }; r.surcos.forEach((x, si) => { let e = ''; for (let i = 0; i < x.n; i++) { const c = (i === 2 && si < 3) ? 'A' : (i === 4 && si < 5) ? 'P' : (i === 6 && si === 0) ? 'R' : 'S'; if (k[c] != null) k[c]++; e += c; } x.e = e; if (si < 5 && x.n > 4) x.pr[4] = 'Roya'; }); RC = { id: r.id, s: 0 }; terminar55(); return { id: r.id, estado: r.estado, k }; })()`);
ok(R1.estado === 'cerrado', 'Inventario inicial cerrado en ' + L.nombre);
let S = J(`(() => { const r = resumenLote131(lotes.find(l => l.id === '${L.id}')); return { tot: r.tot, rev: r.rev, c: r.c, vivas: r.vivas, ini: !!r.ini }; })()`);
ok(S.rev === L.tot && S.c.A === R1.k.A && S.c.P === R1.k.P && S.c.R === R1.k.R && S.c.A > 0 && S.ini, 'Cada planta queda con su estado: ' + S.rev + ' de ' + L.tot + ' revisadas, ' + S.c.A + ' ausentes, ' + S.c.P + ' con problema, ' + S.c.R + ' resembrada');
ok(S.vivas === L.tot - R1.k.A, 'Plantas vivas = sitios − ausentes (' + S.vivas + ')');
// Revisión posterior: una planta con problema queda sana y otra resembrada (surcos con 5 plantas o más)
const SS = J(`(() => { const r = recorridos[recorridos.length - 1]; return r.surcos.map((x, si) => si < 5 && x.n >= 5 ? x.s : null).filter(Boolean); })()`);
ev('dialogo61 = async () => true'); ev(`nuevoRecorrido55('${L.id}'); document.getElementById('r55-t').value = 'Verificación periódica'; document.getElementById('r55-f').value = '2026-12-20'; crearRecorrido55(); (() => { const r = recorridos[recorridos.length - 1]; const a = r.surcos.find(x => x.s === ${SS[0]}), b = r.surcos.find(x => x.s === ${SS[1]}); a.e = '····S' + '·'.repeat(a.n - 5); b.e = '··R' + '·'.repeat(b.n - 3); RC = { id: r.id, s: 0 }; terminar55(); })()`);
await espera(150); const c1 = J(`codSurco55(recorridos[0], ${SS[0]}, 5)`), c2 = J(`codSurco55(recorridos[0], ${SS[1]}, 3)`), c3 = J(`codSurco55(recorridos[0], ${SS[1]}, 5)`);
S = J(`(() => { const ix = idx131('${L.id}'); return { a: ix.get('${c1}'), b: ix.get('${c2}'), c: ix.get('${c3}') }; })()`);
ok(S.a.e === 'S' && S.a.n === 2 && S.a.fecha === '2026-12-20', 'La revisión actualiza la planta ' + c1 + ': de con problema a sana');
ok(S.b.e === 'R' && S.c.e === 'P' && S.c.fecha === '2026-12-01', 'Resembrada ' + c2 + '; ' + c3 + ' conserva su estado anterior al no marcarse');
// Historial de la planta: revisiones, muestreo aleatorio y suelo
ev(`(() => { const l = lotes.find(l => l.id === '${L.id}'); const o = Object.assign({}, S123 && S123.draft || {}, { loteId: l.id, tipo: 'Suelo', patron: 'zigzag', n: 12, estratos: true, dLind: 1, via: '', dVia: 0, sep: 3, semilla: 777 }); const R = sortear123(l, o); window.__R = R; if (!R.error) { R.puntos[0].cod = '${c1}'; planesMuestreo.push({ id: 'pmS', loteId: l.id, tipo: 'Suelo', fecha: '2026-12-05', terreno123: 1, semilla: 777, puntos: R.puntos, codigos: ['${c1}'].concat(R.codigos) }); } planesMuestreo.push({ id: 'pmB', loteId: l.id, tipo: 'Broca', fecha: '2026-12-10', codigos: ['${c1}'], semilla: 5, azar: 1 }); muestreos.push({ id: 'muX', campanaId: 'pmB', loteId: l.id, tipo: 'Broca', fecha: '2026-12-10', codigo: '${c1}', valor: 3.5, a: 40, b: 1.4 }); muestreos.push({ id: 'muY', campanaId: 'pmB', loteId: l.id, tipo: 'Broca', fecha: '2026-12-22', codigo: '${c1}', valor: 1.8, a: 50, b: 0.9 }); })()`);
const Rs = J('window.__R'); ok(!Rs.error && Rs.puntos.length >= 10, 'El muestreo de suelo se sortea al azar aunque se pida zigzag (' + (Rs.puntos || []).length + ' puntos)');
ok(J(`TIPOS123['Suelo'].patron`) === 'aleatorio' && !/zigzag/i.test(J(`(abrirSorteo123('${L.id}','Suelo'), document.getElementById('s123-p').innerHTML)`)), 'El sorteo de suelo ya no ofrece zigzag');
const H = J(`historial131('${c1}').map(x => x.k + ':' + x.f)`);
ok(H.filter(x => x.startsWith('rv')).length === 2 && H.filter(x => x.startsWith('mu')).length === 2 && H.some(x => x.startsWith('su')) && !H.some(x => x.startsWith('so')), 'Historial de ' + c1 + ': ' + H.length + ' hechos (2 revisiones, 2 muestreos al azar y suelo, sin repetir el sorteo)');
ok(H[0].endsWith('2026-12-22'), 'El historial va del más reciente al más antiguo');
ev(`abrirHistorial131('${c1}')`); let t = ev(`document.getElementById('modal-box').textContent`);
ok(/Historia de la planta/.test(t) && /Sana/.test(t) && /sorteada al azar/.test(t) && /Submuestra de suelo/.test(t) && /2 mediciones/.test(t), 'Historial completo con estado, muestreos al azar, suelo y tendencia');
// Tarjeta en el mapa
ev(`closeModal(); mapaSt.modo = 'lote'; mapaSt.loteId = '${L.id}'; mapaSt.sel = '${c1}'; mapaSt.planId = null; renderPlantaSel();`); t = ev(`document.getElementById('mp-planta').textContent`);
ok(/Sana/.test(t) && /revisiones/.test(t) && /Historial completo/.test(t) && /Sortear un muestreo del lote/.test(t), 'Al tocar la planta: estado, conteos, historial y muestreo solo por sorteo');
ev(`mapaSt.planId = 'pmB'; renderPlantaSel();`); ok(/Registrar el muestreo de esta planta/.test(ev(`document.getElementById('mp-planta').textContent`)), 'Si la planta salió en el sorteo activo, se registra su muestreo');
ev(`mapaSt.planId = null; closeModal(); abrirRegistroMuestreo('${c3}')`); ok(/Sortear puntos de muestreo/.test(ev(`document.getElementById('modal-box').textContent`)), 'Un muestreo sobre una planta no sorteada lleva al sorteo al azar');
// Inventario por finca
ev(`closeModal(); abrirInventario131(lotes.find(l => l.id === '${L.id}').fincaId)`); t = ev(`document.getElementById('modal-box').textContent`);
ok(/Inventario de plantas/.test(t) && /Índice de vitalidad/.test(t) && /Plan de resiembra/.test(t) && /plantas vivas/i.test(t), 'Inventario de la finca: resumen con vitalidad y plan de resiembra');
for (const [tb, re] of [['lotes', /Nueva revisión.*Hacer inventario|Hacer inventario.*Nueva revisión/s], ['problemas', /Qué afecta a las plantas/], ['revisiones', /Verificación periódica/]]) { ev(`tabInv131('${tb}')`); ok(re.test(ev(`document.getElementById('modal-box').textContent`)), 'Pestaña ' + tb + ' del inventario'); }
ok(J(`(() => { let f = null; const o = descargarCSV; descargarCSV = (n, filas) => { f = filas.length; }; csvInventario131(); descargarCSV = o; return f; })()`) > 2900, 'Descarga del inventario planta por planta');
// Recorrido de medición: plantas sorteadas al azar, no una de cada N fija
ev(`closeModal(); nuevoRecorrido55('${L.id}'); document.getElementById('r55-m').value = 'med:Broca'; modo55(); document.getElementById('r55-n').value = '5'; crearRecorrido55();`);
const M = J(`(() => { const r = recorridos[recorridos.length - 1]; let sel = 0, tot = 0, sist = 0; r.surcos.forEach(x => { for (let i = 0; i < x.n; i++) { tot++; if (muestra55(r, i, x)) { sel++; if (i % 5 === 0) sist++; } } }); return { azar: r.azar131, sel, tot, sist, modo: r.modo }; })()`);
ok(M.modo === 'medicion' && M.azar && Math.abs(M.sel / M.tot - 0.2) < 0.05 && M.sist < M.sel * 0.5, 'Medición en recorrido: ' + M.sel + ' de ' + M.tot + ' plantas sorteadas al azar (no una de cada 5 fija)');
// Dibujo del mapa con la capa Plantas, en la finca y en el lote
const dib = J(`(() => { const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : (typeof k === 'string' && /^(fillStyle|strokeStyle|globalAlpha|lineWidth|font|textAlign|textBaseline|lineJoin|lineCap)$/.test(k) ? '' : () => ({ width: 10 })), set: (o, k, v) => (o[k] = v, true) }); const l = lotes.find(l => l.id === '${L.id}'); const g = geomLote(l); let e1 = '', e2 = '';
  try { dibujarLote(ctx, 800, 600, l, g, paletaTema(), { zoom: 1, panX: 0, panY: 0 }, { capa: 'plantas', sel: '${c1}' }); } catch (e) { e1 = e.message; } try { dibujarFinca(ctx, 800, 600, l.fincaId, paletaTema(), { zoom: 1, panX: 0, panY: 0 }, { capa: 'plantas' }); } catch (e) { e2 = e.message; } return { e1, e2, capa: CAPAS.some(c => c[0] === 'plantas') }; })()`);
ok(!dib.e1 && !dib.e2 && dib.capa, 'Mapa del lote y de la finca dibujan cada planta con su estado' + (dib.e1 || dib.e2 ? ': ' + dib.e1 + ' ' + dib.e2 : ''));
ok(J(`(() => { const s = estadoActual(); return (s.recorridos || []).length; })()`) === 3, 'El inventario y las revisiones se guardan con el estado de la app');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
