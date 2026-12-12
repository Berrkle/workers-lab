# Security Policy

## Scope and intended use

workers-lab is a **teaching lab for defensive edge security**: Telegram bots that run on Cloudflare Workers and
on Telegram Serverless. Bots built here may only monitor, scan or message systems and people that the bot's owner
owns or has permission to work with. See the security rules every bot must follow in
[`knowledge/06-security-rules.md`](knowledge/06-security-rules.md).

## Reporting a vulnerability

If you find a vulnerability **in this repository** — in `workers-engine/`, `workers-engine-tgcloud/`, a reference
worker, the CI scripts, or a merged bot — report it privately:

- **Preferred:** a [GitHub Security Advisory](https://github.com/keyvanarasteh/workers-lab/security/advisories/new)
  (Security → Report a vulnerability).
- Or e-mail the maintainer at the address on their GitHub profile.

Include what is affected, the impact, steps to reproduce and the commit. **Do not** open a public issue, and
never include a real bot token, API key or someone else's data in a report.

## If you leaked a secret

A token pushed to GitHub is compromised the moment it is pushed, even if you delete the commit.

1. **Revoke it first:** BotFather → your bot → *API Token* → *Revoke current token*; for Cloudflare, delete the
   API token in the dashboard; for tgcloud, BotFather → *Serverless* → regenerate the access token.
2. Put the new value in with `wrangler secret put` / `npx tgcloud login`, never in a file that git tracks.
3. Tell the maintainer in the pull request so the history can be cleaned.

## Disclosure

We acknowledge reports within **5 business days** and aim to fix and disclose within **90 days**, crediting
the reporter unless they prefer otherwise. Fixes land on `master`.
