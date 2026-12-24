/* ================= v116 · Concepto técnico de cada cafeto y código de trazabilidad =================
   1 · Código profesional: cada planta lleva el código del lote que usa toda la cadena (sigla de la finca + lote),
       más surco y posición: TESO-L01-S03-P037. Los registros con el código anterior pasan solos al nuevo
       y las etiquetas QR viejas siguen abriendo su planta.
   2 · IA con foto en cualquier lugar: dentro de Claude usa Claude; fuera (GitHub Pages) usa Gemini por
       Firebase AI Logic, del mismo proyecto de Firebase de la app (plan Spark, sin costo).
   3 · Registro de la planta: foto con la cámara, foto de la galería o llenado en pantalla. La IA propone el
       concepto técnico y cada campo se puede corregir a mano; queda constancia de qué dijo la IA y qué se ajustó. */

/* ---------- 1 · Código de trazabilidad de lote y planta ---------- */
function codTraza116(l) { if (!l) return 'L00'; const f = fincas.find(x => x.id === l.fincaId) || fincas[0]; return siglaFinca(f) + '-' + codLoteCorto(l); }
const _geomLote116 = geomLote;
geomLote = function (l) { const g = _geomLote116.apply(this, arguments); if (!g || !g.plantas || !l) return g;
  const nuevo = codTraza116(l); if (g._c116 === nuevo) return g; const viejo = g._c116 || g.cod;
  if (viejo !== nuevo) { g.plantas.forEach(p => { if (String(p.cod).indexOf(viejo + '-S') === 0) p.cod = nuevo + p.cod.slice(viejo.length); }); g.idx = new Map(g.plantas.map(p => [p.cod, p])); g.cod = nuevo; }
  g.codCorto = codLoteCorto(l); g._c116 = nuevo; return g; };
/* Prefijos con los que pudo guardarse una planta de este lote antes */
function prefijosViejos116(l) { const n = codTraza116(l); const s = new Set([codigoLote(l)].concat(l.codsAnteriores116 || [])); if (l.codTraza116) s.add(l.codTraza116); s.delete(n); return [...s].filter(Boolean); }
/* Código vigente de una planta, aunque llegue con el formato anterior (etiqueta QR impresa, enlace viejo) */
function normalizar116(cod) { cod = String(cod || '').trim().toUpperCase(); if (!cod) return cod;
  for (const l of lotes) { const g = geomLote(l); if (g && g.idx && g.idx.has(cod)) return cod; }
  const corto = /^S(\d+)-P(\d+)$/.exec(cod); if (corto) { const l = lotes.find(x => geomLote(x)); return l ? geomLote(l).cod + '-' + cod : cod; }
  for (const l of lotes) for (const o of prefijosViejos116(l)) if (cod.indexOf(o + '-S') === 0) return codTraza116(l) + cod.slice(o.length);
  return cod; }
/* Pasa al código vigente todo lo que guarda códigos de planta. Corre antes de cada guardado y al abrir la app. */
function migrarCodigos116() {
  const M = new Map(); lotes.forEach(l => M.set(l.id, { nuevo: codTraza116(l), olds: prefijosViejos116(l) }));
  let n = 0; const todos = [...M.values()];
  const ren = (cod, loteId) => { if (!cod || typeof cod !== 'string') return cod; const m = loteId && M.get(loteId); for (const x of (m ? [m].concat(todos) : todos)) for (const o of x.olds) if (cod.indexOf(o + '-S') === 0) { n++; return x.nuevo + cod.slice(o.length); } return cod; };
  muestreos.forEach(m => { m.codigo = ren(m.codigo, m.loteId); });
  marcasPlanta.forEach(m => { m.codigo = ren(m.codigo, m.loteId); });
  novedadesPlanta.forEach(m => { m.codigo = ren(m.codigo, m.loteId); });
  planesMuestreo.forEach(p => { if (Array.isArray(p.codigos)) p.codigos = p.codigos.map(c => ren(c, p.loteId)); });
  const X = X32(); (X.diag || []).forEach(d => { d.codigo = ren(d.codigo, d.loteId); });
  if (X.plantas) { const nuevo = {}; Object.keys(X.plantas).forEach(k => { const k2 = ren(k); const v = X.plantas[k]; if (!nuevo[k2]) nuevo[k2] = v; else { ['fotos', 'ia'].forEach(c => { if (v[c]) nuevo[k2][c] = (nuevo[k2][c] || []).concat(v[c]); }); if (v.gps && !nuevo[k2].gps) nuevo[k2].gps = v.gps; } }); if (n) X.plantas = nuevo; }
  recorridos.forEach(r => { const m = M.get(r.loteId); if (m && m.olds.includes(r.cod)) { r.cod = m.nuevo; n++; } });
  lotes.forEach(l => { const nv = M.get(l.id).nuevo; if (l.codTraza116 !== nv) { const ant = (l.codTraza116 ? [l.codTraza116] : [codigoLote(l)]).filter(c => c && c !== nv); if (ant.length) l.codsAnteriores116 = [...new Set((l.codsAnteriores116 || []).concat(ant))].slice(-6); l.codTraza116 = nv; } });
  if (n) { try { registrarCambio('lote', '', 'Códigos de plantas', 'Edición', n + ' registros de plantas pasaron al código de trazabilidad (finca, lote, surco y planta).'); } catch (e) {} dlog('✓ v116: ' + n + ' códigos de planta actualizados'); }
  return n; }
const _asegurarCodigos116 = asegurarCodigos;
asegurarCodigos = function () { const r = _asegurarCodigos116.apply(this, arguments); try { migrarCodigos116(); } catch (e) { dlog('✗ códigos de planta: ' + e.message, 'err'); } return r; };
/* El código explicado por partes, para la ficha de la planta */
function anatomia116(cod) { const l = loteDeCodigo32(cod); const pc = parseCodigo(cod); if (!l || !pc) return ''; const f = fincas.find(x => x.id === l.fincaId) || {}; const sig = siglaFinca(f), lc = codLoteCorto(l);
  const P = [[sig, 'Finca', f.nombre || ''], [lc, 'Lote', l.nombre || ''], ['S' + String(pc.i).padStart(2, '0'), 'Surco', String(pc.i)], ['P' + String(pc.j).padStart(3, '0'), 'Planta', String(pc.j)]];
  return `<div class="cd116" aria-label="Código de trazabilidad ${esc(cod)}"><span class="cd116-t">Código de trazabilidad</span><div class="cd116-p">${P.map(([c, t, v], i) => `${i ? '<i>-</i>' : ''}<div><b>${esc(c)}</b><small>${esc(t)}</small><em>${esc(v)}</em></div>`).join('')}</div><p>El lote lleva el mismo código en la cosecha, el beneficio y la venta. Así cada taza se puede seguir hasta su planta.</p></div>`; }

/* ---------- 2 · IA con foto: Claude dentro de Claude, Gemini de Firebase fuera ---------- */
const IA116 = { sdk: 'https://www.gstatic.com/firebasejs/13.5.1/', modelos: ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'], m: null };
function errIA116(code, msg) { const e = new Error(msg); e.code = code; return e; }
const MSG_IA116 = {
  no_habilitada: 'La IA aún no está activada en tu proyecto de Firebase. Se activa una sola vez en la consola de Firebase: AI Logic › Comenzar › Gemini Developer API (plan gratis, sin tarjeta).',
  rate_limited: 'Se alcanzó el cupo gratis de análisis por ahora. Intenta en un rato: el cupo se renueva cada día.',
  red: 'Sin conexión a internet. La foto queda guardada y la puedes analizar cuando vuelva la señal.',
  modelo: 'El modelo de IA no respondió. Intenta de nuevo en unos minutos.',
  invalid_json: 'La IA no devolvió un concepto legible. Intenta con otra foto, más cerca y con buena luz.',
  cancelled: 'Análisis detenido.' };
function claseErrIA116(e) { const t = String((e && e.code) || '') + ' ' + String((e && e.message) || e || ''); const st = e && e.customErrorData && e.customErrorData.status;
  if ((e && e.name === 'AbortError') || /abort/i.test(t)) return 'cancelled';
  if (/api-not-enabled|SERVICE_DISABLED|has not been used|is disabled|not been enabled|API_KEY_SERVICE_BLOCKED|firebasevertexai/i.test(t) || st === 403) return 'no_habilitada';
  if (st === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(t)) return 'rate_limited';
  if (st === 404 || /\b404\b|NOT_FOUND|not found|is not supported|no-model|models\//i.test(t)) return 'modelo';
  if (/fetch-error|Failed to fetch|NetworkError|network/i.test(t) || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'red';
  return 'error'; }
async function cargarIA116() { if (IA116.m) return IA116.m; const cfg = await fb104Config(); if (!cfg) throw errIA116('sin_config', 'Esta copia de la app no tiene un proyecto de Firebase configurado.');
  let A, AI; try { [A, AI] = await Promise.all([import(IA116.sdk + 'firebase-app.js'), import(IA116.sdk + 'firebase-ai.js')]); } catch (e) { throw errIA116('red', MSG_IA116.red); }
  const app = A.getApps().find(a => a.name === 'so-ia') || A.initializeApp(cfg, 'so-ia'); IA116.m = { AI, ai: AI.getAI(app, { backend: new AI.GoogleAIBackend() }) }; return IA116.m; }
function b64De116(x) { if (typeof x === 'string') return Promise.resolve({ data: x.split(',')[1], mimeType: (/data:([^;]+)/.exec(x) || [])[1] || 'image/jpeg' });
  return new Promise((ok, mal) => { const fr = new FileReader(); fr.onerror = () => mal(new Error('No se pudo leer la imagen.')); fr.onload = () => ok({ data: String(fr.result).split(',')[1], mimeType: x.type || 'image/jpeg' }); fr.readAsDataURL(x); }); }
function jsonDe116(t) { t = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, ''); try { return JSON.parse(t); } catch (e) { const i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i >= 0 && j > i) try { return JSON.parse(t.slice(i, j + 1)); } catch (e2) {} } throw errIA116('invalid_json', MSG_IA116.invalid_json); }
/* Mismo contrato que la IA de Claude: json(prompt, { images, signal }) */
const geminiIA116 = { proveedor: 'gemini', async json(prompt, o) { o = o || {}; if (window.__iaPrueba116) return window.__iaPrueba116(prompt, o);
  const m = await cargarIA116(); const parts = [{ text: prompt }]; for (const im of (o.images || [])) parts.push({ inlineData: await b64De116(im) });
  let guardado = null; try { guardado = localStorage.getItem('so-ia-modelo'); } catch (e) {} const lista = [...new Set([guardado].concat(IA116.modelos).filter(Boolean))]; let ult = null;
  for (const nombre of lista) { try { const model = m.AI.getGenerativeModel(m.ai, { model: nombre, generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } });
      const r = await model.generateContent(parts, o.signal ? { signal: o.signal } : undefined); const res = jsonDe116(r.response.text()); try { localStorage.setItem('so-ia-modelo', nombre); } catch (e) {} return res; }
    catch (e) { if (e && e.code === 'invalid_json') throw e; const c = claseErrIA116(e); ult = e; if (c !== 'modelo') throw errIA116(c, MSG_IA116[c] || ('No se pudo analizar: ' + ((e && e.message) || e))); } }
  throw errIA116('modelo', MSG_IA116.modelo + (ult && ult.message ? ' (' + String(ult.message).slice(0, 120) + ')' : '')); } };
/* La IA de los diagnósticos (v32) y de cada planta (v83) ahora también funciona fuera de Claude */
sample32 = async function () { if (_sample32) return _sample32; let s = null; try { s = (window.claude && window.claude.use) ? await window.claude.use('sample') : null; } catch (e) { s = null; }
  if (!s) { let cfg = null; try { cfg = window.__iaPrueba116 ? {} : await fb104Config(); } catch (e) {} s = cfg ? geminiIA116 : null; }
  _sample32 = s; return s; };
function nombreIA116() { return _sample32 && _sample32.proveedor === 'gemini' ? 'Gemini' : 'Claude'; }

/* ---------- 3 · Registro de la planta con concepto técnico ---------- */
const OPC116 = {
  estado: ['Sana', 'Con problema', 'Podada o zoca', 'Resembrada', 'Ausente', 'Muerta'],
  vigor: ['1', '2', '3', '4', '5'],
  severidad: ['ninguna', 'leve', 'moderada', 'severa'],
  follaje: ['Verde intenso', 'Verde normal', 'Verde claro', 'Amarillento', 'Con manchas', 'Defoliado'],
  estadio: ['Vegetativo', 'Floración', 'Fruto verde', 'Pintón', 'Maduro', 'Sobremaduro', 'Poscosecha'],
  carga: ['ninguna', 'baja', 'media', 'alta'] };
const VIGOR116 = ['Muy bajo', 'Bajo', 'Medio', 'Bueno', 'Excelente'];
const LETRA116 = { 'Sana': 'S', 'Con problema': 'P', 'Podada o zoca': 'Z', 'Resembrada': 'R', 'Ausente': 'A', 'Muerta': 'M' };
const ORIGEN116 = { ia: 'Concepto de la IA', ajustado: 'IA corregida a mano', manual: 'Registrado a mano' };
let CP116 = null;
function promptPlanta116(D) { const l = D.l; const f = l ? (fincas.find(x => x.id === l.fincaId) || {}) : {}; const pc = D.pc || {};
  return `Eres ingeniero agrónomo especialista en café arábica en Colombia (referencias técnicas: Cenicafé y la Federación Nacional de Cafeteros). Mira la foto de UNA planta de café y emite su concepto técnico.

DATOS DE LA PLANTA
Código ${D.cod}: finca ${f.nombre || '—'}, ${l ? l.nombre : 'lote sin nombre'}, surco ${pc.i || '?'}, planta ${pc.j || '?'}.
Variedad: ${nombreVariedad(l && l.variedadId) || 'sin dato'}. Edad: ${num(redondear(D.edad, 1))} años${D.zoca ? ' desde el zoqueo' : ''}. Etapa del lote según el registro fenológico: ${D.bbch != null ? 'BBCH ' + D.bbch : 'sin dato'}.
${D.ia && D.ia[0] ? 'Último concepto registrado (' + D.ia[0].fecha + '): ' + (D.ia[0].res.estado || '') + (D.ia[0].res.problemas && D.ia[0].res.problemas.length ? ', ' + D.ia[0].res.problemas.join(', ') : '') + '.' : 'Sin conceptos anteriores.'}
${(() => { try { return contextoLote32(l); } catch (e) { return ''; } })()}

REGLAS
- Describe solo lo que se ve en la foto; no inventes síntomas. El contexto ayuda a interpretar, pero manda la foto.
- Si la foto no muestra con claridad una planta de café, usa "estado":"No se ve una planta" y confianza baja.
- "problemas" solo con valores de esta lista: ${PROB55.map(p => '"' + p + '"').join(', ')}.
- "concepto": 2 a 4 frases en español de Colombia, claras para el caficultor: arquitectura y vigor, follaje, sanidad y fruto.
- "recomendacion": una acción práctica y concreta, o vacía si está sana. Prioriza manejo cultural y nutrición; si nombras un producto, solo el ingrediente activo genérico.

Responde SOLO con un objeto JSON con esta forma exacta:
{"estado":"Sana"|"Con problema"|"Podada o zoca"|"Resembrada"|"Muerta"|"No se ve una planta","vigor":1-5,"problemas":[],"severidad":"ninguna"|"leve"|"moderada"|"severa","follaje":${OPC116.follaje.map(x => '"' + x + '"').join('|')},"estadio":${OPC116.estadio.map(x => '"' + x + '"').join('|')},"frutos":{"carga":"ninguna"|"baja"|"media"|"alta"},"altura_m":número o null,"concepto":"","recomendacion":"","calidadFoto":"buena"|"regular"|"mala","confianza":0-1}`; }
/* Respuesta de la IA → campos del formulario (lo que no encaje queda vacío para llenarlo a mano) */
function formDeIA116(r) { r = r || {}; const en = (v, ops) => { const s = String(v == null ? '' : v).trim().toLowerCase(); return ops.find(o => o.toLowerCase() === s) || ''; };
  let est = en(r.estado, OPC116.estado); if (!est && /zoca|podad/i.test(r.estado || '')) est = 'Podada o zoca'; if (!est && /resembr/i.test(r.estado || '')) est = 'Resembrada';
  const v = Math.round(Number(r.vigor)); return { estado: est, vigor: v >= 1 && v <= 5 ? String(v) : '', problemas: (Array.isArray(r.problemas) ? r.problemas : []).map(p => en(p, PROB55)).filter(Boolean),
    severidad: en(r.severidad, OPC116.severidad), follaje: en(r.follaje, OPC116.follaje), estadio: en(r.estadio || (r.frutos && r.frutos.maduracion), OPC116.estadio), carga: en((r.frutos || {}).carga || r.carga, OPC116.carga),
    altura: r.altura_m != null && isFinite(Number(r.altura_m)) && Number(r.altura_m) > 0 ? String(redondear(Number(r.altura_m), 2)) : '', concepto: String(r.concepto || (r.observacion !== 'Registrado a mano' && r.observacion) || '').trim(), recomendacion: String(r.recomendacion || '').trim() }; }
function formVacio116(D) { const u = D && D.ia && D.ia[0] && D.ia[0].res; const b = u ? formDeIA116(u) : {}; return { estado: '', vigor: b.vigor || '', problemas: [], severidad: '', follaje: b.follaje || '', estadio: b.estadio || '', carga: b.carga || '', altura: b.altura || '', concepto: '', recomendacion: '' }; }
function datosSeguro116(cod) { try { return datosPlanta83(cod); } catch (e) { return { cod, pc: parseCodigo(cod), l: loteDeCodigo32(cod), edad: 3, est: 'S', probs: [], vigor: 4, bbch: null, H: [], ia: [] }; } }
/* Entrada: desde la ficha, el mapa o un recorrido surco a surco. opts.rec → vuelve al recorrido; opts.editar → corrige el último concepto */
function abrirConcepto116(cod, opts) { opts = opts || {}; cod = normalizar116(cod); const D = datosSeguro116(cod);
  CP116 = { cod, rec: !!opts.rec, D, foto: null, fotoId: null, ia: null, form: formVacio116(D), fase: 'elegir', err: '', ctl: null, editar: null };
  if (opts.editar != null) { const px = (X32().plantas || {})[cod] || {}; const e = (px.ia || [])[opts.editar]; if (e) { CP116.editar = opts.editar; CP116.ia = e.ia || null; CP116.fotoId = e.fotoId || null; CP116.form = Object.assign(formVacio116(D), formDeIA116(e.res)); CP116.fase = 'editar'; CP116.manual = !e.ia; if (e.fotoId) leerImg32(e.fotoId).then(d => { if (CP116 && CP116.fotoId === e.fotoId) { CP116.foto = d; pintarConcepto116(); } }); } }
  if (opts.directo === 'camara' || opts.directo === 'galeria') { pintarConcepto116(); fotoConcepto116(opts.directo === 'camara'); return; }
  if (opts.directo === 'manual') { CP116.fase = 'editar'; CP116.manual = true; }
  pintarConcepto116(); sample32().then(() => { if (CP116 && CP116.fase === 'elegir' && _sample32 === null) pintarConcepto116(); }); }
function cabecera116(c) { const pc = parseCodigo(c.cod) || {}; const l = c.D.l; return `<div class="cp116-h"><div><span class="cp116-k">Registro de la planta</span><h3>Planta <b>${esc(c.cod)}</b></h3><p>${esc(l ? l.nombre : '')}${pc.i ? ' · surco ' + pc.i + ' · planta ' + pc.j : ''}${c.D.edad ? ' · ' + num(redondear(c.D.edad, 1)) + ' años' : ''}</p></div></div>`; }
const ICO116 = {
  cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.3-2h5l1.3 2h1.7A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>',
  gal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17.5 5-5 3.5 3.5 2.5-2.5 5 4.5"/></svg>',
  man: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19.5h14"/><path d="M14.8 4.8a2 2 0 0 1 2.8 2.8L9 16.2 5.5 17l.8-3.5z"/></svg>',
  hoja: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/></svg>' };
function pintarConcepto116() { const c = CP116; if (!c) return; const sinIA = _sample32 === null;
  if (c.fase === 'elegir') { const px = (X32().plantas || {})[c.cod] || {}; const fotos = (px.fotos || []).slice(-4).reverse();
    openModal(`${cabecera116(c)}<p class="cp116-i">Tome o suba una foto de la planta y ${sinIA ? 'regístrela' : 'la IA le da su concepto técnico'}. Usted lo revisa y corrige lo que haga falta antes de guardar.</p>
      <div class="cp116-op"><button type="button" class="cp116-t" onclick="fotoConcepto116(true)"><i>${ICO116.cam}</i><b>Tomar foto</b><small>Abre la cámara</small></button><button type="button" class="cp116-t" onclick="fotoConcepto116(false)"><i>${ICO116.gal}</i><b>Subir foto</b><small>Desde la galería</small></button><button type="button" class="cp116-t" onclick="manualConcepto116()"><i>${ICO116.man}</i><b>Llenar en pantalla</b><small>Sin foto</small></button></div>
      ${fotos.length ? `<div class="cp116-ya"><span>O analice una foto que ya tiene la planta</span><div>${fotos.map(f => `<button type="button" onclick="fotoGuardada116('${esc(f.id)}')" aria-label="Analizar la foto del ${esc(fechaCorta(f.fecha))}"><img data-i32="${esc(f.id)}" alt="" hidden><small>${esc(fechaCorta(f.fecha))}</small></button>`).join('')}</div></div>` : ''}
      <div class="cp116-tip">${ICO116.hoja}<p><b>Para un buen concepto:</b> la planta completa, de frente, a metro y medio, con luz pareja y sin contraluz.</p></div>
      ${sinIA ? '<p class="cp116-av">La IA no está disponible en esta vista. Puede tomar la foto y llenar el concepto a mano.</p>' : ''}
      <div class="modal-actions"><button class="btn ghost" onclick="cerrarConcepto116()">${c.rec ? 'Volver al recorrido' : 'Cancelar'}</button></div>`, true); hidratar32(document.getElementById('modal-box')); return; }
  if (c.fase === 'analizando') { openModal(`${cabecera116(c)}<div class="cp116-an"><div class="cp116-ft"><img src="${c.foto}" alt="Foto de la planta"><i class="cp116-scan"></i></div><div class="cp116-w"><span class="cp116-pulse"></span><b>Leyendo la planta…</b><small id="cp116-s">${esc(nombreIA116())} revisa arquitectura, follaje, sanidad y fruto. Suele tardar entre 10 y 40 segundos.</small></div></div>
      <div class="modal-actions"><button class="btn ghost" onclick="detenerConcepto116()">Detener y llenar a mano</button></div>`, true); return; }
  /* Edición */
  const F = c.form, A = c.ia ? formDeIA116(c.ia) : null; const aj = k => A && JSON.stringify(A[k]) !== JSON.stringify(F[k]) && (A[k] !== '' || (Array.isArray(F[k]) ? F[k].length : F[k] !== ''));
  const marca = k => aj(k) ? '<em class="cp116-aj">corregido</em>' : (A && A[k] !== '' && !(Array.isArray(A[k]) && !A[k].length) ? '<em class="cp116-ia">IA</em>' : '');
  const chips = (k, ops, lbl) => `<div class="cp116-c" role="group" aria-label="${esc(k)}">${ops.map((o, i) => `<button type="button" class="${(Array.isArray(F[k]) ? F[k].includes(o) : F[k] === o) ? 'on' : ''}" onclick="campo116('${k}','${esc(o)}')">${esc(lbl ? lbl[i] : o)}</button>`).join('')}</div>`;
  const conf = c.ia ? Math.round(Number(c.ia.confianza || 0) * (Number(c.ia.confianza) > 1 ? 1 : 100)) : null; const noPlanta = c.ia && /no se ve/i.test(String(c.ia.estado || ''));
  openModal(`${cabecera116(c)}
    <div class="cp116-ed">${c.foto ? `<div class="cp116-fx"><img src="${c.foto}" alt="Foto de la planta">${c.ia ? `<div class="cp116-badge"><b>${esc(nombreIA116())}</b><span>${conf != null ? conf + ' % de confianza' : ''}${c.ia.calidadFoto ? ' · foto ' + esc(c.ia.calidadFoto) : ''}</span><i style="--p:${conf || 0}%"></i></div>` : ''}</div>` : ''}
    <div class="cp116-fm">
      ${c.err ? `<p class="cp116-av">${esc(c.err)}</p>` : ''}${noPlanta ? '<p class="cp116-av">La IA no ve con claridad una planta en la foto. Tome otra más cerca, o registre el estado a mano.</p>' : ''}${conf != null && conf < 50 && !noPlanta ? '<p class="cp116-av">Confianza baja: revise el concepto con cuidado o tome otra foto con mejor luz.</p>' : ''}
      ${!c.ia && !c.err ? `<p class="cp116-i">${c.foto ? 'Registre lo que ve en la planta.' : 'Registre la planta sin foto. Los campos que deje vacíos no se guardan.'}</p>` : ''}
      <div class="cp116-f"><label>Estado ${marca('estado')}</label>${chips('estado', OPC116.estado)}</div>
      <div class="cp116-f"><label>Vigor ${marca('vigor')}</label>${chips('vigor', OPC116.vigor, VIGOR116)}</div>
      <div class="cp116-f ${F.estado === 'Sana' && !F.problemas.length ? 'cp116-min' : ''}"><label>Problemas que se ven ${marca('problemas')}</label>${chips('problemas', PROB55)}</div>
      <div class="cp116-f"><label>Severidad ${marca('severidad')}</label>${chips('severidad', OPC116.severidad)}</div>
      <div class="cp116-f"><label>Follaje ${marca('follaje')}</label>${chips('follaje', OPC116.follaje)}</div>
      <div class="cp116-f"><label>Etapa que se ve ${marca('estadio')}</label>${chips('estadio', OPC116.estadio)}</div>
      <div class="cp116-2"><div class="cp116-f"><label>Carga de frutos ${marca('carga')}</label>${chips('carga', OPC116.carga)}</div><div class="cp116-f"><label for="cp116-alt">Altura ${marca('altura')}</label><div class="cp116-n"><input id="cp116-alt" type="text" inputmode="decimal" data-sin-formato value="${esc(String(F.altura).replace('.', ','))}" placeholder="1,6" oninput="CP116.form.altura=this.value.replace(',','.')"><span>m</span></div></div></div>
      <div class="cp116-f"><label for="cp116-con">Concepto técnico ${marca('concepto')}</label><textarea id="cp116-con" rows="4" placeholder="Por ejemplo: planta con buena arquitectura y ramas productivas completas; follaje verde normal; pocas lesiones de roya en hojas bajeras." oninput="CP116.form.concepto=this.value">${esc(F.concepto)}</textarea></div>
      <div class="cp116-f"><label for="cp116-rec">Recomendación ${marca('recomendacion')}</label><textarea id="cp116-rec" rows="2" placeholder="Acción práctica, si hace falta" oninput="CP116.form.recomendacion=this.value">${esc(F.recomendacion)}</textarea></div>
      ${c.ia ? `<p class="cp116-ley"><em class="cp116-ia">IA</em> lo propuso la IA · <em class="cp116-aj">corregido</em> lo cambió usted. Se guardan los dos.</p>` : ''}
    </div></div>
    <div class="modal-actions cp116-acc"><button class="btn ghost" onclick="cerrarConcepto116()">Cancelar</button>${c.foto && !sinIA ? `<button class="btn ghost" onclick="reanalizar116()">Analizar otra vez</button>` : ''}<button class="btn primary" onclick="guardarConcepto116()">Guardar concepto</button></div>`, true); }
function campo116(k, v) { const c = CP116; if (!c) return; const g = id => document.getElementById(id); if (g('cp116-con')) { c.form.concepto = g('cp116-con').value; c.form.recomendacion = g('cp116-rec').value; c.form.altura = g('cp116-alt').value.replace(',', '.'); }
  const F = c.form; if (Array.isArray(F[k])) { F[k] = F[k].includes(v) ? F[k].filter(x => x !== v) : F[k].concat([v]); if (k === 'problemas' && F[k].length && (!F.estado || F.estado === 'Sana')) F.estado = 'Con problema'; }
  else F[k] = F[k] === v ? '' : v; if (k === 'estado' && v === 'Sana' && F.estado === 'Sana') { F.problemas = []; if (!F.severidad) F.severidad = 'ninguna'; }
  const box = document.getElementById('modal-box'); const y = box ? box.scrollTop : 0; pintarConcepto116(); if (box) box.scrollTop = y; }
async function fotoConcepto116(camara) { const c = CP116; if (!c) return; const f = await pedirFoto32(camara); if (!f || CP116 !== c) return; let d; try { d = await reducirImagen32(f, 1280, 0.78); } catch (e) { toast('No se pudo leer la foto.', 'err'); return; }
  c.foto = d; c.fotoId = null; await analizarConcepto116(); }
async function fotoGuardada116(id) { const c = CP116; if (!c) return; const d = await leerImg32(id); if (!d) { toast('No se pudo abrir esa foto.', 'err'); return; } c.foto = d; c.fotoId = id; await analizarConcepto116(); }
function manualConcepto116() { const c = CP116; if (!c) return; c.fase = 'editar'; c.manual = true; c.err = ''; pintarConcepto116(); }
function reanalizar116() { if (CP116 && CP116.foto) analizarConcepto116(); }
function detenerConcepto116() { const c = CP116; if (!c) return; if (c.ctl) try { c.ctl.abort(); } catch (e) {} c.fase = 'editar'; c.err = c.err || ''; pintarConcepto116(); }
function cerrarConcepto116() { const c = CP116; if (c && c.ctl) try { c.ctl.abort(); } catch (e) {} CP116 = null; if (c && c.rec) { closeModal(); try { pintar55(true); } catch (e) {} } else if (c) { try { fichaPlanta32(c.cod); } catch (e) { closeModal(); } } else closeModal(); }
async function analizarConcepto116() { const c = CP116; if (!c || !c.foto) return; c.err = ''; const S = await sample32();
  if (!S) { c.fase = 'editar'; c.err = 'La IA no está disponible en esta vista. Registre el concepto a mano; la foto se guarda con él.'; pintarConcepto116(); return; }
  c.fase = 'analizando'; c.ctl = new AbortController(); pintarConcepto116(); const t0 = Date.now(); const reloj = setInterval(() => { const e = document.getElementById('cp116-s'); if (e) e.textContent = nombreIA116() + ' revisa arquitectura, follaje, sanidad y fruto · ' + Math.round((Date.now() - t0) / 1000) + ' s'; }, 1000);
  try { const res = await S.json(promptPlanta116(c.D), { images: [blob32(c.foto)], signal: c.ctl.signal, cache: false, modelTier: 'default' }); if (CP116 !== c) return;
    if (!res || typeof res !== 'object' || !res.estado) throw errIA116('invalid_json', MSG_IA116.invalid_json); c.ia = res; c.form = Object.assign(formVacio116(c.D), formDeIA116(res)); c.manual = false; }
  catch (e) { if (CP116 !== c) return; const k = e && e.code; c.err = k === 'cancelled' ? '' : k === 'not_granted' ? 'No se dio permiso para usar la IA. Puede registrar el concepto a mano.' : (e && e.message && (MSG_IA116[k] || k === 'no_habilitada' || /IA|cupo|conexión|modelo/.test(e.message))) ? e.message : MSG_IA116[k] || ('No se pudo analizar la foto' + (e && e.message ? ': ' + e.message : '') + '. Puede registrar el concepto a mano.'); }
  finally { clearInterval(reloj); if (CP116 === c) { c.ctl = null; c.fase = 'editar'; pintarConcepto116(); } } }
async function guardarConcepto116() { const c = CP116; if (!c) return; const g = id => document.getElementById(id); if (g('cp116-con')) { c.form.concepto = g('cp116-con').value.trim(); c.form.recomendacion = g('cp116-rec').value.trim(); c.form.altura = g('cp116-alt').value.replace(',', '.').trim(); }
  const F = c.form; if (!F.estado) { toast('Elija el estado de la planta.', 'err'); return; } if (F.altura && !(Number(F.altura) > 0 && Number(F.altura) < 8)) { toast('Revise la altura: va en metros, por ejemplo 1,6.', 'err'); return; }
  const cod = c.cod; const p = plantaX32(cod); p.fotos = p.fotos || []; p.ia = p.ia || [];
  if (c.foto && !c.fotoId) { const id = uid('pl'); try { await guardarImg32(id, c.foto.length > 300000 ? await reducirImagen32(blob32(c.foto), 1000, 0.66) : c.foto); p.fotos.push({ id, fecha: hoyLocal() }); c.fotoId = id; } catch (e) { toast('La foto no se pudo guardar: ' + e.message, 'err'); } }
  const A = c.ia ? formDeIA116(c.ia) : null; const ajustes = A ? Object.keys(F).filter(k => JSON.stringify(A[k]) !== JSON.stringify(F[k])) : [];
  const origen = !c.ia ? 'manual' : ajustes.length ? 'ajustado' : 'ia';
  const res = { estado: F.estado, vigor: F.vigor ? Number(F.vigor) : null, problemas: F.problemas.slice(), severidad: F.severidad, follaje: F.follaje, estadio: F.estadio, frutos: { carga: F.carga, maduracion: F.estadio }, altura_m: F.altura ? Number(F.altura) : null,
    concepto: F.concepto, observacion: F.concepto || (origen === 'manual' ? 'Registrado a mano' : ''), recomendacion: F.recomendacion, confianza: c.ia ? Number(c.ia.confianza) || null : null, manual: origen === 'manual' };
  const reg = { fecha: hoyLocal(), creado: ahoraISO(), fotoId: c.fotoId || null, origen, ajustes, proveedor: c.ia ? nombreIA116() : null, ia: c.ia ? JSON.parse(JSON.stringify(c.ia)) : null, res };
  if (c.editar != null && p.ia[c.editar]) { reg.fecha = p.ia[c.editar].fecha; reg.editado = ahoraISO(); p.ia[c.editar] = reg; } else p.ia.push(reg);
  const l = c.D.l || loteDeCodigo32(cod); const loteId = l ? l.id : mapaSt.loteId; const e = LETRA116[F.estado] || 'S';
  const MARCA = { P: 'Observación', Z: 'Zoca', A: 'Faltante', M: 'Faltante', R: 'Resiembra' }; const ant = marcaDe(cod);
  if (MARCA[e]) { if (!(e === 'P' && ant && ant.estado === 'Tratada')) { marcasPlanta = marcasPlanta.filter(m => m.codigo !== cod); marcasPlanta.push({ codigo: cod, loteId, estado: MARCA[e], fecha: hoyLocal(), obs: F.problemas.join(', ') }); } }
  else if (e === 'S' && ant && ant.estado === 'Observación') marcasPlanta = marcasPlanta.filter(m => m.codigo !== cod);
  novedadesPlanta.push({ id: uid('nv'), codigo: cod, loteId, estado: MARCA[e] || '', fecha: hoyLocal(), obs: ORIGEN116[origen] + ': ' + F.estado + (F.problemas.length ? ' (' + F.problemas.join(', ') + ')' : '') + (F.concepto ? '. ' + F.concepto.slice(0, 160) : ''), creado: ahoraISO() });
  try { registrarCambio('planta', cod, 'Planta ' + cod, c.editar != null ? 'Edición' : 'Creación', ORIGEN116[origen] + ' · ' + F.estado + (ajustes.length ? ' · corregido: ' + ajustes.join(', ') : ''), { loteId }); } catch (x) {}
  if (c.rec && RC) { const r = rec55(RC.id); const x = r && r.surcos[RC.s]; if (x && RC.i83 != null) { const i = RC.i83; x.e = x.e.slice(0, i) + e + x.e.slice(i + 1); x.pr = x.pr || {}; x.ob = x.ob || {}; if (e === 'P') x.pr[i] = (F.problemas.length ? F.problemas : ['Otro']).join('|'); else delete x.pr[i]; if (F.concepto) x.ob[i] = (origen === 'manual' ? '' : 'IA: ') + F.concepto.slice(0, 140); try { guardarLuego55(); } catch (z) {} } }
  guardarEstado(); const rec = c.rec; CP116 = null; toast('Concepto de ' + cod + ' guardado.', 'ok');
  if (rec) { closeModal(); try { pintar55(true); } catch (z) {} } else { fichaPlanta32(cod); try { renderMapa(); } catch (z) {} } }
/* Toda entrada vieja al análisis abre el nuevo registro */
analizarPlanta83 = function (cod, desdeRec) { abrirConcepto116(cod, { rec: !!desdeRec, directo: desdeRec ? 'camara' : null }); };

/* ---------- 4 · La ficha de la planta: código explicado, concepto vigente y las tres formas de registrar ---------- */
function tarjetaConcepto116(cod) { const px = (X32().plantas || {})[cod] || {}; const L = px.ia || []; if (!L.length) return '';
  let k = 0; L.forEach((x, i) => { if (String(x.fecha) >= String(L[k].fecha)) k = i; }); const x = L[k], r = x.res || {}; const og = x.origen || (r.manual ? 'manual' : 'ia');
  const ec = r.estado === 'Sana' ? 'ok' : r.estado === 'Con problema' ? 'warn' : /zoca|podad|resembr/i.test(r.estado || '') ? 'info' : 'mal';
  return `<div class="cpt116"><div class="cpt116-h"><span class="cpt116-o ${og}">${esc(ORIGEN116[og] || 'Concepto')}</span><time>${esc(fechaLarga(x.fecha))}</time></div>
    <div class="cpt116-b">${x.fotoId ? `<img data-i32="${esc(x.fotoId)}" alt="Foto del concepto" hidden>` : ''}<div><div class="pl83-e ${ec}"><i></i>${esc(r.estado || '—')}${(r.problemas || []).length ? ' · ' + r.problemas.map(esc).join(', ') : ''}</div>
      <div class="cpt116-k">${r.vigor ? `<span>Vigor <b>${esc(VIGOR116[r.vigor - 1] || r.vigor)}</b></span>` : ''}${r.severidad ? `<span>Severidad <b>${esc(r.severidad)}</b></span>` : ''}${r.follaje ? `<span>Follaje <b>${esc(r.follaje)}</b></span>` : ''}${r.estadio ? `<span>Etapa <b>${esc(r.estadio)}</b></span>` : ''}${(r.frutos || {}).carga ? `<span>Frutos <b>${esc(r.frutos.carga)}</b></span>` : ''}${r.altura_m ? `<span>Altura <b>${num(r.altura_m)} m</b></span>` : ''}</div>
      ${r.concepto || (r.observacion && r.observacion !== 'Registrado a mano') ? `<p>${esc(r.concepto || r.observacion)}</p>` : ''}${r.recomendacion ? `<p class="r">${esc(r.recomendacion)}</p>` : ''}
      ${og === 'ajustado' && (x.ajustes || []).length ? `<small class="cpt116-x">Corregido a mano: ${x.ajustes.map(a => ({ estado: 'estado', vigor: 'vigor', problemas: 'problemas', severidad: 'severidad', follaje: 'follaje', estadio: 'etapa', carga: 'frutos', altura: 'altura', concepto: 'concepto', recomendacion: 'recomendación' }[a] || a)).join(', ')}</small>` : ''}
      <button type="button" class="link cpt116-e" onclick="abrirConcepto116('${esc(cod)}',{editar:${k}})">Corregir este concepto</button></div></div></div>`; }
(function () { const _f = fichaPlanta32; fichaPlanta32 = function (cod) { cod = normalizar116(cod); const r = _f.call(this, cod); try { const box = document.getElementById('modal-box'); if (!box || !box.querySelector('.pl32')) return r;
  const h = box.querySelector('h3'); if (h && !box.querySelector('.cd116')) h.insertAdjacentHTML('afterend', anatomia116(cod));
  const a = box.querySelector('.pl83-a'); if (a) a.innerHTML = `<div class="cp116-tr"><span>Registrar el estado de la planta</span><div><button class="btn primary small" onclick="abrirConcepto116('${esc(cod)}',{directo:'camara'})">${ICO116.cam}Tomar foto</button><button class="btn ghost small" onclick="abrirConcepto116('${esc(cod)}',{directo:'galeria'})">${ICO116.gal}Subir foto</button><button class="btn ghost small" onclick="abrirConcepto116('${esc(cod)}',{directo:'manual'})">${ICO116.man}Llenar en pantalla</button></div></div>`;
  const ia = box.querySelector('.pl83-ia'); const t = tarjetaConcepto116(cod); if (ia) { if (t) ia.outerHTML = t; else ia.remove(); } else if (t && a) a.insertAdjacentHTML('beforebegin', t);
  hidratar32(box); } catch (e) { dlog('✗ ficha planta 116: ' + e.message, 'err'); } return r; }; })();
(function () { const _d = diagnostico32; diagnostico32 = function (loteId, codigo) { return _d.call(this, loteId, codigo ? normalizar116(codigo) : codigo); }; })();
(function () { const _r = renderPlantaSel; renderPlantaSel = function () { const r = _r.apply(this, arguments); try { const h = document.getElementById('mp-planta'); const b = h && [...h.querySelectorAll('.pl83-mini button')].find(x => /Foto e IA/.test(x.textContent)); if (b) b.textContent = 'Registrar estado'; } catch (e) {} return r; }; })();
