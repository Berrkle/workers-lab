# Tooling

Repository quality gates keep student PRs isolated, secrets out of git, and
both engines type-checked and tested before merge.

## Current checks

TypeScript strict checking and knowledge-graph validation run at the repository root.

- **TypeScript:** `npm run typecheck` runs strict `tsc -p tsconfig.json --noEmit`
  across `workers-engine/src`, `workers-engine/tests`, `bots/*/workers` and
  `reference/*/src` (config in [[tsconfig.json]] and [[tsconfig.base.json]]).
- **Knowledge graph:** `lat check` validates every `lat.md/` link, section
  structure and `[[file#symbol]]` reference.

## Planned scripts and CI (P1 stage 2 and P4)

Root scripts will bundle tests, validate manifests, scan for secrets and enforce PR boundaries.

- `scripts/test.mjs` — bundles each workspace's `tests/*.test.ts` with esbuild
  and runs `node --test`.
- `scripts/setup.mjs` — posts to `/admin/tg/setup` with `ADMIN_TOKEN`.
- `scripts/validate.mjs`, `scan-secrets.mjs`, `changed-bots.mjs`,
  `engine-guard.mjs`, `catalog.mjs`, `new-bot.mjs` — schema validation,
  token scanning, PR path enforcement and catalog generation.
- `wrangler deploy --dry-run` — build verification for every changed bot.
