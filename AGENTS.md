# AGENTS.md

Next.js app (App Router) + React 19, TypeScript, continuous deployment on Vercel.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run lint` — ESLint 9 with the native flat config from `eslint-config-next@16.2.12` (`npm run lint:fix` applies autofixes).
- `npm run format` — Prettier 3 over the whole repo, using defaults (no `.prettierrc`); `format:check` validates. `eslint-config-prettier` keeps it conflict-free with lint.
- `npm run build` — runs typecheck + static prerendering; **lint + build are the standard verification before any push**.
- `npm test` — full verification (`next build && vitest run`); requires the local database up (`npm run db:up`) because E2E tests hit the real server and database.
- `npm run db:up` / `npm run db:down` — start/stop the local PostgreSQL container (see "Local database").

## Local database

- PostgreSQL 19.0 runs in Docker via `docker-compose.development.yml`: `npm run db:up` starts it and waits for the healthcheck, `npm run db:down` stops it. Data persists in the `clone_tabnews_ia_pgdata` volume.
- Credentials live in `.env.development` (gitignored); `.env.development.example` is the committed template. The app and tests read `DATABASE_URL` from it.
- `DATABASE_URL` (e.g. a Neon URL registered on Vercel) wins over the `POSTGRES_*` variables; `sslmode` in the URL is honored natively by pg — `DATABASE_SSL=true` downgrades it to `sslmode=no-verify`, `DATABASE_SSL=false` to `disable`.
- `npm run dev` loads `.env.development` automatically; `next start` (used by the E2E tests) does not — `tests/global-setup.ts` loads the file itself before spawning the server.

## Testing

- **Every route needs an E2E test that accesses the real server and the real database** — no mocks. Tests live in `tests/` (mirroring `app/api/...`), boot the production server through the vitest global setup, call the route over HTTP, and cross-check route data against Postgres when it reads from the database.

## Conventions

- `next` is pinned to an exact version in `package.json` — upgrades are deliberate decisions, not `npm install` side effects.
- Turbopack is the default bundler on Next 16; the scripts use (and need) no flags.
- Prefer server components — keep zero client-side JavaScript while the requirements allow it.
- Styles are plain CSS in `app/globals.css` (no Tailwind).
- `next-env.d.ts` is gitignored and regenerated on every dev/build; `tsconfig.json` is auto-patched by Next (`jsx`, `include`) — expect these files to change on the first build of a fresh clone.
- **Naming language rule:** code identifiers, file names, comments and commit messages are English; user-facing copy (titles, phrases, visible text) stays in pt-BR.
