# Database Schema

PostgreSQL with Prisma owns normalized provider data and query-optimized read models. UUID primary keys are internal; `(provider, external_id)` pairs are unique. Store provider timestamps in UTC and retain source URLs/identifiers for traceability.

## Core entities

| Model | Key fields / relations |
| --- | --- |
| `user` | `id`, created/deleted timestamps; one or more identities |
| `identity` | user, provider, external user ID, login, avatar; unique provider/external ID |
| `oauth_connection` | identity, encrypted access/refresh token, scopes, status, token expiry; never publicly queried |
| `profile` | identity, handle, display fields, public/unlisted status, aggregate version |
| `profile_visibility` | profile, per-field/public-repository policy, share token hash |
| `organization` | provider identity, name, owner profile linkage |
| `repository` | provider repo ID, owner identity, name, URL, privacy, archived/fork flags, default branch, timestamps |
| `repository_visibility` | repository, profile, publish state, override policy |
| `repository_language` | repository, language, byte count, snapshot time |
| `branch` | repository, provider branch ID/name, protected/default flags |
| `pull_request` / `issue` | repository, provider ID, state, author, timestamps, linked metadata |
| `release` | repository, provider ID, tag, published time |
| `contribution_day` | profile, UTC date, count; unique profile/date |
| `commit_aggregate` | repository/profile, UTC bucket, count, additions/deletions if available |
| `repository_snapshot` | repository, captured aggregate metrics/version for time machine |
| `profile_aggregate` | profile, current computed totals, language/activity projections, version |
| `sync_job` | connection, kind, state, cursor/checkpoint, attempts, error category, timestamps |
| `sync_cursor` | connection/resource, provider cursor, last successful sync timestamp |
| `achievement` | code, rule version, metadata |
| `earned_achievement` | profile, achievement, evidence JSON, earned time, visibility |
| `insight` | post-v1 profile/repository, model/version, structured output, source snapshot version, status |
| `comparison` | post-v1 requester, participants, consent/version, projection snapshot |
| `audit_event` | actor, action, target, request ID, metadata allowlist, immutable timestamp |

## Constraints and indexes

- Unique: provider/external IDs; repository/provider ID; contribution day `(profile_id, day)`; aggregate bucket `(repository_id, bucket_start, granularity)`; webhook delivery ID.
- Index public reads by `profile.handle`, `profile.visibility`, `repository.profile_id + publish state`, and `profile_aggregate.updated_at`.
- Index timeline range reads by `(profile_id, day DESC)` and `(repository_id, bucket_start DESC)`.
- Index worker claims by `sync_job(state, scheduled_at)` and `sync_cursor(connection_id, resource)`.
- Partition high-volume `commit_aggregate` by monthly `bucket_start` once scale warrants it; raw commit retention is optional and must not be required for product reads.

## Retention and deletion

OAuth token ciphertext is removed immediately on disconnect. Provider metadata is retained only while an account is active or a public profile remains published under documented consent. Raw commit-level data, if enabled, expires after 90 days following aggregation; daily/monthly aggregates remain until deletion. Deletion requests tombstone public routes immediately, purge queued work, delete primary data within 30 days, and retain minimized security audit records only as legally required.

## Read model invariant

Universe, charts, ranking, and public profile APIs read `profile_aggregate`, `repository_snapshot`, and bounded aggregates. They do not scan raw commits or call GitHub on request paths.
