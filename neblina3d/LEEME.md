# neblina3d · el mapa 3D de State Origen con el estilo de Neblina

- `motor.js`: motor 3D tomado de Neblina. `createNational` dibuja el relieve de Colombia (relieve sintético de Neblina: `height.png`, `albedo.jpg`, `terrain.json`) con niebla, nubes, sol según la hora y las fincas como pines. `createFinca` dibuja una finca con la textura, los lotes, el sombrío y las construcciones que arma la app (`src/parts/v113/mapa113.js`).
- `lib/`: Three.js r16x (licencia MIT), `OrbitControls` y `Sky` de los ejemplos de Three.js (MIT).
- Relieve real de la finca: Terrain Tiles en AWS Open Data (`s3.amazonaws.com/elevation-tiles-prod/terrarium`), gratis y sin clave; en Colombia vienen del modelo SRTM de la NASA. Si no cargan, la app estima el relieve como antes.
- Dentro de claude.ai o sin WebGL, la app vuelve sola a la maqueta 3D anterior.
