# BotFather and Mini Apps

## Two Platforms = Two Separate Bots

Telegram allows **only one webhook URL per bot token**. Because every `workers-lab` submission runs on both Cloudflare Workers and Telegram Serverless (`tgcloud`), you **must create two separate bots** in `@BotFather` (for example `<name>_workers_bot` and `<name>_tgcloud_bot`). Sharing one token causes the two webhooks to overwrite each other.

## Least-Privilege BotFather Settings

- **Privacy Policy:** set a URL (or use `/privacy` built into the engine).
- **Group Privacy:** keep enabled unless your bot explicitly needs all group messages.
- **Mode Settings:** enable only what you use (for example Inline Mode if you handle `inline_query`). Leave Bot Management, Secretary, and Bot-to-Bot modes off unless required.
- **Mini App / Main App:** enable **Same-Origin Restriction** so other origins cannot impersonate your Mini App.

## Verifying Mini App & Login Widget Identity

Never trust a `user_id` or `chat_id` sent in JSON from the browser. Both engines verify Telegram's cryptographic signatures server-side:

- **Mini App (`initData`):** HMAC-SHA256 using `WebAppData` + bot token, plus `auth_date` freshness check.
- **Login Widget:** SHA256(bot token) HMAC over sorted `key=value` fields.
- **CSP headers:** Mini App endpoints serve strict `Content-Security-Policy` headers and escape rendered text to prevent XSS.
