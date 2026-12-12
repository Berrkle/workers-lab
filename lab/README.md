# workers-lab Hub (`lab/`)

Instructor-owned infrastructure for `workers-lab` (`@qworkersbot`, `https://workers.qrofessor.com`).
Student PRs must not modify `lab/` (enforced by `scripts/engine-guard.mjs` and `.github/CODEOWNERS`).

## Layout

- `hub/workers/` — Cloudflare Worker (`@workers-lab/engine` module + `/privacy` + `/m/hub/github` webhook)
- `hub/tgcloud/` — Telegram Serverless (`tgcloud`) twin on a **second** BotFather token
- `hub/app/` — Telegram Mini App front-end served at `/tg/app/`
- `hub/site/` — static landing & privacy reference pages

## Deploy (Instructor Only)

```sh
cd lab/hub/workers
npx wrangler d1 migrations apply DB --remote
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put ADMIN_CHAT_IDS
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put HUB_GROUP_ID
npx wrangler deploy
ADMIN_TOKEN=... WORKER_URL=https://workers.qrofessor.com npm run setup
```
