# CLAUDE.md — notas técnicas del Consejo

Notas de arquitectura y decisiones de diseño para sesiones futuras. Este archivo se carga en
contexto al trabajar en el repo: **si contradice al código, el código manda y esta nota se
corrige**.

> Este fork se separó del original de karpathy en agosto de 2026. El original consultaba
> modelos de varios proveedores vía OpenRouter, con clave de API y créditos. Aquí **todo
> corre en local contra el binario de Claude Code, con la suscripción**. No hay OpenRouter,
> no hay `.env`, no hay claves. El `README.md` sigue siendo el del original y describe el
> montaje viejo — no lo tomes como referencia.

## Qué es

Un sistema de deliberación en tres etapas: varios asesores responden por separado, se
evalúan entre sí **con las identidades ocultas**, y un presidente resuelve. La anonimización
de la etapa 2 es lo que evita que se hagan favores.

## Backend (`backend/`)

### `config.py` — quiénes son y cómo votan

No hay una lista de modelos: hay una lista de **asesores**. Cada uno lleva `id`, `modelo` y
`perfil`, y el perfil se inyecta como *system prompt*. Los cinco corren `cli/opus:high`: lo
que los distingue es el ángulo, no el modelo.

```python
CONSEJO = [ {"id": "contrario", "modelo": "cli/opus:high", "perfil": _BASE + "…"}, … ]
PRESIDENTE = {"id": "presidente", …}
CRITERIOS  = {"contrario": "cuál resiste mejor un ataque…", …}
MIEMBROS   = {…}   # derivado, no editar
```

Formato del campo `modelo`: `cli/<modelo>[:<esfuerzo>]`, esfuerzo `low`…`max`.

**`CRITERIOS` es la corrección de diseño más importante del repo.** Cuando los cinco
ordenaban por un criterio común —«precisión e interés»— votaban casi idéntico: siendo de la
misma familia comparten el gusto por la prosa larga y estructurada. Con un eje propio por
asesor la dispersión pasó de 3.4 a 1.0 puntos y salieron cinco órdenes distintos. **Al
añadir un asesor hay que añadir su criterio**, o vota sin eje y se pierde la diversidad.

### `modelos.py` — el cliente del CLI

Sustituyó a `openrouter.py`, que se borró. Lanza el binario de Claude Code por subproceso:

```
claude -p --model <m> --strict-mcp-config --disallowedTools <csv> [--effort <e>]
       [--system-prompt <perfil>] -- <prompt>
```

Tres detalles que costaron encontrarse:

1. **`--disallowedTools` es variádico**: sin el `--` terminador se traga las palabras del
   prompt. Va como **una sola cadena separada por comas**, y el `--` es obligatorio.
2. **`cwd` apunta a un directorio temporal vacío**, no al repo. Si no, el CLI descubre este
   mismo `CLAUDE.md` y contamina las respuestas — un asesor llegó a hablar de «la etapa 2
   del pipeline» cuando se le preguntó por tableros de ERP.
3. **`--bare` no sirve**: fuerza autenticación por `ANTHROPIC_API_KEY` y rompe la
   suscripción. Por eso se usa `--strict-mcp-config` en su lugar.

### `council.py` — las tres etapas

- `stage1_collect_responses()` — consultas en paralelo a los cinco asesores.
- `stage2_collect_rankings()` — anonimiza como «Response A, B, C…», construye
  `label_to_model`, y **arma un prompt distinto por asesor** con su criterio de `CRITERIOS`.
  Pide tres cosas: evaluar, **impugnar** y ordenar. Incluye el aviso *«una de las respuestas
  puede ser tuya; si la reconoces, no la favorezcas por eso»*.
- `parse_impugnaciones()` — extrae las líneas `Response X · "frase" · motivo`.
- `stage3_synthesize_final()` — el presidente recibe todo, agrupado por impugnación. Su
  encargo es **resolver, no resumir**, y cerrar con «Hechos asumidos sin verificar».
- `calculate_aggregate_rankings()` — posición media de cada asesor entre todos los votos.

### `storage.py` y `main.py`

JSON en `data/conversations/`. `add_assistant_message` recibe y persiste **`metadata`**
—`label_to_model` y `aggregate_rankings`—. Antes no lo hacía y al reabrir cualquier
conversación se perdían la desanonimización y el ranking agregado; el archivo quedaba
mostrando «Response A» sin forma de saber quién era.

Backend en **8001** (el 8000 estaba ocupado). Frontend en 5173.

## Frontend (`frontend/src/`)

- `Icons.jsx` — SVG en línea, sin dependencias de iconos.
- `Markdown.jsx` — `react-markdown` **con `remark-gfm`**; sin él las tablas no se
  renderizan. Soporta bloques ```mermaid.
- `models.js` — `nombreCorto`, `proveedor`, `colorDe`, `estiloDe`: un color estable por
  asesor, usado en badges, pestañas y barras.
- `Stage2.jsx` — podio agregado, pestaña por asesor, **impugnaciones en rojo** y el orden
  que interpretó el parser, para poder validarlo.
- `App.jsx` — enlace profundo por `?c=<id>`.

La desanonimización ocurre **en el cliente y solo para mostrar**: los modelos siempre
vieron etiquetas anónimas.

## Cosas que verificar antes de creerlas

- **Lo que el presidente afirme sobre la propia corrida.** Dijo que la anonimización «falló
  al 100 %»; al revisarlo fueron **2 de 5** los que hicieron atribuciones explícitas
  letra→rol. La fuga es real pero no total.
- **Que un asesor devuelva «falló»** suele ser timeout del CLI, no un error de código. El
  consejo continúa con los demás por diseño.

## Deuda conocida

- `README.md` es el del repo original y describe el montaje con OpenRouter.
- `pyproject.toml` arrastra `httpx` y `python-dotenv`, que ya **no se importan en ninguna
  parte** desde que se borró `openrouter.py`.
- `main.py` en la raíz es el stub de `uv init` («Hello from llm-council!»), sin uso.
- Los asesores no tienen herramientas y corren en un directorio vacío: **no pueden leer
  archivos ni buscar en internet**. Para eso, subagentes.

## Flujo

```
Consulta
  ↓ Etapa 1 · cinco respuestas en paralelo
  ↓ Etapa 2 · anonimizar → cada asesor evalúa con su propio criterio → impugna → ordena
  ↓ Ranking agregado
  ↓ Etapa 3 · el presidente resuelve las contradicciones
Devuelve {stage1, stage2, stage3, metadata} → se persiste completo
```
