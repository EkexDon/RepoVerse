# Deployment and Monitoring

## Environments

| Environment | Purpose | Data policy |
| --- | --- | --- |
| Local | Development and deterministic fixtures | No production tokens/data |
| Preview | PR validation | Synthetic or isolated test accounts |
| Staging | End-to-end integration and migration rehearsal | Sanitized/test data only |
| Production | User traffic | Encrypted production data, least privilege |

Web deploys to Vercel or equivalent edge-capable platform. API and worker deploy as independent container services to a managed runtime. PostgreSQL, Redis, and object storage are managed services in a single primary region initially.

## Delivery pipeline

1. Lint, TypeScript, unit tests, and dependency/security scans.
2. Build web/API/worker and publish immutable images/artifacts.
3. Run contract, migration, integration, accessibility, and deterministic visual checks in preview/staging.
4. Require migration compatibility review and feature-flag protection for schema-dependent features.
5. Progressive production rollout; monitor error, latency, and sync metrics; rollback artifact or disable flag.

Migrations are forward-compatible, idempotent, backed up before production apply, and performed separately from destructive cleanup. Never run irreversible data deletion in application deployment hooks.

## Observability

Use structured JSON logs with `requestId`, `traceId`, service, operation, result, duration, and sanitized provider error category. Propagate OpenTelemetry traces from web/API to jobs. Collect:

- API: request rate, p50/p95/p99 latency, 4xx/5xx, auth failures.
- Worker: queue age, active/retry/dead-letter jobs, sync duration/outcome, provider rate-limit budget.
- Data: aggregate freshness, migration duration, connection errors.
- Client: Core Web Vitals, WebGL/fallback usage, JS errors, scene quality selection.
- Business: OAuth completion, activation, profile publication, share actions.

## Alerts and response

Page on sustained API 5xx, database availability, queue backlog past SLA, token-decryption failures, webhook signature failures spike, or backup failure. Ticket on rising client errors, slow sync, degraded Web Vitals, and cost thresholds. Runbooks cover provider outage, rate-limit exhaustion, OAuth incident, failed migration, leaked secret response, and data deletion request.

## Resilience and backup

Perform encrypted automated database backups with point-in-time recovery, quarterly restore drills, Redis treated as rebuildable, and versioned object storage lifecycle rules. Define RPO/RTO before launch; initial target is RPO ≤ 24h and RTO ≤ 4h, refined after load testing.
