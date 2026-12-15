# v107: el adaptador de Firebase guarda y lee con las listas internas envueltas, y Hoy tiene lugar para las propuestas
rep("    doc: p => fs.doc(base + p),\n    collection: p => fs.collection(base + p),",
    "    doc: p => fb107Doc(fs.doc(base + p)),\n    collection: p => fb107Col(fs.collection(base + p)),")
rep('<div id="hoy-setup"></div>', '<div id="hoy-setup"></div>\n        <div id="hoy-equipo"></div>')
