# v110: botón «Lote nuevo en el mapa» y la imagen satelital de fondo en el editor de formas
rep('<div class="mp-btns"><button class="btn ghost small" onclick="abrirImportarMapa()">Importar KML / GeoJSON / GPX</button>',
    '<div class="mp-btns"><button class="btn primary small" onclick="nuevoLoteMapa110()">+ Lote nuevo en el mapa</button><button class="btn ghost small" onclick="abrirImportarMapa()">Importar KML / GeoJSON / GPX</button>')
rep("const pal = paletaMaqueta(); const V = efV(); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);",
    "const pal = paletaMaqueta(); const V = efV(); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); satEditor110(ctx, V);")
