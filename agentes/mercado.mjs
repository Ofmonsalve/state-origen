// Mercado del café para State Origen: trae el precio interno de referencia de la FNC, la bolsa de Nueva York
// (contrato C del ICE), la TRM oficial y el dólar del mercado, y los deja en usuarios/{uid}/mercado/fnc de cada cuenta.
// La app ya escucha ese documento en vivo: el panel «Mercado del café» y la cinta se actualizan sin recargar.
// Fuentes gratis:
//   · FNC: precio interno, bolsa y tasa del día. Se leen la página principal (federaciondecafeteros.org, la que la FNC
//     actualiza primero) y la del Comité de Caldas (a veces se queda días atrás); se toma la de fecha más reciente.
//   · Yahoo Finance (cada 5 minutos): contrato C del mes vigente (p. ej. KCH27.NYB = marzo 2027) y dólar (COP=X),
//     con unos 15 minutos de retraso; se guarda la hora de cada dato y el mes del contrato. Si el mes no responde,
//     se usa el continuo KC=F, que cerca del vencimiento puede seguir en el mes que vence.
//   · datos.gov.co (Superintendencia Financiera): TRM vigente.
// Si una fuente falla se conserva lo último que se tenía de ella, con su fecha y hora.
// Uso: node mercado.mjs           (escribe en Firebase con GOOGLE_APPLICATION_CREDENTIALS)
//      node mercado.mjs --minutos 340 --cada 5   (se queda 340 minutos y actualiza cada 5)
//      node mercado.mjs --seco    (solo consulta las fuentes e imprime lo que guardaría; no toca la base)
import { pathToFileURL } from 'node:url';

export const URL_FNC = 'https://caldas.federaciondecafeteros.org/precio-delcafe/';
export const URL_FNC_PRINCIPAL = 'https://federaciondecafeteros.org/';
export const FUENTES_FNC = [URL_FNC_PRINCIPAL, URL_FNC];
export const URL_TRM = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=400';
const URL_YAHOO = s => 'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(s) + '?range=1d&interval=5m';
const UA = { 'user-agent': 'Mozilla/5.0 (StateOrigen mercado)', accept: 'text/html,application/json' };

// Hora de Bogotá en ISO con su desfase (-05:00), como la usa la app
export function isoBogota(ms) {
  const d = new Date(ms - 5 * 3600 * 1000);
  return d.toISOString().slice(0, 19) + '-05:00';
}
// Contrato C de referencia: el mes de entrega más cercano, cambiando al siguiente el día 15 del mes anterior a la
// entrega (antes del primer aviso, cuando el volumen ya pasó al siguiente). Meses del café: mar, may, jul, sep, dic.
const MESES_C = [[3, 'H', 'marzo'], [5, 'K', 'mayo'], [7, 'N', 'julio'], [9, 'U', 'septiembre'], [12, 'Z', 'diciembre']];
export function contratoC(ahoraMs = Date.now()) {
  const [a, m, d] = isoBogota(ahoraMs).slice(0, 10).split('-').map(Number);
  for (let anio = a; anio <= a + 1; anio++) for (const [mes, letra, nombre] of MESES_C) {
    const corteMes = mes - 1 || 12, corteAnio = mes === 1 ? anio - 1 : anio; // mes anterior a la entrega
    if (a * 10000 + m * 100 + d < corteAnio * 10000 + corteMes * 100 + 15)
      return { simbolo: 'KC' + letra + String(anio % 100).padStart(2, '0') + '.NYB', nombre: nombre + ' ' + anio };
  }
}
const numCO = t => Number(String(t).replace(/\./g, '').replace(',', '.'));

// Precio de la FNC: se lee el texto de la página, anclado a cada rótulo
export function leerFNC(html) {
  const txt = String(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8211;|&ndash;/g, '-').replace(/\s+/g, ' ');
  const tras = (re, n = 600) => { const i = txt.search(re); return i < 0 ? '' : txt.slice(i, i + n); };
  const bp = tras(/precio interno de referencia/i), bb = tras(/bolsa the ice|bolsa de nueva york|bolsa ny|bolsa de ny/i) || tras(/bolsa/i), bt = tras(/tasa de cambio/i);
  const mp = bp.match(/\$\s?(\d{1,2}(?:\.\d{3}){2})/), mb = bb.match(/(\d{2,3},\d{1,2})/), mt = bt.match(/(\d\.\d{3}(?:,\d{1,2})?)/);
  const mf = bp.match(/fecha:?\s*(\d{4}-\d{2}-\d{2})/i) || txt.match(/fecha:?\s*(\d{4}-\d{2}-\d{2})/i);
  const v = mp ? numCO(mp[1]) : null, bolsa = mb ? numCO(mb[1]) : null, tasa = mt ? numCO(mt[1]) : null;
  return {
    v: v >= 1e6 && v <= 6e6 ? v : null,
    bolsaNY: bolsa >= 80 && bolsa <= 800 ? bolsa : null,
    tasa: tasa >= 2500 && tasa <= 7000 ? tasa : null,
    fecha: mf ? mf[1] : null,
  };
}

// Yahoo Finance: último precio y su hora
export function leerYahoo(json, min, max) {
  const m = json && json.chart && json.chart.result && json.chart.result[0] && json.chart.result[0].meta;
  const p = m && Number(m.regularMarketPrice), t = m && Number(m.regularMarketTime);
  if (!(p >= min && p <= max) || !(t > 0)) return null;
  return { v: Math.round(p * 100) / 100, hora: isoBogota(t * 1000) };
}

// TRM de datos.gov.co: la vigente hoy y las anteriores
export function leerTRM(lista, hoy) {
  const L = (Array.isArray(lista) ? lista : []).map(x => ({ v: Number(x.valor), desde: String(x.vigenciadesde || '').slice(0, 10), hasta: String(x.vigenciahasta || '').slice(0, 10) }))
    .filter(x => x.v >= 2500 && x.v <= 7000 && /^\d{4}-\d{2}-\d{2}$/.test(x.desde)).sort((a, b) => a.desde.localeCompare(b.desde));
  if (!L.length) return null;
  const vig = L.filter(x => x.desde <= hoy).pop() || L[L.length - 1];
  return { v: vig.v, fecha: hoy >= vig.desde && (!vig.hasta || hoy <= vig.hasta) ? hoy : vig.desde, hist: L.map(x => ({ fecha: x.desde, v: x.v })) };
}

// De varias lecturas de la FNC, la de fecha más reciente (a igual fecha, la primera de la lista)
export function elegirFNC(leidas) {
  return (leidas || []).filter(x => x && x.v).reduce((m, x) => (!m || String(x.fecha || '') > String(m.fecha || '') ? x : m), null);
}

async function traer(url, tipo) {
  const ctl = AbortSignal.timeout(20000);
  const r = await fetch(url, { headers: UA, signal: ctl });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return tipo === 'json' ? r.json() : r.text();
}

// Consulta las cuatro fuentes; cada una puede fallar sin tumbar a las demás
export async function consultarFuentes(ahoraMs = Date.now()) {
  const hoy = isoBogota(ahoraMs).slice(0, 10), out = { errores: [] };
  const intento = async (n, f) => { try { out[n] = await f(); if (out[n] == null) out.errores.push(n + ': respuesta sin el dato'); } catch (e) { out[n] = null; out.errores.push(n + ': ' + e.message); } };
  const c = contratoC(ahoraMs);
  await Promise.all([
    intento('fnc', async () => {
      const notas = [];
      const leidas = await Promise.all(FUENTES_FNC.map(async (url, i) => {
        try { const h = await traer(url, 'text'), x = leerFNC(h); notas[i] = x.v ? x.v + ' del ' + x.fecha : 'sin el precio (' + h.length + ' caracteres' + (/precio interno/i.test(h) ? ', con el rótulo' : ', sin el rótulo') + ')'; return x.v ? Object.assign(x, { url }) : null; }
        catch (e) { notas[i] = e.message; return null; }
      }));
      out.fncPaginas = FUENTES_FNC.map((u, i) => u + ' → ' + notas[i]);
      return elegirFNC(leidas);
    }),
    intento('ny', async () => {
      try { const x = leerYahoo(await traer(URL_YAHOO(c.simbolo), 'json'), 80, 800); if (x) return Object.assign(x, { contrato: c.nombre, simbolo: c.simbolo }); } catch (e) { out.errores.push('ny ' + c.simbolo + ': ' + e.message); }
      const x = leerYahoo(await traer(URL_YAHOO('KC=F'), 'json'), 80, 800); return x ? Object.assign(x, { contrato: null, simbolo: 'KC=F' }) : null;
    }),
    intento('dolar', async () => leerYahoo(await traer(URL_YAHOO('COP=X'), 'json'), 2500, 7000)),
    intento('trm', async () => leerTRM(await traer(URL_TRM, 'json'), hoy)),
  ]);
  return out;
}

// Une lo nuevo con lo que ya había en el documento. Nada de listas dentro de listas (Firestore no las acepta).
export function armarMercado(previo, f, ahoraMs = Date.now()) {
  const d = Object.assign({}, previo || {});
  const hist = Array.isArray(d.historial) ? d.historial.slice() : [], trmHist = Array.isArray(d.trmHist) ? d.trmHist.slice() : [];
  // Una página atrasada nunca devuelve el precio a una fecha anterior a la que ya se tenía
  const fncNuevo = f.fnc && f.fnc.v && !(f.fnc.fecha && d.fecha && f.fnc.fecha < d.fecha);
  if (fncNuevo) {
    const url = f.fnc.url || URL_FNC;
    Object.assign(d, { v: f.fnc.v, fecha: f.fnc.fecha || d.fecha || null, fuente: 'Federación Nacional de Cafeteros · ' + url.replace(/^https:\/\/|\/.*$/g, ''), url });
    if (f.fnc.bolsaNY) d.bolsaCierre = f.fnc.bolsaNY;
    if (f.fnc.fecha) {
      const fila = { fecha: f.fnc.fecha, v: f.fnc.v, bolsaNY: f.fnc.bolsaNY || null };
      const i = hist.findIndex(h => h.fecha === f.fnc.fecha); if (i >= 0) hist[i] = fila; else hist.push(fila);
    }
  }
  if (f.ny) Object.assign(d, { bolsaNY: f.ny.v, bolsaHora: f.ny.hora, bolsaContrato: f.ny.contrato || null,
    bolsaFuente: 'Yahoo Finance · contrato C ' + (f.ny.contrato ? 'de ' + f.ny.contrato + ' (' + f.ny.simbolo + ')' : 'continuo (KC=F)') + ', con unos 15 min de retraso' });
  else if (fncNuevo && f.fnc.bolsaNY) Object.assign(d, { bolsaNY: f.fnc.bolsaNY, bolsaHora: null, bolsaContrato: null, bolsaFuente: 'FNC · cierre del ' + (f.fnc.fecha || '') });
  if (f.dolar) Object.assign(d, { dolar: f.dolar.v, dolarHora: f.dolar.hora, dolarFuente: 'Yahoo Finance · USD/COP, con unos 15 min de retraso' });
  if (f.trm) {
    Object.assign(d, { trm: f.trm.v, trmFecha: f.trm.fecha, trmFuente: 'Superintendencia Financiera · datos.gov.co' });
    f.trm.hist.forEach(x => { const i = trmHist.findIndex(h => h.fecha === x.fecha); if (i >= 0) trmHist[i] = x; else trmHist.push(x); });
  }
  hist.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  trmHist.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  d.historial = hist.slice(-1100); d.trmHist = trmHist.slice(-400); // unos tres años de precio y uno de TRM, para que la app muestre el periodo que se elija
  d.actualizado = isoBogota(ahoraMs);
  d.errores = f.errores || [];
  return d;
}

export async function guardarMercado(db, uid, fuentes, ahoraMs = Date.now()) {
  const ref = db.doc('usuarios/' + uid + '/mercado/fnc');
  return db.runTransaction(async tx => { const s = await tx.get(ref); const d = armarMercado(s.exists ? s.data() : null, fuentes, ahoraMs); tx.set(ref, d); return d; });
}

// Repite una vuelta cada «cada» minutos durante «minutos» minutos (una sola vuelta si minutos es 0).
// GitHub dispara la rutina programada pocas veces al día y con horas de atraso; así, cada corrida que llega
// se queda viva varias horas y actualiza cada 5 minutos. Un error en una vuelta no detiene las siguientes.
export async function enBucle(vuelta, { minutos = 0, cada = 5, ahora = () => Date.now(), dormir = ms => new Promise(r => setTimeout(r, ms)) } = {}) {
  const fin = ahora() + minutos * 60000; let n = 0;
  for (;;) {
    const t0 = ahora(); n++;
    try { await vuelta(n); } catch (e) { console.error('Vuelta ' + n + ':', e && e.message || e); }
    const proxima = t0 + cada * 60000;
    if (proxima > fin) return n;
    await dormir(Math.max(0, proxima - ahora()));
  }
}

const argNum = (nombre, def) => { const i = process.argv.indexOf(nombre); const v = i >= 0 ? Number(process.argv[i + 1]) : NaN; return v >= 0 ? v : def; };

async function main() {
  const seco = process.argv.includes('--seco');
  const minutos = argNum('--minutos', 0), cada = argNum('--cada', 5) || 5;
  const resumen = d => ({ fnc: d.v, fecha: d.fecha, fncFuente: d.fuente, bolsaNY: d.bolsaNY, bolsaContrato: d.bolsaContrato, bolsaHora: d.bolsaHora, bolsaCierre: d.bolsaCierre, dolar: d.dolar, dolarHora: d.dolarHora, trm: d.trm, trmFecha: d.trmFecha, errores: d.errores });
  let db = null;
  const vuelta = async n => {
    const f = await consultarFuentes(), hora = isoBogota(Date.now()).slice(11, 16);
    if (seco) { console.log('Vuelta ' + n + ' (' + hora + ') páginas FNC:', JSON.stringify(f.fncPaginas)); console.log('Prueba sin escribir:', JSON.stringify(resumen(armarMercado(null, f)), null, 1)); return; }
    if (!f.fnc && !f.ny && !f.dolar && !f.trm) { console.error('Vuelta ' + n + ' (' + hora + '): ninguna fuente respondió:', f.errores.join(' | ')); if (!minutos) process.exitCode = 1; return; }
    if (!db) {
      const { initializeApp, applicationDefault } = await import('firebase-admin/app');
      const { getFirestore } = await import('firebase-admin/firestore');
      initializeApp({ credential: applicationDefault() }); db = getFirestore();
    }
    const uids = process.env.SO_UIDS ? process.env.SO_UIDS.split(',').map(s => s.trim()).filter(Boolean) : (await db.collection('usuarios').listDocuments()).map(d => d.id);
    for (const uid of uids) { const d = await guardarMercado(db, uid, f); console.log('Vuelta ' + n + ' (' + hora + ') ' + uid.slice(0, 6) + '…', JSON.stringify(resumen(d))); }
    if (!uids.length) console.log('Sin cuentas en la base todavía.');
  };
  const n = await enBucle(vuelta, { minutos, cada });
  if (minutos) console.log('Listo: ' + n + ' vueltas en ' + minutos + ' minutos.');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main().catch(e => { console.error(e); process.exitCode = 1; });
