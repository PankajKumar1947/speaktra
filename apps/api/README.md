# API

NestJS API application, deployed as a Vercel serverless function and using
Inngest for background workflows (daily lesson generation).

## Scripts

- `yarn dev`: Run in development mode
- `yarn build`: Build the application (webpack bundle in `dist/`)
- `yarn start`: Run production build
- `yarn lint`: Lint and auto-fix
- `yarn check-types`: Type-check the project

## Environment

Copy the required variables into `apps/api/.env`:

- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — secret used to sign access/refresh tokens
- `PORT` — local server port (defaults to `5000`)
- `API_SERVER` — public base URL used in the Swagger docs
- `AI_API_KEY` — Gemini API key (free tier from AI Studio)
- `AI_MODEL` — optional model override (default `gemini-3.5-flash-lite`)
- `AI_BASE_URL` — optional OpenAI-compatible base URL override
- `CONTENT_REPO_OWNER`, `CONTENT_REPO_NAME`, `CONTENT_REPO_REF`, `CONTENT_CDN_BASE_URL` — content repository served through jsDelivr
- `INNGEST_SIGNING_KEY`, `INNGEST_EVENT_KEY` — Inngest cloud keys (production)
- `INNGEST_DEV` — set only for local development with the Inngest Dev Server

## Inngest

Workflows are served at `POST/GET /api/inngest`:

- `generate-daily-lesson` (event `speaktra/generate-daily-lesson`)
- `schedule-daily-lessons-at-4am` (cron `0 4 * * *` Asia/Kolkata)

In production the app is synced through the Inngest Vercel integration at
`https://speaktra-api.vercel.app/api/inngest`. For local development run the
Inngest Dev Server and point it at `http://localhost:5001/api/inngest`.

## Database

MongoDB collections and indexes are created automatically by Mongoose on first
write.
