# ProspectAI Chrome extension

| Command (from the repo root)      | Output folder                    | Load it in Chrome?                                   |
| --------------------------------- | -------------------------------- | ---------------------------------------------------- |
| `pnpm build:extension`            | `apps/extension/dist`            | Yes. Self-contained, talks to `localhost:3000`.      |
| `pnpm build:extension:production` | `apps/extension/dist-production` | Yes. Talks to your deployed HTTPS app. Store upload. |
| `pnpm dev:extension`              | `apps/extension/dist-dev`        | Only while that command is running (hot reload).     |

To load: `chrome://extensions` → Developer mode on → remove any older ProspectAI → **Load unpacked** →
pick the folder above.

If the popup says **"Vite Dev Mode, Cannot connect to the Vite Dev Server on http://localhost:5173"**, Chrome
has a dev-server folder loaded and Vite is not running. Run `pnpm build:extension`, remove the extension and
load `apps/extension/dist` instead.

Both build commands end with `scripts/verify-standalone.mjs`, which fails if the output is a dev-server loader.
Production setup (URLs, Windows, Chrome Web Store): `docs/extension-production-build.md`. Local stack:
`docs/local-development.md`.
