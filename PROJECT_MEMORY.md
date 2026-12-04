# Project Memory

Memory version: 20
Last updated: 2026-12-04 14:03 +03:00 (Africa/Nairobi)
Updated by: Codex
Agent session/task: Publish the approved Pulse Cloud mobile release

## RESUME HERE

- State: `https://pulsecloud.co.ke/` serves the prior release. The mobile update is tested locally for the landing page, service pages and admin lead desk. VERIFIED (`git status`, Chromium phone-width tests and isolated MariaDB flows, 2026-12-04 13:47 +03:00).
- Next action: Publish the approved mobile change to `origin/main` and create a pinned updater for William's existing VPS session. Preserve the live `.env`, database, Nginx configuration and private PM2 home. Do not run the fresh installer again.
- Cold start: From the workspace run `cd pulse-cloud`, then `npm ci`. Configure a MySQL schema and private `.env` as described in `README.md`. Run `npm run db:migrate`, then `npm start`. The app binds to 127.0.0.1:4173 by default. VERIFIED (npm ci-equivalent install, direct migration and Node startup, 2026-12-03 14:58 +03:00). Stop if the port is occupied by an unidentified service.
- Prove it works: Run `(Invoke-WebRequest http://127.0.0.1:4173/healthz -UseBasicParsing).Content.Trim()`. Expected output: `ok`. VERIFIED (health route, 2026-12-03 15:07 +03:00).

## Unknowns / Landmines

- `origin` is the public `https://github.com/codeswindler/pulseresellership.git`. The remote advertised no branches before the first authorized commit. VERIFIED (`git ls-remote --symref origin HEAD 'refs/heads/*'`, 2026-12-03 15:14 +03:00).
- The certificate for `pulsecloud.co.ke` is valid through 2027-03-04 and Certbot reported scheduled renewal. VERIFIED (William's cutover transcript and Node `getPeerCertificate`, 2026-12-04 13:37 +03:00). A scheduled renewal run, PM2 reboot recovery and actual authenticated admin viewing remain UNVERIFIED.
- Both paste scripts are local untracked artifacts and the application deploys a pinned GitHub revision. The live cutover was run by William. Do not rerun the fresh installer against the live resources. VERIFIED (`git status --short` and William's cutover transcript, 2026-12-04 13:37 +03:00).
- SSH reached the known VPS host, but the session's available credentials were rejected for `wilson`. VERIFIED (`ssh -o BatchMode=yes -o StrictHostKeyChecking=yes`, 2026-12-04 14:02 +03:00). Use William's existing SSH terminal for the pinned updater.
- The installer accepts only a fresh `pulsecloudresellership` local TCP database with dedicated runtime and migration grants. Re-runs against populated schemas or existing app directories stop. Separate HTTPS proxy hookup and app-specific reboot registration are outside the installer. VERIFIED (MariaDB guard harness, 2026-12-03 15:18 +03:00, and final script inspection, 2026-12-04 11:44 +03:00).
- The local wrapper renames the DB and directory only for this install and uses new, scoped account names. Old `pulsecloudresellership` and its accounts were created by William and are left alone. VERIFIED (user terminal transcript and local code inspection, 2026-12-04 13:12 +03:00). Do not remove old resources without confirming usage and receiving authorization.
- The wrapper requires real, root-controlled `/var` and `/var/www` directories and refuses an existing target. The successful VPS transcript confirms that these preflight checks passed. Re-running after installation will stop on the existing target. VERIFIED (wrapper source review and William's successful VPS transcript, 2026-12-04 13:27 +03:00).
- The named VPS wrapper adapts the published installer's password prompt, validation and hash helper together. The original installer and standalone README path retain their 16-character policy. VERIFIED (pinned Git source and adapted Bash fixture, 2026-12-04 13:21 +03:00).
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
- Only the exact VPS application directory is created with sudo and assigned to `wilson`, with mode `0700`. The adapted installer checks that it is private and empty before writing. Enforced in `pulse-cloud/pulse-resellership-vps.paste.sh:18`, `:63` and `:112`. VERIFIED (source review and Bash fixtures for missing, empty, wrong-mode and populated directories, 2026-12-04 13:16 +03:00).
- The VPS wrapper passes the admin password privately and uses the pinned salt and scrypt hash format. Enforced in `pulse-cloud/pulse-resellership-vps.paste.sh:83` and `:132`. VERIFIED (Bash fixture, four-character and longer hash verification, three-character and mismatch rejection, 2026-12-04 13:21 +03:00).
- The cutover owns one new Nginx drop-in, requests only the apex through Certbot webroot, requires a validated config before reload, and changes only the named PM2 process in the private PM2 home. Enforced in `pulse-cloud/pulse-resellership-https.paste.sh:35`, `:91`, `:145` and `:170`. Production certificate issuance, HTTP redirect, proxy health and isolated app restart verified from William's cutover transcript and public HTTP requests. VERIFIED (transcript and Node HTTPS checks, 2026-12-04 13:37 +03:00).

## Environment

- Node 24.13 locally, Node 22.13+ supported by package config. mysql2 3.26.1 installed and locked. VERIFIED (`node --version` and `npm ls --depth=0`, 2026-12-03 14:59 +03:00).
- Production layout is HTTPS reverse proxy, one loopback Node worker in PM2, and MySQL with a least-privilege app account. `.env` is ignored and never published. PM2 restart resets sessions, not persisted leads. VERIFIED (PM2 isolated smoke, Git ignore rules and DB restart regression, 2026-12-03 15:06 +03:00).
- The local preview uses a random fixture admin hash and test data. It is not a live account. Create a unique production admin using `npm run admin:hash` and the README workflow. VERIFIED (local service start, 2026-12-03 15:07 +03:00).

## Artifacts and Verification

- Mobile layout checks covered 320–1024px and desktop at 1440px, including short landscape navigation, keyboard focus, all walkthrough tabs, repeat reveals, LeaseMaster, service prefill, a real enquiry and admin status update in isolated MariaDB, and zero tested WCAG violations. VERIFIED (Chromium Playwright, axe and `npm test`, 2026-12-04 13:47 +03:00). Physical-device Safari and live release remain UNVERIFIED.
- The mobile hero WebP is 26,542 bytes and the property WebP is 94,710 bytes, about 73% smaller combined than their original JPEGs. Desktop uses the original JPEG sources. VERIFIED (filesystem sizes and Chromium `currentSrc`, 2026-12-04 13:47 +03:00).
- `pulse-cloud/server.mjs`, `schema.sql`, `database.mjs`, `migrate.mjs`, `views.mjs`, `ecosystem.config.cjs` and `README.md` implement and document the VPS app. `services.mjs` owns SEO data. VERIFIED (`git status` and local app health, 2026-12-03 15:07 +03:00).
- `pulse-cloud/dist/assets/favicon.png` is a 96px square from the existing logo. PulseLynk catalogue copy and independent route are linked from `pulse-cloud/dist/index.html:211`. VERIFIED (PNG dimensions, favicon route and public portal, 2026-12-03 15:07 +03:00).
- Browser regression covered public PulseLynk enquiry, admin access/search/status/internal notes/manual lead, duplicate/invalid requests, process restart persistence, Nairobi timestamps, eight canonical pages, 320px header motion, and reduced motion. Mobile public and desktop admin accessibility scans returned zero tested violations. `npm audit` found zero known vulnerabilities. VERIFIED (Chrome Playwright, axe-core, npm test/audit, 2026-12-03 15:06 +03:00).
- Release checks before staging returned two passing Node tests, successful JS syntax checks, and HTTP 200 on the local database health endpoint. VERIFIED (`npm test`, `node --check server.mjs` and `node --check dist/site.js`, 2026-12-03 15:14 +03:00).
- Artifacts are `pulse-cloud/deploy-vps.paste.sh`, `pulse-cloud/pulse-resellership-vps.paste.sh` and the shared VPS instructions in `pulse-cloud/README.md:31`. Named wrapper installation completed with both app tests passing and lead schema ready on Linux. VERIFIED (William's successful VPS transcript, 2026-12-04 13:27 +03:00).
- All nine public URLs, their canonical tags, the favicon, robots and sitemap, the anonymous admin redirect and no-store/noindex login headers passed on the deployed site. Voice, PulseLynk and LeaseMaster each returned HTTP 200. A labelled synthetic enquiry returned HTTP 201 and `saved:true`; the insertion code does not send an email or WhatsApp message. VERIFIED (external Node fetch and pinned `server.mjs`, 2026-12-04 13:37 +03:00).

## Session Log

### 2026-12-04 14:03 +03:00 — Codex

Goal: Commit, push and prepare the rollout of the approved mobile changes.
Changed: Recorded approval, verified the existing Git remote and rechecked the release.
Verification: Remote `main` matched local baseline, `npm test` and JavaScript syntax passed. Batch SSH authentication failed on the known VPS.
Next: Commit and push the intended mobile paths, verify the remote commit and prepare a rollback-capable VPS command.

### 2026-12-04 13:47 +03:00 — Codex

Goal: Improve phone navigation, scanning, enquiries and the lead desk.
Changed: Compacted mobile layouts and forms, added responsive image variants, and reflowed lead rows without a horizontal scroll requirement.
Files: `pulse-cloud/dist/{index.html,styles.css,secondary.css,site.js}`, two mobile WebPs, `views.mjs`, `web-assets.mjs`, `PROJECT_MEMORY.md`.
Verification: Phone and desktop widths, keyboard and touch nav, reveal replay, WebPs, real enquiry and admin flow in isolated MariaDB, WCAG scans, `npm test` and script syntax passed.
Next: Await explicit commit and push permission before updating the VPS. No production file, database or PM2 changes performed.

### 2026-12-04 13:37 +03:00 — Codex

Goal: Verify the public marketing site and lead capture after William's successful cutover.
Changed: Updated the local handoff and submitted one labelled synthetic enquiry through the live website API.
Files: `PROJECT_MEMORY.md`.
Verification: Valid apex TLS, HTTP 301, health, nine canonical URLs, favicon, admin gate, three existing portal HTTP checks, and lead save 201. No email or WhatsApp sent.
Next: Check the test lead from the authenticated admin dashboard. Reboot restoration and an actual certificate renewal are still unverified. No new commit or push.

### 2026-12-04 13:32 +03:00 — Codex

Goal: Prepare a shared-VPS HTTPS cutover after the read-only preflight.
Changed: Wrote an apex-only Nginx and Certbot webroot cutover with isolated PM2 proxy settings and validation rollback.
Files: `pulse-cloud/pulse-resellership-https.paste.sh`, `PROJECT_MEMORY.md`.
Verification: VPS preflight confirmed loopback health, the Nginx include and Certbot. Bash syntax and seven local cutover/rollback scenarios passed. Direct public HTTPS still reported a name mismatch.
Next: William runs the HTTPS cutover on the VPS. Live certificate issuance, reload, login and lead capture are pending. No production changes performed by Codex.

### 2026-12-04 13:27 +03:00 — Codex

Goal: Check William's install transcript and identify the remaining go-live work.
Changed: Recorded the successful private deployment and gathered the public DNS and TLS baseline.
Files: `PROJECT_MEMORY.md`.
Verification: VPS transcript shows both tests passing, dedicated schema ready, isolated PM2 online, and loopback health confirmed. Public TLS mismatch persists and the voice portal returned HTTP 200.
Next: Get the read-only Nginx and Certbot results before adding the apex HTTPS route. No new server changes or Git push by Codex.

- 2026-12-04 13:21 +03:00 — Codex adapted the named VPS wrapper's password checks and hash helper to accept four characters, preserved the hash format, and verified checksum, Bash, password boundaries and two app tests. VPS retry remained pending.

- 2026-12-04 13:16 +03:00 — Codex set `/var/www/pulseresellership` as the deploy directory with parent, ownership and permission checks. Pinned checksum, Bash syntax and directory/answer fixtures passed. VPS execution remained next.

- 2026-12-04 13:12 +03:00 — Codex added a host-specific wrapper with separate database ownership and eight preset answers. The pinned checksum, substitutions, Bash syntax and private input fixture passed. Next was William's private VPS install.

- 2026-12-04 12:00 +03:00 — Codex added health checks and a dedicated-vhost example, prepared the installer, README and memory, and rechecked Bash, release tests and the remote. Next was verifying GitHub and providing the pinned steps for a concrete VPS.

- 2026-12-04 11:44 +03:00 — Codex added the pinned installer and VPS guidance with private DB/PM2, conflict checks, targeted cleanup and health verification. Bash, preflight/listener fixtures, isolated MariaDB grants and clean npm tests passed. Deployment awaited VPS and domain details.

- 2026-12-03 15:14 +03:00 — Codex prepared the first authorized GitHub release with the tested landing site, lead desk, deployment and handoff files. Tests, syntax, local DB health, auth config and remote branch checks passed. Next was remote verification and VPS deployment.

- 2026-12-03 15:07 +03:00 — Codex added leads/admin, MySQL/PM2, SEO, favicon, animated cloud and PulseLynk. Browser, database, restart, SEO, npm and accessibility checks passed. Deployment awaited permission, SSH target and domain.

- 2026-12-03 14:47 +03:00 — Codex linked the confirmed voice login from the Call Center walkthrough. Login returned 200 and separate-tab, enquiry and responsive flows passed. The voice portal remained separate from publication.

- 2026-12-03 14:43 +03:00 — Codex enabled repeat scroll reveals when returning downward. Desktop and mobile replay, keyboard focus, direct tabs and reduced motion passed. Publication remained pending.

- 2026-12-03 14:39 +03:00 — Codex added preferred rent accounts to LeaseMaster copy and staggered individual reveals. Six widths, keyboard and anchor behavior, reduced-motion and no-JavaScript fallbacks, and enquiry prefill passed. Hosting and push remained pending.

- 2026-12-03 14:31 +03:00 — Codex added LeaseMaster property imagery and interactive steps, scroll reveals and ocean waves. Preview/image HTTP, responsive and accessibility checks, keyboard, deep links and seven draft paths passed. No matching host had been found.

- 2026-12-03 14:15 +03:00 — Codex created seven independent catalogue entries, four shareable communications walkthroughs and three standalone details. Six widths, enquiry drafts, keyboard/mobile navigation, deep links and accessibility passed. Publication awaited authorization and a destination.

- 2026-12-03 14:07 +03:00 — Codex added LeaseMaster, custom systems, and website development with their own enquiries and wider mobile navigation. LeaseMaster returned HTTP 200. Six widths, buyer flows, and desktop/mobile accessibility checks passed. Email was skipped and publication remained pending.

- 2026-12-03 12:10 +03:00 — Codex used the five-page communications proposal to refine the sky-blue landing page and add service detail, sector scenarios and rollout guidance. Supplier rates and guarantees were omitted. Responsive, keyboard, FAQ, WhatsApp draft and accessibility checks passed. Email skipped and launch remained pending.

- 2026-12-02 22:24 +03:00 — Codex completed the sky-blue landing page, four service paths, enquiry handoffs and benchmark. Five widths and axe passed after an accessible-name fix. No message sent. Publication awaited authorization and a destination.

- 2026-12-02 22:15 +03:00 — Codex began competitor benchmarking and initialized the handoff files and preliminary assets. `git rev-parse --show-toplevel` confirmed no repository. Page implementation and verification followed.
