---
name: n8n-control-total
description: Audita ejecuciones de n8n, investiga eventos omitidos y fallos parciales, y planifica cómo recuperar ítems sin duplicar efectos. Úsala para decidir qué se puede verificar por MCP o en el editor, qué ocurrió en cada destino y si corresponde reintentar.
---

# Diagnóstico y recuperación en n8n

**Empieza en modo de lectura.** Si te piden investigar, entrega un diagnóstico y una propuesta. Ejecutar, cambiar el flujo, recuperar datos y publicar son operaciones distintas. Realiza solo las incluidas en el encargo.

## 1. Identifica la ejecución

- Confirma la instancia, el entorno, el proyecto y el ID del workflow. Distingue el flujo principal de sus copias, subflujos y manejadores de errores.
- Delimita el intervalo, la zona horaria y el identificador estable del evento. En disparadores por sondeo, compara el filtro y el cursor con una consulta de lectura que cubra ambos lados del límite.
- Revisa la versión usada en la ejecución. El borrador guardado y la publicación actual pueden diferir de ella. Si falta el historial, declara qué evidencia sigue disponible.
- Conserva el estado de publicación, los disparadores, los nodos deshabilitados y los datos fijados. Una revisión no requiere activar, detener o archivar el flujo.

## 2. Elige la vía de acceso

Comprueba qué herramientas ofrece la sesión y qué permite la instancia. La [referencia del servidor MCP de n8n](https://docs.n8n.io/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference) describe capacidades que pueden variar según la versión y los permisos.

| Objetivo | Acción |
| --- | --- |
| Localizar el flujo | Si existen, usa `search_workflows` y `get_workflow_details`. Prefiere `detailLevel: "execution"` cuando baste con metadatos y disparadores. |
| Consultar el historial | Filtra en **Executions** por flujo, modo e intervalo. Revisa todas las páginas pertinentes. Para un ID concreto, usa `get_workflow_execution` con `includeData: false` si está disponible. |
| Seguir un ítem | Consulta únicamente los nodos necesarios en la ejecución autorizada. Si falta evidencia, comprueba si los resultados se conservaron o se ocultaron. |
| Preparar una prueba | Prioriza salidas archivadas y datos sintéticos. `test_workflow` puede ejecutar código y operaciones de entrada y salida. Revisa sus efectos antes de usarlo. |
| Ejecutar | `execute_workflow` inicia una ejecución real. Si admite `executionMode`, distingue `manual` para la versión actual y `production` para la publicada. Sigue el ID hasta el resultado final. |
| Modificar | Comprueba si existe `update_workflow` o si corresponde usar el editor autorizado. El permiso para ejecutar un flujo no implica permiso para editarlo. |

## 3. Encuentra el primer desvío

1. **Origen.** Compara los eventos esperados con los recibidos. Distingue disparos de producción, ejecuciones manuales y reintentos. Un evento puede producir varios ítems y una ejecución puede reunir varios eventos.
2. **Recorrido.** Cuenta las entradas y salidas por nodo, rama e iteración. Revisa filtros, uniones, la salida `done` de **Loop Over Items** y las ejecuciones de subflujos. Localiza la primera diferencia entre lo esperado y lo observado.
3. **Identidad.** Sigue la clave de cada ítem y su [vínculo de origen](https://docs.n8n.io/data/data-mapping/data-item-linking/item-linking-code-node/). Revisa `pairedItem` si un nodo Code filtra, divide o reordena datos. La posición puede cambiar entre nodos.
4. **Resultado.** Un nodo deshabilitado puede dejar pasar datos con estado `success`. Con `continueRegularOutput`, un fallo puede viajar por la salida habitual. Revisa las condiciones de éxito del destino. En un nodo de IA distingue la preparación de la entrada, la llamada al modelo, la respuesta y la validación.
5. **Efectos.** Verifica cada escritura por separado en el sistema de destino. Incluye archivos, permisos, registros, avisos automáticos y llamadas desde Code. Un fallo al final del flujo puede dejar operaciones previas confirmadas.

## 4. Decide si reintentar

Consulta la [guía de recuperación por ítem](references/recuperacion.md) si hubo un fallo parcial, una respuesta ambigua, una salida vacía o un posible duplicado. Clasifica cada efecto como **confirmado**, **ausente** o **incierto**.

- **Confirmado.** Conserva el resultado y su vínculo con el origen.
- **Ausente.** Si la acción está autorizada, recupera únicamente lo pendiente. Comprueba de nuevo el destino justo antes de escribir y después de hacerlo.
- **Incierto.** Busca evidencia adicional en el historial y el destino. Suspende esa escritura mientras no puedas descartar que ya se completó.

En una prueba autorizada, aísla el tramo y simula los destinos. [Execute step](https://docs.n8n.io/workflows/executions/manual-partial-and-production-executions/) puede invocar nodos anteriores. Los [datos fijados](https://docs.n8n.io/data/data-pinning/) se ignoran en producción. Si el encargo incluye ajustes del workflow, ten en cuenta que cambiar únicamente **Settings** puede provocar una [publicación automática](https://docs.n8n.io/workflows/publish/).

## 5. Informa con evidencia

Indica el alcance, la primera divergencia, los efectos comprobados y lo que sigue pendiente. Separa simulación, evidencia histórica y ejecución observada. Si hubo una recuperación, informa cuántos ítems se corrigieron y cómo comprobaste la ausencia de duplicados.

Clasifica los errores en origen y comparte solo el nodo, el estado, la categoría y el código HTTP si existe. Usa alias y conteos para los ítems. Evita exponer secretos, datos personales, cabeceras, enlaces firmados, binarios o respuestas completas. Recortar un error puede conservar información sensible.
