# Contributing to workers-lab

Thanks for helping. This page has the general workflow; BGT207 students also read
[the course section](#bgt207-final-project) at the end.

## Ground rules

- Be kind; see the [Code of Conduct](CODE_OF_CONDUCT.md).
- **One pull request = one idea.** A bot PR touches only `bots/<slug>/` and its `reservations/WRK-xx.json`.
  Engine fixes, docs and tooling go in their own PRs.
- **No secrets, no real identifiers outside your own bot, no student numbers.** See [AGENTS.md](AGENTS.md).
- **Authorized use only.** Your bot may only watch, scan or message what you own or have permission for.

## Step 1: Set up

You need Node.js (the version in `.nvmrc`; 22 or newer works), git, a GitHub account, a free
[Cloudflare](https://dash.cloudflare.com/sign-up) account and Telegram.

```sh
# fork keyvanarasteh/workers-lab on GitHub, then:
git clone https://github.com/<you>/workers-lab && cd workers-lab
npm install
npm run check
```

## Step 2: Reserve a task

Pick an id in [tasks/TASKS.md](tasks/TASKS.md) that is still available and claim it with one file, exactly like
os-lab: see [reservations/README.md](reservations/README.md). Open a PR titled `reserve: WRK-xx`.

## Step 3: Create your bot

```sh
git switch -c feat/<slug>
npm run new-bot -- <slug>
```

This creates `bots/<slug>/workers/` (an engine module) and `bots/<slug>/tgcloud/` (a Telegram Serverless
project), both already working. Follow [knowledge/07-deploy.md](knowledge/07-deploy.md) to run them.

## Step 4: Build, test, check

```sh
npm run check                       # everything CI runs
npm run check -w bots/<slug>/workers
```

## Step 5: Open the pull request

Fill in every section of the PR template, including **How it works** and the **proof video** link. CI must be
green. Answer review questions in the PR thread.

## Licence

By contributing you agree that your contribution is licensed under the [Apache License 2.0](LICENSE).

## BGT207 final project

The full brief (Turkish) is written in phase P5 of [PLAN.md](PLAN.md) and replaces this paragraph.
