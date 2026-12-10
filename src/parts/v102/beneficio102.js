/* ================= v102 · Protocolo técnico de beneficio =================
   Cada etapa es una ficha de trabajo: objetivo, procedimiento que se va marcando, puntos de control con límite,
   frecuencia, instrumento y acción correctiva, criterio para cerrar, equipos y defectos que nacen ahí.
   Los rangos cambian con la variante (honey amarillo, rojo o negro; anaeróbico en cereza o despulpado).
   El bache tiene cronograma estimado, aviso de la próxima medición y balance de masa de la cereza al pergamino. */

/* ---------- 1. Etapas nuevas y parámetros ampliados ---------- */
const C102 = (q, lim, frec, inst, acc, cadaH) => ({ q, lim, frec, inst, acc, cadaH });
Object.assign(ETAPAS99, {
  flotacion: { t: 'Flotación y selección', d: 'Separe en agua lo que flota y retire a mano lo que no está en punto, antes de despulpar.', p: [P99('flotes', 'Flotes retirados', 'kg', 0, null), P99('flotesPct', 'Flotes sobre la cereza recibida', '%', 0, 8), P99('verdesTras', 'Verdes y pintones que quedan', '%', 0, 2)] },
  calidad: { t: 'Control de calidad del pergamino', d: 'Antes de vender o trillar: humedad, actividad de agua, rendimiento en trilla, defectos y taza.', p: [P99('hum', 'Humedad de la muestra', '%', 10, 12), P99('aw', 'Actividad de agua', 'aw', 0.5, 0.65), P99('factor', 'Factor de rendimiento', 'kg CPS / 70 kg', 80, 94), P99('defP', 'Defectos primarios en 350 g', '', 0, 0), P99('defS', 'Defectos secundarios en 350 g', '', 0, 5), P99('puntaje', 'Puntaje de taza', 'pts', 80, 100), P99('desc', 'Descriptores de taza', '', null, null, { txt: 1 })] } });
const masP102 = { recepcion: [P99('kgIn', 'Cereza recibida', 'kg', 0, null), P99('verdes', 'Verdes y pintones en la muestra', '%', 0, 5), P99('sobre', 'Sobremaduros y secos en la muestra', '%', 0, 5), P99('broca', 'Frutos brocados', '%', 0, 2)],
  despulpado: [P99('noDesp', 'Cereza sin despulpar en la zaranda', '%', 0, 3), P99('kgBaba', 'Café en baba obtenido', 'kg', 0, null)],
  despulpadoSec: [P99('alSecador', 'Horas hasta llegar al secador', 'h', 0, 2), P99('mordidos', 'Granos mordidos', '%', 0, 1), P99('kgBaba', 'Café con mucílago obtenido', 'kg', 0, null)],
  fermentacion: [P99('brixIni', '°Brix del mucílago al inicio', '°Bx', 14, 24), P99('brixFin', '°Brix del mucílago al final', '°Bx', 4, 12)],
  fermentacionExt: [P99('modo', 'Cómo se fermentó', '', null, null, { op: ['En seco (sin agua)', 'Sumergida en agua limpia', 'En dos etapas: seca y luego sumergida'] }), P99('phIni', 'pH al inicio', '', 5.2, 6.2), P99('brixFin', '°Brix del mucílago al final', '°Bx', 4, 12)],
  anaerobica: [P99('brixFin', '°Brix al final', '°Bx', 6, 16), P99('gas', 'Gas en la válvula las primeras 24 h', '', null, null, { op: ['Burbujeo activo', 'Poco', 'Nada'] }), P99('espacio', 'Espacio libre en el tanque', '%', 5, 15)],
  carbonica: [P99('brixFin', '°Brix al final', '°Bx', 6, 16), P99('purga', 'Purga con CO₂ hecha', '', null, null, { op: ['Sí, hasta desplazar el aire', 'Parcial', 'No'] })],
  inoculo: [P99('lotePr', 'Lote y vencimiento del producto', '', null, null, { txt: 1 }), P99('phIni', 'pH al inicio', '', 5.2, 6.2)],
  desmucilaginado: [P99('partidos', 'Granos partidos o pelados', '%', 0, 1), P99('kgHumedo', 'Pergamino húmedo obtenido', 'kg', 0, null)],
  lavado: [P99('kgHumedo', 'Pergamino húmedo obtenido', 'kg', 0, null), P99('pasilla', 'Pasilla del canal', 'kg', 0, null)],
  remojo: [P99('cambios', 'Cambios de agua', '', 0, 3)],
  escurrido: [P99('capa', 'Espesor de la capa', 'cm', 1, 3), P99('humEsc', 'Humedad al terminar', '%', 40, 50)],
  secado: [P99('capa', 'Espesor de la capa', 'cm', 2, 5), P99('kgSeco', 'Pergamino seco obtenido', 'kg', 0, null)],
  secadoLento: [P99('capa', 'Espesor de la capa', 'cm', 1, 3), P99('kgSeco', 'Pergamino seco obtenido', 'kg', 0, null)],
  secadoCereza: [P99('volteos', 'Volteos al día (primera semana)', '', 8, 16), P99('kgSeco', 'Café seco obtenido (en pergamino)', 'kg', 0, null)],
  reposo: [P99('hr', 'Humedad relativa de la bodega', '%', 0, 65), P99('tbod', 'Temperatura de la bodega', '°C', 0, 25)] };
Object.entries(masP102).forEach(([k, ps]) => { const et = ETAPAS99[k]; if (!et) return; ps.forEach(p => { if (!et.p.some(x => x.k === p.k)) et.p.push(p); }); });
ETAPAS99.recepcion.p.find(p => p.k === 'espera').max = 6;
const BASEP102 = {}; Object.keys(ETAPAS99).forEach(k => { BASEP102[k] = ETAPAS99[k].p.map(p => Object.assign({}, p)); });

/* ---------- 2. Ficha técnica de cada etapa ---------- */
const FICHA102 = {
  recepcion: { obj: 'Que al beneficio entre solo cereza madura, sana y fresca. Lo que entra mal no se arregla después.',
    pasos: ['Recolecte solo cereza en su punto (rojo cereza, o amarillo en variedades amarillas). Deje verdes y pintones en el árbol para el siguiente pase.', 'Use canastos y costales limpios, sin olor a combustible, abono ni fermento. No deje la cereza al sol.', 'Pese la cereza al recibirla y anote recolector, lote y hora.', 'Tome 100 frutos al azar y cuente maduros, verdes y pintones, sobremaduros y secos, y brocados.', 'Mida los °Brix de 10 frutos maduros: exprima el mucílago sobre el prisma del refractómetro.', 'Si tiene que esperar para procesar, deje la cereza a la sombra y extendida, nunca en costal cerrado.'],
    ctrl: [C102('Cereza madura en la muestra', '90 % o más', 'Cada entrega', 'Conteo de 100 frutos', 'Con menos de 85 %: seleccione a mano o procese esa entrega aparte como café corriente, y hable con el recolector.'),
      C102('°Brix de la cereza', '18 a 26 °Bx; 20 o más para natural y anaeróbico', 'Cada entrega', 'Refractómetro de 0 a 32 °Bx', 'Con menos de 18: la cereza no está en punto, ajuste el pase. Muy alto con frutos arrugados: hay sobremaduros, sepárelos.'),
      C102('Tiempo desde la recolección', '6 horas o menos', 'Cada entrega', 'Hora de la pesada', 'Con más de 8 horas: riesgo de fermento. Procese ese café aparte y márquelo en el bache.'),
      C102('Frutos brocados', '2 % o menos', 'Cada entrega', 'Conteo de 100 frutos', 'Con más de 2 %: refuerce la flotación y programe repase de frutos caídos en el lote.')],
    fin: 'La cereza está pesada, muestreada y dentro del tiempo para procesar.', eq: 'Báscula, refractómetro, canastos y costales limpios, planilla de recolección.',
    riesgo: 'Verdes: taza astringente y a pasto. Sobremaduros o espera larga: fermento y vinagre. Brocados: taza sucia.' },
  flotacion: { obj: 'Retirar frutos vanos, secos, brocados y livianos antes de despulpar: son los que más defectos dejan en la taza.',
    pasos: ['Llene el tanque o la tolva de flotación con agua limpia.', 'Vacíe la cereza poco a poco y revuelva suave.', 'Saque con nasa todo lo que flota: frutos vanos, secos, brocados, hojas y palos.', 'Pese los flotes y guárdelos aparte del café bueno.', 'Pase la cereza que se hundió por la mesa o zaranda y retire a mano los verdes y sobremaduros que queden.', 'Cambie el agua cuando se vea turbia y al final del día.'],
    ctrl: [C102('Flotes sobre la cereza recibida', '2 a 8 %', 'Cada lote', 'Báscula', 'Con más de 8 %: hay problema de broca o de recolección. Revise el lote de origen y el muestreo de broca.'),
      C102('Verdes y pintones después de seleccionar', '2 % o menos', 'Cada lote', 'Conteo de 100 frutos', 'Con más de 2 %: repita la selección a mano antes de despulpar.'),
      C102('Agua de flotación', 'Limpia, sin olor', 'Cada lote', 'Vista y olfato', 'Turbia o con olor: cámbiela antes de seguir.')],
    fin: 'Queda solo cereza que se hundió, con 2 % o menos de verdes.', eq: 'Tanque o tolva de flotación, nasa, mesa o zaranda de selección, báscula.',
    riesgo: 'Flotes y vanos que pasan: taza sucia, sabor fenólico y granos negros o vinagres.' },
  despulpado: { obj: 'Quitar la pulpa sin morder ni pelar el grano, el mismo día de la recolección.',
    pasos: ['Calibre la despulpadora con un puñado de cereza: no debe salir grano mordido ni cereza entera.', 'Despulpe sin agua o con la mínima: el despulpado en seco reduce la contaminación.', 'Pase el café despulpado por la zaranda para separar la cereza que no se despulpó y la pulpa que pasó.', 'Repase por la máquina la cereza que no se despulpó.', 'Lleve la pulpa a la fosa o compostera, lejos del tanque de fermentación.', 'Lave la máquina y la zaranda al terminar: los restos de pulpa contaminan el siguiente lote.'],
    ctrl: [C102('Granos mordidos', '1 % o menos', 'Cada 30 minutos', 'Conteo de 100 granos', 'Si sube: ajuste la distancia entre camisa y pechero, o la velocidad de la máquina.'),
      C102('Pulpa que pasa con el café', '2 % o menos', 'Cada 30 minutos', 'Vista en la zaranda', 'Si sube: revise el desgaste de la camisa y el caudal de entrada.'),
      C102('Horas entre recolección y despulpado', '6 horas o menos', 'Cada lote', 'Hora de inicio', 'Con más de 8 horas: separe el café y márquelo.')],
    fin: 'Todo el lote está despulpado, clasificado en la zaranda y la máquina quedó limpia.', eq: 'Despulpadora calibrada, zaranda, recipientes limpios.',
    riesgo: 'Grano mordido o pelado: manchas y fermento en la herida. Pulpa en el tanque: sabor a fermento.' },
  despulpadoSec: { obj: 'Quitar la pulpa dejando sobre el grano la cantidad de mucílago que pide el tipo de honey.',
    pasos: ['Calibre la despulpadora: no debe morder el grano.', 'Despulpe sin agua. No lave ni clasifique en agua: se perdería el mucílago.', 'Para honey amarillo, retire parte del mucílago con el desmucilaginador a baja intensidad; para rojo y negro deje todo el mucílago.', 'Lleve el café al secador antes de 2 horas, sin dejarlo amontonado.'],
    ctrl: [C102('Mucílago que queda sobre el grano', 'Según el tipo: amarillo 25–50 %, rojo 50–80 %, negro 80–100 %', 'Cada lote', 'Vista y tacto, o pesada antes y después del desmucilaginador', 'Si queda más de lo buscado: el secado será más lento y con más riesgo; reduzca la capa.'),
      C102('Horas hasta el secador', '2 horas o menos', 'Cada lote', 'Hora', 'Con más tiempo amontonado: el mucílago fermenta sin control. Extienda de inmediato.')],
    fin: 'Todo el café está extendido en el secador con el mucílago que pide el tipo.', eq: 'Despulpadora calibrada, desmucilaginador (honey amarillo), camas africanas listas.',
    riesgo: 'Café amontonado con mucílago: fermento y vinagre. Grano mordido: manchas.' },
  fermentacion: { obj: 'Que los microorganismos degraden el mucílago y formen los precursores de dulzor y acidez, sin pasarse.',
    pasos: ['Lave el tanque con agua limpia y cepillo antes de cargar; no use jabones con olor.', 'Cargue el café en baba del día en una sola tanda: no mezcle días distintos.', 'Tape el tanque con malla o tapa contra insectos y lluvia, y déjelo a la sombra.', 'Tome la primera lectura al cargar: pH, °Brix del mucílago y temperatura de la masa.', 'Mida cada 4 a 6 horas y anote cada lectura aquí.', 'Desde las 12 horas, haga la prueba del punto: meta un palo en la masa; si el hueco queda abierto y el grano suena a cascajo al frotarlo, está listo. Con el Fermaestro de Cenicafé el punto lo marca el aumento de volumen de la masa.', 'Al llegar al punto, pase de inmediato a lavado.'],
    ctrl: [C102('pH de la masa', 'Baja de 5,5–6,2 al inicio a 4,2–4,6 al final', 'Cada 4 a 6 horas', 'pH-metro calibrado con soluciones de pH 4 y 7', 'Por debajo de 4,0: lave ya, el café se está pasando a vinagre.', 5),
      C102('Temperatura de la masa', '17 a 24 °C', 'Cada 4 a 6 horas', 'Termómetro de punzón', 'Por encima de 26 °C la fermentación se acelera: mida cada 2 horas y adelante el lavado. Por debajo de 15 °C se frena: tape el tanque.'),
      C102('°Brix del mucílago', 'Baja de forma continua', 'Cada 4 a 6 horas', 'Refractómetro', 'Si no baja en 24 horas, la fermentación se detuvo: revise temperatura y limpieza del tanque.'),
      C102('Duración', '12 a 36 horas', 'Al cerrar', 'Reloj', 'Más de 36 horas sin llegar al punto: lave y anote la causa.')],
    fin: 'Punto de lavado: pH en el rango, el hueco del palo queda firme y el grano está áspero y suena a cascajo.', eq: 'Tanque de fermentación limpio, pH-metro, refractómetro, termómetro de punzón, Fermaestro.',
    riesgo: 'Pasarse: vinagre, fermento, cebolla. Quedarse corto: mucílago pegado que se fermenta en el secado.' },
  fermentacionExt: { obj: 'Alargar la fermentación a baja temperatura para ganar dulzor, cuerpo y complejidad sin perder limpieza.',
    pasos: ['Lave el tanque y cargue el café en baba del día.', 'Elija el modo: en seco, sumergido en agua limpia y fría, o en dos etapas (12 a 24 horas en seco y luego sumergido).', 'Mantenga la masa entre 15 y 22 °C: a la sombra, y con agua fría si sube.', 'Mida pH, °Brix y temperatura cada 6 horas y huela la masa en cada lectura.', 'Lave cuando el pH llegue a 4,0–4,3 o el olor deje de ser frutal.'],
    ctrl: [C102('pH de la masa', '4,0 a 4,5 al final; nunca por debajo de 3,8', 'Cada 6 horas', 'pH-metro calibrado', 'Por debajo de 3,8: lave de inmediato.', 6),
      C102('Temperatura', '15 a 22 °C', 'Cada 6 horas', 'Termómetro de punzón', 'Por encima de 22 °C: enfríe con agua o acorte el tiempo.'),
      C102('Olor de la masa', 'Frutal, vinoso, limpio', 'Cada lectura', 'Olfato', 'Si huele a vinagre fuerte, a queso o a podrido: lave de inmediato y anote.'),
      C102('Duración', '36 a 72 horas', 'Al cerrar', 'Reloj', 'Más de 72 horas: riesgo alto de sobrefermentación.')],
    fin: 'pH en el rango con olor frutal y limpio.', eq: 'Tanque con tapa, agua limpia y fría, pH-metro, refractómetro, termómetro.',
    riesgo: 'Sobrefermentación: vinagre, alcohol, queso. Agua sucia en el modo sumergido: sabores terrosos.' },
  anaerobica: { obj: 'Fermentar sin oxígeno para guiar el perfil de taza (frutas, licor, especias), con control estricto de pH y temperatura.',
    pasos: ['Lave y desinfecte el tanque o la caneca hermética; verifique que la tapa selle y que la válvula de alivio funcione.', 'Cargue cereza entera (para terminar como natural o honey) o café despulpado con su mucílago (para terminar lavado). Deje entre 5 y 15 % de espacio libre arriba.', 'Selle y anote la hora y la temperatura de inicio.', 'Revise que la válvula burbujee en las primeras 24 horas.', 'Mida la temperatura dos veces al día; tome pH y °Brix por la llave de muestreo, o abriendo lo mínimo.', 'Mantenga la temperatura estable a la sombra; si pasa de 25 °C, rodee el tanque con agua fría.', 'Termine cuando el pH llegue al rango o el °Brix no baje en dos lecturas seguidas.'],
    ctrl: [C102('pH', '3,8 a 4,5 al final', 'Dos veces al día', 'pH-metro calibrado', 'Por debajo de 3,6: termine ya, hay sobrefermentación.', 12),
      C102('Temperatura', '16 a 25 °C', 'Dos veces al día', 'Termómetro', 'Por encima de 27 °C: enfríe o termine antes.'),
      C102('Gas en la válvula', 'Burbujeo activo en las primeras 24 horas', 'Diario', 'Vista', 'Sin gas en 24 horas: revise el sellado y la temperatura.'),
      C102('°Brix', 'Baja y luego se estabiliza', 'Dos veces al día', 'Refractómetro', 'Si sigue bajando rápido con pH bajo: termine antes de que se pase.'),
      C102('Duración', '48 a 120 horas', 'Al cerrar', 'Reloj', 'No deje correr el tiempo sin medir.')],
    fin: 'pH en el rango y °Brix estable en dos lecturas seguidas.', eq: 'Tanque hermético de grado alimentario, válvula de alivio, llave de muestreo, pH-metro, refractómetro, termómetro.',
    riesgo: 'Sobrefermentación: vinagre, solvente, alcohol. Tanque mal sellado: moho.' },
  carbonica: { obj: 'Fermentar la cereza entera en ambiente de CO₂ y frío: fermentación intracelular, taza vinosa y limpia.',
    pasos: ['Desinfecte el tanque hermético y cargue cereza entera seleccionada.', 'Inyecte CO₂ por el fondo hasta desplazar el aire (una llama encendida en la boca del tanque se apaga).', 'Selle con válvula de alivio y anote hora y temperatura.', 'Mantenga entre 14 y 22 °C.', 'Mida temperatura dos veces al día y pH por la llave de muestreo.', 'Termine con el pH en el rango y pase a secado en cereza.'],
    ctrl: [C102('Purga con CO₂', 'Aire desplazado antes de sellar', 'Al cargar', 'Prueba de la llama', 'Si no se purgó bien, la fermentación será con aire: márquelo en el bache.'),
      C102('Temperatura', '14 a 22 °C', 'Dos veces al día', 'Termómetro', 'Por encima de 24 °C: enfríe.'),
      C102('pH', '3,8 a 4,4 al final', 'Dos veces al día', 'pH-metro calibrado', 'Por debajo de 3,6: termine.', 12)],
    fin: 'pH en el rango; la cereza sale firme y con olor vinoso limpio.', eq: 'Tanque hermético, cilindro de CO₂ con regulador, válvula de alivio, pH-metro, termómetro.',
    riesgo: 'Mala purga o calor: fermento y vinagre.' },
  inoculo: { obj: 'Fermentar con una levadura o bacteria seleccionada para llegar a un perfil de taza repetible.',
    pasos: ['Lave y desinfecte el tanque.', 'Prepare el inóculo como dice su ficha técnica (hidratación, agua y tiempo).', 'Pese el café y calcule la dosis por kilo.', 'Mezcle el inóculo de forma pareja con toda la masa.', 'Mantenga la temperatura en el rango de la cepa.', 'Mida pH, °Brix y temperatura cada 4 a 6 horas.', 'Lave al llegar al pH del rango.'],
    ctrl: [C102('Dosis', 'La de la ficha técnica, en g por kg', 'Al cargar', 'Báscula', 'Anote cualquier cambio de dosis: así puede repetir o corregir el perfil.'),
      C102('Temperatura', 'La de la cepa (casi siempre 18 a 26 °C)', 'Cada 4 a 6 horas', 'Termómetro', 'Fuera del rango la cepa pierde ventaja frente a los microorganismos del ambiente.'),
      C102('pH', '4,0 a 4,5 al final', 'Cada 4 a 6 horas', 'pH-metro calibrado', 'Por debajo de 4,0: lave.', 5)],
    fin: 'pH en el rango y tiempo dentro de lo que indica la ficha.', eq: 'Tanque limpio, inóculo vigente, báscula, pH-metro, refractómetro, termómetro.',
    riesgo: 'Inóculo vencido o mal hidratado: fermentación sin control. Tanque sucio: la cepa no domina.' },
  desmucilaginado: { obj: 'Retirar el mucílago con máquina, sin fermentar y con muy poca agua (beneficio ecológico).',
    pasos: ['Pase el café despulpado por el desmucilaginador antes de 4 horas.', 'Regule el agua al mínimo que deje el grano limpio.', 'Revise que el grano salga áspero, sin baba.', 'Lleve el café al secado el mismo día.', 'Envíe las aguas mieles a tratamiento.'],
    ctrl: [C102('Grano sin mucílago', 'Áspero al tacto', 'Cada 30 minutos', 'Tacto', 'Con baba: baje el caudal de café o aumente un poco el agua.'),
      C102('Agua usada', '1 litro o menos por kg de pergamino seco', 'Cada lote', 'Medidor o caneca aforada', 'Por encima: ajuste la válvula.'),
      C102('Granos partidos o pelados', '1 % o menos', 'Cada 30 minutos', 'Conteo de 100 granos', 'Si sube: reduzca la velocidad.')],
    fin: 'El grano sale limpio y va al secado el mismo día.', eq: 'Desmucilaginador, medidor de agua, zaranda.', riesgo: 'Grano partido: manchas. Mucílago que queda: fermento en el secado.' },
  lavado: { obj: 'Retirar el mucílago fermentado y separar el grano liviano (pasilla, vanos) del grano pesado.',
    pasos: ['Lave con agua limpia, revolviendo, en 3 o 4 cambios hasta que el agua salga clara.', 'Pase el café por el canal de correteo o semisumergido: el grano pesado se queda, el liviano corre.', 'Retire y pese la pasilla y los flotes; séquelos aparte.', 'Revise que el grano esté áspero, sin baba.', 'Lleve las aguas mieles a tratamiento, nunca a la quebrada.'],
    ctrl: [C102('Agua al final', 'Clara', 'Cada cambio', 'Vista', 'Turbia: haga otro cambio de agua.'),
      C102('Grano sin mucílago', 'Áspero al tacto', 'Al final', 'Tacto', 'Con baba: la fermentación quedó corta; lave más y anótelo.'),
      C102('Agua usada', '5 litros o menos por kg de pergamino seco', 'Cada lote', 'Caneca aforada', 'Por encima: lave en tanque con menos cambios y recircule.')],
    fin: 'Agua clara, grano áspero y la pasilla separada.', eq: 'Tanque de lavado o canal de correteo, rastrillo de madera, agua limpia, báscula.',
    riesgo: 'Pasilla que pasa: taza débil y defectos. Agua sucia: sabores terrosos.' },
  remojo: { obj: 'Dejar el grano lavado bajo agua limpia para uniformar y limpiar la taza.',
    pasos: ['Cubra el café lavado con agua limpia y fría.', 'Déjelo entre 8 y 24 horas a la sombra.', 'Cambie el agua si cambia el olor.', 'Escurra y pase a presecado.'],
    ctrl: [C102('Temperatura del agua', '14 a 22 °C', 'Cada 6 horas', 'Termómetro', 'Si sube: cambie el agua por agua fría.'), C102('Olor', 'Limpio', 'Cada 6 horas', 'Olfato', 'Si huele a fermento: escurra y pase a secado.')],
    fin: 'Agua limpia al final y grano con olor limpio.', eq: 'Tanque limpio, agua fría.', riesgo: 'Agua caliente o sucia: refermentación.' },
  escurrido: { obj: 'Quitar el agua libre antes del sol: el café que entra mojado al secado se cocina.',
    pasos: ['Escurra en zaranda o en costal limpio colgado.', 'Extienda en capa delgada, de 1 a 3 cm, a la sombra o en marquesina ventilada.', 'Voltee cada hora.', 'Termine cuando el grano no tenga agua libre al tacto.'],
    ctrl: [C102('Agua libre', 'Nada al tacto', 'Cada hora', 'Tacto', 'Si sigue húmedo: reduzca la capa y ventile.'), C102('Humedad del grano', '40 a 50 %', 'Al terminar', 'Medidor de humedad', '')],
    fin: 'El grano está oreado, sin agua libre.', eq: 'Zaranda o costal limpio, rastrillo, marquesina ventilada.', riesgo: 'Capa gruesa y mojada: fermento y moho al comienzo del secado.' },
  secado: { obj: 'Bajar la humedad del grano de 53 % a entre 10 y 12 %, despacio y parejo, sin pasar de 40 °C en el grano.',
    pasos: ['Extienda en capa de 2 a 4 cm (máximo 5) en marquesina, camas africanas o patio limpio.', 'Primera fase, de 53 a 30 % de humedad (hasta el "punto blanco"): voltee cada 1 o 2 horas. Es cuando más se daña el café si se deja quieto.', 'Segunda fase, de 30 a 20 %: voltee 4 a 6 veces al día y vigile el mediodía; abra cortinas o ponga polisombra si el grano pasa de 40 °C.', 'Tercera fase, de 20 a 11 %: secado lento; en la noche junte el café en montones y cúbralo para que no recoja humedad.', 'Mida humedad y temperatura del grano todos los días a la misma hora y anote la lectura.', 'Al llegar a 10–12 %, confirme con el medidor y mida la actividad de agua si tiene cómo.', 'Deje enfriar antes de empacar.'],
    ctrl: [C102('Temperatura del grano', '40 °C o menos', 'Diario, al mediodía', 'Termómetro de grano', 'Por encima de 40 °C: ventile, dé sombra y baje la capa. Por encima de 45 °C el grano se cristaliza y la taza queda plana.', 24),
      C102('Humedad del grano', 'Baja todos los días hasta 10–12 %', 'Diario', 'Medidor de humedad de grano', 'Si sube de un día a otro: el café se rehumedeció; cúbralo de noche y revise goteras.'),
      C102('Diferencia entre muestras', '1 punto de humedad o menos', 'Cada 2 días', 'Tres muestras de distintos puntos', 'Si hay diferencia: voltee más y mezcle bordes con centro.'),
      C102('Actividad de agua', '0,65 o menos', 'Al final', 'Medidor de aw (cooperativa o laboratorio)', 'Por encima de 0,65: riesgo de hongos y ocratoxina; siga secando.')],
    fin: 'Humedad entre 10 y 12 %, igual en dos días seguidos, y actividad de agua de 0,65 o menos.', eq: 'Marquesina o camas africanas, medidor de humedad de grano, termómetro, rastrillo, plástico o polisombra.',
    riesgo: 'Secado rápido o caliente: taza plana y grano blanqueado. Capa gruesa o secado lento sin volteo: moho, sabor terroso y fenólico. Rehumedecido: hongos.' },
  secadoLento: { obj: 'Secar el grano con su mucílago sin que se pegue ni se fermente sin control.',
    pasos: ['Extienda en una sola capa delgada en camas africanas, el mismo día del despulpado.', 'Los primeros 2 o 3 días, voltee cada 30 a 60 minutos para que los granos no se peguen (en honey negro voltee menos y cubra a pleno sol para un secado más lento).', 'Cuando el mucílago deje de estar pegajoso, suba la capa poco a poco.', 'Cubra en la noche y cuando llueva.', 'Mida humedad y temperatura del grano todos los días.', 'Termine con 10–12 % de humedad y deje enfriar antes de empacar.'],
    ctrl: [C102('Granos pegados', 'Ninguno después del tercer día', 'Cada volteo', 'Vista', 'Si hay terrones: sepárelos a mano y voltee más seguido.'),
      C102('Temperatura del grano', '38 °C o menos', 'Diario, al mediodía', 'Termómetro de grano', 'Por encima: polisombra y más ventilación.', 24),
      C102('Humedad del grano', 'Hasta 10–12 %', 'Diario', 'Medidor de humedad', 'Si no baja en 3 días: capa muy gruesa o poca ventilación.')],
    fin: 'Humedad entre 10 y 12 % estable y sin granos pegados.', eq: 'Camas africanas, rastrillo, plástico para la noche, medidor de humedad, termómetro.',
    riesgo: 'Granos pegados o capa gruesa: fermento, vinagre y moho.' },
  secadoCereza: { obj: 'Secar la cereza entera despacio y parejo: es el paso que más define la taza de un natural.',
    pasos: ['Extienda la cereza en una sola capa (un fruto de alto) en camas africanas los primeros 3 a 5 días.', 'Voltee cada 30 a 60 minutos de día la primera semana.', 'Cubra en la noche y cuando llueva.', 'Retire los frutos con moho o que se pongan negros.', 'Cuando la cereza esté pasa (color vino y arrugada), suba la capa hasta 4–6 cm.', 'Para medir la humedad, pele una muestra y mida el grano.', 'Termine con 10–12 % de humedad en el grano.'],
    ctrl: [C102('Espesor de la capa', 'Un fruto la primera semana; luego 4 a 6 cm', 'Diario', 'Regla', 'Capa gruesa al inicio: fermento y moho.'),
      C102('Temperatura', '38 °C o menos', 'Diario, al mediodía', 'Termómetro', 'Por encima: polisombra.', 24),
      C102('Frutos con moho', 'Ninguno', 'Cada volteo', 'Vista', 'Retírelos de inmediato y aumente los volteos.'),
      C102('Humedad del grano pelado', 'Hasta 10–12 %', 'Cada 2 días', 'Medidor de humedad', '')],
    fin: 'Grano con humedad de 10 a 12 %; la cereza suena suelta al agitarla.', eq: 'Camas africanas, rastrillo, plástico para la noche, medidor de humedad.',
    riesgo: 'Capa gruesa o poco volteo: fermento, moho y sabor a tierra.' },
  reposo: { obj: 'Estabilizar la humedad del grano antes de trillar y conservar la calidad hasta la venta.',
    pasos: ['Empaque en sacos de fique limpios o en bolsa hermética dentro del saco.', 'Rotule cada saco con el código del bache, la fecha y el peso.', 'Ponga los sacos sobre estibas, a 15 cm del piso y 30 cm de las paredes.', 'Guarde en una bodega fresca, oscura y sin olores: lejos de abonos, venenos y combustibles.', 'Mida la humedad del grano cada 15 días.', 'Deje reposar entre 30 y 60 días antes de trillar.'],
    ctrl: [C102('Humedad del grano', '10 a 12 %', 'Cada 15 días', 'Medidor de humedad', 'Si sube: la bodega está húmeda; ventile o pase a bolsa hermética.'),
      C102('Humedad de la bodega', '65 % o menos', 'Semanal', 'Higrómetro', 'Por encima: ventile y aísle del piso.'),
      C102('Temperatura de la bodega', '25 °C o menos', 'Semanal', 'Termómetro', 'Por encima: mejore la ventilación o la sombra.')],
    fin: 'Pasaron los días de reposo con humedad estable.', eq: 'Sacos de fique o bolsas herméticas, estibas, higrómetro, medidor de humedad.',
    riesgo: 'Bodega húmeda u olores cerca: hongos, sabor a saco, a químico o a viejo.' },
  calidad: { obj: 'Saber qué café tiene antes de venderlo o trillarlo: rendimiento, defectos y taza.',
    pasos: ['Tome una muestra representativa: un puñado de varios sacos, hasta completar 1 kg.', 'Mida humedad y, si puede, actividad de agua.', 'Trille 250 g en trilladora de muestras y pese la almendra.', 'Calcule el factor de rendimiento: kilos de pergamino que se necesitan para 70 kg de café excelso.', 'Cuente defectos primarios y secundarios en 350 g de café verde.', 'Tueste y cate la muestra con el protocolo SCA, o envíela al laboratorio, y anote puntaje y descriptores.'],
    ctrl: [C102('Factor de rendimiento', '94 o menos (base de la Federación); entre más bajo, mejor', 'Cada bache', 'Trilladora de muestras y báscula', 'Por encima de 94: hay pasilla, broca o grano vano; revise flotación y lavado.'),
      C102('Defectos primarios', 'Cero para café de especialidad', 'Cada bache', 'Conteo en 350 g', 'Con defectos primarios no se vende como especial: seleccione o venda como corriente.'),
      C102('Defectos secundarios', '5 o menos', 'Cada bache', 'Conteo en 350 g', 'Con más: revise selección y secado.'),
      C102('Puntaje de taza', '80 puntos o más para especialidad', 'Cada bache', 'Catación SCA', 'Con menos de 80: revise en esta ficha las etapas con valores fuera de rango.')],
    fin: 'El bache tiene humedad, factor, defectos y puntaje anotados.', eq: 'Medidor de humedad, trilladora de muestras, báscula de precisión, tostador de muestras, mesa de catación.',
    riesgo: '' } };

/* ---------- 3. Rangos y secuencia por método y variante ---------- */
const VAR102 = {
  honey: { Amarillo: { despulpadoSec: { mucilago: [25, 50] }, secadoLento: { dias: [8, 14], volteos: [6, 10] } },
    Rojo: { despulpadoSec: { mucilago: [50, 80] }, secadoLento: { dias: [12, 20], volteos: [5, 8] } },
    Negro: { despulpadoSec: { mucilago: [80, 100] }, secadoLento: { dias: [18, 30], volteos: [2, 4], tmax: [0, 35] } } } };
const PERFIL102 = {
  lavado: { taza: 'Limpia, acidez brillante, dulzor medio', dias: '20 a 30 días hasta el pergamino seco', agua: 'Media', nivel: 'Base' },
  extendido: { taza: 'Más dulzor, cuerpo y notas a fruta madura', dias: '22 a 32 días', agua: 'Media a alta', nivel: 'Intermedio' },
  ecologico: { taza: 'Limpia y suave, acidez media', dias: '12 a 22 días', agua: 'Muy baja', nivel: 'Base' },
  honey: { taza: 'Dulzor alto, cuerpo medio a alto, frutas amarillas a rojas', dias: '10 a 32 días según el tipo', agua: 'Muy baja', nivel: 'Intermedio' },
  natural: { taza: 'Frutal intenso, cuerpo alto, notas a vino', dias: '20 a 37 días', agua: 'Casi nada', nivel: 'Exigente' },
  anaerobico: { taza: 'Frutas tropicales, licor, especias; perfil marcado', dias: '15 a 40 días', agua: 'Baja a media', nivel: 'Exigente' },
  carbonica: { taza: 'Vinosa, frutas rojas, limpia', dias: '22 a 40 días', agua: 'Casi nada', nivel: 'Exigente' },
  inoculo: { taza: 'Perfil buscado y repetible según la cepa', dias: '12 a 26 días', agua: 'Media', nivel: 'Intermedio' } };
METODOS99.lavado.e = ['recepcion', 'flotacion', 'despulpado', 'fermentacion', 'lavado', 'escurrido', 'secado', 'reposo', 'calidad'];
METODOS99.extendido.e = ['recepcion', 'flotacion', 'despulpado', 'fermentacionExt', 'lavado', 'remojo', 'escurrido', 'secado', 'reposo', 'calidad'];
METODOS99.ecologico.e = ['recepcion', 'flotacion', 'despulpado', 'desmucilaginado', 'secado', 'reposo', 'calidad'];
METODOS99.honey.e = ['recepcion', 'flotacion', 'despulpadoSec', 'secadoLento', 'reposo', 'calidad'];
METODOS99.natural.e = ['recepcion', 'flotacion', 'secadoCereza', 'reposo', 'calidad'];
METODOS99.anaerobico.e = ['recepcion', 'flotacion', 'despulpado', 'anaerobica', 'lavado', 'escurrido', 'secado', 'reposo', 'calidad'];
METODOS99.carbonica.e = ['recepcion', 'flotacion', 'carbonica', 'secadoCereza', 'reposo', 'calidad'];
METODOS99.inoculo.e = ['recepcion', 'flotacion', 'despulpado', 'inoculo', 'lavado', 'escurrido', 'secado', 'reposo', 'calidad'];
etapasDe99 = function (k, variante) { const M = METODOS99[k] || METODOS99.lavado; let e = M.e.slice();
  if (k === 'anaerobico') { if (variante === 'Honey') e = ['recepcion', 'flotacion', 'anaerobica', 'secadoLento', 'reposo', 'calidad']; else if (variante === 'Natural') e = ['recepcion', 'flotacion', 'anaerobica', 'secadoCereza', 'reposo', 'calidad']; }
  return e; };
/* Duración típica de cada etapa en horas, para el cronograma */
const DUR102 = { recepcion: [2, 6], flotacion: [1, 2], despulpado: [1, 3], despulpadoSec: [1, 2], fermentacion: [12, 36], fermentacionExt: [36, 72], anaerobica: [48, 120], carbonica: [48, 120], inoculo: [24, 72],
  desmucilaginado: [1, 3], lavado: [1, 3], remojo: [8, 24], escurrido: [4, 24], secado: [192, 480], secadoLento: [288, 600], secadoCereza: [432, 840], reposo: [720, 1440], calidad: [24, 72] };

/* Aplica a ETAPAS99 los rangos del método y la variante del bache mientras se evalúa o se dibuja */
function conVariante102(b, fn) { const P = b && b.proc99; const V = P && VAR102[P.m] && VAR102[P.m][P.v]; if (!V) return fn();
  const prev = {}; Object.entries(V).forEach(([ek, o]) => { prev[ek] = ETAPAS99[ek].p; ETAPAS99[ek].p = BASEP102[ek].map(p => o[p.k] ? Object.assign({}, p, { min: o[p.k][0], max: o[p.k][1] }) : p); });
  try { return fn(); } finally { Object.entries(prev).forEach(([ek, p]) => { ETAPAS99[ek].p = p; }); } }
(function () { const _p = proc99; proc99 = function (b) { const P = _p(b); try { const E = P.e; if (Object.values(E).some(x => x && x.previo)) etapasDe99(P.m, P.v).forEach(ek => { if (!E[ek]) E[ek] = { v: {}, ok: true, previo: true }; }); } catch (e) {} return P; };
  const _e = estadoEtapa99; estadoEtapa99 = function (b, ek) { return conVariante102(b, () => _e(b, ek)); };
  const _pp = pintarProtocolo99; pintarProtocolo99 = function () { const b = pr99 && beneficios.find(x => x.id === pr99.id); if (!b) return _pp(); conVariante102(b, () => _pp()); try { decorarProtocolo102(b); } catch (e) { console.warn('protocolo102', e); } };
  const _v = valoresEtapa99; valoresEtapa99 = function (b, ek) { const v = _v(b, ek); if (ek === 'recepcion' && v.kgIn == null) { try { const x = infoBache(b); if (x && x.kgC) v.kgIn = redondear(x.kgC, 1); } catch (e) {} }
    if (/^secado/.test(ek) && v.kgSeco == null && n0(b.kgSalida) > 0) v.kgSeco = n0(b.kgSalida);
    if (ek === 'flotacion' && v.flotesPct == null && v.flotes != null) { const r = _v(b, 'recepcion'); let kin = r.kgIn; if (kin == null) { try { kin = infoBache(b).kgC; } catch (e) {} } if (kin > 0) v.flotesPct = redondear(n0(v.flotes) / kin * 100, 1); }
    return v; };
  const _s = sincronizar99; sincronizar99 = function (b) { _s(b); try { const P = proc99(b); const sk = etapasDe99(P.m, P.v).find(k => /^secado/.test(k)); const v = sk && P.e[sk] && P.e[sk].v; if (v && n0(v.kgSeco) > 0 && !(n0(b.kgSalida) > 0)) b.kgSalida = n0(v.kgSeco); } catch (e) {} }; })();

/* ---------- 4. Pasos que se marcan y próxima medición ---------- */
function paso102(ek, i) { const b = bache99(); if (!b) return; const E = (proc99(b).e[ek] = proc99(b).e[ek] || { v: {} }); E.ps = E.ps || {};
  if (E.ps[i]) delete E.ps[i]; else E.ps[i] = new Date().toISOString(); if (!E.ini) E.ini = hoyLocal(); guardar99(b, ETAPAS99[ek].t + ' · paso ' + (Number(i) + 1)); }
function proximaLectura102(b, ek) { const F = FICHA102[ek]; const E = (proc99(b).e || {})[ek] || {}; if (!F || E.ok) return null; const c = F.ctrl.find(x => x.cadaH); if (!c) return null;
  const L = E.l || []; const k = ETAPAS99[ek].lect === 'ferm' ? 'h' : 'd'; const ult = L.map(r => r[k]).filter(Boolean).sort().pop(); if (!ult) return null;
  const t = new Date(k === 'd' ? ult + 'T12:00' : ult).getTime() + c.cadaH * 36e5; return { t, vencida: t < Date.now() }; }
function horaCorta102(t) { const d = new Date(t); const hoy = new Date(); const man = new Date(Date.now() + 864e5);
  const dia = d.toDateString() === hoy.toDateString() ? 'hoy' : d.toDateString() === man.toDateString() ? 'mañana' : fechaCorta(d.toISOString().slice(0, 10));
  return dia + ' ' + d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); }

/* ---------- 5. Cronograma estimado y balance de masa ---------- */
function cronograma102(b) { const P = proc99(b); const es = etapasDe99(P.m, P.v); let t = new Date(String(b.fecha || hoyLocal()).slice(0, 10) + 'T07:00').getTime();
  return es.map(ek => { const E = P.e[ek] || {}; let d = DUR102[ek] || [1, 1]; const V = VAR102[P.m] && VAR102[P.m][P.v] && VAR102[P.m][P.v][ek]; if (V && V.dias) d = [V.dias[0] * 24, V.dias[1] * 24];
    const ini = E.ini ? new Date(String(E.ini).slice(0, 10) + 'T07:00').getTime() : t; const fin = E.fin ? new Date(String(E.fin).slice(0, 10) + 'T18:00').getTime() : ini + (d[0] + d[1]) / 2 * 36e5; t = Math.max(t, fin);
    return { ek, ini, fin, real: !!E.ini, ok: !!E.ok }; }); }
function balance102(b) { const P = proc99(b); const es = etapasDe99(P.m, P.v); const V = ek => es.includes(ek) ? valoresEtapa99(b, ek) : {};
  const r = V('recepcion'), f = V('flotacion'); const dk = es.find(k => /^despulpado/.test(k)); const lk = es.find(k => k === 'lavado' || k === 'desmucilaginado'); const sk = es.find(k => /^secado/.test(k));
  const f0 = n => (n == null || n === '' ? null : n0(n));
  const filas = [['Cereza recibida', f0(r.kgIn)], ['Flotes retirados', f0(f.flotes), true], [dk ? 'Café en baba' : null, dk ? f0(V(dk).kgBaba) : null], [lk ? 'Pergamino húmedo' : null, lk ? f0(V(lk).kgHumedo) : null], ['Pergamino seco', sk ? f0(V(sk).kgSeco) : f0(b.kgSalida)]].filter(x => x[0]);
  const kin = filas[0][1], kout = filas[filas.length - 1][1]; return { filas, factor: kin > 0 && kout > 0 ? redondear(kin / kout, 2) : null }; }

/* ---------- 6. La ficha dentro del protocolo ---------- */
function decorarProtocolo102(b) { const host = document.getElementById('pr99'); if (!host) return; const P = proc99(b); const es = etapasDe99(P.m, P.v); const per = PERFIL102[P.m];
  const md = host.querySelector('.pr99-md');
  if (md && per) { const cr = cronograma102(b); const B = balance102(b);
    md.insertAdjacentHTML('afterend', `<div class="b102-fm"><dl><div><dt>Taza que busca</dt><dd>${esc(per.taza)}</dd></div><div><dt>Tiempo total</dt><dd>${esc(per.dias)}</dd></div><div><dt>Agua</dt><dd>${esc(per.agua)}</dd></div><div><dt>Exigencia</dt><dd>${esc(per.nivel)}</dd></div></dl></div>
      <details class="b102-cr"><summary>Cronograma del bache</summary><ol>${cr.map(c => `<li class="${c.ok ? 'ok' : ''}"><span>${esc(ETAPAS99[c.ek].t)}</span><time>${c.real ? '' : 'aprox. '}${esc(fechaCorta(new Date(c.ini).toISOString().slice(0, 10)))}${c.fin - c.ini > 864e5 ? ' a ' + esc(fechaCorta(new Date(c.fin).toISOString().slice(0, 10))) : ''}</time></li>`).join('')}</ol><p class="hint">Las fechas aproximadas salen de la duración típica de cada etapa para este método; se corrigen solas cuando anota inicio y fin.</p></details>
      <div class="b102-bal"><b>Balance de masa</b>${B.filas.map(([t, v, menos]) => `<span><i>${esc(t)}</i>${v != null ? (menos ? '−' : '') + num(redondear(v, 1)) + ' kg' : '<em>sin anotar</em>'}</span>`).join('')}${B.factor ? `<span class="b102-f"><i>Cereza por kg de pergamino seco</i>${num(B.factor)}${B.factor > 5.6 ? ' <em class="neg">alto: revise flotes y pérdidas</em>' : ''}</span>` : ''}</div>`); }
  host.querySelectorAll('.pr99-e').forEach((sec, i) => { const ek = es[i]; const F = FICHA102[ek]; if (!F) return; const E = P.e[ek] || {};
    const nx = proximaLectura102(b, ek); const sm = sec.querySelector('.pr99-eh small'); if (nx && sm) sm.insertAdjacentHTML('beforeend', ` · <b class="${nx.vencida ? 'neg' : ''}">${nx.vencida ? 'medición atrasada desde' : 'próxima medición'} ${esc(horaCorta102(nx.t))}</b>`);
    const hechos = Object.keys(E.ps || {}).length; if (sm && hechos && !E.ok) sm.insertAdjacentHTML('beforeend', ` · ${hechos} de ${F.pasos.length} pasos`);
    const body = sec.querySelector('.pr99-eb'); if (!body) return; const d = body.querySelector('.pr99-d');
    if (!E.ok) body.querySelectorAll('.pr99-p.mal').forEach(l => { const inp = l.querySelector('input'); if (inp && inp.value === '' && /de las lecturas/.test(inp.placeholder)) { l.classList.remove('mal'); const sm2 = l.querySelector('small'); if (sm2) sm2.remove(); } });
    const html = `<p class="b102-obj">${esc(F.obj)}</p>
      <div class="b102-sec"><h4>Procedimiento</h4><ol class="b102-ps">${F.pasos.map((p, j) => { const h = (E.ps || {})[j]; return `<li><label><input type="checkbox" ${h ? 'checked' : ''} onchange="paso102('${ek}',${j})"><span>${esc(p)}</span>${h ? `<time>${esc(horaCorta102(h))}</time>` : ''}</label></li>`; }).join('')}</ol></div>
      <div class="b102-sec"><h4>Puntos de control</h4><div class="tscroll narrow"><table class="dtable b102-ct"><thead><tr><th>Qué se mide</th><th>Límite</th><th>Cada cuánto</th><th>Con qué</th><th>Si se sale del límite</th></tr></thead><tbody>${F.ctrl.map(c => `<tr><td><b>${esc(c.q)}</b></td><td data-l="Límite">${esc(c.lim)}</td><td data-l="Cada cuánto">${esc(c.frec)}</td><td data-l="Con qué">${esc(c.inst)}</td><td data-l="Si se sale">${esc(c.acc || '')}</td></tr>`).join('')}</tbody></table></div></div>
      <h4 class="b102-h">Registro de la etapa</h4>`;
    if (d) d.outerHTML = html; else body.insertAdjacentHTML('afterbegin', html);
    const ea = body.querySelector('.pr99-ea'); const pie = `<dl class="b102-pie"><div><dt>Se cierra cuando</dt><dd>${esc(F.fin)}</dd></div><div><dt>Equipos</dt><dd>${esc(F.eq)}</dd></div>${F.riesgo ? `<div><dt>Defectos que nacen aquí</dt><dd>${esc(F.riesgo)}</dd></div>` : ''}</dl>`;
    if (ea) ea.insertAdjacentHTML('beforebegin', pie); else body.insertAdjacentHTML('beforeend', pie); }); }

/* ---------- 7. Ficha imprimible del método (para el beneficiadero) ---------- */
function fichaMetodo102() { const b = bache99(); if (!b) return; const P = proc99(b); const es = etapasDe99(P.m, P.v); const M = METODOS99[P.m];
  conPDF94(async () => { const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'letter' }); const W = 216, X = 16, AN = W - 32; let y = 18;
    const linea = (t, tam, est, col) => { doc.setFont('helvetica', est || 'normal'); doc.setFontSize(tam); doc.setTextColor(col || 30); const L = doc.splitTextToSize(String(t).replace(/₂/g, '2').replace(/≤/g, 'hasta').replace(/≥/g, 'desde').replace(/☐/g, '[  ]'), AN); L.forEach(l => { if (y > 262) { doc.addPage(); y = 18; } doc.text(l, X, y); y += tam * 0.42; }); };
    linea('Protocolo de beneficio · ' + M.t + (P.v ? ' ' + P.v.toLowerCase() : ''), 16, 'bold'); linea('Bache ' + (b.codigo || '') + ' · ' + CICLO_TXT(b.tipo) + ' · ' + fechaCorta(b.fecha), 10, 'normal', 90); y += 3;
    conVariante102(b, () => es.forEach((ek, i) => { const F = FICHA102[ek]; const et = ETAPAS99[ek]; if (!F) return; if (y > 230) { doc.addPage(); y = 18; }
      linea((i + 1) + '. ' + et.t, 12.5, 'bold'); linea(F.obj, 9.5, 'italic', 70); y += 1;
      F.pasos.forEach((p, j) => linea('☐ ' + (j + 1) + '. ' + p, 9.5)); y += 1.5; linea('Puntos de control', 10, 'bold');
      F.ctrl.forEach(c => linea('• ' + c.q + ': ' + c.lim + ' — ' + c.frec + ', ' + c.inst + '. ' + (c.acc || ''), 9));
      const rg = et.p.filter(p => !p.op && !p.txt && (p.min != null || p.max != null) && p.u !== 'kg').map(p => p.t + ' ' + (p.min != null && p.max != null ? num(p.min) + ' a ' + num(p.max) : p.max != null ? 'hasta ' + num(p.max) : 'desde ' + num(p.min)) + (p.u ? ' ' + p.u : ''));
      if (rg.length) linea('Rangos: ' + rg.join('; '), 9, 'normal', 70); linea('Se cierra cuando: ' + F.fin, 9, 'bold'); y += 4; }));
    doc.save('protocolo-' + (b.codigo || 'bache') + '.pdf'); })(); }
(function () { const _pp = pintarProtocolo99; pintarProtocolo99 = function () { _pp(); const acc = document.querySelector('#pr99 .modal-actions'); if (acc && !acc.querySelector('.b102-pdf')) acc.insertAdjacentHTML('afterbegin', '<button class="btn ghost b102-pdf" type="button" onclick="fichaMetodo102()">Protocolo impreso (PDF)</button>'); }; })();
ETAPAS99.recepcion.t = 'Recolección y recepción';
/* Mientras la etapa sigue abierta, la última lectura no es el valor final: no se marca como fuera de rango */
(function () { const _e = estadoEtapa99; estadoEtapa99 = function (b, ek) { const s = _e(b, ek); const E = (proc99(b).e || {})[ek] || {}; if (!E.ok && s.malos.length) { const man = E.v || {}; s.malos = s.malos.filter(p => !/Fin$/.test(p.k) || (man[p.k] != null && man[p.k] !== '')); } return s; }; })();
