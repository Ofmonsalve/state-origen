// Prueba del clima automático (agentes/clima.mjs) sin red ni Firebase: una fuente falsa con la forma de Open-Meteo
// y una base en memoria. Revisa horas, resúmenes del día, normal, que no se toque la colección «clima» de la app,
// que repetir una corrida no duplique nada y que cada documento quede lejos de los límites de Firestore.
// Uso: node prueba_clima.mjs
import assert from 'node:assert/strict';
import * as C from '../agentes/clima.mjs';

const HORAS = [], uso = { pedidos: [] };
function serie(desde, hasta, vars, desfase = 0) {
  const time = []; const d0 = new Date(desde + 'T00:00:00Z'), d1 = new Date(hasta + 'T23:00:00Z');
  for (let t = d0.getTime(); t <= d1.getTime(); t += 3600e3) time.push(new Date(t).toISOString().slice(0, 16));
  const h = { time };
  for (const v of vars) h[v] = time.map((iso, i) => { const hr = +iso.slice(11, 13), doy = i / 24;
    const temp = 18 + desfase + 5 * Math.sin((hr - 9) / 24 * 2 * Math.PI) + 0.8 * Math.sin(doy / 365 * 2 * Math.PI);
    switch (v) {
      case 'temperature_2m': return Math.round(temp * 10) / 10;
      case 'relative_humidity_2m': return Math.round(Math.min(100, 85 - 12 * Math.sin((hr - 9) / 24 * 2 * Math.PI)));
      case 'dew_point_2m': return Math.round((temp - 3) * 10) / 10;
      case 'precipitation': return hr >= 14 && hr <= 16 && (i / 24 | 0) % 3 === 0 ? 2.4 : 0;
      case 'shortwave_radiation': return hr >= 6 && hr <= 18 ? Math.round(700 * Math.sin((hr - 6) / 12 * Math.PI)) : 0;
      case 'direct_radiation': return hr >= 6 && hr <= 18 ? Math.round(400 * Math.sin((hr - 6) / 12 * Math.PI)) : 0;
      case 'diffuse_radiation': return hr >= 6 && hr <= 18 ? Math.round(300 * Math.sin((hr - 6) / 12 * Math.PI)) : 0;
      case 'sunshine_duration': return hr >= 7 && hr <= 16 ? 2400 : 0;
      case 'et0_fao_evapotranspiration': return hr >= 6 && hr <= 18 ? 0.25 : 0.01;
      case 'vapour_pressure_deficit': return 0.4;
      case 'wind_speed_10m': return 6 + (hr % 5);
      case 'wind_direction_10m': return 90;
      case 'wind_gusts_10m': return 14;
      case 'cloud_cover': return 60;
      case 'surface_pressure': return 805;
      case 'precipitation_probability': return 40;
      case 'weather_code': return 3;
      default: return v.startsWith('soil_moisture') ? 0.33 : 16;
    } });
  return h;
}
const AHORA = Date.parse('2026-12-30T17:40:00Z'); // 12:40 en Bogotá
globalThis.fetch = async url => {
  const u = new URL(url), p = Object.fromEntries(u.searchParams); uso.pedidos.push(u.host + ' ' + (p.start_date || 'reciente'));
  assert.equal(p.latitude, '6.32'); assert.equal(p.longitude, '-73.1'); assert.equal(p.elevation, '1970'); assert.equal(p.timezone, 'America/Bogota');
  const vars = p.hourly.split(',');
  if (u.host.startsWith('archive')) { assert.ok(['ecmwf_ifs', 'era5'].includes(p.models)); if (p.models === 'ecmwf_ifs') assert.ok(p.start_date >= '2017-01-01'); return { ok: true, status: 200, json: async () => ({ latitude: 6.3, longitude: -73.1, elevation: 1970, hourly: serie(p.start_date, p.end_date, vars, p.models === 'era5' ? 1.4 : 0) }) }; }
  // Pronóstico: 10 días atrás y 3 adelante, todo en hora de Bogotá
  return { ok: true, status: 200, json: async () => ({ latitude: 6.32, longitude: -73.1, elevation: 1970, hourly: serie('2026-12-20', '2027-01-01', vars, 0.5),
    current: { time: '2026-12-30T12:30', temperature_2m: 21.3, relative_humidity_2m: 71, precipitation: 0, weather_code: 2, cloud_cover: 55, wind_speed_10m: 7.2, wind_direction_10m: 80, wind_gusts_10m: 15, shortwave_radiation: 640, surface_pressure: 805, is_day: 1 } }) };
};

// Base en memoria con la forma de firebase-admin
function baseFalsa(inicial) {
  const D = new Map(Object.entries(inicial || {})); let escrituras = 0;
  const doc = ruta => ({ get: async () => ({ exists: D.has(ruta), data: () => structuredClone(D.get(ruta)) }), set: async v => { escrituras++; D.set(ruta, JSON.parse(JSON.stringify(v))); } });
  return { D, doc, escrituras: () => escrituras };
}
const UID = 'omarPrueba';
const db = baseFalsa({
  [`usuarios/${UID}/datos/maestros`]: { fincas: [{ id: 'f1', nombre: 'El Tesoro', geoRef: { lat: 6.3177, lon: -73.1032 }, altitud: 1970 }, { id: 'f2', nombre: 'Vieja', estado: 'inactivo', geoRef: { lat: 6, lon: -73 } }] },
  [`usuarios/${UID}/clima/2026-12`]: { items: [{ id: 'cl1', fincaId: 'f1', fecha: '2026-12-28', lluvia: 12, fuente: 'manual' }] },
});

// 1. Fincas con punto: la inactiva no entra; la app puede ajustar el punto con climaCfg/fincas
let fincas = await C.fincasConPunto(db, UID);
assert.deepEqual(fincas.map(f => f.id), ['f1']); assert.equal(fincas[0].alt, 1970);
db.D.set(`usuarios/${UID}/climaCfg/fincas`, { fincas: { f1: { nombre: 'El Tesoro', lat: 6.31771, lon: -73.10322, alt: 1970 } } });
fincas = await C.fincasConPunto(db, UID); assert.equal(fincas[0].lat, 6.31771);

// 2. Primera corrida: historia desde 1991 (normal) y por hora desde 2016, luego lo reciente
const log = [];
const r = await C.correrFinca(db, UID, fincas[0], { ahoraMs: AHORA, registro: x => log.push(x) });
assert.ok(r.historia && r.historia.hasta === '2026-12-22', JSON.stringify(r));
const arch = uso.pedidos.filter(p => p.startsWith('archive')); assert.equal(arch.length, (2026 - 2017 + 1) + (2025 - 1991 + 1));
const horas = [...db.D.keys()].filter(k => k.includes('/climaHoras/'));
assert.equal(horas.length, 10 * 12, 'un documento por mes desde ene 2017 hasta dic 2026');
const dic = db.D.get(`usuarios/${UID}/climaHoras/f1_2026-12`);
assert.equal(dic.dias['22'].src, 'modelo', 'el modelo reciente manda sobre el archivo');
assert.equal(dic.dias['19'].src, 'archivo');
assert.equal(dic.dias['30'].h.t.filter(x => x != null).length, 13, 'hoy solo hasta las 12:00 de Bogotá');
assert.ok(!dic.dias['31'], 'nada del futuro en la base');
assert.equal(dic.dias['30'].lect.length, 1); assert.equal(dic.dias['30'].lect[0].h, '12:30'); assert.equal(dic.dias['30'].lect[0].t, 21.3);
// 3. Resumen del año en columnas
const anio = db.D.get(`usuarios/${UID}/climaDiario/f1_2026`); const i = C.diaDelAnio('2026-12-29');
assert.equal(anio.cols.n[i], 24); assert.ok(anio.cols.tmed[i] > 17 && anio.cols.tmed[i] < 21, String(anio.cols.tmed[i]));
assert.ok(anio.cols.tMan[i] != null && anio.cols.tTar[i] > anio.cols.tMan[i], 'la tarde más caliente que la mañana');
assert.ok(anio.cols.rad[i] > 10 && anio.cols.rad[i] < 25, 'radiación en MJ/m² al día: ' + anio.cols.rad[i]);
assert.equal(anio.cols.dir[i], 90); assert.equal(anio.src[i], 'm'); assert.equal(anio.src[C.diaDelAnio('2026-06-01')], 'a');
assert.equal(anio.perfil['12'].t.length, 24);
// 4. Normal
const nor = db.D.get(`usuarios/${UID}/climaNormal/f1`);
assert.equal(nor.periodo, '1991-2020'); assert.equal(nor.anios, 30); assert.equal(nor.mensual.t.length, 12); assert.equal(nor.diaAnio.t.length, 366);
assert.ok(nor.anual['1995'].ll > 0 && nor.anual['2025'].completo); assert.ok(!nor.anual['2026'].completo);
// ERA5 venía 1,4 °C más caliente: el ajuste lo resta y 1995 queda en el nivel del modelo actual
assert.ok(nor.ajuste.t.every(x => Math.abs(x + 1.4) < 0.05), JSON.stringify(nor.ajuste.t));
assert.ok(Math.abs(nor.anual['1995'].t - nor.anual['2018'].t) < 0.3, nor.anual['1995'].t + ' vs ' + nor.anual['2018'].t);
// 5. Meta con pronóstico y la lectura
const meta = db.D.get(`usuarios/${UID}/climaMeta/f1`);
assert.equal(meta.historiaHasta, '2026-12-22'); assert.ok(meta.pron.length > 24 && meta.pron[0].h === '2026-12-30T13:00'); assert.equal(meta.ultima.t, 21.3);
// 6. La colección de la app queda igual
assert.deepEqual(db.D.get(`usuarios/${UID}/clima/2026-12`).items.length, 1);
assert.ok(![...db.D.keys()].some(k => /\/clima\/(?!2026-12$)/.test(k)));

// 7. Segunda corrida media hora después: no vuelve por la historia, suma una lectura, no duplica
uso.pedidos.length = 0; const w0 = db.escrituras();
await C.correrFinca(db, UID, fincas[0], { ahoraMs: AHORA + 30 * 60e3 });
assert.deepEqual(uso.pedidos, ['api.open-meteo.com reciente']);
assert.ok(db.escrituras() - w0 <= 4, 'escrituras por corrida: ' + (db.escrituras() - w0));
const dic2 = db.D.get(`usuarios/${UID}/climaHoras/f1_2026-12`);
assert.equal(dic2.dias['30'].lect.length, 1, 'la misma lectura de las 12:30 no se repite');

// 8. Límites de Firestore: tamaño (1 MiB) y campos (20.000) por documento
const campos = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.values(v).reduce((s, x) => s + 1 + campos(x), 0) : 0;
let mayor = { k: '', b: 0, c: 0 };
for (const [k, v] of db.D) { const b = Buffer.byteLength(JSON.stringify(v)), c = campos(v); if (b > mayor.b) mayor = { k, b, c }; assert.ok(b < 700000, k + ' pesa ' + b); assert.ok(c < 8000, k + ' tiene ' + c + ' campos'); }
// Mes lleno de lecturas (48 al día) también cabe
const lleno = structuredClone(dic2); for (const d of Object.values(lleno.dias)) d.lect = Array.from({ length: 48 }, (_, k) => ({ h: String(k >> 1).padStart(2, '0') + (k % 2 ? ':30' : ':00'), t: 20.1, hr: 80, ll: 0.2, cod: 3, nub: 60, v: 7.2, dir: 90, raf: 14.4, rad: 512, pres: 805.1, dia: 1 }));
assert.ok(Buffer.byteLength(JSON.stringify(lleno)) < 600000, 'mes con 48 lecturas diarias: ' + Buffer.byteLength(JSON.stringify(lleno)));
console.log('Documentos:', db.D.size, '· mayor:', mayor.k.split('/').slice(2).join('/'), Math.round(mayor.b / 1024) + ' KB', mayor.c + ' campos',
  '· mes lleno de lecturas', Math.round(Buffer.byteLength(JSON.stringify(lleno)) / 1024) + ' KB');
console.log('Prueba del clima automático: todo bien');
// Con un argumento, deja la base de prueba (solo la cuenta) en un JSON para la prueba de la app
if (process.argv[2]) { const o = {}; for (const [k, v] of db.D) if (k.startsWith(`usuarios/${UID}/`)) o[k.slice(`usuarios/${UID}/`.length)] = v; (await import('node:fs')).writeFileSync(process.argv[2], JSON.stringify(o)); console.log('Base de prueba en', process.argv[2]); }
