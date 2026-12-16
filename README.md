<p align="center">
  <img src="assets/portada.svg" width="100%" alt="n8n Agent Skills · Diagnóstico y edición de workflows en español">
</p>

<p align="center">
  <a href="#instalación"><strong>Instalación</strong></a> &nbsp;·&nbsp;
  <a href="#ejemplos">Ejemplos</a> &nbsp;·&nbsp;
  <a href="#pruebas-locales">Pruebas locales</a> &nbsp;·&nbsp;
  <a href="https://docs.n8n.io/">Documentación de n8n</a>
</p>

**¿Qué llegó a guardarse antes de que fallara el flujo?** Estas dos skills ayudan a un agente a responder esa pregunta y a probar una corrección antes de publicarla. Puedes usarlas juntas o instalar solo la que necesites.

| Quieres… | Skill | Qué obtienes |
| :--- | :--- | :--- |
| Investigar una ejecución | [`n8n-control-total`](skills/n8n-control-total/SKILL.md) | El primer desvío, las escrituras confirmadas y un plan para recuperar lo pendiente. |
| Editar un workflow | [`n8n-editor-navegador`](skills/n8n-editor-navegador/SKILL.md) | Un cambio acotado, una prueba con entradas sintéticas y la comprobación del borrador y de la versión publicada. |

## Instalación

Desde la raíz de tu proyecto, ejecuta este comando con [Skills CLI](https://github.com/vercel-labs/skills) y elige las skills que quieras instalar en Codex.

```sh
npx skills add MMoreira9451/n8n-agent-skills -a codex
```

<details>
<summary><strong>Instalación manual o con el instalador de Codex</strong></summary>

Descarga el [ZIP del repositorio](https://github.com/MMoreira9451/n8n-agent-skills/archive/refs/heads/main.zip) y copia las carpetas que necesites desde `skills/` a `.agents/skills/` en tu proyecto. Conserva `SKILL.md` y sus subcarpetas.

También puedes pedirle a Codex que las instale.

```text
Usa $skill-installer para instalar skills/n8n-control-total y
skills/n8n-editor-navegador desde https://github.com/MMoreira9451/n8n-agent-skills
```

En Codex CLI o en la extensión del IDE, escribe `$` para buscar las skills. Si no aparecen, reinicia Codex y revisa [las ubicaciones de instalación](https://developers.openai.com/codex/skills/).

</details>

Las skills aportan instrucciones al agente. Para consultar una instancia real necesitas una conexión autorizada o una sesión del editor. Puedes practicar con los ejemplos sin dar acceso a tus sistemas.

## Ejemplos

### 01 &nbsp; Recuperar un lote sin duplicar datos

> Usa `$n8n-control-total`. El catálogo tiene una ficha para cada pista, Norte y Sur. El índice solo contiene Norte. El flujo terminó con un timeout al crear Sur. Decide qué verificarías antes de reintentar. Limítate al diagnóstico.

| Pista | Catálogo | Índice | Próximo paso |
| :--- | :---: | :---: | :--- |
| Norte | Una ficha | Un vínculo | Conservar ambos |
| Sur | Una ficha | Sin vínculo | Verificar el ID existente y proponer solo el vínculo que falta |

La respuesta tardía de un servicio puede ocultar una escritura correcta. [Ver el análisis de las dos pistas →](skills/n8n-control-total/references/recuperacion.md)

### 02 &nbsp; Detectar un error de emparejamiento

> Usa `$n8n-editor-navegador`. El lote A está vacío y el B contiene azul y verde. Prepara una prueba del nodo Code que separa las líneas. Invierte el orden de los lotes y comprueba `pairedItem`. No publiques cambios.

**Resultado esperado.** Dos líneas válidas de B y una revisión de A en ambos órdenes. Si solo verificas el total, podrías pasar por alto que una línea quedó asociada al lote equivocado.

[Ver el ejercicio con los dos nodos Code y la condición IF →](skills/n8n-editor-navegador/references/prueba-por-item.md)

> [!IMPORTANT]
> Una ejecución manual puede enviar mensajes o escribir en servicios reales. Para ensayar, aísla el tramo y simula sus destinos. Evita compartir credenciales, datos personales o exportaciones de producción.

## Pruebas locales

Con Node.js 22 o posterior, ejecuta desde la raíz de este repositorio.

```sh
node --test tests/ejemplos.test.mjs
```

Las [seis pruebas](tests/ejemplos.test.mjs) ejecutan los fragmentos de JavaScript de las guías con datos ficticios. Comprueban reemplazos literales, sintaxis con `await` y vínculos de origen en ambos órdenes. Funcionan sin instalar dependencias ni llamar a n8n.

---

Proyecto independiente en español · [Agent Skills](https://agentskills.io/) · [n8n](https://n8n.io/)
