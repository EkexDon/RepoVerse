# Performance Strategy

## Experience budgets

| Metric | Target |
| --- | --- |
| LCP (public landing/profile) | ≤ 2.5s at p75 on representative mobile |
| INP | ≤ 200ms at p75 |
| CLS | ≤ 0.1 |
| Initial JS excluding 3D | ≤ 180KB gzip target, measured per route |
| 3D scene activation | Lazy-loaded after semantic shell; ≤ 2s on supported median hardware |
| Scene frame time | 16.7ms high tier; 33ms low tier; adaptive degradation |
| API public reads | p95 ≤ 300ms from warm aggregate/cache |

## Rendering approach

Server-render content, controls, metadata, and fallback map. Dynamically import React Three Fiber and post-processing only after intent/idle policy. Scene uses instanced meshes, texture atlases, bounded particle pools, frustum culling, level-of-detail, demand rendering when idle, and single RAF ownership. Avoid per-object React reconciliation and CPU physics for decorative motion.

## Adaptive quality

Detect capabilities conservatively using frame-time sampling and user preference, not device labels alone. Start medium, downgrade under sustained frame pressure, persist user choice, and never repeatedly switch quality. Low-power/reduced-motion selects minimal effects. Canvas failure routes directly to semantic 2D with no error loop.

## Network and data

- Edge-cache public profile projections with ETag and stale-while-revalidate.
- Return aggregate scene models, not raw event history; paginate/detail-on-demand.
- Preload only current route critical assets; responsive image formats and compressed fonts.
- Use HTTP caching for immutable hashed assets; code-split scene, charts, and optional sound.
- Cache GitHub imports server-side; no client calls to GitHub.

## Measurement and gates

Instrument web vitals, route JS cost, WebGL initialization/error/fps quality, API latency/cache hit, sync duration, and query payload size. CI enforces bundle diff thresholds and Lighthouse accessibility/performance regression guardrails on representative routes. Test low-end mobile, throttled network, keyboard-only, reduced motion, and no-WebGL paths before release.
