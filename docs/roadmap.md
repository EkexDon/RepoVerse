# Delivery Roadmap

Each milestone ends with a working, demonstrated vertical slice. Features behind a milestone are not started until its exit criteria are met.

## M0 — Blueprint approval

**Outcome:** Product decisions, visual language, architecture boundaries, privacy model, and measurable budgets are accepted.

**Exit criteria:** This documentation set is reviewed; v1 scope is locked; design tokens, API resource list, data-retention policy, and GitHub scope policy have owners.

## M1 — Cinematic foundation

**Outcome:** Deployable monorepo with web/API/worker skeleton, CI, tokens, accessible landing, deterministic mock galaxy, and 2D fallback.

**Exit criteria:** Landing passes baseline accessibility/performance budgets; mock universe supports keyboard/touch selection; preview environment and observability exist.

## M2 — Connected universe MVP

**Outcome:** GitHub OAuth, encrypted connection storage, initial/incremental sync, aggregate builders, owner command center, and profile galaxy from real persisted data.

**Exit criteria:** Consent, token revocation, rate-limit backoff, job status, and data deletion flows are tested. A connected user reaches a data-backed universe within target time without WebGL dependency.

## M3 — Shareable project story

**Outcome:** Public profile projection, repository detail, timeline/time machine, visibility controls, share links, and evidence-backed basic achievements.

**Exit criteria:** Public/private policy tests pass; share links cannot disclose hidden data; repository and timeline use aggregate read models; owner can publish/unpublish independently.

## M4 — Intelligence and discovery

**Outcome:** Opt-in AI summaries, bounded comparison prototype, profile discovery, operational hardening, and product analytics.

**Exit criteria:** AI provenance/consent/cost controls pass review; comparison uses consented public projections and avoids universal scoring; load, security, and recovery drills meet targets.

## M5 — Expansion

**Outcome:** Organization support, provider adapters, monetization experiments, and optional isolated mini-game launch.

**Exit criteria:** Tenant isolation and billing/privacy reviews pass; provider abstraction supports a second source without contaminating GitHub contracts; game integrity and moderation controls are proven.

## Sequencing rules

- Build the 2D semantic model before the 3D enhancement.
- Build aggregates before analytics visuals.
- Build visibility and deletion before sharing/discovery.
- Ship AI only after source scope, policy, and cost controls are observable.
- Treat comparison, rankings, and games as separate trust/safety launches.
