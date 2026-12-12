# Schemas

JSON Schema (Draft-07) contracts enforced by `npm run validate` (`scripts/validate.mjs`) and CI:

- [`bot.schema.json`](./bot.schema.json) — shape of `bots/<slug>/bot.json`.
- [`reservation.schema.json`](./reservation.schema.json) — shape of `reservations/<TASK-ID>.json` (mirrored at `reservations/_schema.json`).
