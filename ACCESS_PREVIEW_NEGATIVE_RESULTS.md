# Preview JWT negative validation

2026-12-31. Tested commit f03565d10f139e5e5d25fb3616c4ff8e62f4930c. GitHub Actions run 53013256048, job 164148054232, conclusion success. Node v22.24.0.

19/19 PASS: forged signature, expired, unauthorized email, wrong issuer, wrong audience, future nbf, future iat, none algorithm, unknown kid, missing token, malformed token, missing config, alternate host, HTTP, key endpoint failure, duplicate key, tampered payload, redirect rejected, invalid JWKS.

Evidence: https://github.com/bkcguerrero-tech/minicrewrd-web/actions/runs/53013256048/job/164148054232

Tests execute Preview verifier with synthetic RSA tokens and mocked JWKS in Node, not live negative requests to Cloudflare. Positive live Preview authentication previously confirmed by Bryan. No production publication or administrative activation authorized. Live route rejection and administrative integration remain pending.
