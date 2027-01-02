# Independent Access staging

Do not deploy using the production configuration. Separate worker names: minicrewrd-independent-staging and tsmc-independent-staging. TSMC uses its own CustomerRegistry SQLite namespace, no cron, no production recipients, no inherited secrets. Both workers have workers.dev and preview URLs disabled; no public routes are configured.

Activation gates (not yet completed): provision private Access-protected staging hostnames; adapt proxy's hardcoded production origin and upstream URL only in staging entrypoint; replace production links in staging HTML and email templates; enforce an explicit test-recipient allowlist on all outbound mail, then configure a separate restricted Resend key and test sender plus test-only admin password. Never copy production secrets or records. Confirm namespace IDs differ and inspect bindings before enabling routes. Test synthetic application, JPEG, OTP, R approval/rejection, session and logout. No production deployment or DNS changes authorized.

The configuration files are preparatory, not an activated staging environment. Email remains disabled until recipient guard is implemented and verified.
