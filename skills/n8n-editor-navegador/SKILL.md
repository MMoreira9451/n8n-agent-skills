---
name: n8n-editor-navegador
description: Edita nodos, JavaScript, parámetros y conexiones desde el editor web de n8n. Úsala para preparar un cambio mínimo, probar ramas y lotes de forma aislada, verificar el borrador guardado o publicar una versión autorizada.
---

# Editar workflows de n8n en el navegador

**Antes de tocar el editor, identifica el resultado esperado.** Una revisión se limita a lectura. Para una edición, distingue el cambio de borrador, la ejecución de pruebas y la publicación. Cada operación tiene efectos distintos.

## 1. Identificar la versión de trabajo

- Reutiliza la sesión autorizada. Confirma la instancia, el proyecto y el identificador del flujo. Trabaja en **Editor**. Usa **Executions** para consultar el pasado y el [historial de versiones](https://docs.n8n.io/workflows/history/) para comparar cambios.
- Distingue cambios locales sin guardar, borrador guardado y versión publicada. Si hay cambios ajenos inseparables o el editor está en modo de lectura, deja intacto el original. Prepara la propuesta en un entorno de pruebas permitido. Una recarga puede perder cambios locales.
- Revisa el disparador activo, las ramas alcanzables, los nodos deshabilitados y los datos fijados. Conserva su estado salvo que la tarea requiera cambiarlo.
- Usa las capacidades permitidas del navegador. Trabaja con controles visibles y etiquetas. Evita llamadas internas, manipulación del estado privado del editor y accesos a secretos. Si falta autorización para una conexión, deja la autenticación en manos de su responsable.

> [!WARNING]
> **Los ajustes pueden afectar a producción.** Según la [guía de publicación de n8n](https://docs.n8n.io/workflows/publish/), al modificar únicamente los ajustes de un flujo publicado, n8n puede volver a publicarlo automáticamente. Si se pidió solo un borrador, prepara esos ajustes fuera del flujo publicado.

## 2. Delimitar el cambio

Antes de editar, identifica qué entrada produce el fallo y qué salidas deben permanecer iguales. Revisa ambos extremos de cada conexión, los índices de salida, las ramas de error, los retornos de los bucles y las expresiones que usan nombres de nodos.

| Si cambias… | Comprueba también |
| --- | --- |
| Un nodo existente | Tipo, versión, modo, referencias de conexión, campos binarios, reintentos y tratamiento de errores. Hay opciones fuera de `parameters`, como `executeOnce` y `onError`. |
| JavaScript de un nodo Code | [Run Once for All Items](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/) procesa el lote completo en una llamada. [Execute Once](https://docs.n8n.io/workflows/components/nodes/) limita la entrada al primer ítem. Activarlo puede descartar el resto del lote. |
| Un filtro o un desdoblamiento | Conserva el [vínculo de cada resultado con su entrada](https://docs.n8n.io/data/data-mapping/data-item-linking/item-linking-code-node/) mediante `pairedItem` cuando corresponda. Si una entrada produce dos salidas, ambas deben apuntar al índice original. |
| Una rama de decisión | Revisa qué ocurre con cero resultados, con un fallo tolerado y con una mezcla de ítems válidos e inválidos. Verifica el destino de cada archivo. |

Para comprobar el emparejamiento y las ramas, sigue el [ejercicio de dos entradas y tres salidas](references/prueba-por-item.md).

### Preparar un reemplazo de JavaScript

Si dispones de una copia local autorizada, esta función prepara un reemplazo literal antes de modificar el nodo. Exige una única coincidencia, conserva los signos `$` del reemplazo y admite `await`. Compila el texto candidato sin invocarlo.

```javascript
function prepararReemplazo(codigo, desde, hasta) {
  if (![codigo, desde, hasta].every(v => typeof v === 'string') || !desde) {
    throw new Error('Entrada inválida')
  }
  const inicio = codigo.indexOf(desde)
  if (inicio < 0 || codigo.indexOf(desde, inicio + 1) !== -1) {
    throw new Error('Se requiere una coincidencia única')
  }
  const candidato = codigo.replace(desde, () => hasta)
  if (candidato === codigo) throw new Error('Sin cambios')
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
  try {
    new AsyncFunction(candidato)
  } catch {
    throw new Error('No se pudo compilar el candidato')
  }
  return candidato
}
```

La compilación comprueba sintaxis. Valida por separado los datos, las dependencias de n8n y el resultado esperado. Para Python o expresiones de n8n, usa el validador correspondiente. Si solo tienes la interfaz visible, edita el fragmento en el flujo de prueba sin extraer el código completo ni ejecutar scripts en una página con sesión iniciada.

## 3. Probar sin efectos externos

1. Empieza con una ejecución archivada o con datos sintéticos. Si la prueba requiere ejecutar n8n, utiliza un flujo de prueba aislado con disparo manual y solo los nodos necesarios. El autoguardado puede conservar modificaciones temporales en el flujo principal.
2. Comprueba todas las rutas, incluidos subflujos y salidas de error. Simula escrituras, cargas, cambios de permisos y notificaciones. Revisa solicitudes HTTP y llamadas desde Code. Un nodo deshabilitado puede dejar pasar datos hacia otro con efectos. Las llamadas a modelos y servicios pueden consumir cuota.
3. Confirma el disparador seleccionado. [Execute step](https://docs.n8n.io/workflows/executions/manual-partial-and-production-executions/) puede ejecutar los nodos anteriores que aportan datos. Los [datos fijados](https://docs.n8n.io/data/data-pinning/) se ignoran en producción y no admiten salidas binarias. Para archivos, usa una entrada sintética en el entorno aislado.
4. Prueba un caso válido, uno problemático y, si cambiaste el manejo de lotes, ambos juntos. Comprueba el vínculo de origen, los conteos por rama y las salidas de error. Un estado `success` por sí solo no confirma que un servicio haya aceptado una operación.
5. Si se pierde la conexión, consulta el identificador de la ejecución en **Executions** antes de repetir. Ante una escritura incierta, comprueba primero el destino para evitar duplicados.

## 4. Guardar y verificar

- Relee la versión y el fragmento originales justo antes de aplicar el cambio. Si variaron, concilia las diferencias antes de continuar. Aplica solo el ajuste probado.
- Espera el autoguardado. Si la instancia muestra **Save**, revisa qué incluirá antes de pulsarlo. Cuando no queden cambios locales pendientes ni pruebas en curso, vuelve a abrir el flujo y compara nodos, conexiones, opciones y datos fijados con la versión de partida.
- Si el encargo termina en borrador, verifica que se conserve la publicación previa. Para publicar, comprueba el conjunto completo de cambios autorizado y la versión de retorno. Espera a que finalice **Publishing** y verifica la versión publicada y sus disparadores. Restaurar una versión requiere una decisión independiente.
- Resume el cambio, el estado del borrador y la publicación, las pruebas realizadas y sus límites. Distingue resultados simulados de efectos reales. Para errores, comunica nodo, estado, categoría y código HTTP si existe. Omite cuerpos, trazas completas, datos personales, binarios, cookies y valores de autenticación.
