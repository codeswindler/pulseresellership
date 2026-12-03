# Project Memory

Memory version: 10
Last updated: 2026-12-03 15:14 +03:00 (Africa/Nairobi)
Updated by: Codex (gpt-6.2-sol)
Agent session/task: Authorized first GitHub release of the Pulse Cloud site

## RESUME HERE

- State: The app passes local tests and health checks. William authorized the first commit and push to the verified codeswindler GitHub origin. The VPS and marketing hostname are pending. VERIFIED (William's confirmation, `npm test`, local health 200 and `git remote -v`, 2026-12-03 15:14 +03:00).
- Next action: Compare `git rev-parse HEAD` with `git ls-remote origin refs/heads/main` to confirm the published source, then obtain the intended SSH user/host and marketing domain. Read `pulse-cloud/README.md` before deployment.
- Cold start: From the workspace run `cd pulse-cloud`, then `npm ci`. Configure a MySQL schema and private `.env` as described in `README.md`. Run `npm run db:migrate`, then `npm start`. The app binds to 127.0.0.1:4173 by default. VERIFIED (npm ci-equivalent install, direct migration and Node startup, 2026-12-03 14:58 +03:00). Stop if the port is occupied by an unidentified service.
- Prove it works: Run `(Invoke-WebRequest http://127.0.0.1:4173/healthz -UseBasicParsing).Content.Trim()`. Expected output: `ok`. VERIFIED (health route, 2026-12-03 15:07 +03:00).

## Unknowns / Landmines

- `origin` is the public `https://github.com/codeswindler/pulseresellership.git`. The remote advertised no branches before the first authorized commit. VERIFIED (`git ls-remote --symref origin HEAD 'refs/heads/*'`, 2026-12-03 15:14 +03:00).
- SSH target, marketing hostname, reverse proxy, production database, and live lead delivery are UNVERIFIED. The existing Voice Cloud and PulseLynk hosts are product portals and are outside this deployment. Workspace root was the only configured project Git checkout touched. VERIFIED (provided workspace roots and `git remote -v`, 2026-12-03 15:14 +03:00).
- Local DB smoke tests used isolated MariaDB 12.1.2 on port 43316, not the separate existing service. Production Oracle MySQL, Google indexing and real payment transactions are UNVERIFIED.
- Direct WhatsApp/email contacts bypass site lead intake. After a successful website enquiry, optional continuation links are offered. No actual external message or email test was performed. VERIFIED (Chrome Playwright and site.js, 2026-12-03 15:06 +03:00).
- The live PulseLynk portal returned HTTP 200 and publicly described choosing a Wi-Fi pass, M-Pesa approval and automatic device connection. VERIFIED (Chrome Playwright public portal, 2026-12-03 15:04 +03:00). Coverage and package pricing were not inferred.

## Invariants

- Public submissions are recorded before showing a success receipt. One retry key cannot create extra records. Enforced in `pulse-cloud/server.mjs:137` and `schema.sql`. VERIFIED (Chrome and API test with duplicate request ID, 2026-12-03 15:06 +03:00).
- Admin data requires a session, mutations require the exact configured origin, and private responses use no-store and noindex. Enforced in `pulse-cloud/server.mjs:146` and `:216`. VERIFIED (anonymous/foreign-origin checks, login, Secure cookie and logout, 2026-12-03 15:06 +03:00).
- Lead contact details and notes are never printed in server errors. Admin user input is escaped in `pulse-cloud/views.mjs:3`. VERIFIED (`npm test` and test HTML containing a script-shaped enquiry, 2026-12-03 15:06 +03:00).
- The marketing host gets canonical URLs from `PUBLIC_ORIGIN`. Production sitemap includes the home and eight service pages, excludes admin, and exposes no loopback URLs. Enforced in `pulse-cloud/server.mjs:248` and `views.mjs:27`. VERIFIED (production mode HTTP test, 2026-12-03 15:06 +03:00).
- Public copy uses no double hyphens. Logo mark animates separately from the wordmark and respects reduced motion. Enforced by `pulse-cloud/dist/styles.css:44` and reduced-motion media rule. VERIFIED (Chrome logo checks and rendered service page scan, 2026-12-03 15:06 +03:00).

## Environment

- Node 24.13 locally, Node 22.13+ supported by package config. mysql2 3.26.1 installed and locked. VERIFIED (`node --version` and `npm ls --depth=0`, 2026-12-03 14:59 +03:00).
- Production layout is HTTPS reverse proxy, one loopback Node worker in PM2, and MySQL with a least-privilege app account. `.env` is ignored and never published. PM2 restart resets sessions, not persisted leads. VERIFIED (PM2 isolated smoke, Git ignore rules and DB restart regression, 2026-12-03 15:06 +03:00).
- The local preview uses a random fixture admin hash and test data. It is not a live account. Create a unique production admin using `npm run admin:hash` and the README workflow. VERIFIED (local service start, 2026-12-03 15:07 +03:00).

## Artifacts and Verification

- `pulse-cloud/server.mjs`, `schema.sql`, `database.mjs`, `migrate.mjs`, `views.mjs`, `ecosystem.config.cjs` and `README.md` implement and document the VPS app. `services.mjs` owns SEO data. VERIFIED (`git status` and local app health, 2026-12-03 15:07 +03:00).
- `pulse-cloud/dist/assets/favicon.png` is a 96px square from the existing logo. PulseLynk catalogue copy and independent route are linked from `pulse-cloud/dist/index.html:211`. VERIFIED (PNG dimensions, favicon route and public portal, 2026-12-03 15:07 +03:00).
- Browser regression covered public PulseLynk enquiry, admin access/search/status/internal notes/manual lead, duplicate/invalid requests, process restart persistence, Nairobi timestamps, eight canonical pages, 320px header motion, and reduced motion. Mobile public and desktop admin accessibility scans returned zero tested violations. `npm audit` found zero known vulnerabilities. VERIFIED (Chrome Playwright, axe-core, npm test/audit, 2026-12-03 15:06 +03:00).
- Release checks before staging returned two passing Node tests, successful JS syntax checks, and HTTP 200 on the local database health endpoint. VERIFIED (`npm test`, `node --check server.mjs` and `node --check dist/site.js`, 2026-12-03 15:14 +03:00).

## Session Log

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

### 2026-12-03 14:43 +03:00 — Codex

Goal: Replay content reveals after scrolling above them and returning downward.
Changed: Content remains observed and resets only after it exits below the viewport. Background waves retain their one-time trigger.
Files: `pulse-cloud/dist/site.js`, `PROJECT_MEMORY.md`.
Verification: Replay at desktop and mobile widths, keyboard focus, direct tabs, and reduced motion passed.
Next: Review the local preview. Hosting destination and push authorization are still open.

### 2026-12-03 14:39 +03:00 — Codex

Goal: Include preferred-account rent payments in LeaseMaster copy and make scroll reveals visible per item.
Changed: Updated catalogue and property workflow text, added individual reveal targets and desktop stagger, preserved direct-link and keyboard visibility.
Files: `pulse-cloud/dist/index.html`, `pulse-cloud/dist/styles.css`, `pulse-cloud/dist/site.js`, `PROJECT_MEMORY.md`.
Verification: Six widths, measured stagger, direct links, focus behavior, reduced-motion/no-JavaScript fallbacks, and enquiry prefill passed.
Next: Review the local preview. No hosting destination or source push authorization was supplied in this task.

### 2026-12-03 14:31 +03:00 — Codex

Goal: Add motion and graphics to the Pulse Cloud marketing site, with a LeaseMaster showcase, scroll reveals and ocean waves.
Changed: Added native expandable property steps, generated apartment illustration, optional motion behind key blue sections, and a preview image route.
Files: `pulse-cloud/dist/index.html`, `styles.css`, `site.js`, `assets/leasemaster-residences.jpg`, `pulse-cloud/preview.mjs`, `pulse-cloud/README.md`, `PROJECT_MEMORY.md`.
Verification: Preview and image HTTP 200. Responsive, reduced-motion, accessibility, keyboard, deep links, and seven WhatsApp draft checks passed.
Next: Obtain the public hosting destination and explicit source-push permission. No Git remote or matching hosted Site was found.

- 2026-12-03 14:15 +03:00 — Codex created seven independent catalogue entries, four shareable communications walkthroughs and three standalone details. Six widths, enquiry drafts, keyboard/mobile navigation, deep links and accessibility passed. Publication awaited authorization and a destination.

- 2026-12-03 14:07 +03:00 — Codex added LeaseMaster, custom systems, and website development with their own enquiries and wider mobile navigation. LeaseMaster returned HTTP 200. Six widths, buyer flows, and desktop/mobile accessibility checks passed. Email was skipped and publication remained pending.

- 2026-12-03 12:10 +03:00 — Codex used the five-page communications proposal to refine the sky-blue landing page and add service detail, sector scenarios and rollout guidance. Supplier rates and guarantees were omitted. Responsive, keyboard, FAQ, WhatsApp draft and accessibility checks passed. Email skipped and launch remained pending.

- 2026-12-02 22:24 +03:00 — Codex completed the sky-blue landing page, four service paths, enquiry handoffs and benchmark. Five widths and axe passed after an accessible-name fix. No message sent. Publication awaited authorization and a destination.

- 2026-12-02 22:15 +03:00 — Codex began competitor benchmarking and initialized the handoff files and preliminary assets. `git rev-parse --show-toplevel` confirmed no repository. Page implementation and verification followed.
