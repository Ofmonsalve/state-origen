import fs from 'fs'; import { JSDOM, VirtualConsole } from 'jsdom';
const [, , F, D] = process.argv; const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 200)));
const dom = new JSDOM(fs.readFileSync(F, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://127.0.0.1:8765/', virtualConsole: vc });
const w = dom.window; await new Promise(r => setTimeout(r, 2500)); w.__D = fs.readFileSync(D, 'utf8');
console.log(w.eval(`(() => { const out = []; const ok = (c, t) => out.push((c ? 'OK  ' : 'FALLA ') + t);
 aplicarEstado(JSON.parse(window.__D)); datosCargados = true; const ls = lotesFinca154(); const L1 = ls[0], L2 = ls[1];
 // 1. medir con GPS guarda cada punto con coordenada y altitud
 const f = fincas.find(x => x.id === L1.fincaId); const ref = f.geoRef || { lat: 6.3175, lon: -73.1027 };
 gps36('lote', L1.id); G36.pts = [[0,0,1968],[40,0,1972],[40,30,1979],[0,30,1975]].map(([x,y,a], i) => { const [la, lo] = desproyectar(x, y, refGeo(f.id, [[ref.lat, ref.lon]])); return { lat: la, lon: lo, alt: a, acc: 4 + i, t: Date.now() + i, n: 6 }; });
 const hist0 = (L1.formaHist || []).length; guardar36(); const P = puntosGPS155(L1); ok(P.length === 4 && P[2].alt === 1979 && P[0].lat && P[0].acc === 4, 'Medir guarda 4 puntos con latitud, longitud, altitud y precisión');
 ok(L1.forma.gps.desnivel === 11, 'Desnivel del lote: ' + L1.forma.gps.desnivel + ' m'); ok((f.gpsPuntos || []).filter(p => p.loteId === L1.id).length >= 4, 'La finca lleva el registro de puntos GPS');
 // 2. editor: abrir, mover el lote, deshacer, rehacer, guardar con historial
 abrirEditarLote155(L1.id); ok(!!document.querySelector('#ed155 #ed-cv'), 'Abre el editor con el plano');
 const x0 = ED.pts[0][0]; paso155('mover'); ED.pts = ED.pts.map(p => [p[0] + 5, p[1], p[2]]); deshacerED155(); ok(Math.abs(ED.pts[0][0] - x0) < 1e-9, 'Deshacer devuelve la forma'); rehacerED155(); ok(Math.abs(ED.pts[0][0] - x0 - 5) < 1e-9, 'Rehacer aplica de nuevo');
 const tr = traslape155(); ok(Array.isArray(tr), 'Calcula si se monta sobre otro lote: ' + tr.map(t => corto152(t.l) + ' ' + Math.round(t.m2) + ' m²').join(', '));
 // forzar traslape: poner L1 encima de L2
 const P2 = polLote155(L2); paso155('encima'); ED.pts = P2.map(p => [p[0] + 1, p[1] + 1, null]); const tr2 = traslape155(); ok(tr2.length && tr2[0].l.id === L2.id && tr2[0].m2 > 50, 'Detecta que quedó encima de ' + corto152(L2) + ': ' + Math.round(tr2[0] ? tr2[0].m2 : 0) + ' m²');
 ED.pts.splice(1, 0, [ED.pts[0][0] + 0.5, ED.pts[0][1] + 0.3, null]); ED.sel = 1; quitarEsq155(); ok(ED.pts.length === P2.length, 'Quitar una esquina');
 const pg = pegar155(P2[0][0] + 0.8, P2[0][1] + 0.4); ok(pg && Math.abs(pg[0] - P2[0][0]) < 1e-6, 'Una esquina a menos de 1,5 m se pega al vecino');
 // 3. pasar la medición a otro lote
 const formaL1 = L1.forma.pts.length; hacerPasarA155(L2.id); ok(L2.forma && L2.forma.pts.length === P2.length, 'La medición pasa a ' + corto152(L2) + ' y su forma vieja queda en el historial');
 ok(!L1.forma || L1.forma.fuente !== undefined, corto152(L1) + ' vuelve a su forma anterior o queda sin forma');
 // 4. guardar una corrección
 abrirEditarLote155(L2.id); paso155('mover'); ED.pts = ED.pts.map(p => [p[0] - 2, p[1], p[2]]); const nh = (L2.formaHist || []).length; guardarED155(); ok((L2.formaHist || []).length === nh + 1 && L2.forma.fuente.includes('corregida'), 'Guardar deja la forma anterior en el historial');
 ok(!document.getElementById('ed155'), 'Cierra al guardar');
 // 5. vistas
 abrirEditarLote155(L2.id); ED.tab = 'puntos'; pintarED155(); ED.tab = 'historial'; pintarED155(); ok(document.querySelectorAll('#ed155 .ed-hist article').length >= 1, 'Formas anteriores listadas'); cerrarED155(true);
 abrirEditarLote155(L1.id); ED.tab = 'puntos'; pintarED155(); cerrarED155(true);
 // 6. muestras con GPS
 GPS155.fix = { lat: 6.3, lon: -73.1, alt: 1970, acc: 5, t: Date.now() }; ok(gpsActual155() && gpsActual155().alt === 1970, 'Las muestras toman el punto GPS actual');
 // 7. entradas
 showView('finca'); return out.join('\\n'); })()`));
await new Promise(r => setTimeout(r, 600)); console.log('puertas', w.document.querySelectorAll('.ed-ent').length, w.document.querySelectorAll('.rz-ent').length); console.log('errs', errs.slice(0, 5)); process.exit(0);
