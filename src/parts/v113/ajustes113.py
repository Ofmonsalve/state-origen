# v113: el botón «Colombia» en la vista Mapa (el mapa de Neblina con las fincas) y «Relieve 3D» con el motor de Neblina
rep('<button data-m="finca" onclick="mapaModo(\'finca\')">Finca</button>',
    '<button data-m="pais" onclick="mapaModo(\'pais\')">Colombia</button><button data-m="finca" onclick="mapaModo(\'finca\')">Finca</button>')
rep('<button data-m="3d" onclick="mapaModo(\'3d\')">Relieve 3D</button>', '<button data-m="3d" onclick="mapaModo(\'3d\')"><span class="nb113-largo">Relieve </span>3D</button>')
