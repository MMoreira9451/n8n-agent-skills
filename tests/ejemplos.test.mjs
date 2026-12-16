import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const skill = new URL('../skills/n8n-editor-navegador/', import.meta.url)

function bloques(archivo, cantidad) {
  const texto = readFileSync(new URL(archivo, skill), 'utf8')
  const ejemplos = [...texto.matchAll(/^```javascript\r?\n([\s\S]*?)^```\r?$/gm)]
  assert.equal(ejemplos.length, cantidad, archivo)
  return ejemplos.map(coincidencia => coincidencia[1])
}

const [parche] = bloques('SKILL.md', 1)
const [entrada, separar] = bloques('references/prueba-por-item.md', 2)
const prepararReemplazo = new Function(parche + '\nreturn prepararReemplazo')()
const crearLotes = new Function(entrada)
const desdoblar = new Function('$input', separar)

test('Admite await y conserva los signos $ del reemplazo literal', () => {
  const original = 'return await Promise.resolve("antes")'
  const texto = '$& $$ $1 $input'
  assert.equal(prepararReemplazo(original, 'antes', texto), `return await Promise.resolve("${texto}")`)
})

test('Rechaza fragmentos ausentes, repetidos o solapados', () => {
  for (const fragmento of ['z', 'a', 'aa']) {
    assert.throws(() => prepararReemplazo('return "aaa"', fragmento, 'x'))
  }
})

test('Rechaza un candidato con sintaxis inválida', () => {
  assert.throws(() => prepararReemplazo('return 1', '1', '('))
})

test('Compila el candidato sin ejecutar sus instrucciones', t => {
  t.after(() => { delete globalThis.__ejemploN8n })
  const candidato = 'globalThis.__ejemploN8n = true'
  assert.equal(prepararReemplazo('return 1', 'return 1', candidato), candidato)
  assert.equal(globalThis.__ejemploN8n, undefined)
})

for (const orden of ['AB', 'BA']) {
  test(`Conserva las ramas y pairedItem con los lotes en orden ${orden}`, () => {
    const lotes = crearLotes()
    if (orden === 'BA') lotes.reverse()
    const salida = desdoblar({ all: () => lotes })
    const validas = salida.filter(item => item.json.estado === 'valida')
    const revisar = salida.filter(item => item.json.estado === 'revisar')

    assert.equal(salida.length, 3)
    assert.deepEqual(validas.map(item => item.json.linea), ['azul', 'verde'])
    assert.deepEqual(revisar.map(item => item.json.lote), ['A'])
    for (const item of salida) {
      const origen = item.json.estado === 'valida' ? 'B' : 'A'
      assert.equal(item.json.lote, origen)
      assert.equal(item.pairedItem.item, orden.indexOf(origen))
    }
  })
}
