# State Origen · Equipo de agentes sobre Firebase (fase 1)

Preparado el 12 de diciembre de 2026 sobre la v106 y subido a la rama `v107-agentes` el 15 de diciembre. Nada de esto está en `main`, en la app publicada ni en tu proyecto de Firebase.

## Lo primero: un fallo de la v104 a la v106

Con Firebase activo, la app **no puede guardar los datos de la finca** apenas hay una finca o un lote dibujado en el mapa. Firestore no acepta listas dentro de listas, y la forma de cada lote se guarda como `[[x, y], [x, y], ...]`. La app muestra «No se pudo guardar» y esos datos quedan solo en el navegador. Lo comprobé con el SDK de Firebase contra el emulador; dentro de claude.ai no pasa, porque allí la app no usa Firebase.

La v107 lo corrige: antes de guardar envuelve cada lista interna como `{ "__lista": [...] }` y al leer la desenvuelve. Lo que ya estaba guardado sin listas internas se lee igual.

## Qué hay en esta rama

| Ruta | Qué es |
|---|---|
| `firestore.rules` | Reglas nuevas. Cada cuenta lee y escribe solo lo suyo, como en la v104, pero nadie puede escribir `propuestas` ni `ejecuciones` desde la app. La persona solo puede cambiar una propuesta pendiente a aprobada o rechazada, con la hora del servidor y una nota opcional. Una decisión tomada no se cambia. |
| `src/merge107.py`, `src/parts/v107/` | La v107: adaptador de Firebase con listas envueltas y la tarjeta «Propuestas del equipo» en Hoy. `build.sh` ya arma la v107 e `index.html` es la v107. |
| `agentes/` | El equipo. `lector.mjs` abre tu propia app en el servidor, en solo lectura, sobre los datos de cada cuenta, así los agentes calculan igual que la pantalla. `propuestas.mjs` escribe propuestas con fuentes y la bitácora. `equipo/` tiene los dos primeros agentes. |
| `.github/workflows/agentes.yml` | Una ronda diaria a las 6:00 de Bogotá en GitHub Actions, y a mano cuando quieras. Solo corre cuando está en `main`. |
| `pruebas-agentes/` | Pruebas contra los emuladores de Firestore y Auth. No tocan ningún proyecto real. |

### Los dos primeros agentes

- **Personal y pagos** (nivel rojo): quién tiene pesadas sin liquidar hace más de 7 días, con kilos y valor calculados por la app y las pesadas exactas como respaldo. «Abrir» lleva a la liquidación de esa persona; el pago lo confirmas tú.
- **Auditor de datos** (nivel ámbar): pesadas con kilos en cero o negativos, atípicas (más de 3 veces el percentil 95), con fecha futura o sin fecha, de trabajadores o lotes que no existen, e ids duplicados. Avisa también de lotes sin hectáreas.

Reglas de la casa: toda propuesta trae sus fuentes; ningún agente cambia datos de la app; una propuesta decidida no se reabre; si el hallazgo desaparece (ya se pagó, se corrigió la pesada), la pendiente pasa sola a «resuelta».

## Mercado del café (v108)

`agentes/mercado.mjs` trae cada 15 minutos, con fuentes gratis, el precio interno de referencia de la FNC (boletín del Comité de Caldas), la bolsa de Nueva York y el dólar (Yahoo Finance, con unos 15 minutos de retraso) y la TRM oficial (datos.gov.co). Lo guarda en `usuarios/{uid}/mercado/fnc` de cada cuenta, y la app muestra la hora de cada dato en el panel «Mercado del café» de Hoy y en la cinta. Si una fuente falla se conserva lo último que se tenía de ella. Corre en `.github/workflows/mercado.yml`; en GitHub las corridas programadas pueden llegar unos minutos tarde. Escribe en Firestore unas 96 veces al día por cuenta, muy por debajo del límite gratis de Spark (20 000 escrituras diarias).

## Lo que comprobé

- 25 pruebas de agentes y reglas: 7 propuestas de liquidación con el mismo valor que muestra Liquidación, auditor que encuentra pesadas malas, ninguna propuesta duplicada al repetir, ningún dato de la app cambiado, reglas que impiden fabricar propuestas, cambiar lo que dijo el agente o reabrir una decisión, y otra cuenta sin acceso.
- 19 pruebas de la app en un navegador simulado con el SDK de Firebase: la v106 falla al guardar la finca; la v107 guarda los 48 documentos de demostración y al abrir de nuevo lee lo mismo; la tarjeta en Hoy muestra las propuestas, «Abrir» lleva a la liquidación sin pagar nada, aprobar y descartar guardan la decisión y la quitan de la lista en vivo.
- La línea de comandos revisa todas las cuentas de la base.

## Pasos tuyos, si decides seguir

1. **Revisar la rama y unirla a `main` cuando quieras publicar la v107.** Al unirla, GitHub Pages publica la app y la ronda diaria queda programada. Mientras no exista el secreto del paso 3, la ronda termina sin error y sin hacer nada, y mientras `firebase-config.js` esté vacío la app guarda en el navegador como antes.
2. **Proyecto de Firebase**: llenar `firebase-config.js` con la configuración web de tu proyecto, activar el inicio de sesión con Google y publicar las reglas nuevas en la consola de Firestore.
3. **Cuenta de servicio para los agentes**: en la consola de Google Cloud de ese proyecto, crear una cuenta de servicio con el rol «Usuario de Cloud Datastore», descargar su clave JSON y guardarla en GitHub como secreto `FIREBASE_CUENTA_SERVICIO`. Esa clave lee y escribe toda la base: no la pegues en ningún chat ni archivo.
4. **Usar la app desde GitHub Pages**: los agentes solo ven lo que se guarda en Firebase. Lo que registras dentro de claude.ai se guarda en el almacenamiento de claude.ai y no les llega.

## Riesgos y límites

- Sin roles por ahora: cada cuenta de Google ve solo sus propios datos. Si entra otra persona a la misma finca, hay que diseñar el acceso compartido.
- El plan gratuito de Firebase (Spark) alcanza para esto: una ronda diaria lee los documentos de cada cuenta una vez.
- Los agentes no usan IA todavía; los siguientes (cosecha y pases, costos por lote, clima y labores) pueden sumar análisis con Claude más adelante, con límite de gasto.

## Correr las pruebas

Desde `pruebas-agentes/` en tu repositorio, con Node 22 y Java 21 o más: `npm install`, después `npm run agentes` y `npm run app`. Antes hay que armar la v106 y la v107 en `src/` (`python3 merge107.py` deja las dos).
