# AGENTS.md

App Next.js (App Router) + React 19, TypeScript, deploy contínuo na Vercel.

## Comandos

- `npm run dev` — dev server em http://localhost:3000
- `npm run build` — roda typecheck + prerender estático; é a verificação padrão antes de qualquer push.

## Convenções

- `next` com versão pinada exata no `package.json` — atualizar é decisão deliberada, não efeito colateral de `npm install`.
- Turbopack é o bundler padrão no Next 16; os scripts não usam (nem precisam de) flags.
- Preferir server components — manter zero JavaScript de cliente enquanto o requisito permitir.
- Estilos em CSS puro em `app/globals.css` (sem Tailwind).
- `next-env.d.ts` é gitignored e regenerado a cada dev/build; `tsconfig.json` é auto-patchado pelo Next (`jsx`, `include`) — é normal esses arquivos mudarem no primeiro build de um clone novo.

