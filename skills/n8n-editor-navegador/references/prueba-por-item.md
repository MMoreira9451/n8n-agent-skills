# Prueba de dos entradas y tres salidas

**Objetivo.** Detectar si un nodo Code pierde ítems al filtrar o desdoblar una entrada. Dos lotes sintéticos deben generar dos líneas válidas y una revisión. La prueba usa únicamente el entorno aislado de n8n y termina en un nodo IF.

## Preparar el flujo de prueba

Conecta **Manual Trigger → Code (Entrada) → Code (Separar) → IF**. En ambos nodos Code selecciona **JavaScript** y **Run Once for All Items**. Deja desactivado **Execute Once**. Mantén libres las salidas de IF para inspeccionarlas sin enviarlas a otro servicio.

### Entrada

```javascript
return [
  { json: { lote: 'A', lineas: [] } },
  { json: { lote: 'B', lineas: ['azul', 'verde'] } },
]
```

### Separar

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

En **IF**, compara la expresión `{{ $json.estado }}` con el texto `valida` mediante igualdad. Ejecuta desde **Manual Trigger** solo después de comprobar las conexiones.

## Comprobar el resultado

| Índice en Entrada | Lote | Línea | Estado | Rama de IF |
| --- | --- | --- | --- | --- |
| 0 | A | — | `revisar` | false |
| 1 | B | azul | `valida` | true |
| 1 | B | verde | `valida` | true |

**Separar** debe devolver tres ítems. La salida verdadera de **IF** contiene dos y la falsa contiene uno. Antes de IF, ambos colores apuntan al índice `1` en `pairedItem.item`. Es el índice de la entrada original, aunque la línea verde ocupe la tercera posición de salida.

Para comprobarlo en la interfaz, abre el editor de expresiones de IF y previsualiza `{{ $('Entrada').item.json.lote }}` para cada ítem entrante. Se esperan `A`, `B` y `B`. Conserva la condición original de IF al terminar.

## Descartar coincidencias por posición

Invierte el orden de los lotes en **Entrada** y repite. El total y las ramas deben mantenerse. Los dos colores apuntan ahora al índice `0` y la revisión al índice `1`. Si aparece un solo lote, revisa **Execute Once**. Si el lote es incorrecto, comprueba que `indice` provenga de la entrada original antes de filtrar o desdoblar.

Esta prueba cubre la transformación y el enrutamiento. La persistencia externa y la entrega de notificaciones quedan fuera del ejercicio.

[Volver a la guía del editor](../SKILL.md)
