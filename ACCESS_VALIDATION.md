# Access validation — 2026-12-31

18/18 local checks passed under Node 22.16.0 with generated RSA 2048 keys and mocked JWKS. Verifier blob ffe957f7b254506d275cddcb640bfe01eb4895e5. Reproduce: node tests/access.test.mjs.

User confirmed /admin returns 404, /admin/ prompts Access and returns 404 after authorized login. Unauthorized real identity and real JWT validation pending.

Integration plan: obtain actual Access issuer and application AUD from Cloudflare, configure ACCESS_ISSUER, ACCESS_AUD, ACCESS_EMAIL in isolated environment. Use a separately protected preview test host and explicitly scoped verifier configuration before live testing; current verifier intentionally accepts only minicrewrd.com. Do not relax host checks or expose tokens. Keep worker /admin deny rule and all writes disabled until real authentication is verified and publication authorized. No production changes.
