# Pulse Cloud landing page

The full site runs on Node.js with MySQL. The public enquiry form records a lead, then offers optional WhatsApp or email handoffs. The direct phone and email links remain available to visitors. Messages sent directly through those apps are outside the website intake.

Staff sign in at `/admin` to search, filter and open leads, record a manual lead, and update its status and internal notes. Staff sessions expire after eight hours or a process restart. The records are stored in MySQL independently of sessions.

`node pulse-cloud/preview.mjs` from the workspace serves a read-only preview of the pages. Use the full server for lead capture and admin access.

## Run locally or deploy on a VPS

Run these commands from `pulse-cloud/` after installing Node.js 22.13 or newer and provisioning the MySQL database.

1. Run `npm ci`. Copy `.env.example` to `.env` and restrict its file permissions to the app user. Set the database host, user, and password. Keep `.env` out of Git. For production set `PUBLIC_ORIGIN` to the final HTTPS marketing origin without a path, and keep `HOST=127.0.0.1`.
2. Generate a unique admin password of at least 16 characters. On the VPS, the commands below read it without echoing it or placing it in the command line. Put the printed hash in `ADMIN_PASSWORD_HASH` in `.env`. Set `ADMIN_USER` to the staff username.

   ```bash
   read -r -s -p 'Admin password: ' pulse_admin_password
   printf '%s' "$pulse_admin_password" | npm run --silent admin:hash
   unset pulse_admin_password
   ```

3. Run `npm run db:migrate` with a database account that can create tables in the designated schema. Set the application credentials in `.env` to an account with SELECT, INSERT and UPDATE on the lead table. Back up that database on your existing schedule.
4. Run `npm start` for local development, or `pm2 start ecosystem.config.cjs` on the VPS. Run `pm2 save` after verifying the process and use `pm2 startup` with your VPS service manager if PM2 persistence is not already enabled. Keep one PM2 worker because staff sessions and request limits are process-local.
5. Configure the existing HTTPS reverse proxy for the marketing domain to forward to `http://127.0.0.1:4173` (or your selected port). Set `TRUST_PROXY=1` only when the proxy overwrites `X-Forwarded-For` with the real peer address. In Nginx, use `proxy_set_header X-Forwarded-For $remote_addr;` and `proxy_set_header Host $host;`. Leave the application port private.
6. Verify `/healthz` returns `ok`, sign in at `/admin`, and submit a sample enquiry. Confirm it appears in the lead desk. Remove test records according to your test-data process before opening the form to the public.

The eight service pages have separate titles, search descriptions and page URLs. In production the server uses the configured public origin for canonical links and `/sitemap.xml`. After deployment, verify the sitemap in Google Search Console. Development and staff pages are excluded from indexing.

Run `npm test` for the service metadata and private-page escaping checks.

## First deployment on a shared VPS

Use a dedicated, non-root Linux user with Git, Node.js 22.13 or newer, npm, PM2, curl, iproute2's `ss`, and at least 300 MiB of free space under the user's home. Give Pulse Cloud a new MySQL database named `pulsecloudresellership`. Have the database administrator provision local TCP accounts with distinct passwords and exactly these database privileges:

| Account | Privileges on `pulsecloudresellership.*` |
| --- | --- |
| `pulsecloud_migrate` | CREATE, SELECT |
| `pulsecloud_app` | SELECT, INSERT, UPDATE |

The administrator should confirm the schema and account names are unused before provisioning. The installer refuses an existing install directory, an occupied app port, a nonempty schema or accounts with wider grants. It does not manage database users or grants.

For a fresh local MySQL instance or a verified unused schema and usernames, the administrator can adapt this SQL. Replace both password placeholders through the administrator's private credential workflow. Run each statement separately and stop on any conflict.

```sql
CREATE DATABASE pulsecloudresellership CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pulsecloud_migrate'@'127.0.0.1' IDENTIFIED BY '<unique migration password>';
CREATE USER 'pulsecloud_app'@'127.0.0.1' IDENTIFIED BY '<different runtime password>';
GRANT CREATE, SELECT ON pulsecloudresellership.* TO 'pulsecloud_migrate'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE ON pulsecloudresellership.* TO 'pulsecloud_app'@'127.0.0.1';
```

Open `deploy-vps.paste.sh` and paste the entire block into the dedicated user's SSH terminal. It fetches the pinned, previously verified public Git commit, installs dependencies locally, runs the tests, migrates the empty schema, then starts only Pulse Cloud. It writes private settings under that user's `.pulsecloud-resellership/` directory. The final health check confirms that the expected PM2 process owns the loopback listener. On failure the installer stops only its own Pulse Cloud app if it started it, keeps the files and database for review, and never drops or overwrites an existing database.

The installer does not make the site public, change firewall or TLS settings, reload a proxy, or register a boot service. Review the listener first. Then add a dedicated HTTPS host in the VPS's existing proxy, verify that hostname does not already belong to another app, validate the full proxy configuration, and review its reload separately. Before accepting public leads, turn on `TRUST_PROXY=1` only if that proxy overwrites the forwarded IP header, as described above, then restart only the isolated Pulse Cloud worker. The script's final output contains the exact command to stop only Pulse Cloud. PM2 stores its own process list, but an app-specific boot service must be configured separately if reboot persistence is required.

Confirm the private application before changing public routing. If you selected a different port, substitute it in the command:

```bash
curl --noproxy '*' -fsS http://127.0.0.1:43173/healthz
```

The output should be `ok`. If the server uses Nginx, put the following location inside the dedicated HTTPS virtual host for the marketing domain. Keep all existing virtual hosts in place.

```nginx
location / {
    proxy_pass http://127.0.0.1:43173;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Run `nginx -t` before reloading through the existing service manager. Stop on a hostname conflict or any validation error. After the reload, check the existing sites again, verify the new public `/healthz`, and submit a labelled test enquiry to confirm it appears in `/admin`.

## Competitive benchmark

Reviewed 2026-12-02. This sample covers global communications platforms, channel specialists and regional messaging providers.

| Provider | What it presents clearly | How Pulse Cloud applies it |
| --- | --- | --- |
| [Twilio Flex](https://www.twilio.com/docs/flex/conversations) | Connects channel routing to developer concepts. | Give technical visitors a dedicated API path and a plain-language event-to-callback example. |
| [Infobip Conversations](https://www.infobip.com/docs/conversations) | Makes cross-channel agent work concrete with an explorable workspace. | Show an example customer follow-up spanning calls, WhatsApp and SMS. |
| [Sinch](https://sinch.com/) | Gives APIs, customer channels and use cases distinct routes. | Let visitors choose by solution or business use case. |
| [Aircall](https://aircall.io/) | Puts call routing and team workflows within reach of sales and support buyers. | Explain call routing through a customer-support example. |
| [Wati](https://www.wati.io/wp-content/uploads/2023/09/Ebook-whatsapp-wati.pdf) | Leads with practical WhatsApp workflows for sales and marketing. | Show a familiar customer conversation and make WhatsApp available as an enquiry channel. |
| [Africa’s Talking](https://help.africastalking.com/en/articles/2258472-how-do-i-start-sending-messages) | Makes sender ID and API setup prerequisites visible. | Invite buyers to bring destination markets, volumes and sender requirements. |
| [Celcom Africa](https://www.youtube.com/watch?v=qdZFzCXc1cg) | Connects bulk SMS to business systems and local buyer needs. | Show a locally relevant appointment reminder and ask about integrations in the sales flow. |

The resulting positioning gives business buyers a way to find the right channel and enough technical context for an integration discussion. The walkthroughs are illustrative. Confirm service specifics and coverage during the sales conversation.

## Proposal-led content

The landing page turns the supplied communications proposal into four buyer-facing themes. Call-center copy highlights IVR, skill-based routing, browser calling, supervisor tools, and outbound calling. Messaging copy shows how to use WhatsApp Business and branded bulk SMS for customer updates. The APIs section ties a CRM or application event to a customer message. The implementation section describes planning, configuration, training, and support.

Keep supplier commercials, private contacts, numerical availability commitments, and limits out of the public page unless Pulse Cloud confirms the relevant claims and William approves their inclusion. Any capability with configuration or carrier dependencies should be discussed in the demo or implementation scope.

## Hero image

Generated with built-in ImageGen and optimized for the website as `dist/assets/contact-center.jpg`.

> Use case: photorealistic-natural. Asset type: premium enterprise communications landing page hero, 3:2 landscape. Editorial photograph of a poised Kenyan woman customer support professional with natural braided hair pulled back, a discreet black boom headset and a dark navy tailored blazer over a warm cream top. She is at her workstation in a modern Nairobi office, listening attentively with a slight natural smile, gaze to camera left. Mid-torso framing. Place her mainly on the right half, with a blurred dark practical workstation and smoked glass on the left, vertical window geometry on the right. Cool teal glass and deep inky forest tones, warm daylight on her face from a large window, authentic skin texture, subtle editorial grain, 50mm natural photographic perspective. Premium banking campaign mood, quiet confidence, no staged stock-photo grin. Keep face clear and set slightly above the vertical center. No logos, no text, no watermark, no graphic overlays.

## LeaseMaster property image

Generated with built-in ImageGen and optimized as `dist/assets/leasemaster-residences.jpg`. The image and accompanying expandable workflow illustrate a rental-property scenario.

> Use case: photorealistic-natural. Asset type: landscape 3:2 editorial photo for a property-management software showcase. A contemporary, upscale but believable mid-rise apartment building in Nairobi, photographed at eye level from a landscaped courtyard on a clear morning. Show a distinct rhythm of balconies, glass railings, pale stone and dark metal frames, warm muted interiors, and a few real-looking trees. Natural cool sky-blue daylight with soft navy shadows, precise architectural perspective, clean geometry, slight material texture, premium real-estate editorial photography. The upper half should visibly read as an apartment building even on a mobile crop, with the main facade near center. No people, lettering, logos, signs, interface elements or watermark.
