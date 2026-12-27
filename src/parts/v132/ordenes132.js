/* ================= v132 · Órdenes de trabajo con ficha técnica completa =================
   Cada orden trae todo lo que la labor requiere y cómo usarlo: herramientas, equipo de protección y maquinaria con su uso,
   su calibración y su cuidado; materiales con cantidades calculadas del lote (sitios, surcos, metros, hoyos); la gente, el
   rendimiento y los días; lo que se revisa antes de empezar; los errores que hay que evitar; y la calidad medible.
   Se suman las labores de establecimiento: trazado de surcos a curva de nivel, ahoyado, siembra, almácigo, sombrío,
   barreras vivas y muestreo de suelo aleatorio. Los rendimientos son de referencia y se ajustan con lo que registre la finca. */

['Trazado de surcos a curva de nivel', 'Ahoyado', 'Siembra', 'Almácigo', 'Siembra de sombrío', 'Barreras vivas', 'Muestreo de suelo'].forEach(t => { if (!TIPOS_LABOR.includes(t)) TIPOS_LABOR.splice(Math.max(0, TIPOS_LABOR.indexOf('Otro')), 0, t); });

/* ---- Contexto del lote para calcular cantidades ---- */
function ctx132(o) {
  const l = lotes.find(x => x.id === o.loteId) || {}; let g = null; try { g = geomLote(l); } catch (e) {} const ha = n0(o.area) || n0(l.hectareas) || (g ? g.ha : 0); const f = g && g.ha ? Math.min(1, ha / g.ha) : 1;
  const d = l.diseno || {}; const ds = (g && g.ds) || n0(d.distSurcos) || 1.5, dp = (g && g.dp) || n0(d.distPlantas) || 1;
  let largo = 0, maxS = 0; if (g && g.surcos) g.surcos.forEach(s => { let L = 0; for (let i = 1; i < s.linea.length; i++) L += Math.hypot(s.linea[i][0] - s.linea[i - 1][0], s.linea[i][1] - s.linea[i - 1][1]); largo += L; maxS = Math.max(maxS, L); });
  let T = null; try { if (g && g.poly && l.fincaId) T = terreno123(l.fincaId, g.poly); } catch (e) {} const pend = T ? n0(T.pend) : n0(g && g.pend);
  const sitios = g && g.total ? Math.round(g.total * f) : Math.round(ha * 10000 / (ds * dp));
  const nS = g ? Math.max(1, Math.round(g.nS * f)) : Math.round(Math.sqrt(ha * 10000) / ds);
  const falt = marcasPlanta.filter(m => m.loteId === l.id && m.estado === 'Faltante').length; let aus = 0; try { idx131(l.id).forEach(v => { if (v.e === 'A' || v.e === 'M') aus++; }); } catch (e) {}
  const an = (typeof suelos !== 'undefined' ? suelos : []).filter(a => a.loteId === l.id).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0] || null;
  return { l, g, ha, ds, dp, largo: largo * f, maxS, pend, rumbo: T ? T.rumbo : null, sitios, nS, vacios: Math.max(falt, aus), an, zmin: T ? T.zmin : null, zmax: T ? T.zmax : null, varN: l.variedadId ? nombreVariedad(l.variedadId) : null };
}
const fm132 = (n, d) => num(redondear(n, d == null ? 0 : d));

/* ---- Labores nuevas (se insertan antes de las generales) ---- */
const REQ132 = [
  { g: 'trazado', re: /trazad|curva de nivel|estacad/i, n: 'Trazado de surcos a curva de nivel', obj: 'Dejar marcados en el terreno los surcos siguiendo las curvas de nivel y cada sitio de siembra con su estaca, a la distancia del diseño, para que el agua no arrastre el suelo y cada planta quede numerada desde el primer día.',
    herr: [R85('Caballete o agronivel en A con plomada', ['caballete', 'agronivel']), R85('Estacas de 50 a 60 cm', ['estaca']), R85('Cuerda marcada a la distancia entre plantas', ['cuerda']), R85('Cinta métrica de 30 m', ['cinta']), R85('Jalones o varas de 2 m', ['jalon', 'jalón']), R85('Machete para sacar punta y limpiar', ['machete']), R85('Marcador o pintura para numerar', ['marcador', 'pintura'])],
    epp: [R85('Botas de caucho', ['bota']), R85('Guantes de carnaza', ['guante']), R85('Sombrero o gorra', ['sombrero', 'gorra'])], maq: [], formato: 'trazado',
    antes: c => ['Imprima o abra en el celular el diseño del lote: ' + fm132(c.ds, 2) + ' m entre surcos y ' + fm132(c.dp, 2) + ' m entre plantas.', 'Rocería hecha: el lote limpio de rastrojo para ver el terreno.', 'Caballete calibrado esa mañana (ver cómo se usa).', 'Estacas con punta y contadas por paquetes de 50.'],
    pasos: c => [`Arme el caballete: dos patas de 2 m unidas arriba y un travesaño a 1 m del suelo. Cuelgue una plomada del vértice. Calíbrelo en un sitio cualquiera: marque dónde cae la plomada, gire el caballete dejando cada pata donde estaba la otra y marque de nuevo; el punto medio entre las dos marcas es "a nivel".`,
      `Trace la línea madre: desde la parte más alta del lote baje en el sentido de la mayor pendiente${c.rumbo ? ' (hacia el ' + String(c.rumbo).toLowerCase() + ')' : ''} y clave una estaca cada ${fm132(c.ds, 2)} m medidos sobre el terreno. Cada estaca es el comienzo de un surco: numérelas S01, S02… como en la app.`,
      'Desde la estaca S01 trace la curva: ponga una pata del caballete en la estaca, mueva la otra pata ladera arriba o abajo hasta que la plomada caiga en la marca de nivel y clave una estaca ahí. Pase la primera pata a esa estaca y repita hasta el lindero.',
      `Haga lo mismo desde cada estaca de la línea madre. Son unos ${fm132(c.nS)} surcos y ${fm132(c.largo)} m de surco en total; el más largo mide unos ${fm132(c.maxS)} m.`,
      'Suavice las curvas: corra las estacas que formen quiebres bruscos, sin salirse más de 20 cm de la curva.',
      `Revise la separación: donde dos curvas se abran a más de ${fm132(c.ds * 1.5, 2)} m, meta un surco corto entre ellas; donde se cierren a menos de ${fm132(c.ds * 0.7, 2)} m, termine el surco de abajo.`,
      `Marque los sitios: tienda la cuerda marcada cada ${fm132(c.dp, 2)} m sobre cada curva y clave una estaca en cada marca. Son unos ${fm132(c.sitios)} sitios.`,
      'Registre en la app el inicio y el final de cada surco con el GPS del celular, para que el mapa quede igual al terreno.'],
    cal: c => [`Separación entre surcos de ${fm132(c.ds, 2)} m, con no más de 10 % de diferencia.`, `Distancia entre estacas de ${fm132(c.dp, 2)} m, con no más de 5 cm de diferencia.`, 'Curvas sin quiebres: al mirar el surco, la línea es continua.', 'Todos los surcos numerados en su estaca de cabecera.', 'El caballete se recalibró cada mañana y después de cualquier golpe.'],
    errores: ['Trazar los surcos en línea recta ladera abajo: el agua corre por el surco y se lleva el suelo.', 'Medir la distancia en horizontal en terreno muy pendiente: mídala sobre el suelo.', 'No recalibrar el caballete: un error de 1 cm se vuelve metros al final del surco.'],
    mat: c => [['Estacas de 50 a 60 cm', Math.ceil((c.sitios + c.nS * 2) * 1.05), 'unidades', 'Una por sitio, dos por surco en las cabeceras y 5 % de reserva.'], ['Cuerda de nylon o fique', Math.max(30, Math.ceil(c.maxS / 10) * 10), 'm', 'Marcada con nudos o cinta cada ' + fm132(c.dp, 2) + ' m.'], ['Listones para el caballete', 3, 'unidades', 'Dos de 2,1 m y uno de 1,2 m, con clavos y plomada.'], ['Pintura o marcador', 1, 'unidad', 'Para numerar las estacas de cabecera.']],
    rend: c => ({ base: c.sitios, u: 'sitios trazados y estacados', porJ: 1200 / (1 + c.pend / 60) }) },
  { g: 'ahoyado', re: /ahoyad|hoyos?\b/i, n: 'Ahoyado', obj: 'Abrir en cada estaca un hoyo del tamaño correcto y dejarlo con la tierra mejorada, para que la raíz del colino crezca sin tropiezos desde el primer mes.',
    herr: [R85('Palín recto', ['palin', 'palín']), R85('Ahoyador manual', ['ahoyador']), R85('Pica o barretón', ['pica', 'barreton', 'barretón']), R85('Regla o vara marcada a 30 cm', ['regla', 'vara']), R85('Balde o costal para la materia orgánica', ['balde', 'costal'])],
    epp: [R85('Botas de caucho', ['bota']), R85('Guantes de carnaza', ['guante'])], maq: [], formato: 'ahoyado',
    antes: c => ['El lote ya está trazado y estacado.', `Materia orgánica descompuesta en el lote: ${fm132(c.sitios)} kg.`, c.an && c.an.pH != null ? `Análisis de suelo del ${fechaCorta(c.an.fecha)}: pH ${num(c.an.pH)}. ${c.an.pH < 5 ? 'Suelo ácido: lleve la cal que indique el técnico.' : 'No hace falta cal en el hoyo.'}` : 'Sin análisis de suelo: pida uno antes de decidir si va cal en el hoyo.'],
    pasos: c => ['Abra el hoyo junto a la estaca, sin moverla: 30 cm de ancho, 30 de largo y 30 de hondo. Mida con la regla.', 'Ponga a un lado la tierra de encima (la oscura, más fértil) y al otro la de abajo.', 'Pique las paredes del hoyo si quedaron lisas o brillantes, para que la raíz pueda entrar.', 'Mezcle la tierra de encima con 1 kg de materia orgánica descompuesta y devuélvala al hoyo; la tierra de abajo queda para el plato.', c.an && c.an.pH != null && c.an.pH < 5 ? 'Agregue la cal indicada por el técnico y mézclela bien con la tierra del hoyo.' : 'Deje el hoyo lleno con la mezcla y la estaca en su sitio.', 'Ahoye con 15 a 30 días de anticipación a la siembra para que la mezcla se asiente.'],
    cal: () => ['Todos los hoyos de 30 × 30 × 30 cm.', 'Paredes picadas, sin "maceta" lisa.', 'Materia orgánica bien mezclada, sin terrones.', 'Cada estaca sigue en su sitio.'],
    errores: ['Hacer hoyos pequeños en suelo duro: la raíz se enrolla y la planta queda enana.', 'Usar gallinaza o pulpa frescas: queman la raíz.', 'Ahoyar con el suelo empapado: las paredes quedan lisas.'],
    mat: c => [['Materia orgánica descompuesta', c.sitios, 'kg', '1 kg por hoyo (pulpa de café compostada o lombricompuesto).'], ['Costales', Math.ceil(c.sitios / 40), 'unidades', 'Para repartir la materia orgánica por el lote.']],
    rend: c => ({ base: c.sitios, u: 'hoyos', porJ: 110 / (1 + c.pend / 80) }) },
  { g: 'almacigo', re: /alm[aá]c|germinad|chapola/i, n: 'Almácigo', obj: 'Producir colinos sanos y vigorosos, con la raíz recta, listos para sembrar a los 5 o 6 meses.',
    herr: [R85('Bolsas de 17 × 23 cm', ['bolsa']), R85('Pala y zaranda', ['pala', 'zaranda']), R85('Regadera o manguera con aspersor fino', ['regadera', 'manguera']), R85('Polisombra al 50 %', ['polisombra', 'sombra'])],
    epp: [R85('Guantes', ['guante']), R85('Botas', ['bota'])], maq: [], formato: 'almacigo',
    antes: c => [`Colinos que se necesitan: ${fm132(c.sitios)} sitios más 10 % de reserva.`, 'Chapolas sanas, con sus dos hojas cotiledonares abiertas.', 'Sitio plano, con agua cerca y sin encharcamiento.'],
    pasos: c => ['Prepare el sustrato: 3 partes de tierra negra cernida por 1 de materia orgánica descompuesta.', 'Llene las bolsas golpeándolas para que no queden vacíos y ordénelas en eras de 1 m de ancho.', 'Siembre una chapola por bolsa: abra un hueco con un palo, meta la raíz recta y apriete la tierra alrededor. Si la raíz está torcida, despúntela.', 'Ponga la polisombra al 50 % y riegue a diario las primeras semanas; luego según el clima.', 'Desyerbe a mano y revise cada semana mancha de hierro y cochinillas.', 'A los 5 o 6 meses, con 5 a 8 pares de hojas, el colino está listo.'],
    cal: () => ['Raíz principal recta, sin "cola de cerdo".', 'Colinos de 5 a 8 pares de hojas, verde oscuro y sin manchas.', 'Bolsas llenas y firmes.'],
    errores: ['Sembrar la chapola con la raíz doblada.', 'Exceso de agua: pudre la raíz.', 'Dejar los colinos demasiado tiempo en la bolsa.'],
    mat: c => [['Bolsas de 17 × 23 cm', Math.ceil(c.sitios * 1.1), 'unidades', 'Una por colino, con 10 % de reserva.'], ['Chapolas', Math.ceil(c.sitios * 1.15), 'unidades', '15 % de reserva para descartar las torcidas.'], ['Sustrato', Math.ceil(c.sitios * 1.1 * 1.2), 'kg', 'Unos 1,2 kg por bolsa (3 de tierra por 1 de materia orgánica).']],
    rend: c => ({ base: Math.ceil(c.sitios * 1.1), u: 'bolsas llenas y sembradas', porJ: 600 }) },
  { g: 'sombrio', re: /sombr[ií]o|guamo|nogal|pl[aá]tano/i, n: 'Siembra de sombrío', obj: 'Establecer los árboles de sombrío a la distancia correcta para regular la temperatura, proteger el suelo y aportar materia orgánica sin quitarle demasiada luz al café.',
    herr: [R85('Palín recto', ['palin', 'palín']), R85('Cinta métrica de 30 m', ['cinta']), R85('Estacas para marcar', ['estaca']), R85('Machete', ['machete'])],
    epp: [R85('Botas', ['bota']), R85('Guantes', ['guante'])], maq: [], formato: 'siembra',
    antes: c => ['Defina la especie con su técnico: plátano como sombrío transitorio, guamo o nogal como permanente.', `Lote de ${fm132(c.ha, 2)} ha: a 12 × 12 m son unos ${fm132(c.ha * 10000 / 144)} árboles.`],
    pasos: () => ['Marque los sitios del sombrío en cuadro o en triángulo, entre los surcos del café, sin tapar ningún sitio de siembra.', 'Abra hoyos de 40 × 40 × 40 cm y mezcle la tierra de encima con 2 kg de materia orgánica.', 'Siembre el árbol o el colino de plátano derecho y apisone sin dañar la raíz.', 'Haga plato de 1 m de diámetro y mantenga libre de arvenses los primeros meses.', 'Regule la sombra con podas cuando pase del 40 %.'],
    cal: () => ['Distancia pareja entre árboles.', 'Ningún árbol encima de un sitio de café.', 'Árboles firmes y derechos.'],
    errores: ['Sembrar el sombrío muy denso: el café produce menos.', 'Dejar el plátano sin deshijar: compite con el café.'],
    mat: c => [['Árboles o colinos de sombrío', Math.ceil(c.ha * 10000 / 144 * 1.05), 'unidades', 'A 12 × 12 m, con 5 % de reserva. Ajuste según la especie.'], ['Materia orgánica', Math.ceil(c.ha * 10000 / 144 * 2), 'kg', '2 kg por hoyo.']],
    rend: c => ({ base: Math.ceil(c.ha * 10000 / 144), u: 'árboles sembrados', porJ: 45 }) },
  { g: 'barrera', re: /barrera|vetiver|conservaci[oó]n de suelo/i, n: 'Barreras vivas', obj: 'Frenar la erosión en ladera con franjas de plantas de raíz profunda sembradas a curva de nivel.',
    herr: [R85('Caballete o agronivel en A con plomada', ['caballete', 'agronivel']), R85('Palín recto', ['palin', 'palín']), R85('Estacas', ['estaca'])], epp: [R85('Botas', ['bota']), R85('Guantes', ['guante'])], maq: [], formato: 'avance',
    antes: c => [`Pendiente media del lote: ${fm132(c.pend)} %. ${c.pend > 25 ? 'Con esta pendiente las barreras son necesarias.' : 'Con esta pendiente basta con coberturas nobles en las calles.'}`],
    pasos: c => ['Trace una curva a nivel cada 10 a 15 m de desnivel con el caballete.', 'Siembre a lo largo de cada curva una franja de vetiver, limoncillo o pasto de corte, con plantas cada 10 a 15 cm.', 'Corte la barrera a 40 cm cuando pase de 1 m y deje el material en la calle.', `En este lote son unos ${fm132(Math.max(1, Math.round(((c.zmax || 0) - (c.zmin || 0)) / 12)))} barreras.`],
    cal: () => ['Barreras siguiendo la curva, sin huecos.', 'Altura mantenida entre 40 cm y 1 m.'], errores: ['Sembrar la barrera en línea recta.', 'Dejarla crecer sin control: compite con el café.'],
    mat: c => [['Material vegetal (cepas)', Math.ceil(Math.sqrt(c.ha * 10000) * Math.max(1, Math.round(((c.zmax || 0) - (c.zmin || 0)) / 12)) / 0.12), 'cepas', 'Una cada 12 cm a lo largo de cada barrera.']],
    rend: c => ({ base: Math.ceil(Math.sqrt(c.ha * 10000) * Math.max(1, Math.round(((c.zmax || 0) - (c.zmin || 0)) / 12))), u: 'm de barrera', porJ: 120 }) },
  { g: 'suelo', re: /muestreo de suelo|an[aá]lisis de suelo|suelo/i, n: 'Muestreo de suelo aleatorio', obj: 'Tomar una muestra que represente de verdad el suelo del lote, con puntos sorteados al azar, para que el análisis de laboratorio sirva para decidir la fertilización.',
    herr: [R85('Celular con el sorteo de la app', ['celular']), R85('Palín recto o barreno', ['palin', 'palín', 'barreno']), R85('Balde plástico limpio', ['balde']), R85('Bolsas plásticas nuevas y marcador', ['bolsa'])],
    epp: [R85('Botas', ['bota']), R85('Guantes', ['guante'])], maq: [], formato: 'muestreo',
    antes: () => ['No haber abonado ni encalado el lote en los últimos 2 meses.', 'Sorteo de puntos hecho en la app: 15 puntos al azar, separados en parte alta y baja.', 'Balde y palín sin restos de abono ni cal.'],
    pasos: () => ['Abra en la app el sorteo de suelo del lote y siga los puntos en el orden numerado. Ninguno se cambia ni se escoge a ojo.', 'En cada punto retire la hojarasca, abra un hueco en V de 20 cm en la gotera del árbol y saque una tajada de 2 cm de una pared, de arriba abajo.', 'Eche la tajada en el balde de su parte (alta o baja).', 'Mezcle bien las 7 u 8 submuestras de cada parte, saque 1 kg, empáquelo y rotúlelo con finca, lote, parte y fecha.', 'Lleve las muestras al laboratorio en menos de 48 horas.'],
    cal: () => ['Todos los puntos del sorteo muestreados, ninguno escogido a ojo.', 'Profundidad pareja de 0 a 20 cm.', 'Muestras rotuladas y entregadas a tiempo.'],
    errores: ['Tomar la muestra donde quedó abono o cal.', 'Mezclar en baldes que tuvieron fertilizante.', 'Escoger los puntos "más bonitos": la muestra deja de representar el lote.'],
    mat: () => [['Bolsas plásticas nuevas', 4, 'unidades', 'Dos por parte del lote, por si una se rompe.']],
    rend: () => ({ base: 15, u: 'submuestras', porJ: 30 }) }
];
(function () { const i = REQ85.findIndex(r => r.g === 'siembra'); REQ132.slice().reverse().forEach(r => { if (r.g === 'suelo') REQ85.splice(REQ85.findIndex(x => x.g === 'muestreo'), 0, r); else REQ85.splice(i, 0, r); }); })();
/* Siembra: nueva o resiembra, con cantidades del lote */
(function () { const S = REQ85.find(r => r.g === 'siembra'); if (!S) return; S.re = /siembra|resiembra|colino/i;
  S.herr = [R85('Palín recto', ['palin', 'palín']), R85('Colinos sanos de 5 a 8 pares de hojas', ['colino']), R85('Navaja o cuchillo', ['navaja', 'cuchillo']), R85('Costales o cajas para cargar los colinos', ['costal', 'caja'])];
  S.antes = c => [/resiembra/i.test(c.tipo) ? `Sitios vacíos en el lote: ${fm132(c.vacios)} según el último inventario. Ubíquelos en el mapa con la capa Plantas.` : `Sitios por sembrar: ${fm132(c.sitios)}, ya ahoyados.`, 'Colinos revisados uno por uno: raíz recta, sin plagas, hojas verdes.', 'Suelo húmedo: siembre con las lluvias.'];
  S.pasos = c => [/resiembra/i.test(c.tipo) ? 'Vaya a cada sitio vacío marcado en la app; revise por qué murió la planta anterior antes de sembrar.' : 'Reparta los colinos a la sombra, en la cabecera de cada surco, la misma mañana.', 'Rompa el fondo de la bolsa y revise la raíz: si está enrollada, corte la punta enrollada con la navaja. Luego corte la bolsa de lado a lado y retírela sin desbaratar el pan de tierra.', 'Ponga el colino en el centro del hoyo, con el cuello de la raíz a ras del suelo, ni enterrado ni descubierto.', 'Rellene con la mezcla del hoyo y apisone con el pie alrededor, sin pisar el colino.', 'Haga un plato de 50 cm y cubra con hojarasca.', 'Recoja las bolsas: no quedan en el lote.', 'Marque en la app cada planta sembrada; la resiembra queda en el historial de cada sitio.'];
  S.cal = () => ['Colinos derechos y firmes al moverlos suavemente.', 'Cuello de la raíz a ras del suelo.', 'Raíz sin doblar ("cola de cerdo").', 'Sin bolsas en el lote.', 'Cada planta registrada en la app.'];
  S.errores = ['Enterrar el cuello del colino: se pudre.', 'Sembrar con la raíz enrollada: la planta queda débil para siempre.', 'Dejar los colinos al sol esperando.'];
  S.mat = c => /resiembra/i.test(c.tipo) ? [['Colinos', Math.ceil(c.vacios * 1.1) || 0, 'unidades', 'Uno por sitio vacío, con 10 % de reserva.']] : [['Colinos', Math.ceil(c.sitios * 1.05), 'unidades', 'Uno por sitio, con 5 % de reserva.'], ['Hojarasca o cobertura', '', '', 'Del mismo lote, para el plato.']];
  S.rend = c => ({ base: /resiembra/i.test(c.tipo) ? c.vacios : c.sitios, u: 'colinos sembrados', porJ: /resiembra/i.test(c.tipo) ? 120 : 220 }); })();
/* Rendimientos de referencia para las labores que ya existían */
const REND132 = { fert: c => ({ base: c.sitios, u: 'plantas abonadas', porJ: 900 }), foliar: c => ({ base: c.ha, u: 'ha asperjadas', porJ: 0.5 }), fumig: c => ({ base: c.ha, u: 'ha asperjadas', porJ: 0.5 }), arv: c => ({ base: c.ha, u: 'ha guadañadas', porJ: 0.25 }), broca: c => ({ base: c.sitios, u: 'plantas repasadas', porJ: 700 }), poda: c => ({ base: c.sitios, u: 'plantas podadas', porJ: 350 }), muestreo: () => ({ base: 30, u: 'plantas sorteadas', porJ: 60 }), otro: c => ({ base: c.ha, u: 'ha', porJ: 0.5 }) };
const ANTES132 = { fert: ['Análisis de suelo vigente (menos de 2 años).', 'Medida dosificadora calibrada con la báscula.', 'Suelo húmedo: hubo lluvia en los últimos días.'], foliar: ['Bomba sin fugas y calibrada con agua.', 'Pronóstico sin lluvia en las próximas 4 horas.'], fumig: ['Receta del técnico o etiqueta leída: dosis, carencia y reentrada.', 'Equipo de protección completo y en buen estado.', 'Agua limpia y lejos de quebradas.'], arv: ['Guadaña revisada: cuchilla, tornillos y protector.', 'Coberturas nobles identificadas: no se cortan a ras.'], broca: ['Costales marcados por lote.', 'Báscula lista para pesar lo recogido.'], poda: ['Plantas o franjas a podar marcadas.', 'Herramientas afiladas y desinfectadas.'], muestreo: ['Sorteo de plantas hecho en la app.', 'Celular cargado.'] };
const ERR132 = { fert: ['Abonar al pie del tallo: quema la planta.', 'Abonar en suelo seco o con aguacero encima.'], foliar: ['Asperjar al mediodía: la mezcla se evapora.'], fumig: ['Aplicar sin protección.', 'Mezclar productos sin saber si son compatibles.', 'Lavar la bomba en la quebrada.'], arv: ['Guadañar a ras: el suelo queda desnudo y se erosiona.', 'Herir el tallo del café con la guadaña.'], broca: ['Dejar frutos en el suelo del plato.'], poda: ['Cortes desgarrados o planos: entra el agua y la pudrición.'], muestreo: ['Escoger las plantas a ojo: el muestreo deja de servir.'] };

/* ---- Cómo se usa cada herramienta y equipo ---- */
const USO132 = [
  [/caballete|agronivel/i, 'Una pata fija en la estaca y la otra se mueve hasta que la plomada cae en la marca central: esos dos puntos están a nivel.', 'Calíbrelo cada mañana: marque, gire 180° y marque otra vez; el punto medio es el nivel. Guárdelo bajo techo para que no se tuerza.'],
  [/estaca/i, 'Clávela vertical, 20 cm dentro del suelo, justo en la marca de la cuerda.', 'Saque punta con machete; las de cabecera se numeran con pintura.'],
  [/cuerda/i, 'Tiéndala tensa sobre la curva y clave una estaca en cada marca.', 'Revise las marcas con la cinta métrica al empezar el día: la cuerda mojada se estira.'],
  [/cinta/i, 'Mida siempre sobre el terreno, con la cinta tensa y sin dobleces.', 'Límpiela y séquela antes de enrollarla.'],
  [/jal[oó]n|vara/i, 'Sirve para alinear: tres jalones en línea marcan la dirección de la línea madre.', 'Píntelos de colores vivos para verlos entre el rastrojo.'],
  [/regla/i, 'Métala en el hoyo para comprobar 30 cm de hondo y de ancho.', ''],
  [/marcador|pintura/i, 'Escriba el código del surco como en la app: S01, S02…', 'Use pintura de aceite: el marcador se borra con la lluvia.'],
  [/palin|palín/i, 'Clávelo vertical con el pie y haga palanca hacia atrás; las paredes del hoyo quedan rectas.', 'Manténgalo afilado con lima y lave el barro al terminar.'],
  [/ahoyador/i, 'Clave las dos hojas abiertas, ciérrelas y saque la tierra; repita hasta 30 cm.', 'Lubrique la bisagra cada semana.'],
  [/pica|barret/i, 'Afloje el suelo duro o con piedra antes de usar el palín.', 'Revise que el cabo no tenga juego.'],
  [/balde/i, 'Uno solo para cada uso: el de abono no sirve para muestras de suelo.', 'Lávelo al terminar.'],
  [/costal|caja/i, 'Cargue sin aplastar; los colinos van parados.', ''],
  [/medida|dosificador|taza/i, 'Llénela al ras, sin colmo: esa es la dosis de una planta.', 'Calíbrela con la báscula al empezar cada orden.'],
  [/azad[oó]n/i, 'Para el plateo: raspe las arvenses sin profundizar más de 2 cm para no herir raíces.', 'Afile con lima.'],
  [/carretilla|bestia/i, 'Para llevar bultos y materiales hasta la cabecera de los surcos.', 'Infle la llanta y no la cargue más de 80 kg en ladera.'],
  [/bomba|espalda|fumigadora/i, 'Bombee parejo, a paso constante y con la boquilla a 50 cm del follaje.', 'Calíbrela con agua: litros gastados en 10 plantas. Lávela con triple enjuague lejos de quebradas.'],
  [/boquilla/i, 'Cono hueco para fungicidas e insecticidas, abanico para herbicidas.', 'Destápela con un cepillo blando, nunca soplando con la boca.'],
  [/probeta|jeringa|balanza|gramera/i, 'Mida la dosis exacta de cada bomba antes de mezclar.', 'Lávela con agua y no la use para otra cosa.'],
  [/guada/i, 'Corte a 10 cm del suelo con movimientos de lado a lado; nunca cerca del tallo del café.', 'Revise cuchilla, tornillos y protector antes de prenderla.'],
  [/gasolina|aceite/i, 'Mezcla de 2 tiempos en la proporción del fabricante (casi siempre 1 de aceite por 25 o 50 de gasolina).', 'Mezcle en recipiente aparte, nunca en el tanque.'],
  [/machete/i, 'Corte en diagonal y hacia afuera del cuerpo.', 'Use la vaina al caminar.'],
  [/lima/i, 'Afile con pasadas en un solo sentido, siguiendo el ángulo del filo.', ''],
  [/serrucho/i, 'Corte en bisel (inclinado) para que escurra el agua.', 'Desinfecte la hoja entre lotes.'],
  [/tijera/i, 'Corte limpio, con la hoja fina del lado de la rama que queda.', 'Desinfecte y aceite al terminar.'],
  [/cicatrizante|pasta/i, 'Unte todo el corte el mismo día.', ''],
  [/motosierra/i, 'Solo con operador entrenado: corte firme con las dos manos.', 'Cadena afilada y freno revisado antes de empezar.'],
  [/colino/i, 'Cárguelo por la bolsa, nunca por el tallo.', 'Manténgalo a la sombra y regado hasta sembrarlo.'],
  [/navaja|cuchillo/i, 'Para rajar la bolsa y despuntar raíces enrolladas.', 'Desinféctela entre lotes.'],
  [/celular/i, 'Abra la app en el lote: el sorteo, el mapa y el registro van en el mismo sitio.', 'Cárguelo la noche anterior.'],
  [/lupa/i, 'Para ver huevos de broca y pústulas de roya en las hojas.', ''],
  [/bolsa/i, 'Rotule cada una con finca, lote, parte y fecha.', ''],
  [/regadera|manguera/i, 'Riegue en lluvia fina, sin desbaratar la tierra de las bolsas.', ''],
  [/polisombra|sombra/i, 'A 2 m de altura, tensa y sin huecos.', ''],
  [/pala|zaranda/i, 'Cierna la tierra para quitar piedras y terrones.', ''],
  [/coco|recolector/i, 'Amárrelo a la cintura para tener las dos manos libres.', ''],
  [/lona/i, 'Tiéndala bajo el árbol para recoger los frutos que caen.', ''],
  [/triple lavado|agua limpia/i, 'Para la mezcla y para el triple lavado: llene el envase vacío hasta un cuarto, tápelo, agítelo 30 segundos y vierta el agua en la bomba; repítalo tres veces.', 'Perfore el envase lavado para que nadie lo reutilice y llévelo al punto de recolección.'],
  [/delantal/i, 'Encima del overol al preparar la mezcla, que es cuando más salpica.', 'Lávelo con agua y jabón al terminar.'],
  [/guante/i, 'Póngaselo antes de tocar productos o herramientas con filo.', 'Lávelos por fuera antes de quitárselos.'],
  [/bota/i, 'Con el pantalón por fuera, para que no entre producto ni tierra.', ''],
  [/respirador|m[aá]scara/i, 'Ajuste las tiras hasta que selle; cambie el filtro según el fabricante.', 'Guárdelo en bolsa cerrada.'],
  [/careta|gafa|visor/i, 'Siempre puesta mientras haya riesgo de salpicaduras o esquirlas.', 'Lávela con agua y jabón.'],
  [/overol|traje/i, 'Póngaselo encima de la ropa y quíteselo antes de comer.', 'Lávelo aparte de la ropa de la casa.'],
  [/auditiv|tapaoidos/i, 'Siempre con la guadaña o la motosierra encendida.', ''],
  [/canillera|polaina/i, 'Protegen de piedras y del filo.', ''],
  [/casco/i, 'Obligatorio en poda alta y con motosierra.', ''],
  [/tapabocas|mascarilla/i, 'Cubre nariz y boca al manipular abonos en polvo.', ''],
  [/sombrero|gorra/i, 'Protege del sol en jornadas largas al descubierto.', ''],
  [/camisa|dotaci/i, 'Manga larga para no tener contacto con el abono.', '']];
function uso132(t) { const u = USO132.find(([re]) => re.test(sinTildes32(t))) || USO132.find(([re]) => re.test(t)); return u ? { uso: u[1], ojo: u[2] } : null; }

/* ---- Ficha técnica de una orden ---- */
function ficha132(o) {
  const R = req85(o); const c = Object.assign(ctx132(o), { tipo: o.tipo || '' }); const r = (R.rend || REND132[R.g] || REND132.otro)(c); const trab = Math.max(1, n0(o.trabajadores) || 1);
  const jor = r.porJ > 0 && r.base > 0 ? r.base / r.porJ : null; const dias = jor ? Math.ceil(jor / trab) : null;
  const mat = R.mat ? R.mat(c).filter(m => m[1] !== 0) : [];
  const antes = R.antes ? R.antes(c) : (ANTES132[R.g] || []); const err = R.errores || ERR132[R.g] || [];
  const items = g => (R[g] || []).map(h => Object.assign({ t: h.t }, uso132(h.t) || {}));
  return { R, c, r, jor, dias, trab, mat, antes, err, herr: items('herr'), epp: items('epp'), maq: items('maq') };
}
const _detalle132 = detalle85;
detalle85 = function (o) { const D = _detalle132.apply(this, arguments); try { const R = req85(o); const c = Object.assign(ctx132(o), { tipo: o.tipo || '' }); if (typeof R.cal === 'function') D.cal = R.cal(c); if (R.g && REQ132.some(x => x.g === R.g) || R.g === 'siembra') { const p = R.pasos(c); if (Array.isArray(p) && p.length) D.pasos = p; } } catch (e) {} return D; };
function htmlFicha132(o) {
  const F = ficha132(o); const li = x => `<li><b>${esc(x.t)}</b>${x.uso ? `<span>${esc(x.uso)}</span>` : ''}${x.ojo ? `<small>${esc(x.ojo)}</small>` : ''}</li>`;
  return `<section class="f132"><h5><i>3</i>Lo que se necesita y cómo usarlo</h5>
    ${F.mat.length ? `<div class="f132-mat"><div class="f132-st">Materiales calculados para ${fm132(F.c.ha, 2)} ha</div><table class="c130-t"><tbody>${F.mat.map(m => `<tr><td><b>${esc(m[0])}</b><small>${esc(m[3] || '')}</small></td><td class="num"><b class="mono">${m[1] === '' ? '—' : fm132(m[1])}</b> ${esc(m[2] || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <div class="f132-g"><div><div class="f132-st">Herramientas y equipos</div><ul class="f132-l">${F.herr.map(li).join('')}</ul></div><div><div class="f132-st">Protección personal</div><ul class="f132-l">${F.epp.map(li).join('')}</ul>${F.maq.length ? `<div class="f132-st">Maquinaria</div><ul class="f132-l">${F.maq.map(li).join('')}</ul>` : ''}</div></div></section>
    <section class="f132"><h5><i>4</i>Gente, rendimiento y tiempo</h5><div class="d85-k"><div><span>Trabajo</span><b>${fm132(F.r.base)} ${esc(F.r.u)}</b></div><div><span>Rendimiento de referencia</span><b>${F.r.porJ >= 10 ? fm132(F.r.porJ) : fm132(F.r.porJ, 2)} por jornal</b></div><div><span>Jornales</span><b>${F.jor != null ? fm132(F.jor, 1) : '—'}</b></div><div><span>Con ${F.trab} ${F.trab === 1 ? 'trabajador' : 'trabajadores'}</span><b>${F.dias != null ? F.dias + (F.dias === 1 ? ' día' : ' días') : '—'}</b></div></div>
    <p class="hint" style="margin:8px 0 0">Rendimiento de referencia${F.c.pend ? ', ajustado por la pendiente del lote (' + fm132(F.c.pend) + ' %)' : ''}. La app lo afina con los avances que registre la cuadrilla.</p>
    ${F.antes.length ? `<div class="f132-st" style="margin-top:12px">Antes de empezar</div><ul class="f132-ck">${F.antes.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}</section>`;
}
const _htmlDet132 = htmlDetalle85;
htmlDetalle85 = function (o, trab) { let h = _htmlDet132.apply(this, arguments); try { const F = ficha132(o);
  h = h.replace(/<h5><i>(\d+)<\/i>/g, (m, n) => +n >= 3 ? `<h5><i>${+n + 2}</i>` : m);
  const corte = h.indexOf('<section><h5><i>5</i>'); if (corte > 0) h = h.slice(0, corte) + htmlFicha132(o) + h.slice(corte);
  if (F.err.length) { const k = h.indexOf('<section><h5><i>6</i>'); if (k > 0) h = h.slice(0, k) + `<section class="f132"><h5 class="f132-x"><i>!</i>Errores que hay que evitar</h5><ul class="f132-er">${F.err.map(e => `<li>${esc(e)}</li>`).join('')}</ul></section>` + h.slice(k); } } catch (e) {} return h; };
function pdfFicha132(R, o) { try { const F = ficha132(o);
  R.seccion(3, 'Lo que se necesita y cómo usarlo');
  if (F.mat.length) R.tabla({ titulo: 'Materiales calculados para ' + fm132(F.c.ha, 2) + ' ha', cols: [{ t: 'Material', w: 2 }, { t: 'Cantidad', a: 'right', w: 0.9 }, { t: 'Unidad', w: 0.7 }, { t: 'Cómo se calculó', w: 2.6 }], filas: F.mat.map(m => [m[0], m[1] === '' ? '—' : fm132(m[1]), m[2] || '', m[3] || '']) });
  R.tabla({ titulo: 'Herramientas, equipos y protección: cómo se usan', cols: [{ t: 'Recurso', w: 1.6 }, { t: 'Cómo se usa', w: 3 }, { t: 'Cuidado y calibración', w: 2.2 }], filas: F.herr.concat(F.maq, F.epp).map(x => [x.t, x.uso || '', x.ojo || '']), fs: 7.6 });
  R.seccion(4, 'Gente, rendimiento y tiempo'); R.kv([['Trabajo', fm132(F.r.base) + ' ' + F.r.u, true], ['Rendimiento de referencia', (F.r.porJ >= 10 ? fm132(F.r.porJ) : fm132(F.r.porJ, 2)) + ' por jornal', true], ['Jornales', F.jor != null ? fm132(F.jor, 1) : '—'], ['Días con ' + F.trab + ' trabajador(es)', F.dias != null ? String(F.dias) : '—']], 2);
  if (F.antes.length) { R.subtitulo('Antes de empezar'); F.antes.forEach(a => R.parrafo('☐ ' + a)); }
  if (F.err.length) R.nota(F.err.map(e => '• ' + e).join('  '), 'alerta', 'Errores que hay que evitar'); } catch (e) { dlog('✗ ficha 132: ' + e.message, 'err'); } }
/* Formatos de registro de las labores nuevas */
Object.assign(FORM85, {
  trazado: { n: 'Registro de trazado y estacado', c: [['surcos', 'Surcos trazados (desde – hasta)', 'txt'], ['estacas', 'Estacas clavadas', 'num'], ['metros', 'Metros de surco', 'num'], ['calib', 'Caballete calibrado (sí/no)', 'txt']] },
  ahoyado: { n: 'Registro de ahoyado', c: [['surcos', 'Surcos (desde – hasta)', 'txt'], ['hoyos', 'Hoyos abiertos', 'num'], ['mo', 'kg de materia orgánica', 'num']] },
  almacigo: { n: 'Registro de almácigo', c: [['bolsas', 'Bolsas llenas', 'num'], ['chapolas', 'Chapolas sembradas', 'num'], ['descarte', 'Chapolas descartadas', 'num']] } });
