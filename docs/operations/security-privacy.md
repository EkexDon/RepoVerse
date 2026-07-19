# Security and Privacy Review

## Threat model

Primary risks are account takeover, OAuth callback abuse, token theft, unauthorized private repository disclosure, IDOR/public profile leaks, webhook forgery, API abuse, prompt/data leakage, supply-chain compromise, and unsafe deletion workflows.

## Controls

| Area | Required controls |
| --- | --- |
| OAuth | PKCE, high-entropy state/nonce, exact redirect allowlist, state expiry/single use, scope minimization |
| Sessions | Secure HttpOnly SameSite cookies, rotation, CSRF defense for mutations, session revocation |
| Tokens | Envelope encryption, KMS-managed keys, worker-only decryption, redaction, immediate deletion on disconnect |
| Authorization | Central resource policies, owner/public/unlisted separation, deny-by-default, IDOR tests |
| Webhooks | HMAC verification, delivery deduplication, payload limits, replay window |
| API abuse | Rate limits, bot controls, pagination bounds, upload/body limits, audit event trail |
| Browser | Strict CSP with nonces, HSTS, `frame-ancestors`, X-Content-Type-Options, trusted origin checks |
| Dependencies | Lockfiles, CI vulnerability scans, SBOM, patch policy, no unreviewed third-party scripts |
| AI | Opt-in scopes, input sanitizer, provider DPA review, no tokens/secrets/private content by default |

## Privacy model

GitForge is a data controller for account and imported GitHub data. Collect the minimum data needed for selected features. Profile publication is opt-in; private repositories and their statistics are never public by default. Explain data categories, purposes, retention, sub-processors, and rights in a plain-language privacy notice before OAuth.

Users can inspect connection status, adjust repository/profile visibility, export data, disconnect GitHub, delete their account, and revoke share links. Disconnect immediately stops future fetches and removes credentials. Account deletion removes public availability immediately, cancels jobs, and completes purge under the database retention policy.

## Security operations

Maintain secrets inventory, quarterly access review, incident severity matrix, tested key rotation, vulnerability disclosure contact, security event retention policy, and tabletop exercises for OAuth compromise and private-data exposure. Never log authorization headers, OAuth codes, access tokens, raw private repo names in unauthorized contexts, or full provider error bodies.
