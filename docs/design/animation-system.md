# Animation System

## Motion principles

Motion communicates focus, causality, and spatial continuity. It must never delay a task, conceal a state change, or be required to understand data.

## Timing and springs

| Use | Duration / preset |
| --- | --- |
| Hover and focus | 120–180ms, ease-out |
| Panel/dialog transition | 180–280ms, `gentle` spring |
| Navigation/page transition | 280–450ms, `smooth` spring |
| Camera transition | 600–1200ms based on distance, interruptible |
| Milestone event | 500–900ms; once, never loops |

Use named presets: `snappy` (small controls), `gentle` (panels), `smooth` (navigation), `massive` (camera). Animate transform/opacity only for normal UI. Never animate layout measurements on every pointer move.

## Scene grammar

- Repository planets scale by logarithmic composite activity and are capped to prevent dominance.
- Commit stars emit in bounded bursts; a 30-day aggregate replaces individual particles at distance.
- Inactive repositories cool toward desaturated materials; never become inaccessible or unreadable.
- Camera zoom originates from explicit user selection, is cancellable via Escape, and preserves a stable return position.
- Cursor gravity is visual-only: it does not mutate data positions or interfere with clicks.

## Budgets and quality tiers

| Tier | Scene budget |
| --- | --- |
| High | 2k instanced stars, bloom, HDR environment, 60fps target |
| Medium | 750 stars, restrained bloom, standard materials |
| Low | 200 stars, no post-processing, fixed camera assistance |
| Fallback | Semantic 2D map/list, no canvas dependency |

Cap concurrent particle bursts, dispose scene resources on route exit, and dynamically import the 3D scene after shell content is interactive.

## Accessibility and input

- Honor `prefers-reduced-motion`: no camera flights, particles, parallax, tilt, autoplay, or count-up; use instant state changes.
- Provide pause scene effects, mute sound, and quality controls.
- Every scene action has keyboard and touch controls in HTML.
- Gyroscope and haptics are explicit per-session opt-ins; request only after user gesture.
- Do not use flashing above 3Hz or strobing effects.

## Scroll and transition rules

Use spatial transitions only between related contexts. Browser back restores scroll, selected repository, and camera state. Page loads and errors use stable fades; navigation remains available throughout.
