# AGENTS.md

Next.js app (App Router) + React 19, TypeScript, continuous deployment on Vercel.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run lint` — ESLint 9 with the native flat config from `eslint-config-next@16.2.12` (`npm run lint:fix` applies autofixes).
- `npm run format` — Prettier 3 over the whole repo, using defaults (no `.prettierrc`); `format:check` validates. `eslint-config-prettier` keeps it conflict-free with lint.
- `npm run build` — runs typecheck + static prerendering; **lint + build are the standard verification before any push**.

## Conventions

- `next` is pinned to an exact version in `package.json` — upgrades are deliberate decisions, not `npm install` side effects.
- Turbopack is the default bundler on Next 16; the scripts use (and need) no flags.
- Prefer server components — keep zero client-side JavaScript while the requirements allow it.
- Styles are plain CSS in `app/globals.css` (no Tailwind).
- `next-env.d.ts` is gitignored and regenerated on every dev/build; `tsconfig.json` is auto-patched by Next (`jsx`, `include`) — expect these files to change on the first build of a fresh clone.
- **Naming language rule:** code identifiers, file names, comments and commit messages are English; user-facing copy (titles, phrases, visible text) stays in pt-BR.
