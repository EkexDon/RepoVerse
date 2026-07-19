# RepoVerse

A cinematic, spatial developer universe. Enter any GitHub username and watch their public repositories orbit as living worlds — stars, languages, activity, and satellites rendered in real time.

![RepoVerse preview](./docs/preview.png)

## Features

- **Public GitHub username lookup** — no OAuth, no secrets; just type a username and fetch public repositories directly from GitHub's API
- **Cinematic 3D galaxy** — React Three Fiber scene with orbital motion, bloom, particles, satellites, and camera flight
- **Responsive spatial HUD** — repository inspector, orbital rail, and real-time selection
- **Reduced-motion support** — detects `prefers-reduced-motion` and disables intensive effects
- **M2 backend ready** — NestJS API with Prisma, PostgreSQL, GitHub OAuth (PKCE), encrypted token storage, and background sync worker (optional for local use)

## Quick start (frontend only)

```bash
npm install
npm run dev --workspace @gitforge/web
```

Open [http://localhost:3000](http://localhost:3000) and type any GitHub username.

## Full stack (backend + worker)

```bash
cp .env.example .env
# Fill in GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, SESSION_SECRET, TOKEN_ENCRYPTION_KEY
npm run prisma:migrate dev
npm run dev --workspace @gitforge/api
npm run dev --workspace @gitforge/worker
npm run dev --workspace @gitforge/web
```

## Project structure

- `apps/web` — Next.js frontend
- `apps/api` — NestJS API with auth, sessions, and sync status
- `apps/worker` — Background sync worker
- `docs` — Architecture, design, and product documentation

## Environment variables

See `.env.example` for the full list and secret generation instructions.
