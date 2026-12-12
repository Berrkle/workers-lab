# Lab Hub

The lab hub is the instructor-owned `lab/hub/` deployment on
`workers.qrofessor.com`, built on [[engine]] and its [[tgcloud]] twin.

## Components

The hub combines a Workers bot, a Mini App and a Telegram Serverless twin on one shared task catalog.

- **Workers bot (`workers.qrofessor.com`):** `/tasks` and `/task <ID>` catalog queries, `/status <github>` student progress, HMAC-verified GitHub webhook posting PR and reservation events to Telegram group topics, daily digest cron and live `rce-watch` alerts.
- **Mini App (`/tg/app/`):** browsable task catalog with one-tap "Reserve via PR" links, "My progress" view verified by Telegram `initData`, and onboarding checklist.
- **tgcloud twin:** mirrors `/tasks`, `/task`, `/status` and the Mini App catalog on Telegram Serverless as a live 20-point reference.

## Boundaries

`lab/` is the only folder permitted to hold the hub's public identifiers
(`workers.qrofessor.com`, hub bot username, group invite link, hub KV/D1/Queue
ids). Tokens and secrets are never committed.
