# AI Integration Strategy

AI is post-v1 and opt-in. It augments a developer's own story; it does not score employability, infer sensitive traits, or make authoritative claims about code quality.

## Eligible inputs

- Public repository metadata, selected README/documentation, declared languages, and precomputed activity aggregates.
- Private repository material only after separate explicit opt-in, with clear scope and revocation behavior.
- No secrets, OAuth tokens, issue/private discussion bodies, or unapproved source files enter prompts.

## Pipeline

1. User requests analysis or enables a repository insight setting.
2. API snapshots eligible normalized inputs and policy/version into an `insight` job.
3. Worker sanitizes inputs, applies size limits, and sends a narrowly scoped task to the configured model provider.
4. Validate structured response against schema: summary, technologies, architecture hypotheses, confidence, limitations, recommendations, and source references.
5. Store output with model/prompt/input snapshot versions and surface it as a dated, dismissible draft.

## Product safeguards

- Display provenance, source scope, generation date, confidence, and an explicit "may be inaccurate" affordance.
- Never fabricate line-level facts. Low-confidence/insufficient-input outputs say so.
- Let users delete insights, disable future analysis, and export stored results.
- Do not train models on user data unless separately contracted and consented.

## Cost and reliability

Deduplicate by repository snapshot hash and analysis version; cache successful result within its freshness window. Enforce per-user quota, token caps, worker concurrency, monthly spend alarms, and kill switch. Model errors degrade to manual repository views and retain no partial unsafe output. Evaluate quality with consented curated fixtures, schema-validity rate, factual-review sampling, and user correction feedback—not opaque engagement alone.
