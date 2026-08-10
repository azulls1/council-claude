<div align="center">

<img src="assets/banner.svg" alt="council-claude — cinco asesores deliberan, un presidente resuelve" width="100%">

**Una interpretación en español de [llm-council](https://github.com/karpathy/llm-council), de Andrej Karpathy.**

[![Adaptado de karpathy/llm-council](https://img.shields.io/badge/adaptado_de-karpathy%2Fllm--council-6e7681?style=flat-square&logo=github)](https://github.com/karpathy/llm-council)
![Claude Code CLI](https://img.shields.io/badge/motor-Claude_Code_CLI-c98a5a?style=flat-square)
![Sin claves de API](https://img.shields.io/badge/claves_de_API-ninguna-4f9d7e?style=flat-square)
![Local](https://img.shields.io/badge/ejecuci%C3%B3n-100%25_local-4a86b8?style=flat-square)
![Español](https://img.shields.io/badge/idioma-espa%C3%B1ol-8d6bb0?style=flat-square)

</div>

---

## 🎭 De dónde viene, y en qué se convirtió

El original de Karpathy junta modelos de **proveedores distintos** —GPT, Gemini, Claude, Grok— a
través de OpenRouter y los pone a evaluarse entre sí. La diversidad viene de la marca.

Esta versión es **una interpretación de esa idea, no una traducción**. Apuesta por lo contrario:

> **Todos los asesores corren el mismo modelo.** Lo que los hace discrepar no es el proveedor, es el
> *personaje* que se les inyecta como `system prompt`.

De ahí sale todo lo demás. Sin OpenRouter, sin `.env`, sin claves de API y sin costo por token:
habla con el binario local de Claude Code y ya.

<table>
<tr><th></th><th>karpathy/llm-council</th><th>council-claude</th></tr>
<tr><td><b>Diversidad</b></td><td>4 proveedores distintos</td><td>5 personajes, un modelo</td></tr>
<tr><td><b>Motor</b></td><td>OpenRouter + clave de API</td><td>CLI de Claude Code, con suscripción</td></tr>
<tr><td><b>Etapa 2</b></td><td>ordenan por un eje común</td><td>cada asesor ordena por <b>su propio eje</b></td></tr>
<tr><td><b>Desacuerdo</b></td><td>ranking</td><td>ranking + <b>impugnaciones citadas</b></td></tr>
<tr><td><b>Presidente</b></td><td>sintetiza</td><td><b>resuelve</b> las contradicciones</td></tr>
<tr><td><b>Idioma</b></td><td>inglés</td><td>español</td></tr>
</table>

---

## ⚙️ Cómo funciona

```mermaid
flowchart TD
    Q["🗣️ Tu consulta"] --> S1

    subgraph S1["① Opiniones independientes"]
        direction LR
        A1["🔨 contrario"]:::c1
        A2["🧩 primeros principios"]:::c2
        A3["🌱 expansionista"]:::c3
        A4["🧭 forastero"]:::c4
        A5["⚙️ ejecutor"]:::c5
    end

    S1 --> S2

    subgraph S2["② Evaluación cruzada · identidades ocultas"]
        direction TB
        AN["🎭 Se anonimiza: «Respuesta A, B, C…»"]
        EV["Cada asesor evalúa con <b>su propio criterio</b>"]
        IM["⚔️ Impugna afirmaciones que cree falsas"]
        RK["📊 Ordena"]
        AN --> EV --> IM --> RK
    end

    S2 --> S3["⚖️ ③ El presidente <b>resuelve</b><br/>—no resume—"]
    S3 --> R["📄 Respuesta + hechos asumidos sin verificar"]

    classDef c1 fill:#d2694a22,stroke:#d2694a,stroke-width:2px
    classDef c2 fill:#4f9d7e22,stroke:#4f9d7e,stroke-width:2px
    classDef c3 fill:#c9a22722,stroke:#c9a227,stroke-width:2px
    classDef c4 fill:#4a86b822,stroke:#4a86b8,stroke-width:2px
    classDef c5 fill:#8d6bb022,stroke:#8d6bb0,stroke-width:2px
```

---

## 👥 El consejo

| | Asesor | Su ángulo |
|:-:|---|---|
| 🔨 | **contrario** | Busca dónde se rompe: el supuesto que nadie verificó, la frase con la que un lector hostil lo rechaza entero. |
| 🧩 | **primeros principios** | Desarma lo que se da por sentado y pregunta si el problema sigue existiendo replanteado. |
| 🌱 | **expansionista** | La oportunidad adyacente, separando la ampliación barata de la ambición cara. |
| 🧭 | **forastero** | Lee sin el vocabulario del gremio. Señala lo que solo se entiende desde dentro. |
| ⚙️ | **ejecutor** | Qué pasa el lunes: orden, dependencias, qué está detenido por una decisión que nadie tomó. |
| ⚖️ | **presidente** | No resume. Cuando dos se contradicen, **decide cuál tiene razón y por qué**. |

---

## 🔬 El hallazgo que cambió el diseño

Al principio los cinco ordenaban por un eje común —«precisión e interés»— y **votaban casi
idéntico**. Es lógico: siendo del mismo modelo, comparten el gusto por la prosa larga y estructurada.
El consejo devolvía unanimidad, que es lo mismo que devolver una sola opinión con cinco facturas.

La corrección fue darle a **cada asesor su propio eje de evaluación**. El contrario ordena por
cuántos supuestos sobreviven al escrutinio; el ejecutor, por qué se puede empezar antes.

```mermaid
xychart-beta
    title "Dispersión entre los votos de los cinco asesores"
    x-axis ["Eje común", "Eje por asesor"]
    y-axis "Puntos de separación" 0 --> 4
    bar [3.4, 1.0]
```

Con ejes distintos salieron **cinco órdenes diferentes** y la separación entre el primero y el
último se cerró de 3.4 a 1.0 puntos: ya nadie gana por aclamación. **El desacuerdo pasó a ser
información.**

> [!IMPORTANT]
> Un asesor añadido a `CONSEJO` sin su entrada correspondiente en `CRITERIOS` vota sin eje propio
> y diluye justo esto.

---

## 🚀 Instalación

Necesitas el [CLI de Claude Code](https://claude.com/claude-code) instalado y con sesión iniciada,
más [uv](https://docs.astral.sh/uv/) y Node.

```bash
git clone git@github.com:azulls1/council-claude.git
cd council-claude

uv sync                              # backend
cd frontend && npm install && cd ..  # frontend

./start.sh
```

Abre **http://localhost:5173**. No hay `.env`, no hay clave que conseguir, no hay créditos que
comprar.

---

## 🎛️ Configuración

<details>
<summary><b>Añadir, quitar o reajustar asesores</b> — todo vive en <code>backend/config.py</code></summary>

<br>

```python
CONSEJO = [
    {"id": "contrario", "modelo": "cli/opus:high", "perfil": _BASE + """
Eres **el Contrario**. Tu trabajo es que la propuesta no sobreviva por inercia.
…
"""},
    # …
]

PRESIDENTE = {"id": "presidente", "modelo": "cli/opus:high", "perfil": "…"}

CRITERIOS = {
    "contrario": "cuál resiste mejor un ataque: cuál tiene menos supuestos sin verificar…",
    "ejecutor":  "cuál se puede empezar antes: cuál deja un primer paso concreto…",
    # …
}
```

El campo `modelo` tiene la forma `cli/<modelo>[:<esfuerzo>]`, con esfuerzo `low`, `medium`, `high`,
`xhigh` o `max`. Puedes mezclar modelos y esfuerzos entre asesores si quieres sumar esa diversidad
a la de los personajes.

</details>

<details>
<summary><b>Dónde se guardan las conversaciones</b></summary>

<br>

En `~/.llm-council/conversaciones`, con permisos `700`. **Fuera del árbol del repositorio, a
propósito**: lo que sometes al consejo suele ser material de trabajo, y una línea de `.gitignore`
es una protección demasiado delgada para eso. Aquí es imposible publicarlo por descuido, porque git
no puede ver lo que está fuera de su árbol.

</details>

<details>
<summary><b>Qué más cambió respecto al original</b></summary>

<br>

- **`modelos.py` sustituye a `openrouter.py`.** Lanza el binario de Claude Code por subproceso, sin
  herramientas y con `cwd` en un directorio temporal vacío —si no, el CLI descubre el `CLAUDE.md`
  del propio repo y los asesores empiezan a hablar del sistema en vez del problema—.
- **Se persiste la metadata.** El original devolvía `label_to_model` y el ranking agregado por la
  API pero no los escribía a disco: al reabrir una conversación se perdía la desanonimización y
  quedaba «Respuesta A» sin forma de saber quién era.
- **La API se enlaza a `127.0.0.1`.** Escuchaba en `0.0.0.0` sin autenticación de ningún tipo:
  cualquiera en la misma red podía leer todas las conversaciones guardadas.
- **El id de conversación se valida** contra la forma de un `uuid4` antes de construir una ruta de
  archivo.
- **Interfaz reescrita**: iconos propios, tablas GFM, diagramas mermaid, podio agregado,
  impugnaciones destacadas y enlace profundo por conversación.

</details>

---

## ⚠️ Lo que este consejo no es

> [!WARNING]
> **Los asesores no tienen herramientas.** Corren en un directorio vacío, sin acceso a archivos, a
> la shell ni a internet. Solo leen el texto que les mandas: **no pueden verificar hechos ni abrir
> documentos**. Para eso, subagentes.

> [!CAUTION]
> **Los prompts salen de tu máquina.** Cada asesor es una llamada al CLI de Claude Code, así que lo
> que sometas viaja a Anthropic —seis veces, una por miembro—. No es el lugar para material que no
> pueda salir de tu organización.

> [!NOTE]
> **Verifica lo que el presidente afirme sobre la propia deliberación.** Una vez reportó que la
> anonimización «falló al 100 %»; al revisarlo, habían sido **2 de 5** los asesores que hicieron
> atribuciones explícitas de etiqueta a rol. La fuga era real, pero no total.

El orden se extrae de texto libre, así que la interfaz muestra siempre **lo que el sistema
interpretó** debajo de cada evaluación — para que puedas ver cuándo se equivocó.

---

## 🧱 Stack

`FastAPI` (puerto 8001) · `React` + `Vite` (puerto 5173) · `react-markdown` con `remark-gfm` y
`mermaid` · almacenamiento en JSON · `uv` y `npm`.

---

## 📜 Crédito y licencia

El diseño de las tres etapas, la evaluación cruzada anonimizada y la implementación original son de
**Andrej Karpathy** — [karpathy/llm-council](https://github.com/karpathy/llm-council). Su historial
de commits se conserva íntegro en este repositorio.

El repositorio original **no incluye licencia**; esta adaptación tampoco añade ninguna ni reclama
derecho alguno sobre ese trabajo.

Su propia advertencia aplica igual aquí: fue un experimento de fin de semana, se ofrece tal cual, y
el código está para cambiarlo, no para mantenerlo.

<div align="center">
<br>
<sub>Hecho con Claude Code · <a href="https://github.com/karpathy/llm-council">idea original de karpathy</a></sub>
</div>
