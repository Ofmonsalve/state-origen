# v105: botón de imagen satelital en el mapa, panel del perfil del terreno y accesos en el panel de la finca
rep('<button class="icon-btn" onclick="mapaAjustar()" aria-label="Ajustar a la pantalla" style="font-size:12px;">⤢</button>',
    '<button class="icon-btn" onclick="mapaAjustar()" aria-label="Ajustar a la pantalla" style="font-size:12px;">⤢</button>\n            <button class="icon-btn mp105-satb" id="mp105-sat" onclick="mp105Sat()" aria-label="Mostrar u ocultar la imagen satelital" aria-pressed="true" hidden>SAT</button>')
rep('<div class="mapa-legend" id="mp-leyenda"></div>',
    '<div class="mapa-legend" id="mp-leyenda"></div>\n        <div class="card mp105-perfil" id="mp105-perfil" hidden></div>')
rep("<button class=\"btn ghost small\" onclick=\"abrirEditorForma('finca')\">Límite y puntos de la finca</button></div>",
    "<button class=\"btn ghost small\" onclick=\"abrirEditorForma('finca')\">Límite y puntos de la finca</button><button class=\"btn ghost small\" onclick=\"abrirSatelital105()\">${f.sat ? 'Cambiar imagen satelital' : 'Imagen satelital de fondo'}</button><button class=\"btn ghost small\" onclick=\"iniciarPerfil105()\">Perfil del terreno</button></div>")
# Las capas por hectárea son de la vista de finca: no se ofrecen en la vista de un lote
s = s.replace("CAPAS.filter(([k]) => mapaSt.modo === 'lote' || k !== 'marcas')", "CAPAS.filter(([k]) => (mapaSt.modo === 'lote' || k !== 'marcas') && !(mapaSt.modo === 'lote' && (k === 'kgha' || k === 'costoha')))")
# Accesos visibles en la barra del mapa (además del panel de la finca)
rep('<button class="btn ghost small" onclick="abrirPlanMuestreoMapa()">Plan de muestreo</button>',
    '<button class="btn ghost small" onclick="abrirSatelital105()">Imagen satelital</button>\n        <button class="btn ghost small" onclick="iniciarPerfil105()">Perfil del terreno</button>\n        <button class="btn ghost small" onclick="abrirPlanMuestreoMapa()">Plan de muestreo</button>')
