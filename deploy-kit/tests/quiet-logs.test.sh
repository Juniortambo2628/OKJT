#!/usr/bin/env bash
# Deploy logs must not name the server's other apps: they are public when the
# repository is. Runs both activate scripts with stand-ins for the server's tools.
# Run: bash deploy-kit/tests/quiet-logs.test.sh
set -uo pipefail
scripts="$(cd "$(dirname "$0")" && pwd)/../scripts"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
fails=0
mkdir "$tmp/bin"

# Like the real one: `start` prints a table of every process on the server.
cat > "$tmp/bin/pm2" <<'PM2'
#!/usr/bin/env bash
[ "$1" = start ] || exit 0
[ -n "${PM2_FAILS:-}" ] && echo "[PM2][ERROR] Script not found"
[ -z "${PM2_FAILS:-}" ] && echo "[PM2] Done."
echo "PORT=${PORT:-}" >> "$PM2_CALLS"
printf '%s\n' '┌────┬───────────────┐' '│ id │ name          │' '├────┼───────────────┤' '│ 1  │ another-client │' '└────┴───────────────┘' 'host metrics | cpu: 9%'
[ -z "${PM2_FAILS:-}" ]
PM2
for c in php sudo curl node; do printf '#!/bin/sh\nexit 0\n' > "$tmp/bin/$c"; done
chmod +x "$tmp/bin/"*

check() { # name, script, expected exit, text the log must have, then VAR=value …
  local name=$1 script=$2 code=$3 want=$4 root got; shift 4
  root=$(mktemp -d "$tmp/app.XXXX")
  mkdir -p "$root/releases/r1/public" "$root/shared"
  touch "$root/releases/r1/artisan" "$root/releases/r1/server.js" "$root/shared/.env"
  env "$@" PATH="$tmp/bin:$PATH" PM2_CALLS="$root/calls" APP_ROOT="$root" RELEASE=r1 APP_NAME=mine bash "$scripts/$script" > "$root/log" 2>&1
  got=$?
  if [ "$got" = "$code" ] && grep -qF "$want" "$root/log" && ! grep -qE 'another-client|host metrics' "$root/log" \
    && { [ "$script" != next-activate.sh ] || grep -qx 'PORT=3999' "$root/calls"; }; then echo "ok   $name"
  else echo "FAIL $name (exit $got)"; cat "$root/log"; fails=$((fails + 1)); fi
}

check "Laravel: other apps are left out" laravel-activate.sh 0 "Release r1 is live" X=1
check "Next.js: other apps are left out, the app gets its port" next-activate.sh 0 "Release r1 is live" PORT=3999
check "Laravel: a failed start stops the deploy and says why" laravel-activate.sh 1 "Script not found" PM2_FAILS=1
check "Next.js: a failed start stops the deploy and says why" next-activate.sh 1 "Script not found" PORT=3999 PM2_FAILS=1

[ "$fails" = 0 ] || { echo "$fails failed"; exit 1; }
