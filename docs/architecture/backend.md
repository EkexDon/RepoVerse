# Backend Architecture

## Services

```text
Browser → Next.js web → NestJS API → PostgreSQL
                              ├── Redis (cache, rate-limit, queues)
                              ├── Worker (GitHub sync, aggregates, achievements, AI)
                              ├── GitHub GraphQL/REST + webhooks
                              └── Object storage (approved snapshots/assets only)
```

Deploy API and worker independently. PostgreSQL is source of truth; Redis is disposable. All external calls occur in workers or controlled provider modules, not request handlers.

## NestJS modules

| Module | Responsibility |
| --- | --- |
| `identity` | sessions, users, OAuth initiation/callback, authorization |
| `profiles` | public projections, ownership and visibility |
| `repositories` | repository and detail read models |
| `activity` | timeline and aggregate read models |
| `providers` | provider-neutral interfaces; GitHub implementation |
| `sync` | jobs, cursors, job status, webhook intake |
| `achievements` | versioned rule evaluation and evidence |
| `insights` | post-v1 AI analysis orchestration |
| `realtime` | authenticated invalidation/status events |
| `audit` | immutable security/consent audit records |

## Request path

1. Validate input with schema DTOs; reject unknown fields for mutations.
2. Resolve session then resource policy; public endpoints resolve only projections.
3. Read aggregate views, apply cursor pagination, set cache policy/ETag.
4. Serialize against versioned API contract; log structured outcome without secrets.

## Async path

A sync request writes `sync_job` then queues work by connection. Worker obtains a Redis lease, loads/decrypts the provider token, fetches a page, persists idempotently, checkpoints cursor, and enqueues aggregate rebuilding. Completion increments a profile aggregate version and emits a narrow status event. Failures use categorized exponential retry; exhausted jobs move to a dead-letter queue with operator alerting.

## Authorization

Resource policy is explicit: `owner`, `public_viewer`, `unlisted_viewer`, and future `organization_member`. API handlers ask policy services; they never infer access from client-supplied handles. Admin/operator access is separate, audited, and least-privileged.

## Reliability contracts

- Webhook deliveries are signature-verified, deduplicated, and acknowledged quickly before enqueueing.
- Provider writes and database mutations use idempotency keys.
- All timestamps are UTC; provider IDs are immutable external keys.
- Read APIs degrade to last successful aggregate with freshness metadata during provider outages.
