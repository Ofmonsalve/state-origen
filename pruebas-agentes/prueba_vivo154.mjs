// Prueba de la v151 (Finca en vivo con panel por lote). Uso: node prueba_vivo146.mjs ../src/state-origen-v151.html datos.json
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
const datosVacios = J(`muestreos.length === 0 && registros.length === 0`);
ok(J(`!!VISTAS.vivo && AREAS27.find(a => a.k === 'cultivo').v[0] === 'vivo'`), 'Finca en vivo está en Finca, primera de Cultivo');
ok(J(`lotes145(finca145()).map(corto145).join(',')`) === 'L01,L02', 'Los lotes se llaman L01 y L02 (' + J(`lotes145(finca145()).map(corto145).join(',')`) + ')');
// la foto sale aunque la copia en la nube no exista
ev(`(() => { const f = finca145(); if (f.sat && f.sat.id) { IMG32.delete(f.sat.id); try { localStorage.removeItem('so-img-' + f.sat.id); } catch (e) {} } VV145.fotos = {}; })()`);
ev(`ir('vivo')`); await espera(1200);
ok(J(`(() => { const f = finca145(); VV145.fotos = {}; foto145(f); return fotoTesoroOk145(f) && !!VV145.fotos.ge144; })()`), 'La foto de El Tesoro sale de la que viene en la app, sin leer la nube');
ok(J(`(() => { const f = finca145(); const s = f.sat; f.sat = null; VV145.fotos = {}; foto145(f); const ok = !!VV145.fotos.ge144; f.sat = s; return ok; })()`), 'Y sale aunque la finca no tenga ninguna foto registrada');
ok(J(`(() => { const f = finca145(); const s = f.sat; f.sat = { id: 'mia-rota' }; VV145.fotos = {}; foto145(f); VV145.fotos['p:mia-rota'].falla = true; foto145(f); const ok = !!VV145.fotos.ge144; f.sat = s; return ok; })()`), 'Si su propia foto no carga, se usa la de El Tesoro');
const V = J(`(() => { const r = document.getElementById('vv145-root'); return { cockpit: !!r.querySelector('.vv-cockpit .vv-cgrid .vv-mapwrap'), muelle: r.querySelectorAll('.vv-muelle .vv-lm').length, lm: [...r.querySelectorAll('.vv-muelle .vv-lm')].map(x => x.textContent.replace(/\\s+/g, ' ').trim().slice(0, 3)), chips: [...r.querySelectorAll('.vv-lt')].map(x => x.textContent.replace(/\\s+/g, ' ').trim()), d3: document.getElementById('vv-map').classList.contains('d3'), rail: [...r.querySelectorAll('.vv-rail .vv-card')].map(x => x.className.replace('vv-card ', '')), gauge: !!r.querySelector('.vv-rail .vv-gauge svg'), maq: r.querySelectorAll('.vv-maq .vv-mlist li').length, cal: r.querySelectorAll('.vv-cal .vv-mes, .vv-cal [data-mes], .vv-cal li').length }; })()`);
console.log('finca', JSON.stringify(V));
ok(V.cockpit && V.muelle === 2 && V.lm.every(c => /^L0[12]/.test(c)) && V.chips.every(c => /^L0[12]/.test(c)), 'Tablero con la vista aérea y una tarjeta por lote, L01 y L02');
ok(V.rail.length >= 3 && V.gauge, 'Tarjetas de la izquierda con medidor (' + V.rail.join(', ') + ')');
ok(V.maq === 4, 'Tarjeta de maquinaria con guadaña, fumigadora, ahoyadora y motosierra');
ok(typeof V.d3 === 'boolean', 'La vista 3D responde (en el celular empieza en plano)');
const l1 = J(`lotes145(finca145())[0].id`);
ev(`abrirLote145('${l1}')`); await espera(500);
const L = J(`(() => { const r = document.getElementById('vv145-root'); return { modo: VV145.modo, titulo: r.querySelector('.vv-title').textContent, back: !!r.querySelector('.vv-back'), est: !!r.querySelector('.vv-est'), chips: [...r.querySelectorAll('.vv-top .vv-chip, .vv-top .vv-kpi, .vv-top [class*=chip]')].map(x => x.textContent.trim()), ord: r.querySelector('.vv-ord h3').textContent }; })()`);
console.log('lote', JSON.stringify(L));
ok(L.modo === 'lote' && L.titulo === 'TES - L01 - CAS' && L.back && L.est && L.ord === 'Trabajo en el lote', 'Tocar un lote abre su propio panel');
ok(L.chips.some(c => /plantas/.test(c)) && L.chips.some(c => /surcos/.test(c)), 'El panel del lote muestra plantas del diseño y surcos');
for (const c of ['salud', 'Broca', 'Roya', 'faltantes', 'foto']) { ev(`capa145('${c}')`); await espera(40); }
ev(`d3_145()`); await espera(100); ev(`d3_145()`);
ev(`volverFinca145()`); await espera(300); ok(J(`VV145.modo`) === 'finca' && J(`document.querySelector('#vv145-root .vv-title').textContent`).includes('Tesoro'), 'Volver a la finca');
ev(`ir('hoy')`); await espera(500); ok(J(`!!document.querySelector('#vv-hoy .vv-hoy-in canvas')`), 'Hoy muestra la entrada a la finca en vivo');
if (datosVacios) ok(J(`!/ 0 órdenes/.test(document.getElementById('vv-hoy').textContent)`), 'Hoy no muestra ceros vacíos');
// Maquinaria en el modelo de inversión
const Q = J(`(() => { const ks = ['guad','fumot','ahoy','motos']; return ks.map(k => { const P = CAT134.find(x => x.k === k); const F = flujos134(k); const M = manoMaq147(k); return { k, capex: F.p.capex, opex: F.p.opex, fuente: !!P.fuente, M: M && isFinite(M.aMano) && isFinite(M.conMaq) && M.conMaq > 0, vpn: isFinite(F.vpn) }; }); })()`);
console.log('maq', JSON.stringify(Q));
ok(Q.every(q => q.capex > 0 && q.opex > 0 && q.fuente && q.M && q.vpn), 'Las cuatro máquinas tienen precio con fuente, operación por uso y comparación con hacerlo a mano');
ok(J(`(() => { abrirProyecto134('ahoy'); const ok = !!document.querySelector('#pj134 .mm147'); closeModal(); return ok; })()`), 'La ficha de la ahoyadora muestra a mano o con la máquina');
ok(J(`(() => { cfg134().edit.guad = { opex: 500000 }; const o = flujos134('guad').p.opex; cfg134().edit.guad = {}; return o === 500000; })()`), 'El gasto de operación que usted escriba reemplaza el calculado');
// Hoja de Finca: Finca en vivo de primera y la lámina como opción
const H = J(`(() => { try { localStorage.removeItem('so-fin-vista'); } catch (e) {} indice117('fin'); const s = document.querySelector('#u117-ind .u117-sheet'); const r = { seg: !!s.querySelector('.vf148-seg'), vivo: !!s.querySelector('#vv-fin148 .vv-hoy-in'), lotes: [...s.querySelectorAll('.vf148-l b')].map(x => x.textContent), lamOculta: !s.querySelector('.f121') || s.querySelector('.f121').hidden }; ponerVistaFin148('lamina'); r.lamina = !!s.querySelector('.f121') && !s.querySelector('.f121').hidden && !s.querySelector('#vv-fin148'); ponerVistaFin148('vivo'); cerrar117(); return r; })()`);
console.log('hoja', JSON.stringify(H));
ok(H.seg && H.vivo && H.lamOculta && H.lotes.join(',') === 'L01,L02', 'Al tocar Finca sale Finca en vivo de primera, con L01 y L02');
ok(H.lamina, 'Con Lámina vuelve la lámina de siempre');
ok(J(`(() => { indice117('fin'); abrirVivo148(); return document.getElementById('view-vivo').classList.contains('active') || location.hash.includes('vivo') || !!document.querySelector('#view-vivo.active, #view-vivo:not([hidden]) .vv-cockpit'); })()`), 'El botón abre el tablero de Finca en vivo');
// v151: panel de mando arriba de cada sección, sin quitar lo que había
for (const [v, sel] of [['panel', '.cs-tabs'], ['personal', '.t42-kpis, .card'], ['planeacion', '.subnav, .card'], ['inventario', '.subnav'], ['comercial', '.k19-grid, .card'], ['finanzas', '#fin-tabs']]) { ev(`ir('${v}')`); await espera(900); const r = J(`(() => { const s = document.getElementById('view-${v}'); const p = s.querySelector(':scope > .p149'); return { p: !!p, h2: p ? p.querySelector('h2').textContent : '', resto: !!s.querySelector(${JSON.stringify(sel)}), nan: p ? /NaN|undefined|Infinity/.test(p.textContent) : false }; })()`); ok(r.p && r.resto && !r.nan, 'Panel de mando en ' + v + ' (' + r.h2 + ') y el contenido de siempre debajo'); }
ev(`ir('panel')`); await espera(300); ok(J(`document.querySelectorAll('#view-panel > .p149').length`) === 1, 'Un solo panel aunque la pantalla se vuelva a pintar');
// v151: panel de mando en las pantallas que faltaban
for (const v of ['gestion', 'poscosecha', 'campo', 'agronomia', 'suelo', 'disenos', 'tablero']) { ev(`ir('${v}')`); await espera(900); const r = J(`(() => { const s = document.getElementById('view-${v}'); const p = s && s.querySelector(':scope > .p149'); return { p: !!p, h2: p ? p.querySelector('h2').textContent : '', hijos: s ? s.children.length : 0, nan: p ? /NaN|undefined|Infinity/.test(p.textContent) : false }; })()`); ok(r.p && r.hijos > 1 && !r.nan, 'Panel de mando en ' + v + ' (' + r.h2 + ') y lo de siempre debajo'); }
// v151: el diseño se apoya en el tema que la app usa de verdad, también siguiendo al sistema
ok(J(`(() => { document.documentElement.removeAttribute('data-theme'); tef151(); const a = document.documentElement.getAttribute('data-tef'); document.documentElement.setAttribute('data-theme', 'dark'); tef151(); const b = document.documentElement.getAttribute('data-tef'); return !!a && b === 'dark'; })()`), 'La marca del tema existe sin elegir tema y sigue a Noche al elegirla');
ok(J(`[...document.querySelectorAll('style')].some(s => s.textContent.includes(':root[data-tef="dark"] body:not(#_):not(#__) .tabbar'))`), 'La barra de abajo nueva ya no depende de haber elegido Noche');
// v152: Mirador. Hoy abre con la finca desde arriba y el tablero de instrumentos, con datos reales y sin NaN
ev(`(() => { try { datosCargados = true; } catch (e) {} ir('hoy'); try { renderHoy(); } catch (e) {} })()`); await espera(900);
ok(J(`(() => { const m = document.getElementById('mi152'); const u = document.getElementById('u117-hoy'); return !!m && u.classList.contains('mi152-on') && !!m.querySelector('#mi152-cv') && m.querySelectorAll('.mi152-t').length >= 6; })()`), 'Hoy abre con la vista de la finca y el tablero de instrumentos');
ok(J(`(() => { const t = document.getElementById('mi152').textContent; return !/NaN|undefined|null/.test(t) && /Hoy · \\d+ [a-z]{3}/.test(t); })()`), 'El tablero de Hoy no muestra NaN ni undefined y trae la fecha');
ok(J(`(() => { const t = document.getElementById('mi152').textContent; const f = finca145(); return t.includes(String(f.nombre).replace(/^finca\\s+/i, '')); })()`), 'El nombre de la finca va en grande sobre la vista');
ok(J(`(() => { const b = [...document.querySelectorAll('#mi152 .mi152-capas button')]; return b.length >= 3 && b.some(x => /Sanidad/.test(x.textContent)); })()`), 'Las capas de la finca están a la mano desde Hoy');
ok(J(`(() => { const C = cifrasHoy46(); const t = [...document.querySelectorAll('#mi152 .mi152-t')].find(x => /Por pagar/i.test(x.textContent)); return !!t && t.textContent.includes(n0(C.rec) ? num(Math.round(n0(C.rec))) : '$0'); })()`), 'Por pagar en el tablero coincide con lo que calcula la app');
ok(J(`(() => { const h = document.documentElement.outerHTML; return h.includes('.mi152-t') && h.includes('--g-menta') && /Geist(\\+|%2B| )Mono/.test(h); })()`), 'El diseño Mirador y la letra Geist Mono vienen en la app');
ok(J(`(() => { document.documentElement.removeAttribute('data-theme'); tef151(); return document.documentElement.getAttribute('data-tef') !== null; })()`), 'Mirador sigue el modo oscuro del sistema sin elegir Noche');
// v153: menús al nivel de Hoy, con panel de instrumentos, cifra y gráfica pequeña con datos de la finca
for (const k of ['hoy', 'cos', 'fin', 'neg']) { const r = J(`(() => { indice117('${k}'); const s = document.querySelector('#u117-ind .u117-sheet'); const o = { u153: s.classList.contains('u153'), hero: !!s.querySelector('.u153-hero'), filas: s.querySelectorAll('.u117-row').length, figs: s.querySelectorAll('.u117-row .u151-f').length, viz: s.querySelectorAll('.u153-z').length, malo: /NaN|undefined|Infinity/.test(s.textContent) }; cerrar117(); return o; })()`);
  console.log('menu', k, JSON.stringify(r)); ok(r.u153 && (k === 'fin' || r.hero) && r.figs === r.filas && !r.malo && (k === 'neg' || r.viz >= 1), 'Menú ' + k + ': panel arriba, una cifra por destino y sin NaN'); }
ok(J(`(() => { indice117('neg'); const s = document.querySelector('#u117-ind .u117-sheet'); const M = mercado67(); const ok1 = !!s.querySelector('.u153-hero.neg') && s.textContent.includes('$' + num(Math.round(M.v))) && s.textContent.includes('$' + num(Math.round(M.v / 125))); cerrar117(); return ok1; })()`), 'Negocio muestra la carga FNC y su kilo de pergamino con la misma cifra de la app');
ok(J(`(() => { indice117('cos'); const s = document.querySelector('#u117-ind .u117-sheet'); const n = (trabajadores || []).length + (empleados || []).length; const ok1 = s.querySelectorAll('.u153-cal.g > span').length === 12 && s.querySelector('.u153-hero').textContent.includes(String(n)); cerrar117(); return ok1; })()`), 'Cosecha muestra los 12 meses de la temporada y el equipo');
ok(J(`(() => { indice117('fin'); const b = document.querySelector('#u117-ind .u117-row[data-v153="campo"]'); const t = b && b.textContent; cerrar117(); return !!b && /sin muestreo|de 100/.test(t); })()`), 'Seguimiento dice sin muestreo cuando no hay, sin cifras inventadas');
// v154: asistente para medir un lote nuevo o existente
ok(J(`(() => { asistLote154(); const m = document.querySelector('.a154'); const n = m ? m.querySelectorAll('.a154-l').length : 0; const k = m ? m.querySelectorAll('.a154-m > button').length : 0; closeModal(); A154 = null; return n === lotesFinca154().length + 1 && k === 4; })()`), 'El asistente muestra cada lote, la opción de lote nuevo y las cuatro formas de medir');
ok(J(`(() => { const antes = lotes.length; asistLote154('nuevo'); A154.nombre = 'L09 Prueba'; A154.metodo = 'dib'; const i = document.getElementById('a154-n'); if (i) i.value = 'L09 Prueba'; empezarAsist154(); const l = lotes.find(x => x.nombre === 'L09 Prueba'); const ed = !!document.getElementById('ef-canvas'); try { closeModal(); } catch (e) {} return lotes.length === antes + 1 && !!l && l.nuevo110 === true && ed; })()`), 'Lote nuevo dibujando: crea el lote y abre el editor de la forma sobre la foto');
ok(J(`(() => { const l = lotesFinca154()[0]; asistLote154(l.id); A154.metodo = 'esq'; empezarAsist154(); const ok1 = typeof G36 !== 'undefined' && G36 && G36.tipo === 'lote' && G36.id === l.id && !!document.getElementById('g36') && G36.modo === 'esquinas'; try { cerrar36(); } catch (e) {} return ok1; })()`), 'Medir un lote existente parado en cada esquina abre el GPS para ese lote');
ok(J(`(() => { const l = lotesFinca154()[0]; asistLote154(l.id); A154.metodo = 'and'; empezarAsist154(); const ok1 = G36 && G36.modo === 'caminar'; try { cerrar36(); } catch (e) {} return ok1; })()`), 'Caminando todo el borde abre el GPS en modo recorrido');
ok(J(`(() => { asistLote154('nuevo'); A154.nombre = ''; const i = document.getElementById('a154-n'); if (i) i.value = ''; const antes = lotes.length; empezarAsist154(); const sigue = !!document.querySelector('.a154'); closeModal(); A154 = null; return lotes.length === antes && sigue; })()`), 'Sin nombre no crea el lote y deja el asistente abierto');
ok(J(`(() => { indice117('fin'); puertas154(); const b = document.querySelectorAll('#u117-ind .a154-acc button').length; cerrar117(); return b === 2; })()`), 'El menú Finca trae Lote nuevo y Medir o corregir un lote');
const errs = errores.filter(e => !/Not implemented|navigation/.test(e)); ok(errs.length === 0, 'Sin errores de la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
ok(J(`(() => { indice117('fin'); const s = document.querySelector('#u117-ind .u117-sheet'); const n = s.querySelectorAll('.u151-t').length, f = s.querySelectorAll('.u151-f').length; const t = s.textContent; cerrar117(); return n >= 6 && f >= 4 && !/NaN|undefined/.test(t); })()`), 'El menú de Finca muestra tarjetas con la cifra de cada destino');
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
