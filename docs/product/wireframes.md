# Text Wireframes

## Landing — desktop

```text
[Wordmark]                                    [Explore] [Sign in]

                    BUILD. EXPLORE. COMPARE. VISUALIZE.
              A living universe for the work you have shipped.
                         [ Enter Universe ]

                     animated particle field / 2D fallback

             GitHub-powered • Privacy-controlled • Accessible
```

## Onboarding sync

```text
[Back]  CONNECT YOUR UNIVERSE                         [Account]

GitHub connection confirmed
[✓] Profile and public repositories
[•] Repository activity                 63%  ▬▬▬▬▬▬▬▬░░░
[ ] Building your galaxy

You can close this page. We will keep syncing securely.
[Manage visibility]                              [Open when ready]
```

## Universe — desktop

```text
[Logo] [Universe] [Repositories] [Timeline]              [Search] [Settings]

  filters ┌──────────────── interactive repository galaxy ────────────────┐
  language │          * commits        ○ selected planet                  │
  activity │       o repository   · pull request asteroid                 │
           └──────────────────────────────────────────────────────────────┘

 [Selected repository preview: activity, language, health] [Explore →]
```

## Repository detail — desktop

```text
[← Universe]  owner / repository                            [GitHub ↗] [Share]

[hero planet]   Description and README preview
                Activity pulse  Languages  Latest release  Health signals

[Timeline chart]              [Branches] [Contributors] [Open issues]
```

## Mobile universe

```text
[Logo] [Search] [Menu]

             touch-first galaxy canvas

[Bottom sheet: selected repo]
name • language • recent activity
[Explore repository]

[Galaxy] [Repos] [Timeline] [Profile]
```

## Required states

| State | Treatment |
| --- | --- |
| Loading | Skeleton panels plus static/star field; never fake progress |
| Empty | Explain no eligible public data; offer resync/settings/GitHub link |
| Consent | Clearly enumerate scope, storage, visibility, deletion action |
| Rate limited | Preserve existing data; name next retry window and allow notification |
| Partial sync | Show completed stages and unavailable sections without blocking access |
| Error | Human summary, request ID, retry action, source-link fallback |
| No WebGL | Semantic repository list/map with same navigation and data |
