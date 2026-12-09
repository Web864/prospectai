# Test Fixtures

This directory is reserved for cross-workspace fixtures and end-to-end suites. Tests must use synthetic data and controlled local crawler targets; they must never contact arbitrary external websites or production providers.

## Phase 6 Runtime Integration

Start the web API and worker against a migrated development PostgreSQL database, select the development email adapter, then run:

node tests/integration/phase6-runtime.mjs

The harness uses synthetic account and guest data. It never calls AI, email, or payment production providers. Its crawler target is the stable public example.com test domain.

## Admin production runtime

Run a production web build against a disposable, migrated local PostgreSQL database.
Set `SITE_ADMIN_EMAILS=admin-route-test@example.test` and use the same local
`DATABASE_URL` and `SESSION_SECRET` in the web server and the test shell. Set
`NEXT_PUBLIC_APP_URL` to the local server origin before building. After `next start`
is listening, run `node tests/integration/admin-runtime.mjs` from the repository
root. The script submits the public support form endpoint, checks the admin inbox,
and validates the three admin routes with real session records and HTTP requests.
Use `PROSPECTAI_INTEGRATION_URL` to change the local server origin.

Run `node tests/integration/admin-build-traces.mjs` after a web production build
to confirm the admin deployment traces contain the Vercel Prisma engine.
