"""Comprueba el ejemplo documentado de Python nativo con entradas sintéticas."""

import re
import textwrap
import unittest
from pathlib import Path


REFERENCIA = (
    Path(__file__).resolve().parents[1]
    / "skills/n8n-editor-navegador/references/prueba-por-item.md"
)


def cargar_ejemplo():
    texto = REFERENCIA.read_text(encoding="utf-8")
    (bloque,) = re.findall(r"^```python\n(.*?)^```$", texto, re.MULTILINE | re.DOTALL)
    fuente = "def separar(_items):\n" + textwrap.indent(bloque, "    ")
    entorno = {}
    exec(compile(fuente, str(REFERENCIA), "exec"), entorno)
    return entorno["separar"]


class PruebaSeparar(unittest.TestCase):
    def comprobar_orden(self, orden):
        lineas = {"A": [], "B": ["azul", "verde"]}
        entradas = [{"json": {"lote": lote, "lineas": lineas[lote]}} for lote in orden]
        salida = cargar_ejemplo()(entradas)
        validas = [i for i in salida if i["json"]["estado"] == "valida"]
        revisar = [i for i in salida if i["json"]["estado"] == "revisar"]
        self.assertEqual(len(salida), 3)
        self.assertEqual([i["json"]["linea"] for i in validas], ["azul", "verde"])
        self.assertEqual([i["json"]["lote"] for i in revisar], ["A"])
        for item in salida:
            lote = "B" if item["json"]["estado"] == "valida" else "A"
            self.assertEqual(item["json"]["lote"], lote)
            self.assertEqual(item["pairedItem"]["item"], orden.index(lote))

    def test_orden_ab(self):
        self.comprobar_orden("AB")

    def test_orden_ba(self):
        self.comprobar_orden("BA")


if __name__ == "__main__":
    unittest.main()
