# GitForge PRD

## Positioning

GitForge is the interactive operating system for a developer's career: a cinematic, shareable universe that makes GitHub history tangible rather than presenting another statistics dashboard.

## Problem and opportunity

GitHub exposes valuable activity but makes narrative, momentum, and project value hard to perceive. Developers need a distinctive way to explore their work, communicate it to peers or recruiters, and identify what to build next without surrendering privacy or waiting on opaque analytics.

## Product goals

- Turn a connected GitHub profile into an explorable universe in under two minutes.
- Make repository activity understandable through spatial, accessible visual language.
- Provide a compelling public profile users want to share.
- Keep sync transparent, permissioned, resilient, and rate-limit aware.
- Preserve a functional experience without WebGL, sound, or motion.

## Non-goals for v1

- Replace GitHub project management, code review, or CI.
- Analyze private source code by default.
- Rank developers globally or declare a universal "best" developer.
- Ship real-time multiplayer, payments, organizations, or mini-games.

## V1 scope

- Landing and authenticated GitHub OAuth onboarding.
- Initial/incremental GitHub import with visible progress.
- Public developer profile and repository galaxy.
- Repository detail, activity timeline, basic achievements, share controls.
- Server-side aggregates for repository, contribution, language, and activity views.

## Later scope

AI insights, comparisons, discovery, social features, organization workspaces, provider expansion, and mini-games require validated retention, consent, cost, and moderation plans.

## Success metrics

- **Activation:** 60% of OAuth completions reach a generated universe.
- **Time to value:** median profile-ready time under 120 seconds after consent.
- **Engagement:** 35% of activated users explore a repository detail in their first session.
- **Sharing:** 15% of activated users create or copy a public profile link.
- **Reliability:** 99% successful initial sync jobs excluding revoked/invalid tokens.
- **Quality:** Core Web Vitals meet "good" on supported devices; WCAG 2.2 AA on the 2D experience.

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| GitHub rate limits | Cursor-based incremental sync, Redis budgets, backoff, cached aggregates |
| WebGL exclusion | First-class 2D galaxy/map fallback and reduced-effects quality tiers |
| Misleading metrics | Label data sources/time ranges; avoid composite scores in v1 |
| Private-data exposure | Explicit opt-in, default-private storage, scoped public projections |
| AI cost or hallucination | Post-v1 asynchronous structured outputs with provenance and review states |

## V1 acceptance criteria

- A user can connect GitHub, understand requested permissions, and cancel safely.
- Sync status communicates queued, running, partial, complete, retrying, and failed states.
- A generated profile renders repositories from persisted data, with keyboard-accessible repository selection.
- A repository detail exposes README link/content policy, activity, languages, branches, releases, and health signals where available.
- A user can control whether a profile and each repository is public.
- Deleting the connection removes tokens immediately and schedules data erasure.
