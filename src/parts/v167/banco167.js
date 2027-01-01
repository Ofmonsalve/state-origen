/* ================= v167 · Banco de insumos por marca =================
   Omar (1 ene): «debes crear un banco, una base de datos enorme de marcas comerciales con sus respectivas referencias… le doy
   clic a Yara y me salen todas las opciones… y si no está entre las opciones le dé buscar y me vaya dando las alternativas».
   Fuentes de los grados: portafolio de productos de Yara Colombia y página de Embajador KS (yara.com.co), ficha técnica de
   Agrimins y de Nutrifoliar Completo (Colinagro), folleto de grados Nutrimon (Monómeros) y boletines de Cenicafé sobre roya y
   broca para los ingredientes activos. Los grados se escriben como en la ficha: N-P₂O₅-K₂O y luego los secundarios y menores.
   Los agroquímicos van por ingrediente activo: la dosis, el registro ICA para café y la carencia se confirman en la etiqueta.
   El banco crece solo: cada producto que la finca escribe y usa queda entre «Sus productos» con su último precio y presentación. */
const MARCAS167 = [
  { k: 'yara', n: 'Yara', d: 'Complejos granulares, nitratos y foliares', t: 'YARA' },
  { k: 'nutrimon', n: 'Nutrimon', d: 'Monómeros · compuestos y fuentes simples', t: 'NUTRIMON' },
  { k: 'colinagro', n: 'Colinagro', d: 'Agrimins y foliares', t: 'COLINAGRO' },
  { k: 'simples', n: 'Fuentes simples', d: 'Urea, DAP, cloruro de potasio y otras', t: 'SIMPLES' },
  { k: 'enmiendas', n: 'Enmiendas', d: 'Cales, yeso y roca fosfórica', t: 'ENMIENDAS' },
  { k: 'organicos', n: 'Orgánicos', d: 'Pulpa, gallinaza y lombricompuesto', t: 'ORGÁNICOS' },
  { k: 'fungicidas', n: 'Fungicidas', d: 'Roya y enfermedades · por ingrediente activo', t: 'FUNGICIDAS' },
  { k: 'insecticidas', n: 'Insecticidas y biológicos', d: 'Broca · por ingrediente activo', t: 'BROCA' },
  { k: 'herbicidas', n: 'Herbicidas', d: 'Arvenses agresivas · uso dirigido', t: 'HERBICIDAS' }
];
const BANCO167 = (() => {
  const G = (m, c, pres, u) => (n, g, uso) => ({ m, c, n, g, uso: uso || '', p: pres, u: u || 'kg' });
  const yc = G('yara', 'Compuesto NPK', [50]), ym = G('yara', 'Compuesto NPK', [50]), yv = G('yara', 'Nitrogenado y NK', [50]), yt = G('yara', 'Hidrosoluble', [25]), yl = G('yara', 'Calcio y nitrógeno', [50]), yf = G('yara', 'Foliar', [1, 5], 'L'), yr = G('yara', 'Fertirriego', [25]), yx = G('yara', 'Mezcla', [50]);
  const nu = G('nutrimon', 'Compuesto NPK', [50]), ns = G('nutrimon', 'Fuente simple', [50]), nh = G('nutrimon', 'Hidrosoluble', [25]);
  const co = G('colinagro', 'Calcio, magnesio y menores', [46, 25, 10, 5, 1]), cf = G('colinagro', 'Foliar', [1, 4, 20], 'L');
  const si = G('simples', 'Fuente simple', [50]), en = G('enmiendas', 'Enmienda', [50]), og = G('organicos', 'Orgánico', [40, 50]);
  const fu = G('fungicidas', 'Fungicida', [1], 'L'), fk = G('fungicidas', 'Fungicida', [1], 'kg'), ins = G('insecticidas', 'Insecticida', [1], 'L'), bio = G('insecticidas', 'Biológico', [1], 'kg'), he = G('herbicidas', 'Herbicida', [1, 4, 20], 'L');
  return [
    /* Yara · complejos granulares */
    yc('Embajador KS', '20-3-18 · 3 MgO · 3 S · 0,1 B · 0,1 Zn', 'Café en producción: primera y tercera fertilización'),
    yc('Abotek', '15-4-23 · 4 MgO · 2 S · 0,1 B · 0,1 Zn', 'Café en producción: llenado del grano'),
    yc('Remital', '17-6-18 · 2 MgO · 1,6 S · 0,2 B · 0,1 Zn', 'Café en producción'),
    yc('Grado Palmero', '13-5-27 · 5 MgO · 0,5 B'),
    yc('Nitrax S', '28-4-0 · 6 S', 'Nitrógeno con azufre'),
    ym('YaraMila Hydran', '18,7-4-18,8 · 3 MgO · 1,8 S · 0,1 B · 0,1 Zn', 'Café en producción: prefloración y precosecha'),
    ym('YaraMila Integrador', '15-9-20 · 1,8 MgO · 3,8 S · menores', 'Café en producción'),
    ym('YaraMila Hydrocomplex', '12,4-11,4-17,7 · 2,65 MgO · 8 S · menores'),
    ym('YaraMila Rafos', '12-24-12 · 2 MgO · 1 S · 0,04 B · 0,02 Zn', 'Levante y siembra nueva'),
    ym('YaraMila Trefos', '10-30-10', 'Siembra y levante'),
    ym('YaraMila Kabal', '10-20-20'),
    ym('YaraMila Unik 15', '15-15-15'),
    /* Yara · nitrogenados, nitratos y NK */
    yv('YaraVera Amidas', '40-0-0 · 5,6 S', 'Nitrógeno con azufre'),
    yv('YaraVera Amidur', '43-0-0 · 3 S'),
    yv('YaraVera Nitramid', '31-0-0 · 13 CaO · 0,14 B'),
    yv('YaraVera Milenio', '23-4-23 · 3 S'),
    yv('YaraVera Nueva Generación', '23-4,6-22 · 3,3 S'),
    yv('YaraVera KMID', '20-0-30 · 3 S'),
    yv('YaraVera Klidad', '30,9-7,7-3,8 · 0,6 MgO · 4,3 S · 0,01 Zn'),
    yv('YaraVera Actyvador', '21-0-20 · 4 MgO · 8 S'),
    yv('YaraVera Verde Intenso', '32-6-4 · 6,7 S'),
    G('yara', 'Nitrogenado y NK', [50])('YaraBela Nitromag', '21-0-0 · 11 CaO · 7,5 MgO', 'Levante y siembra nueva'),
    yl('YaraLiva Nitrabor', '15,4-0-0 · 25,5 CaO · 0,3 B', 'Café: con cada fertilización, fuente de calcio y boro'),
    /* Yara · hidrosolubles y fertirriego */
    yt('YaraTera Calcinit', '15,5-0-0 · 26,5 CaO'), yt('YaraTera Krista KP', '13,5-3-43'), yt('YaraTera Krista MKP', '0-52-34'),
    yr('YaraRega Genera K', '9-0-36 · 14 S'), yr('YaraRega Azutek', '13-4-25 · 10 S · 0,1 B · 0,1 Zn'),
    /* Yara · foliares YaraVita (g/L) */
    yf('YaraVita Cabtrac', 'Calcio 350 g/L · Zn 100 · B 50 · N 69', 'Café: foliar de prefloración'),
    yf('YaraVita Zintrac MgB', 'Zn 140 g/L · MgO 116 · B 70 · N 69', 'Café: foliar del llenado'),
    yf('YaraVita Zintrac 700', 'Zn 700 g/L'), yf('YaraVita Croplift', 'N 100 · P₂O₅ 40 · K₂O 70 g/L · menores'),
    yf('YaraVita Crop Boost', 'P₂O₅ 440 · K₂O 75 · MgO 67 · Zn 46 g/L', 'Siembra nueva: foliar'), yf('YaraVita Safe K', 'N 45 · K₂O 500 g/L'), yf('YaraVita Safe N', 'N 312 g/L'),
    yf('YaraVita Teprosyn NP+Zn', 'N 146 · P₂O₅ 243 · Zn 291 g/L'), yf('YaraVita Frutel', 'P₂O₅ 240 · CaO 200 · Mg 59 · Zn 40 · B 20 g/L'), yf('YaraVita Croptryg', 'N 65 · B 13 · Zn 13 g/L'),
    /* Yara · mezclas */
    yx('El Rendidor', '14,8-5-19,9 · 6,2 CaO · 1,5 MgO · 1,5 S · menores'), yx('Cosechero', '14,9-2,8-16,1 · 7,5 CaO · 2,8 MgO · 1,4 S · menores'), yx('Furor', '13,5-3-17,5 · 7,5 CaO · 7 S · menores'),
    yx('Triple Vikingo', '15-15-15 · 5 CaO · 3 MgO'), yx('Masterpro', '11-0-30 · 5,5 CaO · 3,5 MgO'), yx('Banypal', '13-4-23 · 6 CaO · 4 MgO'),
    /* Nutrimon (Monómeros) · grados del folleto */
    nu('Nutrimon 17-6-18-2-2,5', '17-6-18 · 2 MgO · 2,5 S · 0,2 B · 0,1 Zn', 'Café en producción'), nu('Nutrimon 19-4-18-3-2', '19-4-18 · 3 MgO · 2 S · 0,1 B · 0,1 Zn', 'Café en producción'),
    nu('Nutrimon 15-4-23-4', '15-4-23 · 4 MgO · menores', 'Café: llenado del grano'), nu('Nutrimon 13-4-23-2-10', '13-4-23 · 2 MgO · 10 S'), nu('Nutrimon 12-8-24-3', '12-8-24 · 3 MgO · menores'),
    nu('Nutrimon 12-5-27-5', '12-5-27 · 5 MgO · 1 B'), nu('Nutrimon 13-6-23-6-3', '13-6-23 · 6 MgO · 3 S · 0,25 B'), nu('Nutrimon 13-26-6', '13-26-6', 'Siembra y levante'),
    nu('Nutrimon 12-20-12-3-4', '12-20-12 · 3 MgO · 4 S · 0,1 B · 0,1 Zn', 'Levante'), nu('Nutrimon 13-26-10-3-3', '13-26-10 · 3 MgO · 3 S', 'Levante'), nu('Nutrimon 15-15-15', '15-15-15'),
    nu('Nutrimon 15-15-15-3-4', '15-15-15 · 3 MgO · 4 S · 0,1 B · 0,1 Zn'), nu('Nutrimon 25-15-0-2-3', '25-15-0 · 2 MgO · 3 S'), nu('Nutrimon 28-4-0-6', '28-4-0 · 6 S'),
    ns('Nutrimon 40-0-0-5 (urea azufrada)', '40-0-0 · 5 S'), ns('Nutrimon 21-0-0-24 (sulfato de amonio)', '21-0-0 · 24 S'), ns('Nutrimon 0-0-22 (sulpomag)', '0-0-22 · 18 MgO · 22 S'),
    ns('Nutrimon 0-0-50 (sulfato de potasio)', '0-0-50 · 17 S'), ns('Nutrimon 10-50-0 (MAP)', '10-50-0'), nh('Nutrimon 13-3-43 hidrosoluble', '13-3-43'),
    /* Colinagro */
    co('Agrimins', '8-5-0 · 18 CaO · 6 MgO · 1,6 S · 1 B · 2,5 Zn · 0,14 Cu · 0,005 Mo', 'Café: 1 bulto por cada 3 o 4 de compuesto'),
    cf('Nutrifoliar Completo', 'N 200 · P₂O₅ 100 · K₂O 50 g/L · MgO 10 · S 14 · menores', 'Foliar'),
    /* Fuentes simples (cualquier marca) */
    si('Urea', '46-0-0'), si('DAP (fosfato diamónico)', '18-46-0', 'Levante'), si('MAP (fosfato monoamónico)', '11-52-0'), si('Cloruro de potasio (KCl)', '0-0-60'),
    si('Sulfato de amonio', '21-0-0 · 24 S'), si('Nitrato de amonio', '33,5-0-0'), si('Sulfato de potasio', '0-0-50 · 17 S'), si('Nitrato de potasio', '13-0-46'),
    si('Sulpomag (sulfato doble de potasio y magnesio)', '0-0-22 · 18 MgO · 22 S'), si('Kieserita (sulfato de magnesio)', '25 MgO · 20 S'), si('Sulfato de magnesio heptahidratado', '16 MgO · 13 S'),
    si('Bórax', '11 B', 'Menores'), si('Ácido bórico', '17 B', 'Menores'), si('Sulfato de zinc', '35 Zn', 'Menores'), si('Sulfato de cobre', '25 Cu', 'Menores'),
    /* Enmiendas */
    en('Cal dolomita', 'CaO y MgO: según la ficha del proveedor', 'Suelos ácidos con magnesio bajo'), en('Cal agrícola (carbonato de calcio)', 'CaO: según la ficha del proveedor', 'Suelos ácidos'),
    en('Yeso agrícola (sulfato de calcio)', 'CaO y S: según la ficha del proveedor'), en('Roca fosfórica', 'P₂O₅ total: según la ficha del proveedor'), en('Calfos (cal fosfórica)', 'CaO y P₂O₅: según la ficha del proveedor'),
    /* Orgánicos */
    og('Pulpa de café compostada', 'Materia orgánica y potasio'), og('Gallinaza compostada', 'Materia orgánica, N y P'), og('Lombricompuesto', 'Materia orgánica'), og('Compost de la finca', 'Materia orgánica'),
    /* Fungicidas (ingrediente activo; confirme registro ICA para café en la etiqueta) */
    G('fungicidas', 'Fungicida', [1], 'kg')('Verdadero (ciproconazol + tiametoxam)', 'Fungicida e insecticida sistémico al suelo', 'Café en producción: roya y cochinilla de raíz, según la etiqueta'),
    fu('Ciproconazol (varias marcas)', 'Triazol', 'Roya: rotar con estrobilurinas'), fu('Triazol + estrobilurina (varias marcas)', 'Mezcla de ingredientes activos', 'Roya: rotar ingredientes'),
    fk('Oxicloruro de cobre 50 % PM (varias marcas)', 'Cúprico protectante', 'Roya y mancha de hierro'), fu('Otro fungicida (escriba el nombre)', 'Confirme el registro ICA para café'),
    /* Insecticidas y biológicos */
    ins('Voliam Flexi (tiametoxam + clorantraniliprol)', 'Neonicotinoide y diamida', 'Broca: solo sobre el umbral'), ins('Preza (ciantraniliprol)', 'Diamida', 'Broca: solo sobre el umbral'),
    bio('Beauveria bassiana (varias marcas)', 'Hongo entomopatógeno', 'Broca: control biológico'), ins('Otro insecticida (escriba el nombre)', 'Confirme el registro ICA para café'),
    /* Herbicidas */
    he('Glifosato (varias marcas)', 'Sistémico no selectivo: solo dirigido'), he('Glufosinato de amonio (varias marcas)', 'De contacto: solo dirigido'), he('Otro herbicida (escriba el nombre)', 'Confirme el registro ICA')
  ].map((x, i) => Object.assign(x, { id: 'b' + i }));
})();
const CAT167_ORDEN = ['Compuesto NPK', 'Mezcla', 'Nitrogenado y NK', 'Calcio y nitrógeno', 'Calcio, magnesio y menores', 'Fuente simple', 'Hidrosoluble', 'Fertirriego', 'Foliar', 'Enmienda', 'Orgánico', 'Fungicida', 'Insecticida', 'Biológico', 'Herbicida'];
/* Herramientas, materiales y protección que la finca puede escribir: sugerencias para el buscador */
const EQ167 = {
  herr: ['Catabre (canasta para abonar)', 'Canasta o cesta para abonar', 'Coca o tarro medidor', 'Balde de 12 litros', 'Bolso de abonar', 'Medidor de dosis', 'Balanza colgante', 'Pala plástica', 'Machete', 'Lima triangular', 'Azadón', 'Pala', 'Palín', 'Barretón', 'Hoyadora manual', 'Carretilla', 'Guadaña', 'Motosierra', 'Bomba de espalda de 20 litros', 'Boquilla de abanico', 'Boquilla de cono', 'Pantalla protectora para herbicida', 'Jarra medidora de 1 litro', 'Probeta de 100 cm³', 'Tijera de podar', 'Serrucho de poda', 'Navaja', 'Rastrillo', 'Nivel en A', 'Cinta métrica de 50 m', 'Lupa de 10 aumentos', 'Contador manual', 'Canasto de recolección', 'Correa de recolección', 'Manguera de 20 m', 'Cepillo de cerdas duras'],
  mat: ['Costales de fibra', 'Lona para mezclar', 'Bolsas plásticas', 'Pita o cabuya', 'Estacas', 'Cinta de señalización', 'Bolsas para almácigo', 'Cicatrizante', 'Combustible', 'Aceite 2T', 'Agua limpia para la mezcla'],
  epp: ['Botas de caucho', 'Botas con puntera de acero', 'Guantes de nitrilo', 'Guantes de carnaza', 'Guantes anticorte', 'Overol o traje impermeable', 'Delantal impermeable', 'Gafas de seguridad', 'Careta de malla', 'Careta facial transparente', 'Respirador de media cara', 'Cartuchos para el respirador', 'Tapabocas desechable', 'Protector auditivo de copa', 'Polainas', 'Pantalón anticorte', 'Casco con careta y protector auditivo', 'Sombrero o gorra con cubrenuca', 'Camisa de manga larga', 'Capa impermeable', 'Botiquín de primeros auxilios', 'Agua potable para hidratación', 'Bloqueador solar', 'Repelente de insectos', 'Señalización del área tratada', 'Kit para derrames', 'Lavaojos portátil', 'Jabón y toalla para lavarse']
};
const SIN167 = { catabra: 'catabre', catabre: 'catabre', cesta: 'canasta', canasto: 'canasta', coca: 'coca', tarro: 'coca', hydran: 'yaramila hydran', hidran: 'yaramila hydran', embajador: 'embajador ks', agrimin: 'agrimins', nitrabor: 'yaraliva nitrabor', nitromag: 'yarabela nitromag' };
function normB167(s) { let t = normalizar(String(s || '')).replace(/[^a-z0-9ñ ,.-]/g, ' '); Object.keys(SIN167).forEach(k => { if (t.includes(k)) t += ' ' + SIN167[k]; }); return t; }
function marca167(k) { return MARCAS167.find(m => m.k === k) || null; }
/* Productos propios: los que la finca ya usó (labores) o tiene en la bodega, con su último precio y presentación */
function propios167() { const M = new Map(); const add = (n, o) => { const k = normalizar(n); if (!k || k.length < 2) return; const v = M.get(k) || { n: n.trim(), veces: 0 }; Object.assign(v, Object.fromEntries(Object.entries(o).filter(([, x]) => x != null && x !== ''))); v.veces++; M.set(k, v); };
  try { labores.filter(l => l.insumo).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).forEach(l => add(l.insumo, { marca: l.marca167, grado: l.grado167, kb: n0(l.kgBulto167) || null, vb: n0(l.valorBulto167) || null, u: l.unidadInsumo, fecha: l.fecha })); } catch (e) {}
  try { (typeof INV === 'function' ? INV().items : []).forEach(it => add(it.nombre, { u: it.unidad, bodega: true, pu: n0(it.costo) || null })); } catch (e) {}
  try { (insumos || []).filter(x => x.nombre || x.producto).forEach(x => add(x.nombre || x.producto, { compra: true })); } catch (e) {}
  return [...M.values()].sort((a, b) => (b.veces - a.veces) || String(b.fecha || '').localeCompare(String(a.fecha || ''))); }
function buscar167(q, marca) { const t = normB167(q).trim(); const W = t.split(/\s+/).filter(Boolean); const B = BANCO167.filter(p => !marca || p.m === marca);
  if (!W.length) return B; return B.map(p => { const h = normB167(p.n + ' ' + p.g + ' ' + p.c + ' ' + (marca167(p.m) || {}).n + ' ' + p.uso); const s = W.reduce((a, w) => a + (h.includes(w) ? (normB167(p.n).includes(w) ? 3 : 1) : -5), 0); return { p, s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.p); }
