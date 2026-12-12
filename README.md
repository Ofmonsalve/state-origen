# State Origen

Sistema de gestión para fincas cafeteras: cosecha y pagos, cultivo, beneficio, de la finca a la taza, finanzas, personal, informes PDF y trazabilidad. Es una aplicación de un solo archivo (`index.html`) que funciona en celular, tableta y computador.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | La app armada, lista para abrir o publicar |
| `src/state-origen-v18.html` | Base de la app |
| `src/parts/vNN/` | Código de cada versión (JS, CSS y ajustes) |
| `src/mergeNN.py` | Ensambla cada versión sobre la anterior |
| `src/test_*.js` | Pruebas automáticas (jsdom) |
| `build.sh` | Arma `index.html` desde `src/` |
| `firebase-config.js` | Configuración del proyecto de Firebase (base de datos propia) |
| `firestore.rules` | Reglas de seguridad de la base de datos |

## Armar y probar

```bash
./build.sh                      # genera index.html
cd src && python3 build_preview.py && node test_v32.js   # pruebas con datos de ejemplo
```

## Datos

Este repositorio guarda **el programa**, no los datos de la finca.

- **Dentro de Claude**, la app usa la nube de Claude.
- **Fuera de Claude** (GitHub Pages), la app usa una base de datos propia en **Firebase**: Firestore para los datos e inicio de sesión con Google. Cada cuenta guarda en `usuarios/{uid}/...` con la misma estructura de documentos que en Claude, y funciona sin señal en el campo: los cambios se sincronizan al volver la conexión.
- Sin `firebase-config.js` configurado, o eligiendo "Usar sin conexión en este equipo", guarda en el navegador como antes. La primera vez que una cuenta se conecta con la nube vacía, sube los datos que ya había en ese navegador.

### Conectar Firebase (una sola vez)

1. En [console.firebase.google.com](https://console.firebase.google.com) crea un proyecto (plan Spark, gratis).
2. **Firestore Database** › Crear base de datos (modo producción, ubicación `southamerica-east1` o `us-east1`). En la pestaña **Reglas** pega el contenido de `firestore.rules` y publica.
3. **Authentication** › Comenzar › Proveedores › activa **Google**. En **Configuración › Dominios autorizados** agrega `ofmonsalve.github.io`.
4. **Configuración del proyecto** › Tus apps › agrega una **app web** y copia los valores de configuración en `firebase-config.js`.
5. Haz commit en `main`: GitHub Pages publica la app con la configuración.
