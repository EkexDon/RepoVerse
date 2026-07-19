# GitHub Synchronization Strategy

## OAuth and scopes

Use GitHub OAuth with PKCE and verified state. Start with least privilege: `read:user`, `user:email`, and public repository metadata. Request private repository or organization read scopes only through a separate, explicit upgrade flow after those features exist. Explain each scope, visibility default, and deletion path before redirect.

Tokens are encrypted using envelope encryption, decrypted only in worker memory, redacted from logs, and revoked/deleted on disconnect. GitHub client secrets and encryption keys are environment-managed secrets.

## Data sources

| Data | Primary source | Cadence |
| --- | --- | --- |
| Profile, repos, languages, branches, releases | GraphQL where available; REST for gaps | Initial + incremental |
| Contributions | GraphQL contribution calendar | Initial then daily |
| PRs/issues | GraphQL connections; REST details when needed | Initial bounded history + webhook/periodic |
| Commit activity / stats | REST statistics or Git data, subject to availability | Bounded, aggregated |
| Changes | Webhooks plus cursor reconciliation | Near-real-time + scheduled |

Never assume additions/deletions or commit authorship is available for every repository. Views label unavailable data instead of estimating silently.

## Job sequence

1. Create an idempotent initial sync job after OAuth.
2. Fetch identity and repository inventory, saving a cursor/checkpoint after each page.
3. Import only eligible repositories based on consent and visibility policy.
4. Fetch bounded detail/activity windows, write normalized data, then rebuild aggregates.
5. Mark job complete only when aggregate version advances; emit status event.
6. Schedule reconciliation: active profiles daily, inactive profiles weekly, configurable per plan.

## Rate limits and failure handling

Maintain provider budget in Redis keyed by token/app installation. Read GitHub rate-limit headers, reserve capacity for critical identity/sync actions, batch GraphQL requests, and use conditional requests where supported. On exhaustion, schedule at reset plus jitter; do not retry aggressively. Categorize failure as authorization, transient provider, rate limit, validation, or internal. Exponential retries stop after a finite policy; dead-letter records preserve sanitized diagnostics and require operator or user action.

## Webhooks

Verify HMAC signature, event type, delivery ID, and payload size. Persist delivery ID before enqueueing to deduplicate. Acknowledge rapidly; workers perform fetch/reconciliation. Webhooks accelerate updates but do not replace scheduled reconciliation and cursor-based recovery.

## Visibility and retention

Private repositories remain private by default and are excluded from public aggregates. A user selects publication at repository level. On scope downgrade/revocation, stop affected jobs immediately and remove no-longer-authorized projections. See the database retention policy for raw/aggregate lifecycle.
