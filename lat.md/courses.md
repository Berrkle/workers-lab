# Courses

`workers-lab` serves two Istinye University courses: **BGT207 Firewall
Solutions** (`WRK-00`–`WRK-30`) and **MYO062 İleri Sızma Testi** (`WPT-01`–`WPT-20`).

## Grading rubric (40 points)

Both halves are required; a missing half scores 0 of its 20 points:

- **Cloudflare Workers (20):** design (3), working live + video (6), ≥ 3
  serverless features used with purpose (4), security rules (5), tests + CI (2).
- **Telegram Serverless (20):** design (2), working live + video (6), ≥ 2
  serverless features used with purpose (4), security rules (5), tests + CI (2),
  explanation in PR ("How it works" + review answers) (1).
- **Bonus:** up to +4 (Access e-mail policy, Mini App, knowledge page, peer
  review, engine fix), total capped at 40.

## MYO062 pentest rules

Submissions with `WPT-xx` ids must obey five additional blocking rules on top of
[[security]]:

1. **Scope first:** every target action checks a configured allow-list; empty scope refuses all runs.
2. **Passive and lab-only:** no port scanning, brute force, exploitation or floods from Workers or tgcloud; active tests target only the student's own lab VMs.
3. **Rules of engagement:** documented in `bots/<slug>/README.md`.
4. **Private evidence:** findings are stored hashed/encrypted, admin-only, and deleted by `/forget` and retention cleanup.
5. **Audit log:** every target-touching action is logged and rate-limited.
