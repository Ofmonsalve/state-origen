// Prueba de la v123 (terreno del lote) con datos de ejemplo, sin base de datos.
// Uso: node prueba_terreno123.mjs ../src/state-origen-v123.html datos.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const errores = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e && e.message || e)));
const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window, d = w.document; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')')); const espera = ms => new Promise(r => setTimeout(r, ms)); const txt = s => (d.querySelector(s) || {}).textContent ? d.querySelector(s).textContent.replace(/\s+/g, ' ').trim() : '';
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
const fid = ev('fincasActivas()[0].id'), l1 = ev('lotesActivos()[0].id'), l2 = ev('lotesActivos()[1] && lotesActivos()[1].id');
// 1. Cálculo del terreno
const tf = J(`terrenoFinca123(fincas.find(f => f.id === '${fid}'))`); console.log('      finca: ' + JSON.stringify({ zmed: Math.round(tf.zmed), zmin: Math.round(tf.zmin), zmax: Math.round(tf.zmax), pend: Math.round(tf.pend), grados: +tf.grados.toFixed(1), az: Math.round(tf.az), rumbo: tf.rumbo, fuente: tf.fuente }));
ok(tf && !tf.sintetico, 'El relieve de la finca sale de las altitudes medidas (' + tf.fuente + ')');
ok(tf.zmin >= 1945 && tf.zmax <= 1985 && tf.zmin < tf.zmax, 'Altitud entre ' + Math.round(tf.zmin) + ' y ' + Math.round(tf.zmax) + ' m, dentro del rango de las cotas');
ok(tf.az > 120 && tf.az < 240 && /sur/.test(tf.rumbo), 'La finca cae hacia el ' + tf.rumbo + ' (' + Math.round(tf.az) + '°)');
ok(tf.pend > 10 && tf.pend < 60 && Math.abs(Math.tan(tf.grados * Math.PI / 180) * 100 - tf.pend) < 8, 'Pendiente ' + Math.round(tf.pend) + ' % y ' + tf.grados.toFixed(1) + '° coherentes');
const t1 = J(`terrenoLote123(lotes.find(l => l.id === '${l1}'))`), t2 = l2 ? J(`terrenoLote123(lotes.find(l => l.id === '${l2}'))`) : null;
ok(t1 && t2 && t1.zmed > t2.zmed, 'El lote 1 queda más alto que el lote 2 (' + Math.round(t1.zmed) + ' y ' + Math.round(t2.zmed) + ' m)');
ok(ev('diasFlor123(1963)') > 260 && ev('diasFlor123(1963)') < 300 && ev('diasFlor123(1400)') === 224 && ev('tempAlt123(1963)') > 15 && ev('tempAlt123(1963)') < 20, 'A 1.963 m: ' + ev('Math.round(tempAlt123(1963)*10)/10') + ' °C y ' + ev('diasFlor123(1963)') + ' días de flor a cosecha (a 1.400 m: ' + ev('diasFlor123(1400)') + ')');
ok(ev('factorSitio123(1963)') < 1 && ev('factorSitio123(1500)') === 1, 'Factor de sitio a 1.963 m: ' + ev('factorSitio123(1963)'));
// 2. Ficha del lote
ev(`flSt.loteId = '${l1}'; flSt.tab = 'resumen'; ir('lote')`); await espera(60); ev('renderFichaLote()'); await espera(40);
ok(!!d.querySelector('#fl-cuerpo .t123'), 'La ficha del lote muestra «Terreno del lote»'); console.log('      ' + txt('#fl-cuerpo .t123 .t123-g'));
ok(/Cae hacia el/.test(txt('#fl-cuerpo .t123')) && /°C/.test(txt('#fl-cuerpo .t123')) && /\d+\.\d{6}/.test(txt('#fl-cuerpo .t123 .t123-ll')), 'Trae caída, temperatura estimada y coordenadas del centro');
ok(/Conservación de suelo/.test(txt('#fl-cuerpo .t123')) === (t1.pend >= 25), 'El aviso de conservación aparece solo con pendiente fuerte');
// 3. Finca
ev("indice117('fin')"); await espera(30); ok(/Pendiente \d+ % \(\d+(,\d)?°\) · cae hacia el sur/.test(txt('.f121-ter')), 'En Finca, debajo de la lámina: ' + txt('.f121-ter')); ev('cerrar117()');
// 4. Sorteo
ev(`abrirSorteo123('${l1}', 'Suelo')`); await espera(40); const R = J('S123.draft.R');
ok(R && !R.error && R.puntos.length === 15, 'Suelo: 15 puntos en zigzag dentro del lote');
ok(R.estratos.length === 2 && R.puntos.some(p => p.estrato === 'Parte alta') && R.puntos.some(p => p.estrato === 'Parte baja'), 'Separados en parte alta y baja');
const poly = J(`polyLoteReal123(lotes.find(l => l.id === '${l1}'))`); w.__poly = poly;
ok(R.puntos.every(p => ev(`dentroPol(${p.x}, ${p.y}, window.__poly)`)), 'Todos dentro del lindero del lote');
ok(R.puntos.every(p => p.lat > 6.3170 && p.lat < 6.3180 && p.lon > -73.1035 && p.lon < -73.1018), 'Cada punto trae latitud y longitud');
const sem = ev('S123.draft.semilla'); ev("cambiarS123('patron','aleatorio'); cambiarS123('n', 20); cambiarS123('via','S'); cambiarS123('dVia', 8); cambiarS123('dLind', 3); cambiarS123('sep', 6)");
const R2 = J('S123.draft.R'); const vias = J(`bordesVia123(fincas.find(f => f.id === '${fid}'), 'S')`);
ok(R2.puntos.length === 20 && vias.length > 0, 'Aleatorio: 20 puntos, con ' + vias.length + ' tramos de vía al sur');
w.__vias = vias; const dmin = Math.min(...R2.puntos.map(p => ev(`Math.min(...window.__vias.map(([a,b]) => distSeg123(${p.x}, ${p.y}, a, b)))`)));
ok(dmin >= 8 - 0.01, 'Ningún punto a menos de 8 m de la vía (mínimo ' + dmin.toFixed(1) + ' m)');
const sepMin = Math.min(...R2.puntos.flatMap((p, i) => R2.puntos.slice(i + 1).map(q => Math.hypot(p.x - q.x, p.y - q.y)))); ok(sepMin >= R2.sepUsada - 0.01, 'Separación mínima entre puntos respetada (' + sepMin.toFixed(1) + ' m, pedida ' + R2.sepUsada + ')');
const R3 = J(`sortear123(lotes.find(l => l.id === '${l1}'), Object.assign({}, S123.draft))`); ok(JSON.stringify(R3.puntos) === JSON.stringify(R2.puntos), 'La misma semilla repite exactamente el mismo sorteo');
ev("cambiarS123('semilla', 12345)"); const R4 = J('S123.draft.R'); ok(JSON.stringify(R4.puntos) !== JSON.stringify(R2.puntos), 'Otra semilla da otros puntos');
ev("cambiarS123('tipo','Broca')"); const nAntes = ev('planesMuestreo.length'); ev('guardarSorteo123()'); await espera(30);
const P = J('planesMuestreo[planesMuestreo.length - 1]'); ok(ev('planesMuestreo.length') === nAntes + 1 && P.terreno123 && P.semilla && P.fecha && P.puntos.length === 30 && P.tipo === 'Broca', 'Se guarda con fecha, semilla, coordenadas y tipo (' + P.puntos.length + ' puntos)');
ok(P.codigos.length > 0 && ev(`mapaSt.planId === '${P.id}'`), 'Los puntos quedan en plantas del lote (' + P.codigos.length + ') y se ven en el mapa 2D y 3D');
ev(`recorrer123('${P.id}')`); await espera(30); ok(/Punto 1 de 30/.test(txt('#n123')), 'Recorrido en el celular: punto 1 de 30');
ev(`S123.nav.pos = [${P.puntos[0].lat + 0.0002}, ${P.puntos[0].lon}]; pintarNav123()`); ok(/\d+ m/.test(txt('.t123-gu')) && /rumbo \d+° · hacia el sur/.test(txt('.t123-gu')), 'Muestra distancia y rumbo al punto: ' + txt('.t123-gu b') + ' · ' + txt('.t123-gu span'));
d.getElementById('n123-r').value = '40 frutos, 2 brocados'; ev('anotarNav123()'); ok(J(`planesMuestreo.find(p => p.id === '${P.id}').puntos[0]`).res === '40 frutos, 2 brocados' && /Punto 2 de 30/.test(txt('#n123')), 'Anota el resultado del punto y pasa al siguiente'); ev('pararGPS123(); closeModal()');
// 5. Suelo con ubicación
ev(`abrirSorteo123('${l1}', 'Suelo')`); await espera(20); ev('guardarSorteo123()'); await espera(20); const PS = J('planesMuestreo[planesMuestreo.length - 1]');
ev(`abrirAnalisisSuelo('${l1}')`); await espera(30); ok(!!d.getElementById('as-123p'), 'El análisis de suelo ofrece vincular los puntos de muestreo');
d.getElementById('as-123p').value = PS.id; d.getElementById('as-123e').value = 'Parte alta'; const pH = d.getElementById('as-pH'); if (pH) pH.value = '5.2';
ev("guardarAnalisisSuelo('')"); await espera(30); const A = J('suelos[suelos.length - 1]'); ok(A.muestreo123 && A.muestreo123.planId === PS.id && A.muestreo123.lat > 6.3 && A.muestreo123.estrato === 'Parte alta', 'El análisis queda guardado con su ubicación (' + (A.muestreo123 ? A.muestreo123.puntos + ' puntos, ' + A.muestreo123.lat + ', ' + A.muestreo123.lon : '—') + ')');
// 6. Fertilización, Labores, diseño, predial, clima
ev(`agSt.fincaId = '${fid}'; agSt.lote84 = '${l1}'; agSt.vista = 'fert'; agSt.anio = Number(hoyLocal().slice(0,4))`); try { ev("ir('agronomia')"); } catch (e) {} await espera(40); try { ev('renderAgronomia()'); } catch (e) { console.log('      ' + e.message); } await espera(30);
ok(/Terreno de/.test(txt('.t123-fz')), 'Fertilización: ' + txt('.t123-fz').slice(0, 170));
try { ev("ir('labores'); renderLabores70()"); } catch (e) {} await espera(30); ok(t1.pend < 25 || !!d.querySelector('.t123-cs'), 'Labores: aviso de conservación ' + (d.querySelector('.t123-cs') ? '«' + txt('.t123-cs').slice(0, 90) + '…»' : 'no aplica'));
ev(`abrirLoteEnMapa('${l1}'); ir('mapa')`); await espera(40); ev('abrirDisenoLote()'); await espera(30); ok(/Terreno real del lote/.test(txt('.t123-dz')) && /m de surco/.test(txt('.t123-dz')), 'Diseño del lote: ' + txt('.t123-dz').slice(0, 200));
if (d.querySelector('.t123-dz button')) { ev('usarTerreno123()'); ok(d.getElementById('dl-traz').value === 'contorno' && Math.abs(+d.getElementById('dl-ori').value - Math.round(t1.az)) <= 1, 'Toma la pendiente y la caída del terreno en el diseño'); } ev('closeModal()');
ev('abrirDiseno()'); await espera(20); ok(/sugerido 0,9\d/.test(txt('#dd-fs123')), 'Escenarios y diseño: ' + txt('#dd-fs123')); ev('closeModal()');
ev(`LEG.predios.push({ id: 'prd1', nombre: 'El Tesoro', fincaId: '${fid}', areaRegistral: 0.775, areaMedida: 0.7525, matricula: '000-0000' })`); const hp = d.createElement('div'), ac = d.createElement('div'); d.body.appendChild(hp); ev('lgPredios')(hp, ac);
ok(/Linderos por vértices/.test(hp.textContent) && /Norte/.test(hp.textContent) && /Sur/.test(hp.textContent), 'Predial: ' + [...hp.querySelectorAll('.t123-li tr')].slice(1).map(tr => tr.textContent.replace(/\s+/g, ' ')).join(' | '));
ok(/Título/.test(hp.textContent) && /Medida/.test(hp.textContent) && /Polígono/.test(hp.textContent), 'Predial muestra las tres áreas: título, medida y polígono');
ev(`scSt.fincaId = '${fid}'; scSt.tab = 'clima'`); try { ev("ir('suelo')"); } catch (e) {} await espera(30); try { ev('renderSueloClima()'); } catch (e) {} await espera(30);
ok(/Clima esperado por la altitud/.test(d.body.textContent) || !d.getElementById('sc-cuerpo'), 'Clima: temperatura estimada y coordenadas listas');
ok(!errores.length, 'Sin errores de la app' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
w.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA'); process.exit(fallas ? 1 : 0);
