# Telegram Serverless (tgcloud)

`workers-engine-tgcloud` is the Telegram Serverless twin of [[engine]], giving
students the same module structure and safety helpers on `tgcloud`.

## Planned layout

The engine follows `@tgcloud/bot` conventions and adds shared plain-JS safety helpers.

- `tgcloud/handlers/` — command, callback and message entry points.
- `tgcloud/endpoints/` — Mini App HTTP endpoints including `getProfile`.
- `tgcloud/tasks/` — queued and scheduled background jobs.
- `tgcloud/lib/` — plain-JS helpers matching core utilities (HTML escaping,
  64-byte keyboard validation, input validators, KV rate limiting, admin
  allow-lists, `/privacy` and `/forget`).
- `tgcloud/schema.js` and `tgcloud.jsonc` — storage schema and project config.

## CLI and credentials

Projects are managed with `@tgcloud/cli` (`npx tgcloud login`, `push`,
`migrate`, `run`, `status`, `diff`). Credentials live in `.tgcloud/credentials`
or `TGCLOUD_TOKEN` and are never committed.

## Dual-bot constraint

Telegram Serverless and Cloudflare Workers must use two distinct BotFather
tokens because Telegram allows only one webhook per bot.
