// Prueba de la v137 (plano aplicado solo y mapa realista). Uso: node prueba_mapa137.mjs ../src/state-origen-v137.html datos.json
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
const espera2 = ms => new Promise(r => setTimeout(r, ms));
// 1) El Tesoro sin el plano: la app lo aplica sola
ev(`(() => { const f = fincaTesoro136(); f.forma = { pts: [[0,0,null],[40,0,null],[40,40,null],[0,40,null]], fuente: 'trazado anterior' }; delete f.plano137; lotes.filter(l => l.fincaId === f.id).forEach(l => { l.forma = { pts: [[0,0,null],[20,0,null],[20,20,null]] }; }); })()`);
const antes = J(`lotes.filter(l => l.fincaId === fincaTesoro136().id && activo(l)).map(l => l.nombre)`);
ok(J('aplicarPlanoTesoro137(true)') === true, 'Aplica el plano solo cuando falta');
const F = J(`(() => { const f = fincaTesoro136(); return { n: f.forma.pts.length, fu: f.forma.fuente, cotas: f.forma.pts.filter(p => p[2] != null).length, area: Math.round(areaPoligono(f.forma.pts.map(p => [p[0], p[1]]))), geo: f.geoRef, alt: f.altitud, antes: !!(f.plano137 && f.plano137.antes.forma), lotes: f.plano137.lotes }; })()`);
ok(F.n === 22 && F.cotas === 5 && Math.abs(F.area - 7524) < 60 && F.geo && Math.abs(F.geo.lat - 6.3175) < 0.001, 'Lindero de 22 puntos con 5 cotas, ' + F.area + ' m², georreferenciado');
ok(F.antes, 'Guarda el trazado anterior para volver a él');
const LS = J(`lotes.filter(l => l.fincaId === fincaTesoro136().id && activo(l) && l.forma && l.forma.pts.length > 3).map(l => [l.nombre, l.hectareas])`); ok(LS.length >= 2 || antes.length < 2, 'Lotes con la forma del plano: ' + LS.map(x => x.join(' ')).join(', '));
ok(J('aplicarPlanoTesoro137(true)') === false, 'No lo vuelve a aplicar si ya está');
ok(J(`lotes.filter(l => l.fincaId === fincaTesoro136().id).length`) === J(`lotes.filter(l => l.fincaId === fincaTesoro136().id).length`) && J(`lotes.filter(l => l.fincaId === fincaTesoro136().id && activo(l)).map(l => l.nombre)`).length === antes.length, 'No crea lotes de más');
// 2) Mapa realista en Finca › Maqueta
ev(`mapaSt.fincaId = fincaTesoro136().id; mapaSt.modo = 'finca'; delete mapaSt.real137; ir('mapa'); renderMapa();`);
const R = J(`(() => { const o = document.getElementById('mq137'); const i = o && o.querySelector('iframe'); return { o: !!o, on: document.getElementById('mapa-wrap').classList.contains('mq137-on'), sb: i && i.getAttribute('sandbox'), emb: i && /window.__EMB__=\\{"embed":true/.test(i.srcdoc), lotes: i && (i.srcdoc.match(/"ll":\\[/g) || []).length, t: !!document.getElementById('mq137-t') }; })()`);
ok(R.o && R.on && R.sb === 'allow-scripts' && R.emb && R.t, 'La finca se ve realista dentro del mapa, sin tocar botones');
ok(R.lotes >= 2, 'Los lotes van al mapa realista con sus coordenadas: ' + R.lotes);
const k1 = J('mq137.key'); ev(`mapaSt.modo = 'lote'; mapaSt.loteId = lotes.find(l => l.fincaId === fincaTesoro136().id && activo(l)).id; renderMapa();`); ok(J('mq137.key') === k1 && J('mq137.foco') === J('mapaSt.loteId'), 'Al elegir un lote la cámara va al lote sin recargar el mapa');
ev(`vistaReal137(false)`); ok(!J(`document.getElementById('mapa-wrap').classList.contains('mq137-on')`), 'Capas de datos vuelve al mapa de datos');
ev(`vistaReal137(true)`); ok(J(`document.getElementById('mapa-wrap').classList.contains('mq137-on')`), 'Realista vuelve a la maqueta');
ev(`abrirMaqueta136()`); ok(J(`/"embed":false/.test(document.querySelector('#mq136-o iframe').srcdoc)`), 'Pantalla completa con los lotes'); ev(`cerrarMaqueta136()`);
// 3) Volver al trazado anterior
ev(`volverTrazado137()`); ok(J(`fincaTesoro136().forma.pts.length`) === 4 && J(`aplicarPlanoTesoro137(true)`) === false, 'Volver al trazado anterior respeta la decisión y no reaplica');
// 4) La página embebida: cálculo de coordenadas
const hE = J(`html137(true, null)`); ok(/LL2XY/.test(hE) && /foco137/.test(hE) && /body\.emb header/.test(hE), 'La maqueta embebida trae lotes, foco y modo compacto');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
