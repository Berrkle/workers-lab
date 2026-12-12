# Edge and Gateway

Traditional perimeter firewalls inspect traffic at a fixed network border. In serverless architectures, your code has no fixed IP address or open listening port — the edge *is* the firewall.

## One Public Door

Keep internal Workers private and expose only one public entrypoint:

- Set `"workers_dev": false` on internal/inner Workers so they cannot be reached directly via `*.workers.dev`.
- Route public traffic through a gateway Worker (see [`reference/gateway/`](../reference/gateway/)) using **Service Bindings**.
- Evaluate rules **fail closed** (implicit deny): if no allow rule matches, return `403`.

## Edge Primitives in `workers-engine`

`workers-engine/src/edge/` provides reusable edge security building blocks:

- **CIDR matching & rule evaluation:** deterministic first-match-wins firewall rules with non-terminating `log` rules.
- **Constant-time comparison (`safeEqual`):** prevents timing side-channels on webhook secrets, admin tokens, and HMAC signatures.
- **URL & SSRF guard (`isPublicTarget`):** rejects loopback, RFC1918 private ranges, link-local metadata IPs (`169.254.169.254`), and IPv4-mapped IPv6 addresses before `fetch()`.
- **Structured logging:** redacts bot tokens and secret headers automatically.
