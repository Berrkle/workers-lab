# Troubleshooting

## Webhook & Setup Issues

- **`401 Unauthorized` on `/tg/webhook`:** `TELEGRAM_WEBHOOK_SECRET` in Cloudflare Secrets does not match what `setWebhook` registered. Re-run `npm run setup`.
- **`inSync: false` on `GET /admin/tg/webhook`:** another platform (like `tgcloud`) overwrote the webhook URL because you reused the same bot token. Create two separate BotFather bots.
- **`401` on `POST /admin/tg/setup`:** `ADMIN_TOKEN` is missing or does not match `Authorization: Bearer <token>`. After 10 failed tries in a minute, `requireAdmin` returns `429`.

## CI & Validation Failures

- **`engine-guard` failed:** your PR modified files outside `bots/<slug>/` and `reservations/<ID>.json` (for example `workers-engine/` or `package.json`). Revert unrelated changes or open a separate engine PR.
- **`scan-secrets` failed:** remove any committed `.env`, `.dev.vars`, bot token (`123456789:AA...`), API key, or 10-digit student number.
- **`validate` failed on `wrangler.jsonc`:** replace any hardcoded 32-hex Cloudflare KV/D1/account IDs with `REPLACE_WITH_...` placeholders before opening your PR.
- **`callback_data` exceeds 64 bytes:** Telegram rejects inline buttons longer than 64 UTF-8 bytes. Use short prefixes like `act:<id>`.

## Local TLS / Node Fetch Errors

- If `node` fails with `SELF_SIGNED_CERT_IN_CHAIN` behind a local proxy, test with `curl` or configure your system CA certificate.
