# council-claude

![council](header.jpg)

A Spanish-language adaptation of [Andrej Karpathy's llm-council](https://github.com/karpathy/llm-council).

The original groups models from **different providers** through OpenRouter — GPT, Gemini, Claude,
Grok — and has them review each other. This fork takes a different bet: **every advisor runs the
same model**, and what makes them disagree is the *persona* injected as a system prompt. It runs
entirely against the local Claude Code CLI, so there is **no OpenRouter, no API key and no
per-token cost** beyond an existing subscription.

The interface, the personas and the technical notes are in Spanish.

## How it works

Three stages, same as the original:

1. **First opinions.** The query goes to all five advisors in parallel. Each answers from its own
   angle, without seeing the others.
2. **Peer review.** Each advisor reads the other responses **with the identities hidden** — "Response
   A, B, C…" — evaluates them, **challenges specific claims it believes to be false**, and ranks them.
3. **Synthesis.** The chairman receives everything, grouped by challenge, and **resolves** the
   contradictions instead of summarizing them.

## The council

| Advisor | Its angle |
|---|---|
| **contrario** | looks for where it breaks: the unverified assumption, the sentence a hostile reader rejects it over |
| **primeros-principios** | takes apart what is taken for granted and asks whether the problem survives a reframing |
| **expansionista** | the adjacent opportunity, separating the cheap extension from the expensive ambition |
| **forastero** | reads it without the trade vocabulary; flags what only makes sense from the inside |
| **ejecutor** | what happens Monday: order, dependencies, what is blocked on a decision nobody made |
| **presidente** | does not summarize: when two advisors contradict each other, **decides which one is right** |

## What this fork changes

**Per-advisor ranking criteria.** This is the important one. When all five ranked by a shared axis —
"accuracy and insight" — they voted almost identically: being from the same family, they share a
taste for long, structured prose. Giving each advisor its own axis — the contrarian ranks by how
many assumptions survive scrutiny, the executor by what can be started soonest — widened the spread
from 3.4 to 1.0 points and produced five distinct orderings. **Disagreement became information.**
An advisor added without a matching entry in `CRITERIOS` votes without an axis and dilutes this.

**Challenges.** Stage 2 no longer only ranks. Each advisor must cite specific claims from another
that it considers false, with the reason. These surface separately in the UI and are usually the
most actionable part of a run.

**Personas over providers.** Five advisors, one model (`cli/opus:high`). The `openrouter.py` client
was replaced by `modelos.py`, which shells out to the Claude Code CLI.

**Persisted metadata.** The original returned `label_to_model` and the aggregate rankings through the
API but never wrote them to disk, so reopening a conversation lost the de-anonymization and showed
"Response A" with no way to tell who that was. Now it is stored with the conversation.

**Conversations live outside the repo tree** (`~/.llm-council/conversaciones`, mode 700). A single
`.gitignore` line is thin protection for whatever you submit to the council.

**The API binds to loopback only.** The original listened on `0.0.0.0` with no authentication —
anyone on the same network could read every stored conversation.

## Setup

Requires the [Claude Code CLI](https://claude.com/claude-code) installed and signed in, plus
[uv](https://docs.astral.sh/uv/) and Node.

```bash
uv sync
cd frontend && npm install && cd ..
./start.sh
```

Then open http://localhost:5173. There is no `.env` and nothing to configure to get started.

## Configuration

Advisors, chairman and ranking criteria all live in `backend/config.py`:

```python
CONSEJO = [
    {"id": "contrario", "modelo": "cli/opus:high", "perfil": _BASE + "…"},
    …
]
PRESIDENTE = {"id": "presidente", "modelo": "cli/opus:high", "perfil": "…"}
CRITERIOS  = {"contrario": "cuál resiste mejor un ataque…", …}
```

The `modelo` field is `cli/<model>[:<effort>]`, where effort is `low`, `medium`, `high`, `xhigh` or
`max`. To add an advisor, add an entry to `CONSEJO` **and its criterion to `CRITERIOS`**.

## Limitations

- **Advisors have no tools.** They run in an empty temp directory with file, shell and web access
  disabled — they only read the text you send. They cannot verify facts or open files.
- **Prompts leave your machine.** Each advisor is a call to the Claude Code CLI, so whatever you
  submit goes to Anthropic. This is not the place for material that cannot leave your organization.
- **Chairman claims about the run itself need checking.** It once reported that anonymization "failed
  100%" when 2 of 5 advisors had actually made explicit label→role attributions.
- Rankings are parsed from free text. The UI shows the parsed order below each evaluation so you can
  see when it got it wrong.

## Tech stack

FastAPI (port 8001) · React + Vite (port 5173) · react-markdown with remark-gfm and mermaid ·
JSON storage · uv and npm.

## Credit and license

The three-stage design, the anonymized peer review and the original implementation are Andrej
Karpathy's — see [karpathy/llm-council](https://github.com/karpathy/llm-council). His commit history
is preserved here. The upstream repo carries no license file; this fork adds none and claims none.

His own note applies just as well to this fork: it was a weekend hack, provided as is, and the code
is meant to be changed rather than supported.
