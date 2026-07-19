# Gamification and Mini-Games

## Principles

- Celebrate durable work; never equate worth with raw volume.
- Derive awards from verifiable aggregates, not client claims.
- Let owners hide achievements; do not expose private repository activity.
- Use seasonality sparingly and avoid manipulative streak loss mechanics.

## V1 achievements

| Achievement | Rule | Visibility |
| --- | --- | --- |
| First Commit | First imported authored commit | Owner default |
| Repository Creator | First owned repository | Public opt-in |
| Bug Hunter | Merged PR with linked issue, when data exists | Owner default |
| Documentation Hero | Repository with documentation signal and release | Owner default |
| Weekend Warrior | Activity across four distinct weekends | Owner default |
| Century | 100 qualifying active days | Owner default |

Rules are versioned, evaluated by background workers, and store evidence references plus evaluation time. Deleted/hidden source activity revokes or hides corresponding public evidence.

## Levels and notifications

Experience is a transparent count of earned achievements, not a behavioral ranking. Notify only on meaningful unlocks, batch notifications within 24 hours, and respect per-channel opt-out.

## Anti-gaming

- Rate-limit evaluation and deduplicate GitHub deliveries.
- Require persisted provider evidence for every unlock.
- Do not award for generated commits, forks, or metadata changes alone unless a future rule explicitly says so.
- Never use achievements in comparison verdicts.

## Post-v1 mini-game plugin contract

A game receives a signed read-only `PlayerProfileProjection`, deterministic seed, input events, and an achievement event sink. The server verifies score submissions, enforces versioned rules, and stores replay metadata when leaderboards exist. Games run in isolated lazy-loaded bundles with strict CPU/GPU, asset-size, and network budgets. First candidate: **Commit Dodger**, a short accessibility-reviewed avoidance game with no leaderboard until integrity controls are proven.
