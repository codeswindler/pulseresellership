# Project Memory

Memory version: 12
Last updated: 2026-12-04 12:00 +03:00 (Africa/Nairobi)
Updated by: Codex (gpt-6.2-sol)
Agent session/task: Authorized publication of the shared VPS installer and runbook

## RESUME HERE

- State: William authorized publication of the shared-VPS installer and runbook to codeswindler. The installer still fetches the tested app revision `1d1c1342293bbc1db3e4bf66ed65ee5777c9e111`. No live VPS change was made. VERIFIED (William's confirmation, Bash checks, `npm test` and verified Git remote, 2026-12-04 12:00 +03:00).
- Next action: Read `pulse-cloud/README.md:31`. Provision the dedicated database and users, use the one-paste script as the non-root deployment user, and confirm `curl --noproxy '*' -fsS http://127.0.0.1:43173/healthz` returns `ok` before public proxy hookup.
- Cold start: From the workspace run `cd pulse-cloud`, then `npm ci`. Configure a MySQL schema and private `.env` as described in `README.md`. Run `npm run db:migrate`, then `npm start`. The app binds to 127.0.0.1:4173 by default. VERIFIED (npm ci-equivalent install, direct migration and Node startup, 2026-12-03 14:58 +03:00). Stop if the port is occupied by an unidentified service.
- Prove it works: Run `(Invoke-WebRequest http://127.0.0.1:4173/healthz -UseBasicParsing).Content.Trim()`. Expected output: `ok`. VERIFIED (health route, 2026-12-03 15:07 +03:00).

## Unknowns / Landmines

- `origin` is the public `https://github.com/codeswindler/pulseresellership.git`. The remote advertised no branches before the first authorized commit. VERIFIED (`git ls-remote --symref origin HEAD 'refs/heads/*'`, 2026-12-03 15:14 +03:00).
- SSH target, marketing hostname, reverse proxy, production database, and live lead delivery are UNVERIFIED. The existing Voice Cloud and PulseLynk hosts are product portals and are outside this deployment. Workspace root was the only configured project Git checkout touched. VERIFIED (provided workspace roots and `git remote -v`, 2026-12-03 15:14 +03:00).
- The installer accepts only a fresh `pulsecloudresellership` local TCP database with dedicated runtime and migration grants. Re-runs against populated schemas or existing app directories stop. Separate HTTPS proxy hookup and app-specific reboot registration are outside the installer. VERIFIED (MariaDB guard harness, 2026-12-03 15:18 +03:00, and final script inspection, 2026-12-04 11:44 +03:00).
- Local DB smoke tests used isolated MariaDB 12.1.2 on port 43316, not the separate existing service. Production Oracle MySQL, Google indexing and real payment transactions are UNVERIFIED.
- Direct WhatsApp/email contacts bypass site lead intake. After a successful website enquiry, optional continuation links are offered. No actual external message or email test was performed. VERIFIED (Chrome Playwright and site.js, 2026-12-03 15:06 +03:00).
- The live PulseLynk portal returned HTTP 200 and publicly described choosing a Wi-Fi pass, M-Pesa approval and automatic device connection. VERIFIED (Chrome Playwright public portal, 2026-12-03 15:04 +03:00). Coverage and package pricing were not inferred.

## Invariants

- Public submissions are recorded before showing a success receipt. One retry key cannot create extra records. Enforced in `pulse-cloud/server.mjs:137` and `schema.sql`. VERIFIED (Chrome and API test with duplicate request ID, 2026-12-03 15:06 +03:00).
- Admin data requires a session, mutations require the exact configured origin, and private responses use no-store and noindex. Enforced in `pulse-cloud/server.mjs:146` and `:216`. VERIFIED (anonymous/foreign-origin checks, login, Secure cookie and logout, 2026-12-03 15:06 +03:00).
- Lead contact details and notes are never printed in server errors. Admin user input is escaped in `pulse-cloud/views.mjs:3`. VERIFIED (`npm test` and test HTML containing a script-shaped enquiry, 2026-12-03 15:06 +03:00).
- The marketing host gets canonical URLs from `PUBLIC_ORIGIN`. Production sitemap includes the home and eight service pages, excludes admin, and exposes no loopback URLs. Enforced in `pulse-cloud/server.mjs:248` and `views.mjs:27`. VERIFIED (production mode HTTP test, 2026-12-03 15:06 +03:00).
- Public copy uses no double hyphens. Logo mark animates separately from the wordmark and respects reduced motion. Enforced by `pulse-cloud/dist/styles.css:44` and reduced-motion media rule. VERIFIED (Chrome logo checks and rendered service page scan, 2026-12-03 15:06 +03:00).
- The one-paste script builds under a new private app directory, uses its own PM2 home and npm cache, binds only to loopback, and validates listener ownership. It never changes shared proxy, TLS, firewall, process or service settings. Enforced by `pulse-cloud/deploy-vps.paste.sh:62`, `:133` and `:175`; private listener and conflict checks pinned by a mock shell harness. VERIFIED (Bash syntax, final fail-closed harness and source review, 2026-12-04 11:44 +03:00).

## Environment

- Node 24.13 locally, Node 22.13+ supported by package config. mysql2 3.26.1 installed and locked. VERIFIED (`node --version` and `npm ls --depth=0`, 2026-12-03 14:59 +03:00).
- Production layout is HTTPS reverse proxy, one loopback Node worker in PM2, and MySQL with a least-privilege app account. `.env` is ignored and never published. PM2 restart resets sessions, not persisted leads. VERIFIED (PM2 isolated smoke, Git ignore rules and DB restart regression, 2026-12-03 15:06 +03:00).
- The local preview uses a random fixture admin hash and test data. It is not a live account. Create a unique production admin using `npm run admin:hash` and the README workflow. VERIFIED (local service start, 2026-12-03 15:07 +03:00).

## Artifacts and Verification

- `pulse-cloud/server.mjs`, `schema.sql`, `database.mjs`, `migrate.mjs`, `views.mjs`, `ecosystem.config.cjs` and `README.md` implement and document the VPS app. `services.mjs` owns SEO data. VERIFIED (`git status` and local app health, 2026-12-03 15:07 +03:00).
- `pulse-cloud/dist/assets/favicon.png` is a 96px square from the existing logo. PulseLynk catalogue copy and independent route are linked from `pulse-cloud/dist/index.html:211`. VERIFIED (PNG dimensions, favicon route and public portal, 2026-12-03 15:07 +03:00).
- Browser regression covered public PulseLynk enquiry, admin access/search/status/internal notes/manual lead, duplicate/invalid requests, process restart persistence, Nairobi timestamps, eight canonical pages, 320px header motion, and reduced motion. Mobile public and desktop admin accessibility scans returned zero tested violations. `npm audit` found zero known vulnerabilities. VERIFIED (Chrome Playwright, axe-core, npm test/audit, 2026-12-03 15:06 +03:00).
- Release checks before staging returned two passing Node tests, successful JS syntax checks, and HTTP 200 on the local database health endpoint. VERIFIED (`npm test`, `node --check server.mjs` and `node --check dist/site.js`, 2026-12-03 15:14 +03:00).
- Artifacts are `pulse-cloud/deploy-vps.paste.sh` and the matching shared VPS instructions in `pulse-cloud/README.md:31`. Inner and outer Bash syntax, low-space and occupied-port aborts, reserved host rejection, listener ownership, and pinned fetch/install/tests passed. Database guard tests rejected broader grants and a nonempty schema, migrated only the isolated schema, and round-tripped special characters in a protected local config. Full installer execution on Linux VPS remains UNVERIFIED. VERIFIED (Git Bash fixture, pinned Git checkout, npm test, and isolated MariaDB guard tests, 2026-12-04 11:44 +03:00).

## Session Log

### 2026-12-04 12:00 +03:00 — Codex

Goal: Publish the one-paste VPS installer with concrete operator steps.
Changed: Added separate health checks and a dedicated-vhost example. Prepared the installer, README and eligible memory for the verified GitHub origin.
Files: `pulse-cloud/deploy-vps.paste.sh`, `pulse-cloud/README.md`, `PROJECT_MEMORY.md`.
Verification: Rechecked Bash syntax, release tests, and remote state before commit.
Next: Verify GitHub and give William the checksum-pinned download and install instructions. Wait for a concrete host before any VPS action.

### 2026-12-04 11:44 +03:00 — Codex

Goal: Provide a safe one-paste first install for a shared production VPS.
Changed: Added a pinned GitHub installer with private DB and PM2 scopes, conflict checks, health verification, and targeted failure cleanup. Added provisioning and proxy guidance.
Files: `pulse-cloud/deploy-vps.paste.sh`, `pulse-cloud/README.md`, `PROJECT_MEMORY.md`.
Verification: Bash syntax, simulated preflight and listener checks, real isolated MariaDB grant checks, and clean pinned npm installation/tests passed.
Next: Obtain the SSH target and marketing hostname, provision scoped DB accounts, and run the installer. No new Git push or VPS change was made.

### 2026-12-03 15:14 +03:00 — Codex

Goal: Make the first authorized GitHub release with the landing site, lead desk, and deployment files.
Changed: Prepared the tested application and eligible handoff files for the verified codeswindler origin.
Verification: Tests, JavaScript syntax, local DB health, auth configuration, and remote branch inventory checked before commit.
Next: Compare local and remote main refs, then deploy once the separate marketing domain and SSH target are supplied.

### 2026-12-03 15:07 +03:00 — Codex

Goal: Add website leads, staff admin, MySQL/PM2 setup, product SEO, favicon, bigger animated cloud and PulseLynk.
Changed: Added Node backend, durable lead table and admin workflow, eight search pages, portal link, and an updated brand mark. Configured the verified GitHub remote.
Files: `pulse-cloud/` backend, views, SEO data, schema and PM2 config; landing assets and scripts; `.gitignore`; `PROJECT_MEMORY.md`.
Verification: MariaDB-backed Chrome flows, restart durability, duplicate handling, local PM2 production profile, SEO routes, logo motion, npm tests and accessibility passed.
Next: Get explicit commit and push permission, SSH target and public marketing domain; use `pulse-cloud/README.md` to deploy.

### 2026-12-03 14:47 +03:00 — Codex

Goal: Link from the Call Center walkthrough to Pulse Cloud's confirmed voice platform.
Changed: Added the HTTPS sign-in link and responsive CTA layout.
Files: `pulse-cloud/dist/index.html`, `pulse-cloud/dist/styles.css`, `PROJECT_MEMORY.md`.
Verification: External login returned 200. Separate-tab link, Call Center enquiry, and three viewport sizes passed.
Next: Keep the live voice platform distinct from the marketing-site publication destination.

- 2026-12-03 14:43 +03:00 — Codex enabled repeat scroll reveals when returning downward. Desktop and mobile replay, keyboard focus, direct tabs and reduced motion passed. Publication remained pending.

- 2026-12-03 14:39 +03:00 — Codex added preferred rent accounts to LeaseMaster copy and staggered individual reveals. Six widths, keyboard and anchor behavior, reduced-motion and no-JavaScript fallbacks, and enquiry prefill passed. Hosting and push remained pending.

- 2026-12-03 14:31 +03:00 — Codex added LeaseMaster property imagery and interactive steps, scroll reveals and ocean waves. Preview/image HTTP, responsive and accessibility checks, keyboard, deep links and seven draft paths passed. No matching host had been found.

- 2026-12-03 14:15 +03:00 — Codex created seven independent catalogue entries, four shareable communications walkthroughs and three standalone details. Six widths, enquiry drafts, keyboard/mobile navigation, deep links and accessibility passed. Publication awaited authorization and a destination.

- 2026-12-03 14:07 +03:00 — Codex added LeaseMaster, custom systems, and website development with their own enquiries and wider mobile navigation. LeaseMaster returned HTTP 200. Six widths, buyer flows, and desktop/mobile accessibility checks passed. Email was skipped and publication remained pending.

- 2026-12-03 12:10 +03:00 — Codex used the five-page communications proposal to refine the sky-blue landing page and add service detail, sector scenarios and rollout guidance. Supplier rates and guarantees were omitted. Responsive, keyboard, FAQ, WhatsApp draft and accessibility checks passed. Email skipped and launch remained pending.

- 2026-12-02 22:24 +03:00 — Codex completed the sky-blue landing page, four service paths, enquiry handoffs and benchmark. Five widths and axe passed after an accessible-name fix. No message sent. Publication awaited authorization and a destination.

- 2026-12-02 22:15 +03:00 — Codex began competitor benchmarking and initialized the handoff files and preliminary assets. `git rev-parse --show-toplevel` confirmed no repository. Page implementation and verification followed.
