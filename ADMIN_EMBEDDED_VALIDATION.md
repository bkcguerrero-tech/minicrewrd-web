# Embedded private HTML validation — 2026-12-31

Tested commit: 0d1add16c30df9e9faf438fd0578291d2851f4ce.
Run: https://github.com/bkcguerrero-tech/minicrewrd-web/actions/runs/53016956708
Job: 164160394844. Completed success. Logs: isolation suite 4/4; selected affected candidate test 1/1; total 5 pass, 0 fail.

- Embedded bytes equal original and public tree excludes admin: PASS.
- Authorized routes return exact HTML without any asset binding: PASS.
- Denied authorization never returns embedded HTML: PASS.
- Active worker remains disconnected from embedded module: PASS.
- Authorized exact routes serve original asset without writes: PASS.

Tests use mocked authorization and asset routing; real Access identity, live JWT and actual Preview routing remain unverified. Candidate inactive; existing administrative deny rule retained. No deployment, Access or production changes performed by this workflow. No corrections needed. Only affected suites selected; unrelated prior tests not rerun.
