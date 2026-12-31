# Preview integration plan — phase 3.6.4

Inactive entrypoint: src/worker-admin-preview-candidate.mjs. Existing wrangler main remains src/worker.mjs; no configuration changed. Candidate gate requires explicit ADMIN_PREVIEW_ENABLED=true, exact HTTPS preview hostname and matching ACCESS_TEST_HOST; only /admin and /admin/ are allowed, other admin-like paths denied. JWT verifier remains mandatory. Public HTML removed in draft; embedded bytes previously verified. No writes enabled.

Configuration review: current assets run_worker_first true, preview D1 distinct from production, preview Access variables present. Live configuration not independently verified. Existing manual positive and negative diagnostics reported by Bryan; negative reason unspecified.

Before any deployment: test inactive entrypoint gate, wrong host, alias and method rejection; confirm original HTML and active entrypoint unchanged. Obtain explicit approval for preview-only security-sensitive deployment; verify actual preview host, Access audience and isolated database, ensure no production routing or writes. Test authenticated and anonymous requests, unauthorized identity, aliases, caching and visual fidelity. Rollback by retaining/restoring original entrypoint and disabling gate. No deployment or Access modification authorized here.
