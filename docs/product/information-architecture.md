# Information Architecture

## Route map

| Route | Audience | Purpose |
| --- | --- | --- |
| `/` | Public | Landing, value proposition, entry point |
| `/login` | Public | OAuth initiation and policy context |
| `/onboarding/sync` | Authenticated | Consent recap and sync status |
| `/u/[handle]` | Public / owner | Shareable public profile universe |
| `/u/[handle]/repositories` | Public / owner | Filterable accessible repository index |
| `/u/[handle]/repositories/[repo]` | Public / owner | Repository story and health detail |
| `/u/[handle]/timeline` | Public / owner | Activity time machine and events |
| `/app` | Owner | Private command center / redirect to own universe |
| `/app/settings` | Owner | Connections, visibility, data controls, preferences |
| `/app/achievements` | Owner | Earned and available achievements |
| `/explore` | Public, deferred | Public-profile discovery |
| `/compare` | Deferred | Consent-based developer comparison |
| `/insights` | Deferred | AI insight workspace |

## Navigation model

- **Global:** wordmark, universe switcher, command palette, preferences, account.
- **Universe:** galaxy, repositories, timeline, achievements; selected repository opens a contextual rail.
- **Repository:** overview, activity, branches, contributors, releases, README; preserve a return-to-universe affordance.
- **Settings:** connection, visibility, data, notifications, accessibility, appearance.

## Content hierarchy

1. Identity and current activity establish whose universe the viewer sees.
2. Spatial repository exploration is the primary experience.
3. Repository detail provides evidence and GitHub source links.
4. Timeline explains change over time.
5. Achievements add optional motivation without obscuring raw activity.

## Visibility rules

- Public routes return only the profile projection explicitly published by the owner.
- Owners receive private management data only through authenticated `/app` routes.
- Unlisted profiles require an opaque share token; hidden repositories never enter public aggregates.
- Search/discovery is opt-in and deferred from v1.
