# Controlled Preview protocol

Baseline main: 0e5dc8d4468bf030bcf8aa9c928bed386a304ca0. Draft backup: backup/admin-preview-predeploy-20261231 at ef264a73b69144213bfca8b363b4fbcce58a2149.

Proposed configuration only: candidate entrypoint src/worker-admin-preview-candidate.mjs, gate ADMIN_PREVIEW_ENABLED=true exclusively on existing authorized preview host, existing Access settings unchanged, preview D1 only, run_worker_first true. No production routes, writes or migrations. Existing wrangler unchanged.

Before deployment verify remote host, Access, D1 isolation, current remote version and rollback target, and absence of automatic production deployment. Require explicit approval. Stop if exact host or isolation cannot be ensured. After preview deployment verify authorized and unauthorized routes, aliases, methods, cache headers, visual fidelity and unchanged production. Rollback by restoring previous preview version or disabling gate. Remote state and remote backup not verified. No deployment authorized or performed.
