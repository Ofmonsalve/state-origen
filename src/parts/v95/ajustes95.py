# v95 · Arquitectura de áreas: Beneficio y calidad, Administración, EUDR, Ajustes
rep("  operacion:  { t:'Operación',      s:'Beneficio, inventario de pergamino, labores y activos' },",
    "  operacion:  { t:'Registro de labores', s:'Labores agronómicas hechas fuera de una orden, con su insumo, costo y responsable' },\n"
    "  poscosecha: { t:'Beneficio y calidad', s:'De la cereza al café verde: beneficio y secado, lotes comerciales, catación y trilla en un solo lugar' },\n"
    "  sostenibilidad: { t:'EUDR y sostenibilidad', s:'Geolocalización de cada lote, libre de deforestación, legalidad y paquete de debida diligencia para el comprador' },\n"
    "  ajustes:    { t:'Ajustes', s:'Apariencia, parámetros de la finca, del equipo, del cultivo y del dinero, y seguridad de los datos' },")
rep('<button class="nav-item" data-nav="inventario"',
    '<button class="nav-item" data-nav="poscosecha" onclick="ir(\'poscosecha\')"><svg><use href="#i-oper"/></svg>Beneficio y calidad</button>'
    '<button class="nav-item" data-nav="sostenibilidad" onclick="ir(\'sostenibilidad\')"><svg><use href="#i-mapa"/></svg>EUDR y sostenibilidad</button>'
    '<button class="nav-item" data-nav="ajustes" onclick="ir(\'ajustes\')"><svg><use href="#i-tema"/></svg>Ajustes</button>'
    '<button class="nav-item" data-nav="inventario"')
rep('<section class="view" id="view-inventario"><div id="bg80-root"></div></section>',
    '<section class="view" id="view-inventario"><div id="bg80-root"></div></section>'
    '<section class="view" id="view-poscosecha"><div id="pc95-root"></div></section>'
    '<section class="view" id="view-sostenibilidad"><div id="eu95-root"></div></section>'
    '<section class="view" id="view-ajustes"><div id="aj95-root"></div></section>')
rep("taza:renderTaza, inventario:() => renderInventario80(),",
    "taza:renderTaza, inventario:() => renderInventario80(), poscosecha:() => renderPoscosecha95(), sostenibilidad:() => renderEUDR95(), ajustes:() => renderAjustes95(),")
