#!/bin/bash
# Arma la app completa (un solo archivo) a partir de las partes en src/ y la deja en index.html
set -e
cd "$(dirname "$0")/src"
[ -d node_modules ] || npm ci
python3 merge155.py
# mapa 3D en cuatro escalas (v156) con Santander, el entorno y la finca al nivel de Neblina (v157)
python3 merge157map.py
python3 inyectar_clima.py state-origen-v157map.html
# la app completa: v155 + mapa 3D + clima automático
python3 version158.py state-origen-v157map.html
# v159: planilla de labores y de cosecha con horas y pausas, fechas y horas seguras, dos variedades por lote, valor del kilo
python3 merge159.py state-origen-v157map.html
# v160: Procesamiento y trazabilidad rehechos
python3 merge160.py state-origen-v157map.html
# v161 · Folio de origen: sistema editorial nuevo de todos los informes y documentos PDF
python3 merge161r.py state-origen-v157map.html
# v162 · lo nuevo a la vista: versión y aviso de actualización, entradas al Mapa 3D, forma, zoqueo y códigos, ficha sin diseño
python3 merge162e.py state-origen-v157map.html
# v162.5 · todos los informes a la vista en Reportes; tarjeta y etiquetas desde el lote
python3 version1625r.py state-origen-v157map.html
# v165 · ventas con el recibo leído y documento de venta (antes del modo día para que tome sus estilos)
python3 merge165.py state-origen-v157map.html
# v163 · modo día al nivel de Mirador en toda la app (el Día / Noche de arriba, el Sol de Ajustes y el tema claro)
python3 tema163.py state-origen-v157map.html
# v164 · plantillas de labor en Labores: tareas, mano de obra, insumos, herramientas, protección, SST y costo por lote
python3 labores164.py state-origen-v157map.html
# v164.1 · Pagar: un solo lugar para pagar la recolección y las labores, en pocos toques, con comprobante por WhatsApp
python3 merge_pago164.py state-origen-v157map.html
# v165 · sube la versión y la novedad de ventas
python3 version165.py state-origen-v157map.html
# v165.1 · la comida del acuerdo de cada persona también en los jornales de labores
python3 comida1651.py state-origen-v157map.html
# v166 · registro de labores directo: el procedimiento llena todo, varios lotes con su gente y jornal según las horas
python3 labores166.py state-origen-v157map.html
# v167 · registro de labores rehecho: marcas, bulto, fichas, más labores, aprobación e informe
python3 labores167.py state-origen-v157map.html
# v168 · insumos por etapa del cultivo e informe de labor rehecho
python3 v168.py state-origen-v157map.html
# v169 · Origen: rediseño completo (paleta Tostado · Cafetal · Cereza, Funnel Display, portada de Hoy en capas, PDF)
python3 origen169.py state-origen-v157map.html
cp state-origen-v157map.html ../index.html
echo "Listo: index.html"
