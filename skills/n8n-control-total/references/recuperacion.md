# Recuperar un lote sin duplicar resultados

## Ejemplo sintético · Dos pistas de audio

Un disparador recibe dos pistas de una sesión de música. El flujo clasifica cada pista con un modelo, crea una ficha en un catálogo y guarda en un índice el identificador devuelto. La ejecución termina con error. El operador quiere saber si debe repetirla.

**La pregunta decisiva es qué queda por hacer para cada pista.** El estado global de la ejecución no permite deducirlo.

| Evidencia | Pista Norte | Pista Sur |
| --- | --- | --- |
| Clave estable de origen | `demo/norte` | `demo/sur` |
| Respuesta del modelo | Válida | Válida |
| Creación de la ficha | Confirmada | Tiempo de espera agotado |
| Consulta posterior del catálogo | Una ficha | Una ficha |
| Consulta posterior del índice | Una entrada correcta | Ninguna entrada |
| Acción pendiente | Ninguna | Vincular la ficha existente al índice |

En este ejemplo, el catálogo completó la escritura de Sur antes de que llegara la respuesta. El flujo continuó con las confirmaciones que recibió y registró Norte. El control final detectó una confirmación pendiente. Repetir el lote podría volver a llamar al modelo y crear dos fichas adicionales.

### Si solo recibes el registro del tiempo de espera

Sin las dos consultas posteriores de la tabla, la conclusión cambia. Un diagnóstico con esa evidencia limitada podría decir lo siguiente.

> El fragmento compartido muestra que se agotó la espera al crear la ficha de Sur. Desconozco si el catálogo completó la escritura o si existe el vínculo en el índice. Antes de repetirla, hace falta consultar ambos destinos por la clave `demo/sur`. No se realizó ningún reintento.

## Reconstruye el recorrido

1. **Identifica el origen.** Usa una clave estable por pista y versión si corresponde. Conserva el identificador del evento y distingue los intentos asociados. El nombre visible de la pista por sí solo puede repetirse.
2. **Comprueba el modelo.** Busca evidencia de la llamada y de una respuesta validada para cada pista. Si solo se preparó la entrada, deja la llamada sin confirmar. Un JSON truncado, un rechazo o una respuesta sin campos obligatorios requieren su propia decisión.
3. **Sigue la relación entre entradas y salidas.** Si un nodo Code invierte el orden, la salida de Sur conserva el vínculo con su entrada original. Para las entradas Norte y Sur en ese orden, las salidas reordenadas apuntan a `pairedItem: 1` y `pairedItem: 0`, respectivamente. Usa la clave estable para consultar sistemas externos.
4. **Comprueba el catálogo.** Busca cada clave en el ámbito correcto, revisa la paginación y contempla la demora de indexación del servicio. Comprueba que la ficha coincida con la versión de la pista. Si aparecen varias coincidencias, conserva la evidencia y evita escoger una arbitrariamente.
5. **Verifica el índice.** Compara cada clave y el identificador real de su ficha. Distingue una entrada ausente de otra que apunta a una ficha equivocada. Comprueba también si una actualización del índice dispara automatizaciones.

## Interpreta una respuesta ambigua

| Señal | Qué comprobar antes de actuar |
| --- | --- |
| HTTP 200 con lista vacía | Comprueba filtro, ámbito, permisos, páginas y visibilidad del registro. |
| HTTP 404 | Verifica recurso, versión y significado de la respuesta según el contrato del servicio. |
| HTTP 429 | Respeta la espera indicada y revisa los reintentos automáticos ya consumidos. |
| HTTP 503, desconexión o tiempo agotado | Distingue fallo de lectura y resultado de escritura desconocido. Consulta el destino antes de repetir una operación. |
| Dos registros para la misma clave | Verifica si representan versiones legítimas. Si hay duplicados, informa la discrepancia y separa cualquier limpieza de la recuperación. |

## Recupera únicamente el vínculo

Si el encargo se limita al diagnóstico, entrega la conclusión de la tabla. Si incluye la reparación, aplica estos controles.

1. Confirma que no siga en curso otro intento. Relee el índice para Sur. Si ya existe el vínculo correcto, la reparación ha dejado de ser necesaria.
2. Aísla la operación del índice. Usa el ID devuelto por la consulta del catálogo. Si el destino permite una inserción condicionada a la ausencia de la clave, úsala para evitar carreras entre dos procesos.
3. Si el índice lanza avisos o subflujos, comprueba que esos efectos están cubiertos por el encargo antes de escribir. No repitas la clasificación ni la creación de fichas.
4. Vuelve a leer ambos destinos. Deben existir dos fichas y dos entradas, exactamente una por clave, con los identificadores cruzados correctos. Comprueba que Norte siga intacta. Si la respuesta vuelve a ser ambigua, regresa a la verificación antes de intentar otra escritura.

## Ejemplo de cierre tras una reparación verificada

> El catálogo ya contenía ambas pistas. Faltaba el vínculo de Sur en el índice. Se agregó esa entrada y se verificó una ficha y un vínculo por pista. Norte quedó intacta. No se repitieron las llamadas al modelo ni se crearon fichas adicionales.
