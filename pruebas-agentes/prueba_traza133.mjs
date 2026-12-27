// Prueba de la v133 (expediente de origen). Uso: node prueba_traza133.mjs ../src/state-origen-v133.html datos.json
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
const B = J(`(() => { const b = beneficios.slice().sort((a, c) => c.fecha.localeCompare(a.fecha)).find(b => registrosDeBeneficio(b).length > 3); const rs = registrosDeBeneficio(b); return { id: b.id, lote: b.loteId, f0: rs.map(r => r.fecha).sort()[0], n: rs.length, kgC: rs.reduce((s, r) => s + n0(r.kg), 0), ent: n0(b.kgEntrada), sal: n0(b.kgSalida) }; })()`);
ok(!!B.id, 'Bache con pesadas: ' + B.n + ' pesadas, ' + Math.round(B.kgC) + ' kg de cereza');
let E = J(`(() => { const E = expediente133('b', '${B.id}'); return { kgC: E.kgC, cc: E.cc, pases: E.pases.length, chk: E.chk.map(c => c.t + ':' + c.ok), pct: E.pct, geo: E.G.map(x => x.ll ? x.ll.length : 0) }; })()`);
ok(Math.abs(E.kgC - B.kgC) < 0.01 && E.pases >= 1, 'El expediente reúne las pesadas del bache en ' + E.pases + ' pases');
ok(Math.abs(E.cc - (B.ent || B.kgC) / B.sal) < 0.01, 'Factor de cereza a pergamino: ' + E.cc.toFixed(2));
ok(E.geo.every(n => n >= 3), 'Cada lote de origen con su polígono georreferenciado (' + E.geo.join(', ') + ' vértices)');
ok(E.chk.length === 13, '13 eslabones verificados, ' + Math.round(E.pct * 100) + ' % documentado');
// Carencia violada: fumigación con carencia de 30 días justo antes de la cosecha
ev(`labores.push({ id: 'lbX', loteId: '${B.lote}', fecha: sumarDias('${B.f0}', -5), tipo: 'Fumigación — control de plagas', carencia: 30, insumo: 'Insecticida' }); partidas.push({ id: 'ptX', codigo: 'PT-PRUEBA', fecha: '${B.f0}', tipo: 'Pergamino seco', beneficioIds: ['${B.id}'], humedad: 11.2 }); ventas.push({ id: 'vX', fecha: sumarDias('${B.f0}', 40), comprador: 'Tostadora', kg: ${B.sal}, precio: 1, partidas: [{ partidaId: 'ptX', kg: ${B.sal} }] }); if (typeof cataciones !== 'undefined') cataciones.push({ id: 'cX', partidaId: 'ptX', fecha: sumarDias('${B.f0}', 35), total: 86.25 });`);
E = J(`(() => { const E = expediente133('v', 'vX'); return { viol: E.viol.length, chk: Object.fromEntries(E.chk.map(c => [c.t, c.ok])), pct: E.pct, cat: E.cats.length, partes: E.O.parts.length }; })()`);
ok(E.viol === 1 && E.chk['Carencias de agroquímicos respetadas'] === false, 'Detecta cosecha dentro de la carencia de una fumigación');
ok(E.chk['Humedad del pergamino entre 10 y 12 %'] && E.chk['Lote comercial y venta vinculados'] && (E.cat ? E.chk['Catación'] : true), 'Venta con lote comercial, humedad en rango y catación');
ev(`abrirExpediente133('v', 'vX')`); let t = ev(`document.getElementById('modal-box').textContent`);
ok(/Expediente de origen/.test(t) && /La ruta de este café/.test(t) && /Balance de masas/.test(t) && /geolocalización/.test(t) && /pesadas dentro de la carencia/.test(t) && /Verificación de la cadena/.test(t), 'Pantalla del expediente con ruta, balance, origen, inocuidad y verificación');
const gj = J(`JSON.parse(geojson133(expediente133('v', 'vX')))`); const c0 = gj.features[0].geometry.coordinates[0];
ok(gj.type === 'FeatureCollection' && c0.length >= 4 && JSON.stringify(c0[0]) === JSON.stringify(c0[c0.length - 1]) && Math.abs(c0[0][1] - 6.3) < 0.2 && Math.abs(c0[0][0] + 73.1) < 0.2, 'GeoJSON cerrado en longitud, latitud cerca de la finca');
const pdf = J(`(() => { const calls = []; const o = window.InformePDF; window.jspdf = window.jspdf || {}; InformePDF = function () { return new Proxy({}, { get: (x, k) => (...a) => calls.push(k) }); }; try { pdfExpediente133('v', 'vX'); } finally { InformePDF = o; } return calls; })()`);
ok(pdf.includes('guardar') && pdf.filter(c => c === 'seccion').length === 5, 'Expediente en PDF con 5 secciones');
ev(`closeModal(); coSt.trazaVenta = 'vX'; coSt.trazaPartida = null; coSt.tab = 'traza'; ir('comercial'); renderComercial();`); ok(/Expediente de origen/.test(ev(`document.getElementById('co-cuerpo') ? document.getElementById('co-cuerpo').textContent : ''`)), 'Acceso desde Trazabilidad en Comercial');
ev(`abrirExpedientes133()`); ok(/PT-PRUEBA/.test(ev(`document.getElementById('modal-box').textContent`)), 'Lista de expedientes con ventas, lotes comerciales y baches');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
