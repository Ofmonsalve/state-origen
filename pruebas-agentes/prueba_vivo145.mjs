// Prueba de la v145 (Finca en vivo). Uso: node prueba_vivo145.mjs ../src/state-origen-v145.html datos.json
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
ok(J(`!!VISTAS.vivo && AREAS27.find(a => a.k === 'cultivo').v[0] === 'vivo'`), 'Finca en vivo está en Finca, primera de Cultivo');
ev(`ir('hoy')`); await espera(500); ok(J(`!!document.querySelector('#vv-hoy .vv-hoy-in canvas')`), 'Hoy muestra la entrada a la finca en vivo con su mapa');
ev(`ir('vivo')`); await espera(800);
const V = J(`(() => { const r = document.getElementById('vv145-root'); return { map: !!r.querySelector('#vv-map canvas'), capas: r.querySelectorAll('.vv-layer').length, lotes: r.querySelectorAll('.vv-lt').length, dock: r.querySelectorAll('.vv-dock .vv-card').length, rail: r.querySelectorAll('.vv-rail .vv-card').length, chips: [...r.querySelectorAll('.vv-chip')].map(x => x.textContent.trim()), titulo: r.querySelector('.vv-title').textContent, tags: r.querySelectorAll('.vv-tag').length }; })()`);
console.log('vista', JSON.stringify(V));
ok(V.map && V.capas === 5 && V.lotes >= 1, 'Mapa con 5 capas y los lotes de la finca');
ok(V.dock === 4 && V.rail === 4, 'Cuatro tarjetas bajo el mapa y cuatro al lado');
const S = J(`(() => { const f = finca145(); const s = saludFinca145(f); return s ? { s: s.s, lotes: Object.keys(s.por), vars: s.vars.map(v => [v.t, +v.v.toFixed(2), Math.round(v.s)]) } : null; })()`);
console.log('sanidad', JSON.stringify(S));
ok(S && S.s >= 0 && S.s <= 100 && S.lotes.length === J(`lotes145(finca145()).length`), 'Índice de sanidad de 0 a 100 con todos los lotes');
const Tn = J(`tendencia145(finca145(), 'salud').length`); ok(Tn >= 2, 'La tendencia tiene ' + Tn + ' muestreos');
const K = J(`(() => { const k = cosecha145(finca145()); const an = k.an; const ids = lotes145(finca145()).map(l => l.id); const t = registros.filter(r => (r.fincaId === finca145().id || ids.includes(r.loteId)) && r.fecha.slice(0,4) === an).reduce((s, r) => s + n0(r.kg), 0); return { kg: k.kg, t, ult: k.ult, kgUlt: k.kgUlt }; })()`);
console.log('cosecha', JSON.stringify(K)); ok(Math.abs(K.kg - K.t) < 0.01, 'Los kilos de cosecha cuadran con los registros');
ok(J(`ordenes145(finca145()).length`) === J(`ordenes.filter(o => ['Programada','Emitida','En ejecución'].includes(o.estado)).length`), 'Órdenes abiertas cuadran');
ok(J(`(() => { const c = clima145(finca145()); return !!c && c.s30.length > 0; })()`), 'Clima de los últimos 30 días');
for (const c of ['salud', 'Broca', 'Roya', 'faltantes', 'foto']) { ev(`capa145('${c}')`); await espera(60); }
ok(!errores.filter(e => !/Not implemented|navigation/.test(e)).length, 'Las cinco capas se dibujan sin errores');
const l2 = J(`lotes145(finca145())[1] && lotes145(finca145())[1].id`);
if (l2) { ev(`lote145('${l2}')`); await espera(80); ok(J(`document.querySelector('#vv-lotes .vv-lt.on').dataset.l`) === l2 && J(`document.getElementById('vv-estres').textContent.includes(corto145(lotes.find(l => l.id === '${l2}')))`), 'Elegir otro lote cambia la selección y sus plantas muestreadas'); }
ev(`serie145('Broca')`); await espera(40); ok(J(`document.getElementById('vv-tend').textContent.includes('umbral')`), 'La tendencia de broca muestra el umbral');
ok(J(`(() => { const h = calor145(finca145(), lotes145(finca145())[0], 'Broca'); return !h || (h.cv.width > 2 && h.pts.length > 0); })()`), 'La capa de broca se interpola desde las plantas muestreadas');
ev(`zoom145(2); encuadrar145()`); ok(J(`VV145.z`) === 1, 'Acercar y encuadrar');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
