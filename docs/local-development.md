# ProspectAI local development

ProspectAI runs as a pnpm monorepo with three development processes:

- `@prospectai/web`: Next.js application and API routes on `http://localhost:3000`
- `@prospectai/extension`: Manifest V3 extension served by Vite on `http://127.0.0.1:5173`
- `@prospectai/worker`: dedicated PostgreSQL-backed analysis worker

PostgreSQL is the only V1 stateful infrastructure dependency. `AnalysisJob` rows form the durable queue; Redis and BullMQ are not used.

## Prerequisites

- Node.js 22 or newer
- pnpm 10.15.1 or newer
- PostgreSQL reachable through a `postgresql://` or `postgres://` URL
- Chrome or another Chromium browser for extension testing

## First-time setup

From the repository root:

```powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env
```

Set `DATABASE_URL` to a reachable PostgreSQL database. Replace other placeholders only when exercising their owning capability. `.env` and local variants are ignored by Git; `.env.example` must contain placeholders only.

Prepare the database:

```powershell
pnpm prisma:generate
pnpm prisma:validate
pnpm prisma:migrate:status
pnpm prisma:migrate:dev
```

Migrations must remain executable from an empty PostgreSQL database. The initial migration creates
the legacy-compatible `AnalysisJob` table; the following PostgreSQL queue migration adds leasing,
retry, progress, and usage-reservation columns and constraints. Review generated migration SQL before
committing it, and run the database package tests to catch malformed or reordered migration files.

## Start the stack

With `DATABASE_URL` configured:

```powershell
pnpm dev
```

This starts the web application, extension watcher, and PostgreSQL worker. The worker logs `worker_ready` after connecting and recovering abandoned leases. Stop the process group with `Ctrl+C`.

Processes can run independently:

```powershell
pnpm dev:web
pnpm dev:extension
pnpm dev:worker
```

## PostgreSQL analysis queue

## Extension API connection

Keep one web process on port 3000 and one worker running while testing the local extension.
`pnpm --filter @prospectai/extension build` creates an explicitly local unpacked build.
Load `apps/extension/dist` in Chrome's Developer mode. Its only API host permission is the
origin derived from `VITE_API_BASE_URL` (default `http://localhost:3000/api/v1` locally).
Click the toolbar extension action on a public page to grant `activeTab`; opening the popup
programmatically alone does not grant that permission. Guest credentials stay in extension
storage and are sent as `Authorization: Guest ...`, never cookies.

For release, set `VITE_APP_URL` and `VITE_API_BASE_URL` to deployed HTTPS URLs and run
`pnpm --filter @prospectai/extension build:production`. This command rejects missing URLs,
localhost, loopback hosts, HTTP, and embedded credentials, writes `dist-production/`, and runs
`scripts/verify-release.mjs` on the result. Local `dist` (named "ProspectAI (Development)") is not
a release artifact. See `docs/extension-final-global-audit.md` for the store checklist.
Inspect the generated manifest before uploading it. Extension-origin requests use Chrome's
scoped host permission; do not add wildcard CORS or `<all_urls>`.

Use `pnpm dev` to supervise all local processes, or start `pnpm dev:web` and
`pnpm dev:worker` in separate terminals. Running the web process alone can accept a job but
cannot process it. Stopping the web process makes the local extension API unreachable.

## PostgreSQL queue behavior

The local and production V1 flow is:

```text
Web/API
  -> PostgreSQL AnalysisJob
  -> Dedicated Worker
  -> Crawler / Analysis / AI
  -> PostgreSQL Results
```

The API reserves usage and inserts a job in one serializable transaction. PostgreSQL advisory locks serialize capacity checks by organization and feature. Workers claim due rows with `FOR UPDATE SKIP LOCKED`, fence updates with `lockedBy` plus `attempt`, store progress in the row, and schedule bounded retries through `nextAttemptAt`. Stale leases are recovered automatically.

Worker tuning values are optional:

- `WORKER_POLL_INTERVAL_MS`: idle polling delay, default `1000`
- `WORKER_LOCK_TIMEOUT_MS`: stale lease threshold, default `300000`
- `WORKER_RECOVERY_INTERVAL_MS`: abandoned-job scan interval, default `60000`
- `WORKER_ID`: explicit instance identity; defaults to hostname and process ID

## Chrome extension

There are two ways to load the extension. Pick one, and never mix the folders.

**Normal use (recommended): a self-contained build.**

1. Run `pnpm build:extension` (same as `pnpm --filter @prospectai/extension build`).
2. Open `chrome://extensions` and enable Developer mode.
3. Remove any older ProspectAI entry, select **Load unpacked**, and choose `apps/extension/dist`.
4. Pin ProspectAI and open it on a public `http` or `https` website tab.

This build talks to the web app on `http://localhost:3000`, so keep `pnpm dev:web` and
`pnpm dev:worker` running. After pulling new code, rebuild and press the reload icon on the card.

**Hot reload while editing extension code: the dev server.**

`pnpm dev:extension` (also started by `pnpm dev`) writes `apps/extension/dist-dev`. That folder is
only a loader: if Vite is not running on `localhost:5173`, the popup shows a **"Vite Dev Mode,
Cannot connect to the Vite Dev Server"** page. Load `dist-dev` only while the dev server runs.
If you see that page, either start `pnpm dev:extension` again or switch to the `dist` build above.

Reopen the popup after UI edits. Reload the extension after manifest or service-worker lifecycle changes.

After analysis submission, the extension polls `GET /api/v1/analysis-jobs/:jobId`. The endpoint resolves a hashed extension bearer token or hashed web session, derives the authoritative organization, and returns only that tenant's job.

## API and worker behavior

The backend is implemented as Next.js route handlers. `GET /api/health/live` is the liveness check. Job progress is served with `Cache-Control: private, no-store`.

The worker runs the HTTP-first crawler, deterministic evidence engine, Website Score, service recommendation, and Opportunity Score pipeline. When no AI provider is configured, it persists a truthful partial analysis with deterministic results instead of reporting fake AI success.

## Environment scopes

All processes load root `.env`. Configuration is validated only when its capability starts:

- `DATABASE_URL`: Prisma, API persistence, and worker queue
- `SESSION_SECRET`, `EXTENSION_TOKEN_PEPPER`: web sessions and extension polling authentication
- `OPENAI_API_KEY`: AI provider adapter
- `RESEND_API_KEY`: email provider adapter
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`: billing adapter
- `NEXT_PUBLIC_*`: browser-visible web URLs
- `VITE_*`: browser-visible extension URLs

Never put secrets in `NEXT_PUBLIC_*` or `VITE_*` values.

## Maintenance

Run the safe, idempotent cleanup task manually or from any scheduler:

```powershell
pnpm --filter @prospectai/worker maintenance
```

It expires guest sessions and extension handoffs and purges expired raw extracted text. It does not delete organizations, registered analyses, or leads. No paid scheduler is required for development.

## Verification

```powershell
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm --filter @prospectai/web build
pnpm --filter @prospectai/extension build
pnpm --filter @prospectai/worker build
```

## Troubleshooting

- Prisma or the worker reports `DATABASE_URL` missing: configure the root `.env` and restart the command.
- The worker cannot connect: verify the PostgreSQL host, TLS options, credentials, migration status, and network access.
- Jobs remain active after a worker stops: wait for the lock timeout and recovery interval, or restart a worker to run recovery immediately.
- Port 3000 is occupied: stop the existing listener. If another port is intentional, update all `NEXT_PUBLIC_*` and `VITE_*` URLs together.
- The extension cannot reach Vite: keep `pnpm dev:extension` running and reload the unpacked extension.
- Node 25 emits a Web Storage warning: use the repository web scripts, which disable Node's incomplete server-side implementation without changing browser storage.
