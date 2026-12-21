# Speaktra

Speaktra is a domain-specific, speaking-first English learning app for working
professionals. It combines daily vocabulary, sentence practice, reading, and
speaking practice, with AI-generated daily lessons tailored to a user's
professional domain and proficiency level.

This is a Turborepo monorepo containing the web app, Expo mobile app, NestJS
API, and shared packages.

## What's Inside

### Apps

| App        | Path          | Description                                                      |
| ---------- | ------------- | ---------------------------------------------------------------- |
| **web**    | `apps/web`    | Next.js 16 (React 19, Tailwind CSS 4) frontend.                  |
| **mobile** | `apps/mobile` | Expo / React Native app using Expo Router.                       |
| **api**    | `apps/api`    | NestJS 11 REST API with MongoDB, Swagger, Gemini AI and Inngest. |

### Packages

| Package                   | Path                         | Description                                                    |
| ------------------------- | ---------------------------- | -------------------------------------------------------------- |
| `@repo/schema`            | `packages/schema`            | Shared Zod schemas, enums and TypeScript types.                |
| `@repo/api-client`        | `packages/api-client`        | Axios API client and request helpers shared by web and mobile. |
| `@repo/query`             | `packages/query`             | TanStack Query hooks and query keys.                           |
| `@repo/ui`                | `packages/ui`                | Shared React UI components.                                    |
| `@repo/eslint-config`     | `packages/eslint-config`     | Shared ESLint configuration.                                   |
| `@repo/typescript-config` | `packages/typescript-config` | Shared TypeScript configuration.                               |

## Tech Stack

- **Web:** Next.js, React, Tailwind CSS
- **Mobile:** Expo, React Native, Expo Router
- **API:** NestJS, Mongoose/MongoDB, JWT auth, Zod + Swagger
- **AI:** Google Gemini via OpenAI-compatible endpoint (free tier)
- **Background workflows:** Inngest (daily lesson generation + 4 AM IST scheduler)
- **Content:** Word banks and lesson source content live in the
  [`speaktra-content`](https://github.com/PankajKumar1947/speaktra-content) repo
  and are fetched through jsDelivr
- **Monorepo tooling:** Turborepo, Yarn workspaces, ESLint, Prettier, Husky,
  lint-staged, Commitlint

## Getting Started

### Prerequisites

- Node.js 18+
- Yarn 1.22 (`packageManager` is pinned in `package.json`)
- MongoDB (Atlas or local) for the API
- A Gemini API key (free tier from Google AI Studio, for AI lesson generation)
- Optional: an Inngest account for deployed workflows

### Installation

Install dependencies for all workspaces:

```bash
yarn install
```

### Environment Variables

Create `apps/api/.env`:

| Variable               | Required    | Description                                                       |
| ---------------------- | ----------- | ----------------------------------------------------------------- |
| `MONGODB_URI`          | yes         | MongoDB connection string.                                        |
| `JWT_SECRET`           | yes         | Secret used to sign access/refresh tokens.                        |
| `AI_API_KEY`           | yes         | Gemini API key (free tier from Google AI Studio).                 |
| `AI_MODEL`             | recommended | Model id (default `gemini-3.5-flash-lite`).                       |
| `AI_BASE_URL`          | no          | OpenAI-compatible base URL (defaults to Gemini).                  |
| `API_SERVER`           | yes         | Public base URL used by Swagger (e.g. `http://localhost:5001`).   |
| `PORT`                 | no          | API port (defaults to `5000`; the local example uses `5001`).     |
| `CONTENT_CDN_BASE_URL` | yes         | Content CDN base, e.g. `https://cdn.jsdelivr.net/gh`.             |
| `CONTENT_REPO_OWNER`   | yes         | GitHub owner of the content repo.                                 |
| `CONTENT_REPO_NAME`    | yes         | GitHub repo name of the content repo.                             |
| `CONTENT_REPO_REF`     | yes         | Branch/tag ref of the content repo.                               |
| `INNGEST_DEV`          | local only  | Set for local Inngest Dev Server usage; do not set in production. |

Create `apps/web/.env` (or `.env.local`):

```bash
NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1
```

For mobile, set `EXPO_PUBLIC_API_URL=http://<your-machine-ip>:5001/api/v1` in
`apps/mobile/.env`. The API client resolves its base URL in this order:
`EXPO_PUBLIC_API_URL` → `NEXT_PUBLIC_API_URL` → `API_URL`.

## Running the Project

Run all apps in development mode:

```bash
yarn dev
```

Or run a single workspace:

```bash
yarn workspace api dev       # NestJS watch mode
yarn workspace web dev       # Next.js dev server
yarn workspace mobile dev    # Expo
```

### Local URLs

- **Web app:** http://localhost:3000
- **API:** http://localhost:5000 (or `PORT` from `apps/api/.env`)
- **Swagger UI:** http://localhost:5000/docs
  - Fully documents endpoints under `/api/v1/*` (for example `/api/v1/users`,
    `/api/v1/auth/login`, `/api/v1/daily-lesson`) and supports **Try it out**
    with JWT auth via the `JWT-auth` Authorize button.

## Background Workflows (Inngest)

Daily lesson generation runs as Inngest workflows, served at `/api/inngest`:

- `generate-daily-lesson` — triggered by event
  `speaktra/generate-daily-lesson` with `{ domain, level, sequenceNumber }`.
- `schedule-daily-lessons-at-4am` — cron `0 4 * * *` (`Asia/Kolkata`) or event
  `speaktra/trigger-daily-lesson-scheduler`; finds domains/levels with word-bank
  content and dispatches generation events.

Workflow steps:

1. Check for an existing lesson
2. Pick the next 5 words from the content repo word bank
3. Generate vocabulary and save it
4. Generate 5 sentences and save them
5. Generate 3 articles and save them
6. Save the daily lesson and send a notification step

To test locally, run the Inngest Dev Server and point it at
`http://localhost:5001/api/inngest`. In production, the API is synced through the
Inngest Vercel integration using `INNGEST_SIGNING_KEY` and
`INNGEST_EVENT_KEY` (`apps/api` is served at `/api/inngest`).

## API Overview

The NestJS API uses the global prefix `api` with URI versioning (default `v1`):

- `/api/v1/auth` — register, login, refresh token
- `/api/v1/users` — profile, onboarding, admin user management
- `/api/v1/domain` — professional domains and account domain selection
- `/api/v1/vocabulary`, `/api/v1/sentence`, `/api/v1/article` — practice content
- `/api/v1/daily-lesson` — daily lesson retrieval and admin generation trigger
- `/api/v1/contact` — contact messages
- `/api/inngest` — Inngest serve endpoint

MongoDB collections and indexes are created automatically by Mongoose on first
write.

## Build

Build all apps and packages:

```bash
yarn build
```

Other root scripts:

```bash
yarn lint          # eslint across workspaces
yarn check-types   # TypeScript type checking
yarn format        # prettier write
```

## Deployment

### API (Vercel)

The API is deployed as a single Vercel serverless function:

- `apps/api/vercel.json` runs `yarn build` (`nest build` webpack bundle) and
  serves `api/index.js` with `dist/**` included.
- `apps/api/api/index.js` boots the compiled Nest bundle and exports a Node
  `(req, res)` handler.
- The Vercel project `speaktra-api` has **Root Directory** set to `apps/api`.
- Production environment variables mirror `apps/api/.env` (secrets are managed
  in Vercel, not committed). Inngest keys are required in production; `NODE_ENV`
  should not be added explicitly (it makes Vercel skip devDependencies during
  install).
- Root `.vercelignore` excludes local caches (`node_modules`, `.turbo`,
  `.next`, `dist`) so deploys don't upload multi-GB build artifacts.

### Web (Vercel)

Deploy `apps/web` as a separate Vercel project (`speaktra-web`) with
`NEXT_PUBLIC_API_URL=https://speaktra-api.vercel.app/api/v1`.

### Mobile (Expo / EAS)

Build the Expo app with `EXPO_PUBLIC_API_URL=https://speaktra-api.vercel.app/api/v1`.

## Git Hooks & Conventions

- **Husky + lint-staged** run ESLint and Prettier on staged files before commit.
- **Commitlint** enforces Conventional Commits (e.g.
  `feat(web): ...`, `fix(api): ...`, `chore: ...`).

See `document/` for product specifications, project features, and content/word
bank generation rules.
