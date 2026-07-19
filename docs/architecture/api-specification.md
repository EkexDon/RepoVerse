# API Specification

Base path: `/v1`. JSON uses `camelCase`; timestamps are RFC 3339 UTC. OpenAPI is generated from NestJS DTO schemas and published at `/v1/openapi` outside production or behind authenticated documentation access.

## Conventions

- Session authentication uses secure, HTTP-only cookies; mutating calls require CSRF protection.
- Public endpoints return only published projections.
- Collection pagination uses opaque `cursor` and `limit` (default 24, max 100).
- Responses include `meta.requestId`, and aggregate views include `meta.asOf` and `meta.version`.
- Errors conform to `{ error: { code, message, details?, requestId } }`.

## Endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/me` | Session | Current account and preferences |
| `POST` | `/auth/github/start` | Public | Create OAuth PKCE/state transaction |
| `GET` | `/auth/github/callback` | Public | Validate callback and establish session |
| `DELETE` | `/connections/github` | Owner | Revoke connection and initiate erasure |
| `GET` | `/sync/status` | Owner | Current and recent sync jobs |
| `POST` | `/sync` | Owner | Request rate-limited manual sync |
| `GET` | `/profiles/:handle` | Public/owner | Published profile projection |
| `PATCH` | `/profiles/me` | Owner | Update profile visibility/settings |
| `GET` | `/profiles/:handle/universe` | Public/owner | Normalized galaxy scene model |
| `GET` | `/profiles/:handle/repositories` | Public/owner | Filtered repository projections |
| `GET` | `/profiles/:handle/repositories/:name` | Public/owner | Repository detail projection |
| `GET` | `/profiles/:handle/timeline` | Public/owner | Bounded activity buckets/events |
| `GET` | `/profiles/me/achievements` | Owner | Achievements and evidence projection |
| `PATCH` | `/repositories/:id/visibility` | Owner | Publish/hide repository |
| `POST` | `/shares` | Owner | Create/revoke unlisted share token |

## WebSocket events

Authenticated namespace `/realtime` uses socket session validation. Events are advisory only:

| Event | Payload |
| --- | --- |
| `sync.status.changed` | `jobId`, `state`, `stage`, `progress?`, `updatedAt` |
| `profile.aggregate.updated` | `profileId`, `version`, `updatedAt` |
| `achievement.earned` | `achievementCode`, `earnedAt` |

The client refetches authorized REST resources after receipt.

## Cache policy

Public projections: CDN cache with short `s-maxage` and `stale-while-revalidate`, keyed by profile visibility/version. Owner endpoints: private cache/no-store based on sensitivity. ETags use aggregate version; mutations invalidate profile/repository tags after the transaction commits.

## Error codes

`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_FAILED`, `OAUTH_STATE_INVALID`, `CONNECTION_REVOKED`, `SYNC_IN_PROGRESS`, `RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, `VISIBILITY_CONFLICT`, and `INTERNAL_ERROR`. Provider errors are normalized and never expose token, upstream body, or private resource names to an unauthorized caller.
