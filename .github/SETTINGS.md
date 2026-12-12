# GitHub repository settings (applied at P8 when going public)

Run these commands only after creating `keyvanarasteh/workers-lab` and pushing `master` (P8 approval).

## 1. Repository About & Topics

```sh
gh repo edit keyvanarasteh/workers-lab \
  --description "BGT207 & MYO062 project lab: build a Telegram bot on Cloudflare Workers and Telegram Serverless" \
  --homepage "https://workers.qrofessor.com" \
  --add-topic cloudflare-workers \
  --add-topic telegram-bot \
  --add-topic telegram-serverless \
  --add-topic zero-trust \
  --add-topic typescript \
  --add-topic security \
  --add-topic istinye-university
```

## 2. `master` Branch Protection

Requires PRs, CODEOWNERS review, up-to-date CI checks, conversation resolution, and blocks force pushes / deletions:

```sh
gh api -X PUT repos/keyvanarasteh/workers-lab/branches/master/protection \
  -H "Accept: application/vnd.github+json" \
  --input - <<'EOF'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["check"]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true,
    "required_approving_review_count": 1
  },
  "restrictions": null,
  "required_linear_history": false,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
EOF
```
