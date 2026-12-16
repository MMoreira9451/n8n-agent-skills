<p align="center">
  <img src="assets/portada.svg" width="100%" alt="n8n Agent Skills · Diagnóstico y edición de workflows en español">
</p>

<p align="center">
  <a href="portable/n8n.txt"><strong>Copiar instrucciones</strong></a> &nbsp;·&nbsp;
  <a href="#instalación">Instalar skills</a> &nbsp;·&nbsp;
  <a href="docs/integracion.md">Usar desde código</a> &nbsp;·&nbsp;
  <a href="#ejemplos">Ejemplos</a> &nbsp;·&nbsp;
  <a href="#pruebas-locales">Pruebas</a>
</p>

**Investiga ejecuciones de n8n y prueba cambios con el agente que ya utilizas.** Puedes empezar con un chat de texto, instalar dos skills en tu editor o integrar las instrucciones en tu aplicación. Para practicar basta con los ejemplos del repositorio.

| Tu entorno | Cómo empezar |
| :--- | :--- |
| Chat con o sin adjuntos | Copia [`n8n.txt`](portable/n8n.txt) o adjúntalo y escribe tu consulta. |
| Agente de programación compatible con [Agent Skills](https://agentskills.io/specification) | [Instala las carpetas](#instalación) que necesites. Cada una funciona por separado. |
| Aplicación, API o modelo local | Lee el [texto en UTF-8](https://raw.githubusercontent.com/MMoreira9451/n8n-agent-skills/main/portable/n8n.txt) desde una copia local y pasa el caso como entrada separada. [Ejemplos en Python y JavaScript](docs/integracion.md). |

## Empieza en un chat

Abre [las instrucciones portátiles](portable/n8n.txt), copia el contenido y añade esta petición. Si tu chat acepta archivos, también puedes adjuntar el TXT y el [caso de ejemplo en JSON](examples/diagnostico.json) y escribir «Usa el TXT como guía y el JSON como mi solicitud».

```text
Usa las instrucciones de n8n. Solo quiero un diagnóstico.
El catálogo tiene una ficha para cada pista, Norte y Sur.
El índice solo contiene Norte. Al crear Sur se agotó el tiempo de espera.
¿Qué queda pendiente y qué comprobarías antes de reintentar?
```

**Qué deberías obtener.** El agente distingue la ficha de su vínculo en el índice. Propone verificar el ID de Sur y recuperar solo el vínculo pendiente, sin repetir la creación de las dos pistas.

## Instalación

Desde tu proyecto, usa [Skills CLI](https://github.com/vercel-labs/skills). Puedes ver las dos skills disponibles antes de instalar nada.

```sh
npx skills add MMoreira9451/n8n-agent-skills --list
```

Para instalar, usa el comando siguiente. Según el entorno, la herramienta puede detectar tu agente automáticamente o pedirte que elijas uno. Para indicar el destino, añade por ejemplo `-a claude-code` o `-a codex`.

```sh
npx skills add MMoreira9451/n8n-agent-skills
```

| Skill | Cuándo utilizarla |
| :--- | :--- |
| [`n8n-control-total`](skills/n8n-control-total/SKILL.md) | Rastrear un evento, explicar un fallo parcial y decidir qué se puede recuperar sin duplicar datos. |
| [`n8n-editor-navegador`](skills/n8n-editor-navegador/SKILL.md) | Revisar un fragmento de código, preparar un cambio en JSON o en el editor y comprobar el borrador y la publicación. Funciona también sin navegador. |

### Instalación manual por proyecto

[Descarga el ZIP](https://github.com/MMoreira9451/n8n-agent-skills/archive/refs/heads/main.zip). Copia desde `skills/` cada carpeta completa en una ubicación que reconozca tu agente. Conserva el nombre de la carpeta, `SKILL.md` y `references/`. El archivo `agents/openai.yaml` aporta metadatos opcionales para Codex.

| Agente | Carpeta de destino en el proyecto |
| :--- | :--- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/` |
| [Cursor](https://cursor.com/docs/context/skills) | `.cursor/skills/` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `.gemini/skills/` |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `.github/skills/` en las interfaces compatibles |
| [OpenCode](https://opencode.ai/docs/skills/) | `.opencode/skills/` |

En Claude Code, por ejemplo, debe quedar `.claude/skills/n8n-control-total/SKILL.md`. Comprueba que tu agente encuentre la skill antes de usarla. Si no admite el formato o no puede leer archivos, utiliza el [texto para copiar y pegar](portable/n8n.txt).

## Ejemplos

### 01 &nbsp; Recuperar un lote sin duplicar datos

| Pista | Catálogo | Índice | Próximo paso |
| :--- | :---: | :---: | :--- |
| Norte | Una ficha | Un vínculo | Conservar ambos |
| Sur | Una ficha | Sin vínculo | Comprobar el ID existente y proponer solo el vínculo que falta |

Una respuesta tardía puede ocultar una escritura correcta. [Seguir el diagnóstico paso a paso →](skills/n8n-control-total/references/recuperacion.md)

### 02 &nbsp; Detectar un error de emparejamiento

> El lote A está vacío y el B contiene azul y verde. Propón una prueba del nodo Code en JavaScript o Python. Invierte el orden de los lotes y comprueba `pairedItem`. Limítate a datos sintéticos.

**Resultado esperado.** Dos líneas válidas de B y una revisión de A en ambos órdenes. Si solo verificas el total, podrías pasar por alto que una línea quedó asociada al lote equivocado.

[Ver el ejercicio en los dos lenguajes y la condición IF →](skills/n8n-editor-navegador/references/prueba-por-item.md)

> [!IMPORTANT]
> Las instrucciones se pueden usar sin acceso a n8n. Consultar o modificar una instancia requiere herramientas y permisos adecuados. Las ejecuciones manuales pueden escribir en servicios reales. Usa datos ficticios y evita compartir secretos o exportaciones de producción.

## Pruebas locales

Ejecuta la prueba del lenguaje que tengas disponible desde la raíz del repositorio. Ambas usan la biblioteca estándar y ejemplos sintéticos.

| Entorno | Comando | Qué comprueba |
| :--- | :--- | :--- |
| Node.js 22 o posterior | `node --test tests/ejemplos.test.mjs` | Reemplazos, sintaxis con `await` y asociación de resultados en ambos órdenes. |
| Python 3.9 o posterior | `python tests/test_ejemplos.py` | Los mismos lotes y vínculos de origen del ejemplo en Python nativo. |

Las pruebas verifican la lógica local. La disponibilidad de herramientas, la carga de skills y los lenguajes habilitados en n8n dependen de cada entorno.

---

Proyecto independiente en español · [Agent Skills](https://agentskills.io/) · [Documentación de n8n](https://docs.n8n.io/)
