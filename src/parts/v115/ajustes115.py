# v115 · Arreglos del celular sobre el código que ya existía (cambios mínimos y puntuales).
# 1. WhatsApp repetido: la tarjeta «Reportes por WhatsApp» se creaba de nuevo en cada visita a Hoy, porque Hoy la
#    cambia de sitio (al pie de la página) y la búsqueda solo miraba el primer nivel. Ahora se busca en toda la
#    página, se reutiliza la que ya existe y se borra cualquier copia sobrante.
rep("let h = sec.querySelector(':scope > .wa32-h');",
    "const hs115 = sec.querySelectorAll('.wa32-h'); let h = hs115[0] || null; for (let i = 1; i < hs115.length; i++) hs115[i].remove();")
# 2. Piso de lectura de 13 px: un elemento que se pintaba vacío y luego recibía su texto quedaba marcado como revisado
#    y conservaba letra de 10 a 11 px (por ejemplo «Vie» en la agenda o las fichas de precios a 412 px).
rep("if (visto.has(e)) continue; visto.add(e);\n      if (e.closest('svg, .tabbar, kbd, canvas, .no112') || !conTexto(e)) continue;",
    "if (visto.has(e)) continue;\n      if (e.closest('svg, .tabbar, kbd, canvas, .no112') || !conTexto(e)) continue; visto.add(e);")
