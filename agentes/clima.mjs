// Clima automático de State Origen: cada 30 minutos trae el clima del punto de cada finca (temperatura, lluvia,
// radiación solar, viento, humedad, punto de rocío, déficit de presión de vapor, evapotranspiración, nubosidad, presión,
// temperatura y humedad del suelo) y lo guarda en la base de cada cuenta, sin que nadie lo anote a mano.
// Fuente gratis: Open-Meteo (open-meteo.com, datos CC BY 4.0), con la altitud de la finca para corregir la temperatura.
//   · Lo reciente: el servicio de pronóstico, que entrega cada hora de los últimos 10 días (modelos de alta resolución) y
//     la lectura «actual» de cada corrida (cada 15 minutos). Volver a pedir 10 días tapa cualquier corrida que GitHub se salte.
//   · La historia: el archivo histórico, cada hora desde 2017 con el mismo modelo del pronóstico (ECMWF IFS, 9 km), así la
//     serie es pareja. La normal 1991-2020 sale del reanálisis ERA5 (0,25°), ajustado mes a mes a ese modelo con los años
//     en que existen los dos (2017 en adelante): resta en temperatura y humedad, proporción en lluvia, radiación, ET0 y viento.
// Son datos de modelo para la coordenada, no una estación en la finca: la app lo dice y deja comparar con el pluviómetro.
// Dónde queda (usuarios/{uid}/...), nunca en la colección «clima», que es de los registros manuales de la app:
//   climaHoras/{finca}_{AAAA-MM}  cada hora de cada día del mes y las lecturas de cada corrida
//   climaDiario/{finca}_{AAAA}    el resumen de cada día del año y el perfil horario de cada mes
//   climaNormal/{finca}           la normal 1991-2020 por mes y por día del año, y cada año y mes desde 1991
//   climaMeta/{finca}             punto, fuentes, última corrida, pronóstico de 3 días y estado de la historia
// La finca sale de climaCfg/fincas (lo escribe la app al abrirse) o, si no está, de datos/maestros (geoRef y altitud).
// Uso: node clima.mjs                 escribe en Firebase con GOOGLE_APPLICATION_CREDENTIALS
//      node clima.mjs --seco          solo consulta la fuente para El Tesoro e imprime lo que guardaría
//      node clima.mjs --historia      vuelve a traer la historia aunque ya esté
import { pathToFileURL } from 'node:url';
import { decodificar } from './codec.mjs';

export const ZONA = 'America/Bogota';
export const HIST_DESDE = '2017-01-01'; // desde aquí el archivo trae el mismo modelo del pronóstico (ECMWF IFS, 9 km)
export const NORMAL = [1991, 2020];
export const PRUEBA = { id: 'prueba-el-tesoro', nombre: 'El Tesoro', lat: 6.3177, lon: -73.1032, alt: 1970 };
const URL_PRON = 'https://api.open-meteo.com/v1/forecast';
const URL_ARCH = 'https://archive-api.open-meteo.com/v1/archive';
const UA = { 'user-agent': 'StateOrigen-clima/1.0 (github.com/ofmonsalve/state-origen)', accept: 'application/json' };

// Variables por hora: nombre en Open-Meteo → clave corta en la base
export const VARS = {
  temperature_2m: 't', relative_humidity_2m: 'hr', dew_point_2m: 'td', precipitation: 'll', cloud_cover: 'nub',
  surface_pressure: 'pres', wind_speed_10m: 'v', wind_direction_10m: 'dir', wind_gusts_10m: 'raf',
  shortwave_radiation: 'rad', direct_radiation: 'radDir', diffuse_radiation: 'radDif', sunshine_duration: 'sol',
  et0_fao_evapotranspiration: 'et0', vapour_pressure_deficit: 'vpd',
};
const SUELO_PRON = { soil_temperature_6cm: 'ts', soil_moisture_3_to_9cm: 'hs' };
const SUELO_ARCH = { soil_temperature_0_to_7cm: 'ts', soil_moisture_0_to_7cm: 'hs' };
const ACTUAL = { temperature_2m: 't', relative_humidity_2m: 'hr', precipitation: 'll', weather_code: 'cod', cloud_cover: 'nub',
  wind_speed_10m: 'v', wind_direction_10m: 'dir', wind_gusts_10m: 'raf', shortwave_radiation: 'rad', surface_pressure: 'pres', is_day: 'dia' };
const NORMAL_VARS = { temperature_2m: 't', precipitation: 'll', shortwave_radiation: 'rad', et0_fao_evapotranspiration: 'et0', relative_humidity_2m: 'hr', wind_speed_10m: 'v' };
export const CLAVES = [...Object.values(VARS), 'ts', 'hs'];

const r1 = v => v == null || !isFinite(v) ? null : Math.round(v * 10) / 10;
const r2 = v => v == null || !isFinite(v) ? null : Math.round(v * 100) / 100;
const r3 = v => v == null || !isFinite(v) ? null : Math.round(v * 1000) / 1000;
const ok = v => v != null && isFinite(v);
const prom = a => { const v = a.filter(ok); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const suma = a => { const v = a.filter(ok); return v.length ? v.reduce((s, x) => s + x, 0) : null; };
const maxi = a => { const v = a.filter(ok); return v.length ? Math.max(...v) : null; };
const mini = a => { const v = a.filter(ok); return v.length ? Math.min(...v) : null; };
const cuenta = (a, f) => a.filter(x => ok(x) && f(x)).length;

// Hora de Bogotá (sin horario de verano) en ISO con su desfase, como la usa la app
export function isoBogota(ms) { return new Date(ms - 5 * 3600e3).toISOString().slice(0, 19) + '-05:00'; }
export const hoyBogota = (ms = Date.now()) => isoBogota(ms).slice(0, 10);
export function sumarDias(f, n) { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const redondearCoord = v => Math.round(Number(v) * 100) / 100; // unos 1,1 km: la fuente no sabe cuál es la finca exacta

// ---------- Fuente ----------
async function pedir(url, params, intentos = 3) {
  let vars = params.hourly ? params.hourly.split(',') : null, ultimo = null;
  for (let k = 0; k < intentos + 2; k++) {
    const q = new URLSearchParams(Object.assign({}, params, vars ? { hourly: vars.join(',') } : {}));
    try {
      const r = await fetch(url + '?' + q, { headers: UA, signal: AbortSignal.timeout(60000) });
      const j = await r.json().catch(() => null);
      if (r.ok && j && !j.error) return j;
      const razon = (j && j.reason) || ('HTTP ' + r.status); ultimo = new Error(razon);
      // Una variable que esta fuente no tiene: se quita y se vuelve a pedir el resto
      const mala = vars && vars.find(v => razon.includes(v));
      if (r.status === 400 && mala) { vars = vars.filter(v => v !== mala); console.log('· ' + url.replace(/^https:\/\/|\/v1.*$/g, '') + ' no tiene «' + mala + '», sigo sin ella'); continue; }
      if (r.status === 400) throw ultimo;
      if (r.status === 429) await new Promise(res => setTimeout(res, 20000));
    } catch (e) { ultimo = e; if (/no tiene|Cannot initialize|invalid/i.test(e.message)) throw e; }
    await new Promise(res => setTimeout(res, 3000 * (k + 1)));
  }
  throw ultimo || new Error('sin respuesta');
}
function base(p) {
  const o = { latitude: redondearCoord(p.lat), longitude: redondearCoord(p.lon), timezone: ZONA, wind_speed_unit: 'kmh' };
  if (ok(p.alt) && p.alt > 0) o.elevation = Math.round(p.alt);
  return o;
}
// Pasa la respuesta por hora de Open-Meteo a { 'AAAA-MM-DD': { t: [24], hr: [24], ... } }
export function porDia(hourly, mapa) {
  const out = {}; const T = (hourly && hourly.time) || [];
  T.forEach((iso, i) => {
    const fecha = iso.slice(0, 10), h = Number(iso.slice(11, 13)); if (!(h >= 0 && h < 24)) return;
    const d = out[fecha] || (out[fecha] = {});
    for (const [nom, k] of Object.entries(mapa)) { const a = hourly[nom]; if (!a) continue; (d[k] || (d[k] = Array(24).fill(null)))[h] = a[i] == null ? null : Number(a[i]); }
  });
  return out;
}
export async function traerReciente(p, ahoraMs = Date.now()) {
  const j = await pedir(URL_PRON, Object.assign(base(p), {
    hourly: [...Object.keys(VARS), ...Object.keys(SUELO_PRON), 'precipitation_probability', 'weather_code'].join(','),
    current: Object.keys(ACTUAL).join(','), past_days: 10, forecast_days: 3, models: 'best_match',
  }));
  const ahoraLocal = isoBogota(ahoraMs).slice(0, 16);
  const todo = porDia(j.hourly, Object.assign({}, VARS, SUELO_PRON, { precipitation_probability: 'prob', weather_code: 'cod' }));
  // Solo lo que ya pasó va a la base de datos; lo que viene es pronóstico
  const pasado = {}, pron = [];
  for (const [fecha, d] of Object.entries(todo)) for (let h = 0; h < 24; h++) {
    const hora = fecha + 'T' + String(h).padStart(2, '0') + ':00';
    if (hora <= ahoraLocal) { const x = pasado[fecha] || (pasado[fecha] = {}); for (const k of CLAVES) if (d[k]) (x[k] || (x[k] = Array(24).fill(null)))[h] = d[k][h]; }
    else if (d.t && d.t[h] != null) pron.push({ h: hora, t: r1(d.t[h]), ll: r1(d.ll && d.ll[h]), prob: d.prob ? d.prob[h] : null, hr: d.hr ? d.hr[h] : null, v: r1(d.v && d.v[h]), rad: d.rad ? Math.round(d.rad[h] || 0) : null, cod: d.cod ? d.cod[h] : null });
  }
  const c = j.current || {}, lect = { h: String(c.time || '').slice(11, 16), fecha: String(c.time || '').slice(0, 10) };
  for (const [nom, k] of Object.entries(ACTUAL)) if (c[nom] != null) lect[k] = r1(Number(c[nom]));
  return { pasado, pron: pron.slice(0, 72), lect: lect.fecha ? lect : null, elev: j.elevation, gridLat: j.latitude, gridLon: j.longitude };
}
export async function traerArchivo(p, desde, hasta, mapa = Object.assign({}, VARS, SUELO_ARCH), modelo = 'ecmwf_ifs') {
  const j = await pedir(URL_ARCH, Object.assign(base(p), { hourly: Object.keys(mapa).join(','), start_date: desde, end_date: hasta, models: modelo }));
  return { dias: porDia(j.hourly, mapa), elev: j.elevation, gridLat: j.latitude, gridLon: j.longitude };
}

// ---------- Resumen de un día ----------
// Sumas: la fuente entrega para cada hora el total (lluvia, ET0) o el promedio (radiación W/m²) de la hora que termina.
export function resumirDia(d) {
  const g = k => d[k] || Array(24).fill(null), t = g('t'), hr = g('hr'), ll = g('ll'), rad = g('rad'), v = g('v'), dir = g('dir');
  const n = cuenta(t, () => true); if (!n) return null;
  const tramo = (a, desde, hasta) => prom(a.filter((x, h) => h >= desde && h <= hasta));
  const tmax = maxi(t), tmin = mini(t);
  let sx = 0, sy = 0; dir.forEach((a, h) => { if (ok(a) && ok(v[h])) { sx += v[h] * Math.sin(a * Math.PI / 180); sy += v[h] * Math.cos(a * Math.PI / 180); } });
  const MJ = a => { const s = suma(a); return s == null ? null : s * 3600 / 1e6; };
  const llT = suma(ll), et0 = suma(g('et0'));
  const r = {
    n, tmed: r2(prom(t)), tmax: r1(tmax), tmin: r1(tmin), amp: r1(ok(tmax) && ok(tmin) ? tmax - tmin : null),
    tMan: r1(tramo(t, 6, 11)), tTar: r1(tramo(t, 12, 17)), tNoc: r1(prom(t.filter((x, h) => h >= 18 || h <= 5))),
    ll: r1(llT), llH: cuenta(ll, x => x >= 0.1), llMax: r1(maxi(ll)),
    rad: r2(MJ(rad)), radDir: r2(MJ(g('radDir'))), radDif: r2(MJ(g('radDif'))), radMax: maxi(rad) == null ? null : Math.round(maxi(rad)),
    sol: r1(suma(g('sol')) == null ? null : suma(g('sol')) / 3600), et0: r2(et0), bal: r1(ok(llT) && ok(et0) ? llT - et0 : null),
    hr: r1(prom(hr)), hrMin: r1(mini(hr)), hrMax: r1(maxi(hr)), h90: cuenta(hr, x => x >= 90), td: r1(prom(g('td'))),
    vpd: r3(prom(g('vpd'))), vpdMax: r2(maxi(g('vpd'))), v: r1(prom(v)), vMax: r1(maxi(v)), raf: r1(maxi(g('raf'))),
    dir: sx || sy ? Math.round((Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360) : null,
    nub: r1(prom(g('nub'))), pres: r1(prom(g('pres'))), ts: r1(prom(g('ts'))), hs: r3(prom(g('hs'))),
    gdd: r1(ok(tmax) && ok(tmin) ? Math.max(0, (tmax + tmin) / 2 - 10) : null),
    hOpt: cuenta(t, x => x >= 18 && x <= 22), hCal: cuenta(t, x => x >= 27), hFrio: cuenta(t, x => x < 12),
    hHongo: t.filter((x, h) => ok(x) && x >= 15 && x <= 28 && ok(hr[h]) && hr[h] >= 90).length, // germinación de la roya: agua libre y 15 a 28 °C
  };
  for (const k of Object.keys(r)) if (r[k] == null) delete r[k];
  return r;
}
// Perfil horario de un mes (promedio de cada hora): para el mapa de calor hora × mes
export function perfilMes(diasMes) {
  const P = { t: [], hr: [], rad: [], ll: [], llF: [], v: [] }, D = Object.values(diasMes || {}).map(x => x.h || {});
  for (let h = 0; h < 24; h++) {
    const col = k => D.map(d => d[k] ? d[k][h] : null);
    P.t.push(r1(prom(col('t')))); P.hr.push(r1(prom(col('hr')))); P.rad.push(r1(prom(col('rad')))); P.ll.push(r2(prom(col('ll')))); P.v.push(r1(prom(col('v'))));
    const l = col('ll').filter(ok); P.llF.push(l.length ? r3(l.filter(x => x >= 0.1).length / l.length) : null);
  }
  P.n = D.length; return P;
}

// ---------- Normal 1991-2020 e historia larga, desde la serie por hora ----------
export function climatologia(diasLargos, normal = NORMAL) {
  // diasLargos: { fecha: { t, ll, rad, et0, hr, v } } con totales o promedios diarios
  const fechas = Object.keys(diasLargos).sort(); const anual = {}, meses = {};
  const enNormal = f => { const a = +f.slice(0, 4); return a >= normal[0] && a <= normal[1]; };
  const acc = {}; // por año-mes
  for (const f of fechas) { const k = f.slice(0, 7), x = diasLargos[f]; const o = acc[k] || (acc[k] = { t: [], tmax: [], tmin: [], ll: 0, nll: 0, rad: [], et0: 0, hr: [], v: [], n: 0 });
    o.n++; if (ok(x.t)) o.t.push(x.t); if (ok(x.tmax)) o.tmax.push(x.tmax); if (ok(x.tmin)) o.tmin.push(x.tmin); if (ok(x.ll)) { o.ll += x.ll; o.nll++; } if (ok(x.rad)) o.rad.push(x.rad); if (ok(x.et0)) o.et0 += x.et0; if (ok(x.hr)) o.hr.push(x.hr); if (ok(x.v)) o.v.push(x.v); }
  for (const [k, o] of Object.entries(acc)) { const a = k.slice(0, 4), m = +k.slice(5) - 1; const M = meses[a] || (meses[a] = { t: Array(12).fill(null), tmax: Array(12).fill(null), tmin: Array(12).fill(null), ll: Array(12).fill(null), rad: Array(12).fill(null), et0: Array(12).fill(null), hr: Array(12).fill(null), n: Array(12).fill(0) });
    const completo = o.n >= 28; M.n[m] = o.n; M.t[m] = r2(prom(o.t)); M.tmax[m] = r2(prom(o.tmax)); M.tmin[m] = r2(prom(o.tmin)); M.rad[m] = r2(prom(o.rad)); M.hr[m] = r1(prom(o.hr));
    M.ll[m] = completo ? r1(o.ll) : null; M.et0[m] = completo ? r1(o.et0) : null; }
  for (const [a, M] of Object.entries(meses)) { const lleno = M.n.every(x => x >= 28);
    anual[a] = { t: r2(prom(M.t)), tmax: r2(prom(M.tmax)), tmin: r2(prom(M.tmin)), rad: r2(prom(M.rad)), hr: r1(prom(M.hr)), ll: lleno ? r1(suma(M.ll)) : null, et0: lleno ? r1(suma(M.et0)) : null, completo: lleno }; }
  const pct = (arr, q) => { const v = arr.filter(ok).sort((x, y) => x - y); if (!v.length) return null; const i = (v.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return v[lo] + (v[hi] - v[lo]) * (i - lo); };
  const anios = Object.keys(meses).filter(a => +a >= normal[0] && +a <= normal[1]);
  const mensual = {}; for (const k of ['t', 'tmax', 'tmin', 'll', 'rad', 'et0', 'hr']) mensual[k] = Array.from({ length: 12 }, (_, m) => r2(prom(anios.map(a => meses[a][k][m]))));
  mensual.llP10 = Array.from({ length: 12 }, (_, m) => r1(pct(anios.map(a => meses[a].ll[m]), 0.1)));
  mensual.llP50 = Array.from({ length: 12 }, (_, m) => r1(pct(anios.map(a => meses[a].ll[m]), 0.5)));
  mensual.llP90 = Array.from({ length: 12 }, (_, m) => r1(pct(anios.map(a => meses[a].ll[m]), 0.9)));
  mensual.tSd = Array.from({ length: 12 }, (_, m) => { const v = anios.map(a => meses[a].t[m]).filter(ok); const mu = prom(v); return v.length > 2 ? r3(Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / (v.length - 1))) : null; });
  // Día del año (1..366), suavizado con media móvil circular de 31 días
  const doy = f => { const d = new Date(f + 'T12:00:00Z'); return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5); };
  const S = { t: Array.from({ length: 366 }, () => []), ll: Array.from({ length: 366 }, () => []), rad: Array.from({ length: 366 }, () => []), tmax: Array.from({ length: 366 }, () => []), tmin: Array.from({ length: 366 }, () => []) };
  for (const f of fechas) if (enNormal(f)) { const x = diasLargos[f], i = doy(f); for (const k of Object.keys(S)) if (ok(x[k])) S[k][i].push(x[k]); }
  const diaAnio = {}; for (const k of Object.keys(S)) { const m = S[k].map(prom); diaAnio[k] = m.map((_, i) => { const w = []; for (let j = -15; j <= 15; j++) w.push(m[(i + j + 366) % 366]); return r2(prom(w)); }); }
  return { periodo: normal.join('-'), anios: anios.length, mensual, diaAnio, anual, meses };
}
// Totales diarios desde la serie por hora (mismas reglas que resumirDia, en corto)
export function diarioCorto(dias) {
  const out = {};
  for (const [f, d] of Object.entries(dias)) { const t = d.t || []; if (cuenta(t, () => true) < 20) continue;
    out[f] = { t: prom(t), tmax: maxi(t), tmin: mini(t), ll: suma(d.ll || []), rad: suma(d.rad || []) == null ? null : suma(d.rad) * 3600 / 1e6, et0: suma(d.et0 || []), hr: prom(d.hr || []), v: prom(d.v || []) }; }
  return out;
}

// ---------- Escribir ----------
const idDoc = (f, s) => String(f).replace(/[^\w-]/g, '_') + '_' + s;
// Junta horas nuevas en el documento del mes. Lo del modelo reciente manda sobre el archivo para el mismo día.
export function unirMes(previo, fincaId, mes, nuevos, fuente, lect, meta) {
  const d = Object.assign({ fincaId, mes, dias: {} }, previo || {}); d.dias = Object.assign({}, d.dias || {});
  for (const [fecha, h] of Object.entries(nuevos)) { if (fecha.slice(0, 7) !== mes) continue; const dd = fecha.slice(8, 10);
    const vie = d.dias[dd] || {}; if (vie.src === 'modelo' && fuente === 'archivo') continue;
    const H = Object.assign({}, vie.h || {}); for (const k of CLAVES) if (h[k]) { const a = (H[k] || Array(24).fill(null)).slice(); h[k].forEach((x, i) => { if (x != null) a[i] = k === 'hs' ? r3(x) : r1(x); }); H[k] = a; }
    d.dias[dd] = Object.assign({}, vie, { h: H, src: fuente }); }
  if (lect && lect.fecha && lect.fecha.slice(0, 7) === mes) { const dd = lect.fecha.slice(8, 10); const x = Object.assign({}, d.dias[dd] || { h: {}, src: fuente }); const L = (x.lect || []).filter(l => l.h !== lect.h); const { fecha, ...resto } = lect; L.push(resto); L.sort((a, b) => a.h.localeCompare(b.h)); x.lect = L.slice(-96); d.dias[dd] = x; }
  Object.assign(d, meta || {});
  return d;
}
// Resumen diario del año en columnas (una lista de 366 por variable, posición = día del año desde 0): pocos campos por
// documento, muy por debajo de los límites de Firestore aunque el año esté completo.
export const DIARIAS = ['n', 'tmed', 'tmax', 'tmin', 'amp', 'tMan', 'tTar', 'tNoc', 'll', 'llH', 'llMax', 'rad', 'radDir', 'radDif', 'radMax', 'sol', 'et0', 'bal',
  'hr', 'hrMin', 'hrMax', 'h90', 'td', 'vpd', 'vpdMax', 'v', 'vMax', 'raf', 'dir', 'nub', 'pres', 'ts', 'hs', 'gdd', 'hOpt', 'hCal', 'hFrio', 'hHongo'];
export const diaDelAnio = f => { const d = new Date(f + 'T12:00:00Z'); return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5); };
export function unirAnio(previo, fincaId, anio, docMes) {
  const d = Object.assign({ fincaId, anio, cols: {}, src: Array(366).fill(null), perfil: {} }, previo || {});
  d.cols = Object.assign({}, d.cols || {}); d.perfil = Object.assign({}, d.perfil || {}); d.src = (d.src || Array(366).fill(null)).slice();
  for (const k of DIARIAS) d.cols[k] = (d.cols[k] || Array(366).fill(null)).slice();
  const mm = docMes.mes.slice(5, 7);
  for (const [dd, x] of Object.entries(docMes.dias || {})) { const r = resumirDia(x.h || {}); if (!r) continue; const i = diaDelAnio(anio + '-' + mm + '-' + dd);
    for (const k of DIARIAS) d.cols[k][i] = r[k] == null ? null : r[k]; d.src[i] = x.src === 'archivo' ? 'a' : 'm'; }
  d.perfil[mm] = perfilMes(docMes.dias); return d;
}
async function guardarMeses(db, uid, finca, porFecha, fuente, lect, metaPunto, act) {
  const meses = [...new Set(Object.keys(porFecha).concat(lect && lect.fecha ? [lect.fecha] : []).map(f => f.slice(0, 7)))].sort();
  const porAnio = {};
  for (const mes of meses) {
    const ref = db.doc(`usuarios/${uid}/climaHoras/${idDoc(finca.id, mes)}`);
    const s = await ref.get(); const doc = unirMes(s.exists ? s.data() : null, finca.id, mes, porFecha, fuente, lect, Object.assign({}, metaPunto, { act }));
    await ref.set(doc); (porAnio[mes.slice(0, 4)] = porAnio[mes.slice(0, 4)] || []).push(doc);
  }
  for (const [anio, docs] of Object.entries(porAnio)) {
    const ref = db.doc(`usuarios/${uid}/climaDiario/${idDoc(finca.id, anio)}`); const s = await ref.get();
    let d = s.exists ? s.data() : null; for (const m of docs) d = unirAnio(d, finca.id, anio, m); d.act = act; Object.assign(d, metaPunto); await ref.set(d);
  }
  return meses.length;
}

// Fincas con punto: lo que guardó la app (climaCfg/fincas) y, si falta, la finca en datos/maestros
export async function fincasConPunto(db, uid) {
  const out = new Map();
  try { const s = await db.doc(`usuarios/${uid}/datos/maestros`).get(); const m = s.exists ? decodificar(s.data()) : {};
    (m.fincas || []).filter(f => f && f.estado !== 'inactivo' && f.geoRef && ok(+f.geoRef.lat) && ok(+f.geoRef.lon))
      .forEach(f => out.set(f.id, { id: f.id, nombre: f.nombre || 'Finca', lat: +f.geoRef.lat, lon: +f.geoRef.lon, alt: ok(+f.altitud) && +f.altitud > 0 ? +f.altitud : null })); } catch (e) { console.log('· maestros: ' + e.message); }
  try { const s = await db.doc(`usuarios/${uid}/climaCfg/fincas`).get(); const c = s.exists ? s.data() : {};
    for (const [id, f] of Object.entries(c.fincas || {})) { if (f && f.activa !== false && ok(+f.lat) && ok(+f.lon)) out.set(id, { id, nombre: f.nombre || 'Finca', lat: +f.lat, lon: +f.lon, alt: ok(+f.alt) && +f.alt > 0 ? +f.alt : null }); else if (f && f.activa === false) out.delete(id); } } catch (e) { console.log('· climaCfg: ' + e.message); }
  return [...out.values()];
}

// Ajuste de sesgo mes a mes de una serie (ERA5) hacia otra (el modelo actual), con los días que tienen las dos
export function sesgoMensual(actual, vieja) {
  const A = Array.from({ length: 12 }, () => ({ n: 0, t: [0, 0], tmax: [0, 0], tmin: [0, 0], hr: [0, 0], ll: [0, 0], rad: [0, 0], et0: [0, 0], v: [0, 0] }));
  for (const [f, x] of Object.entries(actual)) { const y = vieja[f]; if (!y) continue; const a = A[+f.slice(5, 7) - 1]; let toda = true;
    for (const k of ['t', 'tmax', 'tmin', 'hr', 'll', 'rad', 'et0', 'v']) if (!ok(x[k]) || !ok(y[k])) toda = false; if (!toda) continue;
    a.n++; for (const k of ['t', 'tmax', 'tmin', 'hr', 'll', 'rad', 'et0', 'v']) { a[k][0] += x[k]; a[k][1] += y[k]; } }
  const resta = k => A.map(a => a.n >= 60 ? r2((a[k][0] - a[k][1]) / a.n) : null), prop = k => A.map(a => a.n >= 60 && a[k][1] > 0 ? r3(a[k][0] / a[k][1]) : null);
  return { dias: A.map(a => a.n), t: resta('t'), tmax: resta('tmax'), tmin: resta('tmin'), hr: resta('hr'), ll: prop('ll'), rad: prop('rad'), et0: prop('et0'), v: prop('v') };
}
export function aplicarSesgo(vieja, S) {
  const out = {};
  for (const [f, y] of Object.entries(vieja)) { const m = +f.slice(5, 7) - 1, x = {};
    for (const k of ['t', 'tmax', 'tmin', 'hr']) x[k] = ok(y[k]) ? y[k] + (S[k][m] == null ? 0 : S[k][m]) : null;
    for (const k of ['ll', 'rad', 'et0', 'v']) x[k] = ok(y[k]) ? y[k] * (S[k][m] == null ? 1 : S[k][m]) : null;
    if (ok(x.hr)) x.hr = Math.min(100, Math.max(0, x.hr)); out[f] = x; }
  return out;
}

// Historia: cada hora desde 2017 al detalle (modelo actual), y ERA5 desde 1991 (6 variables) para la normal y la tendencia
export async function historia(db, uid, finca, ahoraMs = Date.now(), registro = console.log) {
  const hasta = sumarDias(hoyBogota(ahoraMs), -8); const act = isoBogota(ahoraMs); let elev = null, grid = null;
  const actual = {}, vieja = {}, pausa = () => process.env.SO_SIN_PAUSA ? null : new Promise(res => setTimeout(res, 1200));
  const tramo = a => [a + '-01-01', a + '-12-31' < hasta ? a + '-12-31' : hasta];
  for (let a = +HIST_DESDE.slice(0, 4); a <= +hasta.slice(0, 4); a++) {
    const [desde, fin] = tramo(a); const r = await traerArchivo(finca, desde, fin); elev = r.elev; grid = [r.gridLat, r.gridLon];
    Object.assign(actual, diarioCorto(r.dias));
    const n = await guardarMeses(db, uid, finca, r.dias, 'archivo', null, { lat: finca.lat, lon: finca.lon, alt: finca.alt, elevFuente: elev }, act);
    registro(`  ${a}: ${Object.keys(r.dias).length} días por hora, ${n} meses`); await pausa();
  }
  for (let a = NORMAL[0]; a <= +hasta.slice(0, 4) - 1; a++) {
    const [desde, fin] = tramo(a); const r = await traerArchivo(finca, desde, fin, NORMAL_VARS, 'era5'); Object.assign(vieja, diarioCorto(r.dias));
    registro(`  ${a}: ${Object.keys(r.dias).length} días ERA5`); await pausa();
  }
  const S = sesgoMensual(actual, vieja), viejaAj = aplicarSesgo(vieja, S);
  const largos = {}; for (const [f, x] of Object.entries(viejaAj)) if (f < HIST_DESDE) largos[f] = x; Object.assign(largos, actual);
  const C = climatologia(largos);
  await db.doc(`usuarios/${uid}/climaNormal/${String(finca.id).replace(/[^\w-]/g, '_')}`).set(Object.assign(C, {
    fincaId: finca.id, lat: finca.lat, lon: finca.lon, alt: finca.alt, elevFuente: elev, grid, act, ajuste: S, ajustePeriodo: HIST_DESDE.slice(0, 4) + '-' + (+hasta.slice(0, 4) - 1),
    fuente: 'Open-Meteo: ECMWF IFS 9 km desde ' + HIST_DESDE.slice(0, 4) + ' y reanálisis ERA5 de Copernicus antes, ajustado mes a mes al IFS con los años en que existen los dos; corregido a la altitud de la finca',
  }));
  return { hasta, anios: Object.keys(C.anual).length, ajusteT: S.t };
}

export async function correrFinca(db, uid, finca, { forzarHistoria = false, ahoraMs = Date.now(), registro = console.log } = {}) {
  const metaRef = db.doc(`usuarios/${uid}/climaMeta/${String(finca.id).replace(/[^\w-]/g, '_')}`);
  const ms = await metaRef.get(); const meta = ms.exists ? ms.data() : {};
  const movida = meta.lat != null && (Math.abs(meta.lat - finca.lat) > 0.01 || Math.abs(meta.lon - finca.lon) > 0.01 || (meta.alt || 0) !== (finca.alt || 0));
  const act = isoBogota(ahoraMs), out = { finca: finca.nombre };
  if (forzarHistoria || !meta.historiaHasta || movida) {
    registro(`· ${finca.nombre}: trayendo la historia${movida ? ' (cambió el punto de la finca)' : ''}`);
    try { const h = await historia(db, uid, finca, ahoraMs, registro); meta.historiaHasta = h.hasta; meta.historiaError = null; out.historia = h; }
    catch (e) { meta.historiaError = String(e.message || e); registro('  ✗ historia: ' + meta.historiaError); }
  }
  const r = await traerReciente(finca, ahoraMs);
  const n = await guardarMeses(db, uid, finca, r.pasado, 'modelo', r.lect, { lat: finca.lat, lon: finca.lon, alt: finca.alt, elevFuente: r.elev }, act);
  const corridas = (meta.corridas || []).concat([act]).slice(-96);
  await metaRef.set(Object.assign(meta, {
    fincaId: finca.id, nombre: finca.nombre, lat: finca.lat, lon: finca.lon, alt: finca.alt, elevFuente: r.elev, grid: [r.gridLat, r.gridLon],
    act, ultima: r.lect, pron: r.pron, corridas, cadaMin: 30,
    fuente: 'Open-Meteo (open-meteo.com, CC BY 4.0): modelos de pronóstico de alta resolución para los últimos días y reanálisis ERA5 para la historia',
  }));
  return Object.assign(out, { meses: n, ultima: r.lect });
}

async function main() {
  const seco = process.argv.includes('--seco'), forzar = process.argv.includes('--historia');
  if (seco) {
    const r = await traerReciente(PRUEBA);
    const dias = Object.keys(r.pasado).sort(); const ayer = dias[dias.length - 2], hoy = dias[dias.length - 1];
    console.log('Punto de la fuente:', r.gridLat, r.gridLon, '· altitud usada', r.elev, 'm');
    console.log('Lectura actual:', JSON.stringify(r.lect));
    console.log('Días con horas:', dias.length, dias[0], '→', hoy, '· variables:', Object.keys(r.pasado[ayer] || {}).join(','));
    console.log('Resumen de ayer (' + ayer + '):', JSON.stringify(resumirDia(r.pasado[ayer])));
    console.log('Resumen de hoy hasta ahora:', JSON.stringify(resumirDia(r.pasado[hoy])));
    console.log('Pronóstico, primeras 6 horas:', JSON.stringify(r.pron.slice(0, 6)));
    const hasta = sumarDias(hoyBogota(), -8), a = await traerArchivo(PRUEBA, sumarDias(hasta, -30), hasta);
    const fa = Object.keys(a.dias).sort(); console.log('Archivo histórico:', fa.length, 'días', fa[0], '→', fa[fa.length - 1], '· variables:', Object.keys(a.dias[fa[0]] || {}).join(','), '· altitud', a.elev);
    console.log('Resumen archivo ' + fa[fa.length - 1] + ':', JSON.stringify(resumirDia(a.dias[fa[fa.length - 1]])));
    const ia = await traerArchivo(PRUEBA, '2023-01-01', '2024-12-31', NORMAL_VARS), ea = await traerArchivo(PRUEBA, '2023-01-01', '2024-12-31', NORMAL_VARS, 'era5');
    const S = sesgoMensual(diarioCorto(ia.dias), diarioCorto(ea.dias)); console.log('Ajuste ERA5 → IFS (2023-2024): T', JSON.stringify(S.t), '· lluvia ×', JSON.stringify(S.ll));
    const c = climatologia(aplicarSesgo(diarioCorto(ea.dias), S), [2023, 2024]), c0 = climatologia(diarioCorto(ia.dias), [2023, 2024]);
    console.log('Normal 2023-24 ERA5 ajustado vs IFS: T', JSON.stringify(c.mensual.t), 'vs', JSON.stringify(c0.mensual.t));
    return;
  }
  const { initializeApp, applicationDefault } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId: process.env.GCLOUD_PROJECT || 'state-origen-pruebas' } : { credential: applicationDefault() });
  const db = getFirestore();
  const uids = process.env.SO_UIDS ? process.env.SO_UIDS.split(',').map(s => s.trim()).filter(Boolean) : (await db.collection('usuarios').listDocuments()).map(d => d.id);
  let fallas = 0, hechas = 0;
  for (const uid of uids) {
    const fincas = await fincasConPunto(db, uid);
    if (!fincas.length) { console.log(uid.slice(0, 6) + '… sin fincas con coordenadas todavía'); continue; }
    for (const f of fincas) {
      try { const r = await correrFinca(db, uid, f, { forzarHistoria: forzar }); hechas++; console.log(uid.slice(0, 6) + '…', JSON.stringify(r)); }
      catch (e) { fallas++; console.error(uid.slice(0, 6) + '… ' + f.nombre + ': ' + (e && e.message || e)); }
    }
  }
  if (fallas && !hechas) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main().catch(e => { console.error(e); process.exitCode = 1; });
