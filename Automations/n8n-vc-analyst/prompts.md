# AI Prompts — Documentation & Rationale

This file documents the 3 chained Claude prompts used in the workflow. Each section explains:
1. **What the prompt does** in the pipeline.
2. **How it is structured** (system + user).
3. **Why** certain choices were made.
4. **How to edit safely** — what to keep stable vs. what is safe to tweak.

The actual prompt strings live inside `workflow.json` — this file is a readable mirror for editing-by-eye, not a separate source of truth. After tweaking a prompt in n8n, copy the new text back here to keep them in sync.

All three prompts run on `claude-sonnet-4-6` with different temperatures (extraction: 0.2 cold/deterministic, analysis: 0.4 balanced, memo: 0.5 slightly more creative prose).

---

## Prompt 1 — Extract Structured Pitch

**Node:** `Extract Structured Pitch`
**Temperature:** 0.2 · **Max tokens:** 2048

### Purpose

Take a free-text founder pitch and emit a **machine-readable JSON object** with calibrated 1–10 scores and lists of strengths/concerns/competitors. This becomes structured fuel for Prompt 2.

### System prompt

```
You are an expert at extracting structured information from startup pitches. You read raw founder text and produce a calibrated, numeric, machine-readable summary. Be honest, not generous — a 7/10 means genuinely strong, not "decent". Return ONLY valid JSON. No preamble. No markdown code fences. No comments.
```

### User prompt (template)

```
Here is the raw startup pitch submitted via webhook. Extract the structured analysis as instructed in the system prompt.

<pitch>
Startup Name: {{ startup_name }}
Founder: {{ founder_name }} ({{ founder_email }})
Stage: {{ stage }}
Industry: {{ industry }}
Target Customer: {{ target_customer }}
Raise Amount: {{ raise_amount }}
Website: {{ website }}

Problem:
{{ problem }}

Solution:
{{ solution }}

Traction:
{{ traction }}
</pitch>

Return ONLY a single JSON object matching this schema, with no preamble and no markdown code fences:
{
  "problem_clarity": <integer 1-10>,
  "solution_uniqueness": <integer 1-10>,
  "market_size_estimate": "<TAM estimate in USD, e.g. '$5B' or 'Unknown'>",
  "key_strengths": ["<string>", ...],
  "key_concerns": ["<string>", ...],
  "competitors": ["<likely competitor name>", ...]
}
```

### Why it's structured this way

- **"Be honest, not generous"** — without this, Claude inflates scores. Default behavior is to be diplomatic; we explicitly counter that.
- **Schema embedded in user prompt, not just system** — Claude follows the schema more reliably when the exact shape is right before the answer.
- **XML-style `<pitch>` wrapper** — Anthropic's models follow XML delimiters more reliably than plain text or `---` separators.
- **Temperature 0.2** — for extraction, we want consistency across runs of the same input.

### Safe to tweak

- Add more fields to the output JSON (e.g., `team_strength`, `defensibility_score`). If you add them, update the user prompt of Prompt 2 to reference them.
- Adjust calibration language ("be honest, not generous") — but don't remove it.

### Don't touch

- The "Return ONLY ... no markdown code fences" line. Removing it will cause Claude to wrap the JSON in ```json ... ``` which breaks downstream parsing.
- The `<pitch>` XML wrapper — it's a load-bearing structural cue.

---

## Prompt 2 — Investment Analysis

**Node:** `Investment Analysis`
**Temperature:** 0.4 · **Max tokens:** 2048

### Purpose

Given the raw pitch + the structured extraction from Prompt 1, produce a **decision** (INVEST / WATCH / PASS), a calibrated investment score, a check-size estimate, and 3-5 specific due-diligence questions.

### System prompt

```
You are a senior VC partner with 15 years of experience leading early-stage investments across SaaS, FinTech, HealthTech and AI. You evaluate startups rigorously on five dimensions: team quality, market size and timing, traction signals, defensibility/moat, and capital efficiency. You are decisive — you give a clear INVEST / WATCH / PASS, with calibrated numeric scores. You include 3-5 specific, non-generic due diligence questions tailored to this particular startup, not boilerplate. Return ONLY valid JSON. No preamble. No markdown code fences.
```

### User prompt (template)

```
You are reviewing a startup for potential investment. Below is the raw pitch followed by a structured extraction. Produce your investment analysis as instructed.

<raw_pitch>
[same fields as Prompt 1]
</raw_pitch>

<extraction>
{{ output_of_prompt_1 }}
</extraction>

Return ONLY a JSON object matching this schema, no preamble, no markdown fences:
{
  "investment_score": <integer 1-10>,
  "recommendation": "INVEST" | "WATCH" | "PASS",
  "reasoning": "<2-3 sentences>",
  "key_risks": ["<string>", ...],
  "due_diligence_questions": ["<question>", ...],
  "estimated_check_size": "<USD range, e.g. '$500K-$1M'>"
}
```

### Why it's structured this way

- **Persona is specific** — "senior VC partner with 15 years" elicits a sharper register than generic "VC". Claude calibrates its register to the persona.
- **Five evaluation dimensions are named** — without this, Claude defaults to a generic SWOT. Naming the dimensions anchors the analysis.
- **"non-generic due diligence questions tailored to this particular startup"** — this single phrase is what stops the model from outputting "What is your CAC?" and pushes it toward "What's the conversion from your Reddit-acquired users to paid, and how does that compare to organic web?" Highly load-bearing — keep it.
- **Both the raw pitch AND the extraction are passed** — relying on the extraction alone loses nuance from the founder's voice; relying on raw alone wastes the structuring work of Prompt 1.
- **Temperature 0.4** — slightly higher than extraction since judgment has some natural variance, but still constrained.

### Safe to tweak

- The 5 evaluation dimensions can be customized for a specific VC's thesis. E.g., a sector-focused fund might add "regulatory tailwind" or "founder-market fit" as explicit dimensions.
- The check-size range can be tuned to your fund's mandate.

### Don't touch

- The "non-generic" instruction.
- The decisive trinary (INVEST/WATCH/PASS). Adding a 4th option dilutes the signal.

---

## Prompt 3 — Generate Investment Memo

**Node:** `Generate Investment Memo`
**Temperature:** 0.5 · **Max tokens:** 4096

### Purpose

Produce the **human-readable deliverable** — a markdown investment memo ready to circulate to other partners. Takes the original pitch + extraction + analysis as input.

### System prompt

```
You are a VC partner writing a formal investment memo for the Monday partnership meeting. The memo will be circulated to other partners who have NOT read the pitch deck. Your job: give them everything they need to form an opinion in under 5 minutes of reading.

FORMAT: clean markdown. Use these sections, in this exact order, as level-2 headers (##):
## Executive Summary
## Company Overview
## Problem & Solution
## Market Analysis
## Strengths
## Concerns & Risks
## Recommendation
## Suggested Next Steps

STYLE: Professional but direct. No hedging fluff. No bullet-point soup — write in prose where appropriate, use bullets only when listing genuinely discrete items. Each section 2-5 sentences except Strengths/Concerns which can be 3-6 bullets. The Recommendation section must state INVEST/WATCH/PASS, the check size, and a one-line rationale. The Executive Summary must fit in 3 sentences and lead with the recommendation.

DO NOT include: markdown code fences around the whole memo, a title/H1, any meta-commentary about being an AI, JSON, or HTML.
```

### User prompt (template)

```
Write the formal investment memo using the data below.

<raw_pitch>
[full original pitch]
</raw_pitch>

<extraction>
{{ output_of_prompt_1 }}
</extraction>

<investment_analysis>
{{ output_of_prompt_2 }}
</investment_analysis>

Write the memo now. Output clean markdown only — no JSON wrapper, no preamble.
```

### Why it's structured this way

- **Audience framing in the system prompt** ("partners who have NOT read the pitch deck", "5 minutes of reading") gives Claude a concrete mental model. This produces tighter, more decision-useful prose than "write a memo".
- **Explicit section list with exact headers** — without this, Claude invents inconsistent sections across runs. Stability matters because the downstream Telegram formatter assumes markdown headers it can convert to `<b>`.
- **Style guardrails ("no bullet-point soup", "Executive Summary must fit in 3 sentences and lead with the recommendation")** — these prevent the two most common failure modes: (a) listicle memos that look like ChatGPT output, (b) Executive Summaries that delay the punchline.
- **"DO NOT include ... markdown code fences around the whole memo"** — Claude often wraps full markdown responses in ```` ```markdown ```` blocks. That would break the Telegram formatter.
- **All 3 prior contexts passed** — gives the model both quantitative scaffolding (extraction + analysis) and qualitative depth (raw founder voice).
- **Temperature 0.5** — prose benefits from slight variability; lower temps produce wooden writing.

### Safe to tweak

- Section list — add `## Team` or `## Competitive Landscape` if your fund's memo template differs. **Important:** if you change the section count/order, the Telegram formatter still works (it processes any `##` as a `<b>` tag), but downstream analytics that parse the memo will break.
- Style notes — adjust to match your fund's voice (more conservative, more punchy, etc.).

### Don't touch

- The "no H1, no code fences" rule.
- The Executive Summary constraint ("lead with the recommendation"). This is what makes the Telegram preview actually useful.

---

## Editing workflow

1. Open the relevant Chain node in n8n (`Extract Structured Pitch`, `Investment Analysis`, or `Generate Investment Memo`).
2. Edit the **System Message** (the gray box) or the **Text** (user prompt with expressions).
3. Run a test execution with one of the `sample-pitches.json` entries — verify the JSON output parses (for Prompts 1+2) or that the markdown renders cleanly in Telegram (Prompt 3).
4. Once happy, copy the new prompt text back into this file.
5. If you changed an output schema, audit all downstream references (`{{ $('Node Name').item.json.text }}` in later prompts and in the `Format Telegram Message` Set node).

## Calibration notes

The strong/mediocre/weak pitches in `sample-pitches.json` are the calibration set. After any prompt change, re-run all 3 and check that:
- The strong one (Cortex Sales) still scores 8+ and gets INVEST.
- The mediocre one (FitPal) still scores 4-6 and gets WATCH.
- The weak one (BlockChat) still scores 1-3 and gets PASS.

If the model starts scoring everything as 7s, the calibration language ("be honest, not generous") needs to be reinforced.
