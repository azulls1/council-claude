<div align="center">

<img src="assets/banner.svg" alt="council-claude — five advisors deliberate, a chairman resolves" width="100%">

**A Spanish-language reinterpretation of [llm-council](https://github.com/karpathy/llm-council), by Andrej Karpathy.**

[![Adapted from karpathy/llm-council](https://img.shields.io/badge/adapted_from-karpathy%2Fllm--council-6e7681?style=flat-square&logo=github)](https://github.com/karpathy/llm-council)
![Claude Code CLI](https://img.shields.io/badge/engine-Claude_Code_CLI-c98a5a?style=flat-square)
![No API keys](https://img.shields.io/badge/API_keys-none-4f9d7e?style=flat-square)
![Local](https://img.shields.io/badge/runs-100%25_local-4a86b8?style=flat-square)
![Spanish UI](https://img.shields.io/badge/interface-Spanish-8d6bb0?style=flat-square)

</div>

---

## 🎭 Where it comes from, and what it became

Karpathy's original gathers models from **different vendors** — GPT, Gemini, Claude, Grok — through
OpenRouter and has them review each other. The diversity comes from the brand.

This is **a reinterpretation of that idea, not a translation of it**. It bets the opposite way:

> **Every advisor runs the same model.** What makes them disagree isn't the vendor — it's the
> *persona* injected as a `system prompt`.

Everything else follows from that. No OpenRouter, no `.env`, no API keys and no per-token cost: it
talks to the local Claude Code binary and that's it.

<table>
<tr><th></th><th>karpathy/llm-council</th><th>council-claude</th></tr>
<tr><td><b>Diversity</b></td><td>4 different vendors</td><td>5 personas, one model</td></tr>
<tr><td><b>Engine</b></td><td>OpenRouter + API key</td><td>Claude Code CLI, on a subscription</td></tr>
<tr><td><b>Stage 2</b></td><td>ranked along a shared axis</td><td>each advisor ranks along <b>its own axis</b></td></tr>
<tr><td><b>Disagreement</b></td><td>a ranking</td><td>ranking + <b>cited challenges</b></td></tr>
<tr><td><b>Chairman</b></td><td>synthesizes</td><td><b>resolves</b> the contradictions</td></tr>
<tr><td><b>Language</b></td><td>English</td><td>Spanish</td></tr>
</table>

> [!NOTE]
> The interface, the personas and the advisor names are in Spanish — that is the point of the fork,
> not an oversight. Advisor ids below are kept in their original form because they are the literal
> keys in `backend/config.py`.

---

## ⚙️ How it works

```mermaid
flowchart TD
    Q["🗣️ Your query"] --> S1

    subgraph S1["① Independent opinions"]
        direction LR
        A1["🔨 contrario"]:::c1
        A2["🧩 primeros principios"]:::c2
        A3["🌱 expansionista"]:::c3
        A4["🧭 forastero"]:::c4
        A5["⚙️ ejecutor"]:::c5
    end

    S1 --> S2

    subgraph S2["② Peer review · identities hidden"]
        direction TB
        AN["🎭 Anonymized as «Response A, B, C…»"]
        EV["Each advisor evaluates by <b>its own criterion</b>"]
        IM["⚔️ Challenges claims it believes are false"]
        RK["📊 Ranks"]
        AN --> EV --> IM --> RK
    end

    S2 --> S3["⚖️ ③ The chairman <b>resolves</b><br/>—it does not summarize—"]
    S3 --> R["📄 Answer + assumptions taken on trust"]

    classDef c1 fill:#d2694a22,stroke:#d2694a,stroke-width:2px
    classDef c2 fill:#4f9d7e22,stroke:#4f9d7e,stroke-width:2px
    classDef c3 fill:#c9a22722,stroke:#c9a227,stroke-width:2px
    classDef c4 fill:#4a86b822,stroke:#4a86b8,stroke-width:2px
    classDef c5 fill:#8d6bb022,stroke:#8d6bb0,stroke-width:2px
```

---

## 👥 The council

| | Advisor | Its angle |
|:-:|---|---|
| 🔨 | **contrario** — *the contrarian* | Looks for where it breaks: the assumption nobody verified, the sentence a hostile reader rejects the whole thing over. |
| 🧩 | **primeros principios** — *first principles* | Takes apart what is taken for granted and asks whether the problem survives a reframing. |
| 🌱 | **expansionista** — *the expansionist* | The adjacent opportunity, separating the cheap extension from the expensive ambition. |
| 🧭 | **forastero** — *the outsider* | Reads it without the trade vocabulary. Flags what only makes sense from the inside. |
| ⚙️ | **ejecutor** — *the executor* | What happens Monday: order, dependencies, what is blocked on a decision nobody made. |
| ⚖️ | **presidente** — *the chairman* | Does not summarize. When two advisors contradict each other, it **decides which one is right, and why**. |

---

## 🔬 The finding that changed the design

At first all five ranked along a shared axis — "accuracy and insight" — and they **voted almost
identically**. Which makes sense: being the same model, they share a taste for long, structured
prose. The council returned unanimity, which is the same as returning one opinion with five
invoices attached.

The fix was giving **each advisor its own evaluation axis**. The contrarian ranks by how many
assumptions survive scrutiny; the executor, by what can be started soonest.

```mermaid
xychart-beta
    title "Spread across the five advisors' votes"
    x-axis ["Shared axis", "Per-advisor axis"]
    y-axis "Points of separation" 0 --> 4
    bar [3.4, 1.0]
```

With distinct axes there were **five different orderings**, and the gap between first and last
closed from 3.4 to 1.0 points: nobody wins by acclamation anymore. **Disagreement became
information.**

> [!IMPORTANT]
> An advisor added to `CONSEJO` without a matching entry in `CRITERIOS` votes with no axis of its
> own, and dilutes exactly this.

---

## 🚀 Setup

You need the [Claude Code CLI](https://claude.com/claude-code) installed and signed in, plus
[uv](https://docs.astral.sh/uv/) and Node.

```bash
git clone git@github.com:azulls1/council-claude.git
cd council-claude

uv sync                              # backend
cd frontend && npm install && cd ..  # frontend

./start.sh
```

Open **http://localhost:5173**. There is no `.env`, no key to obtain, no credits to buy.

---

## 🎛️ Configuration

<details>
<summary><b>Adding, removing or retuning advisors</b> — it all lives in <code>backend/config.py</code></summary>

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

The `modelo` field takes the form `cli/<model>[:<effort>]`, where effort is `low`, `medium`, `high`,
`xhigh` or `max`. You can mix models and effort levels across advisors if you want that diversity
stacked on top of the personas.

</details>

<details>
<summary><b>Where conversations are stored</b></summary>

<br>

In `~/.llm-council/conversaciones`, mode `700`. **Outside the repository tree, deliberately**: what
you submit to the council tends to be real work material, and a single `.gitignore` line is thin
protection for that. Here it cannot be published by accident, because git cannot see what lives
outside its tree.

</details>

<details>
<summary><b>What else changed from the original</b></summary>

<br>

- **`modelos.py` replaces `openrouter.py`.** It shells out to the Claude Code binary with tools
  disabled and `cwd` pointed at an empty temp directory — otherwise the CLI discovers the repo's own
  `CLAUDE.md` and the advisors start discussing the system instead of the problem.
- **Metadata is persisted.** The original returned `label_to_model` and the aggregate rankings
  through the API but never wrote them to disk, so reopening a conversation lost the
  de-anonymization and left "Response A" with no way to tell who that was.
- **The API binds to `127.0.0.1`.** It listened on `0.0.0.0` with no authentication whatsoever:
  anyone on the same network could read every stored conversation.
- **The conversation id is validated** against the shape of a `uuid4` before it is used to build a
  file path.
- **Rewritten interface**: inline icons, GFM tables, mermaid diagrams, an aggregate podium,
  highlighted challenges and per-conversation deep links.

</details>

---

## ⚠️ What this council is not

> [!WARNING]
> **Advisors have no tools.** They run in an empty directory with file, shell and network access
> disabled. They only read the text you send them: **they cannot verify facts or open documents.**
> Use subagents for that.

> [!CAUTION]
> **Prompts leave your machine.** Each advisor is a call to the Claude Code CLI, so whatever you
> submit travels to Anthropic — six times, once per member. This is not the place for material that
> cannot leave your organization.

> [!NOTE]
> **Check whatever the chairman claims about the deliberation itself.** It once reported that
> anonymization "failed 100%"; on review, **2 of 5** advisors had actually made explicit
> label-to-role attributions. The leak was real, but not total.

Rankings are parsed from free text, so the interface always shows **what the system interpreted**
below each evaluation — so you can see when it got it wrong.

---

## 🧱 Stack

`FastAPI` (port 8001) · `React` + `Vite` (port 5173) · `react-markdown` with `remark-gfm` and
`mermaid` · JSON storage · `uv` and `npm`.

---

## 📜 Credit and license

The three-stage design, the anonymized peer review and the original implementation are **Andrej
Karpathy's** — [karpathy/llm-council](https://github.com/karpathy/llm-council). His commit history
is preserved intact in this repository.

The upstream repository **carries no license**; this adaptation adds none either, and claims no
rights over that work.

His own warning applies here just as well: it was a weekend hack, it is offered as is, and the code
is there to be changed rather than maintained.

<div align="center">
<br>
<sub>Built with Claude Code · <a href="https://github.com/karpathy/llm-council">original idea by karpathy</a></sub>
</div>
