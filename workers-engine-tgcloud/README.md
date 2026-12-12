# @workers-lab/engine-tgcloud

Telegram Serverless (`tgcloud`) layout and plain-JS safety helpers matching
`@workers-lab/engine`.

## Layout

- `tgcloud/handlers/` — `message.js` (`/start`, `/help`, `/privacy`, `/forget`, rate limit) and `callback_query.js`.
- `tgcloud/endpoints/` — `getProfile.js` and `MINI_APP_CSP`.
- `tgcloud/tasks/` — `cleanup.js` scheduled/queued retention task.
- `tgcloud/lib/` — `format.js` (`escapeHtml`, `chunkText`), `keyboard.js` (64-byte `callback_data` check), `validate.js`, `ratelimit.js`, `admin.js` (fail-closed `ADMIN_CHAT_IDS`), `privacy.js`.
- `tgcloud/schema.js` & `tgcloud.jsonc` — storage schema and project config.

## CLI & credentials

Manage projects with `@tgcloud/cli` (`npx tgcloud login`, `push`, `migrate`, `run`, `status`, `diff`).
Credentials live in `.tgcloud/credentials` (git-ignored) or `TGCLOUD_TOKEN` and must **never** be committed.

> **Dual-bot rule:** Telegram allows only one webhook per bot. Always use a **separate** BotFather token for `tgcloud` (different from your Cloudflare Workers bot).
