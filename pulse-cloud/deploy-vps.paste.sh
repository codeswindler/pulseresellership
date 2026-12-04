bash <<'PULSE_CLOUD_INSTALL'
set +x
set -Eeuo pipefail
umask 077

repo='https://github.com/codeswindler/pulseresellership.git'
revision='1d1c1342293bbc1db3e4bf66ed65ee5777c9e111'
app_name='pulsecloud-marketing'
db_name='pulsecloudresellership'
db_app='pulsecloud_app'
db_migrator='pulsecloud_migrate'
app_root="${HOME:?HOME is required}/.pulsecloud-resellership"
release="$app_root/release"
pm2_home="$app_root/pm2"
deploy_started=0
release_created=0

fail() { printf 'Stopped: %s\n' "$*" >&2; exit 1; }
pm2_safe() { env -i PATH="$PATH" HOME="$HOME" PM2_HOME="$pm2_home" "$pm2_bin" "$@"; }
finish() {
  local result=$?
  if (( result != 0 && release_created )); then
    if (( deploy_started )); then
      printf '\nStopping only the Pulse Cloud process started by this installer.\n' >&2
      pm2_safe delete "$app_name" >/dev/null 2>&1 || true
    fi
    printf 'Files and any Pulse Cloud database table were left intact for review.\n' >&2
    printf 'Private application directory: %s\n' "$app_root" >&2
  fi
}
trap finish EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

[[ "$(uname -s)" == Linux ]] || fail 'Run this in an SSH terminal on the Linux VPS.'
(( EUID != 0 )) || fail 'Use the dedicated, non-root Pulse Cloud deployment account.'
for tool in git node npm pm2 curl ss awk df; do
  command -v "$tool" >/dev/null || fail "Install or make $tool available to the deploy user first."
done
pm2_bin="$(command -v pm2)"
[[ "$pm2_bin" = /* ]] || fail 'PM2 must be an executable on PATH.'
node -e 'const [a,b,c] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && (b > 13 || (b === 13 && c >= 0))) ? 0 : 1)' ||
  fail 'Node.js 22.13 or newer is required.'
[[ ! -e "$app_root" && ! -L "$app_root" ]] || fail "An install already exists at $app_root. This script only installs into a fresh directory."
free_kib="$(df -Pk -- "$HOME" | awk 'NR == 2 {print $4}')" || fail 'Could not check free space.'
[[ "$free_kib" =~ ^[0-9]+$ ]] && (( free_kib >= 307200 )) || fail 'At least 300 MiB of free space is required in the deployment user’s home.'
[[ -r /dev/tty && -w /dev/tty ]] || fail 'Use an interactive SSH session for the private prompts.'

read -r -p 'Final HTTPS marketing origin (such as https://www.example.com): ' public_origin </dev/tty
public_origin="${public_origin,,}"
[[ "$public_origin" =~ ^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] ||
  fail 'Enter an HTTPS hostname without a port, path, or trailing slash.'
[[ "$public_origin" != 'https://voice.pulsecloud.co.ke' && "$public_origin" != 'https://pulselynk.co.ke' && "$public_origin" != 'https://www.pulselynk.co.ke' && "$public_origin" != 'https://theleasemaster.com' && "$public_origin" != 'https://www.theleasemaster.com' ]] ||
  fail 'Choose the marketing hostname, separate from the existing product portals.'
read -r -p 'Unused private application port [43173]: ' port </dev/tty
port="${port:-43173}"
[[ "$port" =~ ^[1-9][0-9]{3,4}$ ]] && (( port >= 1024 && port <= 65535 )) || fail 'Use a port from 1024 through 65535.'
read -r -p 'Local MySQL port [3306]: ' db_port </dev/tty
db_port="${db_port:-3306}"
[[ "$db_port" =~ ^[1-9][0-9]{0,4}$ ]] && (( db_port <= 65535 )) || fail 'Enter a valid MySQL port.'

assert_free_port() {
  local listeners
  listeners="$(ss -H -ltn "sport = :$port")" || fail 'Could not inspect listening ports.'
  [[ -z "$listeners" ]] || fail "TCP port $port is already in use. Existing listeners were left alone."
}
assert_free_port

printf '\nThe database %s must be empty and owned by Pulse Cloud.\n' "$db_name"
printf 'Migration account %s needs CREATE and SELECT on that database.\n' "$db_migrator"
printf 'Runtime account %s needs only SELECT, INSERT, and UPDATE on that database.\n' "$db_app"
IFS= read -r -s -p "MySQL password for $db_migrator: " db_migration_password </dev/tty
printf '\n'
IFS= read -r -s -p "MySQL password for $db_app: " db_app_password </dev/tty
printf '\n'
[[ -n "$db_migration_password" && -n "$db_app_password" && "$db_migration_password" != "$db_app_password" ]] ||
  fail 'Use two distinct, non-empty MySQL passwords.'
read -r -p 'New Pulse Cloud admin username [admin]: ' admin_name </dev/tty
admin_name="${admin_name:-admin}"
[[ "$admin_name" =~ ^[a-zA-Z0-9_.@-]{1,80}$ ]] || fail 'Choose a username up to 80 characters, with no spaces.'
IFS= read -r -s -p 'New Pulse Cloud admin password (at least 16 characters): ' admin_password </dev/tty
printf '\n'
IFS= read -r -s -p 'Repeat the new admin password: ' admin_confirmation </dev/tty
printf '\n'
[[ ${#admin_password} -ge 16 && "$admin_password" == "$admin_confirmation" ]] || fail 'Admin passwords must match and be at least 16 characters.'
unset admin_confirmation

mkdir -m 700 -- "$app_root" || fail 'Could not create a new private application directory.'
release_created=1
mkdir -m 700 -- "$release" "$pm2_home"
git -C "$release" init -q
GIT_TERMINAL_PROMPT=0 git -C "$release" -c credential.helper= fetch --quiet --no-tags --depth=1 "$repo" "$revision"
git -C "$release" checkout --quiet --detach FETCH_HEAD
[[ "$(git -C "$release" rev-parse HEAD)" == "$revision" ]] || fail 'The checkout did not match the verified commit.'

cd -- "$release/pulse-cloud"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund --cache "$app_root/npm-cache"
npm test

admin_hash="$(printf '%s' "$admin_password" | node admin-hash.mjs)"
unset admin_password
printf '%s\0' "HOST=127.0.0.1" "PORT=$port" "PUBLIC_ORIGIN=$public_origin" "DB_HOST=127.0.0.1" \
  "DB_PORT=$db_port" "DB_NAME=$db_name" "DB_USER=$db_app" "DB_PASSWORD=$db_app_password" \
  "ADMIN_USER=$admin_name" "ADMIN_PASSWORD_HASH=$admin_hash" "TRUST_PROXY=0" |
  node --input-type=module -e '
    import {readFileSync, writeFileSync} from "node:fs";
    import {parseEnv} from "node:util";
    const lines = readFileSync(0, "utf8").split("\0").filter(Boolean).map(entry => {
      const equals = entry.indexOf("=");
      const key = entry.slice(0, equals), value = entry.slice(equals + 1);
      for (const quote of String.fromCharCode(39, 34, 96)) {
        if (value.includes(quote)) continue;
        const line = key + "=" + quote + value + quote;
        if (parseEnv(line)[key] === value) return line;
      }
      throw new Error("Cannot safely encode " + key + " in .env");
    });
    writeFileSync(".env", lines.join("\n") + "\n", {flag: "wx", mode: 0o600});
  '
unset admin_hash

# Check both grants and an empty schema. Connect to the local server only.
# Passwords go through stdin and are never supplied as command arguments.
printf '%s\0' "$db_port" "$db_name" "$db_app" "$db_app_password" "$db_migrator" "$db_migration_password" |
  node --input-type=module -e '
    import {readFileSync} from "node:fs";
    import mysql from "mysql2/promise";
    const [port, database, appUser, appPassword, migrationUser, migrationPassword] = readFileSync(0, "utf8").split("\0");
    const connect = (user, password) => mysql.createConnection({
      host: "127.0.0.1", port: Number(port), database, user, password, connectTimeout: 7000,
    });
    async function checkGrants(connection, expected, label) {
      const [rows] = await connection.query("SHOW GRANTS FOR CURRENT_USER()");
      const seen = new Set();
      for (const row of rows) {
        const grant = String(Object.values(row)[0]);
        if (/\bWITH GRANT OPTION\b/i.test(grant)) throw new Error(label + " can grant rights");
        if (/^GRANT USAGE ON \*\.\* TO /i.test(grant)) continue;
        const clause = /^GRANT (.+?) ON (.+?) TO /i.exec(grant);
        if (!clause || clause[2].replaceAll("`", "") !== database + ".*") {
          throw new Error(label + " has privileges outside the dedicated database");
        }
        for (const privilege of clause[1].toUpperCase().split(/,\s*/)) {
          if (!expected.includes(privilege)) throw new Error(label + " has unexpected privileges");
          seen.add(privilege);
        }
      }
      if (expected.some(privilege => !seen.has(privilege))) throw new Error(label + " is missing required privileges");
    }
    let app, migration;
    try {
      app = await connect(appUser, appPassword);
      migration = await connect(migrationUser, migrationPassword);
      await checkGrants(app, ["SELECT", "INSERT", "UPDATE"], "Runtime account");
      await checkGrants(migration, ["CREATE", "SELECT"], "Migration account");
      const [[row]] = await migration.query(
        "SELECT COUNT(*) AS object_count FROM information_schema.tables WHERE table_schema = DATABASE()"
      );
      if (Number(row.object_count) !== 0) throw new Error("The dedicated database is not empty");
      await migration.query(readFileSync("schema.sql", "utf8"));
      await app.query("SELECT id FROM leads LIMIT 0");
      console.log("Dedicated lead schema is ready.");
    } catch (error) {
      console.error("Database preflight or migration stopped: " + (error.code || error.message));
      process.exitCode = 1;
    } finally {
      await app?.end();
      await migration?.end();
    }
  '
unset db_migration_password db_app_password

assert_free_port
deploy_started=1
pm2_safe start ecosystem.config.cjs --only "$app_name"
healthy=0
for attempt in {1..12}; do
  if [[ "$(curl --noproxy '*' --fail --silent --max-time 3 "http://127.0.0.1:$port/healthz" || true)" == ok ]]; then
    healthy=1
    break
  fi
  sleep 1
done
(( healthy )) || fail 'The Pulse Cloud database health check did not pass.'
pulse_pid="$(pm2_safe pid "$app_name")"
[[ "$pulse_pid" =~ ^[1-9][0-9]*$ ]] || fail 'Could not confirm the Pulse Cloud process ID.'
ss -H -ltnp "sport = :$port" | awk -v addr="127.0.0.1:$port" -v owner="pid=$pulse_pid," '
  $4 != addr || index($0, owner) == 0 { wrong = 1 }
  END { exit !(NR == 1 && !wrong) }
' || fail 'The listener is not exclusively owned by the Pulse Cloud loopback process.'
curl --noproxy '*' --fail --silent --show-error --max-time 4 --output /dev/null "http://127.0.0.1:$port/admin/login"
pm2_safe save

printf '\nPulse Cloud is healthy on 127.0.0.1:%s. The app is not public yet.\n' "$port"
printf 'No proxy, TLS, firewall, shared PM2 or boot settings were changed.\n'
printf 'Configure a dedicated HTTPS route for %s to this loopback port after review.\n' "$public_origin"
printf 'To stop only this application: env -i PATH=%q HOME=%q PM2_HOME=%q %q stop %q\n' "$PATH" "$HOME" "$pm2_home" "$pm2_bin" "$app_name"
PULSE_CLOUD_INSTALL
