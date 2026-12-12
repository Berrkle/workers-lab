# Telegram Serverless (`tgcloud`)

Every `workers-lab` submission also ships a `tgcloud` twin under `bots/<slug>/tgcloud/` using `@tgcloud/bot` conventions and shared plain-JS safety helpers from `workers-engine-tgcloud/`.

## Directory Layout

```text
bots/<slug>/tgcloud/
  package.json
  tgcloud.jsonc
  tgcloud/
    schema.js              # table definitions
    handlers/
      message.js           # commands, /privacy, /forget
      callback_query.js    # inline buttons (<= 64 bytes callback_data)
    endpoints/
      getProfile.js        # Mini App endpoints (verifyInitData + CSP)
    tasks/
      ...                  # queued or scheduled tasks
  tests/
    *.test.mjs
```

## Required Features (20 points)

Your `tgcloud` half must implement:

1. The same core commands as your Workers half, plus `/privacy` and `/forget`.
2. **At least 2 serverless features** used with purpose:
   - `tgcloud/tasks/` (scheduled or queued background job)
   - `tgcloud/schema.js` persistence table
   - `tgcloud/endpoints/` + Mini App UI
3. Shared safety helpers (`escapeHtml`, `assertCallbackSize`, `checkRateLimit`, `isAdmin`, `isPublicTarget`, `verifyInitData`).
4. Unit tests under `tests/*.test.mjs` passing `npm run check`.
