"""Cliente de modelos: todo pasa por el binario local de Claude Code.

No hay proveedores externos ni claves de API. Cada llamada resuelve el alias del asesor
(`contrario`, `ejecutor`…), antepone su perfil como *system prompt* y ejecuta:

    claude -p --model <modelo> [--effort <esfuerzo>] --system-prompt <perfil> -- <consulta>
"""

import asyncio
import os
import shutil
import tempfile
from typing import List, Dict, Any, Optional

from .config import MIEMBROS

CLI_PREFIX = "cli/"

# Un asesor solo tiene que opinar sobre el texto que recibe. Dejar herramientas activas
# lo haría más lento y no determinista.
# NOTA: debe ser UN argumento separado por comas. --disallowedTools es variádico y, con
# varias palabras sueltas, se tragaría el prompt que viene detrás.
_SIN_HERRAMIENTAS = "Bash,Edit,Write,Read,Glob,Grep,WebFetch,WebSearch,Task,NotebookEdit"


def _resolver(id_o_modelo: str):
    """Alias de asesor → (modelo real, perfil). Un id `cli/...` se usa tal cual."""
    m = MIEMBROS.get(id_o_modelo)
    if m:
        return m["modelo"], m.get("perfil")
    return id_o_modelo, None


def _aplanar(messages: List[Dict[str, str]]):
    """De mensajes estilo OpenAI a (system prompt, una sola consulta)."""
    system = "\n\n".join(m["content"] for m in messages if m.get("role") == "system")
    resto = [m for m in messages if m.get("role") != "system"]

    if len(resto) == 1:
        prompt = resto[0]["content"]
    else:
        prompt = "\n\n".join(
            f"[{m.get('role', 'user').upper()}]\n{m['content']}" for m in resto
        )
    return (system or None), prompt


async def query_model(
    model: str,
    messages: List[Dict[str, str]],
    timeout: float = 600.0,
) -> Optional[Dict[str, Any]]:
    """Consulta a un miembro del consejo. Devuelve None si falla."""
    real, perfil = _resolver(model)

    if perfil:
        messages = [{"role": "system", "content": perfil}] + list(messages)

    binario = shutil.which("claude")
    if not binario:
        print("Error: 'claude' no está en el PATH")
        return None

    spec = real[len(CLI_PREFIX):] if real.startswith(CLI_PREFIX) else real
    nombre, _, esfuerzo = spec.partition(":")

    system, prompt = _aplanar(messages)

    cmd = [binario, "-p", "--model", nombre, "--strict-mcp-config",
           "--disallowedTools", _SIN_HERRAMIENTAS]
    if esfuerzo:
        cmd += ["--effort", esfuerzo]
    if system:
        cmd += ["--system-prompt", system]
    cmd += ["--"]          # cierra las opciones: el prompt no se confunde con una bandera

    # Se ejecuta en un directorio neutro y vacío. Si corriera dentro del repo, el CLI
    # descubriría su CLAUDE.md y se lo daría como contexto a cada asesor — que fue lo que
    # hizo a un miembro hablar de «Stage 2» cuando la consulta era de otra cosa.
    sandbox = os.path.join(tempfile.gettempdir(), "llm-council-sandbox")
    os.makedirs(sandbox, exist_ok=True)

    proc = None
    try:
        proc = await asyncio.create_subprocess_exec(
            *cmd, prompt,
            cwd=sandbox,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        out, err = await asyncio.wait_for(proc.communicate(), timeout=timeout)

        if proc.returncode != 0:
            print(f"Error en {model}: {err.decode(errors='replace')[:300]}")
            return None

        texto = out.decode(errors="replace").strip()
        if not texto:
            print(f"Error en {model}: respuesta vacía")
            return None

        return {"content": texto, "reasoning_details": None}

    except asyncio.TimeoutError:
        print(f"Error en {model}: timeout a los {timeout}s")
        if proc:
            try:
                proc.kill()
            except Exception:
                pass
        return None
    except Exception as e:
        print(f"Error en {model}: {e}")
        return None


async def query_models_parallel(
    models: List[str],
    messages: List[Dict[str, str]],
) -> Dict[str, Optional[Dict[str, Any]]]:
    """Consulta a varios miembros a la vez. Los fallos vuelven como None."""
    respuestas = await asyncio.gather(*(query_model(m, messages) for m in models))
    return dict(zip(models, respuestas))
