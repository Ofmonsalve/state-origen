# neblina3d · el mapa 3D de State Origen con el estilo de Neblina

- `motor.js`: motor 3D tomado de Neblina. `createNational` dibuja el relieve de Colombia (relieve sintético de Neblina: `height.png`, `albedo.jpg`, `terrain.json`) con niebla, nubes, sol según la hora y las fincas como pines. `createFinca` dibuja una finca con la textura, los lotes, el sombrío y las construcciones que arma la app (`src/parts/v113/mapa113.js`).
- `lib/`: Three.js r16x (licencia MIT), `OrbitControls` y `Sky` de los ejemplos de Three.js (MIT).
- Relieve real de la finca: Terrain Tiles en AWS Open Data (`s3.amazonaws.com/elevation-tiles-prod/terrarium`), gratis y sin clave; en Colombia vienen del modelo SRTM de la NASA. Si no cargan, la app estima el relieve como antes.
- Dentro de claude.ai o sin WebGL, la app vuelve sola a la maqueta 3D anterior.

## v157 · Santander y el entorno al nivel de Neblina
- `motor156.js` (`createRelieve` con `R.proc`): el paisaje lo dibuja la tarjeta de video. Paleta de Neblina (verde vivo, crestas claras, cañadas hondas, páramo oliva, nieve), y de cerca parcelas con cercas vivas, cafetal en surcos con sombrío, potrero con caminos de ganado, caña, rastrojo, tierra arada, bosque, roca, ríos y pueblos.
- El reparto del suelo usa un hash exacto (permutación módulo 289) en GLSL y en JavaScript (`uso157`), así los árboles 3D (`arboles157`) caen justo sobre el bosque, las cercas vivas y el sombrío que se ven pintados.
- `mascara157`: ríos y ribera por acumulación de flujo del relieve real y manchas de los pueblos. `base157`: el albedo de Colombia de Neblina recortado a la caja.
- `neblina-geo.json`: departamentos de Colombia del mapa de Neblina (límite de Santander simplificado).
