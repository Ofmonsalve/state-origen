// v105: imagen satelital, perfil del terreno y capas Kg/ha y Costo/ha. Nube congelada, alert/confirm bloqueados, lienzo simulado.
const fs = require('fs');
const { JSDOM } = require('jsdom');
let html = fs.readFileSync(__dirname + '/' + (process.argv[2] || 'state-origen-v105.html'), 'utf8');
html = html.replace(/<script src="https:\/\/cdnjs[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const deepFreeze = o => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
function crearNube(store) {
  const subs = [];
  const snapDoc = p => ({ exists: p in store, data: () => p in store ? deepFreeze(JSON.parse(JSON.stringify(store[p]))) : undefined });
  const snapCol = c => { const docs = Object.keys(store).filter(k => k.startsWith(c + '/')).map(k => ({ id: k, data: () => deepFreeze(JSON.parse(JSON.stringify(store[k]))) })); return { empty: !docs.length, docs }; };
  return {
    doc: p => ({ get: async () => snapDoc(p), set: async d => { store[p] = JSON.parse(JSON.stringify(d)); setTimeout(() => subs.forEach(s => s()), 0); }, delete: async () => { delete store[p]; }, onSnapshot: fn => { subs.push(() => fn(snapDoc(p))); fn(snapDoc(p)); return () => {}; } }),
    collection: c => ({ get: async () => snapCol(c), onSnapshot: fn => { subs.push(() => fn(snapCol(c))); fn(snapCol(c)); return () => {}; } }),
  };
}
function ctx2d(canvas, log) {
  const t = { canvas, measureText: s => ({ width: String(s).length * 6 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({}), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }), drawImage: () => log.push('drawImage') };
  return new Proxy(t, { get: (o, k) => k in o ? o[k] : (typeof k === 'string' ? () => {} : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
async function abrir(store) {
  const errores = [], log = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/',
    beforeParse(w) {
      w.alert = () => {}; w.confirm = () => false; w.prompt = () => null;
      const nube = crearNube(store);
      w.claude = { use: async n => n === 'db' ? nube : null };
      w.addEventListener('error', e => errores.push(e.message));
      w.HTMLCanvasElement.prototype.getContext = function () { return this.id === 'mapa-canvas' ? (this._c || (this._c = ctx2d(this, log))) : null; };
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
      w.Element.prototype.scrollIntoView = function () {}; w.scrollTo = () => {};
      w.Image = class { set src(v) { this._s = v; setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } };
    } });
  await new Promise(r => setTimeout(r, 400));
  return { w: dom.window, d: dom.window.document, errores, log };
}
const tick = (ms = 60) => new Promise(r => setTimeout(r, ms));
const ok = (c, m) => { if (!c) { console.error('✗ FALLA: ' + m); process.exitCode = 1; } else console.log('✓ ' + m); };
const hoy = (() => { const x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); })();
(async () => {
  const sq = (x0, y0, x1, y1) => [[x0, y0, 1980 - y0 / 4], [x1, y0, 1980 - y0 / 4], [x1, y1, 1980 - y1 / 4], [x0, y1, 1980 - y1 / 4]];
  const store = {
    'datos/maestros': { fincas: [{ id: 'f1', nombre: 'El Tesoro', altitud: '1970', geoRef: { lat: 6.3405, lon: -73.1205 }, sat: { id: 'sat-f1-x', n: 6.3412, w: -73.1215, s: 6.3398, e: -73.1195, t: hoy } }],
      variedades: [{ id: 'v1', nombre: 'Castillo' }],
      lotes: [{ id: 'l1', fincaId: 'f1', nombre: 'Lote Alto', variedadId: 'v1', hectareas: '0.4', forma: { pts: sq(-60, 0, 0, 60), fuente: 'archivo' } }, { id: 'l2', fincaId: 'f1', nombre: 'Lote Bajo', variedadId: 'v1', hectareas: '0.4', forma: { pts: sq(0, -60, 60, 0), fuente: 'archivo' } }],
      bloques: [], trabajadores: [], empleados: [] },
    'img32/sat-f1-x': { d: 'data:image/jpeg;base64,AAAA', t: hoy },
    ['registros/' + hoy.slice(0, 7)]: { items: [] },
  };
  const { w, d, errores, log } = await abrir(store);
  w.eval("ir('mapa')"); await tick(); w.eval("mapaModo('finca')"); await tick(120);
  const info = d.getElementById('mp-lote-info').textContent;
  ok(info.includes('Cambiar imagen satelital') && info.includes('Perfil del terreno'), 'panel de la finca con imagen satelital y perfil');
  ok(!d.getElementById('mp105-sat').hidden, 'botón SAT visible cuando la finca tiene imagen');
  w.eval('dibujarMapa()'); await tick(80);
  ok(log.includes('drawImage'), 'la imagen satelital se dibuja bajo los lotes');
  const n0 = log.length; d.getElementById('mp105-sat').click(); await tick();
  ok(d.getElementById('mp105-sat').getAttribute('aria-pressed') === 'false' && !log.slice(n0).includes('drawImage'), 'SAT oculta la imagen');
  d.getElementById('mp105-sat').click(); await tick();
  // perfil
  [...d.querySelectorAll('#mp-lote-info button')].find(b => b.textContent.includes('Perfil del terreno')).click(); await tick();
  ok(d.getElementById('mp105-perfil').textContent.includes('punto inicial'), 'perfil pide el punto inicial');
  const cv = d.getElementById('mapa-canvas');
  const toque = (x, y) => { for (const t of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(t, { bubbles: true, clientX: x, clientY: y }); e.pointerId = 1; cv.dispatchEvent(e); } };
  w.Element.prototype.setPointerCapture = () => {};
  toque(150, 120); await tick();
  ok(d.getElementById('mp105-perfil').textContent.includes('punto final'), 'pide el punto final');
  ok(w.eval("mapaSt.modo") === 'finca', 'el toque no abre el lote mientras se traza el perfil');
  toque(450, 330); await tick(80);
  const pf = d.getElementById('mp105-perfil').textContent;
  ok(/desnivel \d+ m/.test(pf) && /máxima \d+%/.test(pf) && d.querySelector('#mp105-perfil svg polyline'), 'perfil con desnivel, pendientes y gráfica: ' + pf.split('Nuevo')[0].replace('Perfil del terreno', '').trim());
  const D = w.eval('perfilDatos105()');
  ok(D && D.zmax > D.zmin && D.tramos.some(t => t.lote), 'el corte lee el relieve y cruza lotes: ' + D.tramos.filter(t => t.lote).map(t => t.lote).join(', '));
  [...d.querySelectorAll('#mp105-perfil button')].find(b => b.textContent === 'Cerrar').click(); await tick();
  ok(d.getElementById('mp105-perfil').hidden && w.eval('mapaSt.perfil') === null, 'cerrar el perfil');
  // capas
  ok([...d.querySelectorAll('#mp-capas button')].some(b => b.textContent === 'Kg/ha'), 'capa Kg/ha en la vista de finca');
  w.eval("registros.push({ id: 'r1', loteId: 'l1', fecha: '" + hoy + "', kg: 200 }, { id: 'r2', loteId: 'l2', fecha: '" + hoy + "', kg: 80 })");
  w.eval("mapaCapa('kgha')"); await tick();
  const lg = d.getElementById('mp-leyenda').textContent;
  ok(/kg\/ha/.test(lg) && lg.includes('Café cereza'), 'leyenda de Kg/ha: ' + lg);
  const P = w.eval("JSON.stringify(prod105('f1').map(p => [p.l.nombre, Math.round(p.kgha)]))");
  ok(P.includes('Lote Alto') && /\["Lote Alto",(\d+)\]/.exec(P)[1] > 0, 'kg/ha por lote: ' + P);
  w.eval("mapaCapa('costoha')"); await tick();
  ok(d.getElementById('mp-leyenda').textContent.includes('costos'), 'capa Costo/ha sin costos muestra el aviso');
  w.eval("abrirLoteEnMapa('l1')"); await tick();
  ok(![...d.querySelectorAll('#mp-capas button')].some(b => b.textContent === 'Kg/ha') && w.eval('mapaSt.capa') === 'estructura', 'en la vista de lote no aparecen las capas por hectárea');
  // imagen satelital: validación y quitar
  w.eval("mapaModo('finca')"); await tick();
  w.eval('abrirSatelital105()'); await tick();
  d.getElementById('s105-n').value = '6.33'; d.getElementById('s105-s').value = '6.34';
  await w.eval('guardarSatelital105()'); await tick();
  ok(d.getElementById('s105-msg').textContent.includes('Revise'), 'coordenadas invertidas rechazadas');
  w.eval('quitarSatelital105()'); await tick(80);
  ok(!w.eval("fincas[0].sat") && d.getElementById('mp105-sat').hidden, 'quitar la imagen satelital');
  ok(errores.length === 0, 'sin errores de script ' + errores.join(' | '));
  process.exit();
})();
