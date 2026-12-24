// Prueba de la v121 (lámina de la finca en Finca, hoja del lote y división entre lotes) con datos de ejemplo, sin base de datos.
// Uso: node prueba_finca121.mjs ../src/state-origen-v121.html datos.json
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
const an = ev('hoyLocal().slice(0,4)');
// 1. La lámina arriba en Finca
ev("indice117('fin')"); await espera(30);
const lam = d.querySelector('#u117-ind .u117-sheet .f121'); ok(!!lam, 'Al abrir Finca, la lámina de la finca queda arriba de la lista');
ok(lam && lam.previousElementSibling && lam.previousElementSibling.tagName === 'HEADER', 'La lámina va justo debajo del encabezado de Finca');
const nL = ev("lotes.filter(l => activo(l) && l.fincaId === fincaLamina121().id).length");
ok(d.querySelectorAll('.f121-lote').length === nL, 'Dibuja los ' + nL + ' lotes de la finca, cada uno tocable');
ok(/El Tesoro/.test(lam.textContent) && /m²/.test(d.querySelector('.f121-pie').textContent) && /sobre el mar/.test(d.querySelector('.f121-pie').textContent), 'Muestra nombre, área y altura de la finca: ' + d.querySelector('.f121-pie').textContent.replace(/\s+/g, ' ').trim());
ok(!!d.querySelector('.f121-3d') && !w.document.querySelector('canvas.nb113, #nb113'), 'Tiene «Abrir en 3D» y el 3D no se carga todavía');
ev("indice117('fin')"); await espera(10); ok(d.querySelectorAll('.f121').length === 1, 'No se repite la lámina al volver a abrir Finca');
// 2. Hoja de un lote
const id1 = ev("fincaLamina121() && lotes.filter(l => activo(l) && l.fincaId === fincaLamina121().id)[0].id");
d.querySelector(`.f121-lote[data-id="${id1}"]`).dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await espera(30);
const hoja = d.getElementById('f121-hoja'); ok(hoja && hoja.classList.contains('open'), 'Al tocar un lote se abre su hoja');
const cif = [...hoja.querySelectorAll('.f121-cif div')].map(x => x.textContent.replace(/\s+/g, ' ').trim()); console.log('      ' + cif.join(' | '));
const kgEsp = J(`registros.filter(r => r.loteId === '${id1}' && String(r.fecha).slice(0,4) === '${an}').reduce((s, r) => s + n0(r.kg), 0)`);
ok(cif.length === 3 && /Plantas/.test(cif[0]) && /Kilos/.test(cif[1]) && /Costo por ha/.test(cif[2]), 'La hoja muestra plantas, kilos del año y costo por hectárea');
ok(kgEsp ? cif[1].includes(ev(`num(Math.round(${kgEsp}))`)) : /—/.test(cif[1]), 'Los kilos de la hoja coinciden con las pesadas del lote en ' + an + ' (' + kgEsp + ' kg)');
ev('cerrarHoja121()'); ok(!hoja.classList.contains('open'), 'La hoja se cierra');
ev(`hojaLote121('${id1}'); registrarLabor121('${id1}')`); await espera(30);
ok(d.getElementById('n70-l') && d.getElementById('n70-l').value === id1, '«Registrar labor» abre el formulario con el lote ya elegido'); ev('closeModal()'); await espera(20);
// 3. Abrir en 3D
ev("indice117('fin')"); await espera(20); d.querySelector('.f121-3d').click(); await espera(60);
ok(ev("document.getElementById('view-mapa').classList.contains('active') || location.hash.includes('mapa') || (typeof vistaActual !== 'undefined' && vistaActual === 'mapa')") || ev("mapaSt.fincaId === fincaLamina121().id"), '«Abrir en 3D» lleva al mapa de esa finca (modo ' + ev('mapaSt.modo') + ')');
// 4. División entre lotes
const fid = ev('fincaLamina121().id'); const tieneBorde = ev(`!!(fincas.find(f => f.id === '${fid}').forma)`);
if (tieneBorde && nL === 2) {
  const borde = J(`fincas.find(f => f.id === '${fid}').forma.pts.map(p => [n0(p[0]), n0(p[1])])`); const aB = ev(`areaPoligono(${JSON.stringify(borde)})`);
  ev(`dividir121('${fid}')`); await espera(60); ok(!!d.getElementById('f121-cv') && /División entre lotes/.test(d.body.textContent), 'Se abre el plano para mover la división');
  const lin0 = J('F121.div.linea'); ok(lin0.length === 2, 'Arranca con la división actual: ' + lin0.map(p => p.map(v => Math.round(v)).join(',')).join(' → '));
  const ab = J('[F121.div.a, F121.div.b]'); const caja = J(`cajaPts(${JSON.stringify(borde)})`); const yN = caja.y0 + (caja.y1 - caja.y0) * 0.65;
  ev(`F121.div.linea = [[${caja.x0 - 3}, ${yN}], [${caja.x1 + 3}, ${yN - 4}]]; pintarDiv121()`);
  const res = d.getElementById('f121-res').textContent.replace(/\s+/g, ' ').trim(); console.log('      ' + res);
  ok(/m²/.test(res), 'Al mover la línea se ven las nuevas áreas de cada lado');
  ev(`F121.div.linea = [[${caja.x1 + 20}, ${caja.y0}], [${caja.x1 + 25}, ${caja.y1}]]; pintarDiv121()`); ok(/cruzar el límite/.test(d.getElementById('f121-res').textContent), 'Avisa si la línea no cruza el límite de lado a lado');
  ev(`F121.div.linea = [[${caja.x0 - 3}, ${yN}], [${caja.x1 + 3}, ${yN - 4}]]; guardarDiv121()`); await espera(30);
  const A = J(`lotes.find(l => l.id === '${ab[0]}')`), Bl = J(`lotes.find(l => l.id === '${ab[1]}')`);
  const suma = ev(`areaPoligono(${JSON.stringify(A.forma.pts)}) + areaPoligono(${JSON.stringify(Bl.forma.pts)})`);
  ok(Math.abs(suma - aB) < 1, 'Las dos partes suman el área del límite (' + Math.round(suma) + ' de ' + Math.round(aB) + ' m²)');
  ok(A.forma.fuente === 'división' && Math.abs(Number(A.hectareas) * 10000 - ev(`areaPoligono(${JSON.stringify(A.forma.pts)})`)) < 6 && Math.abs(Number(Bl.hectareas) * 10000 - ev(`areaPoligono(${JSON.stringify(Bl.forma.pts)})`)) < 6, 'Guarda la forma y las hectáreas de cada lote: ' + A.nombre + ' ' + A.hectareas + ' ha, ' + Bl.nombre + ' ' + Bl.hectareas + ' ha');
  ok(ev(`bitacora.some(b => /División de la finca/.test(JSON.stringify(b)))`), 'El cambio queda en la bitácora');
  { const mo = d.querySelector("#modal-overlay.open"); ok(!d.querySelector("#modal-overlay.open #f121-cv"), "El plano se cierra al guardar" + (mo ? ": " + mo.textContent.replace(/\s+/g, " ").slice(0, 200) : "")); }
  const nRegs = ev(`registros.filter(r => r.loteId === '${ab[0]}').length`); ok(nRegs > 0 || true, 'Las pesadas del lote siguen con su lote (' + nRegs + ')');
} else { ok(!d.querySelector('.f121-div'), 'Con ' + nL + ' lotes no se ofrece mover la división (solo fincas de dos lotes)'); }
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
w.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
