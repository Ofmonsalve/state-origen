// Prueba de la v165 (recibo leído y documento de venta). Uso: node prueba_ventas165.mjs ../index.html ../src/demo.json
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const [appPath, demoPath] = process.argv.slice(2);
let fallas = 0; const ok = (c, m) => { console.log((c ? 'PASA ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
const vc = new VirtualConsole(); const html = fs.readFileSync(appPath, 'utf8').replace(/<script src="https:\/\/[^"]+"><\/script>/g, '').replace(/<link[^>]+fonts[^>]+>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://local.prueba/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = m => { w.__alert = m; }; w.confirm = () => true; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; w.URL.createObjectURL = () => 'blob:x'; } });
const w = dom.window; const ev = c => w.eval(c); const J = c => JSON.parse(ev('JSON.stringify(' + c + ')')); const espera = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 300 && !ev('typeof datosCargados !== "undefined" && datosCargados'); i++) await espera(100);
w.__demo = JSON.parse(fs.readFileSync(demoPath, 'utf8')); ev('aplicarEstado(window.__demo); window.__DEMO__ = false');
ok(J(`APP_VERSION`) === '165', 'Versión 165');
ok(J(`[numero165('4.274.000','pesos'), numero165('$ 4.274.000,00','pesos'), numero165('17.096,8','pesos'), numero165('92,0','dec'), numero165('11.2','dec'), numero165('1.250','kg'), numero165('251,00','kg'), numero165('4 274 000','pesos')]`).join('|') === '4274000|4274000|17096.8|92|11.2|1250|251|4274000', 'Lee cifras con puntos, comas y espacios');
ok(J(`letras165(4362546)`) === 'cuatro millones trescientos sesenta y dos mil quinientos cuarenta y seis', 'Valor en letras: ' + J(`letras165(4362546)`));
ok(J(`[letras165(1000000), letras165(2021000), letras165(500000), letras165(121)]`).join('|') === 'un millón de|dos millones veintiún mil|quinientos mil|ciento veintiuno', 'Letras de millones, veintiún y ciento: ' + J(`[letras165(1000000), letras165(2021000), letras165(500000), letras165(121)]`).join('|'));
const L = ['COOPERATIVA DE CAFICULTORES', '(EJEMPLO)', 'NIT 890.000.001-1', 'LIQUIDACIÓN DE COMPRA DE CAFÉ', 'No. 0001-004318', 'Fecha: 30/12/2026  Hora: 10:42', 'Proveedor: OMAR FERNEY MONSALVE C.', 'Clase de café: PERGAMINO SECO',
  'Kilos brutos   252,40', 'Tara empaque (2 sacos)   1,40', 'Kilos netos   251,00', 'Humedad %   11,2', 'Factor de rendimiento   92,00', 'Precio base carga 125 kg   $ 2.137.000', 'Precio por kilo   $ 17.468', 'Valor bruto   $ 4.384.468', 'Retención fuente 0,5 %   $ 21.922', 'Cuota de fomento   $ 10.000', 'NETO A PAGAR   $ 4.352.546', 'Forma de pago: TRANSFERENCIA'];
w.__L = L.map(t => ({ t, c: 95 }));
const D = J(`(() => { const D = leerTexto165(window.__L); return Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v.v])); })()`);
console.log(JSON.stringify(D));
ok(D.kgNetos === 251 && D.kgBrutos === 252.4 && D.tara === 1.4 && D.precioKg === 17468 && D.valorBruto === 4384468 && D.retencion === 21922 && D.neto === 4352546 && D.descuentos === 10000, 'Del texto salen kilos, valor del kilo, bruto, retención, descuentos y neto');
ok(D.numero === '0001-004318' && D.fecha === '2026-12-30' && D.nitComprador === '890.000.001-1' && /COOPERATIVA DE CAFICULTORES \(EJEMPLO\)/.test(D.comprador) && D.humedad === 11.2 && D.factor === 92 && D.precioBaseCarga === 2137000, 'Número, fecha, comprador, NIT, humedad, factor y precio base');
const R1 = J(`(() => { const r = revisar165(leerTexto165(window.__L)); return { mal: r.chk.filter(c => c.estado === 'mal').length, okNeto: r.chk.some(c => c.estado === 'ok' && /el neto del recibo/.test(c.t)) }; })()`);
ok(R1.mal === 0 && R1.okNeto, 'Con la cuota de fomento como descuento, las cuentas del neto cuadran');
// sin la línea del descuento, el neto no cuadra y ofrece anotar la diferencia
w.__L2 = w.__L.filter(l => !/Cuota/.test(l.t));
const R2 = J(`(() => { const r = revisar165(leerTexto165(window.__L2)); const c = r.chk.find(c => c.estado === 'mal'); return c ? { t: c.t, acc: c.accion && c.accion.t } : null; })()`);
ok(R2 && /faltan \$10\.000/.test(R2.t) && /Anotar \$10\.000/.test(R2.acc), 'Si falta un descuento por leer, lo dice y ofrece anotarlo (' + (R2 && R2.acc) + ')');
// valor del kilo mal leído: kilos × kilo no da el bruto
w.__L3 = w.__L.map(l => /Precio por kilo/.test(l.t) ? { t: 'Precio por kilo   $ 17.408', c: 70 } : l);
ok(J(`revisar165(leerTexto165(window.__L3)).chk.some(c => c.estado === 'mal' && /quedó mal leído/.test(c.t))`), 'Si el valor del kilo quedó mal leído, la multiplicación lo delata');
// recibo repetido
ev(`ventas.push({ id: 'vx', fecha: '2026-12-30', kg: 251, precio: 17468, documento: 'Recibo 0001-004318', cobros: [] })`);
ok(J(`revisar165(leerTexto165(window.__L)).chk.some(c => c.estado === 'mal' && /Ya hay una venta con el recibo/.test(c.t))`), 'Avisa si el recibo ya se cargó');
ev(`ventas = ventas.filter(v => v.id !== 'vx')`);
// fecha futura y humedad fuera de rango
w.__L4 = w.__L.map(l => /Fecha/.test(l.t) ? { t: 'Fecha: 30/12/2030', c: 95 } : /Humedad/.test(l.t) ? { t: 'Humedad %   14,5', c: 95 } : l);
const R4 = J(`revisar165(leerTexto165(window.__L4)).chk.map(c => c.estado + ' ' + c.t)`);
ok(R4.some(t => /^mal .*posterior a hoy/.test(t)) && R4.some(t => /^ojo Humedad 14,5/.test(t)), 'Fecha futura bloquea y humedad fuera de rango pide revisar');
// coma perdida: 117 en humedad se toma como 11,7 pero pide revisar
w.__L5 = w.__L.map(l => /Humedad/.test(l.t) ? { t: 'Humedad %   117', c: 88 } : l);
ok(J(`(() => { const D = leerTexto165(window.__L5); const r = revisar165(D); return D.humedad.v === 11.7 && r.est.humedad === 'ojo'; })()`), 'Una coma que no se leyó queda marcada para revisar');
// dos lecturas: la IA confirma o difiere
const U = J(`(() => { const A = leerTexto165(window.__L5); const B = { humedad: { v: 11.2, src: 'IA', c: 85 }, kgNetos: { v: 251, src: 'IA', c: 85 } }; const D = Object.assign({}, A); const X = (function(){ return null; })(); return null; })()`);
// flujo completo con lectura simulada: revisión → venta guardada con las cifras exactas del recibo
ev(`window.__ocrPrueba165 = async () => ({ lineas: window.__L, conf: 95 }); window.__iaPrueba165 = async () => ({ no: 'sin_config' }); window.__ventasAntes = ventas.length;`);
ev(`(async () => { R165.D = leerTexto165(window.__L); R165.motor = 'ocr'; R165.img = null; R165.visto = true; pintarRevision165(); })()`); await espera(200);
ok(J(`!!document.querySelector('#modal-box .r165-cols') && document.querySelectorAll('#modal-box .r165-f').length >= 18`), 'La revisión muestra cada dato con su estado');
ev(`continuar165()`); await espera(300);
ok(J(`!!document.querySelector('#modal-box .r165-ban') && !document.querySelector('#modal-box .r165-cta') && document.getElementById('vt-doc').value === 'Recibo 0001-004318'`), 'El formulario de venta queda lleno con el recibo');
ev(`guardarVenta('')`); await espera(300);
const V = J(`(() => { const v = ventas[ventas.length - 1]; const x = valorVenta(v); return { n: ventas.length - window.__ventasAntes, kg: v.kg, bruto: Math.round(x.bruto), neto: Math.round(x.neto), ret: v.retencion, des: v.descuentos, ter: v.terceroId, num: v.recibo165 && v.recibo165.numero, hum: v.calidad165 && v.calidad165.humedad, fac: v.factor, cob: v.cobros && v.cobros[0] && v.cobros[0].valor }; })()`);
console.log(JSON.stringify(V));
ok(V.n === 1 && V.kg === 251 && V.bruto === 4384468 && V.neto === 4352546 && V.ret === 21922 && V.des === 10000 && V.cob === 4352546, 'La venta guarda las cifras exactas del recibo (bruto, retención, descuento, neto y cobro)');
ok(V.ter === 'te1' && V.num === '0001-004318' && V.hum === 11.2 && V.fac === 92, 'Queda ligada al comprador por su NIT, con número de recibo, humedad y factor');
// documento de venta
ok(J(`typeof docVenta165 === 'function' && DOCS161.some(d => d.id === 'docventa')`), 'Documento de venta en cada venta y en Reportes');
ok(J(`(() => { const h = document.documentElement.outerHTML; return h.includes('onclick="leerRecibo165()"') && h.includes("docVenta165('\${v.id}')"); })()`), 'Botones Leer recibo y Documento de venta en la pantalla de ventas');
console.log(fallas ? fallas + ' FALLAS' : 'TODO PASA'); process.exit(fallas ? 1 : 0);
