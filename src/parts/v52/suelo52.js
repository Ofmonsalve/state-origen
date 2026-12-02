/* ================= v52 · Análisis de suelo desde PDF o foto, fertilización por marca y control por producto comercial =================
   1. El análisis se registra de dos maneras, siempre disponibles: a mano o subiendo el PDF (o foto) del laboratorio;
      la app lee el documento con IA, llena el formulario y usted revisa antes de guardar.
   2. Con la necesidad de cada lote (N, P2O5, K2O, MgO, S) arma combinaciones de fertilizantes comerciales y las ordena.
   3. Recomienda productos de control de roya, broca y arvenses según el estado del cultivo (dosis de Cenicafé cuando están publicadas). */

/* ---------- Catálogo de fertilizantes (composición en %, verificada en fichas o en el empaque) ---------- */
const FERT52 = [
  { id: 'hydran', marca: 'Yara', nombre: 'YaraMila Hydran 19-4-19-3', tipo: 'compuesto', N: 19, P2O5: 4, K2O: 19, MgO: 3, S: 1.8, B: 0.1, Zn: 0.1, nota: 'Nitrógeno mitad nítrico y mitad amoniacal; trae boro y zinc.' },
  { id: 'remital', marca: 'Yara', nombre: 'YaraMila Remital 17-6-18-2', tipo: 'compuesto', N: 17, P2O5: 6, K2O: 18, MgO: 2, nota: 'Con magnesio, azufre, boro y zinc según la etiqueta.' },
  { id: 'nutrimon', marca: 'Nutrimon (Monómeros)', nombre: 'Producción 17-6-18-2', tipo: 'compuesto', N: 17, P2O5: 6, K2O: 18, MgO: 2, nota: 'La fórmula cafetera más usada en Colombia.' },
  { id: 'disan', marca: 'Disan', nombre: 'Desarrollo 23-4-21-2 + 2 S', tipo: 'compuesto', N: 23, P2O5: 4, K2O: 21, MgO: 2, S: 2, nota: 'Más nitrógeno y potasio por bulto.' },
  { id: 'agrocafe', marca: 'Agrocafé', nombre: 'Producción 17-6-18-2', tipo: 'compuesto', N: 17, P2O5: 6, K2O: 18, MgO: 2, nota: 'Distribuido por los almacenes del gremio cafetero.' },
  { id: 'f25', marca: 'Varias marcas', nombre: '25-4-24', tipo: 'compuesto', N: 25, P2O5: 4, K2O: 24, nota: 'Alta concentración de N y K; sin magnesio.' },
  { id: 'urea', marca: 'Monómeros, Yara y otras', nombre: 'Urea 46-0-0', tipo: 'simple', N: 46 },
  { id: 'dap', marca: 'Monómeros, Nitrosoil y otras', nombre: 'DAP 18-46-0', tipo: 'simple', N: 18, P2O5: 46 },
  { id: 'kcl', marca: 'Monómeros y otras', nombre: 'Cloruro de potasio 0-0-60', tipo: 'simple', K2O: 60 },
  { id: 'sam', marca: 'Nitrosoil y otras', nombre: 'Sulfato de amonio 21-0-0-24 S', tipo: 'simple', N: 21, S: 24 },
  { id: 'smg', marca: 'Varias marcas', nombre: 'Sulfato de magnesio (16 % MgO, 13 % S)', tipo: 'simple', MgO: 16, S: 13 },
  { id: 'nitrabor', marca: 'Yara', nombre: 'YaraLiva Nitrabor', tipo: 'simple', N: 15.4, CaO: 25.6, B: 0.3, nota: 'Nitrógeno nítrico con calcio y boro.' }];
const FOL52 = [
  { k: 'B', marca: 'Yara', nombre: 'YaraVita Bortrac 150', comp: 'Boro 150 g/L', uso: 'Boro bajo: aplicar antes y después de la floración.' },
  { k: 'Zn', marca: 'Yara', nombre: 'YaraVita Zintrac 700', comp: 'Zinc 700 g/L', uso: 'Zinc bajo: aplicar en brotes nuevos.' },
  { k: 'Mg', marca: 'Varias marcas', nombre: 'Sulfato de magnesio foliar', comp: 'MgO 16 %, S 13 %', uso: 'Magnesio bajo con síntomas en hoja: complemento foliar mientras actúa la fertilización al suelo.' }];
const NUT52 = [['N', 'N'], ['P2O5', 'P₂O₅'], ['K2O', 'K₂O'], ['MgO', 'MgO'], ['S', 'S']];

function aporte52(prods) { const o = { N: 0, P2O5: 0, K2O: 0, MgO: 0, S: 0, B: 0, Zn: 0 }; prods.forEach(p => Object.keys(o).forEach(k => { o[k] += p.kg * n0(p.f[k]) / 100; })); return o; }
/* Una alternativa: un compuesto que cubre el potasio sin pasarse del nitrógeno, y simples para lo que falte */
function alternativa52(base, req) { const S = id => FERT52.find(f => f.id === id); const prods = [];
  let kg = base.K2O ? req.K2O / (base.K2O / 100) : 0; if (base.N) kg = Math.min(kg, req.N / (base.N / 100)); if (base.P2O5 && req.P2O5) kg = Math.min(kg, Math.max(req.P2O5 * 2.2, req.K2O) / (base.P2O5 / 100)); kg = Math.max(0, kg);
  if (kg > 0) prods.push({ f: base, kg });
  let a = aporte52(prods); const faltaK = req.K2O - a.K2O; if (faltaK > 8) prods.push({ f: S('kcl'), kg: faltaK / 0.6 });
  a = aporte52(prods); const faltaP = req.P2O5 - a.P2O5; if (faltaP > 6) prods.push({ f: S('dap'), kg: faltaP / 0.46 });
  a = aporte52(prods); const faltaMg = req.MgO - a.MgO; if (faltaMg > 5) prods.push({ f: S('smg'), kg: faltaMg / 0.16 });
  a = aporte52(prods); const faltaS = req.S - a.S; const faltaN = req.N - a.N; if (faltaS > 5 && faltaN > 5) { const kgS = Math.min(faltaS / 0.24, faltaN / 0.21); prods.push({ f: S('sam'), kg: kgS }); }
  a = aporte52(prods); const faltaN2 = req.N - a.N; if (faltaN2 > 8) prods.push({ f: S('urea'), kg: faltaN2 / 0.46 });
  a = aporte52(prods); const cob = {}; NUT52.forEach(([k]) => { cob[k] = req[k] ? a[k] / req[k] : null; });
  const err = NUT52.reduce((s, [k], i) => s + (cob[k] == null ? 0 : Math.abs(1 - Math.min(cob[k], 1.6)) * (i < 3 ? 1 : 0.5)), 0) + (prods.length - 1) * 0.06 + (cob.K2O != null && cob.K2O > 1.15 ? 0.3 : 0);
  return { base, prods: prods.filter(p => p.kg >= 5), a, cob, err, kgTot: prods.reduce((s, p) => s + p.kg, 0) }; }
function alternativas52(req) { const bases = FERT52.filter(f => f.tipo === 'compuesto'); const vistos = new Set(); const A = bases.map(b => alternativa52(b, req)).sort((x, y) => x.err - y.err).filter(x => { const k = [x.base.N, x.base.P2O5, x.base.K2O, x.base.MgO || 0, x.base.S || 0].join('-'); if (vistos.has(k)) return false; vistos.add(k); return true; });
  /* Alternativa solo con simples, útil cuando los compuestos escasean */ const sim = alternativa52({ id: 'simples', nombre: 'Fertilizantes simples', marca: '', tipo: 'simple' }, req); sim.simples = true;
  return A.slice(0, 3).concat(A.length < 3 ? [sim] : []); }

function bultos52(kg) { return redondear(kg / 50, 1); }
function cardFertMarca52(a) { const rec = recomendacionSuelo(a); if (!rec || !rec.req) return ''; const req = rec.req; const ha = rec.factores.ha || 0; const cf = cfgSuelo(); const nApl = (cf.mesesFert || [3, 9]).length || 2;
  const A = alternativas52(req); const ORD = ['Primera', 'Segunda', 'Tercera', 'Cuarta'];
  const barra = (c) => c == null ? '<span class="f52-na">no requiere</span>' : `<span class="f52-cb ${c >= 0.9 && c <= 1.2 ? 'ok' : c >= 0.75 ? 'md' : 'bj'}"><i style="width:${Math.min(100, c * 100).toFixed(0)}%"></i></span><b>${num(Math.round(c * 100))} %</b>`;
  const alt = A.map((x, i) => `<section class="f52-alt ${i === 0 ? 'top' : ''}"><header><span class="f52-ord">${ORD[i]} alternativa</span><h5>${esc(x.simples ? 'Solo fertilizantes simples' : x.base.nombre)}${x.simples ? '' : ` <small>${esc(x.base.marca)}</small>`}</h5></header>
      <table class="dtable f52-t"><thead><tr><th>Producto</th><th>Marca</th><th class="num">kg/ha al año</th><th class="num">Bultos de 50 kg (lote, año)</th><th class="num">Kg por aplicación (${nApl} al año)</th></tr></thead><tbody>${x.prods.map(p => `<tr><td><b>${esc(p.f.nombre)}</b></td><td>${esc(p.f.marca)}</td><td class="num">${num(Math.round(p.kg))}</td><td class="num">${num(bultos52(p.kg * ha))}</td><td class="num">${num(Math.round(p.kg * ha / nApl))} kg</td></tr>`).join('')}</tbody></table>
      <div class="f52-cob">${NUT52.map(([k, t]) => `<div><span>${t}</span>${barra(x.cob[k])}</div>`).join('')}</div>${!x.simples && x.base.nota ? `<p class="f52-nota">${esc(x.base.nota)}</p>` : ''}</section>`).join('');
  const malos = SUELO_VARS.map(v => ({ v, n: nivelSuelo(v[0], a[v[0]]) })).filter(z => z.n && z.n.n === 'Bajo').map(z => z.v[0]);
  const fol = FOL52.filter(f => malos.includes(f.k)); const folH = fol.length ? `<div class="f52-fol"><span class="f52-ord">Foliares para las deficiencias del análisis</span>${fol.map(f => `<div><b>${esc(f.nombre)}</b> <small>${esc(f.marca)} · ${esc(f.comp)}</small><span>${esc(f.uso)} Dosis según la etiqueta del producto.</span></div>`).join('')}</div>` : '';
  const calH = rec.cal ? `<div class="f52-fol"><span class="f52-ord">Enmienda</span><div><b>${esc(rec.tipoCal)}: ${num(rec.cal)} t/ha</b> <small>${num(Math.round(rec.cal * 1000 * ha / 50))} bultos de 50 kg para el lote</small><span>Aplíquela al menos un mes antes de fertilizar, en suelo húmedo.</span></div></div>` : '';
  return `<div class="card f52" id="f52-card"><div class="title">Fertilizantes recomendados por marca <span class="sub">necesidad del lote: ${NUT52.map(([k, t]) => t + ' ' + num(req[k]) + ' kg/ha').join(' · ')}</span></div>
    <p class="f52-lec">Ordenadas por qué tan cerca cubren lo que pide el análisis, con el menor número de productos. Elija la que consiga en su almacén; las cantidades ya están calculadas para ${num(redondear(ha, 2))} ha y ${nApl} aplicaciones al año.</p><div class="f52-alts">${alt}</div>${folH}${calH}
    <p class="hint">Composiciones de las fichas técnicas y empaques de cada marca. Confirme la fórmula del bulto al comprar: una misma referencia puede cambiar de presentación.</p></div>`; }

/* ---------- Lectura del PDF o foto del laboratorio ---------- */
let _pre52 = null;
function cargarScript52(src) { return new Promise((ok, mal) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar el lector de PDF')); document.head.appendChild(s); }); }
async function pdfAImagenes52(file) { const B = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/'; await cargarScript52(B + 'pdf.min.js'); const pdfjs = window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = B + 'pdf.worker.min.js';
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise; let texto = ''; const imgs = [];
  for (let i = 1; i <= Math.min(doc.numPages, 3); i++) { const pg = await doc.getPage(i); try { const tc = await pg.getTextContent(); texto += tc.items.map(x => x.str).join(' ') + '\n'; } catch (e) {}
    const vp = pg.getViewport({ scale: 1.6 }); const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; imgs.push(await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85))); }
  return { texto, imgs }; }
function promptSuelo52(texto) { return `Eres un agrónomo experto en suelos cafeteros de Colombia. Te doy un informe de análisis de suelo de laboratorio${texto ? ' (texto extraído y además imágenes de las páginas)' : ' (imágenes de las páginas)'}.
Extrae los valores y devuelve SOLO un objeto JSON con estas claves (usa null si el informe no trae el dato; nunca inventes):
{"laboratorio": texto, "fecha": "AAAA-MM-DD" (fecha de muestreo o de recepción), "lote": nombre del lote o muestra tal como aparece, "profundidad": número en cm, "textura": una de ["Arenosa","Franco arenosa","Franca","Franco arcillosa","Arcillosa","Franco limosa"],
"pH": número, "MO": materia orgánica en %, "P": fósforo disponible en mg/kg (ppm), "K": potasio en cmol(+)/kg, "Ca": calcio en cmol(+)/kg, "Mg": magnesio en cmol(+)/kg, "Al": aluminio intercambiable en cmol(+)/kg, "S": azufre en mg/kg, "B": boro en mg/kg, "Zn": zinc en mg/kg, "Cu": cobre en mg/kg, "Fe": hierro en mg/kg, "Mn": manganeso en mg/kg, "CICE": CIC efectiva en cmol(+)/kg,
"conversiones": lista de textos con cada conversión que hiciste, "confianza": número 0 a 100, "advertencias": lista de textos}
Conversiones: meq/100 g = cmol(+)/kg; ppm = mg/kg; si el potasio viene en mg/kg divide entre 391, el calcio entre 200,4, el magnesio entre 121,5. Si la materia orgánica viene como carbono orgánico, multiplica por 1,724. Usa punto decimal en el JSON.${texto ? '\n\nTEXTO EXTRAÍDO:\n' + texto.slice(0, 12000) : ''}`; }
async function leerInformeSuelo52(file, loteId) { if (!file) return; const st = document.getElementById('as52-st'); const msg = (t, c) => { if (st) { st.className = 'as52-st ' + (c || ''); st.innerHTML = t; } };
  try { const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; if (!sample) { msg('La lectura automática no está disponible aquí. Escriba los valores a mano: los dos caminos guardan igual.', 'err'); return; }
    msg('Leyendo el informe…'); let texto = '', imgs = []; if (/pdf$/i.test(file.type) || /\.pdf$/i.test(file.name)) { const r = await pdfAImagenes52(file); texto = r.texto.trim(); imgs = r.imgs; } else imgs = [file];
    msg('Interpretando los valores con IA…'); const r = await sample.json(promptSuelo52(texto.length > 150 ? texto : ''), { images: imgs, cache: false, modelTier: 'complex' });
    if (!r || typeof r !== 'object') throw new Error('respuesta vacía'); const n = SUELO_VARS.filter(v => r[v[0]] != null && isFinite(Number(r[v[0]]))).length; if (!n) throw new Error('no se encontraron valores de análisis en el documento');
    const lt = r.lote ? lotesActivos().find(l => normalizar(l.nombre).includes(normalizar(r.lote)) || normalizar(r.lote).includes(normalizar(l.nombre))) : null;
    _pre52 = { loteId: (lt && lt.id) || loteId, fecha: /^\d{4}-\d{2}-\d{2}$/.test(r.fecha || '') ? r.fecha : hoyLocal(), laboratorio: r.laboratorio || '', profundidad: n0(r.profundidad) || 20, textura: r.textura || '', archivo: file.name, ia: { confianza: r.confianza, conversiones: r.conversiones || [], advertencias: r.advertencias || [], n } };
    SUELO_VARS.forEach(v => { const x = r[v[0]]; _pre52[v[0]] = x == null || !isFinite(Number(x)) ? null : Number(x); });
    abrirAnalisisSuelo(_pre52.loteId); } catch (e) { msg('No se pudo leer el informe: ' + esc(e.message || e.code || 'error') + '. Puede escribir los valores a mano.', 'err'); dlog('✗ suelo PDF: ' + (e.message || e.code), 'err'); } }

const _abrirAnalisisSuelo52 = abrirAnalisisSuelo;
abrirAnalisisSuelo = function (loteId, id) { const pre = !id && _pre52 ? _pre52 : null; _pre52 = null; _abrirAnalisisSuelo52.apply(this, arguments); try { const box = document.getElementById('modal-box'); if (!box) return; const h = box.querySelector('h3');
    const zona = document.createElement('div'); zona.className = 'as52'; zona.innerHTML = `<div class="as52-dos"><label class="as52-op"><input type="file" accept="application/pdf,image/*" hidden onchange="leerInformeSuelo52(this.files[0], document.getElementById('as-lote').value)"><b>Subir el informe del laboratorio</b><span>PDF o foto · la app lee los valores y llena el formulario para que usted los revise</span></label><div class="as52-op man"><b>O escribirlos a mano</b><span>en los campos de abajo · las dos formas guardan igual</span></div></div><div id="as52-st" class="as52-st"></div>`;
    if (h) h.after(zona); else box.prepend(zona);
    if (pre) { const set = (idc, v) => { const e = document.getElementById(idc); if (e && v != null && v !== '') { e.value = v; e.classList.add('as52-ia'); } };
      set('as-lote', pre.loteId); set('as-fecha', pre.fecha); set('as-lab', pre.laboratorio); set('as-prof', pre.profundidad); if (pre.textura) set('as-tex', pre.textura); SUELO_VARS.forEach(v => set('as-' + v[0], pre[v[0]]));
      const ia = pre.ia; document.getElementById('as52-st').className = 'as52-st ok'; document.getElementById('as52-st').innerHTML = `<b>Se leyeron ${ia.n} valores de «${esc(pre.archivo)}»${ia.confianza != null ? ' · confianza ' + num(Math.round(ia.confianza)) + ' %' : ''}.</b> Los campos resaltados vienen del informe: revíselos contra el documento antes de guardar.${(ia.conversiones || []).length ? '<br><small>Conversiones: ' + ia.conversiones.map(esc).join(' · ') + '</small>' : ''}${(ia.advertencias || []).length ? '<br><small>Atención: ' + ia.advertencias.map(esc).join(' · ') + '</small>' : ''}`;
      if (typeof formatoCampos31 === 'function') try { formatoCampos31(box); } catch (e) {} } } catch (e) { dlog('✗ suelo 52: ' + e.message, 'err'); } };

/* ---------- Integración en Suelo y clima ---------- */
const _renderSueloClima52 = renderSueloClima;
renderSueloClima = function () { _renderSueloClima52.apply(this, arguments); try { const v = document.getElementById('view-suelo'); if (!v) return;
    const btn = [...v.querySelectorAll('button')].find(b => /abrirAnalisisSuelo\(/.test(b.getAttribute('onclick') || '') && /\+/.test(b.textContent)); if (btn && !v.querySelector('.as52-btn')) btn.insertAdjacentHTML('beforebegin', `<label class="btn ghost small as52-btn">Subir PDF del laboratorio<input type="file" accept="application/pdf,image/*" hidden onchange="abrirAnalisisSuelo();setTimeout(()=>leerInformeSuelo52(this.files[0], document.getElementById('as-lote').value),50)"></label>`);
    const rc = [...v.querySelectorAll('.card > .title')].find(t => /^Recomendación orientativa/.test(t.textContent)); const a = scSt.analisisId ? suelos.find(x => x.id === scSt.analisisId) : null; const an = a || (rc && suelos.filter(s => lotesActivos().some(l => l.id === s.loteId)).sort((x, y) => y.fecha.localeCompare(x.fecha))[0]);
    const old = document.getElementById('f52-card'); if (old) old.remove(); if (rc && an) { const card = rc.parentElement; const g = card.closest('.grid, .g2') || card; g.insertAdjacentHTML('afterend', cardFertMarca52(an)); } } catch (e) { dlog('✗ fertilización por marca: ' + e.message, 'err'); } };

/* ---------- Control de roya, broca y arvenses con productos comerciales ---------- */
const CTRL52 = {
  roya: { t: 'Roya y mancha de hierro', items: [
    { p: 'Sphere Max 535 SC', m: 'Bayer', ia: 'Trifloxistrobina 375 g/L + ciproconazol 160 g/L', d: '1,1 cm³ por litro (0,4 L/ha en cafetales de más de 2 años y más de 7.000 plantas/ha)', c: 'Carencia 30 días · reingreso 4 horas · registro ICA para café', f: 'Cenicafé, Avances Técnicos 581 (2025)' },
    { p: 'Fungicida a base de azoxistrobina 125 g/L + flutriafol 125 g/L', m: 'Varias marcas', ia: 'Azoxistrobina + flutriafol', d: '1,8 cm³ por litro, a los 60 y 120 días después de la floración principal', c: 'Rote con otro modo de acción', f: 'Cenicafé (testigo comercial)' },
    { p: 'Fungicidas cúpricos (oxicloruro o hidróxido de cobre)', m: 'Varias marcas', ia: 'Cobre', d: 'Según la etiqueta', c: 'De contacto: preventivo, sobre todo en almácigo y en épocas lluviosas', f: 'Portafolio de Cenicafé' }],
    reg: 'Aplicar entre 60 y 180 días después de la floración principal, rotando ingredientes activos. Programe la primera aplicación hacia los 60 días y la segunda hacia los 120.' },
  broca: { t: 'Broca del café', items: [
    { p: 'Hongo Beauveria bassiana', m: 'Productos biológicos con registro ICA', ia: 'Beauveria bassiana', d: '1 × 10⁹ esporas por árbol (unos 2 g/L de un producto con 1 × 10¹⁰ esporas/g; 50 cm³ de mezcla por árbol)', c: 'Biológico: compatible con la fauna benéfica', f: 'Cenicafé, Manual del cafetero (MIP)' },
    { p: 'Voliam Flexi', m: 'Syngenta', ia: 'Insecticida de doble ingrediente activo', d: '1,4 cm³ por litro de agua', c: 'Solo con más de 2 % de infestación y más de la mitad de las brocas en posición A o B', f: 'Cenicafé, Manual del cafetero (MIP)' },
    { p: 'Preza', m: 'Producto comercial recomendado por Cenicafé', ia: 'Ver la etiqueta', d: '6,0 cm³ por litro de agua', c: 'Mismo umbral de acción', f: 'Cenicafé, Manual del cafetero (MIP)' },
    { p: 'Fenitrotión 50 EC', m: 'Varias marcas', ia: 'Fenitrotión', d: '6,0 cm³ por litro de agua', c: 'Mismo umbral; producto de categoría toxicológica alta: use el equipo de protección completo', f: 'Cenicafé, Manual del cafetero (MIP)' }],
    reg: 'Antes de cualquier aspersión: repase y recoja los frutos caídos y sobremaduros. El periodo crítico es de 120 a 150 días después de la floración. El clorpirifos ya no se puede usar en Colombia: tiene los registros cancelados.' },
  arvenses: { t: 'Arvenses', items: [
    { p: 'Roundup (u otro glifosato 480 SL)', m: 'Bayer y otras', ia: 'Glifosato 480 g/L', d: 'Con selector de arvenses al 10 %: unos 2 L/ha, solo sobre las arvenses agresivas de 15 cm', c: 'No subir la dosis donde hay arvenses resistentes (pata de gallina, venadillo)', f: 'Cenicafé, Manual del cafetero (MIA)' },
    { p: 'Glufosinato de amonio 150 SL', m: 'Varias marcas', ia: 'Glufosinato de amonio', d: '1,5 L/ha', c: 'Alternativa al glifosato y para arvenses resistentes', f: 'Cenicafé, Manual del cafetero (MIA)' },
    { p: 'Fusilade (fluazifop-p-butil)', m: 'Syngenta', ia: 'Fluazifop-p-butil', d: '1,0 a 1,5 L/ha', c: 'Solo para gramíneas (hoja angosta)', f: 'Cenicafé, Manual del cafetero (MIA)' }],
    reg: 'Mantenga las arvenses nobles de cobertura entre las calles (Commelina, Oxalis, Drymaria, entre otras). Combine el selector con plateo y guadaña; nunca aplique herbicida a todo el lote.' } };
function cardControl52() { const E = typeof estadoCultivo48 === 'function' ? estadoCultivo48() : null; const h = hoyLocal();
  const est = k => { if (!E) return ['info', 'según el estado del lote']; if (k === 'broca' || k === 'roya') { const x = E.san[k === 'broca' ? 'Broca' : 'Roya']; if (!x.peor) return ['md', 'sin muestreo: haga uno antes de decidir']; const v = x.peor.c.prom; return v > x.u ? ['bj', 'actuar: ' + num(redondear(v, 1)) + ' % en ' + x.peor.l.nombre + ' (umbral ' + num(x.u) + ' %)'] : ['ok', 'bajo control: ' + num(redondear(v, 1)) + ' %, preventivo']; } return ['info', 'manejo integrado permanente']; };
  return `<div class="card c52" id="c52"><div class="title">Productos recomendados para el control <span class="sub">marcas que se consiguen en los almacenes agrícolas · dosis publicadas por Cenicafé</span></div>
    <div class="c52-g">${['roya', 'broca', 'arvenses'].map(k => { const G = CTRL52[k]; const [s, t] = est(k); return `<section class="c52-s"><header><h5>${G.t}</h5><span class="c52-e ${s}">${esc(t)}</span></header>${G.items.map((x, i) => `<div class="c52-p"><span class="f52-ord">${i + 1}.</span><div><b>${esc(x.p)}</b> <small>${esc(x.m)}</small><span>${esc(x.ia)} · <b>${esc(x.d)}</b></span><em>${esc(x.c)} · ${esc(x.f)}</em></div></div>`).join('')}<p class="c52-r">${esc(G.reg)}</p></section>`; }).join('')}</div>
    <p class="hint">Antes de comprar, verifique en la etiqueta el registro ICA vigente para café, la dosis, el periodo de carencia y el equipo de protección. Las dosis son las publicadas por Cenicafé; ajústelas con su asistente técnico.</p></div>`; }
const _renderCampo52 = renderCampo; renderCampo = function () { _renderCampo52.apply(this, arguments); try { const c48 = document.getElementById('c48'); const o = document.getElementById('c52'); if (o) o.remove(); if (c48) c48.insertAdjacentHTML('afterend', cardControl52()); } catch (e) { dlog('✗ control 52: ' + e.message, 'err'); } };
