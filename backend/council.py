"""3-stage LLM Council orchestration."""

import asyncio
from typing import List, Dict, Any, Tuple
from .modelos import query_models_parallel, query_model
from .config import COUNCIL_MODELS, CHAIRMAN_MODEL, TITLE_MODEL, CRITERIOS


async def stage1_collect_responses(user_query: str) -> List[Dict[str, Any]]:
    """
    Stage 1: Collect individual responses from all council models.

    Args:
        user_query: The user's question

    Returns:
        List of dicts with 'model' and 'response' keys
    """
    messages = [{"role": "user", "content": user_query}]

    # Query all models in parallel
    responses = await query_models_parallel(COUNCIL_MODELS, messages)

    # Format results
    stage1_results = []
    for model, response in responses.items():
        if response is not None:  # Only include successful responses
            stage1_results.append({
                "model": model,
                "response": response.get('content', '')
            })

    return stage1_results


async def stage2_collect_rankings(
    user_query: str,
    stage1_results: List[Dict[str, Any]]
) -> Tuple[List[Dict[str, Any]], Dict[str, str]]:
    """
    Stage 2: Each model ranks the anonymized responses.

    Args:
        user_query: The original user query
        stage1_results: Results from Stage 1

    Returns:
        Tuple of (rankings list, label_to_model mapping)
    """
    # Create anonymized labels for responses (Response A, Response B, etc.)
    labels = [chr(65 + i) for i in range(len(stage1_results))]  # A, B, C, ...

    # Create mapping from label to model name
    label_to_model = {
        f"Response {label}": result['model']
        for label, result in zip(labels, stage1_results)
    }

    # Build the ranking prompt
    responses_text = "\n\n".join([
        f"Response {label}:\n{result['response']}"
        for label, result in zip(labels, stage1_results)
    ])

    def prompt_para(miembro_id):
        """Cada asesor evalúa por SU criterio, no por uno común.

        Pedirles a todos que ordenen «por precisión e interés» produce unanimidad:
        siendo de la misma familia comparten el gusto por la prosa larga y estructurada.
        El único voto que rompió la unanimidad en las pruebas fue el del asesor cuyo
        perfil imponía otro eje de puntuación. De ahí que el criterio sea por miembro.
        """
        criterio = CRITERIOS.get(
            miembro_id,
            "cuál responde mejor la consulta, por precisión y utilidad",
        )
        return f"""Estás evaluando respuestas distintas a esta consulta:

CONSULTA: {user_query}

RESPUESTAS (de otros asesores, con las identidades ocultas):

{responses_text}

Tu tarea, en tres partes:

1. **Evalúa** cada respuesta desde tu propio criterio, que es este: **{criterio}**.
   No la juzgues por lo bien escrita que esté ni por su extensión. Di qué aporta y qué
   falla **en tu eje**; si una respuesta no dice nada relevante para tu criterio, dilo.

2. **Impugna.** Señala las afirmaciones concretas de otras respuestas que consideres
   **falsas, no sostenidas o incompatibles entre sí**. Cita la frase y di por qué. Esto
   vale más que el orden: una impugnación se sostiene o se cae, y el presidente la puede
   resolver. Si no tienes ninguna, escribe «sin impugnaciones» y ya.

3. **Ordena** las respuestas según tu criterio.

Una de las respuestas puede ser tuya. Si la reconoces, **no la favorezcas por eso**;
juzga el texto, no la autoría.

IMPORTANTE: las dos últimas partes llevan formato exacto.

Primero, las impugnaciones, tras una línea con "IMPUGNACIONES:" — una por línea, con el
formato `Response X · "frase citada" · por qué se cae`.

Después, el orden, tras una línea con "FINAL RANKING:" — de mejor a peor, lista numerada,
cada línea con número, punto, espacio y SOLO la etiqueta. Sin texto adicional al final.

Ejemplo del formato de tu respuesta COMPLETA:

Response A aporta X en mi eje, pero falla en Y…
Response B no dice nada relevante para lo que a mí me toca evaluar…
Response C es la que mejor resiste desde mi criterio…

IMPUGNACIONES:
Response A · "esto siempre ocurre así" · es un absoluto sin respaldo; basta un contraejemplo
Response B · "el costo es despreciable" · no da cifra y contradice lo que dice Response D

FINAL RANKING:
1. Response C
2. Response A
3. Response B

Ahora escribe tu evaluación, tus impugnaciones y tu orden:"""

    # Cada miembro recibe un prompt distinto → no se puede usar query_models_parallel
    resultados = await asyncio.gather(*(
        query_model(mid, [{"role": "user", "content": prompt_para(mid)}])
        for mid in COUNCIL_MODELS
    ))
    responses = dict(zip(COUNCIL_MODELS, resultados))

    # Format results
    stage2_results = []
    for model, response in responses.items():
        if response is not None:
            full_text = response.get('content', '')
            parsed = parse_ranking_from_text(full_text)
            stage2_results.append({
                "model": model,
                "ranking": full_text,
                "parsed_ranking": parsed,
                "impugnaciones": parse_impugnaciones(full_text, label_to_model),
            })

    return stage2_results, label_to_model


async def stage3_synthesize_final(
    user_query: str,
    stage1_results: List[Dict[str, Any]],
    stage2_results: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Stage 3: Chairman synthesizes final response.

    Args:
        user_query: The original user query
        stage1_results: Individual model responses from Stage 1
        stage2_results: Rankings from Stage 2

    Returns:
        Dict with 'model' and 'response' keys
    """
    # Build comprehensive context for chairman
    stage1_text = "\n\n".join([
        f"Model: {result['model']}\nResponse: {result['response']}"
        for result in stage1_results
    ])

    stage2_text = "\n\n".join([
        f"Model: {result['model']}\nRanking: {result['ranking']}"
        for result in stage2_results
    ])

    # Las impugnaciones, agrupadas: es el material con el que se resuelve, no el ranking
    impugnaciones = []
    for r in stage2_results:
        for i in r.get("impugnaciones") or []:
            contra = i.get("contra") or "—"
            cita = f'«{i["cita"]}» ' if i.get("cita") else ""
            impugnaciones.append(f"- {r['model']} impugna a {contra}: {cita}{i['motivo']}")
    impugnaciones_texto = "\n".join(impugnaciones) or "(ninguna)"

    chairman_prompt = f"""Eres el presidente del consejo. Cinco asesores con ángulos distintos
respondieron a la consulta, después se evaluaron entre sí —cada uno con su propio criterio— y
señalaron las afirmaciones ajenas que consideran falsas o no sostenidas.

CONSULTA: {user_query}

═══ ETAPA 1 · respuestas de cada asesor ═══
{stage1_text}

═══ ETAPA 2 · evaluaciones cruzadas ═══
{stage2_text}

═══ IMPUGNACIONES · afirmaciones que un asesor considera falsas o no sostenidas ═══
{impugnaciones_texto}

Tu tarea es **resolver**, no resumir:

- **Empieza por las impugnaciones.** Cada una se sostiene o se cae; dilo y razona por qué.
  Son más informativas que el orden, porque son verificables.
- **Cuando dos asesores se contradigan, decide cuál tiene razón.** No promedies.
- **Rescata el hallazgo valioso aunque venga del asesor peor evaluado**, y nómbralo.
- **Descarta lo que no se sostenga, por su nombre**, para que no vuelva a aparecer.
- Trata los rankings como señal débil: cada asesor ordenó por un eje distinto, así que la
  discrepancia entre ellos es esperada y no indica error.
- Responde con la estructura que el usuario haya pedido; si no pidió ninguna, la que convenga.

**Cierra siempre con una sección titulada «Hechos asumidos sin verificar»**: enumera las
afirmaciones de tu conclusión que dependen de datos que nadie pudo comprobar —el consejo no
tiene herramientas, no lee archivos ni busca nada, solo el texto de la consulta—. Si esa
sección sale vacía en una consulta técnica, revisa: probablemente se te pasó algo.

Ahora escribe la resolución del consejo:"""

    messages = [{"role": "user", "content": chairman_prompt}]

    # Query the chairman model
    response = await query_model(CHAIRMAN_MODEL, messages)

    if response is None:
        # Fallback if chairman fails
        return {
            "model": CHAIRMAN_MODEL,
            "response": "Error: Unable to generate final synthesis."
        }

    return {
        "model": CHAIRMAN_MODEL,
        "response": response.get('content', '')
    }


def parse_impugnaciones(texto: str, label_to_model: Dict[str, str]) -> List[Dict[str, str]]:
    """Extrae las impugnaciones del bloque IMPUGNACIONES:.

    Formato esperado por línea:  Response X · "frase" · por qué se cae
    Se tolera que falte alguna parte; lo que no se pueda separar va entero en 'motivo'.
    """
    import re

    if "IMPUGNACIONES:" not in texto:
        return []

    bloque = texto.split("IMPUGNACIONES:", 1)[1]
    bloque = bloque.split("FINAL RANKING:", 1)[0]

    fuera = []
    for linea in bloque.splitlines():
        linea = linea.strip().lstrip("-*• ").strip()
        if not linea or linea.lower().startswith("sin impugnacion"):
            continue

        etiqueta = None
        m = re.match(r"(Response [A-Z])\s*[·|:\-–—]\s*(.*)", linea, re.I)
        if m:
            etiqueta = m.group(1).title()
            linea = m.group(2)

        partes = [p.strip().strip('"“”') for p in re.split(r"\s+[·|]\s+", linea, maxsplit=1)]
        cita = partes[0] if len(partes) > 1 else ""
        motivo = partes[1] if len(partes) > 1 else partes[0]

        if not motivo:
            continue

        fuera.append({
            "contra": label_to_model.get(etiqueta, etiqueta) if etiqueta else None,
            "cita": cita,
            "motivo": motivo,
        })

    return fuera


def parse_ranking_from_text(ranking_text: str) -> List[str]:
    """
    Parse the FINAL RANKING section from the model's response.

    Args:
        ranking_text: The full text response from the model

    Returns:
        List of response labels in ranked order
    """
    import re

    # Look for "FINAL RANKING:" section
    if "FINAL RANKING:" in ranking_text:
        # Extract everything after "FINAL RANKING:"
        parts = ranking_text.split("FINAL RANKING:")
        if len(parts) >= 2:
            ranking_section = parts[1]
            # Try to extract numbered list format (e.g., "1. Response A")
            # This pattern looks for: number, period, optional space, "Response X"
            numbered_matches = re.findall(r'\d+\.\s*Response [A-Z]', ranking_section)
            if numbered_matches:
                # Extract just the "Response X" part
                return [re.search(r'Response [A-Z]', m).group() for m in numbered_matches]

            # Fallback: Extract all "Response X" patterns in order
            matches = re.findall(r'Response [A-Z]', ranking_section)
            return matches

    # Fallback: try to find any "Response X" patterns in order
    matches = re.findall(r'Response [A-Z]', ranking_text)
    return matches


def calculate_aggregate_rankings(
    stage2_results: List[Dict[str, Any]],
    label_to_model: Dict[str, str]
) -> List[Dict[str, Any]]:
    """
    Calculate aggregate rankings across all models.

    Args:
        stage2_results: Rankings from each model
        label_to_model: Mapping from anonymous labels to model names

    Returns:
        List of dicts with model name and average rank, sorted best to worst
    """
    from collections import defaultdict

    # Track positions for each model
    model_positions = defaultdict(list)

    for ranking in stage2_results:
        ranking_text = ranking['ranking']

        # Parse the ranking from the structured format
        parsed_ranking = parse_ranking_from_text(ranking_text)

        for position, label in enumerate(parsed_ranking, start=1):
            if label in label_to_model:
                model_name = label_to_model[label]
                model_positions[model_name].append(position)

    # Calculate average position for each model
    aggregate = []
    for model, positions in model_positions.items():
        if positions:
            avg_rank = sum(positions) / len(positions)
            aggregate.append({
                "model": model,
                "average_rank": round(avg_rank, 2),
                "rankings_count": len(positions)
            })

    # Sort by average rank (lower is better)
    aggregate.sort(key=lambda x: x['average_rank'])

    return aggregate


async def generate_conversation_title(user_query: str) -> str:
    """
    Generate a short title for a conversation based on the first user message.

    Args:
        user_query: The first user message

    Returns:
        A short title (3-5 words)
    """
    title_prompt = f"""Generate a very short title (3-5 words maximum) that summarizes the following question.
The title should be concise and descriptive. Do not use quotes or punctuation in the title.

Question: {user_query}

Title:"""

    messages = [{"role": "user", "content": title_prompt}]

    # Modelo rápido para el título. Se usa el CLI local (gratis) por defecto;
    # cámbialo por un id de OpenRouter si prefieres pagarlo.
    response = await query_model(TITLE_MODEL, messages, timeout=60.0)

    if response is None:
        # Fallback to a generic title
        return "New Conversation"

    title = response.get('content', 'New Conversation').strip()

    # Clean up the title - remove quotes, limit length
    title = title.strip('"\'')

    # Truncate if too long
    if len(title) > 50:
        title = title[:47] + "..."

    return title


async def run_full_council(user_query: str) -> Tuple[List, List, Dict, Dict]:
    """
    Run the complete 3-stage council process.

    Args:
        user_query: The user's question

    Returns:
        Tuple of (stage1_results, stage2_results, stage3_result, metadata)
    """
    # Stage 1: Collect individual responses
    stage1_results = await stage1_collect_responses(user_query)

    # If no models responded successfully, return error
    if not stage1_results:
        return [], [], {
            "model": "error",
            "response": "All models failed to respond. Please try again."
        }, {}

    # Stage 2: Collect rankings
    stage2_results, label_to_model = await stage2_collect_rankings(user_query, stage1_results)

    # Calculate aggregate rankings
    aggregate_rankings = calculate_aggregate_rankings(stage2_results, label_to_model)

    # Stage 3: Synthesize final answer
    stage3_result = await stage3_synthesize_final(
        user_query,
        stage1_results,
        stage2_results
    )

    # Prepare metadata
    metadata = {
        "label_to_model": label_to_model,
        "aggregate_rankings": aggregate_rankings
    }

    return stage1_results, stage2_results, stage3_result, metadata
