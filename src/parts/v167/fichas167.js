/* ================= v167 · Ficha técnica de cada labor =================
   Omar (1 ene): «la descripción de la labor debe ser lo suficientemente amplia, detallada, robusta, técnica, profesional, fácil y
   clara para entender». Cada ficha explica por qué se hace la labor, cuándo, cómo se hace paso a paso con su técnica, cómo se
   calcula lo que se necesita, los errores que más cuestan y lo que se espera de una cuadrilla. Se basa en las recomendaciones
   públicas de Cenicafé para café en Colombia. Las dosis de agroquímicos no se escriben aquí: salen de la etiqueta con registro
   ICA y del asistente técnico; las de fertilizante salen del análisis de suelo. */
const FICHA167 = {
  'Fertilización edáfica de producción': {
    f: 'Cada carga de café pergamino que sale de la finca se lleva nitrógeno, potasio, fósforo, magnesio y otros elementos del suelo. Si no se reponen, la planta gasta sus reservas, florece menos al año siguiente y se agota antes de tiempo. La fertilización de producción devuelve esos nutrientes en la cantidad que indica el análisis de suelo, repartida en dos o tres aplicaciones al año para que la raíz alcance a absorberla sin que la lluvia la lave. El nitrógeno y el potasio son los que más pesan en el café en producción; el magnesio, el azufre, el boro y el zinc se reponen con el grado del fertilizante o con una fuente aparte.',
    cuando: ['Al comienzo de cada temporada de lluvias, con el suelo húmedo y sin encharcar.', 'Antes de la floración principal y durante el llenado del grano, según el plan de nutrición del lote.', 'Un mes o más después del encalado, nunca el mismo día.', 'No aplicar con el suelo seco ni con aguacero anunciado en las próximas horas: el fertilizante se pierde por escorrentía.'],
    tecnica: [['Leer el plan', 'Revisar el análisis de suelo vigente (menos de dos años) y la dosis por planta que fija el plan para el lote y su edad.'], ['Calibrar', 'Pesar en una balanza la dosis de una planta con el medidor o tarro que usará la cuadrilla y marcarlo. Repetir con 10 pesadas: el error debe quedar por debajo del 10 %.'], ['Preparar la mezcla', 'Si el plan junta dos o más productos (por ejemplo un compuesto NPK con una fuente de calcio, magnesio y menores), mezclarlos en seco sobre una lona limpia, en la proporción del plan y solo lo que se aplicará ese día.'], ['Despejar el plato', 'Si hay arvenses agresivas en el plato, retirarlas antes para que no compitan por el fertilizante.'], ['Aplicar en la zona de raíces', 'Distribuir la dosis en media luna del lado alto de la pendiente, bajo la proyección de la copa, donde están las raíces activas, a unos 20 cm del tallo en plantas adultas. No pegarlo al tallo ni enterrarlo profundo.'], ['Avanzar ordenado', 'Trabajar surco por surco desde la parte alta del lote, con una persona por surco, para no saltar plantas.'], ['Controlar lo gastado', 'Al final del día contar los bultos y empaques vacíos y compararlos con los que salieron de la bodega.']],
    calc: 'Cantidad del lote = dosis por planta (g) × plantas del lote ÷ 1.000, en kilos. Bultos = kilos ÷ peso del bulto. Costo por planta = dosis en gramos × costo del gramo (valor del bulto ÷ gramos del bulto).',
    errores: ['Aplicar sobre suelo seco o antes de un aguacero: se pierde buena parte del nitrógeno.', 'Dejar el fertilizante pegado al tallo: quema la corteza y no llega a la raíz.', 'Usar el mismo grado todo el año sin mirar el análisis de suelo.', 'Dosis a ojo sin medidor calibrado: unas plantas quedan con el doble y otras sin nada.'],
    rend: 'Una persona con medidor calibrado fertiliza entre 1.000 y 1.500 plantas por jornal en ladera, según la pendiente y la distancia a la bodega.'
  },
  'Fertilización de levante': {
    f: 'Entre la siembra y los 18 meses la planta forma la raíz, el tallo y las ramas que cargarán las primeras cosechas. En esta etapa el fósforo impulsa la raíz y el nitrógeno el crecimiento de hojas y ramas; una planta mal nutrida en el levante llega tarde y débil a la primera cosecha y nunca recupera del todo ese atraso. Las dosis son pequeñas y frecuentes porque la raíz todavía es corta y no alcanza a aprovechar aplicaciones grandes.',
    cuando: ['La primera, uno o dos meses después de la siembra, cuando el colino ya está prendido.', 'Luego cada tres o cuatro meses hasta los 18 meses, según el plan del lote.', 'Con el suelo húmedo, nunca en verano fuerte.'],
    tecnica: [['Confirmar la etapa', 'Revisar la edad del lote y la dosis de esa etapa en el plan de nutrición; la dosis sube a medida que la planta crece.'], ['Calibrar el medidor', 'Pesar la dosis de una planta y marcar el medidor; a estas dosis pequeñas un error de pocos gramos es grande.'], ['Aplicar alrededor', 'Repartir la dosis en anillo a 10 o 15 cm del tallo en plantas pequeñas, ampliando el anillo con la edad, sin que caiga sobre las hojas.'], ['Tapar levemente', 'Cubrir con el mantillo del plato para reducir pérdidas.'], ['Anotar faltantes', 'Registrar las plantas muertas o débiles para programar la resiembra.']],
    calc: 'Cantidad = dosis de la etapa (g) × plantas vivas ÷ 1.000. Con las plantas del lote y el peso del bulto se sabe cuántos bultos sacar de la bodega.',
    errores: ['Fertilizar el colino el mismo día de la siembra: quema la raíz nueva.', 'Aplicar sobre las hojas o pegado al tallo.', 'Saltarse aplicaciones en el primer año para ahorrar: la primera cosecha se atrasa y es menor.'],
    rend: 'Entre 1.500 y 2.500 plantas por jornal, porque la dosis es pequeña y la planta está a la vista.'
  },
  'Encalado o enmienda de suelo': {
    f: 'La mayoría de los suelos cafeteros son ácidos. Con pH bajo aparece aluminio intercambiable que daña la raíz, y el fósforo, el calcio y el magnesio quedan menos disponibles, así que parte del fertilizante se desperdicia. La cal agrícola o la cal dolomita neutralizan esa acidez y aportan calcio (y magnesio en la dolomita). Solo se encala cuando el análisis de suelo lo indica: encalar de más también bloquea nutrientes como el zinc y el boro.',
    cuando: ['Cuando el análisis muestra pH bajo, aluminio alto o calcio y magnesio bajos, según la interpretación del asistente técnico.', 'Al menos un mes antes de fertilizar, para que la cal reaccione sin perder el nitrógeno.', 'Con el suelo húmedo, al inicio de las lluvias.'],
    tecnica: [['Confirmar la dosis', 'Tomar la dosis del análisis de suelo y del tipo de cal: la dolomita si además falta magnesio, la agrícola si solo falta calcio.'], ['Calibrar', 'Marcar el medidor con la dosis de una planta, o la cantidad por metro cuadrado si se aplica en las calles.'], ['Aplicar en el plato', 'Esparcir la cal en el plato y bajo la copa, en la zona de raíces, sin amontonarla junto al tallo.'], ['Incorporar levemente', 'Si el mantillo lo permite, mezclar con el rastrillo en los primeros centímetros.'], ['Registrar', 'Anotar el producto, la dosis y el lote para no volver a fertilizar antes de un mes.']],
    calc: 'Cantidad = dosis por planta (g) × plantas ÷ 1.000, o dosis por hectárea × hectáreas del lote. Costo por planta = gramos aplicados × costo del gramo.',
    errores: ['Encalar y fertilizar con nitrógeno el mismo día: se pierde nitrógeno como amoníaco.', 'Encalar sin análisis: se puede subir el pH de más.', 'Usar cal viva o apagada de construcción: no es la enmienda agrícola y puede quemar.'],
    rend: 'Entre 1.000 y 1.500 plantas por jornal, según la pendiente.'
  },
  'Abonado orgánico con pulpa compostada': {
    f: 'La pulpa es el principal subproducto del beneficio y, bien compostada, es uno de los mejores abonos de la finca: aporta materia orgánica, potasio y vida al suelo, mejora la retención de agua y la estructura, y reduce el gasto en fertilizante químico. Cenicafé recomienda compostarla antes de aplicarla, porque la pulpa fresca fermenta, atrae moscas y puede quemar las raíces.',
    cuando: ['Cuando la pulpa está madura: oscura, sin olor a fermento y sin calor al meter la mano, después de varios meses de volteos.', 'Al inicio de las lluvias, en levante, renovación o como complemento de la fertilización química.'],
    tecnica: [['Revisar la madurez', 'Comprobar que la pulpa compostada esté fría, suelta y oscura.'], ['Medir la dosis', 'Usar un balde o una lata marcada con el volumen por planta del plan.'], ['Aplicar en el plato', 'Distribuir en el plato y bajo la copa, sin pegarla al tallo, formando una capa pareja.'], ['Cubrir', 'Dejar la capa cubierta con el mantillo para que no se seque al sol.'], ['Registrar', 'Anotar la cantidad y el lote para descontarla en el plan de fertilización química.']],
    calc: 'Cantidad = kilos por planta × plantas del lote. El valor de la pulpa de la finca se puede poner en cero o al costo de compostarla.',
    errores: ['Aplicar pulpa fresca: fermenta y daña la raíz.', 'Amontonarla junto al tallo: guarda humedad y favorece enfermedades.', 'Compostar sin techo: la lluvia lava el potasio.'],
    rend: 'Entre 400 y 700 plantas por jornal, según la distancia entre la fosa y el lote.'
  },
  'Fertilización foliar': {
    f: 'La fertilización foliar no reemplaza la del suelo: sirve para corregir con rapidez deficiencias de elementos menores como boro, zinc o magnesio, que se ven como hojas deformes, pequeñas o con manchas, o que aparecen en el análisis foliar. La hoja absorbe cantidades pequeñas, así que la aspersión debe ser fina, pareja y en las horas frescas, cuando los estomas están abiertos.',
    cuando: ['Cuando se ven síntomas de deficiencia o el análisis foliar lo indica.', 'En los momentos del plan, por ejemplo antes de la floración o en el llenado del grano.', 'En la mañana temprano o al final de la tarde, sin lluvia en las siguientes horas.'],
    tecnica: [['Preparar el equipo', 'Revisar la bomba, el filtro y la boquilla; calibrar la descarga con agua.'], ['Mezclar', 'Medir el producto según la etiqueta en el balde con parte del agua, agitar y completar el volumen en la bomba.'], ['Asperjar', 'Cubrir el haz y el envés de las hojas jóvenes con gota fina, sin escurrir.'], ['Lavar', 'Enjuagar la bomba tres veces y disponer el agua de lavado en el mismo lote, lejos de fuentes de agua.'], ['Registrar', 'Anotar producto, concentración, volumen de mezcla y lote.']],
    calc: 'Cantidad del producto = concentración de la etiqueta × litros de mezcla. Los litros de mezcla salen de la descarga calibrada por planta o por hectárea.',
    errores: ['Mezclar productos sin revisar compatibilidad.', 'Asperjar con sol fuerte: quema la hoja.', 'Creer que la foliar reemplaza la fertilización al suelo.'],
    rend: 'Entre 1.500 y 2.500 plantas por jornal con bomba de espalda, según la altura de las plantas.'
  },
  'Control de arvenses con guadaña y plateo': {
    f: 'Cenicafé recomienda el manejo integrado de arvenses: no se busca el suelo limpio, sino mantener por debajo del nivel de daño las arvenses agresivas (gramíneas, bejucos y cortadera) y conservar en las calles las coberturas nobles, de porte bajo, que protegen el suelo de la erosión y del sol. El plato, el círculo alrededor del tallo donde están las raíces del café, sí se mantiene limpio porque ahí la competencia por agua y nutrientes es mayor.',
    cuando: ['Antes de fertilizar, para que el fertilizante no alimente las arvenses.', 'Cuando las arvenses agresivas superan el nivel de daño o empiezan a trepar a las plantas.', 'Antes de la cosecha, para facilitar la recolección.'],
    tecnica: [['Revisar la máquina', 'Revisar la guadaña, la cuchilla o el nylon, la mezcla de combustible y la protección del disco antes de arrancar.'], ['Señalizar', 'Despejar el área: nadie a menos de 15 metros mientras la guadaña trabaja.'], ['Guadañar las calles', 'Cortar alto, dejando de 5 a 10 cm de cobertura, sin raspar el suelo, avanzando en curvas de nivel.'], ['Platear a mano', 'Limpiar con machete o azadón el plato de cada planta, unos 50 cm alrededor del tallo, sin herir la corteza ni las raíces.'], ['Arrancar bejucos', 'Retirar a mano los bejucos que suben a las plantas.'], ['Dejar el material', 'Dejar lo cortado como cobertura sobre las calles.']],
    calc: 'Se calcula por hectárea: jornales por hectárea según la altura y el tipo de arvense, y combustible y aceite por hora de guadaña.',
    errores: ['Guadañar a ras del suelo: deja el suelo desnudo y se erosiona.', 'Golpear el tallo del café con la guadaña: abre heridas por donde entran enfermedades.', 'Trabajar sin careta, protector auditivo ni polainas.'],
    rend: 'Con guadaña, entre 0,3 y 0,5 ha por jornal en calles; el plateo a mano va aparte, entre 600 y 900 plantas por jornal.'
  },
  'Plateo manual con machete': {
    f: 'El plato es el círculo de unos 50 cm de radio alrededor del tallo, donde la raíz del café compite directamente con las arvenses. Mantenerlo limpio, sobre todo antes de fertilizar y en plantas jóvenes, asegura que el agua y el fertilizante queden para el café. Las calles se dejan con cobertura noble para proteger el suelo.',
    cuando: ['Antes de cada fertilización.', 'En levante, cada vez que las arvenses cubren el plato.', 'Después de la siembra y la resiembra.'],
    tecnica: [['Afilar', 'Afilar el machete con la lima antes de empezar y cada tanto durante el día.'], ['Limpiar el círculo', 'Cortar las arvenses del plato a ras, sin tocar el tallo ni levantar la raíz.'], ['Dejar el mantillo', 'Dejar el material cortado como capa delgada para conservar la humedad.'], ['Arrancar bejucos', 'Sacar a mano los bejucos del tallo y las ramas.']],
    calc: 'Jornales = plantas del lote ÷ plantas por jornal.',
    errores: ['Herir la corteza con el machete.', 'Ampliar el plato a las calles y dejar el suelo desnudo.'],
    rend: 'Entre 600 y 900 plantas por jornal, según la densidad de arvenses.'
  },
  'Control químico selectivo de arvenses': {
    f: 'El herbicida se reserva para las arvenses agresivas que no se controlan bien con guadaña o a mano, como gramíneas de rizoma o coberturas invasoras, y se aplica dirigido, solo sobre ellas, para conservar las coberturas nobles. Es una aplicación de plaguicida: exige producto con registro ICA para café, la dosis de la etiqueta, protección completa y personas capacitadas.',
    cuando: ['Cuando las arvenses agresivas dominan un sector y la guadaña no las controla.', 'Con las arvenses en crecimiento activo, sin lluvia en las siguientes horas y sin viento.'],
    tecnica: [['Verificar requisitos', 'Producto con registro ICA para el uso, etiqueta legible, aplicador con curso de manejo seguro y examen médico vigente.'], ['Calibrar', 'Calibrar la bomba con agua en una superficie conocida para saber el volumen por metro cuadrado.'], ['Mezclar', 'Medir la dosis de la etiqueta con la jarra y la probeta, en un sitio lejos de fuentes de agua.'], ['Aplicar dirigido', 'Usar pantalla protectora y asperjar solo sobre las arvenses agresivas, sin tocar hojas ni tallos del café.'], ['Señalizar y lavar', 'Dejar señalizado el sector, lavar el equipo tres veces y llevar los envases al triple lavado y al centro de acopio.']],
    calc: 'Cantidad de producto = dosis de la etiqueta × área tratada (o × litros de mezcla según la concentración).',
    errores: ['Aplicar en todo el lote y dejar el suelo desnudo.', 'Tocar el café con la deriva: quema hojas y brotes.', 'Aplicar sin protección completa.'],
    rend: 'Entre 0,5 y 1 ha por jornal con aplicación dirigida, según la cobertura de arvenses.'
  },
  'Muestreo de broca y roya': {
    f: 'Medir antes de actuar es la base del manejo integrado. El muestreo dice qué porcentaje de frutos tiene broca y qué porcentaje de hojas tiene roya en el lote, y si la broca todavía está entrando al fruto (posiciones A y B), que es cuando el control funciona. Con esos datos se decide si basta con buena recolección y repase, o si hay que aplicar. Cenicafé usa como referencia el 2 % de infestación de broca para pensar en control químico y una incidencia de roya entre 5 % y 10 % para iniciar el control en variedades susceptibles.',
    cuando: ['Cada mes, y cada 15 días en el periodo crítico de la broca (desde unos 90 a 120 días después de la floración principal).', 'Para la roya, desde unos 60 días después de la floración principal en variedades susceptibles.'],
    tecnica: [['Elegir los puntos', 'Recorrer el lote en zigzag y elegir al azar 30 árboles por lote (o por hectárea en lotes grandes).'], ['Broca', 'En cada árbol escoger una rama productiva del tercio medio, contar todos los frutos y los que tienen perforación; abrir los perforados para ver la posición de la broca.'], ['Roya', 'En el mismo árbol contar las hojas de una rama del tercio medio y las que tienen pústulas de roya.'], ['Calcular', 'Infestación de broca = frutos brocados ÷ frutos contados × 100. Incidencia de roya = hojas con roya ÷ hojas contadas × 100.'], ['Decidir', 'Comparar con los umbrales y con el momento del fruto; registrar el resultado en la app.']],
    calc: 'No lleva insumos: solo tiempo, planilla y lupa. Un muestreo por lote toma entre una y dos horas.',
    errores: ['Escoger los árboles que se ven peor o mejor: el resultado no representa el lote.', 'Aplicar sin muestrear.', 'No mirar la posición de la broca: si ya está dentro del grano, el insecticida no la alcanza.'],
    rend: 'Entre 3 y 5 lotes por jornal, según el tamaño y la distancia.'
  },
  'Repase de broca (recolección de frutos caídos y sobremaduros)': {
    f: 'Después de la cosecha quedan frutos maduros, secos y caídos en el suelo; allí la broca se reproduce y espera a los frutos de la siguiente cosecha. El repase y el "re-re" recogen esos frutos y son el control más eficaz y barato de la broca: Cenicafé lo pone como la primera medida, antes que cualquier insecticida. Los frutos recogidos no se dejan en el lote: se benefician o se sumergen en agua para matar la broca.',
    cuando: ['Al terminar cada pase de cosecha y al final de la cosecha principal.', 'En los meses sin cosecha, cada vez que aparezcan frutos maduros o secos en el árbol o en el suelo.'],
    tecnica: [['Organizar', 'Asignar surcos por persona para no dejar árboles sin revisar.'], ['Árbol', 'Quitar todos los frutos maduros, sobremaduros y secos que quedaron en el árbol.'], ['Suelo', 'Recoger los frutos del suelo, debajo de cada árbol, con cuidado de no dañar las raíces superficiales.'], ['Disponer', 'Llevar los frutos al beneficio el mismo día o sumergirlos en agua; nunca dejarlos amontonados en el lote.'], ['Registrar', 'Anotar los kilos recogidos por lote: son un indicador de la calidad de la recolección.']],
    calc: 'Se paga por jornal o por kilo recogido. No lleva insumos más allá de costales.',
    errores: ['Dejar los costales con frutos en el lote: la broca vuelve a salir.', 'Hacerlo solo una vez al año.'],
    rend: 'Entre 800 y 1.500 árboles por jornal, según la cantidad de frutos que quedaron.'
  },
  'Aplicación de fungicida para roya': {
    f: 'La roya del cafeto ataca las hojas, las hace caer y debilita la planta para la cosecha siguiente. Las variedades resistentes como Castillo, Cenicafé 1 y Tabi casi nunca necesitan fungicida; las susceptibles, como Caturra, sí, y el control se hace en el periodo crítico, entre unos 60 y 180 días después de la floración principal, o cuando la incidencia llega a la referencia. Cenicafé recomienda rotar los ingredientes activos (triazoles y estrobilurinas) y dirigir la aspersión también al envés de las hojas.',
    cuando: ['En variedades susceptibles, desde unos 60 días después de la floración principal, o cuando la incidencia esté entre 5 % y 10 %.', 'Con el intervalo que indique la residualidad del producto, al menos 30 días antes de la cosecha.', 'Sin lluvia ni viento durante la aplicación.'],
    tecnica: [['Verificar requisitos', 'Producto con registro ICA para roya en café, dosis y periodo de carencia de la etiqueta, aplicador capacitado y protección completa.'], ['Calibrar', 'Calibrar la bomba y la boquilla para conocer el volumen por árbol.'], ['Mezclar', 'Usar agua limpia, sin dureza; medir el producto con jarra y probeta y mezclar en el tanque sin agregar coadyuvantes que no estén en la recomendación.'], ['Asperjar', 'Cubrir toda la planta de abajo hacia arriba, dirigiendo la boquilla al envés de las hojas.'], ['Señalizar y registrar', 'Señalizar el lote con el periodo de reingreso, anotar producto, dosis, volumen y carencia.']],
    calc: 'Producto = dosis de la etiqueta por hectárea × hectáreas, o concentración × litros de mezcla.',
    errores: ['Esperar a ver pústulas en variedades susceptibles.', 'Repetir siempre el mismo ingrediente activo.', 'Cosechar antes de terminar la carencia.'],
    rend: 'Entre 1.000 y 1.500 árboles por jornal con bomba de espalda.'
  },
  'Control químico de broca (solo sobre el umbral)': {
    f: 'El insecticida contra la broca es el último recurso: solo se justifica cuando se cumplen a la vez tres condiciones del muestreo: el fruto está en el periodo crítico, la infestación supera el 2 % y la mitad o más de las brocas vivas están en posición A o B, es decir, todavía entrando al fruto. Aplicado fuera de ese momento no sirve, encarece la producción y afecta a los enemigos naturales de la broca. Cenicafé también evalúa el hongo Beauveria bassiana como control biológico.',
    cuando: ['Solo con el muestreo que cumpla las tres condiciones.', 'El periodo crítico empieza hacia los 120 días de la floración principal en zonas de dos cosechas, y hacia los 90 días en zonas de una.'],
    tecnica: [['Confirmar el umbral', 'Revisar el último muestreo del lote y la posición de la broca.'], ['Verificar requisitos', 'Producto con registro ICA para broca en café, etiqueta, periodo de carencia, aplicador capacitado y protección completa.'], ['Calibrar y mezclar', 'Calibrar la descarga y medir la dosis de la etiqueta con agua limpia.'], ['Asperjar dirigido', 'Dirigir la aspersión a las ramas con frutos, donde está la broca.'], ['Seguir midiendo', 'Repetir el muestreo para comprobar el efecto y registrar la aplicación.']],
    calc: 'Producto = dosis de la etiqueta por hectárea o concentración × litros de mezcla.',
    errores: ['Aplicar por calendario o porque el vecino aplicó.', 'Aplicar cuando la broca ya está dentro del grano.', 'Saltarse el repase pensando que el insecticida lo reemplaza.'],
    rend: 'Entre 1.000 y 1.500 árboles por jornal.'
  },
  'Soqueo de lote para renovación': {
    f: 'Después de varias cosechas la planta se alarga, pierde ramas productivas abajo y produce menos. El soqueo corta el tallo a una altura baja para que broten chupones nuevos, que en unos dos años vuelven a producir con el vigor de una planta joven, aprovechando la raíz ya formada. Se programa por lotes para que la finca no pierda toda su producción el mismo año.',
    cuando: ['Justo después de la cosecha principal, al comienzo de las lluvias.', 'En lotes que ya cumplieron su ciclo productivo según el plan de renovación.'],
    tecnica: [['Preparar', 'Revisar la motosierra o el serrucho, la cadena afilada y el área despejada; solo una persona entrenada usa la motosierra.'], ['Cortar', 'Cortar el tallo a unos 30 cm del suelo, en bisel inclinado hacia el lado de abajo de la pendiente, para que el agua escurra.'], ['Proteger el corte', 'Aplicar cicatrizante sobre el corte para evitar la entrada de hongos.'], ['Picar y repartir', 'Picar ramas y tallos y dejarlos en las calles como cobertura, sin tapar las zocas.'], ['Marcar', 'Registrar el lote y la fecha: el deschupone y la fertilización de la zoca se programan desde aquí.']],
    calc: 'Jornales = plantas ÷ plantas por jornal; cicatrizante según la etiqueta por número de cortes.',
    errores: ['Cortar muy alto: los chupones salen débiles y la planta queda alta.', 'Corte plano: se encharca y se pudre.', 'Soquear todo en el mismo año.'],
    rend: 'Con motosierra, entre 1.000 y 1.500 plantas por jornal; con serrucho, entre 250 y 400.'
  },
  'Deschupone de zocas': {
    f: 'Del tallo soqueado brotan muchos chupones; si se dejan todos, compiten entre sí y ninguno produce bien. El deschupone deja los más vigorosos y mejor ubicados, normalmente uno o dos por tallo según la densidad del lote, que serán la planta productiva, y elimina los demás.',
    cuando: ['Cuando los chupones tienen entre 20 y 30 cm de altura, unos cuatro a seis meses después del soqueo.', 'Repasos posteriores para quitar los que vuelvan a brotar.'],
    tecnica: [['Elegir', 'Escoger los chupones más gruesos, sanos y ubicados hacia afuera de la zoca, separados entre sí.'], ['Quitar', 'Retirar los demás a mano o con navaja, al ras, sin desgarrar la corteza.'], ['Repasar', 'En el siguiente recorrido quitar los chupones nuevos que hayan salido.'], ['Fertilizar', 'Coordinar la fertilización de la zoca después del deschupone.']],
    calc: 'Jornales = zocas ÷ zocas por jornal.',
    errores: ['Dejar demasiados chupones.', 'Elegir chupones débiles o pegados entre sí.'],
    rend: 'Entre 800 y 1.200 zocas por jornal.'
  },
  'Poda sanitaria de ramas secas y bajeras': {
    f: 'Las ramas secas, enfermas y las bajeras que tocan el suelo no producen, guardan broca y enfermedades y cierran la aireación de la planta. Quitarlas mejora la luz y la ventilación, facilita la recolección y reduce focos de plagas.',
    cuando: ['Después de la cosecha principal.', 'En cualquier época para ramas secas o quebradas.'],
    tecnica: [['Identificar', 'Revisar cada planta de abajo hacia arriba.'], ['Cortar limpio', 'Cortar con tijera o serrucho de poda al ras del tallo, sin dejar tocones.'], ['Retirar', 'Sacar las ramas con frutos secos del lote o picarlas para que no guarden broca.']],
    calc: 'Jornales = plantas ÷ plantas por jornal.',
    errores: ['Desgarrar la corteza al cortar.', 'Dejar ramas con frutos secos en el suelo.'],
    rend: 'Entre 500 y 800 plantas por jornal.'
  },
  'Almácigo de café en bolsa': {
    f: 'Un buen colino es la base de un lote productivo por muchos años: raíz recta, sana y sin deformaciones, tallo vigoroso y libre de plagas. El almácigo en bolsa se hace con semilla de variedad certificada y sustrato sano, y toma unos seis meses desde la chapola hasta el colino listo para sembrar.',
    cuando: ['Unos seis meses antes de la siembra, para que los colinos estén listos al inicio de las lluvias.'],
    tecnica: [['Preparar el sustrato', 'Mezclar suelo sano con pulpa compostada en la proporción recomendada y llenar las bolsas bien compactadas.'], ['Trasplantar la chapola', 'Sembrar la chapola con la raíz recta, sin doblarla, y descartar las que tengan la raíz torcida o en "cola de cerdo".'], ['Sombra y riego', 'Mantener media sombra las primeras semanas y regar sin encharcar.'], ['Vigilar', 'Revisar mancha de hierro, cercospora y nematodos, y fertilizar según el plan del almácigo.'], ['Seleccionar', 'Antes de llevar al campo, descartar colinos débiles o enfermos.']],
    calc: 'Colinos = plantas a sembrar + 10 % de reserva para selección y resiembra. Bolsas y sustrato por colino.',
    errores: ['Usar semilla de origen desconocido.', 'Chapolas con la raíz doblada: la planta se cae años después.', 'Sustrato con nematodos.'],
    rend: 'Entre 800 y 1.200 bolsas llenas y sembradas por jornal.'
  },
  'Trazado y ahoyado para siembra': {
    f: 'El trazado define la densidad y la distribución del lote por toda su vida. En ladera se traza en curvas de nivel para frenar la erosión, con la distancia entre surcos y entre plantas del diseño. El hoyo, abierto con anticipación, deja airear el suelo y permite mezclar la enmienda antes de sembrar.',
    cuando: ['Uno o dos meses antes de la siembra, al final del verano o al inicio de las lluvias.'],
    tecnica: [['Trazar la curva madre', 'Con el nivel en A marcar la primera curva de nivel en la mitad del lote.'], ['Marcar surcos', 'Marcar los surcos paralelos a la curva madre con la distancia del diseño y poner una estaca en cada sitio de siembra.'], ['Ahoyar', 'Abrir hoyos de unos 30 × 30 × 30 cm, separando la tierra de encima.'], ['Enmendar', 'Mezclar en el hoyo la tierra de encima con la enmienda o la materia orgánica del plan.']],
    calc: 'Sitios = área ÷ (distancia entre surcos × distancia entre plantas). Estacas y jornales por sitio.',
    errores: ['Sembrar a favor de la pendiente: se pierde suelo con cada aguacero.', 'Hoyos pequeños en suelos compactados.'],
    rend: 'Trazado: 0,5 ha por jornal de dos personas; ahoyado: entre 100 y 150 hoyos por jornal.'
  },
  'Siembra de café en sitio definitivo': {
    f: 'La siembra en el sitio definitivo, al inicio de las lluvias, permite que el colino arraigue sin estrés hídrico. Un colino bien sembrado, con el cuello a ras del suelo y la raíz sin doblar, arranca rápido y llega a tiempo a la primera cosecha.',
    cuando: ['Al inicio de las lluvias, con el suelo húmedo.'],
    tecnica: [['Seleccionar', 'Llevar solo colinos sanos y vigorosos.'], ['Quitar la bolsa', 'Cortar la bolsa sin romper el pan de tierra y revisar la raíz.'], ['Sembrar', 'Poner el colino en el hoyo con el cuello a ras del suelo, rellenar y apretar suavemente.'], ['Proteger', 'Formar el plato y cubrir con mantillo; no fertilizar el mismo día.'], ['Registrar', 'Anotar plantas sembradas, variedad y fecha por lote.']],
    calc: 'Colinos = sitios trazados. Jornales = colinos ÷ colinos por jornal.',
    errores: ['Dejar el cuello enterrado o la raíz al aire.', 'Sembrar en verano.', 'Dejar la bolsa en el hoyo.'],
    rend: 'Entre 300 y 500 colinos por jornal.'
  },
  'Resiembra de faltantes': {
    f: 'Cada planta que falta es producción perdida por muchos años. La resiembra repone las plantas muertas o improductivas para mantener la densidad del lote, idealmente en el primer año después de la siembra para que las nuevas alcancen a las demás.',
    cuando: ['Al inicio de las lluvias, después de contar los faltantes.'],
    tecnica: [['Contar', 'Recorrer el lote y marcar los sitios vacíos o con plantas débiles.'], ['Preparar el sitio', 'Abrir o repasar el hoyo y revisar si hay causa visible de la pérdida (llaga, encharcamiento).'], ['Sembrar', 'Sembrar colinos de la misma variedad con la técnica de siembra.'], ['Registrar', 'Actualizar el número de plantas del lote.']],
    calc: 'Colinos = faltantes contados.',
    errores: ['Resembrar en el mismo sitio una planta muerta por llaga sin tratar el suelo.'],
    rend: 'Entre 200 y 400 sitios por jornal, según la dispersión.'
  },
  'Barreras vivas y coberturas en ladera': {
    f: 'En ladera el suelo es el capital que no se recupera: cada aguacero sobre suelo desnudo se lleva la capa más fértil. Las barreras vivas sembradas en curvas de nivel frenan la escorrentía y retienen el suelo, y las coberturas nobles en las calles protegen la superficie.',
    cuando: ['Al establecer o renovar el lote y al inicio de las lluvias.'],
    tecnica: [['Trazar', 'Trazar curvas de nivel cada 10 a 15 m con el nivel en A.'], ['Sembrar la barrera', 'Sembrar material vegetativo denso y de porte bajo a lo largo de la curva.'], ['Mantener', 'Podar la barrera para que no compita con el café.'], ['Coberturas', 'Favorecer las coberturas nobles en las calles con la guadaña alta.']],
    calc: 'Metros de barrera = longitud de las curvas; material vegetativo por metro.',
    errores: ['Barreras a favor de la pendiente.', 'Barreras altas que sombrean el café.'],
    rend: 'Entre 100 y 200 m de barrera sembrada por jornal.'
  },
  'Mantenimiento de zanjas, desagües y caminos': {
    f: 'El agua de lluvia mal conducida abre cárcavas, arrastra suelo y fertilizante y daña caminos. Mantener limpias las zanjas y los desagües hace que el agua salga del lote sin causar erosión y que los caminos sigan sirviendo para la cosecha.',
    cuando: ['Antes de cada temporada de lluvias y después de aguaceros fuertes.'],
    tecnica: [['Recorrer', 'Revisar zanjas, desagües y caminos e identificar obstrucciones y derrumbes.'], ['Limpiar', 'Sacar tierra y material de las zanjas y desagües sin profundizarlos de más.'], ['Proteger', 'Sembrar o reforzar vegetación en los bordes que se erosionan.']],
    calc: 'Metros lineales atendidos por jornal.',
    errores: ['Desviar el agua hacia el lote vecino o hacia el cafetal.'],
    rend: 'Entre 80 y 150 m de zanja por jornal.'
  },
  'Regulación de sombrío': {
    f: 'El sombrío regulado protege el suelo, modera la temperatura y conserva la biodiversidad, pero en exceso reduce la floración y la producción y favorece enfermedades. La regulación mantiene la sombra en el nivel del plan del lote.',
    cuando: ['Después de la cosecha y antes de la floración.'],
    tecnica: [['Evaluar', 'Estimar la sombra del lote y compararla con el plan.'], ['Podar', 'Quitar ramas bajas y cruzadas de los árboles de sombrío con herramienta y técnica seguras.'], ['Proteger el café', 'Dirigir la caída de las ramas para no dañar las plantas.']],
    calc: 'Árboles intervenidos por jornal.',
    errores: ['Podar en altura sin equipo de seguridad.', 'Eliminar todo el sombrío de golpe.'],
    rend: 'Entre 10 y 25 árboles por jornal, según su tamaño.'
  },
  'Recolección de cosecha principal': {
    f: 'La calidad del café empieza en la recolección: solo el fruto maduro da la taza que paga el mercado de especialidad. Los verdes y los secos bajan la calidad y el factor de rendimiento; los frutos que quedan en el árbol o caen al suelo alimentan la broca.',
    cuando: ['Cada pase, cuando hay suficiente fruto maduro, con intervalos de dos a cuatro semanas según la zona.'],
    tecnica: [['Organizar', 'Asignar surcos y explicar la calidad esperada antes de empezar.'], ['Recoger maduro', 'Recoger solo los frutos maduros, sin verdes, ramas ni hojas.'], ['Recoger del suelo', 'Recoger también los frutos maduros caídos.'], ['Pesar y llevar', 'Pesar por persona y llevar la cereza al beneficio el mismo día.']],
    calc: 'Se paga por kilo en Cosecha; aquí no lleva jornales.',
    errores: ['Mezclar verdes por ganar peso.', 'Dejar la cereza en costales de un día para otro.'],
    rend: 'Depende de la carga del lote y de la época; se mide en kilos por hora en Cosecha.'
  },
  'Lavado y mantenimiento del beneficiadero': {
    f: 'Un residuo de mucílago fermentado en la tolva, la despulpadora o los tanques contamina el siguiente bache y produce defectos como el sabor a fermento o vinagre. La limpieza diaria del beneficiadero protege la taza y el precio del café.',
    cuando: ['Al terminar cada jornada de beneficio y antes del primer bache de la cosecha.'],
    tecnica: [['Vaciar', 'Sacar todo resto de cereza, pulpa y mucílago.'], ['Lavar', 'Lavar con agua limpia y cepillo la tolva, la despulpadora, los canales y los tanques.'], ['Revisar', 'Revisar el ajuste de la despulpadora, la camisa y los pechos.'], ['Manejar las aguas', 'Llevar las aguas mieles al sistema de tratamiento de la finca.']],
    calc: 'Jornales por limpieza; agua y cepillos.',
    errores: ['Dejar mucílago en rincones de los tanques.', 'Verter aguas mieles a la quebrada.'],
    rend: 'Entre medio y un jornal por limpieza completa.'
  },
  'Mantenimiento de guadaña y bomba de espalda': {
    f: 'Una guadaña o una bomba en mal estado falla en el campo, gasta más combustible o producto y pone en riesgo a quien la usa. El mantenimiento preventivo alarga la vida útil de los equipos y asegura aplicaciones parejas.',
    cuando: ['Cada semana de uso y antes de cada temporada de labores.'],
    tecnica: [['Guadaña', 'Limpiar el filtro de aire, revisar la bujía, afilar o cambiar la cuchilla y revisar la protección.'], ['Bomba', 'Lavar el tanque, revisar empaques, filtro y boquillas, y calibrar la descarga.'], ['Registrar', 'Anotar repuestos y horas de uso.']],
    calc: 'Repuestos y jornales de mantenimiento.',
    errores: ['Trabajar con la protección del disco rota.', 'Boquillas gastadas que descargan de más.'],
    rend: 'Entre medio y un jornal por equipo.'
  }
};
function ficha167(p) { if (!p) return null; const F = FICHA167[p.nombre]; if (F) return F; const k = Object.keys(FICHA167).find(n => normalizar(n) === normalizar(p.nombre || '') || (p.tipo && normalizar(n).includes(normalizar(p.nombre || '').slice(0, 14)))); return k ? FICHA167[k] : null; }
