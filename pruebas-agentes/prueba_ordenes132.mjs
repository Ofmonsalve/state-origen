// Prueba de la v132 (órdenes de trabajo con ficha técnica). Uso: node prueba_ordenes132.mjs ../src/state-origen-v132.html datos.json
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
const L = J(`(() => { const l = lotesActivos().find(l => geomLote(l)); const g = geomLote(l); return { id: l.id, ha: g.ha, tot: g.total, nS: g.nS, ds: g.ds, dp: g.dp }; })()`);
const tipos = ['Trazado de surcos a curva de nivel', 'Ahoyado', 'Siembra', 'Resiembra', 'Almácigo', 'Siembra de sombrío', 'Barreras vivas', 'Muestreo de suelo', 'Fertilización edáfica', 'Fumigación — control de plagas', 'Control de malezas (guadaña)', 'Podas'];
ok(['Trazado de surcos a curva de nivel', 'Ahoyado', 'Almácigo', 'Muestreo de suelo'].every(t => J('TIPOS_LABOR').includes(t)), 'Las labores de establecimiento están en la lista de labores');
for (const t of tipos) {
  const r = J(`(() => { const o = { id: 'ot-${t.length}', numero: 'OT-T', tipo: ${JSON.stringify(t)}, loteId: '${L.id}', area: ${L.ha}, trabajadores: 3, fechaProgramada: '2027-01-10', insumos: [] }; const F = ficha132(o); const h = htmlDetalle85(o, false); const nums = [...h.matchAll(/<h5[^>]*><i>([^<]+)<\\/i>/g)].map(m => m[1]);
    return { g: F.R.g, mat: F.mat, herr: F.herr.length, conUso: F.herr.filter(x => x.uso).length, epp: F.epp.filter(x => x.uso).length, jor: F.jor, dias: F.dias, antes: F.antes.length, err: F.err.length, nums, tieneFicha: /Lo que se necesita y cómo usarlo/.test(h), tieneGente: /Gente, rendimiento y tiempo/.test(h), pasos: detalle85(o).pasos.length }; })()`);
  ok(r.tieneFicha && r.tieneGente && r.herr > 0 && r.conUso === r.herr && r.epp > 0 && r.jor > 0 && r.dias > 0 && r.antes > 0 && r.err > 0 && r.pasos >= 4, t + ': ' + r.herr + ' herramientas con su uso, ' + (r.jor ? r.jor.toFixed(1) : '—') + ' jornales, ' + r.dias + ' días con 3 personas, ' + r.pasos + ' pasos');
  ok(JSON.stringify(r.nums.filter(n => n !== '!')) === JSON.stringify(['1', '2', '3', '4', '5', '6', '7', '8']), t + ': secciones numeradas en orden (' + r.nums.join(' ') + ')');
  if (t === 'Trazado de surcos a curva de nivel') { const est = r.mat.find(m => /Estacas/.test(m[0])); ok(est && est[1] >= L.tot && est[1] <= L.tot * 1.12 + L.nS * 2, 'Trazado: ' + (est || [])[1] + ' estacas para ' + L.tot + ' sitios y ' + L.nS + ' surcos'); }
  if (t === 'Ahoyado') { const mo = r.mat.find(m => /orgánica/.test(m[0])); ok(mo && mo[1] === L.tot, 'Ahoyado: ' + (mo || [])[1] + ' kg de materia orgánica, 1 por hoyo'); }
}
const tz = J(`(() => { const o = { tipo: 'Trazado de surcos a curva de nivel', loteId: '${L.id}', area: ${L.ha} }; return detalle85(o).pasos.join(' '); })()`);
ok(/caballete/i.test(tz) && tz.includes(num(L.ds)) && /plomada/.test(tz) && /S01/.test(tz), 'El paso a paso del trazado usa la distancia del diseño (' + L.ds + ' m), el caballete con plomada y los códigos de surco');
function num(n) { return String(n).replace('.', ','); }
const pdf = J(`(() => { const calls = []; const R = new Proxy({}, { get: (o, k) => (...a) => { calls.push(k + ':' + (typeof a[0] === 'string' ? a[0] : a[1] || (a[0] && a[0].titulo) || '')); } }); pdfFicha132(R, { tipo: 'Ahoyado', loteId: '${L.id}', area: ${L.ha}, trabajadores: 2 }); return calls; })()`);
ok(pdf.some(c => /Lo que se necesita/.test(c)) && pdf.some(c => /cómo se usan/.test(c)) && pdf.some(c => /Gente, rendimiento/.test(c)), 'El PDF de la orden lleva la ficha técnica');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
