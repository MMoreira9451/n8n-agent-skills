# Prueba de dos entradas y tres salidas

**Objetivo.** Detectar si un nodo Code pierde ítems al filtrar o desdoblar una entrada. Dos lotes sintéticos deben generar dos líneas válidas y una revisión. Puedes comprobar la transformación localmente o probar las ramas en un flujo aislado.

## Preparar el flujo de prueba

En n8n conecta **Manual Trigger → Code (Entrada) → Code (Separar) → IF**. En ambos nodos Code selecciona **Run Once for All Items** y deja desactivado **Execute Once**. Usa JavaScript para **Entrada** y elige una de las dos variantes de **Separar**. Mantén libres las salidas de IF para inspeccionarlas sin enviarlas a otro servicio.

### Entrada

```javascript
return [
  { json: { lote: 'A', lineas: [] } },
  { json: { lote: 'B', lineas: ['azul', 'verde'] } },
]
```

### Separar en JavaScript

```javascript
return $input.all().flatMap(({ json }, indice) => {
  const { lote, lineas } = json
  if (!Array.isArray(lineas) || lineas.length === 0) {
    return [{
      json: { lote, estado: 'revisar' },
      pairedItem: { item: indice },
    }]
  }
  return lineas.map(linea => ({
    json: { lote, linea, estado: 'valida' },
    pairedItem: { item: indice },
  }))
})
```

### Separar en Python nativo

Esta variante usa el [ejecutor nativo de Python](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/#python-native), disponible desde n8n 1.111.0 y estable a partir de n8n 2. Confirma que la instancia lo tenga habilitado y en funcionamiento. El nodo recibe la misma lista de **Entrada** en `_items` y accede a cada diccionario mediante claves.

```python
salida = []
for indice, item in enumerate(_items):
    datos = item["json"]
    lote = datos["lote"]
    lineas = datos.get("lineas")
    if not isinstance(lineas, list) or not lineas:
        salida.append({
            "json": {"lote": lote, "estado": "revisar"},
            "pairedItem": {"item": indice},
        })
        continue
    for linea in lineas:
        salida.append({
            "json": {"lote": lote, "linea": linea, "estado": "valida"},
            "pairedItem": {"item": indice},
        })
return salida
```

## Comprobar el resultado

- **En n8n**, configura **IF** para comparar la expresión `{{ $json.estado }}` con el texto `valida` mediante igualdad. Ejecuta desde **Manual Trigger** solo después de comprobar las conexiones.
- **En local**, coloca el cuerpo de la variante elegida en una función. Para JavaScript pasa un parámetro `$input` cuyo método `all()` devuelva la lista de **Entrada**. Para Python usa `def separar(_items):`, indenta el bloque y pasa la lista equivalente de diccionarios. Agrupa el resultado por `json.estado` para simular el IF.
- **Solo con texto**, sigue los índices de entrada y contrasta los resultados previstos con la tabla. Registra la comprobación como revisión manual.

| Índice en Entrada | Lote | Línea | Estado | Rama de IF |
| --- | --- | --- | --- | --- |
| 0 | A | — | `revisar` | false |
| 1 | B | azul | `valida` | true |
| 1 | B | verde | `valida` | true |

**Separar** debe devolver tres ítems. La salida verdadera de **IF** contiene dos y la falsa contiene uno. Antes de IF, ambos colores apuntan al índice `1` en `pairedItem.item`. Es el índice de la entrada original, aunque la línea verde ocupe la tercera posición de salida.

Para comprobarlo en la interfaz, abre el editor de expresiones de IF y previsualiza `{{ $('Entrada').item.json.lote }}` para cada ítem entrante. Se esperan `A`, `B` y `B`. Conserva la condición original de IF al terminar.

## Descartar coincidencias por posición

Invierte el orden de los lotes en **Entrada** y repite. El total y las ramas deben mantenerse. Los dos colores apuntan ahora al índice `0` y la revisión al índice `1`. Si aparece un solo lote, revisa **Execute Once**. Si el lote es incorrecto, comprueba que `indice` provenga de la entrada original antes de filtrar o desdoblar.

La prueba local cubre la transformación. El ejercicio en n8n comprueba además el enrutamiento y el vínculo en la instancia. La persistencia externa y la entrega de notificaciones quedan fuera del ejercicio.

[Volver a la guía de edición](../SKILL.md)
