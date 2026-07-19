# Frontend Architecture

## Platform and boundaries

The web client is Next.js App Router with strict TypeScript. Server Components own route shells, SEO metadata, and public initial data; Client Components own interaction, WebGL, local preferences, and live sync state. No GitHub token is ever exposed to the browser.

```text
apps/web
  app/                 routes, layouts, route-level loading/error UI
  features/            universe, repository, timeline, auth, settings
  components/          shared semantic UI primitives
  lib/                 API client, formatting, feature flags
  stores/              ephemeral scene/preferences Zustand stores
  styles/              token layers and global foundations
packages/
  ui/                  reusable accessible primitives
  contracts/           generated API types and schemas
  config/              lint, TypeScript, Tailwind presets
```

## Rendering and data flow

1. Route server component resolves public profile/profile ownership and streams shell content.
2. Client query layer hydrates API-provided data with TanStack Query; query keys include profile ID, visibility context, filters, and aggregate version.
3. A WebSocket invalidation event marks narrow query keys stale; the client refetches through REST rather than accepting authoritative payloads over the socket.
4. React Three Fiber receives a normalized `UniverseSceneModel` derived from aggregates, never raw API responses.

## Feature ownership

| Feature | Owns | Does not own |
| --- | --- | --- |
| `universe` | camera state, scene model, selection | user session or raw sync data |
| `repositories` | lists, filters, detail projection | WebGL lifecycle |
| `timeline` | range/filter state and event renderers | aggregate computation |
| `settings` | visibility, connection, preference mutations | browser auth credentials |
| `auth` | session-aware entry states | OAuth token exchange |

Zustand stores transient UI only: selected repository, camera bookmark, quality preference, scene pause/mute. Remote data remains in TanStack Query. URL parameters own shareable filters and time range.

## Scene isolation

- Load the scene dynamically with SSR disabled after semantic shell and controls render.
- Keep canvas inside `UniverseSceneBoundary`; dispose textures, geometries, listeners, and frame callbacks on unmount.
- Offer `UniverseMap` as the automatic WebGL/reduced-motion fallback with matching commands and focus order.
- Use instancing and level-of-detail; never use a React component per commit particle.

## Resilience and accessibility

Each route has `loading`, `error`, `not-found`, and empty state. API failures render request IDs with retry. Keyboard controls call the same actions as canvas picks. Focus moves to repository preview on selection, and browser navigation restores scene state from URL/history.

## Testing

Unit-test scene-model transforms and formatting. Contract-test API client schemas. Playwright covers OAuth mocked onboarding, fallback map, keyboard selection, visibility, and page transition interruption. Visual tests use deterministic scene seeds and reduced motion.
