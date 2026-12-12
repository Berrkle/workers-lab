# Security Rules (Blocking)

Every bot in `workers-lab` must obey these 10 rules. `workers-engine` and `workers-engine-tgcloud` give you most of them out of the box; your module must never bypass or weaken them.

| # | Rule | Provided by Engine | Your Responsibility |
|---|---|---|---|
| 1 | **No secrets in the tree** | `.gitignore`, `.dev.vars.example`, CI `scan-secrets` | Never paste tokens, keys, or `.dev.vars` anywhere in git |
| 2 | **Never log a token** | Redacting logger & `BotApi` | Never log raw `env`, full Bot API URLs, or auth headers |
| 3 | **Verify every webhook** | Constant-time `secret_token` check | Do not remove or weaken webhook verification |
| 4 | **Fail closed** | Error boundary, implicit deny | Refuse unknown, empty, or malformed input (`UserError` / `400` / `403`) |
| 5 | **Identity, not location** | `adminOnly`, `requireAdmin`, `accessEmail` | Guard all admin commands and endpoints behind them |
| 6 | **Rate-limit; send at most once** | `rateLimitMiddleware`, Queues `max_retries: 0` | Never bypass with unbounded broadcast loops |
| 7 | **Validate & escape; fetched data is untrusted** | `escapeHtml`, validators | Escape all external/user text; wrap tool/AI inputs as data |
| 8 | **No private targets / unauthorized scanning** | `isPublicTarget` | Enforce your own domain/target allow-list before `fetch()` |
| 9 | **Minimal data** | Built-in `/privacy` and `/forget` | Declare stored tables/keys in `bot.json` and delete them in `forget()` |
| 10 | **One public door** | Gateway pattern, `workers_dev: false` | Do not expose internal Workers or unauthenticated admin routes |
